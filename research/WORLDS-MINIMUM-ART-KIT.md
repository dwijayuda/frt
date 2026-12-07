# FRT Worlds — minimum optimal illustrated asset system

**Design research / production specification · 2026-12-07 · proposed, not implemented**

## 1. Decision and scope

Build a warm, hand-illustrated, living social world that closely reproduces the approved concept boards: cream paper UI, ink outlines, watercolor vegetation, elevated village perspective, expressive little adult characters, public venues, resident inspector, event timeline, and a compact mobile view. The Riverside District, Hill Campus and Night Market concepts are art direction references, not executable interfaces or authoritative simulation histories. Some boards contain inconsistent identities, future events and names that must not be reused without review. Obtain and archive the approved reference originals and record their provenance before production; they are not assumed to exist in this repository.

The minimum optimal asset kit is a *design hypothesis*, not a measured global optimum. Optimize for recognizability, visual fidelity, behavior legibility, accessibility, reuse, payload, and cost of adding a new map or resident. Prefer one polished world and a second small proof of reuse over three partially finished worlds. Do not generate hundreds of independent sprites, draw a separate mobile environment, embed labels in art, or replace the simulation with animation logic. No real-person images or participant data. No live image generation or LLM requirement for play.

Deliverable of this document: an implementable inventory and production contracts, not raster artwork, an installed renderer or validated benchmark. All proposed numbers below are initial budgets subject to prototype evidence.

## 2. Repository audit and constraints

Reviewed [worlds README](../worlds/README.md), [package.json](../worlds/package.json), [index.html](../worlds/index.html), [app.ts](../worlds/src/app.ts), [town-ui.ts](../worlds/src/town-ui.ts), [town.ts](../worlds/src/town.ts), [Fieldwork model](../docs/FRT-TOWN.md), [existing design](../docs/FRT-WORLDS-DESIGN.md), [AGENTS.md](../AGENTS.md) and [LICENSING.md](../LICENSING.md) on main.

- TypeScript / Vite, Node >=22.18, vanilla DOM, DM Sans and Instrument Serif. No PixiJS or other graphical game engine installed at audit.
- app.ts mounts the town via townPage/mountTown/leaveTown. town-ui.ts already maintains world, selected resident, observer/resident/researcher views, following, interval playback, branches, and a worker for comparisons. The current map renders seven venue sections and DOM residents; do not replace all app routes.
- town.ts frt-town-v3 supports 2–200 synthetic residents (default 32), four slots per day, addressed deterministic draws, seven quality attributes, preference weights, social/growth/autonomy motives, local memories, directed ties, episode boundaries, event feeds and guarded interventions. University, Workplace, Community, Recreation, Public Square, Online App and Home are logical venues, not geographical coordinates. A map must not change their semantics by accident.
- Existing Library After Hours is an interactive learning/permission scenario distinct from the town timeline; do not present its independent project mechanics as already present in Fieldwork. Retain Living World, guided story, Journey, Research Lab, existing offline Fieldwork packaging and replay versions.
- No gender-specific selection rules or demographic behavior coefficients currently exist in Town. Illustrating a person as a woman wearing hijab must not add a demographic rule. No new formal proof or human behavioral claim follows from rendering. Preserve current episode permissions and one-partner restriction in this model.

## 3. Research and architectural options

Park et al. (2023) demonstrate an autonomous social sandbox with twenty-five agents and a shared town; their LLM-based architecture differs from FRT's finite synthetic model. Borrow visible activity, repeated encounters and inspectable histories, not their implementation or psychological validity. Nicky Case's interactive trust explainer shows the value of simple readable representations and discovering rules through play; use original FRT art and text. Neither establishes that the proposed interface is effective without user testing.

| Approach | Art fidelity | Integration | Runtime risk | Decision |
| --- | --- | --- | --- | --- |
| DOM + CSS + SVG / image layers | High for small scene | Lowest, accessible | Many moving DOM nodes | Reference/fallback renderer and first art spike |
| Canvas 2D | High | Low/moderate | CPU fill rate and custom hit testing | Benchmark if DOM is insufficient |
| PixiJS 8.x | High | Moderate | GPU memory, context loss, dependency | Preferred production candidate after spike |
| Phaser / Godot / full 3D | Possible | Greater integration/rewrite | Larger scope | Defer; not necessary for this brief |

