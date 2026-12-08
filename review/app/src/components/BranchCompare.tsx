import {
  DSAccordion,
  DSButton,
  DSFlag,
  DSHeading,
  DSLink,
  DSNotification,
  DSSelect,
  DSText,
  DSTextUtility,
  useDSToast,
} from '@stihl-design-system/components';
import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BranchOverview,
  BranchRequest,
  BranchRequestStatus,
} from '../../../shared/manifest.ts';
import { api } from '../api.ts';
import { formatDate, formatMinutes, formatTime } from '../lib/format.ts';
import { useReviewer } from '../lib/reviewer.tsx';
import { navigate } from '../router.ts';
import styles from './BranchCompare.module.scss';

/** While a comparison is on its way the page asks again this often */
const REFRESH_MS = 20_000;

const STATUS: Record<
  BranchRequestStatus,
  {
    label: string;
    color: 'status-info' | 'status-positive' | 'status-negative';
  }
> = {
  queued: { label: 'Waiting', color: 'status-info' },
  running: { label: 'Rendering', color: 'status-info' },
  done: { label: 'Review ready', color: 'status-positive' },
  unchanged: { label: 'No differences', color: 'status-info' },
  failed: { label: 'Failed', color: 'status-negative' },
};

function isOpen(request: BranchRequest): boolean {
  return request.status === 'queued' || request.status === 'running';
}

/** When to come back for the result; the page estimates it from earlier runs of the workflow */
function expected(request: BranchRequest, now: number): string {
  const seconds = (Date.parse(request.expectedAt ?? '') - now) / 1000;
  if (Number.isNaN(seconds)) {
    return '';
  }
  return seconds < 30
    ? 'It should be ready any moment.'
    : `Expected to be ready at about ${formatTime(request.expectedAt)}, in about ${formatMinutes(seconds)}.`;
}

function progress(
  request: BranchRequest,
  now: number,
  rendering: boolean
): string {
  if (request.status === 'queued') {
    // The workflow takes requests along that arrive while it renders
    const start = rendering
      ? 'Starts after the comparison that is rendering.'
      : 'Starts with the next run of the workflow.';
    return `${start} ${expected(request, now)}`;
  }
  if (request.status === 'running') {
    return `Rendering since ${formatTime(request.startedAt)}. ${expected(request, now)}`;
  }
  return request.message ?? '';
}

interface BranchCompareProps {
  /** A comparison ended with a review, so the list of reviews has a new entry */
  onReviewReady: () => void;
  /** Changes when a branch review left or returned to the overview; the branches are read again */
  refresh: number;
}

