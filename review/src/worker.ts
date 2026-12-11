import type {
  BranchOverview,
  BranchRequestStatus,
  DecisionStatus,
  FigmaBranch,
  ReviewManifest,
} from '../shared/manifest.ts';
import {
  expectedTimes,
  usualSeconds,
  type BranchTiming,
} from '../shared/estimate.ts';
import { hasToken } from './auth.ts';
import type { D1Database } from './d1.ts';
import { checkLogin, endLogin, promptCookie } from './session.ts';
import {
  describeReview,
  sendNotification,
  type NotificationInput,
} from './notify.ts';
import {
  addBranchRequest,
  addCaptionEdit,
  currentComparisons,
  finishReview,
  getBranches,
  getBranchTiming,
  getCaptionEdits,
  getDecisions,
  getReview,
  getSummary,
  hideReview,
  latestReviewId,
  listBranchRequests,
  listReviews,
  markCaptionEdits,
  pendingCaptionEdits,
  queuedBranchRequests,
  recordWorkflowRun,
  removeBranchRequest,
  reopenReview,
  saveBranches,
  saveReview,
  setDecisions,
  updateBranchRequest,
} from './store.ts';

export interface Env {
  ASSETS: { fetch(input: URL | Request): Promise<Response> };
  DB: D1Database;
  /** owner/name of the repository the images are read from */
  GITHUB_REPOSITORY: string;
  REVIEW_USER: string;
  /** Secret: shared password of the review page */
  REVIEW_PASSWORD?: string;
  /** Secret: token of the pipeline that publishes reviews */
  REVIEW_PUBLISH_TOKEN?: string;
  /** Secret: Power Automate webhook that posts to Teams and sends the mail */
  NOTIFY_WEBHOOK_URL?: string;
}

export interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

const MAX_COMMENT_LENGTH = 2000;
const MAX_CAPTION_LENGTH = 2000;
const MAX_NAME_LENGTH = 80;
const MAX_IMAGES = 20_000;
const IMAGE_STATUSES = ['changed', 'added', 'removed', 'renamed'];
const TEXT_STATUSES = ['changed', 'added', 'removed'];
const COMPONENT_STATUSES = ['replaced', 'changed', 'added', 'removed'];
const MAX_BRANCHES = 500;
const MAX_BRANCH_TEXT_LENGTH = 300;
const MAX_MESSAGE_LENGTH = 500;
const REPORTED_STATUSES = ['running', 'done', 'unchanged', 'failed'];

/**
 * Favicon, touch icons and web manifest of the design system. Browsers request
 * the manifest and its icons without credentials, and the files are the public
 * brand icons, so they are the only thing served without the login.
 */
const META_ICONS = new Set([
  '/favicon.ico',
  '/icon.svg',
  '/apple-icon.png',
  '/icon-192.png',
  '/icon-512.png',
  '/manifest.webmanifest',
]);

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

function fail(status: number, error: string): Response {
  return json({ error }, status);
}

async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return undefined;
  }
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCommit(value: unknown): boolean {
  return isRecord(value) && /^[0-9a-f]{40}$/.test(String(value.sha));
}

function isManifest(value: unknown): value is ReviewManifest {
  return (
    isRecord(value) &&
    value.version === 1 &&
    typeof value.title === 'string' &&
    isCommit(value.base) &&
    isCommit(value.head) &&
    Array.isArray(value.documents) &&
    Array.isArray(value.images) &&
    value.images.length <= MAX_IMAGES &&
    value.images.every(
      (image) =>
        isRecord(image) &&
        typeof image.id === 'string' &&
        typeof image.documentKey === 'string' &&
        IMAGE_STATUSES.includes(String(image.status))
    ) &&
    (value.texts === undefined ||
      (Array.isArray(value.texts) &&
        value.texts.length <= MAX_IMAGES &&
        value.texts.every(
          (text) =>
            isRecord(text) &&
            typeof text.id === 'string' &&
            typeof text.documentKey === 'string' &&
            TEXT_STATUSES.includes(String(text.status))
        ))) &&
    (value.components === undefined ||
      (Array.isArray(value.components) &&
        value.components.length <= MAX_IMAGES &&
        value.components.every(
          (component) =>
            isRecord(component) &&
            typeof component.id === 'string' &&
            typeof component.documentKey === 'string' &&
            typeof component.name === 'string' &&
            typeof component.breaking === 'boolean' &&
            Array.isArray(component.changes) &&
            COMPONENT_STATUSES.includes(String(component.status))
        ))) &&
    (value.branch === undefined || isBranch(value.branch))
  );
}