Use an HTML/CSS shell and a persistent scene adapter. PixiJS handles textured sprites, atlas loading, render order and culling. Tiled can annotate hand-painted plates using image/object layers and export JSON, but a tiny validated JSON map schema is enough initially. Do not require tile-based artwork, physics, collision systems, or skeleton animation. Use simple waypoint interpolation and composited sprites. Atlas frames rather than thousands of independent textures reduce overhead; benchmark both compressed transfer and decoded memory. WebGL is a candidate, not a guaranteed capability on all devices. Keep a text/list fallback with the same controls if graphics initialization fails.

Separate simulation clock from render clock:

    existing Town / advanceTown / replayTown
                  |
       audience-scoped projection
                  |
       immutable scene snapshot + authorized event cues
                  |
        +---------+---------+
        |                   |
    world renderer      semantic DOM UI
        |                   |
    presentation-only      inspector, controls,
    positions and poses    relationships and research

No engine calls from sprite animation callbacks. UI commands use existing guarded handlers. Each snapshot has a branch ID, tick, model version, audience and resident IDs. On restart, fork, import, perspective change or route exit cancel old tweens, timers, bubbles and pending loads; dispose textures when no longer needed. Seed visual placement with a separate stable presentation hash, never consume model draws. Background tabs pause visual animation; resume with a fresh snapshot rather than advancing because frames elapsed. Preserve existing step semantics and worker behavior.

### Renderer selection spike

Implement the same 32-resident frozen scene in DOM and PixiJS using identical art. Measure cold/warm startup, 30-second foreground animation, map pan/zoom, low-end phone memory and context recovery. If DOM meets quality and performance gates without maintainability issues it is valid to keep it. Otherwise pin a tested PixiJS version and commit lockfile. Choose on measured results, not framework preference.

## 4. Art bible: one coherent visual grammar

**Style**: cozy mature picture-book illustration, controlled watercolor washes, subtle warm paper grain, thin charcoal ink contours, readable silhouettes, restrained pastel accents, no photorealism, no exaggerated anime proportions. Adult characters have mature clothing and activities despite simplified proportions. No decorative text generated into pixels. Use a fixed elevated three-quarter perspective with level horizon conventions and consistent object footprints (not strict isometric unless the reference is redrawn accordingly).

| Token | Initial value |
| --- | --- |
| Paper | #FBF6E9 |
| Panel | #FFFDF6 |
| Ink | #343B36 |
| Secondary ink | #59645A |
| Border | #D8CDB8 |
| Sage | #9DB38D |
| Ochre | #D9AF68 |
| Rose | #D7A2A1 |
| Slate blue | #8EACBE |
| Lavender | #B7A4C9 |

Use DM Sans for UI/body and existing Instrument Serif for display titles. Contrast-test actual token pairs; pastel fills are decorative, not text colors. UI uses 4/8/12/16/24/32 spacing; 8–12 px rounded cards, visible focus, no faux handwritten microtext. Use real HTML/SVG for labels, icons, borders, tags, buttons and charts. No paper texture behind small text unless legibility passes. User sees friendly visual summaries before technical detail. Desktop concept target 1440x900; mobile 390x844 and 360x800, with 320 CSS px fallback.

**Master coordinates**: map 2048x1280 logical pixels (8:5); hero source 4096x2560 where available. Use one common scene scale: 128x128 character source frames at 1x art working scale, render approximately 38–64 CSS px tall depending on camera, foot anchor at (64,116) in untrimmed frame. Portraits composed/exported at 256x256 from high-resolution master parts (do not upscale tiny runtime sprite). Buildings use bottom-center footprint anchors; consistent door and table heights. Preserve untrimmed source rectangle and offsets in packed atlas. Characters sort by foot y, then stable ID; roofs/canopies occlude via explicit foreground slices. No baked character shadows beyond decorative contact shadow layer.

