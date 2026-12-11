import {
  countDecisions,
  countImages,
  reviewId,
  type CaptionEdit,
  type CaptionEditStatus,
  type Decision,
  type DecisionStatus,
  type BranchComparison,
  type BranchOverview,
  type BranchRequest,
  type BranchRequestStatus,
  type FigmaBranch,
  type ReviewCounts,
  type ReviewDetail,
  type ReviewImage,
  type PendingCaptionEdit,
  type ReviewManifest,
  type ReviewStatus,
  type ReviewSummary,
} from '../shared/manifest.ts';
import type { BranchTiming } from '../shared/estimate.ts';
import type { D1Database } from './d1.ts';

/** Images per row of review_images; a row stays far below the 2 MB D1 limit */
const IMAGES_PER_PART = 150;

interface ReviewRow {
  id: string;
  created_at: string;
  title: string;
  counts: string;
  texts: number;
  components: number;
  total: number;
  status: ReviewStatus;
  finished_at: string | null;
  finished_by: string | null;
  accepted: number;
  rejected: number;
  branch: string | null;
  requested_by: string | null;
}

const SUMMARY_COLUMNS = `r.id, r.created_at, r.title, r.counts, r.total, r.status, r.finished_at, r.finished_by,
  json_extract(r.header, '$.branch.name') AS branch,
  (SELECT b.requested_by FROM branch_requests b WHERE b.review_id = r.id ORDER BY b.id DESC LIMIT 1) AS requested_by,
  (SELECT COUNT(*) FROM json_each(r.header, '$.texts')) AS texts,
  (SELECT COUNT(*) FROM json_each(r.header, '$.components') c WHERE json_extract(c.value, '$.breaking')) AS components,
  (SELECT COUNT(*) FROM decisions d WHERE d.review_id = r.id AND d.status = 'accepted') AS accepted,
  (SELECT COUNT(*) FROM decisions d WHERE d.review_id = r.id AND d.status = 'rejected') AS rejected`;

/** Ids of the images, text sections and components of a review that take a decision; texts and components live in the header */
const DECIDABLE_ITEMS = `SELECT json_extract(image.value, '$.id')
  FROM review_images part, json_each(part.images) image
  WHERE part.review_id = ?1 AND json_extract(image.value, '$.status') != 'renamed'
  UNION ALL
  SELECT json_extract(text.value, '$.id')
  FROM reviews review, json_each(review.header, '$.texts') text
  WHERE review.id = ?1
  UNION ALL
  SELECT json_extract(component.value, '$.id')
  FROM reviews review, json_each(review.header, '$.components') component
  WHERE review.id = ?1 AND json_extract(component.value, '$.breaking')`;

function toSummary(row: ReviewRow): ReviewSummary {
  return {
    id: row.id,
    title: row.title,
    createdAt: row.created_at,
    status: row.status,
    finishedAt: row.finished_at,
    finishedBy: row.finished_by,
    counts: JSON.parse(row.counts) as ReviewCounts,
    texts: row.texts,
    components: row.components,
    total: row.total,
    accepted: row.accepted,
    rejected: row.rejected,
    branch: row.branch,
    requestedBy: row.requested_by,
  };
}

/**
 * Stores a review. Publishing the same pair of commits again replaces the
 * images, texts and components and keeps the decisions of the ones that still exist.
 */
