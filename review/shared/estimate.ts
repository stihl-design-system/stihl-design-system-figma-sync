import type { BranchRequest } from './manifest.ts';

/** From the start of a workflow run to its first rendering: runner, checkout, npm ci */
const SETUP_SECONDS = 90;
/** Until enough runs were seen. The schedule says 5 minutes, GitHub starts it later than that */
const DEFAULT_RUN_INTERVAL_SECONDS = 600;
/** For a Figma file that was never rendered from a branch: measured on the first comparisons */
const SECONDS_PER_DOCUMENT = 30;
const DEFAULT_RENDER_SECONDS = 300;
const RECENT_RENDERINGS = 5;
const MIN_RUN_GAPS = 3;

/** What the page has seen of the workflow so far */
export interface BranchTiming {
  /** Starts of the workflow runs, newest first */
  runs: string[];
  /** Renderings that ended with a result, newest first */
  renderings: { source: string; seconds: number }[];
  /** Documented pages per Figma file, by its id in components.config.json */
  documents: Record<string, number>;
}

function sorted(values: number[]): number[] {
  return [...values].sort((a, b) => a - b);
}

/**
 * How long the next run of the workflow is away at most, in seconds. The upper
 * quartile of the gaps seen: an estimate that is too late costs less than one
 * that sends people back to a page that is not ready.
 */
export function runIntervalSeconds({ runs }: BranchTiming): number {
  const starts = runs.map((run) => Date.parse(run));
  const gaps = sorted(
    starts.flatMap((start, index) => {
      const before = starts[index + 1];
      return before === undefined ? [] : [(start - before) / 1000];
    })
  );
  return gaps.length < MIN_RUN_GAPS
    ? DEFAULT_RUN_INTERVAL_SECONDS
    : (gaps[Math.ceil(gaps.length * 0.75) - 1] ?? DEFAULT_RUN_INTERVAL_SECONDS);
}

/** How long rendering a branch of this Figma file takes: as the last times, else by its number of pages */
export function renderSeconds(source: string, timing: BranchTiming): number {
  const measured = sorted(
    timing.renderings
      .filter((rendering) => rendering.source === source)
      .slice(0, RECENT_RENDERINGS)
      .map(({ seconds }) => seconds)
  );
  const median = measured[Math.floor(measured.length / 2)];
  if (median !== undefined) {
    return median;
  }
  const documents = timing.documents[source];
  return documents ? documents * SECONDS_PER_DOCUMENT : DEFAULT_RENDER_SECONDS;
}

/** From a request to its result when nothing else is waiting, in seconds */
export function usualSeconds(source: string, timing: BranchTiming): number {
  return Math.round(
    runIntervalSeconds(timing) + SETUP_SECONDS + renderSeconds(source, timing)
  );
}

/**
 * When the open requests are expected to have their result, by request id.
 * The workflow renders one branch after the other, oldest request first, and
 * takes requests that arrive while it renders along in the same run.
 */
export function expectedTimes(
  requests: BranchRequest[],
  timing: BranchTiming,
  now: number
): Map<number, string> {
  const expected = new Map<number, string>();
  const oldestFirst = [...requests].sort((a, b) => a.id - b.id);
  const running = oldestFirst.filter(({ status }) => status === 'running');
  const queued = oldestFirst.filter(({ status }) => status === 'queued');

  let free: number;
  if (running.length > 0) {
    free = now;
    for (const request of running) {
      const end =
        Date.parse(request.startedAt ?? '') +
        renderSeconds(request.source, timing) * 1000;
      // Later than usual: any moment now
      const at = Number.isNaN(end) ? now : Math.max(end, now);
      expected.set(request.id, new Date(at).toISOString());
      free = Math.max(free, at);
    }
  } else {
    const lastRun = Date.parse(timing.runs[0] ?? '');
    const first = queued[0];
    if (first && Date.parse(first.requestedAt) <= lastRun) {
      // The run that started after the request is still setting up
      free = Math.max(lastRun + SETUP_SECONDS * 1000, now);
    } else {
      const interval = runIntervalSeconds(timing) * 1000;
      const nextRun = Number.isNaN(lastRun)
        ? now + interval
        : lastRun + interval;
      // A run that is overdue can start any moment
      free = Math.max(nextRun, now) + SETUP_SECONDS * 1000;
    }
  }
  for (const request of queued) {
    free += renderSeconds(request.source, timing) * 1000;
    expected.set(request.id, new Date(free).toISOString());
  }
  return expected;
}