function shortText(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_BRANCH_TEXT_LENGTH
  );
}

function isBranch(value: unknown): value is FigmaBranch {
  return (
    isRecord(value) &&
    /^[A-Za-z0-9]{1,64}$/.test(String(value.key)) &&
    shortText(value.source) &&
    shortText(value.fileName) &&
    shortText(value.name) &&
    (value.documents === undefined ||
      (Number.isInteger(value.documents) && Number(value.documents) >= 0))
  );
}

function reviewerName(value: unknown): string | undefined {
  const name = typeof value === 'string' ? value.trim() : '';
  return name && name.length <= MAX_NAME_LENGTH ? name : undefined;
}

/** Sends in the background; a failing webhook must not fail the request that caused it */
function notify(
  env: Env,
  ctx: ExecutionContext,
  event: NotificationInput['event'],
  id: string,
  origin: string
): void {
  ctx.waitUntil(
    (async () => {
      const detail = await getReview(env.DB, id);
      if (detail) {
        await sendNotification(env.NOTIFY_WEBHOOK_URL, {
          event,
          ...describeReview(detail, origin),
        });
      }
    })().catch((error: unknown) => {
      console.error('Notification failed', error);
    })
  );
}

async function publishReview(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  origin: string
): Promise<Response> {
  const manifest = await readJson(request);
  if (!isManifest(manifest)) {
    return fail(400, 'The body is not a review manifest');
  }
  const { id, created } = await saveReview(
    env.DB,
    manifest,
    new Date().toISOString()
  );
  // A branch comparison is announced to nobody: whoever asked for it is waiting on the page
  if (created && !manifest.branch) {
    notify(env, ctx, 'review_created', id, origin);
  }
  return json({ id, url: `${origin}/r/${id}`, created }, created ? 201 : 200);
}

async function decide(
  request: Request,
  env: Env,
  id: string
): Promise<Response> {
  const body = await readJson(request);
  if (!isRecord(body)) {
    return fail(400, 'Expected a JSON body');
  }
  const { imageIds, status, comment = '' } = body;
  const reviewer = reviewerName(body.reviewer);
  if (
    !Array.isArray(imageIds) ||
    imageIds.length === 0 ||
    imageIds.length > MAX_IMAGES ||
    !imageIds.every((imageId) => typeof imageId === 'string')
  ) {
    return fail(400, 'imageIds must list at least one image or text section');
  }
  if (status !== null && status !== 'accepted' && status !== 'rejected') {
    return fail(400, 'status must be accepted, rejected or null');
  }
  if (typeof comment !== 'string' || comment.length > MAX_COMMENT_LENGTH) {
    return fail(
      400,
      `comment must be at most ${MAX_COMMENT_LENGTH} characters`
    );
  }
  if (!reviewer) {
    return fail(400, 'reviewer is required');
  }
  const summary = await getSummary(env.DB, id);
  if (!summary) {
    return fail(404, 'Review not found');
  }
  if (summary.status !== 'open') {
    return fail(409, 'This review is finished. Reopen it to change decisions.');
  }
  await setDecisions(
    env.DB,
    id,
    {
      imageIds: imageIds as string[],
      status: status as DecisionStatus | null,
      comment: comment.trim(),
      reviewer,
    },
    new Date().toISOString()
  );
  return json({ decisions: await getDecisions(env.DB, id) });
}