export async function saveReview(
  db: D1Database,
  manifest: ReviewManifest,
  now: string
): Promise<{ id: string; created: boolean }> {
  const id = reviewId(manifest.base.sha, manifest.head.sha);
  const { images, ...header } = manifest;
  const existing = await db
    .prepare('SELECT id FROM reviews WHERE id = ?1')
    .bind(id)
    .first();

  const statements = [
    db
      .prepare(
        `INSERT INTO reviews (id, created_at, title, counts, total, header)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT (id) DO UPDATE SET title = excluded.title, counts = excluded.counts,
           total = excluded.total, header = excluded.header`
      )
      .bind(
        id,
        now,
        manifest.title,
        JSON.stringify(countImages(images)),
        countDecisions(manifest),
        JSON.stringify(header)
      ),
    db.prepare('DELETE FROM review_images WHERE review_id = ?1').bind(id),
  ];
  for (let part = 0; part * IMAGES_PER_PART < images.length; part++) {
    statements.push(
      db
        .prepare(
          'INSERT INTO review_images (review_id, part, images) VALUES (?1, ?2, ?3)'
        )
        .bind(
          id,
          part,
          JSON.stringify(
            images.slice(part * IMAGES_PER_PART, (part + 1) * IMAGES_PER_PART)
          )
        )
    );
  }
  statements.push(
    db
      .prepare(
        `DELETE FROM decisions WHERE review_id = ?1 AND image_id NOT IN (${DECIDABLE_ITEMS})`
      )
      .bind(id)
  );
  await db.batch(statements);
  return { id, created: !existing };
}

export async function listReviews(
  db: D1Database,
  limit = 200
): Promise<ReviewSummary[]> {
  const { results } = await db
    .prepare(
      `SELECT ${SUMMARY_COLUMNS} FROM reviews r WHERE r.hidden_at IS NULL
       ORDER BY r.created_at DESC, r.id DESC LIMIT ?1`
    )
    .bind(limit)
    .all<ReviewRow>();
  return results.map(toSummary);
}

/**
 * Takes the review of a Figma branch off the overview (`hidden`) or puts it
 * back. False for the review of a release, which always stays.
 */
