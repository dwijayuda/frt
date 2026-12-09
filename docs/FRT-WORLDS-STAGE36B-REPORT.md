# Stage 3.6b — Illustrated kit and renderer contract

The maintainer accepted draft PR #40 at `3be7d826f643815820de71eca21ee4e07a7d04b9` on 2026-12-10 WIB and authorized Stage 3.6b. The isolated branch is `experiment/worlds-stage36b-illustrated-kit`. The intended draft PR base is `experiment/worlds-stage36a-renderers` at that approved commit. The frozen Town and archive are `9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92`.

## Renderer choice

Use **native Canvas 2D for the Stage 3.6b kit**, with the Stage 3.6a PixiJS prototype retained as comparison evidence. A scene workload with a reproducible bottleneck could justify a single per-target GPU renderer later. A production choice remains a separate release gate.

| Option | Work it removes | Work and cost it introduces |
|---|---|---|
| Native Canvas 2D | Offline UI uses browser rasterization, existing fonts and a direct image path. It avoids a rendering runtime, GPU texture lifecycle, and a second backend. | The kit owns wrapping, accessible controls, pointer transforms, clipping and cache invalidation. The current full-size chrome buffer must be included in memory analysis. |
| PixiJS 8.23.0 only | Retained GPU sprites, texture batching, render groups, built-in rectangle masks and nine-slice sprites could simplify a scene with many moving objects and independent layers. | Current board chrome already runs in Canvas 2D. A Pixi-native kit would rewrite it and still need layout rules, font metrics, semantic dialog focus and projected record text. Pixi Canvas text rasterizes and uploads whenever it changes. WebGL requires texture-limit, disabled-GPU and context-recovery qualification. The pinned CanvasRenderer has a restricted feature set and needs a separate test. |
| Canvas and PixiJS in the same game | A measured GPU scene could share the Canvas chrome and the session while retaining a separately tested Canvas path. | Two render lifecycles and fixtures, more context and focus recovery paths, and a canvas replacement on context-kind changes. The Stage 3.6a WebGL adapter already demonstrates the cost of uploading chrome. The approved workload showed no Chromium p95 gain. Both remain reproducible as research builds. |

