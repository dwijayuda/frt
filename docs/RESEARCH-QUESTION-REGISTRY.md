# FRT research question registry

## RC1 individual reassessment

The [current 123-question review](rc1/QUESTION-REVIEW.md) and [machine-readable crosswalk](rc1/question-review.json) reconcile this registry and its extension (107 + 16 IDs) against accepted SR5–SR7. Counts: 45 scoped formal, 24 counterexample, 12 protocol, 10 analytical and 32 open. Three historic candidate questions have separately accepted narrow replacement propositions; no excluded historical root is retroactively promoted. Original text and PR #41 overlay errata remain preserved. This is a proposed consolidation record, not owner acceptance of PR #41 or RC1.


Version 0.3-draft · 10 December 2026 · editorial research index (not a new formal release)

Accepted reference: [acfabe12870058e8914c284a50d1da6953d6300e](https://github.com/dwijayuda/frt/commit/acfabe12870058e8914c284a50d1da6953d6300e). Historical unaccepted SR5 source snapshot: [77248345cbd1742fc215997c6cddb3897cd2a4f8](https://github.com/dwijayuda/frt/commit/77248345cbd1742fc215997c6cddb3897cd2a4f8); not accepted. [Reassessment branch](https://github.com/dwijayuda/frt/tree/b99b77c4af75a55e0bf6162ca62804aea1d89274).

## Reading rules

All 123 question IDs are retained. Every entry has received an individual source-level semantic and modeling-premise review, with corrected claims, scope, witnesses and obligations. See [audit and acceptance gate](RESEARCH-QUESTION-REGISTRY-AUDIT.md), [full declaration extracts](registry-audit/EXTRACTION-INDEX.md), [qualified names and foundational axioms](registry-audit/QUALIFIED-AXIOMS.md) and individual review pages [K–P](registry-audit/SEMANTIC-K-P.md), [D–L](registry-audit/SEMANTIC-D-L.md), [V–X](registry-audit/SEMANTIC-V-X.md).

Formal = conditional theorem; Counterexample = verified possibility/nonimplication; Protocol = guarantee of a designed system; Analytical = argument or finite checks, not a Lean theorem for the stated target; Candidate = unaccepted SR5; Open = target not established. Evidence IDs are external comparators or construct evidence, not direct empirical validation of FRT. The declaration labels retain source-local identifiers; qualified-name links resolve them using the existing Lean-log crosswalk (SR5 candidate namespaces are lexical only). Related declarations in open/analytical entries are not proofs of those targets. The source-local identifiers in the imported index have now been cross-matched against pinned source. Source-located links below distinguish modules and candidate commits. The audit includes complete source command extracts and question-level review, but is not an independent Lean elaboration, exhaustive mechanized dependency closure, external peer review or human validation.

**Scope:** 107 original question families plus 16 extension entries (123 total), 21 evidence categories. Representative mapping, not an exhaustive inventory of all declarations or every possible human relationship question. No local fresh Lean build, independent full-text literature audit, external peer review or human data collection. Exact-head workflow results are recorded separately in the acceptance gate. VR source links are pinned to the separate research snapshot b99b77c4af75a55e0bf6162ca62804aea1d89274. Evidence links inherited from the initial registry may still refer to main or external sources. IDs are new editorial identifiers; they do not supersede FRT theorem IDs.

## Status summary — original 107 entries

| Status | Questions |
|---|---:|
| Formal | 41 |
| Counterexample | 24 |
| Protocol | 12 |
| Analytical | 10 |
| Candidate | 3 |
| Open | 17 |

## Questions

For 16 additional question families (including trust, loneliness, power, nonromantic relationships, digital contexts and a missing formal invariance result), see [extension X01–X16](RESEARCH-QUESTION-REGISTRY-EXTENSION.md). The total candidate index is 123 question families, including 15 newly open questions and one formal result; the status table above describes the original 107 rows only.

### Knowledge

#### K01 — Can mutual attraction exist without either person knowing?

**Status:** Counterexample · **Research IDs:** T03

- **Result:** Yes, in the concrete Boolean-history example both are attracted and neither knows the mutual fact.
- **Lean module(s):** Examples/Epistemic
- **Declaration(s):** mutual_attraction_without_knowledge; attraction_not_identifiable
- **Assumptions:** Fixed admissible histories, exact per-agent records, stipulated mutualAttraction predicate and actual history 0.
- **Counterexample / witness:** attraction_not_identifiable concerns one named observer/time; not a theorem of universal unknowability.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Operationalize attraction, records and admissible alternatives. Original roadmap context: Operationalize attraction and observer records; distinguish uncertainty from false belief.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Examples.mutual_attraction_without_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L29) · [`FRT.Examples.attraction_not_identifiable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L68)
- **Sources:** [Epistemic.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K02 — Does mutual knowledge entail common knowledge?

**Status:** Counterexample · **Research IDs:** T03; F02

- **Result:** Common knowledge entails mutual knowledge at admissible history; converse fails even at second nested level.
- **Lean module(s):** Epistemic/Knowledge; Examples/Modal; Examples/Epistemic
- **Declaration(s):** common_implies_mutual; mutual_knowledge_can_fail_at_second_level; mutual_without_common
- **Assumptions:** Reachable starts admissible, follows group-member equal-record steps to admissible histories; Mutual quantifies members.
- **Counterexample / witness:** Finite mutual_without_common and second-level witnesses; not human cognitive limits.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Compare bounded higher-order beliefs. Original roadmap context: Bounded cognition and imperfect higher-order beliefs.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Implication and countermodel; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Information.common_implies_mutual`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L58) · [`FRT.Examples.mutual_knowledge_can_fail_at_second_level`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean#L19) · [`FRT.Examples.mutual_without_common`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L53)
- **Sources:** [Knowledge.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean) · [Modal.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K03 — When can hidden properties be recovered perfectly from records?

**Status:** Formal · **Research IDs:** T02

- **Result:** A decoder on the observation image exists iff target is constant on each fiber; total extension additionally needs fallback.
- **Lean module(s):** Theorems/Identifiability
- **Declaration(s):** identifiable_iff_fiberConstant; totalDecoder_of_fiberConstant; no_image_decoder
- **Assumptions:** Fixed observe and target functions on H, exact record equality, correctness for every h; image existence uses classical choice.
- **Counterexample / witness:** Equal records with different targets forbid image decoder; structural identification is not finite-sample learning.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Specify domain and target, distinguish estimation and approximation. Original roadmap context: Empirically delimit admissible worlds and observable features.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact theorem; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.identifiable_iff_fiberConstant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L14) · [`FRT.totalDecoder_of_fiberConstant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L25) · [`FRT.no_image_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L36)
- **Sources:** [Identifiability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K04 — When is knowledge truthful and closed under implication?

**Status:** Formal · **Research IDs:** T01

- **Result:** Equality-record semantics gives factivity at admissible histories, closure under known implication and both introspection properties.
- **Lean module(s):** Epistemic/Knowledge
- **Declaration(s):** sameRecord_equivalence; knows_factive; knows_distribution; knows_positive; knows_negative
- **Assumptions:** Knows universally quantifies admissible equal-record histories; actual admissibility specifically required for factivity; equality not similarity.
- **Counterexample / witness:** Inadmissible empty cells can be vacuous; ideal introspection not psychology.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Check consistency and compare imperfect belief. Original roadmap context: Model fallible beliefs and nonideal cognition separately.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact theorem; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Information.sameRecord_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L19) · [`FRT.Information.knows_factive`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L27) · [`FRT.Information.knows_distribution`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L34) · [`FRT.Information.knows_positive`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L38) · [`FRT.Information.knows_negative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L42)
- **Sources:** [Knowledge.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K05 — Can knowledge be lost over time?

**Status:** Formal · **Research IDs:** T04

- **Result:** Knowledge of a fixed predicate persists if later record equality refines earlier equality on the fixed domain; loss is possible when these premises change.
- **Lean module(s):** Epistemic/Change; Examples/Evidence
- **Declaration(s):** knowledge_persists; forgetting_loses_knowledge; changing_fact_loses_knowledge; expanding_admissibility_loses_knowledge
- **Assumptions:** Same Information, actual admissibility, earlier knowledge, Refines on admissible pairs, unchanged predicate.
- **Counterexample / witness:** Forgetting, changing fact and domain expansion witnesses; premises are sufficient, not necessary for every instance.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Model domain and memory changes explicitly. Original roadmap context: Model actual memory and evolving targets.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Sufficiency and witnesses; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Information.knowledge_persists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L11) · [`FRT.Examples.forgetting_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L39) · [`FRT.Examples.changing_fact_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L46) · [`FRT.Examples.expanding_admissibility_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L56)
- **Sources:** [Change.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean) · [Evidence.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K06 — Does a disclosure guarantee knowledge?

**Status:** Formal · **Research IDs:** T05

- **Result:** Retaining a record and appending a signal preserves knowledge; hearing s yields knowledge of p if every admissible history producing s satisfies p.
- **Lean module(s):** Epistemic/Change; Examples/Evidence
- **Declaration(s):** appendSignal_preserves_knowledge; knowledge_from_truthful_delivery; assertion_without_truth; selective_disclosure
- **Assumptions:** appendSignal preserves record/domain; heard exact some s; truthfulness across all admissible histories with s; actual admissibility for factivity.
- **Counterexample / witness:** Selective delivery and false assertion examples; sincere assertion alone is insufficient.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Justify truthfulness, signal meaning and retention. Original roadmap context: Calibrated credibility, selective reporting, memory.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Conditional theorem and witnesses; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Information.appendSignal_preserves_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L22) · [`FRT.Information.knowledge_from_truthful_delivery`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L27) · [`FRT.Examples.selective_disclosure`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L20) · [`FRT.Examples.assertion_without_truth`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L31)
- **Sources:** [Change.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean) · [Evidence.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K07 — Can a finite model check epistemic claims exactly?

**Status:** Formal · **Research IDs:** F01; F02

- **Result:** Boolean evaluation agrees with supported formula and knowledge semantics.
- **Lean module(s):** Finite/Knowledge; Finite/Formula
- **Declaration(s):** checkKnowledge_iff; Formula.evaluate_iff
- **Assumptions:** Complete world enumeration and agent enumeration where needed; decidable admissibility, equality and predicate/valuation; supported grammar.
- **Counterexample / witness:** Correctness relative to model, not truth of human interpretation.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Verify actual domain coverage and any extended syntax. Original roadmap context: Scalable checking and common-knowledge fragment integration.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact finite checker; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Formula.evaluate_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L51) · [`FRT.Information.checkKnowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L21)
- **Sources:** [Knowledge.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean) · [Formula.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K08 — Can empty or inconsistent evidence justify a decision?

**Status:** Protocol · **Research IDs:** CO03; CI07

- **Result:** Empty replay-consistent cell is inconsistent; supported verdict requires nonempty unanimous candidate list.
- **Lean module(s):** Research/CheckedInterface; Research/CompatibleClaims
- **Declaration(s):** empty_cell_inconsistent; inconsistent_history_no_proposal; supported_iff_nonempty_unanimous; opposed_candidates_force_ambiguity
- **Assumptions:** Finite supplied list, fixed Boolean claim, declared replay/control rules and nonempty support.
- **Counterexample / witness:** Opposite surviving candidates force ambiguity; empty set is not affirmative evidence.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Check candidate coverage and distinguish contradiction from missingness. Original roadmap context: Test real record inconsistency and missing data.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol and exact verdict; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.RelationalKernel.empty_cell_inconsistent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L67) · [`FRT.Continuation.RelationalKernel.inconsistent_history_no_proposal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L82) · [`FRT.Continuation.supported_iff_nonempty_unanimous`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L27) · [`FRT.Continuation.opposed_candidates_force_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L45)
- **Sources:** [CheckedInterface.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean) · [CompatibleClaims.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K09 — Does identical public behavior establish identical attraction?

**Status:** Counterexample · **Research IDs:** CI01

- **Result:** Opposed attraction can yield identical finite evidence for every common deterministic policy in the declared model.
- **Lean module(s):** Research/Communication
- **Declaration(s):** adaptive_trace_eq; opposed_attraction_same_adaptive_evidence; evolving_rivals_same_evidence
- **Assumptions:** Initial observableFactors equal and preserved by both updates for all turns; same history and Evidence-to-optional-Turn policy.
- **Counterexample / witness:** Attracted/friendly and evolving rivals; not proof all attraction is unidentifiable.
- **Evidence:** E2 (see evidence index).
- **Next obligation:** Find independently justified anchors and private-uptake models. Original roadmap context: Measure candidate mechanisms using consented distinguishing designs.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Communication.adaptive_trace_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L80) · [`FRT.Continuation.Communication.opposed_attraction_same_adaptive_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L101) · [`FRT.Continuation.Communication.evolving_rivals_same_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L129)
- **Sources:** [Communication.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K10 — Do repeated copies of a message add independent evidence?

**Status:** Formal · **Research IDs:** CI02; CI05

- **Result:** Exact duplicated observations preserve record partition; same-source same-bit duplicate leaves specified provenance posterior unchanged.
- **Lean module(s):** Research/Communication; Research/CommunicationProvenance
- **Declaration(s):** mirrored_observations_same_partition; posterior_add_copy; conflicting_copies_are_flagged; same_bits_different_update
- **Assumptions:** Trusted lineage, existing copy, roster reconciliation, fixed likelihood weights and prior.
- **Counterexample / witness:** Mirrored vs separate example 3:1 vs 9:1; conflicting copies flagged, not extra independent evidence.
- **Evidence:** E1 (see evidence index).
- **Next obligation:** Audit source identity and joint likelihood. Original roadmap context: Validate source lineage, correlated measurement and rumor models.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Conditional algebra; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Communication.mirrored_observations_same_partition`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L151) · [`FRT.Continuation.Communication.Provenance.posterior_add_copy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L61) · [`FRT.Continuation.Communication.Provenance.conflicting_copies_are_flagged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L69) · [`FRT.Continuation.Communication.Provenance.same_bits_different_update`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L76)
- **Sources:** [Communication.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean) · [CommunicationProvenance.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K11 — Can a conversation link reveal hidden or future messages?

**Status:** Protocol · **Research IDs:** CI04

- **Result:** An observed annotated edge is listed, parent index less than child, both endpoints visible; cursor requires both earlier than cursor.
- **Lean module(s):** Research/ConversationGraph
- **Declaration(s):** mem_observedLinks_iff; hidden_parent_excludes; no_observed_cycle; replay_edge_before_cursor
- **Assumptions:** Explicit typed annotations, chronological Nat indices, visibility predicate and observedLinks/beforeCursor filters.
- **Counterexample / witness:** Hidden endpoint excludes link; strict order excludes cycles, not all contextual inference.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Verify runtime audience filter and metadata leakage separately. Original roadmap context: Correspondence and privacy audit for actual clients.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Communication.mem_observedLinks_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L24) · [`FRT.Continuation.Communication.hidden_parent_excludes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L37) · [`FRT.Continuation.Communication.no_observed_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L56) · [`FRT.Continuation.Communication.replay_edge_before_cursor`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L66)
- **Sources:** [ConversationGraph.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K12 — When does a modeled impression persist without contact?

**Status:** Formal · **Research IDs:** AW01–AW04

- **Result:** Under refresh, a target not contacted in the supplied trace keeps its memory entry; same contacted qualities and prior memory yield same deterministic decision.
- **Lean module(s):** Research/AutonomousTown
- **Declaration(s):** noContactPreservesMemory; localDecisionInvariant; replayPreservesUnseen; retainFor_exact; capBeforeFilterHidesVisible
- **Assumptions:** Fixed initial memory/contact trace, target never contacted, refresh only contacted entry; feed uses fixed audience filter and cap.
- **Counterexample / witness:** Cap-before-filter hides visible event. Contact selection or other signals can still inform agent; no general no-contact knowledge theorem.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Model endogenous encounter information and other memory inputs. Original roadmap context: Endogenous encounter information; general renderer correspondence.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Conditional invariance; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.AutonomousTown.noContactPreservesMemory`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L12) · [`FRT.AutonomousTown.localDecisionInvariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L21) · [`FRT.AutonomousTown.replayPreservesUnseen`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L41) · [`FRT.AutonomousTown.retainFor_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L64) · [`FRT.AutonomousTown.capBeforeFilterHidesVisible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L76)
- **Sources:** [AutonomousTown.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K13 — Does matching all forced traces imply matching adaptive public-policy laws?

**Status:** Formal · **Research IDs:** V02-T01–T04

- **Result:** Equal all-path forced weights imply equal joint weights for a common public prefix policy; converse needs positive coverage of every path.
- **Lean module(s):** Stochastic/Controlled; Examples/Adaptive
- **Declaration(s):** adaptive_equivalence; fixed_equivalence_of_cover; schedule_factor; adaptive_event_equivalence; conditional_distinction_can_disappear_after_mixing
- **Assumptions:** Controlled complete duplicate-free indices, common positive initial/step totals; common Transcript-to-action weights, normalized for probability; positive path policy factor for converse.
- **Counterexample / witness:** One conditional seed difference disappears in mixed weight; single path/restricted class not all-path equality.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Check normalization and information access; forcing is not consent. Original roadmap context: Bridge actual voluntary decentralized policies and joint histories.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact conditional theorem; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Examples.conditional_distinction_can_disappear_after_mixing`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L95) · [`FRT.adaptive_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L178) · [`FRT.fixed_equivalence_of_cover`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L185) · [`FRT.schedule_factor`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L249) · [`FRT.adaptive_event_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L279)
- **Sources:** [Controlled.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean) · [Adaptive.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K14 — Can observational equivalence hold for every finite horizon?

**Status:** Formal · **Research IDs:** AH01

- **Result:** Paired backward closure, constant-one base and equal initial weighted outputs certify all-word forced equality.
- **Lean module(s):** Stochastic/AllHorizon
- **Declaration(s):** forced_eq_of_closed
- **Assumptions:** Two Controlled models with common record index and totals; closure for all a,o,f,g in relation, positive scales for probabilities.
- **Counterexample / witness:** Sufficient, not Lean completeness of rational span search or assertion all mechanisms equal.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Verify actual closure certificates and constructive algorithm separately. Original roadmap context: Verify general certificate correspondence; distinguish actual policies.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Sufficient certificate; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.forced_eq_of_closed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean#L9)
- **Sources:** [AllHorizon.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### K15 — Can all-horizon witnesses and optimal tests be computed exactly?

**Status:** Analytical · **Research IDs:** AH02–AH04

- **Result:** Exact rational span/certificate and finite-horizon public-policy discrimination algorithms documented and tested, not Lean implementation correspondence.
- **Lean module(s):** —
- **Declaration(s):** No Lean correspondence for Python span/TV algorithms
- **Assumptions:** Finite rational controlled matrices, declared alphabets, normalized laws, specified public-policy class and horizon.
- **Counterexample / witness:** Synthetic separating anchor and exact finite tests; optimality only within defined search class.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Prove checker and search correspondence and permitted policy restrictions. Original roadmap context: Lean-verify algorithm or certificate checker and runtime semantics.
- **Verification:** Pinned analytical/synthetic result; no Lean theorem establishing this target.
- **Applicability review:** Analytical; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Sources:** [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md) · [all_horizon.py](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/simulations/all_horizon.py)

### Preference

#### P01 — Are attraction, choice and commitment intention logically equivalent in the model?

**Status:** Counterexample · **Research IDs:** T06

- **Result:** RelationalReport admits all combinations of attraction flag, presence of choice and commitment-intention flag; separate Boolean interaction reverses strict relation.
- **Lean module(s):** Examples/Dynamics
- **Declaration(s):** attraction_choice_commitment_free; interaction_reverses_preference
- **Assumptions:** Independent report fields; stipulated weakByState and interact; intention not enacted commitment, consent or durability.
- **Counterexample / witness:** Eight report combinations are representational possibility, not empirical independence or frequency.
- **Evidence:** E3; E4 (see evidence index).
- **Next obligation:** Separate attraction, report, choice, intention, episode and consent constructs. Original roadmap context: Estimate relationships among constructs rather than assume independence.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Examples.interaction_reverses_preference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L18) · [`FRT.Examples.attraction_choice_commitment_free`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L31)
- **Sources:** [Dynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P02 — Does choosing differently reveal genuine preference reversal?

**Status:** Formal · **Research IDs:** RD01; RD07

- **Result:** Distinct strict-best x then y imply opposite strict comparisons if y available before and x after; ordinary choice change is insufficient.
- **Lean module(s):** Research/Preference; Research/Integration
- **Declaration(s):** choice_reversal_reveals_strict_reversal; tied_choices_do_not_reveal_change; menu_changes_do_not_reveal_change; fixed_ranking_matches_trace
- **Assumptions:** StrictBest over both menus, distinct same alternatives, mutual availability; Strict is weak one direction and not reverse; interpretation requires credible strict-maximization.
- **Counterexample / witness:** Ties and singleton/hidden menus fit fixed ranking.
- **Evidence:** E2 (see evidence index).
- **Next obligation:** Measure available alternatives, ties and decision rule. Original roadmap context: Validate menus, strictness and stable measurement.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact implication; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.fixed_ranking_matches_trace`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L58) · [`FRT.Continuation.choice_reversal_reveals_strict_reversal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L19) · [`FRT.Continuation.tied_choices_do_not_reveal_change`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L36) · [`FRT.Continuation.menu_changes_do_not_reveal_change`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L42)
- **Sources:** [Preference.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean) · [Integration.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P03 — Must preferences be complete or scalar?

**Status:** Counterexample · **Research IDs:** RD07; MA03

- **Result:** Preference need not be complete: concrete Pareto bundles incomparable; specified lex rule never compensates primary loss with secondary gain.
- **Lean module(s):** Research/Integration; Research/Multidimensional
- **Declaration(s):** distinct_incomparable; opposing_bundles_incomparable; lex_secondary_cannot_compensate
- **Assumptions:** Preference reflexive/transitive; equality preference, declared Pareto and two-coordinate lex rules.
- **Counterexample / witness:** Opposing bundles and (1,0) vs (0,n) under lex; no claim human preferences generally lexicographic.
- **Evidence:** E5 (see evidence index).
- **Next obligation:** Compare partial and nonadditive orders. Original roadmap context: Elicit heterogeneous priorities and incomplete orders.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodels; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.distinct_incomparable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L17) · [`FRT.Continuation.Attributes.opposing_bundles_incomparable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L61) · [`FRT.Continuation.Attributes.lex_secondary_cannot_compensate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L95)
- **Sources:** [Integration.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean) · [Multidimensional.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P04 — Can a commitment be endorsed now but rejected later?

**Status:** Formal · **Research IDs:** RD02

- **Result:** Fixed declared plan can lose endorsement; robust endorsement requires nonempty admissible model set unanimously accepting that plan.
- **Lean module(s):** Research/Preference
- **Declaration(s):** endorsement_can_reverse; robust_endorsement_refines; incompatible_evaluators_no_robust_endorsement
- **Assumptions:** Commitment.declared fixed, time-indexed acceptable; stronger nonempty domain contained in weaker for refinement.
- **Counterexample / witness:** Conflicting acceptance defeats robust endorsement of that plan, not every plan or actual commitment.
- **Evidence:** E3; E5 (see evidence index).
- **Next obligation:** Define evaluators and distinguish endorsement from permission/obligation. Original roadmap context: Model transformative choice and noncoercive commitments.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Conditional theorem and counterexample; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.endorsement_can_reverse`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L62) · [`FRT.Continuation.robust_endorsement_refines`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L75) · [`FRT.Continuation.incompatible_evaluators_no_robust_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L82)
- **Sources:** [Preference.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P05 — Does interaction discover compatibility or create it?

**Status:** Counterexample · **Research IDs:** T08; V02-T03

- **Result:** Specific discovery and transformation agree under reference and differ under override; adaptive reporting-shift rival matches transformation and a stipulated anchor separates another pair.
- **Lean module(s):** Examples/Dynamics; Examples/Adaptive
- **Declaration(s):** mechanisms_agree_under_reference; mechanisms_not_interventionally_equivalent; transformation_shift_adaptively_equivalent; direct_anchor_separates
- **Assumptions:** Restricted binary action/state updates, common public policy, declared noisy channel and anchor; forced labels not authorized interpersonal actions.
- **Counterexample / witness:** Concrete reference and override/anchor weights only, not general discovery vs transformation identification.
- **Evidence:** E2; E5 (see evidence index).
- **Next obligation:** Design ethically permitted anchors and compare selection rivals. Original roadmap context: Specify realistic rival mechanisms and independently anchored measurements.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodels; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Examples.transformation_shift_adaptively_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L53) · [`FRT.Examples.direct_anchor_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L119) · [`FRT.Examples.mechanisms_agree_under_reference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L63) · [`FRT.Examples.mechanisms_not_interventionally_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L72)
- **Sources:** [Dynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean) · [Adaptive.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P06 — Can order of encounters change outcomes?

**Status:** Formal · **Research IDs:** T07

- **Result:** Commuting deterministic action maps preserve final state under action-list permutation; specific noncommuting maps can change outcome.
- **Lean module(s):** Dynamics/Path; Examples/Dynamics
- **Declaration(s):** order_independent; same_actions_different_outcomes
- **Assumptions:** Total step A→X→X; pairwise commutation for all states/actions, List.Perm, common initial state.
- **Counterexample / witness:** Different order in Boolean example; commutation sufficient not necessary for one trajectory.
- **Evidence:** E5 (see evidence index).
- **Next obligation:** Audit actual event order and stochastic/conditional alternatives. Original roadmap context: Compare realistic order effects and selection.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Sufficiency and counterexample; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.order_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean#L10) · [`FRT.Examples.same_actions_different_outcomes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L12)
- **Sources:** [Path.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean) · [Dynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P07 — Can belief change explain apparent value change?

**Status:** Counterexample · **Research IDs:** CO02; PT02

- **Result:** Specified learning and transformation yield equal finite selected-act traces from ⟨d,true⟩; direct desired-state anchor separates particular sequence.
- **Lean module(s):** Research/Evaluators; Research/EvaluatorDynamics
- **Declaration(s):** every_choice_has_fixed_evaluator; every_choice_has_fixed_belief; mechanisms_choice_equivalent; anchor_distinguishes
- **Assumptions:** Binary evaluator/orientation, stated initial state and selectedAct/update; strict-choice examples have declared weights.
- **Counterexample / witness:** Fixed evaluator or fixed belief can explain choices, not a validated anchor for actual people.
- **Evidence:** E2; E5 (see evidence index).
- **Next obligation:** Establish independent known-consequence or belief anchor. Original roadmap context: Independent belief/valuation measurements and common task.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.mechanisms_choice_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L58) · [`FRT.Continuation.anchor_distinguishes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L82) · [`FRT.Continuation.every_choice_has_fixed_evaluator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L83) · [`FRT.Continuation.every_choice_has_fixed_belief`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L87)
- **Sources:** [Evaluators.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean) · [EvaluatorDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P08 — Can imperfect recall mimic preference transformation?

**Status:** Counterexample · **Research IDs:** MA04

- **Result:** Specified recall and formation produce equal signal-choice path masses; guaranteed-delivery witness separates when c>0.
- **Lean module(s):** Research/Recall
- **Declaration(s):** recall_choice_path_eq; guaranteed_delivery_separates
- **Assumptions:** Binary Mass, fixed c,r and shared initial/path; positive totals for probabilities; positive copy mass for separation.
- **Counterexample / witness:** Named guaranteed-delivery case, no general recall diagnosis.
- **Evidence:** E5 (see evidence index).
- **Next obligation:** Distinguish receipt, memory and evaluator measurement. Original roadmap context: Test competing memory models and guarantee comprehension.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Probabilistic.Recall.recall_choice_path_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L29) · [`FRT.Continuation.Probabilistic.Recall.guaranteed_delivery_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L39)
- **Sources:** [Recall.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P09 — Can multidimensional attributes distinguish belief and preference?

**Status:** Formal · **Research IDs:** MA01–MA02

- **Result:** Equal separable coefficients preserve Best sets; known-consequence weak tradeoff comparisons filter integer candidate weights exactly, contiguous and refining.
- **Lean module(s):** Research/Multidimensional
- **Declaration(s):** best_iff_of_coefficients; strict_reversal_with_anchor_split; mem_candidates_iff; candidates_no_gaps; candidates_refine
- **Assumptions:** Fixed axes/bundles, separable evaluation, same coefficients; normalized total, w≤total and every Compatible tradeoff; stable weak choices and known deliveries for interpretation.
- **Counterexample / witness:** Weight/gain rival split under stipulated known delivery; equal effective coefficients can hide components.
- **Evidence:** E2; E5 (see evidence index).
- **Next obligation:** Justify axes, units, delivered beliefs and within-block stability. Original roadmap context: Nonseparable attributes, measurement invariance, real elicitation.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact conditional results; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Attributes.best_iff_of_coefficients`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L28) · [`FRT.Continuation.Attributes.strict_reversal_with_anchor_split`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L109) · [`FRT.Continuation.Attributes.mem_candidates_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L146) · [`FRT.Continuation.Attributes.candidates_no_gaps`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L151) · [`FRT.Continuation.Attributes.candidates_refine`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L165)
- **Sources:** [Multidimensional.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P10 — When do repeated anchored comparisons require genuine change?

**Status:** Formal · **Research IDs:** MA05

- **Result:** Nonempty integer intervals give exact signed difference interval; candidate variant requires actual bounding endpoint membership; additive nonnegative drift widens set.
- **Lean module(s):** Research/Multidimensional
- **Declaration(s):** signed_change_iff; candidate_change_iff; bounded_drift_iff
- **Assumptions:** lo≤hi each, same target/scale, fixed total, endpoint membership and bounds every candidate; drift≥0.
- **Counterexample / witness:** Zero change feasible if zero in widened set; no empirical drift bound follows.
- **Evidence:** E5; E6 (see evidence index).
- **Next obligation:** Justify comparability, drift budget and calibration. Original roadmap context: Estimate justified drift budgets and participant-specific anchors.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact conditional bounds; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Attributes.signed_change_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L174) · [`FRT.Continuation.Attributes.candidate_change_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L191) · [`FRT.Continuation.Attributes.bounded_drift_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L218)
- **Sources:** [Multidimensional.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P11 — Can probabilistic Bayesian learning be order invariant while evaluator formation is not?

**Status:** Formal · **Research IDs:** PP01–PP03

- **Result:** Fixed-weight evidence update is permutation invariant; formation swap gap is exact, possibly zero; specific reporting-shift trace mass matches.
- **Lean module(s):** Research/ProbabilisticPreference
- **Declaration(s):** evidence_permutation; formation_swap_gain; formation_swap_suffix_gain; report_trace_equivalence; order_same_belief; order_different_evaluator
- **Assumptions:** Same m,f,c,r and initial Mass; fixed likelihood weights; swap gap w.total*c²*r^suffixLength; positive totals for probability.
- **Counterexample / witness:** Strict positive gap needs positive factors, r>0 for nonempty suffix; not all Bayesian updates commute.
- **Evidence:** E5 (see evidence index).
- **Next obligation:** Compare adaptive likelihoods and changing calibration. Original roadmap context: Compare richer Bayesian learners and nonstationary reports.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact restricted algebra; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Probabilistic.evidence_permutation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L61) · [`FRT.Continuation.Probabilistic.formation_swap_gain`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L105) · [`FRT.Continuation.Probabilistic.formation_swap_suffix_gain`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L139) · [`FRT.Continuation.Probabilistic.report_trace_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L217) · [`FRT.Continuation.Probabilistic.order_same_belief`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L233) · [`FRT.Continuation.Probabilistic.order_different_evaluator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L236)
- **Sources:** [ProbabilisticPreference.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P12 — Can retention be identified from two lag measurements?

**Status:** Formal · **Research IDs:** PP05

- **Result:** Specified two equal-lag cross-product equations force equal retention ratios; copy ratio follows under total decomposition.
- **Lean module(s):** Research/LagIdentification
- **Declaration(s):** reported_swap_gap; retention_identified_from_two_lags; copy_ratio_of_retention
- **Assumptions:** b₀≠0, t₁≠0 algebraically; nonzero t₀ and positive scales for ratios; geometric formation, stable gain and nonzero gap; c+r=t for copy ratio.
- **Counterexample / witness:** Zero amplitude or drifting gain invalidates interpretation; arbitrary two observations insufficient.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Establish stationary calibration and reproducible lag gap. Original roadmap context: Validate channel stability and practical precision.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact conditional identification; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Probabilistic.reported_swap_gap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L8) · [`FRT.Continuation.Probabilistic.retention_identified_from_two_lags`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L33) · [`FRT.Continuation.Probabilistic.copy_ratio_of_retention`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L47)
- **Sources:** [LagIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P13 — Can heterogeneous rates be detected from lag moments?

**Status:** Formal · **Research IDs:** HR01; HM01

- **Result:** At lag zero determinant equals nonnegative pair dispersion; strict iff two positive-amplitude components differ in rate; later log-convex inequality.
- **Lean module(s):** Research/Heterogeneous; Research/MixtureMoments
- **Declaration(s):** moment_gap; distinct_rates_strict; determinant_eq_dispersion; strict_iff_heterogeneous; log_convex
- **Assumptions:** Finite list of Nat amplitudes/rates, common normalization; positive weights for strictness.
- **Counterexample / witness:** Zero weights/equal rates yield no heterogeneity witness; no finite-sample distribution recovery or later strict iff claimed.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Test amplitude support, calibration and uncertainty. Original roadmap context: Sampling uncertainty, correlated/nonstationary channels.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact finite-mixture theorem; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Probabilistic.moment_gap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L12) · [`FRT.Continuation.Probabilistic.distinct_rates_strict`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L19) · [`FRT.Continuation.Probabilistic.Mixtures.determinant_eq_dispersion`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L58) · [`FRT.Continuation.Probabilistic.Mixtures.log_convex`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L88) · [`FRT.Continuation.Probabilistic.Mixtures.strict_iff_heterogeneous`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L140)
- **Sources:** [Heterogeneous.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean) · [MixtureMoments.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P14 — Can partners' evaluations evolve reciprocally without converging?

**Status:** Formal · **Research IDs:** HR03

- **Result:** Reciprocal mass scales by roundTotal; full-copy twice returns original mass; positive discord and mixed weights give strict disagreement inequality.
- **Lean module(s):** Research/Reciprocal
- **Declaration(s):** reciprocal_total; refusal_A; refusal_B; full_copy_two_cycle; strict_disagreement_contraction
- **Assumptions:** Nat a,b,c,d and PairMass; positive total/roundTotal for normalized law; w.disagree>0 and a*d+b*c>0; refusal scales mass.
- **Counterexample / witness:** Full-copy may cycle for nonsymmetric initial mass, not all states; blocked joint update not all local reaction.
- **Evidence:** E3; E7 (see evidence index).
- **Next obligation:** Check simultaneous update, participation and noise normalization. Original roadmap context: Heterogeneous time-varying networks and empirical calibration.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Conditional dynamics; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Probabilistic.reciprocal_total`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L30) · [`FRT.Continuation.Probabilistic.refusal_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L46) · [`FRT.Continuation.Probabilistic.refusal_B`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L50) · [`FRT.Continuation.Probabilistic.full_copy_two_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L88) · [`FRT.Continuation.Probabilistic.strict_disagreement_contraction`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L95)
- **Sources:** [Reciprocal.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P15 — Can voluntary selection change which responses are observed?

**Status:** Formal · **Research IDs:** HR04

- **Result:** Local-move normalization and concrete selectionExample establish possible distortion of selected records, not a general bias theorem.
- **Lean module(s):** Research/LocalStochastic
- **Declaration(s):** localMove_norm; selection_accepts_only_agreement; selection_transcript_masses
- **Assumptions:** Finite private BitPair, Boolean local choice functions, stated offer/selection kernel, positive roundTotal for law.
- **Counterexample / witness:** Specific agreement and transcript masses; no universal direction/magnitude of bias.
- **Evidence:** E2; E8 (see evidence index).
- **Next obligation:** Model offered/refused/missing records and private uptake. Original roadmap context: Identification under endogenous participation and missing outcomes.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Restricted selection example; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Continuation.Probabilistic.localMove_norm`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L50) · [`FRT.Continuation.Probabilistic.selection_accepts_only_agreement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L83) · [`FRT.Continuation.Probabilistic.selection_transcript_masses`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L88)
- **Sources:** [LocalStochastic.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P16 — Can fair or shifting measurement hide actual transformation?

**Status:** Formal · **Research IDs:** T11–T13

- **Result:** Fair binary channel equates equal-length trace weights; complementing latent bits and swapping channel weights preserves trace weights; specific report shift mimics transformation.
- **Lean module(s):** Dynamics/NoisyTrace; Examples/NoisyDiscovery
- **Declaration(s):** traceWeight_eq_of_fair; noisy_schedule_agreement_iff; complemented_trace_swap_eq; reporting_shift_matches_transformation
- **Assumptions:** BinaryChannel weights, same length, product trace and declared reporting-shift mapping.
- **Counterexample / witness:** Schedule agreement iff actions equal seed or fair channel in named rivals.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Calibrate channel and independent anchor. Original roadmap context: Independent calibration and robust model comparison.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact measurement countermodels; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.BinaryChannel.traceWeight_eq_of_fair`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L61) · [`FRT.BinaryChannel.complemented_trace_swap_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L133) · [`FRT.Examples.noisy_schedule_agreement_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L53) · [`FRT.Examples.reporting_shift_matches_transformation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L105)
- **Sources:** [NoisyTrace.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean) · [NoisyDiscovery.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P17 — Does a known non-fair reporting channel identify latent trace mixtures?

**Status:** Formal · **Research IDs:** V02-T05

- **Result:** Known nonfair binary product channel is injective on signed integer latent trace weights at fixed length if all report weights agree.
- **Lean module(s):** Stochastic/TraceMixture
- **Declaration(s):** reportMixture_injective; fair_one_bit_ambiguity
- **Assumptions:** Same channel, matchWeight≠flipWeight; all length-n reports; normalized nonnegative common-scale weights for probability.
- **Counterexample / witness:** Fair one-bit counterexample; structural injectivity not stable finite-sample inversion.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Assess conditioning and emission assumptions. Original roadmap context: Extend to dependent errors and uncertain calibration.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact finite algebra; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.BinaryChannel.reportMixture_injective`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L60) · [`FRT.BinaryChannel.fair_one_bit_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L92)
- **Sources:** [TraceMixture.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P18 — How much real preference change is compatible with measurement error?

**Status:** Formal · **Research IDs:** V02-T06–T08; CO01

- **Result:** Sharp finite prevalence count sets under specified flips/missingness; separated count intervals or large calibrated report gap can force latent count contrast, not individual transitions.
- **Lean module(s):** Measurement/Partial; Measurement/Missing
- **Declaration(s):** identified_nested; identified_prevalence_iff; latent_change_needed; prevalence_interval; positive_contrast_iff
- **Assumptions:** Valid q≤r≤n or q≤n; pooled error budget, unrestricted missing labels; same n for contrast; affine channel and sensitivity/false-positive drift budget separately.
- **Counterexample / witness:** Unchanged aggregate count allows turnover; Missing and Partial prevalence_interval are distinct.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Justify budgets and denominator; use paired tables for individual-change count. Original roadmap context: Calibrate error and missingness; sampling intervals.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact count sets; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.IncompleteBinaryTable.prevalence_interval`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L24) · [`FRT.IncompleteBinaryTable.positive_contrast_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L59) · [`FRT.identified_nested`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L16) · [`FRT.BinaryTable.identified_prevalence_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L72) · [`FRT.BinaryTable.prevalence_interval`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L92) · [`FRT.BinaryMeasurement.latent_change_needed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L179)
- **Sources:** [Partial.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean) · [Missing.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P19 — How many people changed if only aggregate counts are known?

**Status:** Formal · **Research IDs:** PT01

- **Result:** For valid binary marginals p,q among n paired persons, d+2k=p+q with max(0,p+q−n)≤k≤min(p,q); endpoints abs(p−q) and min(p+q,2n−p−q) attained.
- **Lean module(s):** Measurement/Paired
- **Declaration(s):** changes_iff_overlap; change_bounds; lower_attainable; upper_attainable; minimum_change_attainable
- **Assumptions:** Same finite cohort, binary exact counts, p,q≤n, unrestricted joint table; marginal-interval minimum needs ordered valid endpoints.
- **Counterexample / witness:** 100 persons, 50 to 60 implies even d=10,12,…,90; no individual identity recovered.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Check pairing, missingness and measurement. Original roadmap context: Linked measurement errors, individual records and causal attribution.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact count bounds; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.Paired.changes_iff_overlap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L15) · [`FRT.Paired.change_bounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L32) · [`FRT.Paired.lower_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L43) · [`FRT.Paired.upper_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L54) · [`FRT.Paired.minimum_change_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L81)
- **Sources:** [Paired.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P20 — How does weak calibration affect identification?

**Status:** Formal · **Research IDs:** PT04; HR02

- **Result:** Affine calibration gives exact forward distance; gain×latent distance bounded by fitting errors, plus n×drift for moving channel.
- **Lean module(s):** Measurement/Calibration; Research/Heterogeneous
- **Declaration(s):** exact_report_distance; calibrated_ambiguity; ambiguity_with_drift; drift_retention_bounds; drifting_channel_counterexample
- **Assumptions:** p,q≤n, BinaryMeasurement and gain; both reports fit tolerance; sensitivity/false-positive drift bounded; positive gain only for inversion.
- **Counterexample / witness:** Concrete drifting-channel lag matches with unequal retention; no general joint sharpness or human calibration.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Justify orientation, scale and drift/error budget. Original roadmap context: Uncertainty from finite calibration samples and transfer.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Conditional outer bounds; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Qualified declaration sources:** [`FRT.BinaryMeasurement.exact_report_distance`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L51) · [`FRT.BinaryMeasurement.calibrated_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L63) · [`FRT.BinaryMeasurement.ambiguity_with_drift`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L75) · [`FRT.Continuation.Probabilistic.drift_retention_bounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L41) · [`FRT.Continuation.Probabilistic.drifting_channel_counterexample`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L55)
- **Sources:** [Calibration.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean) · [Heterogeneous.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### P21 — What coverage does exact finite-grid statistical inference guarantee?

**Status:** Analytical · **Research IDs:** PP04; HR05

- **Result:** Exact-tail inversion gives coverage ≥1−alpha on prescribed finite grid, or ≥1−alpha−beta with containment-failure probability ≤beta; dyadic projection preserves coverage.
- **Lean module(s):** —
- **Declaration(s):** No Lean proof of statistical coverage
- **Assumptions:** True parameter on fixed grid; iid latent cohorts or iid dyads under declared count law; interval contains true count except beta; exact tails; within-dyad independence not required.
- **Counterexample / witness:** Small exact tests; no off-grid, selected sample, dependent dyad or point-recovery guarantee.
- **Evidence:** E6 (see evidence index).
- **Next obligation:** Formalize coverage and test calibration and off-grid robustness. Original roadmap context: Formalize coverage; empirical calibration and out-of-grid checks.
- **Verification:** Pinned analytical/synthetic result; no Lean theorem establishing this target.
- **Applicability review:** Analytical coverage; [individual premise review](registry-audit/SEMANTIC-K-P.md).
- **Sources:** [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md) · [GRID-INFERENCE.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/GRID-INFERENCE.md) · [DYADIC-INFERENCE.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/DYADIC-INFERENCE.md)

### Decision

#### D01 — Does compatibility in every possible world guarantee a common feasible plan?

**Status:** Counterexample · **Research IDs:** RD03; UP01

- **Result:** Worldwise existence of a feasible acceptable plan does not imply one uniform plan or one observation-based policy working across the class.
- **Lean module(s):** Research/Counterfactual; Research/Policy
- **Declaration(s):** robust_compatibility_implies_each; possible_in_each_not_robust; uniform_implies_worldwise; cell_conflict_blocks_uniform
- **Assumptions:** Compatible requires feasible and acceptable plan; RobustlyCompatible nonempty admissible models and common plan; UniformOneStep nonempty domain, shared observations, OneStep requires allowed and goal after attempt.
- **Counterexample / witness:** Two Boolean worlds require different plans; same-record conflicting actions block uniform policy.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Keep possible worlds, local access, actual feasible menus and robust goals separate. Original roadmap context: General decentralized policy and stochastic viability.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.robust_compatibility_implies_each`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L15) · [`FRT.Continuation.possible_in_each_not_robust`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L23) · [`FRT.Continuation.RelationalKernel.uniform_implies_worldwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L64) · [`FRT.Continuation.RelationalKernel.cell_conflict_blocks_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L73)
- **Sources:** [Counterfactual.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean) · [Policy.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D02 — Can one know what would have happened with a different partner or timing?

**Status:** Counterexample · **Research IDs:** RD03

- **Result:** The declared alternative-outcome model has indistinguishable failed factual outcomes with different alternative outcomes, so no decoder works across both.
- **Lean module(s):** Research/Counterfactual
- **Declaration(s):** counterfactual_not_identified; failed_actual_can_have_acceptable_alternative; failed_actual_can_have_no_acceptable_alternative
- **Assumptions:** Binary structural model m and alternative action, fixed factual action false, target alternativeOutcome m true; model choice not identified.
- **Counterexample / witness:** Failure with and without acceptable alternative; no probability about a different real partner or timing.
- **Evidence:** E8 (see evidence index).
- **Next obligation:** Specify credible structural rivals and ethically available counterfactual evidence. Original roadmap context: Specify counterfactual targets and ethically permissible data.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.counterfactual_not_identified`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L39) · [`FRT.Continuation.failed_actual_can_have_acceptable_alternative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L49) · [`FRT.Continuation.failed_actual_can_have_no_acceptable_alternative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L54)
- **Sources:** [Counterfactual.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D03 — Can better information restore a feasible voluntary policy?

**Status:** Formal · **Research IDs:** UP01–UP04

- **Result:** Uniform one-step success iff every inhabited observation cell has a common successful action; finer record preserves an existing policy when coarse record factors through it.
- **Lean module(s):** Research/Policy
- **Declaration(s):** uniform_iff_cellwise; uniform_survives_observation_refinement; coarse_has_no_uniform; fine_has_uniform
- **Assumptions:** Same kernel, nonempty admissible set, unchanged task; refinement forget map on all admissible states; classical choice for cellwise iff.
- **Counterexample / witness:** Coarse example impossible and fine possible. More information need not always create a successful action.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Verify permitted access and refinement without changing task. Original roadmap context: Cost of information, privacy, refusal and endogenous observations.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact theorem and example; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.RelationalKernel.uniform_iff_cellwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L33) · [`FRT.Continuation.RelationalKernel.uniform_survives_observation_refinement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L87) · [`FRT.Continuation.PolicyExample.coarse_has_no_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L209) · [`FRT.Continuation.PolicyExample.fine_has_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L217)
- **Sources:** [Policy.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D04 — Can independent people coordinate without shared private information?

**Status:** Counterexample · **Research IDs:** PT03

- **Result:** A decentralized pair of local rules implies worldwise feasible actions, but equal local records with incompatible required actions block local realizability.
- **Lean module(s):** Research/Decentralized
- **Declaration(s):** local_implies_worldwise; local_conflict_A; local_conflict_B; private_only_impossible; both_informed_possible
- **Assumptions:** LocalRealizable uses nonempty possible worlds and two functions of respective observations; same observation and no common valid local action for obstruction.
- **Counterexample / witness:** Both-private example fails, both-informed works; no theorem that all coordination needs disclosure.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Design privacy-respecting local policies and shared information structures. Original roadmap context: General decentralized planning with voluntary communication.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel and obstruction; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.local_implies_worldwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L16) · [`FRT.Continuation.local_conflict_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L24) · [`FRT.Continuation.local_conflict_B`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L36) · [`FRT.Continuation.LocalExample.private_only_impossible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L57) · [`FRT.Continuation.LocalExample.both_informed_possible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L75)
- **Sources:** [Decentralized.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D05 — Can a model synthesize an exact feasible policy?

**Status:** Formal · **Research IDs:** US01–US03

- **Result:** One-step selection is sound and complete over supplied action list; global synthesis iff uniform policy when the action list covers all actions.
- **Lean module(s):** Research/Synthesis
- **Declaration(s):** selectFirst_sound; selectFirst_complete; synthesizeCell_sound; synthesizeCell_complete; canSynthesize_iff_uniform
- **Assumptions:** Finite supplied worlds/actions, decidable observations and goals; complete actions for iff, nonempty global domain in UniformOneStep. Cell theorem itself can be vacuous on empty cell.
- **Counterexample / witness:** Coarse/fine fixture; do not equate an empty cell with a successful world or say every cell routine rejects empty input.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Check actual domain coverage and separate checked interface from raw synthesizer. Original roadmap context: Practical scalability and richer objectives.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact relative synthesis; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.selectFirst_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L10) · [`FRT.Continuation.selectFirst_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L24) · [`FRT.Continuation.RelationalKernel.synthesizeCell_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L80) · [`FRT.Continuation.RelationalKernel.synthesizeCell_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L90) · [`FRT.Continuation.RelationalKernel.canSynthesize_iff_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L111)
- **Sources:** [Synthesis.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D06 — Can finite-horizon actions be synthesized under observation uncertainty?

**Status:** Formal · **Research IDs:** FH01–FH04

- **Result:** The exact-horizon checker equals robust policy existence for the declared model and supplied worlds when actions are exhaustive.
- **Lean module(s):** Research/Horizon
- **Declaration(s):** cellPolicy_sound; canCellHorizon_complete; horizonPolicy_sound; canHorizon_iff_robustPolicy
- **Assumptions:** Fixed Nat horizon, complete actions, inhabited cell for cell completeness; observation-history policy and deterministic guarded kernel, goal at specified horizon.
- **Counterexample / witness:** Information-acquiring policy may succeed where blind one fails; not unbounded or stochastic planning.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Check admitted observation traces and true action/world coverage. Original roadmap context: Infinite horizons, partial observability and local policies.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact finite relative synthesis; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.RelationalKernel.cellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L113) · [`FRT.Continuation.RelationalKernel.canCellHorizon_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L139) · [`FRT.Continuation.RelationalKernel.horizonPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L193) · [`FRT.Continuation.RelationalKernel.canHorizon_iff_robustPolicy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L209)
- **Sources:** [Horizon.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D07 — Can a plan stop early and recheck consent?

**Status:** Protocol · **Research IDs:** BS01–BS04

- **Result:** Bounded stopping synthesis matches robust stopping in supplied class; revoking a required participant at execution makes guard recheck return none.
- **Lean module(s):** Research/Stopping
- **Declaration(s):** withinCellPolicy_sound; canCellWithin_complete; canWithin_iff_robustStopping; execute_rechecks_guard; revoke_at_execution_aborts
- **Assumptions:** Finite worlds, complete actions for iff, inhabited cells where specified; fixed horizon, allowed/goal; DecidableEq owners/scopes and required membership for revoke witness.
- **Counterexample / witness:** Previously synthesized proposal is not authorization to execute after revocation.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Verify execution-time guard at runtime; no guarantee of future consent. Original roadmap context: Asynchronous recheck and safety/liveness.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol and exact bounded stopping; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.RelationalKernel.withinCellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L52) · [`FRT.Continuation.RelationalKernel.canCellWithin_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L82) · [`FRT.Continuation.RelationalKernel.canWithin_iff_robustStopping`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L185) · [`FRT.Continuation.RelationalKernel.execute_rechecks_guard`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L241) · [`FRT.Continuation.RelationalKernel.revoke_at_execution_aborts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L249)
- **Sources:** [Stopping.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D08 — Can a plan remain robust to exogenous authorization changes?

**Status:** Formal · **Research IDs:** CH01–CH04

- **Result:** Within-budget policy can be synthesized robustly against the enumerated exogenous control alternatives after each attempted act, including no control.
- **Lean module(s):** Research/ControlGame
- **Declaration(s):** applyControls_world_unchanged; controlCellPolicy_sound; canControlCell_complete; canControlWithin_iff_robustControl; blocked_world_prevents_cell_success
- **Assumptions:** ControlAlternatives s includes s and applyControls for listed schedules; controls change auth not world. Observation reader and policy fixed, nonempty worlds, complete actions for completeness; schedules are supplied, not all possible future behavior.
- **Counterexample / witness:** A blocked non-goal state prevents success. Initial controls must be reflected in initial state set; not a general adversarial stochastic planner.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Justify actual control coverage and event ordering. Original roadmap context: Endogenous and decentralized control.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact restricted control synthesis; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.applyControls_world_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L16) · [`FRT.Continuation.RelationalKernel.controlCellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L135) · [`FRT.Continuation.RelationalKernel.canControlCell_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L170) · [`FRT.Continuation.RelationalKernel.canControlWithin_iff_robustControl`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L236) · [`FRT.Continuation.RelationalKernel.blocked_world_prevents_cell_success`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L277)
- **Sources:** [ControlGame.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D09 — Does a stable relationship state imply a desired outcome?

**Status:** Counterexample · **Research IDs:** UD; RD04

- **Result:** Strict Nat-rank descent on every nonfixed deterministic transition yields a fixed point within initial rank bound; a blocked fixed state need not meet goal.
- **Lean module(s):** Research/Viability; Research/Stability
- **Declaration(s):** stable_blocked_state_not_goal; eventually_fixed_within; toggle_has_no_fixed_point
- **Assumptions:** Total step, rank X→Nat, decreases for each nonfixed x, initial rank≤n. Goal separate from stability.
- **Counterexample / witness:** Boolean toggle has no fixed point; concrete blocked kernel cannot achieve count=1.
- **Evidence:** E7 (see evidence index).
- **Next obligation:** Separate equilibrium, reachability, liveness and wellbeing. Original roadmap context: Stochastic/time-varying stability and wellbeing measures.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Sufficient stability and countermodel; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.eventually_fixed_within`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L20) · [`FRT.Continuation.toggle_has_no_fixed_point`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L41) · [`FRT.Continuation.UnifiedExample.stable_blocked_state_not_goal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L121)
- **Sources:** [Viability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean) · [Stability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### D10 — Can networks converge to agreement yet be wrong?

**Status:** Counterexample · **Research IDs:** RD05

- **Result:** If every node follows the same source root after n synchronous copying steps, all signals then equal root's initial signal; agreement can be wrong.
- **Lean module(s):** Research/Stability
- **Declaration(s):** networkAt_eq_follow; common_source_consensus; consensus_can_be_wrong; isolated_network_disagrees
- **Assumptions:** Fixed source Agent→Agent, synchronous deterministic single-source update, all follow n root. Truth not used by update.
- **Counterexample / witness:** Constant false signals despite true fact, isolated identity network disagrees. Common ancestor condition not necessary for coincidental agreement.
- **Evidence:** E7 (see evidence index).
- **Next obligation:** Consider multiple sources, time-varying and noisy information, independent truth calibration. Original roadmap context: General network influence, diversity and epistemic quality.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Conditional copying and counterexamples; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.networkAt_eq_follow`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L58) · [`FRT.Continuation.common_source_consensus`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L68) · [`FRT.Continuation.consensus_can_be_wrong`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L76) · [`FRT.Continuation.isolated_network_disagrees`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L84)
- **Sources:** [Stability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

### Autonomy

#### A01 — Can previous consent authorize a later different interaction?

**Status:** Protocol · **Research IDs:** RD06; RD09

- **Result:** Current matching scope and active required participants determine modeled permission; revocation/exit/rejoin block it until a valid matching grant, and another scope does not restore it.
- **Lean module(s):** Research/Consent; Research/Integration
- **Declaration(s):** revoke_blocks; exit_blocks; rejoin_requires_fresh_grant; other_scope_does_not_restore; denial_persists_over_history
- **Assumptions:** Authorization.Permits requires nonempty participants and each active plus granted; grant only if active, revoke exact owner/scope, exit clears all, rejoin clears grants; history persistence assumes no matching grant.
- **Counterexample / witness:** Old grant may remain within its same valid scope if not withdrawn; no blanket new-grant-for-every-action or real-consent claim.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Define current scope, ownership, genuine voluntary willingness and context separately. Original roadmap context: Authentication, coercion detection and real enforcement are separate.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Authorization.revoke_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L56) · [`FRT.Continuation.Authorization.exit_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L64) · [`FRT.Continuation.Authorization.rejoin_requires_fresh_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L72) · [`FRT.Continuation.Authorization.other_scope_does_not_restore`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L85) · [`FRT.Continuation.Authorization.denial_persists_over_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L148)
- **Sources:** [Consent.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean) · [Integration.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A02 — Can preference or commitment override missing permission?

**Status:** Protocol · **Research IDs:** UD; CI03

- **Result:** A kernel action requires current permission, feasibility and every required participant willing; changed preference or declared commitment does not supply a missing grant.
- **Lean module(s):** Research/Unified; Research/Viability; Research/Communication
- **Declaration(s):** allowed_iff; attempt_blocked; refusal_blocks; commitment_does_not_follow_preference; changed_preference_does_not_restore_grant; meeting_and_commitment_do_not_extend_scope
- **Assumptions:** Nonempty required list in authorized; Authorization.Permits, feasible, willing all true; attempt stutters if denied; meeting/commitment operations leave modeled ledger unchanged.
- **Counterexample / witness:** Named changed-preference/commitment examples are not detection of actual consent.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Audit trusted footprint, voluntary input and execution-time recheck. Original roadmap context: Scope ownership and event boundary integration.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol and witnesses; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Communication.meeting_and_commitment_do_not_extend_scope`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L174) · [`FRT.Continuation.RelationalKernel.allowed_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L57) · [`FRT.Continuation.RelationalKernel.attempt_blocked`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L78) · [`FRT.Continuation.RelationalKernel.refusal_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L96) · [`FRT.Continuation.UnifiedExample.commitment_does_not_follow_preference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L111) · [`FRT.Continuation.UnifiedExample.changed_preference_does_not_restore_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L114)
- **Sources:** [Unified.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean) · [Viability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean) · [Communication.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A03 — Can refusal change an individual without executing a joint act?

**Status:** Protocol · **Research IDs:** ED04

- **Result:** Under refusalStep with allowed=false, joint state stays unchanged while the separate local reaction may change.
- **Lean module(s):** Research/EndogenousDynamics
- **Declaration(s):** refusal_joint_invariant; refusal_can_transform_local
- **Assumptions:** Declared localReaction X→X and jointUpdate J→J, separate product state, Boolean allowed. The theorem does not constrain arbitrary local effects.
- **Counterexample / witness:** not/not example changes local false to true while joint false unchanged; not a causal claim about rejection.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Specify local reactions independently and validate only ethical observations. Original roadmap context: Model local reactions without covert reintroduction of joint act.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.EndogenousDynamics.refusal_joint_invariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L72) · [`FRT.Continuation.EndogenousDynamics.refusal_can_transform_local`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L75)
- **Sources:** [EndogenousDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A04 — Can an old relationship episode be resurrected by stale events?

**Status:** Protocol · **Research IDs:** ED05

- **Result:** In the specified ledger, closedThrough is monotone and all events with old ID stay inert; fresh episode example requires fresh approvals.
- **Lean module(s):** Research/RelationshipEpisodes
- **Declaration(s):** unilateral_close; history_closed_monotone; old_id_stays_stale; renewed_requires_fresh; stale_guarded_events
- **Assumptions:** Fresh Nat episode ID, current live phase for unilateral close, closedThrough watermark, guardedStep and supplied authorization; no implication about unmodeled communication.
- **Counterexample / witness:** Old ID proposals, approvals, formation and closure inert. Named renewal fixture not empirical reconciliation.
- **Evidence:** E3; E9 (see evidence index).
- **Next obligation:** Audit authentication and actual integration with independent episode scopes. Original roadmap context: SR5 multi-slot composition and authenticated catalog.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.RelationshipEpisodes.unilateral_close`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L73) · [`FRT.Continuation.RelationshipEpisodes.history_closed_monotone`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L110) · [`FRT.Continuation.RelationshipEpisodes.old_id_stays_stale`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L119) · [`FRT.Continuation.RelationshipEpisodes.renewed_requires_fresh`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L134) · [`FRT.Continuation.RelationshipEpisodes.stale_guarded_events`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L195)
- **Sources:** [RelationshipEpisodes.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A05 — Can modeled episode closure occur without resources for physical relocation?

**Status:** Protocol · **Research IDs:** PE01–PE02

- **Result:** Modeled episode closure is independent of physical feasibility; valid relocation observations admit exactly 0 through additionCap extra moves under the declared intent/feasibility model.
- **Lean module(s):** Research/PersistenceExit
- **Declaration(s):** sharp_additions; live_episode_closes_without_resources
- **Assumptions:** Observation has feasibleLeft/right and moved; valid iff no observed impossible move; explainedBy holds fixed latent left/right intent, actual OR of feasible intents, added OR of intent when not moved. Live phase for leave witness.
- **Counterexample / witness:** Cap counts nonmovers lacking both feasible routes; closure with physicalFeasibility=false does not cause a move or establish safety.
- **Evidence:** E10 (see evidence index).
- **Next obligation:** Model real housing, safety, resources and feasible alternatives without equating formal closure with physical exit. Original roadmap context: Physical safety, housing access and coercive constraints; no legal claim.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol and sharp count result; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.PersistenceExit.sharp_additions`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L45) · [`FRT.Continuation.PersistenceExit.live_episode_closes_without_resources`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L91)
- **Sources:** [PersistenceExit.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A06 — Can a controller erase the impact of a person's choices while preserving observed history?

**Status:** Counterexample · **Research IDs:** AG01–AG05

- **Result:** Specified routing preserves allowed performed action; dormant alternative redirection can match complete actual replay while removing dependence of performed replay on alternate proposal policy.
- **Lean module(s):** Research/AgencyIntervention
- **Declaration(s):** performed_allowed; replay_eq_iff_no_overrides; redirect_preserves_actual_replay; redirect_performed_independent_of_proposal; redirect_erases_policy_variation
- **Assumptions:** Protocol allowed/choose/perform and controller route definitions, fixed start/inputs, DecidableEq Action for redirect, performed vs full audit distinguished.
- **Counterexample / witness:** Constructed controller may hide counterfactual choice effect even with unchanged actual replay; not detection of a controller in human records.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Audit owner, actual agency and alternative-policy variation. Original roadmap context: Independent opportunity tests; identify control without coercion.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel with guarantee; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.AgencyIntervention.performed_allowed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L36) · [`FRT.Continuation.AgencyIntervention.replay_eq_iff_no_overrides`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L79) · [`FRT.Continuation.AgencyIntervention.redirect_preserves_actual_replay`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L159) · [`FRT.Continuation.AgencyIntervention.redirect_performed_independent_of_proposal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L172) · [`FRT.Continuation.AgencyIntervention.redirect_erases_policy_variation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L183)
- **Sources:** [AgencyIntervention.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A07 — Can support, role or authority be inferred from social involvement?

**Status:** Protocol · **Research IDs:** SR1

- **Result:** Trusted role/authority catalog distinguishes required parties, controllers, institutions and other involvement; exact footprint and scope required; controller or institution denial blocks.
- **Lean module(s):** Research/SocialRoles
- **Declaration(s):** allowed_exact; omitted_blocks; excess_blocks; grant_irrelevant_outside_list; controller_denial_blocks; institution_denial_blocks
- **Assumptions:** Contract.derive and scopeFor trusted, claimed list agrees as membership set with required, current kernel guard/auth, declared controller/institution permit functions.
- **Counterexample / witness:** Outside-claimed grant changes irrelevant only holding relevant active/granted fields fixed; disapproval is not automatically authority and no universal jurisdiction inferred.
- **Evidence:** E9; E11 (see evidence index).
- **Next obligation:** Validate catalog, authority legitimacy and participant rights independently. Original roadmap context: Verify real boundaries and institutional jurisdiction.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.SocialRoles.Contract.allowed_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L172) · [`FRT.Continuation.SocialRoles.Contract.omitted_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L183) · [`FRT.Continuation.SocialRoles.Contract.excess_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L191) · [`FRT.Continuation.SocialRoles.Contract.grant_irrelevant_outside_list`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L220) · [`FRT.Continuation.SocialRoles.Contract.controller_denial_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L285) · [`FRT.Continuation.SocialRoles.Contract.institution_denial_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L301)
- **Sources:** [SocialRoles.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### A08 — Can a role edit undo personal revocation?

**Status:** Protocol · **Research IDs:** SR1

- **Result:** Authenticated revoke sets exact grant false, wrong-owner control stutters, and a permitted role edit does not restore revoked grant.
- **Lean module(s):** Research/SocialRoles
- **Declaration(s):** authenticated_revoke; wrong_owner_control; revoke_then_roleUpdate; revoke_blocks_current
- **Assumptions:** DecidableEq identities/roles/groups/scopes; eventOwner match, roleUpdate separated from auth; required participant for current-request blocking.
- **Counterexample / witness:** Revocation followed by role edit leaves grant false; not proof of security of external authentication.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Audit actual identity boundary, race/order and stale-key handling. Original roadmap context: Dynamic institution authority and concurrency.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.SocialRoles.authenticated_revoke`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L372) · [`FRT.Continuation.SocialRoles.wrong_owner_control`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L377) · [`FRT.Continuation.SocialRoles.revoke_then_roleUpdate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L390) · [`FRT.Continuation.SocialRoles.revoke_blocks_current`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L402)
- **Sources:** [SocialRoles.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

### Social systems

#### S01 — Do friendships and group memberships collapse into one relation?

**Status:** Formal · **Research IDs:** SR1; EN03

- **Result:** Typed tie edit preserves membership, membership edit preserves ties; a fixed layer and its opportunities stay within partition under stated admissible histories.
- **Lean module(s):** Research/SocialRoles; Research/NetworkOpportunity
- **Declaration(s):** tie_edit_preserves_members; membership_edit_preserves_ties; layer_partition_history; no_cross_opportunity_history
- **Assumptions:** Multiplex Network, specified applyEdit; initial ties and every context within partition; every update Admissible in NetworkOpportunity sense, fixed partition/layer.
- **Counterexample / witness:** No cross opportunities within restrictions, not spontaneous segregation prediction or complete independence of all role dynamics.
- **Evidence:** E11 (see evidence index).
- **Next obligation:** Test actual network constraints and cross-layer composition. Original roadmap context: Hyperedges, changing group structure, empirical exposure.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Conditional frames and invariance; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.NetworkOpportunity.no_cross_opportunity_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L58) · [`FRT.Continuation.SocialRoles.layer_partition_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L47) · [`FRT.Continuation.SocialRoles.tie_edit_preserves_members`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L70) · [`FRT.Continuation.SocialRoles.membership_edit_preserves_ties`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L74)
- **Sources:** [SocialRoles.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · [NetworkOpportunity.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean) · [32](https://github.com/dwijayuda/frt/pull/32)

#### S02 — Can two individually available activities compete for one resource?

**Status:** Formal · **Research IDs:** SR2; FC02

- **Result:** Jointly fitting concatenated stock needs implies each fits, but one credit can fit either task and not both; two distinct completed offers sharing agent need at least two credits.
- **Lean module(s):** Research/ResourceAllocation; Research/ProjectCapabilities
- **Declaration(s):** joint_fits_each; one_credit_not_two; credit_individual_not_joint; two_tasks_require_two_credits
- **Assumptions:** Finite Nat stock/credits, declared repeated key needs, DecidableEq keys, indivisible offers, same shared capacity and membership.
- **Counterexample / witness:** One-credit and reached-profile countermodels; no claim about arbitrary divisible resources.
- **Evidence:** E12 (see evidence index).
- **Next obligation:** Audit capacity sharing, timing and alternatives. Original roadmap context: General multi-resource dynamic allocation and fairness.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact obstruction; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Scheduling.two_tasks_require_two_credits`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L80) · [`FRT.Continuation.ResourceAllocation.joint_fits_each`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L83) · [`FRT.Continuation.ResourceAllocation.one_credit_not_two`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L403) · [`FRT.Continuation.ResourceAllocation.credit_individual_not_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L419)
- **Sources:** [ResourceAllocation.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean) · [ProjectCapabilities.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean) · [33](https://github.com/dwijayuda/frt/pull/33)

#### S03 — Can queue order determine who gets an opportunity?

**Status:** Counterexample · **Research IDs:** SR2; CI06

- **Result:** Same candidate edges in different submitted order can select different first action; scheduler example also changes throughput.
- **Lean module(s):** Research/ResourceAllocation; Research/VoluntaryScheduling
- **Declaration(s):** same_edges_different_order; runEvents_balanced; order_can_change_throughput
- **Assumptions:** Deterministic first-eligible choose and serialized guarded requests, declared credit costs and order; initial balanced ledger for runEvents_balanced.
- **Counterexample / witness:** First of [true,false] vs [false,true], and three-offer one-credit schedule; not a causal human queue law.
- **Evidence:** E12 (see evidence index).
- **Next obligation:** Test order sensitivity under alternative allocation rules, do not equate fairness and throughput. Original roadmap context: Endogenous queueing, allocation policy comparisons.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodels; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.ResourceAllocation.same_edges_different_order`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L411) · [`FRT.Continuation.ResourceAllocation.Rules.runEvents_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L483) · [`FRT.Continuation.Scheduling.order_can_change_throughput`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L124)
- **Sources:** [ResourceAllocation.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean) · [VoluntaryScheduling.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean) · [33](https://github.com/dwijayuda/frt/pull/33)

#### S04 — Can a system allocate resources while preserving permissions and stock?

**Status:** Protocol · **Research IDs:** SR2

- **Result:** Allowed resource requests satisfy inherited kernel guard; blocked attempt stutters; from initial balance, attempt and event replay preserve accounting, and attempt leaves authorization unchanged.
- **Lean module(s):** Research/ResourceAllocation
- **Declaration(s):** allowed_kernel; blocked_stutters; attempt_balanced; attempt_auth_unchanged; runEvents_balanced; used_bound
- **Assumptions:** Trusted Rules/Contract, stock fits and current kernel permissions, supplied admin/supply permit functions, Balanced supply, serialized events; used≤supply+inflow.
- **Counterexample / witness:** Guarantee is ledger accounting for specified transitions, not total stock conservation without inflow or security of input controllers.
- **Evidence:** E12 (see evidence index).
- **Next obligation:** Verify actual runtime correspondence, ownership and concurrency. Original roadmap context: Distributed execution and actual material delivery.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.ResourceAllocation.Rules.allowed_kernel`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L253) · [`FRT.Continuation.ResourceAllocation.Rules.blocked_stutters`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L302) · [`FRT.Continuation.ResourceAllocation.Rules.attempt_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L306) · [`FRT.Continuation.ResourceAllocation.Rules.attempt_auth_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L315) · [`FRT.Continuation.ResourceAllocation.Rules.runEvents_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L483) · [`FRT.Continuation.ResourceAllocation.used_bound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L510)
- **Sources:** [ResourceAllocation.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean) · [33](https://github.com/dwijayuda/frt/pull/33)

#### S05 — Do perceived opportunities equal actual opportunities?

**Status:** Formal · **Research IDs:** SR2

- **Result:** Availability reports are distinct from actual material core; starts unknown; forged, future or older entries rejected under stated tests. Erasing report events preserves core replay of same material submissions.
- **Lean module(s):** Research/AvailabilityHistory
- **Declaration(s):** initial_unknown; forged_rejected; future_rejected; older_rejected; deliver_core; run_material_projection
- **Assumptions:** Config trusted report source and timestamps, actor identity, existing-entry age comparison; fixed event list with materialEvents projection, same initial core and rules.
- **Counterexample / witness:** Reports may change future chosen submissions via policy; projection does not claim such endogenous trajectories agree.
- **Evidence:** E2; E12 (see evidence index).
- **Next obligation:** Model perceived availability and actual action choice jointly. Original roadmap context: Endogenous responses to new reports; behavior may change.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol and conditional projection; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.AvailabilityHistory.initial_unknown`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L54) · [`FRT.Continuation.AvailabilityHistory.Config.deliver_core`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L93) · [`FRT.Continuation.AvailabilityHistory.Config.forged_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L122) · [`FRT.Continuation.AvailabilityHistory.Config.future_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L129) · [`FRT.Continuation.AvailabilityHistory.Config.older_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L137) · [`FRT.Continuation.AvailabilityHistory.Config.run_material_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L231)
- **Sources:** [AvailabilityHistory.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean) · [33](https://github.com/dwijayuda/frt/pull/33)

#### S06 — Does social conformity reveal private endorsement?

**Status:** Counterexample · **Research IDs:** SR3

- **Result:** Specific sincere/pressured states comply equally despite opposite endorsement; updating private endorsement leaves specified observed view unchanged.
- **Lean module(s):** Research/SocialNorms
- **Declaration(s):** same_compliance_opposite_endorsement; opposite_private_same_view; endorse_hidden
- **Assumptions:** Declared compliance map and NormState private vs observed fields, authenticated owner updates in example; observed predicate excludes endorsement.
- **Counterexample / witness:** Same public view does not identify endorsement in this restricted record model, not proof that all people conceal beliefs.
- **Evidence:** E13 (see evidence index).
- **Next obligation:** Define and validate independent endorsement/compliance measures. Original roadmap context: Measurement of norms, sanctions and private endorsement.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.SocialNorms.same_compliance_opposite_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L167) · [`FRT.Continuation.SocialNorms.endorse_hidden`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L194) · [`FRT.Continuation.SocialNorms.opposite_private_same_view`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L401)
- **Sources:** [SocialNorms.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean) · [35](https://github.com/dwijayuda/frt/pull/35)

#### S07 — Can approval or reputation substitute for personal permission?

**Status:** Protocol · **Research IDs:** SR3

- **Result:** Report delivery or private endorsement does not alter allowed guard; positive report cannot repair inherited denial; authenticated personal revocation remains separate.
- **Lean module(s):** Research/SocialNorms
- **Declaration(s):** approval_cannot_grant; report_allowed_unchanged; private_allowed_unchanged; revoke_independent
- **Assumptions:** Config allowed inherited from core rules; delivery/endorse modify separate records, exact scope and owner for revoke.
- **Counterexample / witness:** Norm/reputation is not permission inside this protocol; institutions with actual declared authority may affect guard separately.
- **Evidence:** E9; E13 (see evidence index).
- **Next obligation:** Audit permission/record separation and real authority. Original roadmap context: Real pressure and coercion require separate empirical treatment.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Protocol; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.SocialNorms.Config.approval_cannot_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L278) · [`FRT.Continuation.SocialNorms.Config.report_allowed_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L284) · [`FRT.Continuation.SocialNorms.Config.private_allowed_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L290) · [`FRT.Continuation.SocialNorms.Config.revoke_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L316)
- **Sources:** [SocialNorms.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean) · [35](https://github.com/dwijayuda/frt/pull/35)

#### S08 — Do distinct sources necessarily provide independent evidence?

**Status:** Counterexample · **Research IDs:** SR3

- **Result:** Duplicate payload or unrelated topic does not change specified reconciliation; distinct origin does not imply independent draws; equal marginals can hide differing joint laws.
- **Lean module(s):** Research/SocialNorms
- **Declaration(s):** reconciled_duplicate; unrelated_topic_ignored; distinct_not_independent; equal_marginals_different_joint
- **Assumptions:** Trusted topic/origin/payload identities and list reconciliation; finite correlatedBits and productBits witness, normalize by list lengths.
- **Counterexample / witness:** Correlated vs product law (not necessarily anticorrelated) has same marginal counts and different joint event.
- **Evidence:** E6; E13 (see evidence index).
- **Next obligation:** Require joint likelihood justification instead of multiplying by source count. Original roadmap context: Calibrate dependence and reporting mechanisms.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel and reconciliation; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.SocialNorms.reconciled_duplicate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L108) · [`FRT.Continuation.SocialNorms.unrelated_topic_ignored`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L113) · [`FRT.Continuation.SocialNorms.distinct_not_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L133) · [`FRT.Continuation.SocialNorms.equal_marginals_different_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L140)
- **Sources:** [SocialNorms.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean) · [35](https://github.com/dwijayuda/frt/pull/35)

#### S09 — Can popularity be interpreted as intrinsic desirability?

**Status:** Counterexample · **Research IDs:** EN01–EN02

- **Result:** Two explicit exposure/response kernels have opposite response ranks and identical finite observed trace masses under their common next-favorite feedback rule; equal exposure can distinguish a named case.
- **Lean module(s):** Research/PopularityDynamics
- **Declaration(s):** reversed_response_rank; equal_observed_mass; adaptive_trace_equivalence; common_exposure_separates
- **Assumptions:** Kernel.Valid bounds exposure and response, total mass 48, same initial favorite and observed sequence, nextFavorite from observation; no arbitrary externally chosen adaptive policy theorem here.
- **Counterexample / witness:** Opposite ranks hidden by exposure; not intrinsic desirability of persons or universal ranking.
- **Evidence:** E2; E8 (see evidence index).
- **Next obligation:** Calibrate exposure and separate response from availability/selection. Original roadmap context: Separate visibility, choice, eligibility and selection in data.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.PopularityDynamics.reversed_response_rank`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L56) · [`FRT.Continuation.PopularityDynamics.equal_observed_mass`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L61) · [`FRT.Continuation.PopularityDynamics.adaptive_trace_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L75) · [`FRT.Continuation.PopularityDynamics.common_exposure_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L85)
- **Sources:** [PopularityDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### S10 — Can aggregate relationship shares identify preference differences?

**Status:** Counterexample · **Research IDs:** RM01

- **Result:** Aggregate observation (total exposure, formedUp, formedDown) cannot identify sign of conditional upward formation contrast across valid tables.
- **Lean module(s):** Research/MarketIdentification
- **Declaration(s):** share_comparison; witness_same_observation; witness_contrasts; no_sign_decoder
- **Assumptions:** Positive exposedUp/down, formed counts ≤ respective exposures, cross-product contrast; declared category definition and finite counts.
- **Counterexample / witness:** Tables (30,70,12,8), (60,40,12,8), (80,20,12,8) share observation but positive/neutral/negative contrasts.
- **Evidence:** E2; E8 (see evidence index).
- **Next obligation:** Measure denominators, willingness, availability; no demographic/gender inference. Original roadmap context: Sharp bounds with measured exposure and subgroup composition.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.MarketIdentification.share_comparison`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L27) · [`FRT.Continuation.MarketIdentification.witness_same_observation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L42) · [`FRT.Continuation.MarketIdentification.witness_contrasts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L46) · [`FRT.Continuation.MarketIdentification.no_sign_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L54)
- **Sources:** [MarketIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### S11 — Can matching patterns distinguish opportunity from willingness?

**Status:** Formal · **Research IDs:** RM02–RM03; DA03

- **Result:** Finite right-willing count sets follow from left and both counts or censoring budget; restricting opportunities versus restricting willingness can yield same feasible edges and partial-assignment predicates.
- **Lean module(s):** Research/ReciprocalSelection; Research/RelationalMeasurement
- **Declaration(s):** right_count_iff; censored_right_count_iff; opportunity_preference_edge_equivalence; partial_assignment_equivalence
- **Assumptions:** Finite 2×2 count table, valid j≤a≤n etc or f≤both≤f+k; same type predicate and common capacity condition, assignments may abstain.
- **Counterexample / witness:** Equal edge masks do not identify why an edge is absent; equal predicates not proof of same equilibrium distribution.
- **Evidence:** E2; E8 (see evidence index).
- **Next obligation:** Justify censoring bounds and distinct exposure/choice measurements. Original roadmap context: Observed opportunities, censoring and behavioral choice.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact count sets and edge countermodel; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.ReciprocalSelection.right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L19) · [`FRT.Continuation.ReciprocalSelection.censored_right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L39) · [`FRT.Continuation.ReciprocalSelection.opportunity_preference_edge_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L74) · [`FRT.Continuation.RelationalMeasurement.partial_assignment_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L109)
- **Sources:** [ReciprocalSelection.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean) · [RelationalMeasurement.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### S12 — What do directional totals, net scores and additive decompositions identify?

**Status:** Formal · **Research IDs:** RM04; AM01; DA01–DA02

- **Result:** For bounded integer directional totals p,q, overlap defined as min(p,q) has exact set at fixed nonnegative net; net+sum determine both totals. Full rectangles characterize additive actor/partner surface; gauge shifts preserve decomposition total.
- **Lean module(s):** Research/RelationalMeasurement
- **Declaration(s):** interval_right_count_iff; overlap_count_iff; net_and_total_injective; additive_iff_rectangles; actor_gauge; rectangle_error_bound
- **Assumptions:** p,q∈[0,m], net d≥0; net-and-total injectivity over Int; full grid with base actor/partner, actor/partner/relational shifts unrestricted; each rectangle error in [−k,k].
- **Counterexample / witness:** The min of totals is not joint mutual-event count or a psychological overlap. Interval-right-count is separate count-table result; rectangle error bound ≤4k.
- **Evidence:** E2; E6 (see evidence index).
- **Next obligation:** Define target correctly, anchor actor/partner decomposition, audit sparse vs full rectangles. Original roadmap context: Sparse noisy measurement and empirical model fit.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact conditional count and algebra; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.RelationalMeasurement.interval_right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L9) · [`FRT.Continuation.RelationalMeasurement.overlap_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L48) · [`FRT.Continuation.RelationalMeasurement.net_and_total_injective`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L63) · [`FRT.Continuation.RelationalMeasurement.additive_iff_rectangles`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L75) · [`FRT.Continuation.RelationalMeasurement.actor_gauge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L93) · [`FRT.Continuation.RelationalMeasurement.rectangle_error_bound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L101)
- **Sources:** [RelationalMeasurement.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### S13 — Can influence be separated from choosing similar people?

**Status:** Counterexample · **Research IDs:** ED01; SR4-01

- **Result:** Specified binary endogenous contact and star mechanisms for influence, selection and common context agree along ordinary traces; named withholding/context-off interventions separate particular rivals.
- **Lean module(s):** Research/EndogenousDynamics; Research/Coevolution
- **Declaration(s):** ordinary_all_horizons; withholding_contact_separates; ordinary_trace_equal; withholding_separates; context_separates
- **Assumptions:** Readiness ordinary contact equals readiness; star ordinary inputs and update/record maps fixed; permitted/withhold/context conditions in named witness; no general graph claim.
- **Counterexample / witness:** Withholding separates influence from selection/common; contextOff separates selection/common. Forced hypothetical input does not permit real coercive contact.
- **Evidence:** E11; E14 (see evidence index).
- **Next obligation:** Derive admissible opportunity regimes and account for interference. Original roadmap context: Voluntary regime design, interference, realistic model family.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodels; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Coevolution.ordinary_trace_equal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L78) · [`FRT.Continuation.Coevolution.withholding_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L96) · [`FRT.Continuation.Coevolution.context_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L102) · [`FRT.Continuation.EndogenousDynamics.ordinary_all_horizons`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L17) · [`FRT.Continuation.EndogenousDynamics.withholding_contact_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L23)
- **Sources:** [EndogenousDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean) · [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [36](https://github.com/dwijayuda/frt/pull/36)

#### S14 — Does a person's assignment define their actual social exposure?

**Status:** Counterexample · **Research IDs:** SR4-02

- **Result:** Same own assignment can imply different exposure4 values; finite identified target set is image of matching candidate signatures; conditionalCount undefined at zero exposure count.
- **Lean module(s):** Research/Coevolution
- **Declaration(s):** own_assignment_not_exposure; zero_mass_undefined; mem_identified_iff
- **Assumptions:** Explicit four-agent mapping, finite candidates and decidable signature equality, supplied design list and exposure mapping; positive exposure denominator needed.
- **Counterexample / witness:** No exposure stratum estimate at zero mass; own assignment is not full network exposure.
- **Evidence:** E14 (see evidence index).
- **Next obligation:** Define interference/exposure map and actual support. Original roadmap context: Network positivity, missing network data and ethical intervention.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel and finite set; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Coevolution.own_assignment_not_exposure`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L111) · [`FRT.Continuation.Coevolution.mem_identified_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L173) · [`FRT.Continuation.Coevolution.zero_mass_undefined`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L191)
- **Sources:** [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [36](https://github.com/dwijayuda/frt/pull/36)

#### S15 — Do pairwise or marginal observations suffice for joint policy inference?

**Status:** Counterexample · **Research IDs:** SR4-03

- **Result:** Equal initial support may hide different mass; equal local marginals may hide different joint law; pointwise valid action does not imply a local uniform policy.
- **Lean module(s):** Research/Coevolution
- **Declaration(s):** initial_mass_mismatch; equal_local_opposite_joint; hidden_bit_no_local_policy; pointwise_not_uniform
- **Assumptions:** Finite named seed lists and normalized counts, same accessible local observation Unit in hidden-bit example, declared valid relation.
- **Counterexample / witness:** Aligned vs opposed draws; no Unit→Bool choice equals both hidden bits.
- **Evidence:** E14 (see evidence index).
- **Next obligation:** Verify shared joint law and accessible policy instead of only marginal support. Original roadmap context: General decentralized stochastic lifting.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodels; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Coevolution.initial_mass_mismatch`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L204) · [`FRT.Continuation.Coevolution.equal_local_opposite_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L215) · [`FRT.Continuation.Coevolution.hidden_bit_no_local_policy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L221) · [`FRT.Continuation.Coevolution.pointwise_not_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L226)
- **Sources:** [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [36](https://github.com/dwijayuda/frt/pull/36)

#### S16 — When can an observation-dependent joint stochastic model be projected safely?

**Status:** Formal · **Research IDs:** SR4-03

- **Result:** Per-draw compatible state/record projection and identical accessible choose function preserve trace; seed_law_projection proves equality for reduced seed list exactly equal to mapped full list.
- **Lean module(s):** Research/Coevolution
- **Declaration(s):** trace_projection; seed_law_projection; seed_denominator; controlled_target_not_identified
- **Assumptions:** p:X→Y, every x,a,e successor projection and record equal, same public past and D draw for choose; reduced ordered list exactly mapped full; positive full length for denominator. General law equality up to permutation needs further argument.
- **Counterexample / witness:** Equal support with different multiplicities or inaccessible private policy fails; controlled_target_not_identified separately rules out decoder for equal permitted laws and distinct targets.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Prove actual composition and normalized pushforward/refinement beyond ordered-list version. Original roadmap context: Arbitrary kernels and bidirectional decentralized refinement.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact restricted projection; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Coevolution.trace_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L244) · [`FRT.Continuation.Coevolution.seed_law_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265) · [`FRT.Continuation.Coevolution.seed_denominator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L285) · [`FRT.Continuation.Coevolution.controlled_target_not_identified`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L297)
- **Sources:** [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [36](https://github.com/dwijayuda/frt/pull/36)

#### S17 — What do the finite binary effect-count and recurrence bounds establish?

**Status:** Formal · **Research IDs:** ED02–ED03

- **Result:** Four nonnegative factual-cell counts yield sharp integer net-effect count interval under freely allocated unobserved binary potential counts; a separate recurrence theorem gives invariant distance envelope.
- **Lean module(s):** Research/EndogenousDynamics
- **Declaration(s):** effect_count_iff; robust_envelope
- **Assumptions:** n00,n01,n10,n11≥0 and independent integer b/h counts in specified ranges; interpret as causal count only with consistency and complete cohort model. Envelope positive scale, initial distance≤bound, step inequality and gain×bound+shock≤scale×bound at every t.
- **Counterexample / witness:** No single theorem proves general causal bounds under endogenous network exposure; no independent proof of actual dynamical recurrence for humans.
- **Evidence:** E14 (see evidence index).
- **Next obligation:** Check causal estimand/measurement and separately derive recurrence from proposed mechanism. Original roadmap context: Interference, selection, uncertainty and external validity.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact separate bounds; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.EndogenousDynamics.effect_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L29) · [`FRT.Continuation.EndogenousDynamics.robust_envelope`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L51)
- **Sources:** [EndogenousDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

### Growth

#### G01 — Can independent goals each be possible but jointly impossible?

**Status:** Formal · **Research IDs:** FC01–FC02

- **Result:** Individually attainable goal predicates bundle on a finite covered agent list iff reached profiles are closed under single-agent replacement, with nonempty reached set.
- **Lean module(s):** Research/ProjectCapabilities
- **Declaration(s):** bundle_on; all_goals_joint_iff; two_tasks_require_two_credits
- **Assumptions:** Dependent Profile Outcome, reached predicate, DecidableEq Agent, finite complete list, nonempty/base reached and each individual witness; replacement closure is substantive.
- **Counterexample / witness:** Shared-credit example violates closure; a joint profile corresponds to a joint history only when reached defined by attainable histories.
- **Evidence:** E12; E15 (see evidence index).
- **Next obligation:** Prove closure or joint obstruction in actual shared-resource/consent model. Original roadmap context: Multiple beneficiaries and resource/time interactions.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact conditional bundling; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Capabilities.bundle_on`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L27) · [`FRT.Continuation.Capabilities.all_goals_joint_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L49) · [`FRT.Continuation.Scheduling.two_tasks_require_two_credits`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L80)
- **Sources:** [ProjectCapabilities.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### G02 — Can practicing a relationship skill transfer to another context?

**Status:** Formal · **Research IDs:** LT01–LT03

- **Result:** Training lookup returns latest admitted feedback; matched initial/address-specific feedback gives same rehearsal response; stable request interpretation and current allowed flag imply transfer of specified learned response.
- **Lean module(s):** Research/PracticeTransfer
- **Declaration(s):** train_lookup; rehearsal_agreement; transfer_under_stable_interpretation; response_permitted; denied_response
- **Assumptions:** Rule address function, Memory, finite lessons, latest feedback; same addresses' feedback/initial entry, same allowed; transfer requires matched request, confirmed project and later feedback none or same, allowed true.
- **Counterexample / witness:** Denied response returns none. Cue shortcuts/negative transfer are model fixtures, not evidence skill transfers in real relationships.
- **Evidence:** E15 (see evidence index).
- **Next obligation:** Define feedback validity, changing interpretation and independently permitted practice. Original roadmap context: Test real learning and transfer, not simulated performance.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact conditional transfer; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.PracticeTransfer.train_lookup`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L47) · [`FRT.Continuation.PracticeTransfer.response_permitted`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L62) · [`FRT.Continuation.PracticeTransfer.denied_response`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L68) · [`FRT.Continuation.PracticeTransfer.rehearsal_agreement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L85) · [`FRT.Continuation.PracticeTransfer.transfer_under_stable_interpretation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L109)
- **Sources:** [PracticeTransfer.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### G03 — Can capabilities persist beyond relationship exit?

**Status:** Formal · **Research IDs:** PC01–PC06

- **Result:** Affordable preparation iff all missing required skills offered/in catalog and minimal required plan cost within budget; alternatives can be selected. Exit/revoke alter route permission separately from skill possession.
- **Lean module(s):** Research/PortableCapability
- **Declaration(s):** canPrepare_iff; canPrepare_alternative_methods; runnable_after_exit_iff; runnable_after_revoke_iff; runnable_of_more_skills; canPrepare_permitted_routes
- **Assumptions:** PracticeMenu finite catalog with declared Nat price (list multiplicities matter), possessed/offered predicates, Covers all required skills. Route nonempty authorized participants and required skills; unchanged auth for monotonicity under more skills.
- **Counterexample / witness:** Exit removes routes needing former participant; same-scope revoke affects those routes, not unrelated ones. No guaranteed future opportunity or achieved goal.
- **Evidence:** E15 (see evidence index).
- **Next obligation:** Audit catalog coverage, actual acquired skills and each later permission scenario. Original roadmap context: Real skill transfer, resource portability and multiple projects.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact conditional preparation and route permission; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.PortableCapability.canPrepare_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L68) · [`FRT.Continuation.PortableCapability.canPrepare_alternative_methods`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L120) · [`FRT.Continuation.PortableCapability.runnable_after_exit_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L175) · [`FRT.Continuation.PortableCapability.runnable_after_revoke_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L197) · [`FRT.Continuation.PortableCapability.runnable_of_more_skills`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L225) · [`FRT.Continuation.PortableCapability.canPrepare_permitted_routes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L266)
- **Sources:** [PortableCapability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### G04 — Does providing help guarantee the recipient's independent achievement?

**Status:** Candidate · **Research IDs:** SR5

- **Result:** At pinned SR5 source, support or duty request leaves modeled project ledger unchanged. Not proof that help cannot benefit or cause later achievement.
- **Lean module(s):** Research/LifecycleMaterial
- **Declaration(s):** support_not_achievement; duty_not_achievement
- **Assumptions:** Lifecycle.Material.Config/State, action exactly support slot or duty slot; attempt semantics separates project update. Candidate code not verified by SR4 logs.
- **Counterexample / witness:** Source theorem text only; delivery and achievement are distinct ledger operations, not a measured null effect.
- **Evidence:** E15 (see evidence index).
- **Next obligation:** Require SR5 exact-head build, complete material correspondence and independent project outcome model. Original roadmap context: Finish exact-head Lean, material parity and multi-slot gates.
- **Verification:** Historical unaccepted SR5 source text only; not in SR4 verified import graph.
- **Applicability review:** Unaccepted candidate; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Lifecycle.Material.support_not_achievement`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L154) · [`FRT.Continuation.Lifecycle.Material.duty_not_achievement`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L162)
- **Sources:** [LifecycleMaterial.lean](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean) · [FRT-SR5-REPORT.md](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/docs/FRT-SR5-REPORT.md)

#### G05 — Can relationship exit coexist with independent duties and other roles?

**Status:** Candidate · **Research IDs:** SR5

- **Result:** Pinned SR5 source specifies either live participant may close current episode; episode writes preserve network/duties/book/projects and role edits preserve episodes; named role edit/episode step commute.
- **Lean module(s):** Research/Lifecycle
- **Declaration(s):** left_closes; right_closes; episode_frame; role_episode_frame; role_step_commutes (candidate)
- **Assumptions:** Trusted Catalog/Pair, actor identity, live current phase, declared localStep/stepAt and scopedStep; role edit permission function; only named operation frame.
- **Counterexample / witness:** Source-only closure and frame, not unrestricted overlapping material operations, exclusive commitments, or automatic childcare obligation.
- **Evidence:** E10; E15 (see evidence index).
- **Next obligation:** Require SR5 exact-head acceptance, multi-slot/catalog/withdrawal ordering and independent duty scope validation. Original roadmap context: Unknown slot, overlapping roles, disjoint writes, exclusivity and embedding.
- **Verification:** Historical unaccepted SR5 source text only; not in SR4 verified import graph.
- **Applicability review:** Unaccepted candidate; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Lifecycle.left_closes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L49) · [`FRT.Continuation.Lifecycle.right_closes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L55) · [`FRT.Continuation.Lifecycle.episode_frame`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L168) · [`FRT.Continuation.Lifecycle.role_episode_frame`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L190) · [`FRT.Continuation.Lifecycle.role_step_commutes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L472)
- **Sources:** [Lifecycle.lean](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean) · [FRT-SR5-REPORT.md](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/docs/FRT-SR5-REPORT.md)

#### G06 — Can stale scope controls ever reauthorize a new episode?

**Status:** Candidate · **Research IDs:** SR5

- **Result:** Pinned SR5 source states freshAuth satisfies FutureClear, histories preserve it if initially true, and old episode or control IDs are inert within declared history model.
- **Lean module(s):** Research/Lifecycle
- **Declaration(s):** fresh_auth_clear; history_clear; history_old_episode_inert; history_old_control_inert (candidate)
- **Assumptions:** Trusted catalog, current slot/incarnation and watermark, initial FutureClear, serialized Input history and role permit; old eventId≤closedThrough or old key id≤closedThrough.
- **Counterexample / witness:** Candidate lexical declarations not verified in SR4 import graph; no claim authentication of external records.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Require accepted SR5 exact-head checks and full unknown-slot/stale-control/multi-slot review. Original roadmap context: Finish exact-head audit, history oracle, withdrawal order and catalog check.
- **Verification:** Historical unaccepted SR5 source text only; not in SR4 verified import graph.
- **Applicability review:** Unaccepted candidate; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Lifecycle.fresh_auth_clear`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L314) · [`FRT.Continuation.Lifecycle.history_clear`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L438) · [`FRT.Continuation.Lifecycle.history_old_episode_inert`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L446) · [`FRT.Continuation.Lifecycle.history_old_control_inert`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L454)
- **Sources:** [Lifecycle.lean](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean) · [FRT-SR5-REPORT.md](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/docs/FRT-SR5-REPORT.md)

### Love and ethics

#### L01 — Does costly helping establish genuine concern?

**Status:** Counterexample · **Research IDs:** CF01–CF03

- **Result:** Weak threshold choices constrain total score; two motive models with direct concern 2 vs matching private return 2 give identical ordinary compatibility; setting private return zero separates named cost-1 case.
- **Lean module(s):** Research/ConcernIdentification
- **Declaration(s):** within_scoreBounds; same_ordinary_responses; zero_private_return_separates
- **Assumptions:** Both help and decline feasible, known cost and gain, same score within block; weak inequality allows tie both ways; Motive.score direct gain term plus privateReturn, stipulated exclusion.
- **Counterexample / witness:** No sincerity diagnosis from costly help; separating condition may be impossible to justify in actual setting.
- **Evidence:** E16 (see evidence index).
- **Next obligation:** Establish credible gain contrast, menu, private-return restrictions without coercion. Original roadmap context: Measure private reward and beliefs; independent ethically valid contrast.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Countermodel and exact filter; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Concern.within_scoreBounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L36) · [`FRT.Continuation.Concern.same_ordinary_responses`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L93) · [`FRT.Continuation.Concern.zero_private_return_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L101)
- **Sources:** [ConcernIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### L02 — Can concern be bounded without knowing every motive?

**Status:** Formal · **Research IDs:** CF02

- **Result:** ResponseBounds gives exact signed direct responsiveness set from before/after score boxes and additive nuisance drift, or none if either box infeasible.
- **Lean module(s):** Research/ConcernIdentification
- **Declaration(s):** responseBounds_exact
- **Assumptions:** Same prior Int interval, finite compatible weak threshold responses, stable total scores within blocks, drift Nat, difference minus responsiveness in [−drift,drift].
- **Counterexample / witness:** Widened interval may contain zero; no guarantee sign or universal concern scale without justified drift.
- **Evidence:** E16 (see evidence index).
- **Next obligation:** Calibrate cost/gain scales, preserve refusals/missingness outside response type. Original roadmap context: Validate bounds; no sincerity score or moral diagnosis.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact conditional integer set; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Concern.responseBounds_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L72)
- **Sources:** [ConcernIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### L03 — Can error in reported choices undermine motive inference?

**Status:** Formal · **Research IDs:** CF04–CF05

- **Result:** Minimum flips equal violations at fixed score; score cells and union of response intervals give exact set under one pooled label-flip budget and drift; zero budget recovers error-free feasibility.
- **Lean module(s):** Research/ConcernRecordError
- **Declaration(s):** repair_at_violations; Repair.violations_le; scoreCells_exact; responsesWithErrors_exact; feasibleWithErrors_zero_iff
- **Assumptions:** Finite response labels with known costs, common prior, fixed threshold compatibility, pooled count budget across before/after, nonnegative drift; labels not arbitrary missing data.
- **Counterexample / witness:** Contradictory labels can require repairs; budget not estimated by theorem.
- **Evidence:** E6; E16 (see evidence index).
- **Next obligation:** Justify label-error process and missingness separately. Original roadmap context: Empirically quantify errors and alternative motive models.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact error-sensitive set; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.Concern.repair_at_violations`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L30) · [`FRT.Continuation.Concern.Repair.violations_le`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L40) · [`FRT.Continuation.Concern.scoreCells_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L90) · [`FRT.Continuation.Concern.responsesWithErrors_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L131) · [`FRT.Continuation.Concern.feasibleWithErrors_zero_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L163)
- **Sources:** [ConcernRecordError.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### L04 — Can multiple consistent moral perspectives conflict collectively?

**Status:** Formal · **Research IDs:** PA01–PA02

- **Result:** Strict transitive extension preserving every cited priority exists iff no directed cycle; finite nonempty eligible menu has retained options under no one-way incoming reachability. Only acyclic case reduces to no incoming edge.
- **Lean module(s):** Research/PluralAgency
- **Declaration(s):** preservesAll_iff_no_cycle; retained_exists; retained_iff_no_incoming
- **Assumptions:** Priority relation, Chain transitive closure, PreservesAll irreflexive transitive extension (not total); onMenu restricts edges; Retained rejects one-way incoming path, not every incoming edge in cycles.
- **Counterexample / witness:** Three-edge cycle obstructs strict preservation while source components can remain retained; no moral verdict or universal scalar.
- **Evidence:** E17 (see evidence index).
- **Next obligation:** Define cited priorities and eligible actions independently; study incomplete/conflicting accounts. Original roadmap context: Plural normative sources, empirical reasons, deliberation not prescription.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact qualitative ranking results; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.PluralAgency.preservesAll_iff_no_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L53) · [`FRT.Continuation.PluralAgency.retained_exists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L102) · [`FRT.Continuation.PluralAgency.retained_iff_no_incoming`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L111)
- **Sources:** [PluralAgency.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

#### L05 — Can complete factual knowledge resolve all accounts of love?

**Status:** Counterexample · **Research IDs:** PA03

- **Result:** Robust knowledge across nonempty live interpretations iff each live interpretation is known in original factual model; complete facts alone need not determine normative account.
- **Lean module(s):** Research/PluralAgency
- **Declaration(s):** robust_knowledge_iff
- **Assumptions:** withInterpretations uses Cartesian factual histories×live views, same record ignores interpretation, independent admissibility of history/view; nonempty live set; actual admissibility for factivity.
- **Counterexample / witness:** Same fact can satisfy one account and not another in stipulated example; no definition of genuine love.
- **Evidence:** E17 (see evidence index).
- **Next obligation:** Specify account selection and normative evidence separately from factual records. Original roadmap context: SR6 refine candidate accounts without declaring universal definition.
- **Verification:** Accepted SR4 model result; source and qualified-name/axiom crosswalk checked; conditional source-level interpretation reviewed.
- **Applicability review:** Exact cross-account equivalence; [individual premise review](registry-audit/SEMANTIC-D-L.md).
- **Qualified declaration sources:** [`FRT.Continuation.PluralAgency.robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134)
- **Sources:** [PluralAgency.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · [THEOREMS.md](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/docs/THEOREMS.md)

### Voluntary regimes

#### V01 — Does forced-action equivalence imply voluntary-interaction equivalence?

**Status:** Analytical · **Research IDs:** Reassessment II C8; VR1

- **Result:** Forced action-law equivalence need not preserve outcomes under private-information participation. VR1 factorization instead applies to a kernel over offered opportunities plus voluntary responses.
- **Lean module(s):** Stochastic/Controlled; Research/LocalStochastic
- **Declaration(s):** Related: adaptive_equivalence; localMove_norm (not VR1 theorem)
- **Assumptions:** Common public-prefix offer policy, normalized joint opportunity/uptake/record transitions, explicit local private decisions, scope and feasible stock; common policy factor only after uptake is included in response kernel.
- **Counterexample / witness:** C8 private-uptake counterexample; adaptive_equivalence and localMove_norm prove related formal subclaims, not the full guarded VR1 bridge.
- **Evidence:** E14; E18 (see evidence index).
- **Next obligation:** Prove actual protocol adapter with local information and authorization. Original roadmap context: Formal bridge from forced labels to actual permitted offer/uptake.
- **Verification:** Pinned analytical/synthetic result; no Lean theorem establishing this target.
- **Applicability review:** Analytical bridge and counterexample; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.Probabilistic.localMove_norm`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L50) · [`FRT.adaptive_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L178)
- **Sources:** [Controlled.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean) · [LocalStochastic.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean) · [FRT-SCIENTIFIC-REASSESSMENT-III.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-III.md) · [FRT-VRI-III-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-III-EXACT-CHECKS.js)

#### V02 — Can randomized invitations identify effects of actual interaction?

**Status:** Analytical · **Research IDs:** Reassessment II C9; VR2

- **Result:** Randomized offers do not generally identify forced contact effects. With p=P(G=1)>0, b=E[Y0], a=E[G Y1], VR2 sharp principal offer-effect interval is [(a−min(p,b))/p,(a−max(0,b−(1−p)))/p].
- **Lean module(s):** —
- **Declaration(s):** No VR2 Lean declaration
- **Assumptions:** Binary potential uptake/outcomes, one-sided D(0)=0,D(1)=G, randomization independent of type, positive arms, consistency, outcomes observed even for decliners when permitted; saturated coupling, no exclusion.
- **Counterexample / witness:** C9 same offer data with distinct full-population contact contrast; principal offer effect not contact effect. p=0 undefined; finite uniform type set may yield discrete ratios.
- **Evidence:** E18 (see evidence index).
- **Next obligation:** Formalize bounds and distinguish offer, uptake, exclusion and ethically defined outcome. Original roadmap context: Separate invitation, actual contact, direct effects and consented outcome data.
- **Verification:** Pinned analytical/synthetic result; no Lean theorem establishing this target.
- **Applicability review:** Analytical sharp offer bound; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-III.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-III.md) · [FRT-VRI-III-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-III-EXACT-CHECKS.js)

#### V03 — Can a shared authorization prefix tighten principal-stratum bounds?

**Status:** Analytical · **Research IDs:** VR3

- **Result:** Shared eligibility cap m gives overlap s∈[max(0,p0+p1−m),min(p0,p1)]. At fixed s>0, theta bounds are [max(0,q1−p1+s)−min(q0,s)]/s and [min(q1,s)−max(0,q0−p0+s)]/s; global endpoints at positive lower overlap.
- **Lean module(s):** —
- **Declaration(s):** No VR3 Lean declaration
- **Assumptions:** D_j≤E for same pre-divergence prefix, accurate authorized p_j,q_j,m, unrestricted joint coupling of binary uptake and free outcome labels among successes; feasible marginals.
- **Counterexample / witness:** If lower overlap=0, undefined target possible and positive-overlap union/limits needed; no smallest positive real s necessarily exists. If min(p0,p1)=0 no both stratum. Saturated sharpness may not survive actual guards.
- **Evidence:** E18 (see evidence index).
- **Next obligation:** Derive shared eligibility from actual scope histories, prove witness lifting. Original roadmap context: Prove prefix eligibility from actual scopes; determine sharpness under full protocol.
- **Verification:** Pinned analytical/synthetic result; no Lean theorem establishing this target.
- **Applicability review:** Analytical sharp saturated set; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-III.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-III.md) · [FRT-VRI-III-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-III-EXACT-CHECKS.js)

#### V04 — Can a full response-tree model yield sharp identified sets?

**Status:** Analytical · **Research IDs:** VR4

- **Result:** Finite admissible response-tree mixture yields sharp linear target min/max over nonempty normalized Ax=b,x≥0, with matching primal/dual certificate; conditional ratios need separately justified positive denominator.
- **Lean module(s):** —
- **Declaration(s):** No VR4 Lean declaration
- **Assumptions:** Finite full deterministic type enumeration, local nonanticipating strategy and actual resource/permission constraints, common mixture independent of randomized regime, known observation likelihood columns. Arbitrary mixture correlations; independence restrictions can be nonlinear.
- **Counterexample / witness:** Empty polytope indicates incompatible assumptions/data, not no relationship. Pairwise traces may not extend globally; no proof type catalog complete.
- **Evidence:** E18; E19 (see evidence index).
- **Next obligation:** Certified generation, exact rational certificate checker and constrained-model sharpness. Original roadmap context: Certified generation from actual protocol and exact rational checker.
- **Verification:** Pinned analytical/synthetic result; no Lean theorem establishing this target.
- **Applicability review:** Analytical conditional LP; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-III.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-III.md) · [FRT-VRI-III-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-III-EXACT-CHECKS.js)

#### V05 — Can a third regime identify overlap between two voluntary allocation regimes?

**Status:** Analytical · **Research IDs:** VR5

- **Result:** Three exact-one pair-allocation regimes give D2=D0 XOR D1, hence both-success overlap s=(p0+p1−p2)/2; free binary network outcomes yield VR3 effect bounds at this s.
- **Lean module(s):** —
- **Declaration(s):** No VR5 Lean declaration
- **Assumptions:** Whole network as unit, shared E, common local information/request-with-grant bits across contexts, randomized positive arms, no unmodeled grant change before allocation, reset stock across counterfactuals only, collision rejects both, feasible triangle marginals; balanced receipt orientation for stated sharpness with receipts.
- **Counterexample / witness:** Even-parity patterns 000,110,101,011; not necessarily same individual winning twice. Outcome labels must be free conditional on type; zero s undefined. OR or revealed rival can break parity.
- **Evidence:** E18; E19 (see evidence index).
- **Next obligation:** Derive parity from real guarded allocation and prove lifting under actual scopes and outcome constraints. Original roadmap context: Formalize actual scope/local-policy adapter and test altered allocation rules.
- **Verification:** Pinned analytical/synthetic result; no Lean theorem establishing this target.
- **Applicability review:** Analytical restricted parity; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-IV.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-IV.md) · [FRT-VRI-IV-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-IV-EXACT-CHECKS.js)

#### V06 — Are all pairwise compatible receipts jointly realizable?

**Status:** Analytical · **Research IDs:** VR6

- **Result:** M0 ordinary, M1 common E, M2a independent pair couplings, M2b single triple distribution with pairwise oriented receipt compatibility, and M3 shared full response tree differ; example strictly sharpens overlap and effect sign under M3.
- **Lean module(s):** —
- **Declaration(s):** No VR6 Lean declaration
- **Assumptions:** VR5 conditions, balanced oriented receipt marginals, saturated mixtures and free outcomes; M2b upper s≤m−p2; M2a no joint triple assumed.
- **Counterexample / witness:** One oriented success with two zeros extends pairwise but not globally; observing only D bits loses oriented-clique improvement. M1/M2a can coincide; not every adjacent inequality strict.
- **Evidence:** E19 (see evidence index).
- **Next obligation:** Prove actual global response-tree compatibility, not just pairwise consistency. Original roadmap context: Derive general certified separation from actual event graphs.
- **Verification:** Pinned analytical/synthetic result; no Lean theorem establishing this target.
- **Applicability review:** Analytical strict relaxation example; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-IV.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-IV.md) · [FRT-VRI-IV-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-IV-EXACT-CHECKS.js)

#### V07 — How sensitive are sharp conclusions to changing local strategies across regimes?

**Status:** Analytical · **Research IDs:** VR7

- **Result:** For a saturated odd-parity mass budget delta, overlap lies between max(0,p0+p1−m,(p0+p1−p2−delta)/2) and min(p0,p1,(p0+p1−p2+delta)/2), adding m−p2 for clique.
- **Lean module(s):** —
- **Declaration(s):** No VR7 Lean declaration
- **Assumptions:** Common eligibility and receipt protocol maintained, unrestricted allowed patterns (111 excluded for clique), unconditional parity defect mass ≤delta, balanced orientation/free outcome labels as needed, positive overlap for effect.
- **Counterexample / witness:** A fraction of strategy violations can imply parity-defect bound but converse need not hold. Synthetic positive sign lost at .10, not a human threshold or measured violation rate.
- **Evidence:** E19 (see evidence index).
- **Next obligation:** Justify sensitivity model; check closures/eligibility, history and outcome constraints. Original roadmap context: Calibrate/justify defect restrictions; extend closure and grant history constraints.
- **Verification:** Pinned analytical/synthetic result; no Lean theorem establishing this target.
- **Applicability review:** Analytical sensitivity bound; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-IV.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-IV.md) · [FRT-VRI-IV-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-IV-EXACT-CHECKS.js)

#### V08 — Can global response trees be decomposed into local bags?

**Status:** Analytical · **Research IDs:** VR8

- **Result:** A finite running-intersection tree of feasible bag laws with identical full separator marginals admits a global law preserving bag-local means and positive-denominator ratios of such sums.
- **Lean module(s):** —
- **Declaration(s):** No VR8 Lean declaration
- **Assumptions:** Bags contain complete relevant variables, tree and running intersection, every global constraint in a bag, normalized laws, full separator agreement, arbitrary dependence allowed; zero mass separators never sampled.
- **Counterexample / witness:** Observable-only separators and loopy graphs can fail; required cross-bag independence or cross-bag target may need full model. Not general computational complexity result.
- **Evidence:** E19 (see evidence index).
- **Next obligation:** Prove decomposition/extraction from actual FRT protocol and checker. Original roadmap context: Certified decomposition and complexity for actual FRT protocols.
- **Verification:** Pinned analytical/synthetic result; no Lean theorem establishing this target.
- **Applicability review:** Analytical conditional gluing; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Sources:** [FRT-SCIENTIFIC-REASSESSMENT-IV.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-IV.md) · [FRT-VRI-IV-EXACT-CHECKS.js](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-VRI-IV-EXACT-CHECKS.js)

### Open research

#### O01 — What causes a particular person to fall in love?

**Status:** Open · **Research IDs:** SR6; ER

- **Result:** No validated causal or person-specific model for falling in love; the formal results establish only rival-model ambiguity.
- **Lean module(s):** Research/Communication; Research/EvaluatorDynamics
- **Declaration(s):** Related: opposed_attraction_same_adaptive_evidence; mechanisms_choice_equivalent
- **Assumptions:** Define love/attraction construct, target population and causal regime; K09 matched observable-factor rivals and P07 belief/evaluator ambiguity assume stipulated updates.
- **Counterexample / witness:** Equal evidence despite opposed attraction is a countermodel, not a forecast of anyone's feelings.
- **Evidence:** E2; E3; E5 (see evidence index).
- **Next obligation:** Develop distinguishable rival mechanisms with ethical, independently calibrated measures. Original roadmap context: Rival model comparisons, preregistration and ethically obtained longitudinal data.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.Communication.opposed_attraction_same_adaptive_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L101) · [`FRT.Continuation.mechanisms_choice_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L58)
- **Sources:** [Communication.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean) · [EvaluatorDynamics.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O02 — Does continued effort improve the chance of voluntary relationship formation?

**Status:** Open · **Research IDs:** SR5-C; SR6; ER

- **Result:** No causal guarantee that continued effort increases relationship formation or an optimal effort prescription.
- **Lean module(s):** Research/Stopping; Research/PortableCapability
- **Declaration(s):** Related: revoke_at_execution_aborts; canPrepare_permitted_routes
- **Assumptions:** Separate effort, opportunities, independent goals, feasible actions and current scope. G03 preparation scenarios and D07 revoke-abort are restricted protocol results.
- **Counterexample / witness:** Feasible preparation may not produce permission or joint success; refusal must remain effective.
- **Evidence:** E3; E15 (see evidence index).
- **Next obligation:** Define consent-respecting opportunity effects and individual development, not persuasion policy. Original roadmap context: Ethically bounded effort models; never equate refusal with optimization obstacle.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.PortableCapability.canPrepare_permitted_routes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L266) · [`FRT.Continuation.RelationalKernel.revoke_at_execution_aborts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L249)
- **Sources:** [Stopping.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean) · [PortableCapability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O03 — Can two people intentionally become more compatible over time?

**Status:** Open · **Research IDs:** SR5; SR6; ER

- **Result:** Toy transformations and capability bounds allow possibilities but do not establish joint intentional compatibility improvement in people.
- **Lean module(s):** Research/ProjectCapabilities; Research/Multidimensional
- **Declaration(s):** Related: all_goals_joint_iff; bounded_drift_iff
- **Assumptions:** Comparable repeated measures, independently selected goals and voluntary participation; P10 assumes valid intervals/drift, G01 replacement closure not generally satisfied.
- **Counterexample / witness:** Individual capability attainable does not imply joint profile attainable.
- **Evidence:** E5; E15 (see evidence index).
- **Next obligation:** Specify compatibility dimensions and joint resource/permission constraints; test rival mechanisms. Original roadmap context: Competing development mechanisms and longitudinal evidence.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.Attributes.bounded_drift_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L218) · [`FRT.Continuation.Capabilities.all_goals_joint_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L49)
- **Sources:** [ProjectCapabilities.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean) · [Multidimensional.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O04 — What predicts long-term satisfaction, commitment and separation?

**Status:** Open · **Research IDs:** SR5; ER

- **Result:** No validated human model forecasting long-term satisfaction, commitment or separation.
- **Lean module(s):** Research/Preference; Research/RelationshipEpisodes
- **Declaration(s):** Related: endorsement_can_reverse; unilateral_close
- **Assumptions:** Separate satisfaction, declared plan endorsement, actual episode, choices and stress/context, longitudinal measures and target population.
- **Counterexample / witness:** P04 changing acceptable predicate and A04 protocol closure are not empirical predictors.
- **Evidence:** E3; E7 (see evidence index).
- **Next obligation:** Preregister longitudinal competing models, calibration and out-of-sample tests. Original roadmap context: Compare existing VSA/investment and predictive baselines.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.endorsement_can_reverse`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L62) · [`FRT.Continuation.RelationshipEpisodes.unilateral_close`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L73)
- **Sources:** [Preference.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean) · [RelationshipEpisodes.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O05 — How do family, religious institutions and cultural norms causally affect relationships?

**Status:** Open · **Research IDs:** SR3–SR7; ER

- **Result:** Roles and norms can be represented separately, but cultural, religious or family effects on real relationships are not identified.
- **Lean module(s):** Research/SocialRoles; Research/SocialNorms
- **Declaration(s):** Related: allowed_exact; same_compliance_opposite_endorsement
- **Assumptions:** Typed network, explicit stakeholder/authority catalog, actual institutional context and exposure; S06 stipulated compliance and private endorsement.
- **Counterexample / witness:** Conformity can be observationally ambiguous; declared authority is normative, not inferred from involvement.
- **Evidence:** E11; E13; E20 (see evidence index).
- **Next obligation:** Population-specific measurement and causal designs; compare authority legitimacy without universal claims. Original roadmap context: Cross-cultural measurement invariance and credible causal designs.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.SocialNorms.same_compliance_opposite_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L167) · [`FRT.Continuation.SocialRoles.Contract.allowed_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L172)
- **Sources:** [SocialRoles.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · [SocialNorms.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O06 — Can hypergamy, assortative mating or alternative-partner choice be explained causally?

**Status:** Open · **Research IDs:** SR2–SR4; ER

- **Result:** Aggregate formation and matching records alone do not determine underlying directional preferences, exposure or causal sorting.
- **Lean module(s):** Research/MarketIdentification; Research/ReciprocalSelection
- **Declaration(s):** Related: no_sign_decoder; opportunity_preference_edge_equivalence
- **Assumptions:** S10 positive exposure denominators and valid counts; S11 restricted feasible-edge masks/common capacity; population-specific categories and alternatives.
- **Counterexample / witness:** Opposite conditional formation contrasts share aggregate observation, not a universal gender or hypergamy finding.
- **Evidence:** E2; E8; E20 (see evidence index).
- **Next obligation:** Collect justified exposure/availability measures and compare selection mechanisms. Original roadmap context: Benchmark selection/exposure models, context-specific measures.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.MarketIdentification.no_sign_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L54) · [`FRT.Continuation.ReciprocalSelection.opportunity_preference_edge_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L74)
- **Sources:** [MarketIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean) · [ReciprocalSelection.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O07 — What is genuine love, and can it be measured universally?

**Status:** Open · **Research IDs:** SR6

- **Result:** No universal measure or definition of genuine love. CF score sets and plural accounts are restricted subclaims.
- **Lean module(s):** Research/ConcernIdentification; Research/PluralAgency
- **Declaration(s):** Related: responseBounds_exact; robust_knowledge_iff
- **Assumptions:** Known costs, weak threshold choices, credible gain contrasts, bounded private payoff drift; nonempty fixed account set and declared interpretation.
- **Counterexample / witness:** Same costly choices can arise from different motive scores; factual equality does not imply normative agreement.
- **Evidence:** E16; E17 (see evidence index).
- **Next obligation:** Compare explicitly defined accounts and operational measures; avoid sincerity diagnosis. Original roadmap context: Clarify normative vs descriptive constructs and alternative accounts.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.Concern.responseBounds_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L72) · [`FRT.Continuation.PluralAgency.robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134)
- **Sources:** [ConcernIdentification.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean) · [PluralAgency.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O08 — Can forgiveness or repair be distinguished from reconciliation and obligation?

**Status:** Open · **Research IDs:** SR6

- **Result:** No general verified theory of forgiveness or repair; closure and independent permission are modeled separately.
- **Lean module(s):** Research/RelationshipEpisodes; Research/PluralAgency
- **Declaration(s):** Related: guarded_close_without_contact; retained_exists
- **Assumptions:** Separate harm, repair, acknowledgment, endorsement, contact scope and duty; L04 priority graph and A04 live-episode closure have distinct assumptions.
- **Counterexample / witness:** Guarded close without contact is formal; forgiveness without reconciliation is a conceptual possibility, not a proved behavioral theorem.
- **Evidence:** E3; E17 (see evidence index).
- **Next obligation:** Model independent repair obligations and refusal; empirical/ethical review. Original roadmap context: Formalize competing repair practices and independently authorized options.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.PluralAgency.retained_exists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L102) · [`FRT.Continuation.RelationshipEpisodes.guarded_close_without_contact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L183)
- **Sources:** [RelationshipEpisodes.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean) · [PluralAgency.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O09 — What constitutes flourishing and moral development through relationships?

**Status:** Open · **Research IDs:** SR6; ER

- **Result:** Capability and plural-interpretation lemmas do not define or measure flourishing.
- **Lean module(s):** Research/PortableCapability; Research/PluralAgency
- **Declaration(s):** Related: runnable_of_more_skills; robust_knowledge_iff
- **Assumptions:** Independent agent-chosen goals, skill catalog and permission; G03 monotonic runnable assumes fixed auth, L05 live accounts fixed.
- **Counterexample / witness:** More skills can preserve modeled routes without guaranteeing valued outcomes or wellbeing.
- **Evidence:** E15; E17 (see evidence index).
- **Next obligation:** Define plural outcomes, autonomy and welfare measures with independent validation. Original roadmap context: Plural account comparison and meaningful human outcome measures.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.PluralAgency.robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134) · [`FRT.Continuation.PortableCapability.runnable_of_more_skills`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L225)
- **Sources:** [PortableCapability.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean) · [PluralAgency.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O10 — How do people recover and maintain networks after separation?

**Status:** Open · **Research IDs:** SR5; ER

- **Result:** No validated recovery trajectory after separation or prescribed stages.
- **Lean module(s):** Research/PersistenceExit; Research/Lifecycle
- **Declaration(s):** Related accepted: live_episode_closes_without_resources; candidate lifecycle separate
- **Assumptions:** Separate affect, social ties, actual residence, episode status, independent duties and safety; A05 leave protocol separates closure and physical feasibility.
- **Counterexample / witness:** Closing a modeled episode need not imply safe relocation or disappearing support network.
- **Evidence:** E10; E15 (see evidence index).
- **Next obligation:** Longitudinal noncoercive recovery measurement and safety-aware contextual model. Original roadmap context: Complete SR5 then longitudinal diverse population studies.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.PersistenceExit.live_episode_closes_without_resources`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L91)
- **Sources:** [PersistenceExit.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean) · [Lifecycle.lean](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O11 — Can all existing formal mechanisms compose without losing guarantees?

**Status:** Open · **Research IDs:** SR5-C; SR7a

- **Result:** General composition of all FRT mechanisms is unproved; S16 ordered-list projection and A02 guard are restricted bridges.
- **Lean module(s):** Research/Coevolution; Research/Unified
- **Declaration(s):** Related: trace_projection; seed_law_projection; allowed_iff
- **Assumptions:** Compatible initialization, exact joint successor/record maps, common accessible policy and shared joint seed law, write frames, permissions and resources.
- **Counterexample / witness:** Shared credits, correlated draws and hidden information obstruct naive composition.
- **Evidence:** E0; E19 (see evidence index).
- **Next obligation:** Prove actual end-to-end embeddings, policy lifting, resource and scope invariants in authorized stage. Original roadmap context: Actual embeddings and forward/backward lifting; prove invariant preservation.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.Coevolution.trace_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L244) · [`FRT.Continuation.Coevolution.seed_law_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265) · [`FRT.Continuation.RelationalKernel.allowed_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L57)
- **Sources:** [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [Unified.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O12 — Does the playable Town faithfully implement all FRT mathematics?

**Status:** Open · **Research IDs:** SR7b

- **Result:** Finite Lean/Python/TypeScript/browser fixture parity and selected lemmas do not establish complete Town semantic correspondence.
- **Lean module(s):** Research/AutonomousTown; Research/LivingWorld
- **Declaration(s):** Related: retainFor_exact; spend_conserves; refusal_blocks_formation
- **Assumptions:** Versioned simulator, defined observables, audience filter/cap and declared accounting/forming semantics; synthetic scenarios, no human parameter validation.
- **Counterexample / witness:** Equal tested traces do not prove every state, scheduler or rendering behavior.
- **Evidence:** E0 (see evidence index).
- **Next obligation:** Specify refinement relation and prove correspondence or certify exhaustive finite scope. Original roadmap context: Formal reference event schema, cross-language correspondence, renderer invariance.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.AutonomousTown.retainFor_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L64) · [`FRT.Continuation.LivingWorld.spend_conserves`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L9) · [`FRT.Continuation.LivingWorld.refusal_blocks_formation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L39)
- **Sources:** [AutonomousTown.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean) · [LivingWorld.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O13 — Can a FRT mechanism be falsified and outperform existing explanations?

**Status:** Open · **Research IDs:** SR7c; ER

- **Result:** No empirical comparative superiority or falsifiability outcome is established merely by formal countermodels.
- **Lean module(s):** —
- **Declaration(s):** No theorem establishing empirical superiority
- **Assumptions:** Preregister estimands, alternatives, observation law, sampling, independent evaluation, uncertainty and baselines.
- **Counterexample / witness:** Observational equivalence may make a proposed test uninformative; synthetic recovery not human validation.
- **Evidence:** E2; E7; E14 (see evidence index).
- **Next obligation:** Define discriminating predictions and evaluation criteria; ethically authorized data only. Original roadmap context: Synthetic recovery and preregistered external evaluation.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Sources:** [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O14 — Can empirical validation generalize across cultures and relationship types?

**Status:** Open · **Research IDs:** SR7c; ER

- **Result:** No established transport of FRT mechanisms across cultures, populations or relationship types.
- **Lean module(s):** —
- **Declaration(s):** No empirical generalization theorem
- **Assumptions:** Defined sampling and target population, measurement invariance or justified differences, selection and heterogeneity.
- **Counterexample / witness:** Convenience-sample/context transfer failure is a methodological risk, not an FRT empirical result.
- **Evidence:** E20 (see evidence index).
- **Next obligation:** Test invariance and transport with suitable consented diverse evidence. Original roadmap context: Ethics/data governance and independent replication.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Sources:** [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O15 — Can actual consent, coercion, or identity be inferred reliably from records?

**Status:** Open · **Research IDs:** SR5-C; SR7; ER

- **Result:** Actual consent, coercion and identity are not determined by modeled authorization bits.
- **Lean module(s):** Research/Consent; Research/SocialRoles
- **Declaration(s):** Related: revoke_blocks; unauthenticated_blocks
- **Assumptions:** Trusted authenticated owner, active scope and current willingness assumed; A07/SR1 contract unauthenticated input rejected only under declared actor field.
- **Counterexample / witness:** An incorrectly trusted input could defeat external safety; no detector of coercion or real-world identity.
- **Evidence:** E9 (see evidence index).
- **Next obligation:** Threat model, external authentication and safety/ethics review; do not automate sincerity or consent inference. Original roadmap context: Audit trusted boundaries; do not build a real-person consent classifier.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.Authorization.revoke_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L56) · [`FRT.Continuation.SocialRoles.Contract.unauthenticated_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L213)
- **Sources:** [Consent.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean) · [SocialRoles.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O16 — Can global stochastic decentralized planning handle arbitrary networks and resources?

**Status:** Open · **Research IDs:** SR7a

- **Result:** General stochastic decentralized planning over arbitrary network/resource dynamics unresolved.
- **Lean module(s):** Research/Decentralized; Research/Coevolution
- **Declaration(s):** Related: local_conflict_A; hidden_bit_no_local_policy; seed_law_projection
- **Assumptions:** Local observations, joint normalized disturbance law, actual feasible capacity, nonempty domains, policy admissibility and dynamic authorization.
- **Counterexample / witness:** D04 local conflict and S15 hidden bit give restricted impossibility; S16 projection assumes compatible same policy.
- **Evidence:** E0; E14; E19 (see evidence index).
- **Next obligation:** Compose actual models and verify local-policy lifting under joint constraints. Original roadmap context: General policy lifting, dynamic positivity and counterexamples.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Related qualified declarations (not target proofs):** [`FRT.Continuation.Coevolution.hidden_bit_no_local_policy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L221) · [`FRT.Continuation.Coevolution.seed_law_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265) · [`FRT.Continuation.local_conflict_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L24)
- **Sources:** [Decentralized.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean) · [Coevolution.lean](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

#### O17 — Which FRT results are genuinely original mathematical contributions?

**Status:** Open · **Research IDs:** SR5-C; SR7c

- **Result:** Novelty not certified by formalization or theorem count; VR candidates derive from known causal/combinatorial methods.
- **Lean module(s):** —
- **Declaration(s):** No theorem proves novelty
- **Assumptions:** Compare exact hypotheses, conclusions and known prior art; distinguish new adapter/specification from new general theorem.
- **Counterexample / witness:** Fréchet, principal strata, cut parity and junction-tree gluing have established precedents; no external peer-review verdict.
- **Evidence:** E18; E19 (see evidence index).
- **Next obligation:** Theorem-level primary literature comparison and independent reviewer. Original roadmap context: Full-text novelty audit, proof-producing adapters, independent reviewers.
- **Verification:** Open target; related formal results establish only subclaims/obstructions.
- **Applicability review:** Open target; [individual premise review](registry-audit/SEMANTIC-V-X.md).
- **Sources:** [FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md)

## Evidence index

These summaries are drawn from FRT's recorded literature reviews. External sources were not re-read or independently full-text audited for this registry.

### E0 — Formal or engineering only

No human evidence needed for logical claim; empirical relevance untested.

**Limits:** No human validation of FRT.

Sources: [https://github.com/dwijayuda/frt/blob/main/docs/THEOREMS.md](https://github.com/dwijayuda/frt/blob/main/docs/THEOREMS.md)

### E1 — Dynamic epistemic logic and information

Formal prior art, ideal information cells and disclosure; not psychological evidence.

**Limits:** Do not equate ideal knowledge with human cognition.

Sources: [https://plato.stanford.edu/entries/dynamic-epistemic/](https://plato.stanford.edu/entries/dynamic-epistemic/)

### E2 — Eastwick & Finkel (2008); mate preferences

Speed-dating study: declared ideals did not predict elicited desire in the studied event; contextual construct evidence.

**Limits:** Not evidence for FRT binary mechanisms or universal partner choice.

Sources: [https://pubmed.ncbi.nlm.nih.gov/18211175/](https://pubmed.ncbi.nlm.nih.gov/18211175/)

### E3 — Le & Agnew (2003); Finkel et al. (2017)

52-study meta-analysis (60 samples, 11,582 participants) links commitment with satisfaction, investment and alternatives; review of close relationships.

**Limits:** Associations and review; no FRT causal coefficients.

Sources: [https://doi.org/10.1111/1475-6811.00035](https://doi.org/10.1111/1475-6811.00035) · [https://doi.org/10.1146/annurev-psych-010416-044038](https://doi.org/10.1146/annurev-psych-010416-044038)

### E4 — Aron & Aron (1996)

Self-expansion theoretical review; motivates changing self and attraction/relationship distinctions.

**Limits:** Theoretical comparator, no direct FRT validation.

Sources: [https://doi.org/10.1111/j.1475-6811.1996.tb00103.x](https://doi.org/10.1111/j.1475-6811.1996.tb00103.x)

### E5 — Paul (2014); Lu (2019); self-expansion

Transformative experience and restricted belief/preference identification prior art; supports comparing rival mechanisms.

**Limits:** Theoretical/measurement comparators, not evidence for specific FRT transitions.

Sources: [https://academic.oup.com/book/7934/1000](https://academic.oup.com/book/7934/1000) · [https://doi.org/10.1257/aer.20171534](https://doi.org/10.1257/aer.20171534) · [https://doi.org/10.1111/spc3.70082](https://doi.org/10.1111/spc3.70082)

### E6 — Sprangers & Schwartz (1999); measurement and calibration

Response shift, changing scales and constructs motivate explicit measurement mechanisms; statistical prior art in FRT research notes.

**Limits:** Actual FRT error budgets and stationarity not validated.

Sources: [https://doi.org/10.1016/S0277-9536(99)00045-3](https://doi.org/10.1016/S0277-9536(99)00045-3) · [https://github.com/dwijayuda/frt/blob/main/research/PAIRED-TRANSFORMATION.md](https://github.com/dwijayuda/frt/blob/main/research/PAIRED-TRANSFORMATION.md)

### E7 — McNulty et al. (2021); Joel et al. (2020)

10 longitudinal marriage studies, 1,104 couples, VSA/context; 43 longitudinal datasets, 11,196 couples, limited prediction of change in quality.

**Limits:** Observational and predictive comparators, not universal or FRT model validation.

Sources: [https://doi.org/10.1073/pnas.2101402118](https://doi.org/10.1073/pnas.2101402118) · [https://doi.org/10.1073/pnas.1917036117](https://doi.org/10.1073/pnas.1917036117)

### E8 — Selection and causal counterfactuals

Reciprocal choice and endogenous selection are methodological concerns; Pearl causal inference is prior art.

**Limits:** Does not identify individual preferences or effects in FRT.

Sources: [https://escholarship.org/uc/item/5wk4j60p](https://escholarship.org/uc/item/5wk4j60p) · [https://github.com/dwijayuda/frt/blob/main/research/RELATED-WORK-MATRIX.md](https://github.com/dwijayuda/frt/blob/main/research/RELATED-WORK-MATRIX.md)

### E9 — Autonomy and consent

Ryan & Deci theoretical/empirical review; consent protocols are normative design, not evidence of consent.

**Limits:** Data authorization analogy is not interpersonal consent; actual coercion/identity not determined.

Sources: [https://pubmed.ncbi.nlm.nih.gov/11392867/](https://pubmed.ncbi.nlm.nih.gov/11392867/) · [https://doi.org/10.1145/3490754](https://doi.org/10.1145/3490754)

### E10 — Postseparation networks and persistence

Terhell et al.: 40 men and 64 women followed across 12 years; postseparation network changes motivate independent ties.

**Limits:** Context-specific associations; not validation of physical relocation or recovery.

Sources: [https://research.vu.nl/en/publications/network-contact-changes-in-early-and-later-postseparation-years/](https://research.vu.nl/en/publications/network-contact-changes-in-early-and-later-postseparation-years/)

### E11 — Multiplex networks and network coevolution

Kivelä et al. review; Snijders et al. stochastic actor-based models; Shalizi & Thomas confounding prior art.

**Limits:** Mathematical/statistical comparators; no FRT-specific social model calibration.

Sources: [https://doi.org/10.1093/comnet/cnu016](https://doi.org/10.1093/comnet/cnu016) · [https://research.rug.nl/en/publications/introduction-to-stochastic-actor-based-models-for-network-dynamic/](https://research.rug.nl/en/publications/introduction-to-stochastic-actor-based-models-for-network-dynamic/) · [https://doi.org/10.1177/0049124111404820](https://doi.org/10.1177/0049124111404820)

### E12 — Resource constraints and joint task feasibility

FRT's scheduling/allocation and project capability research, finite synthetic examples; no matched human evidence identified.

**Limits:** Do not interpret accounting invariants as fairness or welfare findings.

Sources: [https://github.com/dwijayuda/frt/blob/main/research/PROJECT-CAPABILITIES.md](https://github.com/dwijayuda/frt/blob/main/research/PROJECT-CAPABILITIES.md) · [https://github.com/dwijayuda/frt/pull/33](https://github.com/dwijayuda/frt/pull/33)

### E13 — Bicchieri (2017); norms and expectations

Theory and measurement approaches separate empirical/normative expectations and endorsement.

**Limits:** No universal conformity rule or validated FRT norm mechanism.

Sources: [https://academic.oup.com/book/6479/chapter-abstract/150352420](https://academic.oup.com/book/6479/chapter-abstract/150352420)

### E14 — Manski (1993); Shalizi & Thomas (2011); Aronow & Samii (2017)

Reflection problem, homophily-contagion confounding, exposure mapping under interference; close mathematical/design comparators.

**Limits:** Prior art sharply limits novelty; empirical FRT mechanism unvalidated.

Sources: [https://doi.org/10.2307/2298123](https://doi.org/10.2307/2298123) · [https://doi.org/10.1177/0049124111404820](https://doi.org/10.1177/0049124111404820) · [https://isps.yale.edu/resource/estimating-average-causal-effects-under-general-interference-with-application-to-a-social](https://isps.yale.edu/resource/estimating-average-causal-effects-under-general-interference-with-application-to-a-social)

### E15 — Feeney & Collins (2015); Koestner et al.

Support in adversity/opportunity theory; autonomy support and goal progress study motivates separating support and achievement.

**Limits:** No universal effect of help or simulated skills; no FRT causal calibration.

Sources: [https://doi.org/10.1177/1088868314544222](https://doi.org/10.1177/1088868314544222) · [https://pubmed.ncbi.nlm.nih.gov/22930370/](https://pubmed.ncbi.nlm.nih.gov/22930370/)

### E16 — Costly helping and giving motives

FRT concern note compares warm-glow and revealed-preference traditions; synthetic thresholds and sensitivity checks.

**Limits:** No evidence that a person's sincere love is identified by the proposed score.

Sources: [https://github.com/dwijayuda/frt/blob/main/research/LOVE-AGENCY.md](https://github.com/dwijayuda/frt/blob/main/research/LOVE-AGENCY.md)

### E17 — Plural accounts of love and moral agency

Philosophical comparison of concern, union, valuing and emotion; FRT companion includes Lang interpretation.

**Limits:** Philosophical/theological arguments are not empirical evidence or universal ethical authority.

Sources: [https://plato.stanford.edu/entries/love/](https://plato.stanford.edu/entries/love/) · [https://github.com/dwijayuda/frt/blob/main/paper/love-agency-purpose.md](https://github.com/dwijayuda/frt/blob/main/paper/love-agency-purpose.md) · [https://github.com/dwijayuda/frt/blob/main/paper/love-agency-in-practice.md](https://github.com/dwijayuda/frt/blob/main/paper/love-agency-in-practice.md)

### E18 — Principal stratification and imperfect compliance

Balke & Pearl (1997); Frangakis & Rubin (2002); Long & Hudgens (2013), methods for response types and stratified bounds.

**Limits:** Known methods; no empirical evidence for specific voluntary relational regimes.

Sources: [https://doi.org/10.1080/01621459.1997.10474074](https://doi.org/10.1080/01621459.1997.10474074) · [https://doi.org/10.1111/j.0006-341X.2002.00021.x](https://doi.org/10.1111/j.0006-341X.2002.00021.x) · [https://doi.org/10.1111/biom.12103](https://doi.org/10.1111/biom.12103)

### E19 — Response trees, marginal consistency and cut polytopes

Duarte et al. (2024); Vorob'ev (1962); Wainwright & Jordan (2008); contextuality/cycle constraints prior art.

**Limits:** VR5–VR8 are analytical specializations; novelty and certified adapter remain open.

Sources: [https://doi.org/10.1080/01621459.2023.2216909](https://doi.org/10.1080/01621459.2023.2216909) · [https://doi.org/10.1137/1107014](https://doi.org/10.1137/1107014) · [https://www.cs.berkeley.edu/~wainwrig/Papers/WaiJor08_FTML.pdf](https://www.cs.berkeley.edu/~wainwrig/Papers/WaiJor08_FTML.pdf) · [https://arxiv.org/abs/1102.0264](https://arxiv.org/abs/1102.0264)

### E20 — Henrich et al. (2010); Walter et al. (2020); cross-cultural dataset (2025)

WEIRD sampling critique; mate preferences across 45 countries (14,399 participants); dataset 117,293 respondents across 175 countries.

**Limits:** Cross-sectional self-report and sampling/invariance limits; no data analyzed by this registry.

Sources: [https://doi.org/10.1017/S0140525X0999152X](https://doi.org/10.1017/S0140525X0999152X) · [https://doi.org/10.1177/0956797620904154](https://doi.org/10.1177/0956797620904154) · [https://doi.org/10.1038/s41597-025-05365-2](https://doi.org/10.1038/s41597-025-05365-2)

## Research obligations by stage

### SR0–SR4 — Foundations, roles, resources, norms and coevolution

**State:** Accepted reference. **Gate:** Use accepted exact SHA; no change. [Source](https://github.com/dwijayuda/frt/pull/36).

### SR5 — Lifecycle, duties, support, growth

**State:** Active candidate. **Gate:** Exact-head CI, scoped history, unknown slots, exclusivity, material parity, original embedding and independent review. [Source](https://github.com/dwijayuda/frt/pull/38).

### SR5-C — Scientific consolidation and novelty audit

**State:** Planned, not active. **Gate:** Inventory actual ports, assumptions, vacuity and reproducible countermodels. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### SR6 — Love, competing reasons and moral agency

**State:** Planned. **Gate:** Rival concern mechanisms, plural accounts, autonomous refusal. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### SR7a — Compositional mathematical semantics

**State:** Planned. **Gate:** Initialization, joint laws, shared writes, local policies, forward/back lifting. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### SR7b — Executable correspondence

**State:** Planned. **Gate:** Versioned event semantics, replay, privacy, reference parity and renderer invariance. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### SR7c — Scientific evaluation

**State:** Planned. **Gate:** Prior-art and model comparisons, falsifiability, synthetic recovery, ethical preregistration. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### ER — Empirical research

**State:** Planned; separate authorization. **Gate:** Ethics approval, measurement, sampling, independent data, replication. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-ROADMAP-SUPPLEMENT.md).

### VR1–VR8 — Voluntary-regime identification

**State:** Research-only analytical candidates. **Gate:** Prove actual protocol adapter, global compatibility, sharpness and theorem-specific novelty. [Source](https://github.com/dwijayuda/frt/blob/b99b77c4af75a55e0bf6162ca62804aea1d89274/research/FRT-SCIENTIFIC-REASSESSMENT-IV.md).