Style test: build one café scene with six distinct residents (including two different hijab styles), one seated conversation, one crossing path, and one foreground tree. Compare against approved reference at desktop and phone scale before generating the rest. Reject inconsistent perspective, eyes/limbs, outlines, palette, style drift, visible alpha fringes, or buildings that dwarf/squash characters.

## 5. Minimum asset inventory (P0)

The following counts distinguish authored **logical source entries** from generated output files, palette variants, atlas pages and map placements. Reuse the same kit across both maps, profiles and mobile. No need to hand-draw each of 32 residents in every pose.

| Family | P0 count | Deliverable |
| --- | ---: | --- |
| Painted ground plates | 2 | Riverside full scene, Hill Campus smaller proof scene; no people/words/UI |
| Foreground occluder slices | 8 | Four per map: near tree, canopy/roof, near planting, foreground fence/edge |
| Building/environment structures | 10 | Campus building, workplace, library, cafe, community hall, pavilion, home facade, shop, bridge, sports shelter |
| Shared landscape sprites | 12 | 2 trees, 2 shrubs, 2 flower beds, planter, hedge, grass tuft, rock, lamp, fence |
| Shared furniture sprites | 8 | Bench, chair, table, noticeboard, book stack, laptop, cup, bicycle |
| Character body pose entries | 36 | 2 body silhouettes × 3 orientations × 6 poses |
| Hair/headwear entries | 36 | 12 designs × 3 orientations |
| Base head entries | 3 | Front, rear, side; recolorable skin |
| Expression overlays | 12 | 6 expressions × front/side; none on rear |
| Handheld/gesture overlays | 6 | Wave, conversation gesture, book, phone, work tool, cup |
| Contact shadow | 1 | Soft neutral oval |
| UI symbols | 24 | Original or approved compatible-license SVG |
| App identity | 2 | House/leaf mark + wordmark layout; text stays live |
| Shared paper texture | 1 | Optional subtle tiling texture |
| Map thumbnail crops | 2 generated | From plates; not separately commissioned |
| Resident portraits | 32 generated | From stable recipes; not 32 additional source illustrations |
| Day/night treatment | 0 new painted plates | CSS/Pixi overlays, optional lamp glow, same geometry |
| Audio | 0 | Silent fully functional first release |

Total: 161 authored logical entries (2+8+10+12+8+36+36+3+12+6+1+24+2+1), plus 34 derived portraits/thumbnails. An authored entry may be a layer in one source sheet rather than a separate file; the two plates and occluder slices have higher effort than icons. Counts are a starting bill of materials, not proof of minimality. P0 style spike needs only the first map/cafe subset, then gate the rest. P1: add a third distinct Night Market map, seated prop interactions, additional expressions/body types, weather, optional ambient audio. P2: Tropical Community, Metropolitan District, Mountain Retreat, interiors and accessibility-specific motion rigs; promote a particular asset only when a player task requires it. A mobility-aid character may be added in P0 if a coherent compatible seated/wheeled rig is ready; never show a wheelchair user standing/walking via an incompatible animation. Include keyboard/touch accessibility from P0 regardless.

### Character pose and recipe design

Use front, back and side (mirror side only if approved asymmetry). Six base frames per orientation: idle, walk contact-left, walk passing-left, walk contact-right, walk passing-right, seated. Idle is a still plus subtle bob at most; talk uses pose + optional gesture, focused/resting use appropriate overlays. Start at 4–6 walking frames/sec, not motion-captured animation. For rear views do not render facial features. Seated state only at seats with proper occlusion. No turning a head into a new identity. A mirrored side frame reverses accessory/part orientation; forbid mirroring for intentionally asymmetric parts unless a matching frame exists.

Two body silhouettes use a single rig contract and recolorable clothing masks, not two genders. Clothes have at least six curated palette combinations, two modest long-sleeve silhouettes and neutral shoes; skin uses four approved tones. Hair/headwear designs: short straight, short wavy, curly, cropped, bob, ponytail, bun, long, bald/close-shaved, everyday wrapped hijab, loose draped hijab, sport hijab. Each has consistent coverage including rear/side. Avoid showing hair through coverings, avoid unnecessary accessories or cultural caricature. Expressions: neutral, happy, curious, focused, worried, sad. Expression implies only an authorized observable cue or a resident/researcher state; never signal hidden romantic interest as a public fact.