export async function hideReview(
  db: D1Database,
  id: string,
  hidden: boolean,
  now: string
): Promise<boolean> {
  const result = await db
    .prepare(
      `UPDATE reviews SET hidden_at = ?2
       WHERE id = ?1 AND json_extract(header, '$.branch') IS NOT NULL`
    )
    .bind(id, hidden ? now : null)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function getSummary(
  db: D1Database,
  id: string
): Promise<ReviewSummary | undefined> {
  const row = await db
    .prepare(`SELECT ${SUMMARY_COLUMNS} FROM reviews r WHERE r.id = ?1`)
    .bind(id)
    .first<ReviewRow>();
  return row ? toSummary(row) : undefined;
}

const DECISIONS = `SELECT image_id AS imageId, status, comment, reviewer, updated_at AS updatedAt
  FROM decisions WHERE review_id = ?1`;

export async function getDecisions(
  db: D1Database,
  id: string
): Promise<Decision[]> {
  const { results } = await db.prepare(DECISIONS).bind(id).all<Decision>();
  return results;
}

const CAPTION_EDITS = `SELECT id, image_id AS imageId, caption, editor, edited_at AS editedAt,
  status, applied_at AS appliedAt, commit_sha AS "commit" FROM caption_edits`;

export async function getCaptionEdits(
  db: D1Database,
  id: string
): Promise<CaptionEdit[]> {
  const { results } = await db
    .prepare(`${CAPTION_EDITS} WHERE review_id = ?1 ORDER BY id`)
    .bind(id)
    .all<CaptionEdit>();
  return results;
}

export async function getReview(
  db: D1Database,
  id: string
): Promise<ReviewDetail | undefined> {
  const [reviews, parts, decisions, edits] = await db.batch([
    db
      .prepare(
        `SELECT ${SUMMARY_COLUMNS}, r.header FROM reviews r WHERE r.id = ?1`
      )
      .bind(id),
    db
      .prepare(
        'SELECT images FROM review_images WHERE review_id = ?1 ORDER BY part'
      )
      .bind(id),
    db.prepare(DECISIONS).bind(id),
    db.prepare(`${CAPTION_EDITS} WHERE review_id = ?1 ORDER BY id`).bind(id),
  ]);
  const row = reviews?.results[0] as
    (ReviewRow & { header: string }) | undefined;
  if (!row) {
    return undefined;
  }
  const images = (parts?.results ?? []).flatMap(
    (part) => JSON.parse(part.images as string) as ReviewImage[]
  );
  return {
    ...toSummary(row),
    manifest: {
      ...(JSON.parse(row.header) as Omit<ReviewManifest, 'images'>),
      images,
    },
    decisions: (decisions?.results ?? []) as unknown as Decision[],
    captionEdits: (edits?.results ?? []) as unknown as CaptionEdit[],
  };
}

/** The newest review of a release; a branch someone compared in between is not "the latest review" */
export async function latestReviewId(
  db: D1Database
): Promise<string | undefined> {
  const row = await db
    .prepare(
      `SELECT id FROM reviews WHERE json_extract(header, '$.branch') IS NULL
       ORDER BY created_at DESC, id DESC LIMIT 1`
    )
    .first<{ id: string }>();
  return row?.id;
}

export interface DecisionInput {
  imageIds: string[];
  /** null withdraws the decision */
  status: DecisionStatus | null;
  comment: string;
  reviewer: string;
}

/** Records one decision for the given images; ids that are not part of the review are ignored */
export async function setDecisions(
  db: D1Database,
  id: string,
  input: DecisionInput,
  now: string
): Promise<number> {
  const ids = JSON.stringify(input.imageIds);
  const result = input.status
    ? await db
        .prepare(
          `INSERT INTO decisions (review_id, image_id, status, comment, reviewer, updated_at)
           SELECT ?1, ids.value, ?2, ?3, ?4, ?5 FROM json_each(?6) ids
           WHERE ids.value IN (${DECIDABLE_ITEMS})
           ON CONFLICT (review_id, image_id) DO UPDATE SET status = excluded.status,
             comment = excluded.comment, reviewer = excluded.reviewer, updated_at = excluded.updated_at`
        )
        .bind(id, input.status, input.comment, input.reviewer, now, ids)
        .run()
    : await db
        .prepare(
          `DELETE FROM decisions WHERE review_id = ?1
           AND image_id IN (SELECT value FROM json_each(?2))`
        )
        .bind(id, ids)
        .run();
  return result.meta.changes ?? 0;
}

/**
 * Closes a review once every image is decided: approved when all images were
 * accepted, changes requested as soon as one was rejected.
 */
export async function finishReview(
  db: D1Database,
  id: string,
  reviewer: string,
  now: string
): Promise<{ summary?: ReviewSummary; undecided: number }> {
  const summary = await getSummary(db, id);
  if (!summary) {
    return { undecided: 0 };
  }
  const undecided = summary.total - summary.accepted - summary.rejected;
  if (undecided > 0) {
    return { undecided };
  }
  const status: ReviewStatus =
    summary.rejected > 0 ? 'changes_requested' : 'approved';
  await db
    .prepare(
      'UPDATE reviews SET status = ?2, finished_at = ?3, finished_by = ?4 WHERE id = ?1'
    )
    .bind(id, status, now, reviewer)
    .run();
  return {
    summary: { ...summary, status, finishedAt: now, finishedBy: reviewer },
    undecided: 0,
  };
}

export async function reopenReview(db: D1Database, id: string): Promise<void> {
  await db
    .prepare(
      `UPDATE reviews SET status = 'open', finished_at = NULL, finished_by = NULL WHERE id = ?1`
    )
    .bind(id)
    .run();
}

export interface CaptionEditInput {
  imageId: string;
  path: string;
  headSha: string;
  caption: string;
  editor: string;
}

export async function addCaptionEdit(
  db: D1Database,
  id: string,
  input: CaptionEditInput,
  now: string
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO caption_edits (review_id, image_id, path, head_sha, caption, editor, edited_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
    )
    .bind(
      id,
      input.imageId,
      input.path,
      input.headSha,
      input.caption,
      input.editor,
      now
    )
    .run();
}

/** Edits the workflow has not written into the repository yet, oldest first */
export async function pendingCaptionEdits(
  db: D1Database
): Promise<PendingCaptionEdit[]> {
  const { results } = await db
    .prepare(
      `SELECT id, review_id AS reviewId, image_id AS imageId, path, head_sha AS headSha, caption,
         editor, edited_at AS editedAt, status, applied_at AS appliedAt, commit_sha AS "commit"
       FROM caption_edits WHERE status = 'pending' ORDER BY id`
    )
    .all<PendingCaptionEdit>();
  return results;
}

/** Records what the workflow did with pending edits; edits that are no longer pending stay as they are */
export async function markCaptionEdits(
  db: D1Database,
  ids: number[],
  status: Exclude<CaptionEditStatus, 'pending'>,
  commit: string | null,
  now: string
): Promise<number> {
  const result = await db
    .prepare(
      `UPDATE caption_edits SET status = ?2, applied_at = ?3, commit_sha = ?4
       WHERE status = 'pending' AND id IN (SELECT value FROM json_each(?1))`
    )
    .bind(JSON.stringify(ids), status, now, commit)
    .run();
  return result.meta.changes ?? 0;
}

/** A request that reports nothing for this long belongs to a workflow run that was cancelled */
const STALE_RUN_MS = 60 * 60 * 1000;
/** How long ended requests stay on the first page */
const RECENT_REQUESTS_MS = 3 * 24 * 60 * 60 * 1000;

const BRANCH_REQUESTS = `SELECT id, branch_key AS branchKey, source, file_name AS fileName,
  branch_name AS branchName, requested_by AS requestedBy, requested_at AS requestedAt, status,
  started_at AS startedAt, finished_at AS finishedAt, review_id AS reviewId, run_url AS runUrl, message
  FROM branch_requests`;

/** Replaces the list of branches with what the workflow read from Figma */
export async function saveBranches(
  db: D1Database,
  branches: FigmaBranch[],
  now: string
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO figma_branch_list (id, branches, refreshed_at) VALUES (1, ?1, ?2)
       ON CONFLICT (id) DO UPDATE SET branches = excluded.branches, refreshed_at = excluded.refreshed_at`
    )
    .bind(JSON.stringify(branches), now)
    .run();
}

export async function getBranches(
  db: D1Database
): Promise<Pick<BranchOverview, 'branches' | 'refreshedAt'>> {
  const row = await db
    .prepare(
      'SELECT branches, refreshed_at AS refreshedAt FROM figma_branch_list WHERE id = 1'
    )
    .first<{ branches: string; refreshedAt: string }>();
  return row
    ? {
        branches: JSON.parse(row.branches) as FigmaBranch[],
        refreshedAt: row.refreshedAt,
      }
    : { branches: [], refreshedAt: null };
}

async function failStaleRequests(db: D1Database, now: string): Promise<void> {
  await db
    .prepare(
      `UPDATE branch_requests SET status = 'failed', finished_at = ?1,
         message = 'The workflow stopped without a result. Request the comparison again.'
       WHERE status = 'running' AND started_at < ?2`
    )
    .bind(now, new Date(Date.parse(now) - STALE_RUN_MS).toISOString())
    .run();
}

/** Starts of the workflow the page remembers: enough to see how often it really runs */
const KEPT_WORKFLOW_RUNS = 30;
/** Renderings the estimate looks at, over all Figma files */
const RECENT_RENDERINGS = 50;

/** Notes that a run of the workflow started */
export async function recordWorkflowRun(
  db: D1Database,
  now: string
): Promise<void> {
  await db.batch([
    db
      .prepare('INSERT INTO branch_workflow_runs (started_at) VALUES (?1)')
      .bind(now),
    db
      .prepare(
        `DELETE FROM branch_workflow_runs WHERE started_at NOT IN (
           SELECT started_at FROM branch_workflow_runs ORDER BY started_at DESC LIMIT ?1)`
      )
      .bind(KEPT_WORKFLOW_RUNS),
  ]);
}

/** When the workflow ran and how long its renderings took, newest first */
export async function getBranchTiming(
  db: D1Database
): Promise<Pick<BranchTiming, 'runs' | 'renderings'>> {
  const [runs, renderings] = await Promise.all([
    db
      .prepare(
        'SELECT started_at AS startedAt FROM branch_workflow_runs ORDER BY started_at DESC'
      )
      .all<{ startedAt: string }>(),
    db
      .prepare(
        `SELECT source, status, started_at AS startedAt, finished_at AS finishedAt FROM branch_requests
         WHERE started_at IS NOT NULL AND finished_at IS NOT NULL
         ORDER BY id DESC LIMIT ?1`
      )
      .bind(RECENT_RENDERINGS)
      .all<{
        source: string;
        status: BranchRequestStatus;
        startedAt: string;
        finishedAt: string;
      }>(),
  ]);
  return {
    runs: runs.results.map(({ startedAt }) => startedAt),
    renderings: renderings.results
      .map(({ source, status, startedAt, finishedAt }) => ({
        source,
        seconds: (Date.parse(finishedAt) - Date.parse(startedAt)) / 1000,
        completed: status !== 'failed',
      }))
      // A request the page gave up on was not measured
      .filter(({ seconds }) => seconds < STALE_RUN_MS / 1000),
  };
}

/** Open requests and the ones that ended recently, newest first */
export async function listBranchRequests(
  db: D1Database,
  now: string
): Promise<BranchRequest[]> {
  await failStaleRequests(db, now);
  const { results } = await db
    .prepare(
      `${BRANCH_REQUESTS} WHERE removed_at IS NULL
         AND (status IN ('queued', 'running') OR finished_at > ?1)
       ORDER BY id DESC LIMIT 20`
    )
    .bind(new Date(Date.parse(now) - RECENT_REQUESTS_MS).toISOString())
    .all<BranchRequest>();
  return results;
}

/** What the workflow has to render, oldest first */
export async function queuedBranchRequests(
  db: D1Database
): Promise<BranchRequest[]> {
  const { results } = await db
    .prepare(`${BRANCH_REQUESTS} WHERE status = 'queued' ORDER BY id`)
    .all<BranchRequest>();
  return results;
}

/**
 * The branches whose last comparison still holds: the branch was not changed in
 * Figma since it was rendered, and no release was published since, so the
 * documentation it was compared with is the same. A request taken off the
 * list counts as well, its review is still there; a review taken off the
 * overview does not, whoever misses it compares the branch again.
 */
export async function currentComparisons(
  db: D1Database,
  branches: FigmaBranch[]
): Promise<Record<string, BranchComparison>> {
  const [last, release] = await db.batch<{
    branchKey?: string;
    status?: BranchComparison['status'];
    reviewId?: string | null;
    startedAt?: string;
    finishedAt?: string;
    requestedBy?: string;
    createdAt?: string | null;
  }>([
    db.prepare(
      `SELECT branch_key AS branchKey, status, review_id AS reviewId, started_at AS startedAt,
         finished_at AS finishedAt, requested_by AS requestedBy
       FROM branch_requests WHERE id IN (
         SELECT MAX(id) FROM branch_requests
         WHERE status IN ('done', 'unchanged') AND started_at IS NOT NULL AND finished_at IS NOT NULL
           AND (review_id IS NULL OR review_id NOT IN (SELECT id FROM reviews WHERE hidden_at IS NOT NULL))
         GROUP BY branch_key)`
    ),
    db.prepare(
      `SELECT MAX(created_at) AS createdAt FROM reviews WHERE json_extract(header, '$.branch') IS NULL`
    ),
  ]);
  const released = Date.parse(release?.results[0]?.createdAt ?? '');
  const compared: Record<string, BranchComparison> = {};
  for (const row of last?.results ?? []) {
    const { branchKey, status, startedAt, finishedAt, requestedBy } = row;
    const branch = branches.find(({ key }) => key === branchKey);
    if (!branch || !branchKey || !status || !startedAt || !finishedAt) {
      continue;
    }
    // Without a date from Figma nobody can tell; NaN compares false and the branch can be compared again
    const unchanged = Date.parse(branch.lastModified) < Date.parse(startedAt);
    if (unchanged && !(released > Date.parse(finishedAt))) {
      compared[branchKey] = {
        status,
        reviewId: row.reviewId ?? null,
        finishedAt,
        requestedBy: requestedBy ?? '',
      };
    }
  }
  return compared;
}

/** Queues a comparison; false while one for the same branch is waiting or running */
export async function addBranchRequest(
  db: D1Database,
  branch: FigmaBranch,
  requestedBy: string,
  now: string
): Promise<boolean> {
  await failStaleRequests(db, now);
  const result = await db
    .prepare(
      `INSERT INTO branch_requests (branch_key, source, file_name, branch_name, requested_by, requested_at)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE NOT EXISTS (
         SELECT 1 FROM branch_requests WHERE branch_key = ?1 AND status IN ('queued', 'running'))`
    )
    .bind(
      branch.key,
      branch.source,
      branch.fileName,
      branch.name,
      requestedBy,
      now
    )
    .run();
  return (result.meta.changes ?? 0) > 0;
}

/** Takes a request that ended off the list; false while it is waiting or rendering */
export async function removeBranchRequest(
  db: D1Database,
  id: number,
  now: string
): Promise<boolean> {
  const result = await db
    .prepare(
      `UPDATE branch_requests SET removed_at = ?2
       WHERE id = ?1 AND removed_at IS NULL AND status NOT IN ('queued', 'running')`
    )
    .bind(id, now)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export interface BranchRequestUpdate {
  status: Exclude<BranchRequestStatus, 'queued'>;
  reviewId: string | null;
  runUrl: string | null;
  message: string | null;
}

/** Records what the workflow reports; a request that already ended stays as it is */
export async function updateBranchRequest(
  db: D1Database,
  id: number,
  update: BranchRequestUpdate,
  now: string
): Promise<boolean> {
  const running = update.status === 'running';
  const result = await db
    .prepare(
      `UPDATE branch_requests SET status = ?2,
         started_at = CASE WHEN ?3 THEN ?4 ELSE started_at END,
         finished_at = CASE WHEN ?3 THEN NULL ELSE ?4 END,
         review_id = ?5, run_url = COALESCE(?6, run_url), message = ?7
       WHERE id = ?1 AND status IN ('queued', 'running')`
    )
    .bind(
      id,
      update.status,
      running ? 1 : 0,
      now,
      update.reviewId,
      update.runUrl,
      update.message
    )
    .run();
  return (result.meta.changes ?? 0) > 0;
}

/** Until when a device stays logged in; undefined when the session is unknown or over */
export async function sessionExpiry(
  db: D1Database,
  id: string,
  now: string
): Promise<string | undefined> {
  const row = await db
    .prepare(
      'SELECT expires_at FROM sessions WHERE id = ?1 AND expires_at > ?2'
    )
    .bind(id, now)
    .first<{ expires_at: string }>();
  return row?.expires_at;
}

/** Remembers a device and forgets the ones that did not come back in time */
export async function addSession(
  db: D1Database,
  id: string,
  now: string,
  expiresAt: string
): Promise<void> {
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?1').bind(now),
    db
      .prepare(
        'INSERT INTO sessions (id, created_at, expires_at) VALUES (?1, ?2, ?3)'
      )
      .bind(id, now, expiresAt),
  ]);
}

/** Only extends: a session that was ended in the meantime stays ended */
export async function extendSession(
  db: D1Database,
  id: string,
  expiresAt: string
): Promise<void> {
  await db
    .prepare('UPDATE sessions SET expires_at = ?2 WHERE id = ?1')
    .bind(id, expiresAt)
    .run();
}

export async function removeSession(db: D1Database, id: string): Promise<void> {
  await db.prepare('DELETE FROM sessions WHERE id = ?1').bind(id).run();
}
