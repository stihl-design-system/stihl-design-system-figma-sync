import type { ReviewManifest } from '../../review/shared/manifest.ts';

export interface PublishedReview {
  id: string;
  url: string;
  /** false when the review of these two commits already existed */
  created: boolean;
}

/** Creates or updates the review on the review page */
export async function publishReview(
  manifest: ReviewManifest,
  url: string
): Promise<PublishedReview> {
  const token = process.env.REVIEW_PUBLISH_TOKEN;
  if (!token) {
    throw new Error('REVIEW_PUBLISH_TOKEN is required for --publish');
  }
  const response = await fetch(new URL('/api/reviews', url), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(manifest),
  });
  if (!response.ok) {
    throw new Error(
      `Publishing the review failed: ${response.status} ${(await response.text()).slice(0, 300)}`
    );
  }
  return (await response.json()) as PublishedReview;
}
