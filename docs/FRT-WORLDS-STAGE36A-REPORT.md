# FRT Worlds — Stage 3.6a renderer feasibility

## Reference-board revision · 2026-12-09 WIB

The maintainer asked for the supplied watercolor boards to direct the visual design. The approved HTML release serves as the simulation and replay comparison. The revised desktop Town follows R5 and R6 with compact illustrated navigation, a wide Riverside aperture, an activity vignette, a resident event panel, a ribbon of actual days, and three lower study panels. Mobile puts the map first, followed by district and playback controls, the resident card, and the event ribbon. The existing journal now opens as a selectable ledger spread based on R1. The Riverside and Campus views use their calibrated map and walking geometry, with crop and cast scale adjusted for the new composition. Cast size, encounters, identities, and events come from the running Calendar world. The study panels show authorized records and open the existing screens. Full directional views and what-if branches belong to their later gates.

The page draws one continuous procedural paper field. The cards use local washes and thin ink lines. The visible Text mode and legacy replay import were removed from these prototypes at the maintainer's request. The single canvas still has semantic controls and focus cues in the same session. A renderer outage presents a small status notice. Current Calendar replay and history remain supported.

The shared assets `board-brand.webp` and `board-flowers.webp` are decorative illustrations generated with the built-in ImageGen tool, downsized and encoded as transparent WebP. The prompts requested a warm ink-and-watercolor Riverside cottage with an olive tree and wildflowers, and a low right-heavy border of lavender hydrangeas, daisies, and sage leaves. Both requested isolated artwork with genuine alpha and no writing. The reference-board text, example timelines, and sample ages are visual examples. The interface displays the simulation's own values.

The earlier results below apply to the preceding design at its recorded commits. Use draft PR #40 for the latest visual checkpoint, its rebuilt artifacts, and acceptance status.

Status **VERIFYING**. Maintainer authorization dated 2026-12-09 WIB applies only to Stage 3.6a and the exact planning parent `9d0bac7da20115dbaa19bf8006ba409eaf163fd0`. The comparison oracle is the frozen `9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92` release, also available at `archive/worlds-stage-3.5d-2026-12-09`. Implementation branch `experiment/worlds-stage36a-renderers` targets `design/worlds-stage36-canvas`. Maintainer clarified that the experimental UI and older game versions need no backward compatibility. The current Calendar replay and archive are acceptance targets, and the frozen release retains its existing tests and supports its existing imports.

## Research and implementation

The accepted controller owns session, DOM queries, actions, playback, research workers and archive paging in `town-ui.ts`. The engine, chronicle, worker, staged geometry, scene resolver and actor-art registry already provide narrow reusable seams. The isolated feasibility controller calls those seams directly and keeps the simulation private to the session. Both renderers consume the same audience-filtered projection and typed command surface. Apart from the responsive test checkpoint and Windows asset-build portability correction, the released UI source and production build entry are identical to the authorized parent. The source audit found no model, event audience, directed archive, clock, canonical identity or stored replay changes.