/** A figure description edited on the page; the workflow writes it into the repository later */
async function editCaption(
  request: Request,
  env: Env,
  id: string
): Promise<Response> {
  const body = await readJson(request);
  if (!isRecord(body)) {
    return fail(400, 'Expected a JSON body');
  }
  const editor = reviewerName(body.editor);
  const caption =
    typeof body.caption === 'string'
      ? body.caption.replace(/\s+/g, ' ').trim()
      : '';
  if (!editor) {
    return fail(400, 'editor is required');
  }
  if (!caption || caption.length > MAX_CAPTION_LENGTH) {
    return fail(400, `caption must have 1 to ${MAX_CAPTION_LENGTH} characters`);
  }
  const detail = await getReview(env.DB, id);
  if (!detail) {
    return fail(404, 'Review not found');
  }
  if (detail.manifest.branch) {
    // The images of a branch are not in the documentation, so there is nothing to write the text into
    return fail(
      400,
      'Descriptions can be edited in the review of the release, once the branch is merged'
    );
  }
  const image = detail.manifest.images.find(
    (candidate) => candidate.id === body.imageId
  );
  if (!image?.after) {
    return fail(
      400,
      'Only images that exist after the change have a description to edit'
    );
  }
  await addCaptionEdit(
    env.DB,
    id,
    {
      imageId: image.id,
      path: image.after.path,
      headSha: detail.manifest.head.sha,
      caption,
      editor,
    },
    new Date().toISOString()
  );
  return json({ captionEdits: await getCaptionEdits(env.DB, id) });
}

/** The workflow reports which pending edits it wrote and which belong to an image that changed since */
async function markEdits(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!isRecord(body)) {
    return fail(400, 'Expected a JSON body');
  }
  const { ids, status, commit = null } = body;
  if (
    !Array.isArray(ids) ||
    !ids.every((editId) => Number.isInteger(editId)) ||
    (status !== 'applied' && status !== 'outdated') ||
    (commit !== null && !/^[0-9a-f]{40}$/.test(String(commit)))
  ) {
    return fail(
      400,
      'Expected ids, status applied or outdated and an optional commit'
    );
  }
  const changed = await markCaptionEdits(
    env.DB,
    ids as number[],
    status,
    commit as string | null,
    new Date().toISOString()
  );
  return json({ changed });
}

/** The workflow sends the branches of the documented Figma files; the page itself cannot ask Figma */
async function storeBranches(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  const branches = isRecord(body) ? body.branches : undefined;
  if (
    !Array.isArray(branches) ||
    branches.length > MAX_BRANCHES ||
    !branches.every(isBranch)
  ) {
    return fail(400, 'Expected branches with key, source, fileName and name');
  }
  await saveBranches(
    env.DB,
    branches.map(
      ({ key, source, fileName, name, lastModified, documents }) => ({
        key,
        source,
        fileName,
        name,
        lastModified: typeof lastModified === 'string' ? lastModified : '',
        ...(documents === undefined ? {} : { documents }),
      })
    ),
    new Date().toISOString()
  );
  return json({ branches: branches.length });
}

/** The workflow reports that it renders a requested branch and how that ended */
async function reportBranchRequest(
  request: Request,
  env: Env
): Promise<Response> {
  const body = await readJson(request);
  if (!isRecord(body)) {
    return fail(400, 'Expected a JSON body');
  }
  const { id, status, reviewId = null, runUrl = null, message = null } = body;
  if (
    !Number.isInteger(id) ||
    !REPORTED_STATUSES.includes(String(status)) ||
    (reviewId !== null &&
      !/^[0-9a-f]{7}-[0-9a-f]{7}$/.test(String(reviewId))) ||
    (status === 'done' && reviewId === null) ||
    (runUrl !== null && !/^https:\/\/\S{1,300}$/.test(String(runUrl))) ||
    (message !== null && typeof message !== 'string')
  ) {
    return fail(
      400,
      'Expected id, status running, done, unchanged or failed, and reviewId for done'
    );
  }
  const changed = await updateBranchRequest(
    env.DB,
    id as number,
    {
      status: status as Exclude<BranchRequestStatus, 'queued'>,
      reviewId: reviewId as string | null,
      runUrl: runUrl as string | null,
      message:
        typeof message === 'string'
          ? message.slice(0, MAX_MESSAGE_LENGTH)
          : null,
    },
    new Date().toISOString()
  );
  return json({ changed });
}

