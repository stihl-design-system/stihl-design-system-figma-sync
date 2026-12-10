import { execFileSync } from 'node:child_process';
import { loadConfig, resolveDocument } from '../config.ts';
import { createFigmaClient, requireToken } from '../figma/client.ts';
import { buildReview } from '../review/buildReview.ts';
import { createGitReader } from '../review/git.ts';
import { publishReview } from '../review/publish.ts';
import { syncDocuments } from '../sync/syncDocuments.ts';
import {
  countDecisions,
  describeChanges,
  needsDecision,
  reviewId,
  type BranchRequest,
  type BranchRequestStatus,
} from '../../review/shared/manifest.ts';
import { createVersionResolver, loadEnv } from './shared.ts';

/** Where the rendering of a branch is pushed to; not a branch or tag, so it shows up nowhere on GitHub */
const REVIEW_REF = 'refs/reviews';
const WORKFLOWS = '.github/workflows';
const BOT = [
  '-c',
  'user.name=github-actions[bot]',
  '-c',
  'user.email=41898282+github-actions[bot]@users.noreply.github.com',
];

function git(...args: string[]): string {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 64 * 1024 * 1024,
  }).trim();
}

function repositoryName(): string {
  if (process.env.GITHUB_REPOSITORY) {
    return process.env.GITHUB_REPOSITORY;
  }
  const match = git('remote', 'get-url', 'origin').match(
    /github\.com[:/](.+?)(?:\.git)?$/
  );
  if (!match?.[1]) {
    throw new Error('Set GITHUB_REPOSITORY to owner/name');
  }
  return match[1];
}

