import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import {
  headingLevelsFor,
  type ResolvedDocument,
  type SourceConfig,
  type SyncConfig,
} from '../config.ts';
import { readFrontmatter, type TargetVersion } from '../cli/shared.ts';
import { collectBlocks } from '../extract/collectBlocks.ts';
import {
  collectComponents,
  COMPONENTS_FILE,
  parseComponents,
  serializeComponents,
  type FigmaComponent,
} from '../extract/collectComponents.ts';
import type { FigmaClient } from '../figma/client.ts';
import {
  captionImages,
  readImages,
  type CaptionProvider,
} from '../images/captionImages.ts';
import { exportImages } from '../images/exportImages.ts';
import { figmaNodeUrl, renderMarkdown } from '../markdown/renderMarkdown.ts';
import { compareComponents } from '../review/compareComponents.ts';

const PACKAGE_NAME = '@stihl-design-system/components';

function withoutSyncedAt(markdown: string): string {
  return markdown.replace(/^syncedAt: .*$/m, '');
}

/**
 * Writes the published components of a page next to its images, where the
 * review compares them between two states, and names the ones that changed in
 * a way that breaks consumers.
 */
async function writeComponents(
  imageDir: string,
  components: FigmaComponent[],
  identity: 'key' | 'id',
  log: (message: string) => void
): Promise<void> {
  const path = join(imageDir, COMPONENTS_FILE);
  const existing = await readFile(path, 'utf8').catch(() => undefined);
  // A page that publishes nothing gets no file; one that stopped publishing keeps an empty list as the record of that
  if (components.length === 0 && existing === undefined) {
    return;
  }
  const serialized = serializeComponents(components);
  if (serialized === existing) {
    return;
  }
  for (const { name, status, breaking } of compareComponents(
    parseComponents(existing) ?? components,
    components,
    identity
  )) {
    if (breaking) {
      log(
        `  WARNING: published component "${name}" was ${status === 'changed' ? 'changed in a way that breaks consumers' : status}`
      );
    }
  }
  await mkdir(imageDir, { recursive: true });
  await writeFile(path, serialized);
  log(`  wrote ${path} (${components.length} published components)`);
}

export interface SyncOptions {
  config: SyncConfig;
  documents: ResolvedDocument[];
  client: FigmaClient;
  resolveVersion: (file: SourceConfig) => Promise<TargetVersion>;
  /** Re-render at the version recorded in the existing frontmatter */
  pinned?: boolean;
  /** Describes new images; without one only cached and structural descriptions are used */
  captionProvider?: CaptionProvider;
  /**
   * Read the pages from this branch of their Figma file instead of the file
   * itself. The result is for a review only and never reaches main.
   */
  branch?: { key: string; name: string };
  log?: (message: string) => void;
}

/** Regenerates Markdown and images of the given documents from Figma */
export async function syncDocuments(options: SyncOptions): Promise<void> {
  const { config, client, resolveVersion, pinned, captionProvider, branch } =
    options;
  const log = options.log ?? console.log;

  for (const document of options.documents) {
    const { file } = document;
    // A branch is a file of its own in Figma; node ids are the same as in the main file
    const figmaFile = branch ? { ...file, fileKey: branch.key } : file;
    const previous = readFrontmatter(document.output);
    // --pinned re-renders captions or template changes without following a new Figma version
    const version =
      pinned && previous?.figmaVersion
        ? {
            id: previous.figmaVersion,
            label: previous.figmaVersionLabel ?? '',
            createdAt: previous.figmaVersionCreatedAt ?? '',
          }
        : await resolveVersion(figmaFile);
    // The state of a branch has no version label; the review names it after the branch
    const target = branch
      ? { ...version, label: `Branch: ${branch.name}` }
      : version;
    log(
      `Syncing ${document.id} from ${file.name} / ${document.nodeId} (version ${target.id}, ${target.label || 'current file state'})`
    );
    const response = await client.getNodes(
      figmaFile.fileKey,
      [document.nodeId],
      target.id
    );
    const node = response.nodes[document.nodeId];
    if (!node && branch) {
      // The page was added to the main file after the branch was created
      log(`  skipped, the page does not exist in the branch`);
      continue;
    }
    if (!node) {
      throw new Error(
        `Node ${document.nodeId} not found in file ${file.fileKey} (${file.name})`
      );
    }

    await writeComponents(
      document.imageDir,
      collectComponents(node),
      // A branch has keys of its own, but the node ids of its main file
      branch ? 'id' : 'key',
      log
    );

    const blocks = collectBlocks(node.document, {
      // Links between pages keep pointing to the main file, so a branch differs only where it was edited
      fileKey: file.fileKey,
      headingLevels: headingLevelsFor(config, file),
    });

    // Same version renders identically; skip the slow re-export (delete the folder to force it)
    const reuseExisting = previous?.figmaVersion === target.id;
    // Read before the export overwrites or removes them, so boards without a visible change keep their captions
    const previousImages =
      reuseExisting || branch
        ? []
        : await readImages(document.imageDir, config.imageExport.format);

    const imagePaths = await exportImages(blocks, {
      client,
      fileKey: figmaFile.fileKey,
      imageDir: document.imageDir,
      markdownPath: document.output,
      format: config.imageExport.format,
      scale: config.imageExport.scale,
      version: target.id,
      reuseExisting,
    });

    // A branch is compared for its design: its figures get no description, generated or cached
    const captions = branch
      ? undefined
      : await captionImages(blocks, imagePaths, {
          imageDir: document.imageDir,
          format: config.imageExport.format,
          document: { title: document.title, category: document.category },
          provider: captionProvider,
          previousImages,
          log,
        });

    const markdown = renderMarkdown(blocks, {
      imagePaths,
      captions,
      frontmatter: {
        id: document.id,
        title: document.title,
        category: document.category,
        importNames: document.importNames,
        package: document.importNames?.length ? PACKAGE_NAME : undefined,
        keywords: document.keywords,
        figmaFile: file.name,
        figmaProject: file.project,
        figmaFileKey: file.fileKey,
        figmaBranchKey: branch?.key,
        figmaNodeId: document.nodeId,
        figmaVersion: target.id,
        figmaVersionLabel: target.label,
        figmaVersionCreatedAt: target.createdAt,
        syncedAt: new Date().toISOString(),
        sourceUrl: figmaNodeUrl(file.fileKey, document.nodeId, branch?.key),
      },
    });

    const existing = await readFile(document.output, 'utf8').catch(
      () => undefined
    );
    if (existing && withoutSyncedAt(existing) === withoutSyncedAt(markdown)) {
      log(`  ${document.output} unchanged (syncedAt ${previous?.syncedAt})`);
      continue;
    }

    await mkdir(dirname(document.output), { recursive: true });
    await writeFile(document.output, markdown);
    log(
      `  wrote ${document.output} (${blocks.length} blocks, ${imagePaths.size} images)`
    );
  }
}
