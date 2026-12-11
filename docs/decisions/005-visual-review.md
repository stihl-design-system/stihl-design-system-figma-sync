# 005: Visual review of changed images

Status: accepted (DS-1581)

## Context

The sync exports about 1,250 images from Figma. When Design publishes a new version, the pull request shows binary files as changed, but nobody can see what changed in an image or whether the change was intended. Design needs a place to compare both versions after a release, confirm intended changes and flag the others.

## Decision

**A review per release, created after the merge, on a page of its own with a login.**

1. **When**: the sync workflow merges its pull request without a review and then starts a review of the commit before the merge against the merge commit; any other push to `main` that changes a PNG or Markdown file under `docs/` does the same. The review happens after the merge, so a rejected change is already published; it is corrected with a new Figma version. Blocking the merge until Design approves was left out on purpose, and the pull request itself is not reviewed either.
2. **What is compared**: images are matched by document and Figma node id. The file name starts with the section title and changes when a section is renamed; the node id does not. Pixels are compared with `pixelmatch`, anti-aliasing is ignored, and an image that was only encoded differently is not a change. Images of different size are compared on a shared canvas, the area only one of them covers counts as changed.
3. **Where**: a second Cloudflare Worker, `design-review`, separate from the public MCP worker so the login can never affect the MCP endpoint. GitHub Pages was the first idea, but it cannot protect a page of a public repository and cannot store decisions.
4. **Login**: Basic authentication with a login the team shares. Every request passes it, including the app files; the only exception are favicon, touch icons and web manifest, which browsers request without credentials and which are the public brand icons. The password exists only as a Worker secret. Because the login is shared, the page asks for a name once and stores it with each decision. The login protects the page and the decisions, not the images: those are public in this repository anyway. Basic authentication has no logout, so "Log out" sends a request with wrong credentials, which makes the browser discard the login it remembers; the page then checks whether that worked and says so when a browser keeps the login (verified in Chrome only). The name can be changed in the top bar; decisions keep the name they were saved with.
5. **Storage**: reviews and decisions live in D1. Images are not copied; the Worker reads both versions from the two commits on GitHub, which never change and can be cached without limit. If the repository becomes private, only that one route has to change.
6. **Notification**: the Worker calls a Power Automate webhook when a review is created and when it is finished. A group chat in Teams cannot be posted to in another way, and the same flow sends the mail. The Worker sends nothing while the webhook is not configured.
7. **Editing descriptions**: the generated figure descriptions can be corrected on the page. The Worker only stores the edit with name and time; it has no write access to GitHub, so no token has to live in it. A workflow every 30 minutes collects the edits with the publish token and writes them into `captions.json` of the image and the caption line of the page, merged like the sync. An edit therefore reaches the documentation within about 30 minutes. It belongs to the image content it was made for: when the image changes before the workflow runs, the edit is marked outdated, and after it ran, a changed image gets a new description that the next review shows.
8. **Interface**: built with `@stihl-design-system/components`, pinned to the exact release candidate. Props were checked against the Storybook MCP server, usage rules against the design documentation of this repository.

## Addendum (2026-12-08): comparing a Figma branch

Design wants to see what a branch changes before it is merged, on the same page and with the same comparison.

- **A branch is a file of its own in Figma** with the node ids of its main file, and `GET /v1/files/:key?branch_data=true` lists the branches. The sync reads the documented pages from the branch key instead of the file key; everything after that (matching, pixel comparison, text comparison, the review) is unchanged. Links between pages keep pointing to the main file, so only what was edited differs.
- **Polling again, no token in the Worker.** The Worker can neither read Figma nor start a workflow without credentials of its own. As with the edited descriptions, it only stores the request; a workflow on a 5 minute schedule sends it the list of branches and renders what was requested. A GitHub token in the Worker would start the comparison at once, but it expires and has to be rotated, the same reason the webhook relay was rejected in 001.
- **The rendering lives in the repository under `refs/reviews/<review id>`.** The review page reads images from commits on GitHub, and a commit needs a ref to stay. A ref outside `refs/heads` and `refs/tags` triggers no workflow and appears in no list of branches or tags. The rendering of an unreleased branch is public that way, like every other image of this repository; private storage (R2 behind the login) was the alternative and was not wanted. GitHub refuses a push by the workflow token when a workflow file in it differs from every branch. The first comparison of Core Components failed that way after 14 minutes, because a workflow file changed on `main` in the meantime; the rendering therefore carries the workflow files of `main` as it is when the rendering is committed.
- **Compared with the published documentation**, the commit on `main` the workflow runs on. The state the branch was created from is not available through the API, so a branch that is behind its main file shows the releases in between as differences; the page says to update the branch first.
- **No descriptions.** A branch is reviewed for its design. Its figures get no description, neither generated nor taken from the cache, the review does not show the block, and there is nothing to edit until the branch is released.
- Only documented pages are compared. A page that exists only in the branch has no entry in `components.config.json` and is skipped.
- **No silent duplicates, but no lock either.** On the first day the same unchanged branch was compared twice by two people, with two identical reviews. The page now points to the comparison that still holds (branch not modified in Figma since it was rendered, no release since) and asks for a deliberate "Compare again". A hard lock was rejected: the page learns the last change of a branch only with the list the workflow sends, so it would keep someone who just edited the branch from comparing for several minutes.
- **An expected time instead of a fixed promise.** Between the request and the review lie the wait for the next scheduled run, which GitHub starts minutes late and irregularly, and a rendering that takes between seconds and many minutes depending on the file. The page measures both (starts of the workflow, duration of the last renderings per file) and shows the request's expected time. It assumes the longer gaps between runs (upper quartile) and the longest of the last five renderings, because coming back to a review that is not ready is worse than finding it a few minutes early. The spread is real: the same Core Components branch took 14.5 minutes the first time and 6 minutes when it was requested again, presumably because Figma still had the images. A notification when the review is ready would need the Teams or mail channel, which is not connected yet.

