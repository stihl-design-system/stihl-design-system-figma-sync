import type {
  ComponentStatus,
  ImageStatus,
  ReviewComponent,
  ReviewImage,
  ReviewManifest,
  ReviewText,
} from '../../../shared/manifest.ts';

/** What the review lists and takes decisions on: a changed image, text section or published component */
export type ReviewItem =
  | {
      kind: 'image';
      id: string;
      documentKey: string;
      status: ImageStatus;
      image: ReviewImage;
    }
  | {
      kind: 'text';
      id: string;
      documentKey: string;
      status: ImageStatus;
      text: ReviewText;
    }
  | {
      kind: 'component';
      id: string;
      documentKey: string;
      status: ComponentStatus;
      /** Only additions: shown for information, takes no decision */
      breaking: boolean;
      component: ReviewComponent;
    };

export type ItemKind = ReviewItem['kind'];
export type ItemStatus = ReviewItem['status'];

/**
 * Components, images and texts in reading order: page by page as the manifest
 * lists the pages, within a page the components first and then by position.
 * Reviews from before text changes have no positions, their images keep the
 * order of the manifest.
 */
export function reviewItems(manifest: ReviewManifest): ReviewItem[] {
  const documentOrder = new Map(
    manifest.documents.map((document, index) => [document.key, index])
  );
  const items = [
    ...manifest.images.map((image, index) => ({
      item: {
        kind: 'image' as const,
        id: image.id,
        documentKey: image.documentKey,
        status: image.status,
        image,
      },
      position: image.position ?? index,
    })),
    ...(manifest.texts ?? []).map((text) => ({
      item: {
        kind: 'text' as const,
        id: text.id,
        documentKey: text.documentKey,
        status: text.status,
        text,
      },
      position: text.position,
    })),
    ...(manifest.components ?? []).map((component) => ({
      item: {
        kind: 'component' as const,
        id: component.id,
        documentKey: component.documentKey,
        status: component.status,
        breaking: component.breaking,
        component,
      },
      position: component.position,
    })),
  ];
  return items
    .sort(
      (a, b) =>
        (documentOrder.get(a.item.documentKey) ?? 0) -
          (documentOrder.get(b.item.documentKey) ?? 0) ||
        a.position - b.position
    )
    .map(({ item }) => item);
}
