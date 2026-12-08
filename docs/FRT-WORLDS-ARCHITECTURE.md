# FRT Worlds architecture

The application lives in `worlds/`. Vite builds it and the retained static evidence experiments. It uses no server-side service, accounts, or analytics.

## Web entry and historical models

`app.ts` owns hash navigation and mounts one experience in the document. `app-routing.ts` owns route and section identifiers. The Living Town controller and its state remain in `town-ui.ts`. It consumes a template and a renderer with explicit inputs in `features/town/`; the renderer updates the viewport and actor presentation from the supplied world and camera state. It does not own world advancement. The research controller in `features/research/routes.ts` owns those sessions and timers, including file-read cancellation across navigation. Vite loads that controller on demand over HTTP. `shared/markup.ts` supplies escape and icon functions without taking a dependency on either experience.

`town-model-registry.ts` records the eight accepted identifiers, the default and known model capabilities. `town.ts` owns deterministic transitions and validates replay records. The existing geography, cast, calendar, schedule, archive and worker modules retain their domain responsibilities and versions. The earlier Town models still share this deterministic kernel and remain accessible from Research Desk. They continue to participate in historical replay. The older independent experiments use the deferred route module. The original evidence lab has its own static entry. The offline packager inlines dynamic imports and keeps a single local HTML file.

See the [Stage 3.5a audit](FRT-WORLDS-STAGE35A-REPORT.md) for measured module boundaries, remaining dependencies and acceptance evidence.

| Layer | Implemented responsibility |
|---|---|
| Formal sources | The existing Lean library and registry define conditional results and their scope. |
| Reference | The Python AH04 pair, certificate checker and finite-horizon search generate exact comparison fixtures. |
| Models | `models.ts` and `circle.ts` implement the specific small models. Actions have explicit availability checks. |
| Runtime | `runtime.ts` appends one frame per action and tracks branches by immutable prefixes. It retains a PRNG state in each frame, so branch replay is independent of animation, timers and rendering. |
| Projection | The observer and agent renderers receive projected cards. The inspector receives fields permitted by the selected perspective. The observer export is constructed from projected cards. |
| Presentation | `view.ts` constructs accessible control groups, SVG paths and DOM tokens; `app.ts` owns routing, rendering and timers. |
| Analysis | `statistics.ts` implements BigInt rational trace probabilities and a specialized optimal-TV calculation for AH04. Seeded runs remain a separate statistic. |

The runtime uses a 32-bit xorshift stream with rejection before taking residues. Zero maps to a fixed nonzero state. A common uniform draw is applied to both rivals' Bernoulli report thresholds, so equal laws in an ordinary step produce equal displayed observations. That coupling is a presentation and comparative experiment design; the mathematical TV calculation uses marginal laws. The workshop consumes separate draws for local availability and exploration. Recipient memories receive the activity that was actually performed. The optional reciprocal rule adopts that public activity, leaving the partner’s private preference undisclosed.

Each scenario has versioned typed configuration, verified bounds on input shape and action count, and a fixed observation construction. A researcher export contains the version, config, and active script. An observer export contains public cards and no hidden state or seed. No raw text, participant data, or real-life predictions enter the interface. The privacy property here is epistemic presentation in a local simulation. Browser developer tools can access the fictional model.

Caps are 120 turns, 12 branches, 128 replicas, and horizon eight for the specialized exact model. A compatible researcher import replays up to the specified turn cap. ASCII and Unicode user input is escaped when interpolated into HTML and unsupported schema values are rejected.
## Connected geography and observer scenes

The Stage 2 `riverside-campus-network-v1` scenario still owns two district keys, its original public place IDs, and its authored home assignment. `town-geography.ts` owns the physical places, accessible travel edges, opening times, capacities, reservations and persistent itineraries. The five venue indices are activity and presentation adapters for this scenario. They do not identify scenes or determine whether the observer may open one. The activity policy and seeded state transitions in `town.ts` remain pinned to the same model and geography versions.

`town-scene-registry.ts` resolves one canonical observer scene from an arrived, public place ID. Several places can share a panorama, and a scene ID may differ from its place and district IDs. The registry stores a versioned artwork key separately from the place definitions. The resolver takes no camera state and writes nothing to the world. It returns named fallback states for travel, private, online, off-map or unavailable locations. A fallback carries no itinerary, residence, or asset key. An online action remains a channel. The selected resident’s own authorized inspector and the research inspector use their existing scopes independently of the observer camera.

The camera in `town-ui.ts` consumes the resolver on each advance when following. Public arrival changes the scene automatically. Private, travelling, and unillustrated periods hold the last selected map and show the actual state when following. Manual district selection pauses following while retaining the resident and clock. Resuming follows the same resident from the current slot. Public district counts count only rendered public places. Private and online totals are aggregated across both districts so switching a map offers no private location counts. The scene loader and authored anchors in Stage 2 are tied to the two installed palettes and layouts. They load only the chosen scene’s image and keep the printable plane coordinates, path masks, and actor geometry out of the replay.

The fixture in `town-scene-registry.test.mjs` resolves a test-only reading room and entrance to one scene whose key is independent of district and venue index. It tests unregistered and private sites, actual arrival and non-mutation. To support multiple views of one place later, extend the approved place/activity or entrance projection first, then choose the appropriate view by authorized context. Declaring an asset alone cannot make a private location suitable for following. The Stage 2 registry ships no new institution, household, transit mode, interior or relationship rule. Future environment ownership and the evidence requirements are in the [maintainer-approved staged plan](FRT-WORLDS-STAGED-DEVELOPMENT.md#connected-living-world-and-autonomous-scene-following-maintainer-approved-roadmap-revision-2026-12-08-wib).
