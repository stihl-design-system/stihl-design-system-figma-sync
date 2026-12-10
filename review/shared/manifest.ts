import type { Region } from './pixelDiff.ts';

/** `renamed` is informative only: same pixels under a new file name, no decision needed */
export type ImageStatus = 'changed' | 'added' | 'removed' | 'renamed';

export interface ImageSide {
  /** Repository path, for example docs/components/button/button-168-3988.png */
  path: string;
  width: number;
  height: number;
  /** Heading trail of the chapter the figure sits in */
  section?: string;
  caption?: string;
  /** The node in Figma at the version this side was exported from */
  figmaUrl?: string;
  /** Text of the section the figure sits in, as a text change shows it */
  sectionText?: string;
}

export interface ImageDiff {
  changedPixels: number;
  /** Share of changed pixels, 0 to 1 */
  ratio: number;
  regions: Region[];
}

export interface ReviewImage {
  /** `<category dir>/<document id>/<node id>`; stable across renamed sections */
  id: string;
  documentKey: string;
  status: ImageStatus;
  resized: boolean;
  before?: ImageSide;
  after?: ImageSide;
  diff?: ImageDiff;
  /** Reading order within the document, shared with the text changes */
  position?: number;
}

/** A renamed heading is a change of the text, so texts are never only renamed */
export type TextStatus = Exclude<ImageStatus, 'renamed'>;

export interface TextSide {
  /** Heading trail, for example "Button › Formatting" */
  section: string;
  /** Heading and body as plain text: links as "text (url)", no figures or captions */
  text: string;
}

/** A section of a page whose text designers changed in Figma */
export interface ReviewText {
  /** `<category dir>/<document id>#<heading trail>` */
  id: string;
  documentKey: string;
  status: TextStatus;
  before?: TextSide;
  after?: TextSide;
  /** Reading order within the document, shared with the images */
  position: number;
}

/** `replaced`: gone and back under the same name as another component in Figma */
export type ComponentStatus = 'replaced' | 'changed' | 'added' | 'removed';

/** A published component of the library at one of the two states */
export interface ComponentSide {
  /** Node id in the Figma file */
  nodeId: string;
  /** What instances in consumer files are linked to; a branch has keys of its own */
  key: string;
  /** Number of variants; 0 for a component that is not a set */
  variants: number;
  /** The component in Figma at the version of this side */
  figmaUrl?: string;
}

/** One difference of a component: a variant, a property or a value of a variant property */
export interface ComponentChange {
  subject: 'variant' | 'property' | 'option';
  /** `replaced`: recreated under the same name, so what was linked to the previous one is not linked to it */
  change: 'removed' | 'replaced' | 'renamed' | 'added';
  /** For a value: "property: value" */
  name: string;
  /** Name before a property was renamed */
  previous?: string;
  /** Whether instances, overrides or code mappings of consumers stop working */
  breaking: boolean;
}

/** A component the library publishes, whose identity or interface changed */
export interface ReviewComponent {
  /** `<category dir>/<document id>@<node id>` */
  id: string;
  documentKey: string;
  name: string;
  status: ComponentStatus;
  /** false when only variants, properties or values were added; such a change takes no decision */
  breaking: boolean;
  before?: ComponentSide;
  after?: ComponentSide;
  changes: ComponentChange[];
  /** Before the images and texts of the page */
  position: number;
}

export interface FigmaVersionInfo {
  id: string;
  label: string;
  createdAt: string;
}

export interface ReviewDocument {
  /** `<category dir>/<document id>`, for example components/button */
  key: string;
  title: string;
  category: string;
  figmaFile?: string;
  /** The documentation page in Figma (current file state) */
  sourceUrl?: string;
  before?: FigmaVersionInfo;
  after?: FigmaVersionInfo;
}

export interface CommitInfo {
  sha: string;
  subject: string;
  date: string;
}

export type ReviewCounts = Record<ImageStatus, number>;

/** A branch of one of the documented Figma files */
export interface FigmaBranch {
  /** File key of the branch in Figma */
  key: string;
  /** Id of the main file in components.config.json */
  source: string;
  fileName: string;
  name: string;
  lastModified: string;
  /** Documented pages of the main file; lists sent before this was counted have none */
  documents?: number;
}

/** The Figma branch a review compares with the published documentation */
export type ReviewBranch = Pick<
  FigmaBranch,
  'key' | 'source' | 'fileName' | 'name'
>;

export interface ReviewManifest {
  version: 1;
  /** owner/name on GitHub; the image route reads both commits from there */
  repository: string;
  title: string;
  base: CommitInfo;
  head: CommitInfo;
  counts: ReviewCounts;
  documents: ReviewDocument[];
  images: ReviewImage[];
  /** Changed text sections; reviews created before text changes were compared have none */
  texts?: ReviewText[];
  /** Changed published components; reviews created before components were compared have none */
  components?: ReviewComponent[];
  /** Set when `head` is a rendering of a Figma branch instead of a release on main */
  branch?: ReviewBranch;
}

export type DecisionStatus = 'accepted' | 'rejected';

export interface Decision {
  /** Id of the image or the text section */
  imageId: string;
  status: DecisionStatus;
  comment: string;
  reviewer: string;
  updatedAt: string;
}

export type ReviewStatus = 'open' | 'approved' | 'changes_requested';

