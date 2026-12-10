# Mathematical and computational design (proposed)
## D1: Domain and time
Finite nonempty trace S[0..N-1], with typed entity IDs, attributes, relation signatures, event transitions, visibility/occlusion and explicit coordinate frames. Distinguish story time from presentation time and source timestamps; rational time base, integer frame indices, half-open shot intervals. Admit deliberate cuts, off-screen entities, flashbacks and declared transformations; reject duplicate IDs, contradictory hard constraints, unsupported units, zero/negative duration and undeclared boundary transitions. VFR uses explicit presentation timestamps, not nominal FPS.
## D2: Relational and temporal semantics
State truth is not a pixel classifier output. Define well-formedness, allowed transition, invariant over a finite trace, finite temporal fragment with explicit final-state next semantics, and shot-boundary compatibility relation. Prove composition for compatible endpoints and cross-boundary obligations, not arbitrary temporal formulas. Demonstrate a satisfying example and swapped identities, missing events, empty-trace vacuity, occlusion and time reversal counterexamples. Preserve identity labels only within model assumptions, not biometric identification.
## D3: Geometry and camera
Specify world-to-camera convention, frame handedness, calibrated projection, positive depth, pose in SE(3) where appropriate, rational finite reference trajectories and tolerances. Prove only finite sampled properties initially; continuous interpolation needs its own regularity assumptions. Camera motion and object motion may be observationally nonidentifiable from pixels. Separate physically plausible simulations from appearance.
## D4: Observation and monitoring
For each frame/event predicate represent true/false/unknown or a conservative set of possible values. Accept iff all completions satisfy hard requirements; reject iff none do, otherwise abstain (or use a sound incomplete monitor). Nonempty completion set required. Confidence scores alone are not logical truth; calibration claims need held-out distribution, loss and shift assumptions. Distinguish actual observations from synthetic oracle labels. Record evidence source, confidence, visibility and missing data. Soundness only conditional on actual trace membership in completion set. Never silently treat unknown as true.
## D5: Provider-neutral compiler
Typed canonical scene package, versioned capability profile, translation result exact/approximated/unsupported with per-field loss and units, validated reference media hashes. Hard unsupported fields block submission; soft losses require explicit bounded policy. Prompt compilation is not semantic preservation of generated output. Test malformed fields, unsupported controls, silent defaults and lossy round trips. Model/provider IDs and pricing are runtime snapshot inputs, not axioms. No network in default CI.
## D6: Budgeted decision theory
Use integer currency minor units and atomic reservations; attempts reserve worst-case price plus fees before call, reconcile actual billed cost idempotently; unknown billing remains reserved, reject uncapped costs. Finite attempt budget and timeout ensure bounded local decision loop, not provider cancellation guarantee. For fixed independent Bernoulli p>0 and fixed c, E[C]=c/p for unlimited retries; for cap n, P(success)=1-(1-p)^n and E[C]=c*(1-(1-p)^n)/p, with p=0 handled separately. Do not apply iid formulas to adaptive retries without assumptions. Dynamic programming over finite belief/cost state; compare equal-budget policies; account for abstentions, paid failures, evaluation and editing.
## D7: Audiovisual interchange
Represent event IDs, rational onset and duration, score-vs-performance time, tempo map and uncertainty. Match explicit visual/music anchors, not nearest arbitrary event. Quantization error at nearest CFR frame <= half frame only within representable interval and declared tie rule; VFR and trimming require separate bounds. FTSJM adapter must target accepted exact versions with explicit semantic correspondence and loss records. Musical emotion/cultural mappings are user-configurable artistic choices, not universal laws. OTIO projection must declare unsupported metadata and external media.
## D8: Evidence and integrity
Canonical serialization, digest of plan/control/evaluator/version/fixture, immutable attempt receipts and outcome logs, explicit missing evidence, exact source tree and test commands. Seeds are not guarantees for closed APIs. No personal records, unlicensed footage, secrets or unauthorized likeness. No provider request without separate consent and hard spend limit.
## Target theorem candidates
T01 finite monitor soundness/completeness for exact trace (D1/D2).
T02 compatible segment composition with boundary obligations (D2).
T03 preservation of declared identity under admissible transition (D2).
T04 conservative observation acceptance soundness conditional on coverage (D4).
T05 finite geometry and timing bounds under explicit assumptions (D3/D7).
T06 compiler representable-subset round-trip or loss completeness (D5).
T07 budget invariant and bounded loop termination (D6).
T08 capped iid retry expressions and finite-policy optimality under declared state/action completeness (D6).
T09 certificate correspondence between Lean and independently implemented executable checker (D8).
T10 conditional FRT/FTSJM bridge, only after actual declarations and semantics audited.
All pending. No claims of proven video realism, universal neural verification, empirical savings or artistic equivalence.
