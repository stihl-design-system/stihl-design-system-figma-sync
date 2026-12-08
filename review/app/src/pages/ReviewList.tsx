import {
  DSButton,
  DSLinkCard,
  DSNotification,
  DSSkeleton,
  DSText,
  DSTitle,
} from '@stihl-design-system/components';
import { useCallback, useEffect, useState } from 'react';
import {
  describeChanges,
  type ReviewSummary,
} from '../../../shared/manifest.ts';
import { api } from '../api.ts';
import { BranchCompare } from '../components/BranchCompare.tsx';
import { formatDate, REVIEW_STATUS, undecided } from '../lib/format.ts';
import { usePageTitle } from '../lib/usePageTitle.ts';
import { navigate } from '../router.ts';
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
          setError(undefined);
          setChanges((count) => count + 1);
        },
        (failure: unknown) =>
          setError(failure instanceof Error ? failure.message : String(failure))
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
              return (
                <li key={review.id} className={styles.item}>
                  <DSLinkCard
                    href={`/r/${review.id}`}
                    className={styles.card}
                    cardClassNames={{
                      footerWrapper: styles.cardFooter,
                      heading:
                        review.branch !== null ? styles.beside : undefined,
                    }}
                    heading={{
                      headingText: review.title,
                      headingTag: 'h2',
                      headingSize: 'small',
                    }}
                    flags={[
                      { children: status.label, color: status.color },
                      ...(review.branch !== null
                        ? [{ children: 'Figma branch', color: 'status-info' }]
                        : []),
                      ...(review.id === latest
                        ? [{ children: 'Latest', color: 'promo-neutral' }]
                        : []),
                    ]}
                    flagListAriaLabel='Status'
                    description={`${describeChanges(review.counts, review.texts)}. ${progress(review)}.`}
                    metaData={`Created ${formatDate(review.createdAt)}${review.requestedBy ? `, requested by ${review.requestedBy}` : ''}`}
                    onClick={(event) => {
                      if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
                        event.preventDefault();
                        navigate(`/r/${review.id}`);
                      }
                    }}
                  />
                  {review.branch !== null && (
                    // Beside the card, not in it: the whole card is a link
                    <div className={styles.remove}>
                      <DSButton
                        type='button'
                        variant='ghost'
                        size='small'
                        iconName='cross'
                        hideLabel
                        tooltip='Remove from this overview'
                        loading={busy === review.id}
                        onClick={() => move(review, true)}
                      >
                        Remove the review of {review.title} from this overview
                      </DSButton>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