## Addendum (2026-12-10): published components

The review compared how a page looks and reads. In November the Textarea component was replaced by an edited copy in Figma: page and boards looked as before, but the component set and each of its variants had a new node id and a new key. Instances in consumer files are linked to the key, so they stayed with a component that no longer existed and did not get the update. The review showed twelve rebuilt boards and nothing about the component.

- **Recorded from the response the sync reads anyway.** `GET /v1/files/:key/nodes` lists the components and component sets of a page with their keys. `components.json` next to the images holds, per published component, node id, key, name, properties and variants, one line each, so a replaced component also reads as such in the diff of a sync. No further request, and it is pinned to the same version as text and images.
- **Published is decided by the name.** Figma leaves components whose name starts with `.` or `_` out of the library. On the Core Components pages that agreed with the published list (`/component_sets`, `/components`) for 146 of 147 definitions. The published list itself cannot be read for a version, so it is not used.
- **The same component by key, in a branch by node id.** The key is what consumer files are linked to. A branch has keys of its own but the node ids of its main file: compared by key, an untouched branch showed 75 replaced components, by node id none.
- **Replaced means gone and back under the same name.** That is what a pasted copy or a rebuilt component looks like. The entry lists, by name, what the new component adds or lacks: it is what has to be applied to the previous component once it is restored.
- **Breaking or for information.** A replaced or removed component, a removed or replaced variant, a removed, replaced or renamed property and a removed value of a variant property break instances, overrides or code mappings; they take a decision. Added variants, properties and values are listed without one.
- **Hard to miss, decided alone.** The entry leads its page, the review opens on it, the overview and the card of the review name it, the announcement says it in words, and "Accept all" leaves it out.
- **No previous record, no comparison.** The first sync that writes `components.json` for a page creates no entries.

Limits: a release is compared after it was published, so for the main file this is an alarm, not a gate; before the merge only the comparison of the branch catches it. A component moved to another documented page shows as removed there and added here. A branch that was not updated from the main file shows what was released since as removed, like its images and texts.

## Addendum (2026-12-11): staying logged in

A browser forgets a Basic authentication login when it is closed, so the page asked for the shared login on almost every visit (DS-1615).

- **A session per device, started by the login.** The login stays Basic authentication. The first request that answers the login prompt starts a session: a random token in a cookie, valid for 90 days after the last visit. From then on the cookie is enough.
- **A cookie, not the password in the local storage.** Every request passes the login, including the app files and the images an `img` element loads; a script cannot attach a stored password to those, and it cannot read what was typed into the prompt of the browser. The cookie is `HttpOnly`, so a script cannot read it either, and Safari keeps a cookie set by the server longer than what a script stores. It is `SameSite=Lax`, not `Strict`, so the link in an announcement opens the review without the login.
- **Sessions are stored, in the database of the reviews.** Logging out ends the session and not only the cookie, and a copied cookie stops working with it. A session is stored under a hash of its token that is keyed with the login: the table alone opens no session, the cookie tells nothing about the password, and a new password ends all sessions.
- **Only after the prompt.** The request for the login sets a second cookie that lasts until the browser is closed; only a login that comes back with it starts a session. A login the browser merely still remembers does not: where "Log out" cannot make the browser discard the login, the page says that it ends when the browser is closed, and that has to stay true. Requests of scripts that send the login without having been asked start no session either.

Limit: a device that was logged in before this change is remembered from its next login on.

## Highlighting changes

"Highlight diff" colours the changed pixels in a bright violet that is not part of the design system palette, so it cannot be mistaken for content of a board. The page computes the overlay in the browser with the same comparison the review was built with. Anti-aliased pixels are not counted as changes; for display, those connected to a changed pixel are coloured too, otherwise a moved text shows as a broken outline. The highlight lies on the new version only: the right pane side by side, the right part of the swipe, "After" when blinking, and in the onion skin it fades with the new version. The previous version stays as it was published, so a change can be checked against an unmarked original.

## What the design system did not cover

Found while building the page; feedback for the component library:

- No sidebar navigation component yet (DS-1579). The list of pages is built from `DSAccordion` and plain buttons.
- No progress bar. The page styles a native `progress` element with tokens.
- No toggle button for a toolbar. "Blink" is a `DSButton` with `aria-pressed`, which has no pressed appearance.
- `DSToast` has no error variant; failed requests use `warning`.
- `DSAccordion` is capped at the width of the narrow content grid. The previous and new figure description side by side need more, so the page lifts the cap there.
- No lighter red background: `background-color-feedback-error` is much darker than `background-color-feedback-success`, so the word diff mixes it half with the page background.
- The comparison area itself (zoom, pan, swipe handle, overlay) is custom by nature.

## Consequences

- `review/` is an npm workspace with its own dependencies (React, Vite, the component library); sync and MCP server are unaffected.
- The workflow needs the full history (`fetch-depth: 0`) to read both commits.
- A review can be created for any two commits, which also covers a missed run.
- Text changes are part of the review since the sync pull requests are merged without anybody reading them: a changed section of a page is an entry of its own with a decision, next to the images of its section. Texts are compared as a reader sees them (links as "text (url)", no emphasis, figures and captions left out), so formatting alone is not a change. A review is created for text changes alone too.
