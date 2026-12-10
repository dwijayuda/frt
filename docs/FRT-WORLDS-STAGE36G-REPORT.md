# Stage 3.6g — Canvas visual, responsive and performance qualification

The maintainer approved [draft PR #49](https://github.com/dwijayuda/frt/pull/49) at `f014900c27dcd9fba035fabff00c6483b6b9dbf7`. The Canvas candidate is in `worlds/experiments/stage36g`. The release and original archive are pinned at `9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92`.

## Visual acceptance

The annotated visual review pairs cropped reference regions with actual Chromium captures from the candidate. It identifies each supplied PNG by dimensions and SHA-256. These PNG attachments are the corresponding boards from the stage’s reference register. The register records WebP encodes, so those byte hashes differ. The boards and review are outside the playable distribution. The exact-head workflow also captures the same game in Firefox. [Reference register](FRT-WORLDS-STAGE36-REFERENCES.md)

| Board | Observed correspondence and differences |
| --- | --- |
| R1 | The ruled journal, paired portrait scope controls, executed what-if cards and dedicated mobile stack are present. The sample scene vignettes and imagined journal dialogue differ from the authorized record text and canonical illustrations. |
| R2 | A live moving resident is partially occluded by the near bridge rail. The routes and seats use the accepted geometry, with actual plant and foreground masks. |
| R3 | Canonical four-frame walking and activity poses appear in the scene. The concept’s full emotion grid and conversation variants exceed the expressions used by the current game. |
| R4 | The directory and runtime use the existing 32 canonical identities and art versions. The candidate follows the cast registry where the concept boards disagree. |
| R5 | The brand, illustrated panorama, map labels, inspector, playback and timeline follow the primary hierarchy. The canonical building arrangements and number and scale of visible residents differ from the concept. |
| R6 | The alternate Riverside layout informs the activity card and date controls. The player opens the lower study views separately. |
| R7 | Hill Campus uses its original environment and circulation. The network represents authorized evidence with equally weighted links. |
| R8 | Riverside night shows the palette transition and warm lamps. The register assigns the Night Market location to a later stage. |
| R9 | The two resident directions and named historical cutoff are present. The cutoff band sits above the dated chronology. The paired replay displays actual executed results. |
| R10 | The selected resident cue, event ribbon and portrait work with the top navigation from R5 and the compact phone header. The sidebar and sample speech belong to the alternative board. |

The maintainer’s visual decision covers the primary Riverside composition, mobile stack, typography, palette, identity, motion/occlusion and the evidence-led record screens. The remaining visible differences above are part of the review.

## Responsive, input and accessibility checks

The automated matrix runs Chromium and Firefox at 320, 360, 390, 412, 768, 1024 and 1440 CSS px, at DPR 1 and 2. It includes 900×390 landscape and 640×450 and 320×225 reflow. Each case covers Town, Residents, Perspective, Journal, Relationships, Calendar, What-if, Research Desk and the replay dialog. The verifier checks the backing dimensions, horizontal overflow, overlap between enabled controls, minimum 44 CSS px rectangular control targets and the one-to-one semantic mirror. Scene sprite targets have an equivalent resident directory and keyboard list. Chromium also sets actual 200% and 400% page zoom in an isolated profile and validates the live reflow. Firefox uses the equivalent CSS viewports in the matrix. [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [Target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [Chromium page zoom API](https://chromium.googlesource.com/chromium/src/+/9080a481ba62a92f72b4a408040634e5e8dad728/chrome/common/extensions/api/settings_private.idl)

At 320×225 the Stage 3.6f replay dialog placed the Close control below the viewport. The candidate uses a three-column layout at short heights. Calendar focus now reaches the mode buttons before the month picker. The keyboard walkthrough uses native Tab, Enter, Space, Escape and Shift+Tab in the actual browser. It captures the focus indication and the relationship and dialog accessibility trees. Axe runs across the eight game pages. The touch run inspects a historical slot at 320 CSS px. [WCAG focus visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)

The semantic controls can navigate through Canvas interruption. The synthetic loss/restoration check opens Calendar and returns using the keyboard while Canvas is interrupted. A simulated visibility transition pauses and resumes playback. The teardown check releases the image references and Canvas backing stores during a non-persisted page exit. A real platform Canvas loss event, physical phone measurements, Safari and a human screen-reader walkthrough require separate hardware or assistive-technology access. The automated role tree and axe results cover the browser semantics. [HTML Canvas](https://html.spec.whatwg.org/multipage/canvas.html)

## Performance protocol

Use the accepted Stage 3.6a repeat and walkthrough definitions with the same 32-resident seed-73 Calendar world at slot 42. For each browser and viewport pairing, run three warmups, five measured 12-second trials and one 60-second sustained walkthrough. Run trials serially per host. Use 1440×900 DPR 1 and 390×900 DPR 2, label phone sizing as emulation, and retain host/engine/hardware metadata and raw timing. The sustained run flips the district ten times, zooms, pans, and steps through live light changes at 4×. Record only authorized visible sprites. A 32-resident population can have fewer than 32 visible sprites because of private places, off-map destinations and transfers.

The browser-frame metric is a requestAnimationFrame interval. Action latency spans the pointer event through the first reported paint of the new district. This is a proxy for presentation. First usable composition requires decoded scene actors and ready fonts. Measure cold and warm resources separately against the same nested static URL with cache headers. Resource Timing distinguishes transfer, encoded and decoded bytes. The harness uses an uncompressed local server. Long tasks and JS heap are recorded where supported. Estimated decoded images are RGBA bytes derived from decoded dimensions, and Canvas backing dimensions are recorded separately. [Long Tasks API](https://www.w3.org/TR/longtasks-1/) · [Stage 3.6a protocol](../worlds/experiments/stage36a/protocol.md)

The desktop p95 target is 16.7 ms and the phone-emulation target is 33.3 ms under named configurations. The strict package ceilings are 11,959,758 hosted bytes and 3,000,000 decoded cold-entry bytes. Compare the repeated distribution and sustained sample separately. The first Linux trial missed the desktop target in both engines. Firefox showed its longest interruptions during the alternating district walkthrough. The compositor copied the whole chrome surface during animation and the scene rebuilt filtered paintings as two districts cycled through four phases in a four-entry cache. The candidate copies only the map’s chrome on stable frames and retains one prepared painting per district and phase. The lamps are prepared separately so arrival of the light layer does not redo the filtered painting. Art bytes, depth ordering and authorization remain the same. The regional copy has a byte-for-byte full-composite comparison, and the timing harness records the actual scene-cache footprint and idle callback cadence. Raw NDJSON retains all samples. The exact-head workflow retains both playable forms, browser captures and source hashes.

## Replay and reproduction

The inherited regression keeps the exact five-year seed-73 worker snapshot and all event/checkpoint chunk hashes, directional and reverse archive projections, cutoff, public-only stop, cancellation, historical artwork and installed Calendar imports, replay exports, portably embedded research, and browser history. The original repository checks retain the accepted HTML and model regressions. The candidate uses no new runtime dependencies.

```sh
cd worlds
npm ci
npx playwright install chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
cd experiments/stage36g
../../node_modules/.bin/tsc -p tsconfig.json
FRT_CHARACTER_PNG=1 node build.mjs
node verify.mjs
node qualify-layout.mjs
node measure.mjs
```

Open `dist/living-town.html` directly for offline play or serve `dist/hosted` at a nested static path. To reproduce the board review, extract the workflow’s `evidence` directory and run `python review-boards.py --references /path/to/attachments --evidence /path/to/evidence --output /path/to/review.html` with the supplied `image-1.png` through `image-10.png`. The output reports source and attachment hashes. The maintainer reviews the gameplay, annotated boards, performance evidence and pending human checks at this gate. Stage 3.6h requires a new explicit approval.
