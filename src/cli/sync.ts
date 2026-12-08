import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import {
  loadConfig,
  resolveDocument,
  selectDocuments,
  type SyncConfig,
} from '../config.ts';
import { createFigmaClient, requireToken } from '../figma/client.ts';
import { createCaptionProviderFromEnv } from '../images/captionImages.ts';
import {
  parseHeadings,
  renderIndex,
  type IndexEntry,
} from '../markdown/renderIndex.ts';
import type { Frontmatter } from '../markdown/renderMarkdown.ts';
import { syncDocuments } from '../sync/syncDocuments.ts';
import {
  createVersionResolver,
  loadEnv,
  parseArgs,
  readFrontmatter,
} from './shared.ts';

/** Rebuilds the index from every document on disk, not only the ones synced in this run. */
async function writeIndex(config: SyncConfig): Promise<void> {
  const entries: IndexEntry[] = [];
  for (const document of config.documents) {
    const { output } = resolveDocument(config, document);
    const markdown = await readFile(output, 'utf8').catch(() => undefined);
    const frontmatter = readFrontmatter(output);
    if (!markdown || !frontmatter) {
      continue;
    }
    entries.push({
      frontmatter: frontmatter as Frontmatter,
      path: output,
      headings: parseHeadings(markdown),
    });
  }
  const index = renderIndex(entries, config.indexOutput);
  const existing = await readFile(config.indexOutput, 'utf8').catch(
    () => undefined
  );
  if (existing === index) {
    return;
  }
  await mkdir(dirname(config.indexOutput), { recursive: true });
  await writeFile(config.indexOutput, index);
  console.log(`  wrote ${config.indexOutput} (${entries.length} documents)`);
}

async function main(): Promise<void> {
  loadEnv();
  const config = loadConfig();
  const { documents, latest, pinned } = parseArgs(process.argv.slice(2));
  const client = createFigmaClient(requireToken());
  const resolveVersion = createVersionResolver(client, latest);
  const captionProvider = createCaptionProviderFromEnv();
  console.log(
    captionProvider
      ? `Image captions: ${captionProvider.model} (cached per image)`
      : 'Image captions: cache only (set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN or CAPTION_API_* to describe new images)'
  );

  await syncDocuments({
    config,
    documents: selectDocuments(config, documents),
    client,
    resolveVersion,
    pinned,
    captionProvider,
  });

  await writeIndex(config);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