A visual recipe has stable resident ID, art pack version, body ID, headwear ID, skin palette, clothing palette, optional compatible accessory, portrait crop; it is independent from FRT qualities, goals and preferences. Headwear choice has no causal effect on attraction, morality, spirituality, intelligence or policy. Do not use a visible trait to infer belief. Curate 32 recipes with distinct silhouettes/colors and at least four hijab-wearing adult women in the default presentation roster; no forced equivalence between clothing and a personality. The actual simulation does not yet encode gender: use identity labels only in a separate approved presentation catalog; do not imply gender-based model rules. For 33–200 residents derive deterministic compatible recipes and unique display names, and retain text ID when appearances collide.

Avoid names of prophets and their families in the production cast. Because transliterations and religious traditions vary, maintain a human-reviewed restricted-name list with normalized Unicode, case/diacritics and aliases; this is not a claim of exhaustive knowledge. Candidate names such as Nara, Rani, Damar, Mira, Rina, Tessa, Vera, Kaito, Arden and Gio are provisional, subject to maintainer review. Do not reuse the previous boards' Aisha label. Audit existing names, tutorial/story/library content, event text, localization and generated names. Preserve legacy replay behavior: do not modify old model name arrays or silently rewrite saved histories. Prefer stable IDs plus presentation catalog and structured localized event templates for new views; retain old research exports as historical records. When only legacy event text is available, use a verified structured projection or neutral summary with IDs; do not blindly replace substrings. Naming changes that affect replay export bytes require versioning/migration tests.

### Optional personality diversity, not a P0 art dependency

Use independent continuous fictional personality parameters inspired by Big Five (openness, conscientiousness, extraversion, agreeableness, negative emotionality), separate from values, goals, perceived traits and emotions. MBTI-like archetypes may inspire writers but should not drive deterministic pair compatibility or be treated as measured psychology. Do not change existing FRT model simply to fit character art. A future behavioral personality extension must specify mechanisms, version, sensitivity variants, calibration limitations, and replay tests. McCrae & Costa (1989) found no support for genuinely dichotomous MBTI types in their study; the Five-Factor framework is an alternative, not a relationship prediction engine.

### UI icon register (24)

town, residents, relationships, projects, events, research, settings, help, map, play, pause, step, restart, speed, follow, perspective, back, close, search, friendship, conversation, work/study, growth, boundary. Use visible labels wherever ambiguity exists. CSS supplies selected ring, focus ring, badge background, timeline dot, speech bubble and panel ornaments. Do not paint buttons, charts, text or timeline into a PNG. Existing icon set can replace new ones if audit confirms sufficient visual consistency and licensing.

## 6. Map design and reuse

### P0 hero — Riverside Town

One 8:5 panoramic composition: campus and workplace upper edge, library and cafe near left/middle, community hall right, public park/square center, residential edge, bridge and river. Visible paths link nodes; greenery and water are decorative. Every current logical venue must have a visual representation, including a non-geographic Online App panel and private Home aggregate. Do not expose private home interiors or off-map exact positions. Place 2–4 seating/standing anchors per public venue plus deterministic overflow slots; support 32 occupants without hiding access to the list. For 200, show clusters and optional zoom/follow, not 200 overlapping names.

### P0 reuse proof — Hill Campus

Same asset language, smaller composition using common cafe/library/pavilion/tree/bench art and two distinct buildings. Reuse UI, cast, animation atlas, venue adapter, path format, and camera. Logical mapping stays identical, so changing only skin cannot change encounter counts. No need to invent a new simulation rule to demonstrate second map.

### P1 — Old Town Night Market

Alternate plate with dusk palette, artisan stalls, tea house, community workshop, plaza and garden. Use existing logical venue mappings initially; a market with time-specific access or event capacity is a new model experiment and must be separately versioned. Other future maps: tropical neighborhood (community gathering, local business, optional religious setting), metro (work/commute), retreat (small group). None implies a cultural group's behavior.

