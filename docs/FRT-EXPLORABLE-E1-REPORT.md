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
