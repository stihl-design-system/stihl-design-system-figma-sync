import {
  DSActionCard,
  DSButton,
  DSFlag,
  DSHeading,
  DSNotification,
  DSSkeleton,
  DSText,
  DSTextUtility,
  DSTitle,
} from '@stihl-design-system/components';
import { useCallback, useEffect, useState } from 'react';
import {
  describeChanges,
  type ReviewSummary,
} from '../../../shared/manifest.ts';
import { api } from '../api.ts';
import { BranchCompare } from '../components/BranchCompare.tsx';
import { RemoveReviewDialog } from '../components/Dialogs.tsx';
import { RouteLink } from '../components/RouteLink.tsx';
import { formatDate, REVIEW_STATUS, undecided } from '../lib/format.ts';
import { usePageTitle } from '../lib/usePageTitle.ts';
import styles from './ReviewList.module.scss';

function progress(review: ReviewSummary): string {
  if (review.status !== 'open') {
    return `${review.finishedBy ?? 'Unknown'}, ${formatDate(review.finishedAt)}`;
  }
  const remaining = undecided(review);
  return remaining === 0
    ? 'All changes decided, ready to finish'
    : `${remaining} of ${review.total} changes to decide`;
}

export function ReviewList() {
  const [reviews, setReviews] = useState<ReviewSummary[]>();
  const [error, setError] = useState<string>();
  // The branch review that was just taken off the overview, while it can be brought back
  const [removed, setRemoved] = useState<ReviewSummary>();
  // The branch review the dialog asks about before it is taken off the overview
  const [asking, setAsking] = useState<ReviewSummary>();
  const [busy, setBusy] = useState<string>();
  // Counts up when a branch review leaves or returns: the branch section knows which comparisons still hold
  const [changes, setChanges] = useState(0);
  usePageTitle();

  const load = useCallback(() => {
    api
      .listReviews()
      .then(setReviews, (failure: unknown) =>
        setError(failure instanceof Error ? failure.message : String(failure))
      );
  }, []);
  useEffect(load, [load]);
  const move = (review: ReviewSummary, hide: boolean) => {
    setBusy(review.id);
    (hide ? api.hideReview(review.id) : api.restoreReview(review.id))
      .then(
        (next) => {
          setReviews(next);
          setRemoved(hide ? review : undefined);
          setAsking(undefined);
          setError(undefined);
          setChanges((count) => count + 1);
        },
        (failure: unknown) => {
          setAsking(undefined);
          setError(
            failure instanceof Error ? failure.message : String(failure)
          );
        }
      )
      .finally(() => setBusy(undefined));
  };
  // "Latest" is the newest release, the one the fixed link /latest leads to
  const latest = reviews?.find((review) => review.branch === null)?.id;

  return (
    <main id='main' className={styles.page}>
      <div className={styles.content}>
        <header className={styles.intro}>
          <DSTitle size='large'>Design reviews</DSTitle>
          <DSText>
            Every Figma documentation release that changes images gets a review.
            Check whether each change was intended, accept or reject it, and
            finish the review.
          </DSText>
        </header>

        <BranchCompare onReviewReady={load} refresh={changes} />

        {error && <DSNotification variant='error'>{error}</DSNotification>}
        {removed && (
          <DSNotification
            variant='success'
            onClose={() => setRemoved(undefined)}
            customActionArea={
              <DSButton
                type='button'
                variant='outline'
                size='small'
                loading={busy === removed.id}
                onClick={() => move(removed, false)}
              >
                Undo
              </DSButton>
            }
          >
            The review of the branch "{removed.title}" was removed from this
            overview.
          </DSNotification>
        )}
        {!reviews && !error && (
          <DSSkeleton variant='multi-line' textLineCount={4} />
        )}
        {reviews?.length === 0 && (
          <DSNotification variant='info'>
            There are no reviews yet. The first one appears after the next Figma
            documentation release that changes images.
          </DSNotification>
        )}
        {reviews && reviews.length > 0 && (
          <ul className={styles.reviews}>
            {reviews.map((review) => {
              const status = REVIEW_STATUS[review.status];
              const heading = `review-${review.id}`;
              return (
                <li key={review.id}>
                  <DSActionCard
                    aria={{ 'aria-labelledby': heading }}
                    className={styles.card}
                    classNameContentWrapper={styles.cardContent}
                  >
                    {/* Makes the whole card the link to the review; the action in the footer stays its own control */}
                    <DSActionCard.PrimaryAction
                      linkComponent={<RouteLink to={`/r/${review.id}`} />}
                    >
                      Open the review {review.title}
                    </DSActionCard.PrimaryAction>
                    <DSActionCard.Header className={styles.cardHeader}>
                      <DSHeading tag='h2' size='small' id={heading}>
                        {review.title}
                      </DSHeading>
                      <DSText>
                        {describeChanges(
                          review.counts,
                          review.texts,
                          review.components
                        )}
                        . {progress(review)}.
                      </DSText>
                      <ul className={styles.flags} aria-label='Status'>
                        <li>
                          <DSFlag color={status.color}>{status.label}</DSFlag>
                        </li>
                        {review.components > 0 && (
                          <li>
                            <DSFlag color='status-warning'>
                              Breaks consumer files
                            </DSFlag>
                          </li>
                        )}
                        {review.branch !== null && (
                          <li>
                            <DSFlag color='status-info'>Figma branch</DSFlag>
                          </li>
                        )}
                        {review.id === latest && (
                          <li>
                            <DSFlag color='promo-neutral'>Latest</DSFlag>
                          </li>
                        )}
                      </ul>
                    </DSActionCard.Header>
                    <DSActionCard.Footer className={styles.cardFooter}>
                      <DSTextUtility size='small'>
                        Created {formatDate(review.createdAt)}
                        {review.requestedBy &&
                          `, requested by ${review.requestedBy}`}
                      </DSTextUtility>
                      {review.branch !== null && (
                        <DSButton
                          type='button'
                          variant='outline'
                          size='small'
                          iconName='cross'
                          aria={{
                            'aria-label': `Remove the review of ${review.title} from this overview`,
                          }}
                          onClick={() => setAsking(review)}
                        >
                          Remove
                        </DSButton>
                      )}
                    </DSActionCard.Footer>
                  </DSActionCard>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <RemoveReviewDialog
        isOpen={asking !== undefined}
        title={asking?.title ?? ''}
        busy={busy !== undefined}
        onRemove={() => asking && move(asking, true)}
        onClose={() => setAsking(undefined)}
      />
    </main>
  );
}