| Existing venue index | Riverside | Hill Campus | Behavior |
| --- | --- | --- | --- |
| 0 University | Campus / library | Lecture hall | Studying |
| 1 Workplace | Office | Studio / admin building | Working |
| 2 Community | Community hall | Club hall | Community encounters |
| 3 Recreation | Park / sport shelter | Recreation lawn | Recreation / fitness |
| 4 Public Square | Riverside plaza | Central courtyard | Public encounters |
| 5 Online App | Separate device/activity panel | Same | No fictitious physical co-location |
| 6 Home | Residential edge / off-map aggregate | Dorm/home aggregate | Private, no public encounter lottery |

Map schema (proposed): mapId, artVersion, width, height, plates[{assetId,x,y,w,h}], objects[{assetId,x,y,depth,anchor}], occluders[{assetId,x,y,depth,region}], venues[{venueId,entryNode,slots[],labelKey}], paths[{nodeA,nodeB}], nodes[{id,x,y}], optional camera bounds. Each physical venue has at least one entrance and reachable slots; overflow is visual only. No private state or scientific parameters in art metadata. Coordinates in logical pixels; screen projection derived from camera. Validate missing assets, duplicate IDs, out-of-bounds positions, dangling edges, unreachable venues, invalid anchor/depth and physical mapping of Online App/Home. Tiled can be authoring tool, but compiled JSON is runtime source.

Two distinct concepts:
- Skin map: geometry and appearance only. Identical seed/config/interventions -> identical model state and trace.
- Experimental world: changes access, schedules, populations, capacity or selection. Separate configuration/model version, predeclared assumptions, matched seed comparisons. Geography must not accidentally become evidence about real relationships.

## 7. Event and information contracts

Current Town events have tick, kind, people, text, private flag, optional episode; townFeed selects eligible histories. Do not bypass feed by reading every hidden event into canvas, tooltips, bubble queue, aria labels, logs or screenshots. A projected event is a typed public or authorized cue, not raw full state. Projection should be pure and tested; no claim of adversarial browser secrecy, as full synthetic state is locally inspectable today. Observer gets public events and permitted activity only; resident gets own memories/addressed events; research mode explicitly marks synthetic latent values. On audience switch remove old cues, including cached bubble text. Private emotion is not public expression by default.

| Simulation fact/cue | Rendered action | Constraint |
| --- | --- | --- |
| Venue change | Walk via waypoints or fade when off-map | Visual route is not model time |
| Public meeting | Greet or nearby conversation | No extra contact or attraction inferred |
| Study/work | Seated or standing book/tool pose | Use exact authorized activity |
| Public friendship event | Friendly cue / event card | Not necessarily romance |
| Private growth/interest | Resident/research panel if authorized | No public hearts or latent score |
| Refusal/closure | Neutral disengagement; history in eligible view | Never animate continued pursuit as authorized |
| Rest/home | Off-map or private aggregate | No disclosure of private details |
| Replay fork | Branch label and event summary | No invented future events |

Do not infer a conversation quote from a numeric score. P0 bubbles use original event-derived templates ("Met at the library", "Working", "New conversation"), clearly distinguish decorative ambience from modeled facts. Literal speech or thought requires a scripted event or explicitly marked fictional illustration, not a hidden motive exposed through art. Exact time shown as day + Morning/Afternoon/Evening/Night; concept board's minute clock is decorative unless a future model defines intra-slot minutes. At 4x playback coalesce cues, never reorder or invent scientific events.

## 8. Desktop / mobile UI specifications

Desktop >=1024 CSS px: compact top nav (Town, Residents, Relationships, Projects if available, Events, Research Desk), map about 70% width, inspector about 30% (min 280 px), playback controls always reachable, timeline below. Default observer opens directly into live town. Select resident -> inspector with current activity and eligible events; follow -> highlight + filter; view as resident -> local memories and activity. Research Desk reveals advanced settings and replay tools separately. Projects tab links existing Library scenario until an integrated Town model exists; do not fabricate a project journal. Relationship network uses public/authorized ties; unknown is distinct from no tie. Comparison view preserves branch IDs, same starting state, changed assumptions and outcome denominators.