/** The branches, the requests and when the open ones are expected to be ready */
async function branchOverview(env: Env): Promise<BranchOverview> {
  const now = new Date();
  const [list, requests, seen] = await Promise.all([
    getBranches(env.DB),
    listBranchRequests(env.DB, now.toISOString()),
    getBranchTiming(env.DB),
  ]);
  const timing: BranchTiming = {
    ...seen,
    documents: Object.fromEntries(
      list.branches.flatMap(({ source, documents }) =>
        documents === undefined ? [] : [[source, documents]]
      )
    ),
  };
  const expected = expectedTimes(requests, timing, now.getTime());
  return {
    ...list,
    compared: await currentComparisons(env.DB, list.branches),
    requests: requests.map((request) => {
      const expectedAt = expected.get(request.id);
      return expectedAt ? { ...request, expectedAt } : request;
    }),
    usualSeconds: Object.fromEntries(
      [...new Set(list.branches.map(({ source }) => source))].map((source) => [
        source,
        usualSeconds(source, timing),
      ])
    ),
  };
}

/** Someone on the page asks to compare a branch; the workflow renders it on its next run */
async function requestBranch(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  const requestedBy = reviewerName(
    isRecord(body) ? body.requestedBy : undefined
  );
  if (!isRecord(body) || !requestedBy) {
    return fail(400, 'requestedBy is required');
  }
  const { branches } = await getBranches(env.DB);
  const branch = branches.find((candidate) => candidate.key === body.branchKey);
  if (!branch) {
    return fail(
      404,
      'This branch is not in the list any more. It may have been merged or archived.'
    );
  }
  // Asking again for a branch that did not change gives the same review a second time
  if (
    body.again !== true &&
    (await currentComparisons(env.DB, [branch]))[branch.key]
  ) {
    return fail(
      409,
      'This branch has not changed since it was last compared. The result is shown now; compare again if you still need to.'
    );
  }
  const added = await addBranchRequest(
    env.DB,
    branch,
    requestedBy,
    new Date().toISOString()
  );
  if (!added) {
    return fail(409, 'A comparison of this branch is already on its way');
  }
  return json(await branchOverview(env), 201);
}

async function finish(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  id: string,
  origin: string
): Promise<Response> {
  const body = await readJson(request);
  const reviewer = reviewerName(isRecord(body) ? body.reviewer : undefined);
  if (!reviewer) {
    return fail(400, 'reviewer is required');
  }
  const existing = await getSummary(env.DB, id);
  if (!existing) {
    return fail(404, 'Review not found');
  }
  if (existing.status !== 'open') {
    return fail(409, 'This review is already finished');
  }
  const { summary, undecided } = await finishReview(
    env.DB,
    id,
    reviewer,
    new Date().toISOString()
  );
  if (!summary) {
    return fail(
      409,
      `${undecided} ${undecided === 1 ? 'change still needs' : 'changes still need'} a decision`
    );
  }
  notify(env, ctx, 'review_finished', id, origin);
  return json(summary);
}