- **Canvas 2D** uses direct blits, cropping, a map clip and DPR-aware transforms. The renderer caches lit watercolor plates and foreground slices, rasterizes shared chrome on changes, and stops requesting frames when movement stops. The shared types retain the native text wrapping, touch coordinate and focus work needed by either option. [HTML canvas](https://html.spec.whatwg.org/multipage/canvas.html), [Canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas), [DPR](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio).
- **PixiJS 8.23.0** draws real WebGL sprites from the same panorama, alpha cutouts and atlas frames, reusing sprite and texture instances. It uploads the same live, generated chrome so the comparison measures rendering differences while controlling for font and input differences. It directly constructs `WebGLRenderer` and uses the renderer's clip mask, without PixiUI, Yoga, Application, ticker or a second event manager. The package's transitive modules remain visible in the lock and bundle manifest. Scene texture changes, WebGL context recovery, GPU limits and cache cost are part of the measured evidence. [Pixi renderers](https://pixijs.com/8.x/guides/components/renderers), [NineSliceSprite](https://pixijs.com/8.x/guides/components/scene-objects/nine-slice-sprite), [Pixi performance](https://pixijs.com/8.x/guides/concepts/performance-tips), [WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices).
- **Shared presentation** uses nine-slice original procedural paper with scalable borders, existing OFL DM Sans and Instrument Serif fonts, wrapped live text, original painted emblems and one canvas-space control list. The semantic sister controls expose the same actions, public events, selected resident and active journal owner. Text mode uses the same session and file picker. Focus and context recovery are independent of world state. DOM, Canvas 2D and WebGL use locally bundled assets. The rendered prototype controls support Town, Residents, Journal, Events and Replay; research-only features outside the Stage 3.6a representative scope remain available in the accepted release. [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [Canvas context restoration](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/contextrestored_event).

## Visual references

All ten attachments were inspected as a contact sheet. Attachment order matches R1–R10 by content. The supplied PNG bytes differ from the registered WebP hashes. Use the matching designs for visual comparison and keep source boards out of builds. R5 drives the panorama-first desktop view, the residential detail and timeline. R1 and R5 drive the stacked mobile view, with controls at readable sizes. R2–4 inform grounded anchor, actor scale, four walking poses and mask review. R7 guides Campus composition. R6, R9 and R10 are alternative layouts and R8 guides future lighting. Board speech, scripted outcomes and fictional detail were kept out of projection. The paper is an original generated UI texture with no baked words, actions or reference imagery. The map uses the canonical runtime art and the actual small set of publicly present residents at the matched slot.

## Calendar synchronization

The frozen Chromium regression failed at the existing compact-collapse assertion in six consecutive repeats. The test sampled `details.open` after viewport change while the app's ResizeObserver could still be applying the new mode. It now waits for the existing `data-town-compact` value before deciding whether to click the summary. The same six-repeat run then passed. All prior geometry, visibility and keyboard assertions remain in place. Treatment is scoped to test synchronization. The Stage 3.5d disclosure code is untouched.

## Artifact checks

| Check | Evidence |
|---|---|
| Real interaction and composition | Chromium and Firefox opened both packaged renderers. The exercises use actual canvas coordinates for selection, clock advance, history controls, playback and map changes. Desktop map width is 72% of useful area, and the 390px map starts 114px from the top. The screenshots distinguish native and WebGL raster differences from authored artwork. |
| Canonical assets | A local byte comparison matched 149 PNGs and three WebPs across both designs and the frozen hosted tree. This includes the 140 character PNGs and the 1536×1024 district plates. Release derivative qualification remains in the established CI job. |
| Read rules and replay | Public and resident journal rows match independent accepted chronicle queries. The historical fixture has cutoff 38 and forbids records beyond that slot. The accepted HTML and both prototypes export the same Calendar replay at slot 42. The prototypes produce independent matched exports after actual clock advance, navigation and import. |
| Offline and follow | Both packaged HTML files run with the network denied at DPR 2. They import Nadia's actual slot-39 replay, follow her out of Riverside and into Hill Campus at slot 42, then export the matched trajectory. |
| Recovery and accessibility | Chromium Axe reported zero violations in text mode. Keyboard navigation, the same-session DOM controls, focus cues and reduced motion were exercised. Real WebGL extension loss and restore were exercised in both Chromium and Firefox. Canvas 2D was checked with synthetic context events, and real driver loss and restoration need platform evidence. Manual screen-reader, physical mobile and Safari checks remain pending. |

The [packaged browser run](https://github.com/dwijayuda/frt/actions/runs/48337272103) records the actual Chromium and Firefox results for implementation commit `e6f6be408391ccd262739430255fab75f816ef1c`. Its [artifact](https://github.com/dwijayuda/frt/actions/runs/48337272103/artifacts/16302880339) includes both hosted trees, standalone files, captures, verification JSON and SHA-256 inventory. Use the [draft PR](https://github.com/dwijayuda/frt/pull/40) for the latest exact-head checks, final benchmark interpretation and outstanding gate evidence.

On the Windows optimized build, Canvas 2D totals 11,383,715 hosted bytes and 14,788,743 standalone bytes. PixiJS totals 11,860,514 hosted bytes and 15,274,550 standalone bytes. Both hosted trees fit the 12,000,000-byte ceiling and are smaller than the established 11,959,758-byte pre-optimization comparison. The frozen online tree includes compatibility and provenance files. Its bundled `fieldwork.html` is a redirect, so measure the standalone package separately. The accepted hosted budget and separate <3,000,000-byte cold budget retain their original definitions.

## Reproduce and continue

```sh
cd worlds
npm ci
npx playwright install chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
cd experiments/stage36a
npm ci
FRT_CHARACTER_PNG=1 npm run build
npm run verify
npm run benchmark
```

For the two paired loads used in the review, run the same harness with `FRT_MEASURED=1 FRT_WARMUPS=0 FRT_SAMPLE_MS=60000 FRT_BENCHMARK_FILE=benchmark-60s.ndjson`, then with `FRT_SAMPLE_MS=12000 FRT_BENCHMARK_FILE=benchmark-repeated.ndjson` and default counts. Optionally exercise a long current Calendar replay and real cutoff on both standalone builds:

```sh
FRT_BROWSER_NAME=chromium node verify-long.mjs
```

Use [the frozen protocol](../worlds/experiments/stage36a/protocol.md) to distinguish full measurements from quick scenarios. The benchmark uses the actual release tree at `worlds/play`, or explicitly supplied `FRT_BASELINE_HTML`. The verifier serves all variants on a nested path and opens independent network-denied single-file builds. Evidence includes raw browser measurements, actual PNGs, exact artifacts and hashes. The existing repository CI continues to run the baseline Lean, static lab, Worlds unit and browser checks. The separate feasibility workflow uploads both prototypes and their targeted verification evidence.

Before asking for acceptance, recover the exact branch and CI head, review the report's remaining gates, and recheck the protected source refs. Stage 3.6b, production renderer adoption and Stage 4 each require separate authorization.
