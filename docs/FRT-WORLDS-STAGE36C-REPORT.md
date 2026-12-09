# Stage 3.6c — Living Town scenes

The maintainer approved Stage 3.6b local commit `716bc2a8c210119998855cab9223dfe741bb1ab5` and authorized Stage 3.6c on 2026-12-10 WIB. [Draft PR #42](https://github.com/dwijayuda/frt/pull/42) publishes the identical accepted source tree `b6ab9767a42934c21df798e46771929e91ae2c85` as `16bd157a2c2277aef99a1d1539ae1a19571b3f9f`. This branch advances the isolated kit to the playable scene at `worlds/experiments/stage36c`. Canvas 2D is the authorized renderer. The accepted production route and frozen archive remain pinned at `9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92`.

## Composition and movement

R5/R6 guide the desktop hierarchy. The canonical panorama fills the wide left opening, the selected resident and public events sit to its right, and a day ribbon runs under the scene. R7 guides the Hill Campus version with the installed venue sign positions. R1/R5 guide the phone, where the full plate fits first, with district and playback controls underneath and the portrait card above the timeline. The early Calendar fixture has the current public residents recorded by the model. The supplied boards show denser crowds, different landmark arrangements and different story moments. The production plates, resident names, and live events take precedence. [Reference register](FRT-WORLDS-STAGE36-REFERENCES.md)

The stage uses the accepted 1536 × 1024 district coordinates. The Stage 3.6a scene painter places atlas cels at the existing 97.22% foot or wheel anchor. Motion samples the accepted painted paths with the existing contact, passing and opposite contact cels, in the sequence used by the HTML baseline. Bookshop, campus, bridge, terrace and rail geometry come from the existing staged geography and masks. Seated and activity cels come from the canonical atlas. The inspector uses an activity illustration only when that resident has the corresponding public stage state. A portrait and vignette reflect the installed cast version.

The painted scene uses the accepted ground-depth ordering and copies each foreground slice from the same lit plate. Hit testing uses the inverse camera transform, the visual depth order, and the foreground masks. A tap on an opaque rail cannot activate a figure behind that portion of the rail. Hover and playback do not change world coordinates. The only continuously requested frames are those used by a live walking transition. Canvas chrome is cached independently of that motion. Painted scenery and masks use a bounded cache. On the tested seed, the evening layer appears at slot 43 and the night layer at 44. The glow is derived from the accepted lighting presentation. [Canvas drawing and clipping](https://html.spec.whatwg.org/multipage/canvas.html) · [Canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)

## Input and information boundaries

Select a person on the map or via the focusable controls for public residents in the current district. Follow centers on the resident's visible position as the scene moves. A transfer holds the last district through private and transit slots, then switches at public arrival. The screenshot evidence exercises that sequence with Nadia. The camera, zoom toggle and dragging only update presentation state.

Desktop supports two-axis drag and arrow keys when zoomed. The dedicated phone layout preserves browser vertical scroll and pinch-zoom. Horizontal drag pans the zoomed map, and illustrated vertical pan buttons cover the other axis. The phone map fits the full plate at rest. Playback and record commands continue to share the Stage 3.6b semantic bridge. The gallery's public event ledger remains available under the day ribbon. A roster, new journal, and relationship screens keep their later gates. [Pointer Events touch and capture](https://www.w3.org/TR/pointerevents3/) · [Dialog focus behavior](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

The painter receives the existing observer projection. Rendered sprite IDs and semantic selection controls come from the same public district stages. Private and transit fallback strings contain no venue, itinerary, or private coordinates. Event-paging and photo captions use the projected public data. Replay, world advancement, authorization, geography, model and cast registries remain the accepted implementations. No NPCs, activity traits, venue art, weather, or social behavior were added.

## Evidence

| Local Windows optimized build | Result |
|---|---:|
| Hosted tree | 11,507,220 bytes |
| Chromium cold Riverside load, decoded response bodies | 1,427,440 bytes |
| Standalone HTML | 14,950,942 bytes |
| Runtime PNG and WebP payloads byte-identical to Stage 3.6a | 154 |

The local Chromium 158 run exercised 320, 360, 390, 412, 768, 1024 and 1440 CSS px, landscape, one visible canvas, real pointer selection and canceled press, keyboard pan and resident selection, scroll and ribbon paging, dialog focus and Escape, lighting at the two actual slots, and a real walk across the bridge. The rendered walking capture came from Rani's slot 41 to 42 route. The verifier also compared a staged activity's anchor to the accepted Riverside staging. Both 149 PNGs and five WebPs, including plates and the two kit ornaments, matched the prior optimized Native Canvas package.

The phone HTML ran offline at DPR 2. Nadia was selected and followed from public Riverside at slot 39, held that district at slot 40 private and slot 41 in transit without any Nadia scene actor, then arrived in Hill Campus at 42. The run verified the public rows at 42 and cutoff 38 and exact accepted replay bytes at 39, 42 and 43 after native input. Reduced motion, modal Axe, and synthetic Canvas 2D context recovery were exercised. Driver loss, manual screen-reader testing, Safari, and physical phones remain outside this evidence. The software GitHub runner provides the separate Firefox evidence in the Stage 3.6c review checks. The captured scene represents the actual active district population. No test implies that all 32 residents were visible at once.

## Reproduce

```sh
cd worlds
npm ci
npx playwright install chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
cd experiments/stage36c
../../node_modules/.bin/tsc -p tsconfig.json
FRT_CHARACTER_PNG=1 node build.mjs
node verify.mjs
```

Open `dist/living-town.html` in a browser. Select a resident on the map, turn on Follow, and advance with Play or Next moment. Select the district stamp to switch maps, and use the magnifier to pan a closer view. The exact-source workflow records screenshots, verification JSON and bundle hashes. It does not publish the game. Maintainer review of this candidate precedes Stage 3.6d.