/** Both commits of a review stay on GitHub, so images are read from there instead of being copied */
async function image(env: Env, sha: string, path: string): Promise<Response> {
  const upstream = await fetch(
    `https://raw.githubusercontent.com/${env.GITHUB_REPOSITORY}/${sha}/${path}`,
    // A commit never changes, so the edge may keep the file
    { cf: { cacheEverything: true, cacheTtl: 31_536_000 } } as RequestInit
  );
  if (!upstream.ok) {
    return fail(upstream.status === 404 ? 404 : 502, 'Image not available');
  }
  return new Response(upstream.body, {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'private, max-age=31536000, immutable',
    },
  });
}

async function route(
  request: Request,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
  const url = new URL(request.url);
  const { pathname, origin } = url;
  const method = request.method;

  // The pipeline authenticates with its own token, never with the shared login
  if (pathname === '/api/reviews' && method === 'POST') {
    return (await hasToken(request, env.REVIEW_PUBLISH_TOKEN))
      ? publishReview(request, env, ctx, origin)
      : fail(401, 'A valid publish token is required');
  }
  if (pathname.startsWith('/api/caption-edits')) {
    if (!(await hasToken(request, env.REVIEW_PUBLISH_TOKEN))) {
      return fail(401, 'A valid publish token is required');
    }
    if (pathname === '/api/caption-edits' && method === 'GET') {
      return json({ edits: await pendingCaptionEdits(env.DB) });
    }
    if (pathname === '/api/caption-edits/status' && method === 'POST') {
      return markEdits(request, env);
    }
    return fail(404, 'Not found');
  }
  if (pathname.startsWith('/api/branch-jobs')) {
    if (!(await hasToken(request, env.REVIEW_PUBLISH_TOKEN))) {
      return fail(401, 'A valid publish token is required');
    }
    if (pathname === '/api/branch-jobs' && method === 'GET') {
      if (url.searchParams.has('start')) {
        // A run of the workflow begins with this question; the page learns how often it really comes
        await recordWorkflowRun(env.DB, new Date().toISOString());
      }
      return json({ requests: await queuedBranchRequests(env.DB) });
    }
    if (pathname === '/api/branch-jobs/status' && method === 'POST') {
      return reportBranchRequest(request, env);
    }
    if (pathname === '/api/branch-jobs/branches' && method === 'POST') {
      return storeBranches(request, env);
    }
    return fail(404, 'Not found');
  }
  if (pathname === '/api/health' && method === 'GET') {
    if (!(await hasToken(request, env.REVIEW_PUBLISH_TOKEN))) {
      return fail(401, 'A valid publish token is required');
    }
    const row = await env.DB.prepare(
      'SELECT COUNT(*) AS reviews FROM reviews'
    ).first<{ reviews: number }>();
    return json({ ok: true, reviews: row?.reviews ?? 0 });
  }

  if (META_ICONS.has(pathname) && (method === 'GET' || method === 'HEAD')) {
    return env.ASSETS.fetch(request);
  }

  // The page logs out by sending wrong credentials here; rejecting every login makes the browser forget its own
  if (pathname === '/api/logout') {
    return loginRequired(await endLogin(request, env));
  }
  const login = await checkLogin(request, env);
  // Tells the page whether the browser is still logged in, without asking for the login
  if (pathname === '/api/session' && method === 'GET') {
    return withCookies(json({ loggedIn: login.loggedIn }), login.cookies);
  }
  if (!login.loggedIn) {
    return loginRequired([...login.cookies, promptCookie()]);
  }
  return withCookies(await page(request, env, ctx, url), login.cookies);
}

function loginRequired(cookies: string[]): Response {
  return withCookies(
    new Response('Login required', {
      status: 401,
      headers: {
        'WWW-Authenticate':
          'Basic realm="STIHL Design System review", charset="UTF-8"',
        'Cache-Control': 'no-store',
      },
    }),
    cookies
  );
}

