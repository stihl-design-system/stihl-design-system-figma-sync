import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { D1Database, D1PreparedStatement } from '../review/src/d1.ts';
import {
  handleRequest,
  type Env,
  type ExecutionContext,
} from '../review/src/worker.ts';
import type {
  BranchOverview,
  BranchRequest,
  ReviewDetail,
  ReviewImage,
  ReviewManifest,
  ReviewSummary,
} from '../review/shared/manifest.ts';

const ORIGIN = 'https://design-review.example.workers.dev';
const PASSWORD = 'correct horse';
const TOKEN = 'publish-token';
const WEBHOOK = 'https://flow.example.com/hook';
const BASE = 'a'.repeat(40);
const HEAD = 'b'.repeat(40);
const ID = 'aaaaaaa-bbbbbbb';

/** D1 on top of the SQLite that ships with Node, so the real schema and SQL run */
function createDatabase(): D1Database {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON');
  for (const migration of readdirSync('review/migrations').sort()) {
    sqlite.exec(readFileSync(`review/migrations/${migration}`, 'utf8'));
  }
  const prepare = (
    query: string,
    values: never[] = []
  ): D1PreparedStatement => ({
    bind: (...bound) => prepare(query, bound as never[]),
    first: async <T>() =>
      (sqlite.prepare(query).get(...values) as T | undefined) ?? null,
    all: async <T>() => ({
      results: sqlite.prepare(query).all(...values) as T[],
      success: true,
      meta: {},
    }),
    run: async () => ({
      results: [],
      success: true,
      meta: { changes: Number(sqlite.prepare(query).run(...values).changes) },
    }),
  });
  return {
    prepare,
    batch: async <T>(statements: D1PreparedStatement[]) => {
      const results = [];
      for (const statement of statements) {
        results.push(await statement.all<T>());
      }
      return results;
    },
  };
}

function image(node: string, status: ReviewImage['status']): ReviewImage {
  const side = {
    path: `docs/components/button/figure-${node}.png`,
    width: 100,
    height: 50,
    section: `Button › Section ${node}`,
    figmaUrl: `https://www.figma.com/design/KEY?node-id=${node}`,
  };
  return {
    id: `components/button/${node}`,
    documentKey: 'components/button',
    status,
    resized: false,
    before: status === 'added' ? undefined : side,
    after: status === 'removed' ? undefined : side,
  };
}

function manifest(images: ReviewImage[]): ReviewManifest {
  return {
    version: 1,
    repository: 'owner/repo',
    title: 'Components published',
    base: { sha: BASE, subject: 'before', date: '2026-11-17T10:00:00Z' },
    head: { sha: HEAD, subject: 'after', date: '2026-11-18T10:00:00Z' },
    counts: { changed: 0, added: 0, removed: 0, renamed: 0 },
    documents: [
      {
        key: 'components/button',
        title: 'Button',
        category: 'component',
        figmaFile: 'Core Components',
        after: { id: '2', label: 'Components published', createdAt: '' },
      },
    ],
    images,
  };
}

const IMAGES = [
  image('1-1', 'changed'),
  image('2-2', 'added'),
  image('3-3', 'renamed'),
];