PixiJS carries a permissive license and needs no commercial subscription. The relevant costs are transfer, upgrades, texture lifetime, browser qualification and maintaining one or two paths. The exact Stage 3.6a desktop cold response was 1,411,671 B for Canvas and 1,874,121 B for Pixi. Cold actionable medians were 720.9 and 798.2 ms. Both measured pooled 10.1 ms p95 on Chromium. Desktop repeated p99 was 40 ms for Canvas and 80 ms for Pixi. At 390 px DPR 2, median cold actionable times were 511.6 and 635.8 ms. The CI hosted difference was 476,773 B. The Pixi prototype lock has 12 non-root packages, including type-only entries. Both share the same accepted model, fixture, art, controls and composited text. Performance comparisons are conditional on the Windows i7-3770 and GTX 1070 Ti used for those measurements. [Stage 3.6a exact candidate](https://github.com/dwijayuda/frt/pull/40) · [Stage 3.6a browser evidence](https://github.com/dwijayuda/frt/actions/runs/48347574805)

The pinned Pixi API proves native Canvas support exists and the current Pixi guide describes its subset. The Stage 3.6a comparison exercised pinned WebGL, so it provides no direct Pixi CanvasRenderer timing. The preceding software Firefox feasibility run favored native Canvas and exceeded the repeated targets for both renderers. The exact approved revision's Firefox run completed. Its authenticated raw artifact was unavailable for independent inspection. A local patched Firefox 159 run attempted in Stage 3.6b timed out opening the automation pipe before measurement. Browser performance on physical mobile and hardware Firefox remains unknown. A future bottleneck should be measured using the same scene, live weather and motion layers where authorized, same input schedule, same devices and asset quality. Evaluate native static-layer caching first, then compare actual GPU work, input, p95/p99, decoding, raster allocation and recovery against the saved native reference. [Native Canvas specification](https://html.spec.whatwg.org/multipage/canvas.html) · [Pinned Pixi CanvasRenderer](https://pixijs.download/v8.23.0/docs/rendering.CanvasRenderer.html) · [Pixi rendering requirements](https://pixijs.com/8.x/guides/components/application) · [Pixi Canvas text](https://pixijs.com/8.x/guides/components/scene-objects/text/canvas) · [Pixi performance guidance](https://pixijs.com/8.x/guides/concepts/performance-tips) · [Stage 3.6a Firefox timing](https://github.com/dwijayuda/frt/actions/runs/48347563733/artifacts/16308074748)

## Component and session boundary

The shared `worlds/experiments/town-presenter/` folder contains the Stage 3.6a session, audience projection, typed command surface, common geometry and single-file packager. The Stage 3.6a adapters still import them. Runtime commands, timers, cancellation generations, projection, chronology and replay behavior are the existing ones. The guide copies a read-only rendering subset of the authorized view. Rendering, hover, list selection, route navigation and layout consume no model draws. Gallery presses and semantic buttons dispatch from the same stable control descriptors. The Canvas 2D adapter draws the composed chrome using the Stage 3.6a frame interface.

The illustrated guide demonstrates edge-only nine-slice frames, localized washes, a continuous paper field, selected and disabled tabs, pressed and focused buttons, labels, painted icons, responsive scene and portrait cards, a bounded event list and ruled ledger, and a replay dialog with real loading and cancellation. The kit uses an 80 × 56 logical-pixel stamp backed at 2×. Corners stay fixed at 16 px where geometry permits, edges stretch and the transparent center admits the continuous wash. The stamp draws once per shape and color, with a finite palette. No paper tiling repeats across the face of a panel. The browser loads only used text fonts and illustrations, with an image cache capped at 16 entries. Drop some surface invalidations if scene profiling shows a cost. The gallery schedules no continuous render loop at rest. [Canvas caching](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) · [Nine-slice reference](https://pixijs.com/8.x/guides/components/scene-objects/nine-slice-sprite)

The DOM bridge uses real button elements and the same stable IDs, visible focus on the canvas, modal inertness, focus trapping and restoration, and the native file picker and downloads. Wheel input applies over the event list when records remain. Large paging controls give keyboard and touch alternatives. The canvas uses viewport-relative CSS coordinates and an independent DPR backing scale. Browser scrolling and pinch zoom remain available. The user requested removal of the visible Text mode and release backward-compatibility work. The app retains current Calendar import and the existing frozen release stays available at its own route. [Dialog focus pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) · [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

## Reference and provenance

| Material | Source and use |
|---|---|
| Paper, nine-slice frame, rule marks, focus and states | Original deterministic Canvas drawing in `stage36a/paper.ts` and `stage36b/kit.ts`. No runtime board images or baked words. |
| Logo and flowers | Existing Stage 3.6a ImageGen watercolor assets. `board-brand.webp` SHA-256 `81b59953938b5a0fdf3c98ee38354c3157e97334e2f0eb8b3d456dcde42df5d2`. `board-flowers.webp` SHA-256 `690b8ef5167aaee1f33f8d992626130ad360ea3a12ec3299652fa241fc77e6f0`. Their authoring description is in the Stage 3.6a report. |
| Riverside illustration and current resident portrait | Canonical map and versioned cast resolved through the unchanged Town projection. Riverside SHA-256 `bd567675c57566a956763a42853224460bae755fcffac93b274f93959c6c0420`. The gallery's scene plate is a presentation sample. The port of the running scene, resident walking, foreground masks and camera is Stage 3.6c. |
| Typography and licensing | Existing local OFL DM Sans and Instrument Serif, pinned via the root Worlds lock. The licensed font notices and repository license files ship with the standalone. |

The desktop capture places the panorama first with illustrated navigation and resident activity to the right, following R5 and R6. The phone capture follows the R1/R5 map and resident-card order. Each capture retains the actual date, actual resident identity and public archive text. The ledger uses the ruled page, tinted record index and botanical decoration from R1. It captions its inset as a district illustration. The thinner heading strokes and the canonical scene plate differ from the concept boards. Later resident perspective, directional networks, full scene labels and alternate histories keep their assigned roadmap gates. [Board register](FRT-WORLDS-STAGE36-REFERENCES.md)

## Verification and reproduction

The Chromium 158 verification exercised the nested hosted route, 320–1440 CSS px, landscape, browser coordinate transforms, cancellation of a dragged press, record selection and scrolling, focus trap and restore, Escape, offline phone DPR 2 with touch, synthetic context loss and restore, and zero Chromium Axe violations in the modal. Exact replay exports matched the independently invoked Calendar engine at slots 39, 42 and 43. Public rows matched the independent chronicle at slot 42 and historical cutoff 38. The reopened Canvas and Pixi Stage 3.6a adapters passed their existing Chromium smoke after extraction. The hosted canonical comparison matched all 149 PNG payloads byte for byte with the rebuilt Stage 3.6a native package. The released Worlds suite passed 182 unit cases and all 79 Chromium browser cases reported passing locally. No production source or test changed.

| Measurement | Windows optimized build |
|---|---:|
| Hosted kit tree | 11,490,511 B |
| Fresh Chromium entry response payload, uncompressed | 998,092 B |
| Standalone offline HTML | 14,934,233 B |
| Hosted JavaScript | 149,285 B |
| Hosted CSS | 1,358 B |

Cold transfer uses a fresh browser context and includes the first file, fonts and used art. Gallery entry and the Stage 3.6a matched scenario are different workloads. The gallery has zero added runtime packages and stays below both the hosted and cold ceilings. The renderer benchmark retained the Stage 3.6a workload for comparing options.

```sh
cd worlds
npm ci
npx playwright install chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
cd experiments/stage36b
../../node_modules/.bin/tsc -p tsconfig.json
FRT_CHARACTER_PNG=1 node build.mjs
node verify.mjs
```

Open `dist/field-guide.html` directly. Click Play or Next moment, then move through the public event list. Replay opens the desktop text-labelled button or phone icon. The folder `evidence/` contains runtime captures and machine-readable verification. The staged GitHub workflow builds and verifies both browsers without contacting Pages or deploying. Repository write access is required to publish the branch and run exact-head CI. Local Windows Firefox did not initialize its automation session. Safari, a physical phone, manual assistive-technology use and real Canvas 2D driver-loss proof remain pending.

## Acceptance

Review the illustrated kit, keyboard and touch interaction, current Calendar parity and the native-only development approach. Stage 3.6c, a default-renderer change, merge and deployment remain outside this stage.