function withCookies(response: Response, cookies: string[]): Response {
  if (cookies.length === 0) {
    return response;
  }
  // Responses of the assets and redirects have headers that cannot be changed
  const headers = new Headers(response.headers);
  for (const cookie of cookies) {
    headers.append('Set-Cookie', cookie);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/** What a logged in reviewer can reach: the API of the page, the images and the app */
async function page(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  url: URL
): Promise<Response> {
  const { pathname, origin } = url;
  const method = request.method;

  if (method !== 'GET' && method !== 'HEAD') {
    // The browser attaches the login to cross-site requests as well
    const requestOrigin = request.headers.get('origin');
    if (requestOrigin && requestOrigin !== origin) {
      return fail(403, 'Cross-site requests are not allowed');
    }
  }

  if (pathname === '/api/reviews' && method === 'GET') {
    return json({ reviews: await listReviews(env.DB) });
  }
  if (pathname === '/api/branches' && method === 'GET') {
    return json(await branchOverview(env));
  }
  if (pathname === '/api/branches/requests' && method === 'POST') {
    return requestBranch(request, env);
  }
  const branchRequest = pathname.match(/^\/api\/branches\/requests\/(\d+)$/);
  if (branchRequest?.[1] && method === 'DELETE') {
    // Only the entry on the first page goes; a review the comparison led to stays
    const removed = await removeBranchRequest(
      env.DB,
      Number(branchRequest[1]),
      new Date().toISOString()
    );
    return removed
      ? json(await branchOverview(env))
      : fail(
          409,
          'Only a comparison that has ended can be removed from the list'
        );
  }
  const review = pathname.match(
    /^\/api\/reviews\/([0-9a-f-]+)(?:\/(decisions|finish|reopen|captions|restore))?$/
  );
  if (review?.[1]) {
    const [, id, action] = review;
    if (!action && method === 'GET') {
      const detail = await getReview(env.DB, id);
      return detail ? json(detail) : fail(404, 'Review not found');
    }
    // Off the overview and back; the review itself and its link stay
    const hide = !action && method === 'DELETE';
    if (hide || (action === 'restore' && method === 'POST')) {
      if (!(await getSummary(env.DB, id))) {
        return fail(404, 'Review not found');
      }
      return (await hideReview(env.DB, id, hide, new Date().toISOString()))
        ? json({ reviews: await listReviews(env.DB) })
        : fail(
            409,
            'Only the review of a Figma branch can be removed from the overview'
          );
    }
    if (action === 'decisions' && method === 'POST') {
      return decide(request, env, id);
    }
    if (action === 'finish' && method === 'POST') {
      return finish(request, env, ctx, id, origin);
    }
    if (action === 'captions' && method === 'POST') {
      return editCaption(request, env, id);
    }
    if (action === 'reopen' && method === 'POST') {
      if (!(await getSummary(env.DB, id))) {
        return fail(404, 'Review not found');
      }
      await reopenReview(env.DB, id);
      return json(await getSummary(env.DB, id));
    }
    return fail(405, 'Method not allowed');
  }
  if (pathname.startsWith('/api/')) {
    return fail(404, 'Not found');
  }

  const imagePath = pathname.match(
    /^\/img\/([0-9a-f]{40})\/(docs\/[A-Za-z0-9._/-]+\.png)$/
  );
  if (imagePath?.[1] && imagePath[2] && method === 'GET') {
    return imagePath[2].includes('..')
      ? fail(404, 'Not found')
      : image(env, imagePath[1], imagePath[2]);
  }
  if (pathname.startsWith('/img/')) {
    return fail(404, 'Not found');
  }

  if (pathname === '/latest') {
    const id = await latestReviewId(env.DB);
    return Response.redirect(id ? `${origin}/r/${id}` : `${origin}/`, 302);
  }

  // Everything else is the app; its files are only served behind the login as well
  return env.ASSETS.fetch(request);
}

export async function handleRequest(
  request: Request,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
  let response: Response;
  try {
    response = await route(request, env, ctx);
  } catch (error) {
    console.error(error);
    response = fail(500, 'Internal server error');
  }
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('Referrer-Policy', 'same-origin');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default { fetch: handleRequest };