Mobile <=767: compact top bar + zoomable full-width scene, 44x44 CSS px preferred controls, bottom navigation Town/People/Events/More, resident bottom sheet with collapsed/expanded states, scrollable timeline list, fullscreen profile and horizontally swipeable or stacked branch comparisons with keyboard equivalents. 768–1023 tablet uses flexible two-column layout if space allows. Preserve selected resident and branch across orientation changes; no mandatory landscape. Pan/pinch plus explicit zoom buttons and resident search; no drag-only actions. Do not hide Research Desk or replay/import/export solely because screen is small. Keep a semantic list fallback independent of graphics, actual headings, focus restoration, status announcements only for meaningful changes, reduced-motion option, contrast and non-color state indicators. Existing Playwright/axe tooling can exercise these flows. WCAG 2.2 AA target minimum 24 CSS px subject to exceptions; choose 44 px where feasible for usability.

## 9. Production pipeline and file contracts

Suggested layout (new paths, not claims they exist):

    worlds/art/README.md
    worlds/art/reference/                 approved boards + provenance
    worlds/art/source/maps/               layered source or lossless masters
    worlds/art/source/characters/         aligned source sheets + recolor masks
    worlds/art/source/props/              transparent PNG/SVG sources
    worlds/art/catalog/                   stable recipes, names, licenses
    worlds/art/maps/                      editable map JSON/Tiled
    worlds/scripts/build-art.mjs          deterministic build + validation
    worlds/public/art/v1/                optimized atlases, plates, manifests
    worlds/src/presentation/             pure projector, scene adapter, fallback
    worlds/tests/                        art/trace/audience/replay tests

Generate reference and plates first; use concept board as style reference, not a screenshot to slice blindly. For each standalone asset request transparent background or separate alpha, exact orientation, fixed scale, no lettering, no characters in environmental asset, no shadows inconsistent with lighting. Generate sheets in small controlled batches, clean manually or with image processing, align using anchor grid, compare silhouette/contact shadows, validate coverage. Color masks need antialias-safe edges; do not tint whole watercolor sprite including skin/ink. Master PNG or editable layered source, sRGB, straight alpha; runtime WebP (test lossless alpha and atlas seams) or PNG, SVG for icons; opaque plates WebP/AVIF after quality comparison. No runtime dependence on external asset URLs.

Manifest entry: id, assetVersion, kind, sourcePath, runtimePath, sha256, width, height, untrimmedSize, anchor, frameRects, frameDuration, orientations, paletteMasks, compatibility, license, provenanceId. Atlas pack with 2–4 px extrusion/padding and stable order, test nearest/linear filtering at fractional scales. Prefer 1024/2048 atlas pages; 4096 master is not mandatory runtime texture. Build 1x and 0.5x variants, retain same logical geometry. Split independent map bundles and common atlas; lazy-load alternate maps. Store source/prompt/model/date/generation ID if available, edits, review status, source hash and license/rights notes. Don't assert copyright protection for AI-generated art; follow [LICENSING.md](../LICENSING.md), explicitly specify asset terms for rights contributors can grant, verify upstream icons/fonts; no copyrighted game artwork copied. Document actual image generation tool terms and redistribution review before publication. No real people's likeness required.

Example prompts to be refined with the approved reference (not claims of produced assets):
- Plate: "Empty adult social village, elevated three-quarter view, watercolor paper and controlled thin charcoal line, winding paths and coherent scale, library/cafe/park, warm daylight, no people, no words, no UI, no logos; preserve entrances, 8:5 scene."
- Sprite sheet: "Same adult character part, fixed 128-unit coordinate guide, front/back/side, consistent anchors, separate transparent poses, no text, no cast shadow, retain exact silhouette and headwear coverage." Generate small sheets, not dozens of inconsistent poses at once.
- Prop: "Single illustrated cafe chair, consistent elevated perspective, transparent background, no person, no text, stable footprint, match reference palette."
Review generated frames as game art, not merely attractive standalone images. Record rejected outputs and reasons; use a hand-cleaned canonical sample before scaling production.

## 10. Performance budget and cost model