export interface ReviewSummary {
  id: string;
  title: string;
  createdAt: string;
  status: ReviewStatus;
  finishedAt: string | null;
  finishedBy: string | null;
  counts: ReviewCounts;
  /** Text sections that changed */
  texts: number;
  /** Published components changed in a way that breaks consumers */
  components: number;
  /** What needs a decision: images but renamed ones, text sections and breaking component changes */
  total: number;
  accepted: number;
  rejected: number;
  /** Name of the Figma branch the review was requested for; null for a release */
  branch: string | null;
  /** Who asked for the comparison of the branch; null for a release */
  requestedBy: string | null;
}

/** queued until the workflow picks it up; unchanged when the branch renders like the published pages */
export type BranchRequestStatus =
  'queued' | 'running' | 'done' | 'unchanged' | 'failed';

/** A comparison of a Figma branch that someone asked for on the review page */
export interface BranchRequest {
  id: number;
  branchKey: string;
  source: string;
  fileName: string;
  branchName: string;
  requestedBy: string;
  requestedAt: string;
  status: BranchRequestStatus;
  startedAt: string | null;
  finishedAt: string | null;
  /** The review, once the request is done */
  reviewId: string | null;
  runUrl: string | null;
  /** Why there is no review, for unchanged and failed requests */
  message: string | null;
  /** When the result is expected; only on waiting and running requests the page shows */
  expectedAt?: string;
}

/** The last comparison of a branch that has not changed since: asking again would give the same result */
export interface BranchComparison {
  status: Extract<BranchRequestStatus, 'done' | 'unchanged'>;
  /** The review, when the comparison found differences */
  reviewId: string | null;
  finishedAt: string;
  requestedBy: string;
}

/** What the first page shows about branches */
export interface BranchOverview {
  branches: FigmaBranch[];
  /** null until the workflow sent the list for the first time */
  refreshedAt: string | null;
  /** Open requests and the ones that ended recently, newest first */
  requests: BranchRequest[];
  /** Seconds from a request to its result, by the id of the Figma file (`source` of a branch) */
  usualSeconds: Record<string, number>;
  /** Branches whose last comparison still holds, by the key of the branch */
  compared: Record<string, BranchComparison>;
}

export type CaptionEditStatus = 'pending' | 'applied' | 'outdated';

/** A figure description edited on the review page */
export interface CaptionEdit {
  id: number;
  imageId: string;
  caption: string;
  editor: string;
  editedAt: string;
  /** pending until the workflow wrote it; outdated when the image changed before that */
  status: CaptionEditStatus;
  appliedAt: string | null;
  /** The commit on main that contains the description */
  commit: string | null;
}

/** What the workflow needs to write an edit into the repository */
export interface PendingCaptionEdit extends CaptionEdit {
  reviewId: string;
  /** Repository path of the image at `headSha` */
  path: string;
  headSha: string;
}

export interface ReviewDetail extends ReviewSummary {
  manifest: ReviewManifest;
  decisions: Decision[];
  /** Every edit of the review, oldest first; the last one of an image is its description */
  captionEdits: CaptionEdit[];
}

export function reviewId(base: string, head: string): string {
  return `${base.slice(0, 7)}-${head.slice(0, 7)}`;
}

/** Renamed images and component changes that only add something are shown for information */
export function needsDecision(item: {
  status: ImageStatus | ComponentStatus;
  breaking?: boolean;
}): boolean {
  return item.status !== 'renamed' && item.breaking !== false;
}

/** Number of images, text sections and components of a review that take a decision */
export function countDecisions(
  manifest: Pick<ReviewManifest, 'images' | 'texts' | 'components'>
): number {
  return (
    manifest.images.filter(needsDecision).length +
    (manifest.texts?.length ?? 0) +
    (manifest.components ?? []).filter(needsDecision).length
  );
}

export function countImages(
  images: Pick<ReviewImage, 'status'>[]
): ReviewCounts {
  const counts: ReviewCounts = { changed: 0, added: 0, removed: 0, renamed: 0 };
  for (const image of images) {
    counts[image.status]++;
  }
  return counts;
}

/**
 * Breaking component changes first, then images and text sections, for example
 * "1 breaking component change; 2 changed, 1 added images; 3 text sections"
 */
export function describeChanges(
  counts: ReviewCounts,
  texts: number,
  components = 0
): string {
  const images = (['changed', 'added', 'removed', 'renamed'] as const).some(
    (status) => counts[status] > 0
  )
    ? `${describeCounts(counts)} ${Object.values(counts).reduce((sum, count) => sum + count, 0) === 1 ? 'image' : 'images'}`
    : '';
  const sections =
    texts > 0
      ? `${texts} ${texts === 1 ? 'text section' : 'text sections'}`
      : '';
  const breaking =
    components > 0
      ? `${components} breaking component ${components === 1 ? 'change' : 'changes'}`
      : '';
  return (
    [breaking, images, sections].filter(Boolean).join('; ') || 'no changes'
  );
}

export function describeCounts(counts: ReviewCounts): string {
  const parts = (['changed', 'added', 'removed', 'renamed'] as const)
    .filter((status) => counts[status] > 0)
    .map((status) => `${counts[status]} ${status}`);
  return parts.length > 0 ? parts.join(', ') : 'no changes';
}