/** Lets the reviewer compare a branch of a Figma file with the published documentation */
export function BranchCompare({ onReviewReady, refresh }: BranchCompareProps) {
  const { withName } = useReviewer();
  const { queueDSToastMessage } = useDSToast();
  const [overview, setOverview] = useState<BranchOverview>();
  const [error, setError] = useState<string>();
  const [branchKey, setBranchKey] = useState('');
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  // The moment the overview is from; "in about 5 minutes" counts from there
  const [now, setNow] = useState(() => Date.now());
  // Requests that were on their way during this visit stay in sight when they end
  const [watched, setWatched] = useState<ReadonlySet<number>>(new Set());
  const [earlierOpen, setEarlierOpen] = useState(false);
  const [removing, setRemoving] = useState<number>();
  const ready = useRef<Set<string> | null>(null);

  const show = useCallback(
    (next: BranchOverview) => {
      setOverview(next);
      setNow(Date.now());
      setError(undefined);
      const open = next.requests.filter(isOpen).map(({ id }) => id);
      setWatched((before) =>
        open.every((id) => before.has(id))
          ? before
          : new Set([...before, ...open])
      );
      const reviews = new Set(
        next.requests.flatMap(({ reviewId }) => (reviewId ? [reviewId] : []))
      );
      const known = ready.current;
      ready.current = reviews;
      if (known && [...reviews].some((id) => !known.has(id))) {
        onReviewReady();
      }
    },
    [onReviewReady]
  );
  const load = useCallback(() => {
    api
      .getBranches()
      .then(show, (failure: unknown) =>
        setError(failure instanceof Error ? failure.message : String(failure))
      );
  }, [show]);
  useEffect(load, [load, refresh]);

  const waiting = overview?.requests.some(isOpen) ?? false;
  useEffect(() => {
    if (!waiting) {
      return;
    }
    const timer = window.setInterval(load, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [waiting, load]);

  if (error && !overview) {
    return <DSNotification variant='error'>{error}</DSNotification>;
  }
  if (!overview) {
    return null;
  }

  const files = [...new Set(overview.branches.map(({ fileName }) => fileName))];
  const options = files.map((fileName) => ({
    label: fileName,
    options: overview.branches
      .filter((branch) => branch.fileName === fileName)
      .map((branch) => ({ label: branch.name, value: branch.key })),
  }));
  const rendering = overview.requests.some(
    ({ status }) => status === 'running'
  );
  const selected = overview.branches.find(({ key }) => key === branchKey);
  const usual = selected && overview.usualSeconds[selected.source];
  // The selected branch was compared and has not changed since
  const compared = selected && overview.compared[selected.key];

  const current = overview.requests.filter(
    (request) => isOpen(request) || watched.has(request.id)
  );
  const earlier = overview.requests.filter(
    (request) => !current.includes(request)
  );
  const remove = (request: BranchRequest) => {
    setRemoving(request.id);
    api
      .removeBranchRequest(request.id)
      .then(show, (failure: unknown) => {
        queueDSToastMessage(
          failure instanceof Error ? failure.message : String(failure),
          { variant: 'warning' }
        );
        load();
      })
      .finally(() => setRemoving(undefined));
  };
  const entry = (request: BranchRequest) => (
    <li key={request.id} className={styles.request}>
      <DSFlag color={STATUS[request.status].color}>
        {STATUS[request.status].label}
      </DSFlag>
      <div className={styles.requestText}>
        <DSText size='small' weight='bold'>
          {request.branchName}
        </DSText>
        <DSTextUtility size='small'>
          {request.fileName}, requested by {request.requestedBy},{' '}
          {formatDate(request.requestedAt)}
        </DSTextUtility>
        {progress(request, now, rendering) && (
          <DSText size='small'>{progress(request, now, rendering)}</DSText>
        )}
      </div>
      <div className={styles.actions}>
        {request.reviewId ? (
          <DSLink
            href={`/r/${request.reviewId}`}
            variant='highlight'
            iconName='arrow-right'
            iconPosition='right'
            onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
                event.preventDefault();
                navigate(`/r/${request.reviewId}`);
              }
            }}
          >
            Open review
          </DSLink>
        ) : (
          request.status === 'failed' &&
          request.runUrl && (
            <DSLink
              href={request.runUrl}
              target='_blank'
              variant='highlight'
              iconName='arrow-out'
              iconPosition='right'
            >
              Workflow run
            </DSLink>
          )
        )}
        {!isOpen(request) && (
          <DSButton
            type='button'
            variant='ghost'
            size='small'
            iconName='cross'
            aria={{
              'aria-label': `Remove the comparison of ${request.branchName} from this list`,
            }}
            tooltip={
              request.reviewId
                ? 'Removes the entry from this list, the review stays'
                : 'Removes the entry from this list'
            }
            loading={removing === request.id}
            onClick={() => remove(request)}
          >
            Remove
          </DSButton>
        )}
      </div>
    </li>
  );

  return (
    <section className={styles.section} aria-labelledby='branch-heading'>
      <div className={styles.intro}>
        <DSHeading tag='h2' size='medium' id='branch-heading'>
          Compare a Figma branch
        </DSHeading>
        <DSText>
          See what a branch changes before it is merged: its pages are rendered
          and compared with the published documentation. Update the branch from
          the main file in Figma first, otherwise releases published since the
          branch was created show up as differences.
        </DSText>
      </div>

      {overview.refreshedAt === null ? (
        <DSNotification variant='info'>
          The list of branches arrives with the next run of the workflow, within
          about 10 minutes.
        </DSNotification>
      ) : overview.branches.length === 0 ? (
        <DSNotification variant='info'>
          None of the documented Figma files has a branch at the moment (list
          from {formatDate(overview.refreshedAt)}).
        </DSNotification>
      ) : (
        <form
          className={styles.form}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!branchKey) {
              setMissing(true);
              return;
            }
            withName((requestedBy) => {
              setBusy(true);
              api
                .requestBranch(branchKey, requestedBy, compared !== undefined)
                .then(
                  (next) => {
                    show(next);
                    setBranchKey('');
                  },
                  (failure: unknown) => {
                    queueDSToastMessage(
                      failure instanceof Error
                        ? failure.message
                        : String(failure),
                      { variant: 'warning' }
                    );
                    load();
                  }
                )
                .finally(() => setBusy(false));
            });
          }}
        >
          <div className={styles.select}>
            <DSSelect
              id='branch'
              label='Figma branch'
              hint={
                usual
                  ? `A comparison of ${selected.fileName} is usually ready within about ${formatMinutes(usual)}`
                  : `List from ${formatDate(overview.refreshedAt)}, updated every few minutes`
              }
              options={options}
              placeholder='Select a branch'
              value={branchKey}
              required
              invalid={missing}
              systemFeedback='Select the branch to compare'
              onChange={(event) => {
                setBranchKey(event.target.value);
                setMissing(false);
              }}
            />
          </div>
          <DSButton type='submit' variant='outline' loading={busy}>
            {compared ? 'Compare again' : 'Compare branch'}
          </DSButton>
        </form>
      )}

      {selected && compared && (
        <DSNotification
          variant='info'
          customActionArea={
            compared.reviewId && (
              <DSLink
                href={`/r/${compared.reviewId}`}
                variant='highlight'
                iconName='arrow-right'
                iconPosition='right'
                onClick={(event) => {
                  if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
                    event.preventDefault();
                    navigate(`/r/${compared.reviewId}`);
                  }
                }}
              >
                Open review
              </DSLink>
            )
          }
        >
          This branch was compared on {formatDate(compared.finishedAt)}
          {compared.requestedBy && `, requested by ${compared.requestedBy}`}
          {compared.reviewId
            ? ', and has not been changed in Figma since. Comparing again gives the same review.'
            : ', showed no differences and has not been changed in Figma since.'}{' '}
          Changes of the last minutes may be missing: the page knows the
          branches as of {formatTime(overview.refreshedAt)}.
        </DSNotification>
      )}

      {current.length > 0 && (
        <ul className={styles.requests} aria-label='Requested comparisons'>
          {current.map(entry)}
        </ul>
      )}

      {earlier.length > 0 && (
        <div className={styles.earlier}>
          <DSAccordion
            size='small'
            isFlush
            chevronPosition='left'
            isOpen={earlierOpen}
            onToggle={(event) => setEarlierOpen(event.currentTarget.open)}
            summary={{
              headingText: `Earlier comparisons (${earlier.length})`,
              headingSize: 'small',
              headingTag: 'h3',
            }}
          >
            <ul className={styles.requests}>{earlier.map(entry)}</ul>
          </DSAccordion>
        </div>
      )}
    </section>
  );
}