function runUrl(): string | null {
  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
  return GITHUB_SERVER_URL && GITHUB_REPOSITORY && GITHUB_RUN_ID
    ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`
    : null;
}

/**
 * Renders the Figma branches that were requested on the review page and
 * publishes a review of each against the documentation on the current commit.
 * The rendering is committed on top of that commit and pushed to
 * refs/reviews/<review id>, where the review page reads the images; main is
 * never touched. `--no-push` keeps the commit local (the page then shows no
 * new images).
 */
async function main(): Promise<void> {
  loadEnv();
  const push = !process.argv.includes('--no-push');
  const url = process.env.REVIEW_URL;
  const token = process.env.REVIEW_PUBLISH_TOKEN;
  if (!url || !token) {
    throw new Error('REVIEW_URL and REVIEW_PUBLISH_TOKEN are required');
  }
  const page = async <T>(path: string, body?: unknown): Promise<T> => {
    const response = await fetch(new URL(path, url), {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(
        `${path} answered ${response.status} ${(await response.text()).slice(0, 200)}`
      );
    }
    return (await response.json()) as T;
  };
  const report = (
    request: BranchRequest,
    status: Exclude<BranchRequestStatus, 'queued'>,
    details: { reviewId?: string; message?: string } = {}
  ): Promise<unknown> => {
    console.log(
      `Request ${request.id} (${request.branchName}): ${status}${details.message ? `, ${details.message}` : ''}`
    );
    return page('/api/branch-jobs/status', {
      id: request.id,
      status,
      runUrl: runUrl(),
      ...details,
    });
  };

  const seen = new Set<number>();
  /** What was requested since the last look; a request is taken once, even if its report got lost */
  const waiting = async (): Promise<BranchRequest[]> => {
    const { requests } = await page<{ requests: BranchRequest[] }>(
      '/api/branch-jobs'
    );
    const fresh = requests.filter(({ id }) => !seen.has(id));
    fresh.forEach(({ id }) => seen.add(id));
    return fresh;
  };
  const first = await waiting();
  if (first.length === 0) {
    console.log('No branch comparison was requested');
    return;
  }

  const config = loadConfig();
  // The rendering replaces these files; refuse to run over somebody's uncommitted work
  const replaced = [config.docsDir, WORKFLOWS];
  if (git('status', '--porcelain', '--', ...replaced)) {
    throw new Error(
      `Commit or discard the changes in ${replaced.join(' and ')} first`
    );
  }
  const base = git('rev-parse', 'HEAD');
  const startedOn = git('rev-parse', '--abbrev-ref', 'HEAD');
  const client = createFigmaClient(requireToken());
  const repository = repositoryName();
  let failures = 0;

  try {
    // Requests that arrive while a branch is rendered are taken along instead of waiting for the next run
    for (
      let requests = first;
      requests.length > 0;
      requests = await waiting()
    ) {
      for (const request of requests) {
        try {
          await report(request, 'running');
          const documents = config.documents
            .filter((document) => document.source === request.source)
            .map((document) => resolveDocument(config, document));
          if (documents.length === 0) {
            throw new Error(
              `No documented page comes from the Figma file "${request.source}"`
            );
          }
          git('checkout', '--quiet', '--detach', base);
          await syncDocuments({
            config,
            documents,
            client,
            // A branch has no named versions; its current state is what gets merged
            resolveVersion: createVersionResolver(client, true),
            branch: { key: request.branchKey, name: request.branchName },
          });

          git('add', '--all', '--', config.docsDir);
          const staged = git('diff', '--cached', '--name-only');
          const manifest = staged
            ? (() => {
                if (push) {
                  // The token of a workflow may push workflow files only as they are on a branch.
                  // main can have moved while the branch was rendered, so the rendering carries
                  // the workflow files of main as it is now instead of those it started from.
                  git('fetch', '--quiet', 'origin', 'HEAD');
                  git(
                    'restore',
                    '--quiet',
                    '--source=FETCH_HEAD',
                    '--staged',
                    '--worktree',
                    '--',
                    WORKFLOWS
                  );
                }
                git(
                  ...BOT,
                  'commit',
                  '--quiet',
                  '--message',
                  `review: Figma branch ${request.branchName}`
                );
                return buildReview({
                  git: createGitReader(),
                  base,
                  head: 'HEAD',
                  docsDir: config.docsDir,
                  repository,
                  log: console.log,
                });
              })()
            : undefined;
          if (!manifest || countDecisions(manifest) === 0) {
            await report(request, 'unchanged', {
              message:
                'The documented pages of this branch look and read like the published documentation, and their published components are the same. Pages that only exist in the branch are not compared.',
            });
            continue;
          }

          manifest.title = request.branchName;
          manifest.branch = {
            key: request.branchKey,
            source: request.source,
            fileName: request.fileName,
            name: request.branchName,
          };
          const id = reviewId(manifest.base.sha, manifest.head.sha);
          if (push) {
            // Before publishing, so the images are there when the review appears
            git('push', '--quiet', 'origin', `HEAD:${REVIEW_REF}/${id}`);
          }
          const published = await publishReview(manifest, url);
          console.log(
            `${request.branchName}: ${describeChanges(manifest.counts, manifest.texts?.length ?? 0, (manifest.components ?? []).filter(needsDecision).length)}, ${published.url}`
          );
          await report(request, 'done', { reviewId: published.id });
        } catch (error) {
          failures++;
          const message =
            error instanceof Error ? error.message : String(error);
          console.error(message);
          await report(request, 'failed', {
            message: /Figma API 404/.test(message)
              ? 'Figma does not know this branch any more. It may have been merged or archived.'
              : message,
          }).catch((reportError: unknown) => console.error(reportError));
        } finally {
          // Back to the commit as published, for the next request; nothing else is touched
          git(
            'restore',
            '--quiet',
            `--source=${base}`,
            '--staged',
            '--worktree',
            '--',
            ...replaced
          );
          git('clean', '--quiet', '-fd', '--', config.docsDir);
          git('checkout', '--quiet', '--detach', base);
        }
      }
    }
  } finally {
    if (startedOn !== 'HEAD') {
      git('checkout', '--quiet', startedOn);
    }
  }
  if (failures > 0) {
    process.exit(1);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