Targets, not results: first playable shell <= 1 MiB transferred (excluding initial art); shared art + first map <= 5 MiB transferred at mobile quality; alternate map <= 2 MiB incremental; initial playable <=5 seconds on simulated 10 Mbps/100 ms RTT, <=2 seconds warm on representative phone; p95 render frame <=33.3 ms mobile low preset with 32 residents, desktop <=16.7 ms target; no unbounded asset growth after 10 map switches. Test 32 and 200 simulation populations independently of visible detail. Budget 64 MiB decoded GPU texture footprint at low setting for active art as starting gate. RGBA8 2048² =16 MiB, 1024² =4 MiB, 4096x2560 =40 MiB before mipmaps/overhead; compressed downloads do not imply small GPU allocation. Example mobile active pack: one 2048²-equivalent plate allocation (16 MiB), two 1024² character atlases (8 MiB), one 2048² shared environment atlas (16 MiB), one 1024² foreground/UI atlas (4 MiB) =44 MiB base; actual page count, mipmaps, renderer buffers and decoded CPU copies must be measured. Limit device pixel ratio on low preset; use culling, atlas reuse, reduced animation and no per-frame DOM rebuild; discard inactive map textures. Context loss fallback should not destroy world state. No expensive lighting filters per resident. Measure on at least one real budget Android and one iOS Safari device plus desktop Chromium/Firefox; record device, OS, browser, resolution, quality, cold/warm conditions, and workload.

Optimization objective: minimize weighted sum of authored entries, production hours, bundle bytes, active memory and maintenance while satisfying visual/interaction acceptance. Compare (A) fully baked 32 independent character sheets vs (B) modular poses + palette masks vs (C) skeletal cutout. B is proposed because it amortizes art across characters and maps without new rig tooling. Test 6-character prototype and second-map reuse; measure actual hours and unique assets, adjust if modular joints look poor. No universal optimum claimed. Prefer a curated small cast over thousands of random combinations. Expand a family only when user tests or missing behavior requires it.

## 11. Milestones and acceptance gates

| Gate | Deliverable | Pass conditions |
| --- | --- | --- |
| A0 Reference lock | Art bible + approved boards + naming scope | Maintainer approves palette, perspective, adult proportions, coverage; provenance and licenses recorded |
| A1 Café spike | One environment fragment, six residents, basic poses | Visual review at desktop/mobile, no baked UI, clear selection, correct occlusion, no private-state cues |
| A2 Asset kit | P0 manifest, shared parts, 32 curated recipes, Riverside | Every asset resolves, no duplicate IDs or broken frames; 32 stable recognizable residents; no naming/coverage regressions |
| A3 Renderer | Town projection, persistent scene, DOM fallback | Golden replay parity across renderer/speed/quality; observer/resident/research tests; existing routes unchanged |
| A4 Responsive | Desktop/mobile navigation, timeline, profiles | No overflow at 320/360/390/768/1024/1440, keyboard/touch, reduced motion, axe plus manual accessibility |
| A5 Reuse | Hill Campus second map | Same seed trace under skin switch, same cast and UI, no core code changes solely to load second map; record incremental art hours |
| A6 Research comprehension | Guided observation + replay | Users identify difference between actual change and remembered impressions, one-sided interest and mutual choice, and opportunity vs guarantee |
| A7 Release | Build, test, assets, provenance, performance | Existing test/CI green; real-device budgets measured; offline package retained; no missing art; maintainer visual approval |

A6 proposed pilot: 5–8 adult usability participants (separate from empirical relationship validation), consented task-based test. Ask them to find a resident, distinguish observer vs resident knowledge, notice a stale impression, pause and compare branches, explain why refusal is not permission. Initial target >=80% task completion without coaching and no systematic confusion of simulated parameters with real predictions. Small pilot is formative, not scientific evidence about humans. Record anonymized task outcomes and revise, not individual private relationship data. For art fidelity, screenshot at fixed seed/tick and camera; use human side-by-side review against reference (layout, composition, character identity, mood and readability) rather than pixel comparison to inconsistent AI concept art.

