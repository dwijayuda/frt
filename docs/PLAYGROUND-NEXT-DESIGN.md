# FRT Playground — question-first redesign

Status: implemented first redesign slice on a separate design branch. It is not evidence of learning effectiveness or a deployed public application. The existing ten model modules are retained; the eleventh experiment is a restricted AH04 visualization.

## Product objective and research

The [product vision](product-vision.md) defines the Playground as the approachable computational laboratory, downstream of the formal theory. Three audiences: newcomers (learn one surprising result), educators (guided concepts with optional predictions), researchers/developers (inspect assumptions and reproduce exact results). No dating rankings, real-message input, psychological scores, or recommendation to increase contact.

| Precedent | Design implication | Scope |
| --- | --- | --- |
| [Nicky Case, The Evolution of Trust](https://ncase.me/trust/) and [explorable explanations](https://blog.ncase.me/explorable-explanations/) | Begin with a question and a contrasting pair of worlds; allow exploratory control. | Design inspiration, not evidence of FRT effectiveness. |
| [Podolefsky et al., 2010](https://doi.org/10.1103/PhysRevSTPER.6.020117) and [PhET guided inquiry](https://doi.org/10.1039/c3rp20157k) | Intuitive controls, immediate feedback and minimal initial guidance; keep optional explanation. | Studies in science education, transfer to FRT needs testing. |
| [Kim, Reinecke, Hullman, 2017](https://idl.uw.edu/papers/explaining-the-gap) | Optional predict/observe/explain pattern, especially before revealing a rival world. | Effects depend on task and prior knowledge. |
| [Hullman et al., 2018](https://idl.uw.edu/papers/imagining-replications) | Show uncertainty and alternatives rather than only point estimates; include exact accessible values. | Do not conflate structural bounds, probabilities and confidence intervals. |
| [NetLogo](https://docs.netlogo.org/whatis) and [ODD protocol](https://doi.org/10.18564/jasss.4259) | Future research workbench with explicit rules, scenario presets, parameter sweeps and reproducible export. | No arbitrary network model or export implemented in this slice. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Keyboard operation, visible focus, reflow, labels, adequate targets, non-color encodings and text alternatives. | Automated axe checks are not a WCAG conformance audit. |

## Information architecture

Overview → Know (mechanisms, communication, missing observations, anchor); Change (order, multidimensional preferences, individual transformation, mixtures, reciprocity); Choose (coordination, evidence/decisions). Each focused route is a hash link, supports back/forward and direct entry, and keeps current-session controls when navigating. A mobile select substitutes for desktop sidebar. The overview explains the purpose and provides optional learning paths. The full scrollable lab is retained as ?view=all for reference and regression testing. With JS unavailable, the content remains visible but experiments do not compute.

Visual language: quiet research studio, off-white canvas, dark green ink, restrained blue/ochre world identity, generous spacing, strong question hierarchy. Color does not encode evidence alone. Controls stay near results; dense formulas and proof links are expandable. One focused lab at a time instead of a long stack of ten unrelated panels. The new AH04 page shows error, total variation and exact values across horizons, with a clear synthetic disclaimer and reset.

## Target architecture after this slice

- Learn: guided question paths with optional predictions, step/replay, counterexamples and one transfer question; avoid gamifying human relationships or scoring individuals.
- Explore: synthetic multi-agent sandbox with explicit perspective, action/refusal/withdrawal and timeline; keep hidden state inaccessible until researcher view. Reuse Vite branch interaction concepts, not conflicting code blindly.
- Research: typed finite model builder, shared scenario schema, provenance and evidence comparison, reproducible run/export, seed and explicit units; exact rational algorithm and certificate verification stay separate from the UI. Model mismatch and abstention visible. No unvalidated arbitrary-person inference.
- Theory: glossary, linked theorem IDs, assumptions, scope, proof provenance and reproduction commands. Distinguish verified Lean, tested reference and conceptual example.
- Maintain a static local-first runtime unless new capability warrants a backend. No analytics, accounts or private data. Do not claim the UI code is Lean verified.

## Evaluation gates

Regression: old ten experiments and fixtures still work; navigation routes, back/forward, mobile reflow, keyboard, reset, direct links and anchor exact values tested. Target no horizontal page overflow at 320–1440px; test 375 and 1280 now, add further breakpoints and browsers. Automated accessibility check of overview, focused anchor and all-view; manually audit screen reader and keyboard flow later.

Conduct voluntary, independently reviewed usability sessions with synthetic tasks, not real relationship disclosures: (1) find an experiment explaining ambiguous replies; (2) distinguish duplicated evidence from independent evidence; (3) explain why an anchor may not identify a mechanism; (4) reproduce a result from its assumptions. Compare current all-view and focused redesign, counterbalance order, log completion, time to first meaningful action, errors, comprehension transfer, and qualitative feedback. Predefine success criteria and collect no unnecessary identifiers. No user study completed.

## Implementation decisions and open scope

Preserve current main as stable baseline and the separate Vite branch as a reference. The first slice is a substantive navigation and visual redesign plus AH04 demonstration. No backend, deployment, migration of the full Vite sandbox or full rewrite of each experiment's internal interaction yet. Verify exact branch head before considering merge.
