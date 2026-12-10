# FTSJM SJ7 finite certificate — implementation checkpoint (unaccepted)

Authorized from frozen SJ6 commit 9f3652e9a5e3642b8aae7504b91055e5d82ce603 and owner acceptance #7578980481. This branch is stacked on the frozen SJ6 branch; never merge into that base. Lean toolchain stays v4.36.0. The FRT default library, existing source, tests, CI workflows, B1–B3, R/F/S/E/V and SR obligations are untouched. New FTSJM library is opt-in and independent of FRT runtime. No adapter, renderer, generation, cloning or deployment.

## Bounded semantics and adopted roots

Score coordinates are nonnegative rational numbers represented as natural numerators over a positive common denominator declared by each profile. This is an exact fixed-grid subset of SJ3, not arbitrary rational search or universal timing feasibility. P6 uses denominator 4, horizon 17 ticks = 17/4 quarters; milliseconds are exact integer data. A profile supplies a finite role-plan universe; the checker validates a supplied arrangement against the explicit declared role domains, unique occurrence IDs, segment origin/tie and marker references, exact cycle/slot/pulse constraints, resource capacities per cell, joint variant relation, unchanged scoped vocal projection, exact clock and arrival window. It does not authenticate source truth, medical suitability or culture. Evidence states unknown/conflict/refuted are unresolved by the certification interface, not successful or proved infeasible. The supported evidence in this fixture is explicitly synthetic. Ordinary resource occupancy equals sounding spans only for this slice; positive-interval union and general performer occupancy remain extensions. Point batches are separate. Natural-number objective is an exact integer subdomain of rational objectives; earliest enumeration member breaks ties. Enumeration of the four P6 choices is explicit and complete for that fixture, not arbitrary domain search.

| SJ6 obligation | Proposed Lean declaration / bounded interpretation |
|---|---|
| KAR01 | FTSJM.SJ7.kar01, membership/reference checker equivalence |
| KAR02 | kar02, nonnegative rational grid phase decomposition and uniqueness; explicit marker owner check |
| KAR05 | kar05, positive adjacent split preserves attack trace/count, source-carrier pair and total duration; reference checker accepts a contiguous multi-segment tie chain, projection change remains separately rejected |
| KAR06 | kar06, disjoint duplicate-free slot list equality and combined count |
| KAR07 | rational_cell, rational_load_eq, resource_iff, kar07, direct rational cross-multiplication load equals cell load, with separately checked atomic batches |
| KAR11 | kar11, conjunction restricts feasible domain |
| KAR12 | kar12, finite nonempty exact natural cost minimum attained |
| KAR14 | kar14, two distinct valid P6 realizations in same context/reference |
| KAR22 | kar22, nonvocal extension and clock extension beyond the scoped horizon preserve original scoped projection; P6 concrete projection checks |
| KAR23 | kar23, executable checker iff declarative specification; feasible_iff |
| KAR24 | kar24, exact four-variant P6 selection and concrete event/projection counts, p6_valid00/11, p6_reject01/10 |

These are **proposed implemented declarations pending actual compiler and audit results**. The adopted slice is narrower than some general SJ6 candidates (notably arbitrary rational times, occupancy unions, arbitrary finite role search, general objective orders and source-to-target contextual interpretation). Broader statements are not marked proved. No native_decide or custom axiom intended. Finite Boolean computations for ground witnesses must elaborate in kernel; code and audit require exact-head verification. Source snapshots of SJ4 and SJ5 are encoded as explicit fixture provenance, not new source evidence. The original provisional syllable labels, carrier/tie mapping, phone windows, contour, dynamics, occupancy proxy, clock and abstract resource trace are preserved as data, not verified human performance.

P6 oracle independently uses Fraction quarter units, original four role variants, rational midpoint occupancy, P5 contour and phone tables, and compares emitted rows. Mutation controls cover variant mismatch, grid, horizon, missing/duplicate plans, marker owner, capacity/atomic batches, invalid demand IDs/duplicates, unknown/conflicting evidence, scoped payload changes, clock, lag and slots. This is material finite testing, not a claim all possible mutations or full physiology verified. The second context is explicitly restricted to (a1,b1). Four extra reference controls admit the corrupted plan into the finite domain first (dangling tie origin, duplicate ID, zero span, broken tie), so rejection cannot be attributed to plan membership alone. A positive split control keeps attack identity but rejects a changed raw scoped projection. The independent oracle does not prove all theorems. A separate assistant review and actual axiom closure are still required.

## Inherited Worlds regression — not waived

At accepted SJ6, push 48495737687 job 148977438232 passed Chromium 79/79 and Firefox 79/79; PR 48495845121 job 148977802211 failed Chromium 78/79, Firefox 79/79. Both actual logs were re-read. Failure in worlds/tests/browser/town-product-navigation.spec.mjs:71:82: at a compact width, after conditional details-summary click, Advance to date remained visible for 5000ms. Source lines 67–72 check disclosure.open then click if open before expecting hidden. This supports investigation of disclosure/UI state transitions, not a demonstrated race or root cause. No test or product modifications or rerun. Preserve the failed run and require supported disposition plus applicable inherited regression verification before scientific acceptance. New passing CI alone does not explain the historical discrepancy. No waiver.

## Required next verification

New branch-scoped workflow runs opt-in library build, strict axiom collection for all FTSJM declarations and explicit 11 roots, kernel fixture proofs, executable fixtures and independent Python row comparison. Existing automatic inherited CI remains unchanged and must be inspected at the same final head. No acceptance until actual terminal evidence, demonstrated defects repaired, material adversarial review and the inherited failure appropriately resolved/disposed. No SJ8 or other branch changes.