Automated tests:
- Existing npm test / npm run build / npm run test:e2e and Lean checks per root README when relevant; do not mark passed unless actually run.
- Asset validation: SHA, dimensions, alpha, orientation, pose compatibility, anchor ranges, atlas bounds, missing assets, valid map graph and 32 recipe uniqueness, approved names.
- Projection tests: only permitted fields/cues for each view; snapshot deep-freeze or readonly contract; renderer receives no hidden state; no stale bubbles after switching.
- Trace parity: compare serialized authoritative state/event history across headless and both renderer choices, 1x/4x/step, low/high quality, map switch, pause/resume, import/replay/fork, same seed and same commands. Exclude purely presentation metadata from model hash. Legacy exports remain compatible.
- Test context loss, missing texture, route leave/reenter, reduced motion and no WebGL; fallback preserves meaningful play.
- CI screenshots fixed seed at desktop and mobile, explicit visual baseline approval, no full-image comparison across animation timing. Performance reports are separate from unit assertions; record hardware.

## 12. What not to build yet

Do not commission six complete maps, 200 independent sprite sets, real-time LLM dialogues, full character customization, 3D models, advanced shaders, a new framework rewrite, native store apps, network multiplayer, monetization, morality/desirability rankings, or a new personality/relationship algorithm as part of the art milestone. PWA install/offline cache can follow after art bundling; preserve existing file-based Fieldwork package, which cannot depend on a service worker on file URLs. Do not replace formal research or claim psychological validity.

Next implementation: open a small art spike PR, capture current golden replay fixtures, archive approved boards, produce the café sample and compare DOM/Pixi. Only after A1 approval scale to the asset register. Keep the production issue checklist and measured revisions here or in a linked acceptance record. Do not merge unreviewed gameplay changes with art changes.

## 13. Sources and research limitations

Accessed 2026-12-07. External sources support technical/design choices, not FRT's synthetic behavioral parameters.

1. PixiJS v8 [Performance Tips](https://pixijs.com/8.x/guides/production/performance-tips/) — atlases, texture sizes, culling and mobile constraints.
2. PixiJS v8 [Assets](https://pixijs.com/8.x/guides/components/assets) — resource loading/caching and resolution preferences.
3. PixiJS v8 [Scene Graph](https://pixijs.com/8.x/guides/concepts/scene-graph) and [Container](https://pixijs.com/8.x/guides/components/containers/) — transforms and ordering.
4. Tiled [Layers](https://doc.mapeditor.org/en/latest/manual/layers/), [Templates](https://doc.mapeditor.org/en/latest/manual/using-templates/) and [JSON Map Format](https://docs.mapeditor.org/en/latest/reference/json-map-format/) — image/object layers and map serialization.
5. Godot [2D sprite animation](https://docs.godotengine.org/en/stable/tutorials/2d/2d_sprite_animation.html) — conventional frame/sheet animation comparison, not proposed engine migration.
6. MDN [Image file type guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types), [WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) — format, decoded memory and VRAM considerations.
7. W3C [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [reduced-motion technique](https://www.w3.org/WAI/WCAG22/Techniques/css/C39) — target size, motion and accessibility.
8. web.dev [Assets and data](https://web.dev/learn/pwa/assets-and-data) — offline cache planning.
9. Park et al. (2023), *Generative Agents: Interactive Simulacra of Human Behavior*, [ACM DOI](https://doi.org/10.1145/3586183.3606763).
10. Nicky Case (2017), [The Evolution of Trust](https://ncase.me/trust/) — interactive teaching design inspiration, not asset source.
11. McCrae & Costa (1989), *Reinterpreting the Myers-Briggs Type Indicator From the Perspective of the Five-Factor Model of Personality*, [DOI](https://doi.org/10.1111/j.1467-6494.1989.tb00759.x).
12. McCrae & John (1992), *An Introduction to the Five-Factor Model and Its Applications*, [DOI](https://doi.org/10.1111/j.1467-6494.1992.tb00970.x).

Unresolved: source boards not yet archived; art licensing/name review pending; no assets generated in this research change; exact renderer choice, memory, production hours, user comprehension and visual quality unmeasured. All design targets require prototype review. No empirical relationship model, causal interpretation or new formal result is asserted.
