import type {
  BranchOverview,
  CaptionEdit,
  Decision,
  DecisionStatus,
  ReviewDetail,
  ReviewSummary,
} from '../../shared/manifest.ts';

async function request<T>(
  path: string,
  body?: unknown,
  method = body === undefined ? 'GET' : 'POST'
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers:
      body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const failure = (await response.json().catch(() => undefined)) as
      { error?: string } | undefined;
    throw new Error(failure?.error ?? `Request failed (${response.status})`);
  }
  return (await response.json()) as T;
}

export const api = {
  listReviews: () =>
    request<{ reviews: ReviewSummary[] }>('/api/reviews').then(
      ({ reviews }) => reviews
    ),
  getReview: (id: string) => request<ReviewDetail>(`/api/reviews/${id}`),
  /** Takes the review of a Figma branch off the overview; it stays reachable through its link */
  hideReview: (id: string) =>
    request<{ reviews: ReviewSummary[] }>(
      `/api/reviews/${id}`,
      undefined,
      'DELETE'
    ).then(({ reviews }) => reviews),
  restoreReview: (id: string) =>
    request<{ reviews: ReviewSummary[] }>(
      `/api/reviews/${id}/restore`,
      {}
    ).then(({ reviews }) => reviews),
  decide: (
    id: string,
    input: {
      imageIds: string[];
      status: DecisionStatus | null;
      comment?: string;
      reviewer: string;
    }
  ) =>
    request<{ decisions: Decision[] }>(`/api/reviews/${id}/decisions`, input),
  finish: (id: string, reviewer: string) =>
    request<ReviewSummary>(`/api/reviews/${id}/finish`, { reviewer }),
  reopen: (id: string) =>
    request<ReviewSummary>(`/api/reviews/${id}/reopen`, {}),
  getBranches: () => request<BranchOverview>('/api/branches'),
  /** `again` asks for a branch that has not changed since its last comparison */
  requestBranch: (branchKey: string, requestedBy: string, again: boolean) =>
    request<BranchOverview>('/api/branches/requests', {
      branchKey,
      requestedBy,
      again,
    }),
  /** Takes an ended comparison off the list; its review stays */
  removeBranchRequest: (id: number) =>
    request<BranchOverview>(
      `/api/branches/requests/${id}`,
      undefined,
      'DELETE'
    ),
  editCaption: (
    id: string,
    input: { imageId: string; caption: string; editor: string }
  ) =>
    request<{ captionEdits: CaptionEdit[] }>(
      `/api/reviews/${id}/captions`,
      input
    ),
};
