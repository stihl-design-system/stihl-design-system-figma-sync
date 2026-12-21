# stihl-design-system-figma-sync

Technical spike (DS-1524): extract STIHL Design System documentation from Figma into Markdown files, keep them in sync with Figma, and prepare them as a source for an MCP server.

Scope of the spike: a single component (Accordion).

- Implementation plan: [PLAN.md](PLAN.md)
- Findings and next steps: [FINDINGS.md](FINDINGS.md)
- Decisions: [change detection](docs/decisions/001-change-detection.md), [image handling](docs/decisions/002-image-handling.md), [Markdown structure for agents](docs/decisions/003-markdown-structure.md), [MCP hosting](docs/decisions/004-mcp-hosting.md), [visual review](docs/decisions/005-visual-review.md)
- Design review of changed images: https://design-review.stihl-design-system.workers.dev (see [Design review](#design-review))
- Generated documentation: start at [docs/index.md](docs/index.md)
- Jira: [DS-1524](https://andreasstihl.atlassian.net/browse/DS-1524)

## Usage

Requires Node 24 (`.nvmrc`) and a Figma personal access token with `file_content:read` and `file_metadata:read` in `.env`:

```
FIGMA_TOKEN=figd_...
```

| Command                                | Purpose                                                                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `npm run sync`                         | Regenerate Markdown and PNGs from the latest named Figma version                                                           |
| `npm run sync -- --document accordion` | Regenerate a single document                                                                                               |
| `npm run sync -- --latest`             | Use the current (unpublished) file state instead of the latest named version                                               |
| `npm run check`                        | Compare the latest named version of every Figma file with the frontmatter; exit 1 when outdated (used by CI)               |
| `npm run fetch:fixture`                | Refresh the pruned nodes fixture in `test/fixtures/` used by the unit tests                                                |
| `npm run review -- --base <commit>`    | Compare images, texts and published components of two commits and write `.tmp/review.json`; `--publish` creates the review |
| `npm run branch-review`                | Render the Figma branches requested on the review page and publish their reviews (used by CI)                              |
| `npm run review:dev`, `review:build`   | Run or build the review page (see [Design review](#design-review))                                                         |
| `npm run test:unit`                    | Unit and snapshot tests (no token needed)                                                                                  |
| `npm run typecheck`, `lint`, `format`  | Tooling mirrors the main design system repository                                                                          |

Output: `docs/<category>/<id>.md` (for example `docs/components/accordion.md`) with frontmatter (`importNames`, `keywords`, `figmaFile`, `figmaVersion`, `figmaVersionLabel`, `sourceUrl`, ...), images in `docs/<category>/<id>/*.png`, and `docs/index.md` as the generated catalogue of all documents and their chapters. The categories mirror the four projects of the Figma team "Design System": `foundations/` (01. Fundamentals), `components/` (02. Core Components), `patterns/` (03. Platform Libraries), `guidelines/` (04. Guidelines, Onboarding, Processes). Nothing under those folders or `docs/index.md` is edited by hand. The structure is explained in [docs/decisions/003-markdown-structure.md](docs/decisions/003-markdown-structure.md).

[components.config.json](components.config.json) lists the Figma files (`sources`, one per library file) and the documented pages (`documents`, each with `source`, `category`, `nodeId`, optional `importNames` and `keywords`). Adding a page is one config entry; output paths are derived from category and id.

Designers publish documentation by saving a named version in Figma (File > Save to version history). Unlabelled autosave versions are ignored.

## How it works

1. `src/figma/client.ts` wraps the REST API (`X-Figma-Token`, retry on 429, 5xx and network errors) and resolves the latest named version per file from `/versions`.
2. `src/extract/collectBlocks.ts` walks the page node tree in reading order and produces `heading | paragraph | list | image | note` blocks. Headings come from font size plus bold weight, lists from `lineTypes`, links from `hyperlink` styles, images from frames named `Frame For Specs`, notes from `notification` instances (designers' callouts). Component definitions, UI instances and loose canvas text are skipped. `src/extract/collectComponents.ts` records what the page publishes to the library (component sets with their variants and properties, and single components; names starting with `.` or `_` are not published) in `components.json` next to the images, for the design review.
3. `src/images/exportImages.ts` exports the image nodes as PNG in batches, pinned to the same version, and downloads the temporary URLs immediately. Images of an unchanged version are reused instead of re-rendered (delete the image folder to force a re-export).
4. `src/extract/figureFacts.ts` reads what each exported board contains from its layers (labels, measurements, callouts, component variants, Do/Don't chip) and `src/images/captionImages.ts` turns that plus a vision model (Workers AI, `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` with Workers AI access, or any OpenAI compatible endpoint via `CAPTION_API_URL`, `CAPTION_API_KEY`, `CAPTION_MODEL`) into a caption line under every image. Captions are cached per image content in `captions.json` next to the images (a description edited on the review page is kept there with `editedBy` and `editedAt` and used as is); without credentials the structural facts are rendered alone. See the addendum in [docs/decisions/002-image-handling.md](docs/decisions/002-image-handling.md).
5. `src/markdown/renderMarkdown.ts` renders the blocks and frontmatter and closes gaps in the heading hierarchy (Figma often jumps from H2 to H4). `syncedAt` only changes when the content changes, so a sync without Figma changes creates no diff.
6. `src/markdown/renderIndex.ts` rebuilds `docs/index.md` from all generated documents: conventions for agents, one entry per document with code component, keywords, Figma version and a linked H2/H3 outline.
7. `.github/workflows/sync.yml` polls every 30 minutes and, when any source file has a new named version, opens a pull request with regenerated files and merges it right away. Nobody reviews the pull request; Design reviews the changed images on the review page after the merge (see below). A merge by the workflow token starts no other workflows, so the sync workflow starts the design review and the MCP deployment itself. If the merge fails, the pull request stays open; while it is open and was generated from the same commit on `main` and the same Figma versions, later runs skip the sync. `.github/workflows/captions.yml` runs daily with `--pinned` (stays on the synced versions), describes images the Workers AI quota did not cover yet and merges its pull request the same way.

## Design review

After a Figma documentation release, Design checks on https://design-review.stihl-design-system.workers.dev which images and texts changed, whether a published component changed in a way that breaks consumer files, and whether every change was intended. The page asks for the shared team login once per device and then stays logged in for 90 days after the last visit; "Log out" in the top bar ends that. [docs/decisions/005-visual-review.md](docs/decisions/005-visual-review.md) explains the choices.

1. `.github/workflows/review.yml` runs after the sync workflow merged its pull request, and when any other push to `main` changes a PNG, a Markdown file or a `components.json` under `docs/`. `npm run review` compares the commit before the merge or push with the new one: images are matched by document and Figma node id (not by file name, so a renamed section is not reported as removed and added), compared pixel by pixel and classified as changed, added, removed or renamed. `src/review/compareTexts.ts` splits each changed page into sections (heading to next heading, without figures and captions) and compares their text; a renamed heading counts as a change of its section. `src/review/compareComponents.ts` compares the published components of each page (`components.json`): a component that is gone while one of the same name appeared was replaced, which is what happens when designers paste in a copy or rebuild a component instead of editing it; instances in consumer files stay linked to the previous one. Removed or replaced variants, removed, replaced or renamed properties and removed values of a variant property break consumers too; additions are listed for information. Between two releases a component is the same when its key is, in a branch when its node id is (a branch has keys of its own). A page whose components were not recorded at the previous commit is not compared. Without a visible image change, a text change or a breaking component change no review is created.
2. The result is published to the review page, a Cloudflare Worker (`review/`) that stores reviews and decisions in a D1 database. Images are not copied: the page reads both versions from the two commits on GitHub.
3. On the page every image can be compared side by side, with a swipe handle, as onion skin or as diff only. "Highlight diff" colours the changed pixels on the new version; the previous version is shown unmarked. Every image links to its node in Figma at the new and at the previous version. A changed image description (AI generated) shows the previous text left and the new one right, with removed and added words marked like a word diff in git; every image also shows the text of its section. Changed text sections are entries of their own in reading order between the images, with the same comparison and their own decision. A changed component leads its page: the entry says what the change means for consumer files and how to repair it, shows node, key and number of variants at both states and lists what differs. A breaking component change is named on the card of the review, at the top of the overview and in the announcement, the review opens on it, and "Accept all" leaves it out so it is decided on its own. Below 1024px the overview moves into a drawer behind the "Menu" button of the header. Each change is accepted or rejected. Rejecting asks for an optional comment; accepting is one click, and "Accept with comment" (Shift + A) asks for an optional reason first. A decision with a comment is marked with a speech bubble in the overview; hovering it shows the comment. "Undo" withdraws a decision but keeps its comment in the browser: the next time that change is rejected or accepted with a comment, the comment is filled in to be reused or edited. Finishing the review closes it as approved or with changes requested; its announcement lists the rejected changes and the accepted ones that carry a comment. The login is shared, so the page asks for a name once and saves it with each decision; name and logout are in the top bar.
4. The image description of the new version can be edited on the page ("Edit description"); every edit is stored with the name the page asked for and the time. `.github/workflows/caption-edits.yml` asks the page every 30 minutes for edits that are not in the repository yet (`npm run captions:apply`), writes the newest one per image into `captions.json` and the caption line of the page, merges its pull request and marks the edits as applied. An edit of an image that changed since its review is marked outdated instead. Later syncs keep an edited description as long as the image stays the same.
5. The page announces a new review and its result through a webhook. `/latest` always leads to the newest review.

### Comparing a Figma branch

Before a branch is merged in Figma, its documented pages can be compared with the published documentation: on the first page of the review tool, pick the branch under "Compare a Figma branch".

1. The review page cannot ask Figma or start a workflow, so `.github/workflows/branch-review.yml` runs every 5 minutes: `review/branches.sh` sends the page the branches of all files in `components.config.json`, and the run ends there unless a comparison was requested. A request therefore waits for the next run; requests that arrive while a branch is rendered are taken along in the same run.
2. `npm run branch-review` renders the pages of the branch's file from the branch (its current state, a branch has no named versions), commits the result on top of `main` and pushes that commit to `refs/reviews/<review id>`. That is neither a branch nor a tag: `main`, the documentation and the MCP server never see it, but the commit is in this public repository, where the review page reads its images like those of a release. The commit takes its workflow files from `main` as it is at that moment, not from the commit the run started on: the token of a workflow may push workflow files only as they are on a branch, and `main` can move while a branch is rendered.
3. The review is built like a release review, base `main`, head the rendering. It is marked "Figma branch" on the first page, is not announced, does not count as `/latest`, and shows no image descriptions: none are generated or kept for a branch, and there is nothing to edit until the branch is released. Its Figma links open the branch. Its card names who requested the comparison and can be removed from the overview ("Remove" at the bottom of the card, confirmed in a dialog, with an undo right after); a removed review stays reachable through its link, and its branch can be compared again without the hint of step 5.
4. A request ends as a review, as "No differences", or as failed with the reason and the workflow run. Ended requests are listed under "Earlier comparisons", closed by default, for three days. "Remove" takes one off that list earlier; the review it led to stays in the list of reviews.
5. A branch that was not changed in Figma since its last comparison, with no release published since, would give the same review again. The page says so when that branch is selected, links the review, and the button reads "Compare again" for whoever wants it anyway. It knows the last change of a branch from the list of branches, so a change of the last minutes may be missing.
6. The page tells when to come back: next to a waiting or rendering request it shows the expected time, and under the selected branch how long a comparison of that file usually takes. Both are estimates from what the page has seen: the workflow marks the first question of a run (`/api/branch-jobs?start`), so the page knows how far apart the runs really are (GitHub starts schedules late), and it knows how long the last renderings of each Figma file took. It reckons with the longest of them: a branch that changed takes a multiple of one that is requested again in the same state. Until a file was rendered once, its number of documented pages stands in.

Limits: only pages listed in `components.config.json` are compared, pages that are new in the branch are not. The branch is compared with what is published, not with the state it was created from; a branch that was not updated from the main file shows releases published since as differences. Old renderings stay in the repository until their ref is deleted (`git push origin :refs/reviews/<review id>`).

A review for any two commits: run the "Design review" workflow manually with `base` and `head`, or locally `npm run review -- --base <commit> --head <commit> --publish --url <page>` with `REVIEW_PUBLISH_TOKEN` set.

### Development

`review/app/` is a React app built with `@stihl-design-system/components` (favicon and touch icons come from its meta icons partial, `npm run review:icons` copies the files), `review/src/` the Worker, `review/shared/` the code both use (manifest types, pixel comparison).

```
npx wrangler d1 migrations apply design-review --local -c review/wrangler.jsonc
npm run review:build && npx wrangler dev -c review/wrangler.jsonc --port 8788
npm run review:dev
```

The second command serves the built page with API and images on port 8788, the third starts Vite with hot reload and proxies API and images to it. Local secrets go into `review/.dev.vars` (`REVIEW_PASSWORD`, `REVIEW_PUBLISH_TOKEN`; not committed).

### Deployment and secrets

`.github/workflows/deploy-review.yml` applies the database migrations and deploys on every change under `review/`. The token in `CLOUDFLARE_API_TOKEN` needs the D1 edit permission for that.

| Secret                 | Where             | Purpose                                                                             |
| ---------------------- | ----------------- | ----------------------------------------------------------------------------------- |
| `REVIEW_PASSWORD`      | Worker            | Password of the shared login (user `designsystem`); a new one logs out every device |
| `REVIEW_PUBLISH_TOKEN` | Worker and GitHub | Lets the workflow create reviews; the shared login cannot                           |
| `NOTIFY_WEBHOOK_URL`   | Worker            | Power Automate webhook; without it no notification is sent                          |

Worker secrets are set with `npx wrangler secret put <NAME> -c review/wrangler.jsonc`.

### Notification in Teams and by mail

A Power Automate flow posts to the team chat and sends the mail; the Worker only calls its webhook. Setup, once, by a member of the chat:

1. Create a flow with the trigger "When a Teams webhook request is received" (anyone can trigger).
2. Add "Post card in a chat or channel" (post in: group chat) with the card `attachments[0].content` of the request body.
3. Add "Send an email (V2)" to design.system@stihl.de with `subject` as subject and `html` as body.
4. Store the URL of the trigger: `npx wrangler secret put NOTIFY_WEBHOOK_URL -c review/wrangler.jsonc`.

The request body also carries `event` (`review_created` or `review_finished`), `text`, `url` and `latestUrl`. Until the webhook exists, the workflow comments the link to the review on the merged sync pull request and writes it to the workflow summary.