describe('review worker', () => {
  let env: Env;
  let background: Promise<unknown>[];
  let ctx: ExecutionContext;
  let upstream: ReturnType<typeof vi.fn<typeof fetch>>;

  beforeEach(() => {
    background = [];
    ctx = { waitUntil: (promise) => void background.push(promise) };
    env = {
      ASSETS: { fetch: async () => new Response('<html>app</html>') },
      DB: createDatabase(),
      GITHUB_REPOSITORY: 'owner/repo',
      REVIEW_USER: 'designsystem',
      REVIEW_PASSWORD: PASSWORD,
      REVIEW_PUBLISH_TOKEN: TOKEN,
    };
    upstream = vi.fn<typeof fetch>(async () => new Response('png-bytes'));
    vi.stubGlobal('fetch', upstream);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function call(
    path: string,
    init: RequestInit & { login?: string | false; json?: unknown } = {}
  ): Promise<Response> {
    const { login = PASSWORD, json, ...rest } = init;
    const headers = new Headers(rest.headers);
    if (login !== false && !headers.has('authorization')) {
      headers.set('authorization', `Basic ${btoa(`designsystem:${login}`)}`);
    }
    if (json !== undefined) {
      headers.set('content-type', 'application/json');
    }
    return handleRequest(
      new Request(`${ORIGIN}${path}`, {
        ...rest,
        method: rest.method ?? (json === undefined ? 'GET' : 'POST'),
        headers,
        body: json === undefined ? undefined : JSON.stringify(json),
      }),
      env,
      ctx
    );
  }

  function publish(images = IMAGES, token = TOKEN): Promise<Response> {
    return call('/api/reviews', {
      json: manifest(images),
      headers: { authorization: `Bearer ${token}` },
    });
  }

  function decide(body: Record<string, unknown>): Promise<Response> {
    return call(`/api/reviews/${ID}/decisions`, {
      json: { reviewer: 'Ada', ...body },
    });
  }

  async function detail(): Promise<ReviewDetail> {
    return (await (await call(`/api/reviews/${ID}`)).json()) as ReviewDetail;
  }

  it('serves nothing without the shared login, not even the app', async () => {
    for (const path of [
      '/',
      '/r/x',
      '/api/reviews',
      `/img/${HEAD}/docs/a.png`,
    ]) {
      expect((await call(path, { login: false })).status).toBe(401);
      expect((await call(path, { login: 'wrong' })).status).toBe(401);
    }
    const challenge = await call('/', { login: false });
    expect(challenge.headers.get('www-authenticate')).toContain('Basic');

    expect(await (await call('/r/x')).text()).toBe('<html>app</html>');

    // Only the favicon files and the manifest that points to them are public
    for (const path of ['/favicon.ico', '/manifest.webmanifest']) {
      expect((await call(path, { login: false })).status).toBe(200);
    }
    expect(
      (await call('/favicon.ico', { login: false, method: 'POST' })).status
    ).toBe(401);

    env.REVIEW_PASSWORD = undefined;
    expect((await call('/', { login: '' })).status).toBe(401);
  });

  it('lets the page log out of the browser login', async () => {
    // Rejects even the valid login, which makes the browser discard it
    const logout = await call('/api/logout');
    expect(logout.status).toBe(401);
    expect(logout.headers.get('www-authenticate')).toContain('Basic');

    // Reports the state without a challenge, so the browser shows no prompt
    const session = async (login: string | false) => {
      const response = await call('/api/session', { login });
      return [
        response.status,
        response.headers.get('www-authenticate'),
        await response.json(),
      ];
    };
    expect(await session(PASSWORD)).toEqual([200, null, { loggedIn: true }]);
    expect(await session('logout')).toEqual([200, null, { loggedIn: false }]);
    expect(await session(false)).toEqual([200, null, { loggedIn: false }]);
  });

  describe('staying logged in', () => {
    const DAY = 24 * 60 * 60 * 1000;

    /** What a browser sends back after this response: the cookies it set, without the ones it deleted */
    function cookiesOf(response: Response): string {
      return response.headers
        .getSetCookie()
        .filter((cookie) => !cookie.includes('Max-Age=0'))
        .map((cookie) => cookie.split(';')[0])
        .join('; ');
    }

    /** Answers the login prompt like a browser does and returns the cookies of the device */
    async function logIn(): Promise<string> {
      const challenge = await call('/', { login: false });
      expect(challenge.status).toBe(401);
      const answer = await call('/', {
        headers: { cookie: cookiesOf(challenge) },
      });
      expect(answer.status).toBe(200);
      return cookiesOf(answer);
    }

    const visit = (cookie: string, path = '/api/reviews') =>
      call(path, { login: false, headers: { cookie } });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('remembers the device that answered the login prompt', async () => {
      const challenge = await call('/', { login: false });
      const answer = await call('/', {
        headers: { cookie: cookiesOf(challenge) },
      });

      const [session] = answer.headers.getSetCookie();
      expect(session).toMatch(
        /^__Host-review-session=[\w-]{43}; Path=\/; HttpOnly; Secure; SameSite=Lax; Max-Age=7776000$/
      );
      expect(await answer.text()).toBe('<html>app</html>');
      // Without the login from here on, as after a restart of the browser
      expect((await visit(cookiesOf(answer))).status).toBe(200);
      expect((await visit(cookiesOf(answer), '/r/x')).status).toBe(200);
    });

    it('starts no session for a login the browser was not asked for', async () => {
      // A script, or a browser that kept the login over a logout
      const response = await call('/');

      expect(response.status).toBe(200);
      expect(response.headers.getSetCookie()).toEqual([]);
    });

    it('forgets a device 90 days after its last visit', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      const start = Date.now();
      const cookie = await logIn();

      vi.setSystemTime(start + 60 * DAY);
      const later = await visit(cookie);
      expect(later.status).toBe(200);
      expect(cookiesOf(later)).toBe(cookie);
      // Within a day the session is not written again
      expect((await visit(cookie)).headers.getSetCookie()).toEqual([]);

      vi.setSystemTime(start + 149 * DAY);
      expect((await visit(cookie)).status).toBe(200);
      vi.setSystemTime(start + 240 * DAY);
      const expired = await visit(cookie);
      expect(expired.status).toBe(401);
      expect(expired.headers.getSetCookie()).toContainEqual(
        expect.stringMatching(/^__Host-review-session=; .*Max-Age=0$/)
      );
    });

    it('ends the session on logout, not only the cookie', async () => {
      const cookie = await logIn();

      const logout = await visit(cookie, '/api/logout');
      expect(logout.status).toBe(401);
      expect(cookiesOf(logout)).toBe('');
      const session = await visit(cookie, '/api/session');
      expect(await session.json()).toEqual({ loggedIn: false });
    });

    it('ends every session when the password changes', async () => {
      const cookie = await logIn();

      env.REVIEW_PASSWORD = 'battery staple';
      expect((await visit(cookie)).status).toBe(401);
      env.REVIEW_PASSWORD = undefined;
      expect((await visit(cookie)).status).toBe(401);
    });

    it('accepts no session the page did not hand out', async () => {
      const forged = `__Host-review-session=${'A'.repeat(43)}`;

      expect((await visit(forged)).status).toBe(401);
      expect((await visit('__Host-review-session=x')).status).toBe(401);
    });
  });

  it('accepts reviews only from the pipeline and keeps them for the page', async () => {
    expect((await publish(IMAGES, 'wrong')).status).toBe(401);
    // The shared login must not be able to create reviews
    expect(
      (await call('/api/reviews', { json: manifest(IMAGES) })).status
    ).toBe(401);

    const created = await publish();
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual({
      id: ID,
      url: `${ORIGIN}/r/${ID}`,
      created: true,
    });

    const review = await detail();
    expect(review).toMatchObject({
      id: ID,
      title: 'Components published',
      status: 'open',
      counts: { changed: 1, added: 1, removed: 0, renamed: 1 },
      // The renamed image needs no decision
      total: 2,
      accepted: 0,
      rejected: 0,
      decisions: [],
    });
    expect(review.manifest.images).toEqual(IMAGES);

    const latest = await call('/latest');
    expect(latest.status).toBe(302);
    expect(latest.headers.get('location')).toBe(`${ORIGIN}/r/${ID}`);
  });

  it('keeps decisions of images that survive a republish', async () => {
    await publish();
    await decide({
      imageIds: ['components/button/1-1', 'components/button/2-2'],
      status: 'accepted',
    });

    const republished = await publish([
      image('1-1', 'changed'),
      image('4-4', 'removed'),
    ]);
    expect(republished.status).toBe(200);

    const review = await detail();
    expect(review.total).toBe(2);
    expect(review.decisions.map((decision) => decision.imageId)).toEqual([
      'components/button/1-1',
    ]);
  });

  it('records, replaces and withdraws decisions', async () => {
    await publish();

    const rejected = await decide({
      imageIds: ['components/button/1-1'],
      status: 'rejected',
      comment: ' Border is missing ',
    });
    expect(rejected.status).toBe(200);
    expect(await rejected.json()).toMatchObject({
      decisions: [
        {
          imageId: 'components/button/1-1',
          status: 'rejected',
          comment: 'Border is missing',
          reviewer: 'Ada',
        },
      ],
    });

    // Unknown and renamed images take no decision
    await decide({
      imageIds: [
        'components/button/1-1',
        'components/button/3-3',
        'components/other/9-9',
      ],
      status: 'accepted',
      reviewer: 'Grace',
    });
    expect((await detail()).decisions).toMatchObject([
      {
        imageId: 'components/button/1-1',
        status: 'accepted',
        reviewer: 'Grace',
      },
    ]);

    await decide({ imageIds: ['components/button/1-1'], status: null });
    expect((await detail()).decisions).toEqual([]);

    expect((await decide({ imageIds: [], status: 'accepted' })).status).toBe(
      400
    );
    expect(
      (await decide({ imageIds: ['components/button/1-1'], status: 'maybe' }))
        .status
    ).toBe(400);
    expect(
      (
        await decide({
          imageIds: ['components/button/1-1'],
          status: 'accepted',
          reviewer: ' ',
        })
      ).status
    ).toBe(400);
  });

  it('rejects changes that another site sends with the cached login', async () => {
    await publish();
    const response = await call(`/api/reviews/${ID}/decisions`, {
      json: {
        imageIds: ['components/button/1-1'],
        status: 'accepted',
        reviewer: 'Mallory',
      },
      headers: { origin: 'https://evil.example.com' },
    });

    expect(response.status).toBe(403);
    expect((await detail()).decisions).toEqual([]);
  });

  it('finishes a review only when every image is decided', async () => {
    await publish();
    await decide({ imageIds: ['components/button/1-1'], status: 'accepted' });

    const early = await call(`/api/reviews/${ID}/finish`, {
      json: { reviewer: 'Ada' },
    });
    expect(early.status).toBe(409);
    expect(await early.json()).toEqual({
      error: '1 change still needs a decision',
    });

    await decide({
      imageIds: ['components/button/2-2'],
      status: 'rejected',
      comment: 'Not intended',
    });
    const finished = await call(`/api/reviews/${ID}/finish`, {
      json: { reviewer: 'Ada' },
    });
    expect(await finished.json()).toMatchObject({
      status: 'changes_requested',
      finishedBy: 'Ada',
      accepted: 1,
      rejected: 1,
    });

    // A finished review is locked until it is reopened
    expect(
      (
        await decide({
          imageIds: ['components/button/2-2'],
          status: 'accepted',
        })
      ).status
    ).toBe(409);
    const reopened = await call(`/api/reviews/${ID}/reopen`, {
      method: 'POST',
    });
    expect(await reopened.json()).toMatchObject({
      status: 'open',
      finishedBy: null,
    });
    await decide({ imageIds: ['components/button/2-2'], status: 'accepted' });
    const approved = await call(`/api/reviews/${ID}/finish`, {
      json: { reviewer: 'Grace' },
    });
    expect(await approved.json()).toMatchObject({ status: 'approved' });
  });

  it('counts, decides and announces text sections like images', async () => {
    const text = {
      id: 'components/button#Button › Usage',
      documentKey: 'components/button',
      status: 'changed',
      before: { section: 'Button › Usage', text: 'Usage\n\nOld' },
      after: { section: 'Button › Usage', text: 'Usage\n\nNew' },
      position: 4,
    };
    await call('/api/reviews', {
      json: { ...manifest([image('1-1', 'changed')]), texts: [text] },
      headers: { authorization: `Bearer ${TOKEN}` },
    });
    expect(await detail()).toMatchObject({ total: 2, texts: 1 });

    await decide({ imageIds: ['components/button/1-1'], status: 'accepted' });
    const early = await call(`/api/reviews/${ID}/finish`, {
      json: { reviewer: 'Ada' },
    });
    expect(early.status).toBe(409);

    await decide({
      imageIds: [text.id, 'components/button#Unknown'],
      status: 'rejected',
      comment: 'Wrong wording',
    });
    expect((await detail()).decisions.map((d) => d.imageId).sort()).toEqual([
      text.id,
      'components/button/1-1',
    ]);

    env.NOTIFY_WEBHOOK_URL = 'https://flow.example.com/hook';
    const finished = await call(`/api/reviews/${ID}/finish`, {
      json: { reviewer: 'Ada' },
    });
    expect(await finished.json()).toMatchObject({
      status: 'changes_requested',
    });
    await Promise.all(background);
    const sent = JSON.parse(String(upstream.mock.calls.at(-1)?.[1]?.body)) as {
      text: string;
    };
    expect(sent.text).toContain(
      `Rejected: Button: Button › Usage (Wrong wording) ${ORIGIN}/r/${ID}?item=components%2Fbutton%23Button%20%E2%80%BA%20Usage`
    );
  });

  it('asks for a decision on component changes that break consumers and announces them first', async () => {
    const component = (node: string, breaking: boolean) => ({
      id: `components/button@${node}`,
      documentKey: 'components/button',
      name: 'button',
      status: breaking ? 'replaced' : 'changed',
      breaking,
      after: { nodeId: node, key: 'key', variants: 2 },
      changes: [],
      position: -1,
    });
    env.NOTIFY_WEBHOOK_URL = WEBHOOK;
    await call('/api/reviews', {
      json: {
        ...manifest([image('1-1', 'changed')]),
        components: [component('9:1', true), component('9:2', false)],
      },
      headers: { authorization: `Bearer ${TOKEN}` },
    });
    await Promise.all(background);

    expect(await detail()).toMatchObject({ total: 2, components: 1 });
    const announced = JSON.parse(String(upstream.mock.calls[0]?.[1]?.body)) as {
      text: string;
    };
    expect(announced.text).toContain(
      '1 breaking component change; 1 changed image in Button. A published component was replaced'
    );

    // A component that only gained something is shown for information
    await decide({
      imageIds: ['components/button@9:1', 'components/button@9:2'],
      status: 'rejected',
      comment: 'Pasted copy',
    });
    expect((await detail()).decisions.map((d) => d.imageId)).toEqual([
      'components/button@9:1',
    ]);
  });

  it('keeps edited descriptions with editor and time until the pipeline applied them', async () => {
    await publish();
    const edit = (body: Record<string, unknown>) =>
      call(`/api/reviews/${ID}/captions`, {
        json: { imageId: 'components/button/1-1', editor: 'Ada', ...body },
      });

    expect((await edit({ caption: '  ' })).status).toBe(400);
    expect(
      (await edit({ imageId: 'components/button/9-9', caption: 'x' })).status
    ).toBe(400);
    await edit({ caption: 'First   try' });
    const saved = await edit({ caption: 'A primary button\nlabelled Save.' });
    const { captionEdits } = (await saved.json()) as ReviewDetail;
    expect(captionEdits).toMatchObject([
      {
        imageId: 'components/button/1-1',
        caption: 'First try',
        status: 'pending',
      },
      {
        imageId: 'components/button/1-1',
        caption: 'A primary button labelled Save.',
        editor: 'Ada',
        status: 'pending',
        appliedAt: null,
      },
    ]);
    expect((await detail()).captionEdits).toHaveLength(2);

    // Only the pipeline reads and marks pending edits
    expect((await call('/api/caption-edits')).status).toBe(401);
    const pipeline = { authorization: `Bearer ${TOKEN}` };
    const pending = (await (
      await call('/api/caption-edits', { headers: pipeline })
    ).json()) as { edits: { id: number; path: string; headSha: string }[] };
    expect(pending.edits).toMatchObject([
      { path: 'docs/components/button/figure-1-1.png', headSha: HEAD },
      { path: 'docs/components/button/figure-1-1.png', headSha: HEAD },
    ]);

    const commit = 'c'.repeat(40);
    const marked = await call('/api/caption-edits/status', {
      json: { ids: pending.edits.map((e) => e.id), status: 'applied', commit },
      headers: pipeline,
    });
    expect(await marked.json()).toEqual({ changed: 2 });
    expect(
      await (await call('/api/caption-edits', { headers: pipeline })).json()
    ).toEqual({ edits: [] });
    expect((await detail()).captionEdits.at(-1)).toMatchObject({
      status: 'applied',
      commit,
    });
  });

  it('reads images of a commit from the configured repository only', async () => {
    const response = await call(
      `/img/${HEAD}/docs/components/button/a-1-2.png`
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/png');
    expect(response.headers.get('cache-control')).toContain('immutable');
    expect(upstream.mock.calls[0]?.[0]).toBe(
      `https://raw.githubusercontent.com/owner/repo/${HEAD}/docs/components/button/a-1-2.png`
    );

    for (const path of [
      '/img/main/docs/components/button/a-1-2.png',
      `/img/${HEAD}/src/secret.png`,
      `/img/${HEAD}/docs/../.env.png`,
      `/img/${HEAD}/docs/components/button.md`,
    ]) {
      expect((await call(path)).status).toBe(404);
    }
    expect(upstream).toHaveBeenCalledTimes(1);
  });

  it('announces a new review and its result through the webhook', async () => {
    env.NOTIFY_WEBHOOK_URL = WEBHOOK;
    await publish();
    await Promise.all(background);
    // Publishing the same review again must not announce it twice
    await publish();
    await Promise.all(background);

    await decide({
      imageIds: ['components/button/1-1'],
      status: 'accepted',
      comment: 'Intended, see DS-1',
    });
    await decide({
      imageIds: ['components/button/2-2'],
      status: 'rejected',
      comment: 'Wrong icon',
    });
    await call(`/api/reviews/${ID}/finish`, { json: { reviewer: 'Ada' } });
    await Promise.all(background);

    const sent = upstream.mock.calls.map(([url, init]) => ({
      url,
      body: JSON.parse(String(init?.body)) as Record<string, unknown>,
    }));
    expect(sent.map(({ url }) => url)).toEqual([WEBHOOK, WEBHOOK]);
    expect(sent[0]?.body).toMatchObject({
      type: 'message',
      event: 'review_created',
      subject: 'Design review: Components published',
      url: `${ORIGIN}/r/${ID}`,
      latestUrl: `${ORIGIN}/latest`,
    });
    expect(sent[0]?.body.text).toContain(
      '1 changed, 1 added, 1 renamed images in Button'
    );
    expect(sent[1]?.body).toMatchObject({
      event: 'review_finished',
      subject: 'Design review needs changes: Components published',
    });
    expect(sent[1]?.body.text).toContain(
      `Rejected: Button: Button › Section 2-2 (Wrong icon) ${ORIGIN}/r/${ID}?item=components%2Fbutton%2F2-2`
    );
    // The reason someone gave for accepting a change is part of the result too
    expect(sent[1]?.body.text).toContain(
      `Accepted with a comment: Button: Button › Section 1-1 (Intended, see DS-1) ${ORIGIN}/r/${ID}?item=components%2Fbutton%2F1-1`
    );
    expect(JSON.stringify(sent[1]?.body.attachments)).toContain(
      'application/vnd.microsoft.card.adaptive'
    );
  });

  it('sends nothing while no webhook is configured', async () => {
    await publish();
    await Promise.all(background);

    expect(upstream).not.toHaveBeenCalled();
  });

  describe('Figma branches', () => {
    const PIPELINE = { authorization: `Bearer ${TOKEN}` };
    const BRANCH = {
      key: 'BranchKey1',
      source: 'core-components',
      fileName: 'Core Components',
      name: 'DS-1 | Docu | Button',
      lastModified: '2026-12-07T12:00:00Z',
    };

    const overview = async (): Promise<BranchOverview> =>
      (await (await call('/api/branches')).json()) as BranchOverview;
    const sendBranches = (branches: unknown[] = [BRANCH]) =>
      call('/api/branch-jobs/branches', {
        json: { branches },
        headers: PIPELINE,
      });
    const request = (branchKey = BRANCH.key, again = false) =>
      call('/api/branches/requests', {
        json: { branchKey, requestedBy: 'Ada', again },
      });
    const report = (body: Record<string, unknown>) =>
      call('/api/branch-jobs/status', { json: body, headers: PIPELINE });
    const queued = async (): Promise<BranchRequest[]> =>
      (
        (await (
          await call('/api/branch-jobs', { headers: PIPELINE })
        ).json()) as { requests: BranchRequest[] }
      ).requests;

    it('shows the branches the workflow sent, which only the workflow can do', async () => {
      expect(await overview()).toEqual({
        branches: [],
        refreshedAt: null,
        requests: [],
        usualSeconds: {},
        compared: {},
      });
      // The shared login cannot change the list
      expect(
        (await call('/api/branch-jobs/branches', { json: { branches: [] } }))
          .status
      ).toBe(401);
      expect((await sendBranches([{ ...BRANCH, key: '../etc' }])).status).toBe(
        400
      );

      expect((await sendBranches()).status).toBe(200);
      const listed = await overview();
      expect(listed.branches).toEqual([BRANCH]);
      expect(listed.refreshedAt).toEqual(expect.any(String));

      // A merged branch disappears with the next list
      await sendBranches([]);
      expect((await overview()).branches).toEqual([]);
    });

    it('queues a comparison once per branch and hands it to the workflow', async () => {
      await sendBranches();
      expect((await request('Unknown')).status).toBe(404);
      expect(
        (
          await call('/api/branches/requests', {
            json: { branchKey: BRANCH.key },
          })
        ).status
      ).toBe(400);

      const created = await request();
      expect(created.status).toBe(201);
      expect(((await created.json()) as BranchOverview).requests).toMatchObject(
        [
          {
            branchKey: BRANCH.key,
            source: 'core-components',
            fileName: 'Core Components',
            branchName: BRANCH.name,
            requestedBy: 'Ada',
            status: 'queued',
            reviewId: null,
          },
        ]
      );
      // A second click while the first comparison is on its way
      expect((await request()).status).toBe(409);

      // Only the workflow reads the queue and reports
      expect((await call('/api/branch-jobs')).status).toBe(401);
      const [job] = await queued();
      expect(job).toMatchObject({ branchKey: BRANCH.key, status: 'queued' });
      expect(
        (await call('/api/branch-jobs/status', { json: { id: job?.id } }))
          .status
      ).toBe(401);
      expect((await report({ id: job?.id, status: 'done' })).status).toBe(400);

      const runUrl = 'https://github.com/owner/repo/actions/runs/1';
      await report({ id: job?.id, status: 'running', runUrl });
      expect(await queued()).toEqual([]);
      expect((await request()).status).toBe(409);
      expect((await overview()).requests).toMatchObject([
        { status: 'running', runUrl, finishedAt: null },
      ]);

      await report({ id: job?.id, status: 'done', reviewId: ID });
      expect((await overview()).requests).toMatchObject([
        { status: 'done', reviewId: ID, runUrl },
      ]);
      // A late report of a run that was restarted does not reopen it
      expect(
        await (await report({ id: job?.id, status: 'failed' })).json()
      ).toEqual({ changed: false });
    });

    it('points to the last comparison instead of repeating it while the branch is unchanged', async () => {
      await sendBranches();
      await request();
      const [job] = await queued();
      await report({ id: job?.id, status: 'running' });
      await report({ id: job?.id, status: 'done', reviewId: ID });

      // BRANCH was last modified before it was rendered
      expect((await overview()).compared).toEqual({
        [BRANCH.key]: {
          status: 'done',
          reviewId: ID,
          finishedAt: expect.any(String),
          requestedBy: 'Ada',
        },
      });
      expect((await request()).status).toBe(409);
      expect(await queued()).toEqual([]);
      // Taking the entry off the list does not make the review go away
      await call(`/api/branches/requests/${job?.id}`, { method: 'DELETE' });
      expect((await request()).status).toBe(409);

      // Someone who knows and still wants it gets it
      expect((await request(BRANCH.key, true)).status).toBe(201);
      const [again] = await queued();
      await report({ id: again?.id, status: 'failed', message: 'Figma' });
      expect((await overview()).compared[BRANCH.key]?.reviewId).toBe(ID);

      // The branch moved on in Figma
      await sendBranches([
        {
          ...BRANCH,
          lastModified: new Date(Date.now() + 60_000).toISOString(),
        },
      ]);
      expect((await overview()).compared).toEqual({});
      expect((await request()).status).toBe(201);
    });

    it('compares an unchanged branch again after a release, the documentation is another one', async () => {
      await sendBranches();
      await request();
      const [job] = await queued();
      await report({ id: job?.id, status: 'running' });
      await report({ id: job?.id, status: 'unchanged' });
      expect((await overview()).compared[BRANCH.key]).toMatchObject({
        status: 'unchanged',
        reviewId: null,
      });

      vi.useFakeTimers({ toFake: ['Date'] });
      try {
        vi.setSystemTime(Date.now() + 60_000);
        await publish();
        expect((await overview()).compared).toEqual({});
        expect((await request()).status).toBe(201);
      } finally {
        vi.useRealTimers();
      }
    });

    it('tells why a request produced no review', async () => {
      await sendBranches();
      await request();
      const [job] = await queued();
      await report({
        id: job?.id,
        status: 'unchanged',
        message: 'The branch renders like the published documentation.',
      });

      expect((await overview()).requests).toMatchObject([
        {
          status: 'unchanged',
          reviewId: null,
          message: 'The branch renders like the published documentation.',
        },
      ]);
    });

    it('gives up on a request whose workflow run never reported back', async () => {
      await sendBranches();
      await request();
      const [job] = await queued();
      await report({ id: job?.id, status: 'running' });

      vi.useFakeTimers({ toFake: ['Date'] });
      try {
        vi.setSystemTime(Date.now() + 2 * 60 * 60 * 1000);
        expect((await overview()).requests).toMatchObject([
          { status: 'failed' },
        ]);
        expect((await request()).status).toBe(201);
      } finally {
        vi.useRealTimers();
      }
    });

    it('tells when a comparison is expected, from what it has seen of the workflow', async () => {
      const OTHER = {
        ...BRANCH,
        key: 'BranchKey2',
        source: 'typography',
        fileName: 'Typography',
      };
      const start = Date.parse('2026-12-08T10:00:00Z');
      const at = (minutes: number) =>
        vi.setSystemTime(start + minutes * 60_000);
      const run = () => call('/api/branch-jobs?start', { headers: PIPELINE });
      /** Seconds after `start`, newest request first */
      const expected = async () =>
        (await overview()).requests.map(({ expectedAt }) =>
          expectedAt ? (Date.parse(expectedAt) - start) / 1000 : null
        );

      vi.useFakeTimers({ toFake: ['Date'] });
      try {
        at(0);
        await sendBranches([{ ...BRANCH, documents: 4 }, OTHER]);
        // Nothing measured yet: 10 minutes to the next run, 90 s setup, 30 s per page or 5 minutes
        expect((await overview()).usualSeconds).toEqual({
          'core-components': 600 + 90 + 120,
          typography: 600 + 90 + 300,
        });

        // The workflow comes every 5 minutes, once in a while later
        for (const minutes of [0, 5, 10, 15, 25]) {
          at(minutes);
          await run();
        }
        at(26);
        await request();
        expect(await expected()).toEqual([30 * 60 + 90 + 120]);
        // The run is overdue and can start any moment
        at(31);
        expect(await expected()).toEqual([31 * 60 + 90 + 120]);
        // It started and is setting up
        at(32);
        await run();
        at(33);
        expect(await expected()).toEqual([32 * 60 + 90 + 120]);

        const [job] = await queued();
        await report({ id: job?.id, status: 'running' });
        // A request that arrives now is rendered right after
        at(34);
        await request(OTHER.key);
        expect(await expected()).toEqual([33 * 60 + 120 + 300, 33 * 60 + 120]);
        // Longer than usual: the estimate does not lie in the past
        at(36);
        expect(await expected()).toEqual([36 * 60 + 300, 36 * 60]);

        at(36.5);
        await report({ id: job?.id, status: 'done', reviewId: ID });
        expect((await overview()).requests[1]?.expectedAt).toBeUndefined();
        // What was measured replaces the assumptions: runs up to 7 minutes apart, 210 s of rendering
        const usual = async () => (await overview()).usualSeconds;
        expect((await usual())['core-components']).toBe(420 + 90 + 210);

        // A rendering that failed after 10 minutes would have taken at least as long
        const [other] = await queued();
        at(37);
        await report({ id: other?.id, status: 'running' });
        at(47);
        await report({ id: other?.id, status: 'failed', message: 'Push' });
        expect((await usual()).typography).toBe(420 + 90 + 600);
        // One that failed at once says nothing
        await request(BRANCH.key, true);
        const [again] = await queued();
        await report({ id: again?.id, status: 'running' });
        at(47.1);
        await report({ id: again?.id, status: 'failed', message: '404' });
        expect((await usual())['core-components']).toBe(420 + 90 + 210);
      } finally {
        vi.useRealTimers();
      }
    });

    it('takes an ended comparison off the list and keeps what it measured', async () => {
      const remove = (id: number | undefined) =>
        call(`/api/branches/requests/${id}`, { method: 'DELETE' });
      await sendBranches();
      await request();
      const [job] = await queued();
      // Still waiting: it would come back as a review nobody sees a request for
      expect((await remove(job?.id)).status).toBe(409);

      vi.useFakeTimers({ toFake: ['Date'] });
      try {
        await report({ id: job?.id, status: 'running' });
        vi.setSystemTime(Date.now() + 400_000);
        await report({ id: job?.id, status: 'done', reviewId: ID });
        const before = (await overview()).usualSeconds;

        const removed = await remove(job?.id);
        expect(removed.status).toBe(200);
        expect((await removed.json()) as BranchOverview).toMatchObject({
          requests: [],
          usualSeconds: before,
        });
        expect((await remove(job?.id)).status).toBe(409);
      } finally {
        vi.useRealTimers();
      }
    });

    it('names who asked for a branch review and takes it off the overview on request', async () => {
      const BRANCH_REVIEW = 'aaaaaaa-ccccccc';
      const listed = async () =>
        (
          (await (await call('/api/reviews')).json()) as {
            reviews: ReviewSummary[];
          }
        ).reviews.map(({ id, requestedBy }) => [id, requestedBy]);
      await publish();
      await sendBranches();
      await request();
      const [job] = await queued();
      await report({ id: job?.id, status: 'running' });
      await call('/api/reviews', {
        json: {
          ...manifest(IMAGES),
          title: BRANCH.name,
          head: { sha: 'c'.repeat(40), subject: 'branch', date: '' },
          branch: BRANCH,
        },
        headers: PIPELINE,
      });
      await report({ id: job?.id, status: 'done', reviewId: BRANCH_REVIEW });
      expect(await listed()).toEqual(
        expect.arrayContaining([
          [BRANCH_REVIEW, 'Ada'],
          [ID, null],
        ])
      );

      // A release is what the page is for
      expect(
        (await call(`/api/reviews/${ID}`, { method: 'DELETE' })).status
      ).toBe(409);
      expect(
        (await call(`/api/reviews/${BRANCH_REVIEW}`, { method: 'DELETE' }))
          .status
      ).toBe(200);
      expect(await listed()).toEqual([[ID, null]]);
      // Its link still works, and the branch can be compared anew without a second thought
      expect((await call(`/api/reviews/${BRANCH_REVIEW}`)).status).toBe(200);
      expect((await overview()).compared).toEqual({});

      const restored = await call(`/api/reviews/${BRANCH_REVIEW}/restore`, {
        json: {},
      });
      expect(restored.status).toBe(200);
      expect(await listed()).toHaveLength(2);
      expect((await overview()).compared[BRANCH.key]?.reviewId).toBe(
        BRANCH_REVIEW
      );
    });

    it('keeps the review of a branch apart from the releases', async () => {
      env.NOTIFY_WEBHOOK_URL = WEBHOOK;
      await publish();
      await Promise.all(background);
      upstream.mockClear();

      const head = 'c'.repeat(40);
      const branchReview = await call('/api/reviews', {
        json: {
          ...manifest(IMAGES),
          title: BRANCH.name,
          head: { sha: head, subject: 'branch', date: '' },
          branch: BRANCH,
        },
        headers: PIPELINE,
      });
      expect(branchReview.status).toBe(201);
      await Promise.all(background);

      // Nobody is told about a comparison someone asked for on the page
      expect(upstream).not.toHaveBeenCalled();
      const { reviews } = (await (await call('/api/reviews')).json()) as {
        reviews: ReviewSummary[];
      };
      expect(reviews.map(({ id, branch }) => [id, branch])).toEqual(
        expect.arrayContaining([
          ['aaaaaaa-ccccccc', BRANCH.name],
          [ID, null],
        ])
      );
      // The fixed link stays on the newest release
      expect((await call('/latest')).headers.get('location')).toBe(
        `${ORIGIN}/r/${ID}`
      );
      // Its images are not part of the documentation, so a description has nowhere to go
      expect(
        (
          await call('/api/reviews/aaaaaaa-ccccccc/captions', {
            json: {
              imageId: 'components/button/1-1',
              caption: 'New text',
              editor: 'Ada',
            },
          })
        ).status
      ).toBe(400);
    });
  });
});
