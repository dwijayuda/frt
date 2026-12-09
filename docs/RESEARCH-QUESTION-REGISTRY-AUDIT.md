# FRT research question registry — semantic audit and documentation acceptance gate

**Status: draft, not accepted.** 10 December 2026. Scope limited to PR #41 and its documentation branch. No research-stage advancement, merge, deploy, code/test/CI changes, or human data collection authorized.

## References and completed work

- Accepted SR4 reference: [acfabe12870058e8914c284a50d1da6953d6300e](https://github.com/dwijayuda/frt/commit/acfabe12870058e8914c284a50d1da6953d6300e), PR #36. The registry deliberately refers to a frozen baseline.
- Historical unaccepted SR5 source snapshot: [77248345cbd1742fc215997c6cddb3897cd2a4f8](https://github.com/dwijayuda/frt/commit/77248345cbd1742fc215997c6cddb3897cd2a4f8); not current SR5 status and not in the SR4 verified import graph.
- Analytical reassessment snapshot: [b99b77c4af75a55e0bf6162ca62804aea1d89274](https://github.com/dwijayuda/frt/tree/b99b77c4af75a55e0bf6162ca62804aea1d89274).
- Starting branch head for this pass: [e0bb52170e03cbdfb67c2921c793d7ba2cb2132d](https://github.com/dwijayuda/frt/commit/e0bb52170e03cbdfb67c2921c793d7ba2cb2132d). The earlier grouped source audit is preserved [at that revision](https://github.com/dwijayuda/frt/blob/e0bb52170e03cbdfb67c2921c793d7ba2cb2132d/docs/RESEARCH-QUESTION-REGISTRY-AUDIT.md).
- Reuse existing [qualified-name and foundational axiom crosswalk](registry-audit/QUALIFIED-AXIOMS.md); no repeated name-resolution pass. Previous pass matched all 340 original named references and resolved 302 accepted source locations against actual Lean audit logs; 11 historical SR5 names are lexical candidate names only.
- [Full declaration extracts](registry-audit/EXTRACTION-INDEX.md): retrieved all 74 pinned modules, preserved 313 declaration commands with complete source statements and proofs (including nested assignments), context anchors and source blobs. Automated block count, opening line, assignment-presence and source-range length checks passed. Extraction is a source-text operation, not a Lean command parser or fresh proof.
- Individual semantic and modeling-premise review: [K–P: 36 rows](registry-audit/SEMANTIC-K-P.md), [D–L: 46 rows](registry-audit/SEMANTIC-D-L.md), [V–X: 41 rows](registry-audit/SEMANTIC-V-X.md). All 123 stable IDs are present exactly once across the three reviews and in the updated main/extension registry (107 + 16). The revised claims, premises, witnesses/limits and obligations are applied to each row. Original evidence IDs and research IDs are retained; open and analytical targets do not become verified theorems.
- Interpretive review uses actual source statements and relevant definitions (including Information/Knows/Reachable/Refines, Controlled and CausalPolicy, Preference/StrictBest and Commitment/RobustEndorsement, Authorization/Permits/RelationalKernel and ControlViable, directed priority Chain/Retained and interpretation product, Concern.Response.compatible/feasible, resource and market count predicates, PersistenceExit, PopularityDynamics, local selection, reached-profile replacement and portable capability). Reviewed the pinned reassessment II–IV analyses and finite-grid/ dyadic inference coverage notes. The row-level audit identifies mathematical premises, inherited model restrictions and unresolved empirical/ethical bridge assumptions, not just names. It is an assistant-performed review independent of the previous question wording, not an external independent reviewer.

## Key corrections applied

- K05 persistence is sufficient, not a necessary-and-sufficient condition; K12 restricts fixed-contact memory updates, not information from encounter selection.
- P01 independent fields are report flags and commitment intention, not demonstrated independence of enacted human commitment. P15 gives a selection example, not universal selection bias. P21 gives repeated-sampling grid coverage, not point recovery. P13 strict heterogeneity characterization is at lag zero; P18 aggregate latent count contrast is not paired turnover.
- D05 raw cell synthesis can be vacuous on empty cells; checked interface handles inconsistency. D08 includes no-control alternative and enumerated post-action controls only. A01 current matching scope is required, not a claim of fresh grant for every action or real consent.
- S08 correlated versus product example, not necessarily anticorrelation. S09 adaptive feedback is the fixed next-favorite recursion, not an arbitrary policy theorem. S12 overlap is min of two integer directional totals, not measured mutual attraction. S16 actual theorem requires the ordered reduced seed list equal to mapped full list, not only equal support or arbitrary law equivalence. S17 effect-count bounds and distance envelope are separate conditional results, not a general causal theorem for endogenous exposure.
- G01 replacement closure is a condition on reached profiles; only an explicit attainable-history embedding converts the result to history. L04 strict transitive extension is not total order; retained options reject one-way incoming reachability, reducing to no incoming edge only in acyclic menu. L05 cross-account knowledge depends on the Cartesian product of factual worlds and interpretations.
- G04–G06 retain historical unaccepted SR5 status. VR2 target is offer effect among potential accepters, not forced contact; VR3 zero lower overlap need not have a smallest positive feasible value. VR5 triangle is network-level allocation under a collision-no-allocation rule and shared local information, not a same-person receipt estimand. VR6 distinguishes pairwise coupling and oriented-receipt clique; VR7 defect mass is not measured behavior; VR8 requires full separator marginals and global constraints covered by bags.

## Evidence and limits

No new empirical validation or novelty claim. Existing E0–E20 categories cite prior literature and formal/synthetic comparators; their original external summaries were not independently re-read full text. Data law, sampling, model-domain completeness, trusted identity, true voluntariness, valid causal estimands, calibrated measurement, actual local information and semantic applicability are separate assumptions and must be established for a concrete study. Formal conditional results do not validate those assumptions.

**Transitive modeling-assumption limitation:** individual source-level review has been completed for 123 rows, with named definitions and scope restrictions noted. The extraction index preserves complete declaration commands and local context anchors; the Lean log crosswalk establishes transitive foundational axiom sets. It does not enumerate an elaborated dependency graph or independently unfold every imported definition/typeclass instance for each referenced theorem. A complete mechanized transitive-definition/premise closure and independently repeated Lean elaboration remain an outstanding verification gate. No assertion that every possible overclaim, dependency or external evidence claim was eliminated. Exact source text and review pages support further checks.

## CI and gate

- At initial registry head `a0e3fa1`, [push](https://github.com/dwijayuda/frt/actions/runs/48365413463) and [PR](https://github.com/dwijayuda/frt/actions/runs/48365473261) workflows passed all six jobs (previous pass inspected Lean logs).
- At this pass's starting head `e0bb5217`, [push](https://github.com/dwijayuda/frt/actions/runs/48379933209) succeeded (Lean, browser, Worlds); [PR](https://github.com/dwijayuda/frt/actions/runs/48379948311) failed Worlds, while Lean and browser passed. Inspected actual [failed Worlds job log](https://github.com/dwijayuda/frt/actions/runs/48379948311/job/148574903944): Chromium `expect(locator).toBeHidden()` failed after 5000ms for the calendar `Advance to date` control in the town navigation replay test; exit 1. Do not classify as proven flaky or fix code in this docs-only PR.
- New exact-head CI must be inspected via PR #41 discussion/checks; report status in a PR comment after checking the final commit to avoid a self-referential verification commit triggering another workflow. A successful previous commit does not certify the new head.

| Gate | State |
|---|---|
| All 123 IDs, reviewed claims and premises, pinned source/evidence links | Completed source-level row review |
| Fully qualified accepted names / transitive foundational axioms | Reused verified crosswalk; candidate lexical only |
| Full source declaration extract, 74 modules/313 locations | Completed source-text extraction; structural checks passed |
| Independent machine elaboration and exhaustive transitive modeling premise closure | Not completed |
| No external validation/novelty overclaim | Explicitly limited; no full-text external evidence audit |
| Exact final-head CI and documentation-only diff | Inspect actual checks and diff; record in PR discussion |
| Acceptance / merge | Not authorized; keep draft |

Maintain stable IDs and explicit assumptions; preserve accepted and active branches. Do not use this document to start another research stage.
