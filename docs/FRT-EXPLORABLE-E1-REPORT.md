# E1 implementation candidate — C01 only

Maintainer explicitly accepted E0 at c7e8b0524405435a6acbe14adbb326fa9cc760a3 including its visual direction and authorized E1 only. Implementation branch feature/explorable-e1-c01 is based on that exact revision; target design/frt-explorable-chapters for scoped review. Main and archive remain 9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92. No merge, deploy, new research, E2, Worlds modifications or new dependency adoption.

Pilot includes cover, authored encounter, prediction, Alex/Mira projected views, explicit analyst reveal, transfer, third-person conceptual question, recap/replay, sources and optional existing Town link. Stable hash scene identifiers and browser history; optional session-only answer storage with reset. Only C01 exists. No remote font, telemetry or backend. Reuses existing pinned Vite, TypeScript, Playwright and axe from worlds' lockfile, without modifying it. Build uses relative URLs and copies font/license notices and exact source marker. Hosted path proposed /frt/explorable/play/; no release yet.

## Reproduce
From repository root, with Lean 4.36.0 and Node 22:
```sh
lake build
mkdir -p explorable-review-e1
lake env lean --run explorable/tests/C01Fixture.lean > explorable-review-e1/c01-lean.csv
FRT_C01_FIXTURE=explorable-review-e1/c01-lean.csv node --experimental-strip-types --test explorable/tests/model.test.mjs
npm ci --prefix worlds
node explorable/build.mjs
(cd worlds && npx playwright install --with-deps chromium firefox)
node explorable/tests/browser.mjs
```
Serve built files at the project subpath locally, not GitHub Pages until approval. Browser script serves its own temporary loopback subpath and archives actual screenshots. Source code under explorable/src. Claims registry under explorable/claims.json. T03 fixture imports accepted model; no theorem modified. All six rows include own bit, cell, actual mutuality, positive/negative knowledge. Wrong bit and actual-only mutation must fail fixture comparison. Projected renderer receives own observation and compatible possibilities, not actual world. No privacy/security guarantee for public client code.

## Gate status at authoring
Exact-head E1 workflow and unchanged full regression workflow must complete; verify fixture digest, compare screenshots to E0 actual review, inspect both engines and fallback, check bundle size and source marker. CI tests do not prove WCAG conformance. Manual keyboard/touch/assistive reading, visual/contrast/reflow review and learner test remain required. No invented human participants: five consenting first-time adults unavailable until actually recruited; target 4/5 each on core explanation and transfer. No analytics or personal disclosures. Record failures and aggregate only. Preview for testing only with separate authorization. Do not claim E1 accepted based on green CI.

## Learner session script
Show the opening without coaching. Ask the learner to make prediction, explore both perspectives and explain why one person's own interest does not identify the other's. Ask Ren/Nara transfer and a new analogous scenario using different names, then third-person report question. Record independent core explanation and transfer success separately, help requests, completion and access obstacles; do not collect relationship history. Distinguish independent correct explanation from guessing. Debrief model assumptions including excluded neither-attracted world. Seek consent; no data retained beyond anonymous aggregate. If fewer than five, report pending.

Review exact-head evidence in draft PR, stop at E1 acceptance gate. Do not publish, merge or implement C02+.

## Publication boundary (prepared, not executed)
Build emits source-revision.txt, release-manifest.json with every pre-manifest file size/SHA-256, full FRT and font license notices and credits. Proposed scoped publication branch may copy only this verified build to explorable/play/; verify exact source and manifest, uncompressed <=1 MB, allowlist all changed paths to explorable/play/ (no other root, Worlds, workflow or theory edits), retain previous release commit and perform anonymous live desktop/mobile smoke after explicit approval. No release commit, public link or preview is created during E1 development. A separate learner preview requires permission. Review PR status for exact-head results.

## First actual pilot evidence and visual refinement
At d4d25428e07066f2e97323e21a1924a583956a6d the E1 PR job 48172158421 executed the original Lean model and all six rows, mutation/projection tests, build and 72 browser scenes with zero targeted axe violations. Independent artifact 16222742645 digest ad7580a1a7e6a10296f88dc91a19b23bf14bc95392f91df5c4ce447a6c4289e8 matched; 115 entries CRC pass, source marker exact, 11 manifest entries verified, hosted 304862 bytes. Lean fixture SHA-256 266b7bf0f47be49d88d5a0602f6491af547f881de219491d0c6e10710a1f5e5e. Locally copied model, UI and CSS blobs matched Git and TypeScript 5.8.3 source-level checks; local Chromium navigation blocked by administrator, so actual visual evidence is CI, not a successful local browser run. Full-size desktop/tablet covers showed overlap of subtitle and decorative figures despite automated checks. Refined runtime cover layout without changing E0 assets, improved accessible world-button labels and lay phrasing, used Ren/Nara art for transfer, extended axe checks to selected/open/feedback states. New exact-head verification and visual review required. Human learner testing and manual assistive-technology testing remain pending.
