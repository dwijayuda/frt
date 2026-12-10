# PR #41 — claim-centered review overlay

Pinned head `fb997a619d006b0065d5dabd9f22839e78e931ed`; accepted baseline `acfabe12870058e8914c284a50d1da6953d6300e`; Lean v4.36.0.

This is an external review overlay, not a repository amendment, proof replay, release, or owner acceptance. Each scoped target below is the recommended reading of the corresponding frozen entry. Source pointers refer to the original evidence ZIP; no theorem is promoted. C0–C3 are evidence categories, not replacement research statuses. C1 entries are supplementary externally checked propositions, not new accepted roots. C2 limits prohibit unvalidated human inference. C3 records unaccepted targets.

## Summary

```json
{
  "head": "fb997a619d006b0065d5dabd9f22839e78e931ed",
  "baseline": "acfabe12870058e8914c284a50d1da6953d6300e",
  "toolchain": "leanprover/lean4:v4.36.0",
  "primary_levels": {
    "C0": 78,
    "C3": 19,
    "C2": 26
  },
  "original_statuses": {
    "Counterexample": 24,
    "Formal": 42,
    "Protocol": 12,
    "Analytical": 10,
    "Candidate": 3,
    "Open": 32
  },
  "questions": 123,
  "unique_accepted_roots": 302,
  "accepted_root_associations": 332,
  "excluded_candidates": 11,
  "export_sha256": "436c57398392a7db4f998243f001c480b8988b1d230b96dd4989aab0c9f99191",
  "graph_declarations": 4565,
  "verified_prior_bundle_files": 230,
  "prior_scratch_propositions_reconciled": 65,
  "prior_audited_scratch_declarations": 75,
  "prior_scratch_question_ids": 20,
  "editorial_priority_corrections": 13,
  "new_lean_execution": false,
  "successful_external_replays": 0,
  "documentation_accepted": false,
  "classification_scope": "external, risk-based review overlay; original repository text unmodified",
  "residual": "Owner must review overlay and decide how to incorporate it; no external human review or release replay; analytical/open gaps preserved. No exhaustive fresh proof replay or independent new per-root review."
}
```

## K01 — Can mutual attraction exist without either person knowing?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Fixed inhabited Fin 3 witness and named-observer nonidentification; replace Boolean-history wording.

**Material claim / gap:** In the fixed three-history Fin 3 model (Boolean agents/records), history 0 has mutual attraction while neither agent knows the mutual proposition. The named observer/time decoder fails across those histories.

**Premises:** The histories, attraction predicates and exact self-report observation function are fixed definitions; this is one inhabited countermodel, not a population statement.

**Limits:** The existing phrase Boolean-history should specify three histories with Boolean agents and records. It does not prove attraction is always unknowable.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Examples.attraction_not_identifiable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L68) — type record 257 (zero-based); axioms: propext.
- [`FRT.Examples.mutual_attraction_without_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L29) — type record 266 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K02 — Does mutual knowledge entail common knowledge?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** One implication and two named failures of converse; do not infer human cognition.

**Material claim / gap:** At an admissible actual history, truth throughout every finite group-accessibility chain implies each group member knows the target. A concrete model has mutual knowledge without common knowledge or second-level mutual knowledge.

**Premises:** Reachable uses admissible endpoints and equal records; the group and target are fixed. Complete finite enumerations support the concrete witnesses.

**Limits:** The converse fails. Arbitrarily deep mathematical accessibility does not establish psychological introspection or cognitive ability.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Examples.mutual_knowledge_can_fail_at_second_level`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean#L19) — type record 269 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Examples.mutual_without_common`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L53) — type record 270 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Information.common_implies_mutual`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L58) — type record 281 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K03 — When can hidden properties be recovered perfectly from records?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Image iff and total-extension sufficient fallback are distinct theorems; fallback not globally necessary, empty target witness retained.

**Material claim / gap:** An image decoder exists iff the target is fiber-constant. A supplied target value suffices to extend it to a total decoder on all observations; it is not universally necessary (e.g. empty observation type). If observations are inhabited and the target is empty, no total decoder exists.

**Premises:** Histories, observation map and target are arbitrary fixed functions. The image is a subtype of actually realized observations; construction uses Classical.choice.

**Limits:** No executable learner, sampling guarantee or real-world operationalization follows. An empty history/empty target example blocks total extension without a fallback.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.identifiable_iff_fiberConstant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L14) — type record 296 (zero-based); axioms: Classical.choice.
- [`FRT.no_image_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L36) — type record 256 (zero-based); axioms: none.
- [`FRT.totalDecoder_of_fiberConstant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L25) — type record 301 (zero-based); axioms: Classical.choice, Quot.sound, propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `RegistryKP.observation_image_contract` — `knowledge-preference-review/KPContracts.lean:15`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.
- `RegistryKP.no_total_extension_without_inhabited_target` — `knowledge-preference-review/KPContracts.lean:22`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.
- `RegistryKP.concrete_image_nonvacuous` — `knowledge-preference-review/KPContracts.lean:30`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K04 — When is knowledge truthful and closed under implication?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Separate factivity from introspection and distribution; actual admissibility mandatory.

**Material claim / gap:** Universal truth over admissible histories sharing an exact record obeys distribution and positive/negative introspection. It implies truth at the actual history only with actual admissibility.

**Premises:** Knows is a universal cell predicate; SameRecord is equality, not a probabilistic similarity relation. No human belief model is inferred.

**Limits:** An inadmissible actual history with an empty cell can know False in this semantics; the scratch witness prevents dropping admissibility from factivity.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Information.knows_distribution`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L34) — type record 283 (zero-based); axioms: none.
- [`FRT.Information.knows_factive`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L27) — type record 284 (zero-based); axioms: none.
- [`FRT.Information.knows_negative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L42) — type record 285 (zero-based); axioms: none.
- [`FRT.Information.knows_positive`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L38) — type record 286 (zero-based); axioms: none.
- [`FRT.Information.sameRecord_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L19) — type record 287 (zero-based); axioms: none.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `RegistryKP.factivity_needs_actual_admissibility` — `knowledge-preference-review/KPContracts.lean:64`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K05 — Can knowledge be lost over time?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Refinement suffices for same fixed predicate/domain; existing forgetting and changed-domain witnesses exclude elapsed-time inference.

**Material claim / gap:** For the same information model and same target predicate, earlier universal cell truth transfers to a later cell whose equality relation refines the earlier one, provided the actual history is admissible.

**Premises:** Fixed admissible domain, fixed predicate, actual admissibility and pointwise refinement on admissible pairs are formal premises.

**Limits:** Elapsed time alone fails. Refinement is sufficient rather than necessary for preservation of a particular fact; a constant-true predicate survives even in a forgetting model.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Examples.changing_fact_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L46) — type record 258 (zero-based); axioms: none.
- [`FRT.Examples.expanding_admissibility_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L56) — type record 261 (zero-based); axioms: none.
- [`FRT.Examples.forgetting_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L39) — type record 262 (zero-based); axioms: none.
- [`FRT.Information.knowledge_persists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L11) — type record 282 (zero-based); axioms: none.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `RegistryKP.elapsed_time_does_not_preserve_knowledge` — `knowledge-preference-review/KPContracts.lean:40`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.
- `RegistryKP.refinement_not_necessary_for_one_fact` — `knowledge-preference-review/KPContracts.lean:51`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.
- `RegistryKP.knowledge_as_universal_cell_contract` — `knowledge-preference-review/KPContracts.lean:68`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K06 — Does a disclosure guarantee knowledge?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Appending exact signal preserves record distinction; truthfulness conditional on all compatible admissible histories.

**Material claim / gap:** Appending a signal while retaining the old record preserves existing knowledge. Hearing a particular signal makes its asserted target known when every admissible history delivering that signal satisfies the target.

**Premises:** appendSignal keeps the same domain and pairs the old record with signal; delivered-signal equality and uniform truthfulness are distinct premises. Factivity additionally needs actual admissibility.

**Limits:** A sincere or repeated assertion is not the truthfulness premise. Selective delivery need not inform every agent, and no protocol permits disclosure automatically.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Examples.assertion_without_truth`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L31) — type record 254 (zero-based); axioms: none.
- [`FRT.Examples.selective_disclosure`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L20) — type record 275 (zero-based); axioms: none.
- [`FRT.Information.appendSignal_preserves_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L22) — type record 280 (zero-based); axioms: none.
- [`FRT.Information.knowledge_from_truthful_delivery`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L27) — type record 274 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K07 — Can a finite model check epistemic claims exactly?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Exact finite checker iff for declared semantics with complete enumeration; no real domain completeness.

**Material claim / gap:** The finite Boolean checker agrees with the declared semantics given complete world enumeration and, where used, complete agent enumeration; this does not establish completeness of real-world alternatives.

**Premises:** Enumeration.complete is required; duplicates are harmless for Boolean all. Decidable admissibility, record equality and predicates/valuation are supplied. Formula supports only its declared grammar.

**Limits:** This result checks the chosen model, not the completeness of a real-world candidate list. Enumeration here is weaker than duplicate-free FiniteIndex used for probability sums.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Formula.evaluate_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L51) — type record 268 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Information.checkKnowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L21) — type record 267 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K08 — Can empty or inconsistent evidence justify a decision?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Nonempty unanimous support and inconsistent replay cell; no diagnosis of why input inconsistent.

**Material claim / gap:** Supported means a nonempty candidate list unanimously satisfies the Boolean claim; opposed surviving candidates imply ambiguous. An empty replay-consistent session list returns inconsistent and cannot produce a proposal.

**Premises:** The list, observation projection, successful-action history and admitted control schedules are inputs. Recorded success must actually have occurred; afterSuccess is conditioning on success.

**Limits:** The consistency label is relative to that list and rules. It does not distinguish false premises, omitted rivals, fabrication and missing data outside the model.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.RelationalKernel.empty_cell_inconsistent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L67) — type record 167 (zero-based); axioms: none.
- [`FRT.Continuation.RelationalKernel.inconsistent_history_no_proposal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L82) — type record 169 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.opposed_candidates_force_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L45) — type record 247 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.supported_iff_nonempty_unanimous`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L27) — type record 251 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K09 — Does identical public behavior establish identical attraction?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Matched observation factors and common deterministic record-based policy, not arbitrary private-input policies.

**Material claim / gap:** Two private-state updates preserving equal observable factors produce identical finite evidence histories under any common deterministic evidence-based policy from matched factors and a common past. Named attracted/friendly and evolving rivals satisfy this condition.

**Premises:** Evidence depends on a stipulated disjunction of attraction/friendliness and conjunction of context bits; the same policy receives only prior evidence and may stop.

**Limits:** It is an existential model obstruction. A policy with additional private information or a different observation channel is outside this statement.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Communication.adaptive_trace_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L80) — type record 60 (zero-based); axioms: propext.
- [`FRT.Continuation.Communication.evolving_rivals_same_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L129) — type record 61 (zero-based); axioms: propext.
- [`FRT.Continuation.Communication.opposed_attraction_same_adaptive_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L101) — type record 67 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K10 — Do repeated copies of a message add independent evidence?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Exact duplicate partition and same-lineage bit posterior; conflicts flagged and independence not inferred.

**Material claim / gap:** Duplicating an exact observation preserves its equality partition. Adding an already-present same-source same-bit copy leaves the declared provenance update unchanged. Equal displayed bit pairs can yield 3:1 or 9:1 masses under different source structures.

**Premises:** The idempotence theorem takes fixed roster, prior and likelihood weights. Trusted source identities, appropriate joint likelihood and distinct actual source roster are interpretive requirements, not all theorem binders.

**Limits:** The theorem neither authenticates lineage nor proves the posterior calibrated. Conflicting copies are flagged and omitted by the teaching update, not resolved as truth.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Communication.Provenance.conflicting_copies_are_flagged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L69) — type record 57 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.Communication.Provenance.posterior_add_copy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L61) — type record 58 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.Communication.Provenance.same_bits_different_update`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L76) — type record 59 (zero-based); axioms: propext.
- [`FRT.Continuation.Communication.mirrored_observations_same_partition`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L151) — type record 65 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K11 — Can a conversation link reveal hidden or future messages?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Listed visible forward edges and cursor constraint; graph acyclicity not all runtime privacy.

**Material claim / gap:** A retained annotated link is in the supplied list, has a lower parent than child index and has both endpoints visible. Any retained path increases the index; a cursor-filtered edge has both endpoints before the cursor.

**Premises:** Common Nat chronology, explicit annotations, Boolean visibility and the observedLinks/beforeCursor definitions carry the structural assumptions.

**Limits:** This excludes cycles in this filtered graph. It does not reconstruct omitted conversational meaning or establish all runtime privacy and metadata properties.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Communication.hidden_parent_excludes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L37) — type record 63 (zero-based); axioms: propext.
- [`FRT.Continuation.Communication.mem_observedLinks_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L24) — type record 62 (zero-based); axioms: propext.
- [`FRT.Continuation.Communication.no_observed_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L56) — type record 66 (zero-based); axioms: propext.
- [`FRT.Continuation.Communication.replay_edge_before_cursor`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L66) — type record 68 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K12 — When does a modeled impression persist without contact?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** No-contact memory frame and fixed local decision inputs; separate filter-before-cap theorem.

**Material claim / gap:** A memory entry is unchanged by refresh if its target was not contacted; a trace with no such contact preserves that entry. Fixed memory/contact and equal observed qualities imply equal deterministic local decisions. Audience filtering before the cap has an exact online update.

**Premises:** Only contacted entries are written; the same trace, memory and decision function are used. The audience predicate and limit are fixed.

**Limits:** No contact need not mean no information: encounter selection or another input may reveal something. A cap before filtering can remove visible evidence.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.AutonomousTown.capBeforeFilterHidesVisible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L76) — type record 0 (zero-based); axioms: propext.
- [`FRT.AutonomousTown.localDecisionInvariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L21) — type record 1 (zero-based); axioms: Quot.sound, propext.
- [`FRT.AutonomousTown.noContactPreservesMemory`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L12) — type record 2 (zero-based); axioms: propext.
- [`FRT.AutonomousTown.replayPreservesUnseen`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L41) — type record 3 (zero-based); axioms: propext.
- [`FRT.AutonomousTown.retainFor_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L64) — type record 4 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K13 — Does matching all forced traces imply matching adaptive public-policy laws?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Factorized forced/adaptive weights; positive path coverage only for converse; mixing may hide conditional differences.

**Material claim / gap:** Equality of all forced transcript weights implies equality under each common public-prefix action-weight function. A converse over a policy class requires positive factor coverage of every path; policy weighting factors explicitly from the forced weight.

**Premises:** Controlled contains complete duplicate-free indices, normalization and positive initial/step totals. The unrestricted choose binder itself may be unnormalized; probability use needs the corresponding policy normalization.

**Limits:** Conditional seed distinctions can disappear after mixing. One path, an uncovered policy class or a policy observing private state does not justify the general equivalence.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Examples.conditional_distinction_can_disappear_after_mixing`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L95) — type record 259 (zero-based); axioms: Quot.sound, propext.
- [`FRT.adaptive_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L178) — type record 276 (zero-based); axioms: Quot.sound, propext.
- [`FRT.adaptive_event_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L279) — type record 293 (zero-based); axioms: Quot.sound, propext.
- [`FRT.fixed_equivalence_of_cover`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L185) — type record 294 (zero-based); axioms: Quot.sound, propext.
- [`FRT.schedule_factor`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L249) — type record 299 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K14 — Can observational equivalence hold for every finite horizon?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Backward-closure certificate soundness, not algorithm completeness.

**Material claim / gap:** A relation between two backward-weight functions containing the constant-one pair, preserved by every action/report backward step, and equating initial weighted outputs certifies equality of every finite forced transcript.

**Premises:** Both Controlled models share record enumeration and positive totals. Closure and output conditions quantify all relevant functions/actions/records.

**Limits:** This is a certificate soundness result. It does not prove completeness or implementation correctness of the rational span algorithm.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.forced_eq_of_closed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean#L9) — type record 295 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## K15 — Can all-horizon witnesses and optimal tests be computed exactly?

**Original status:** Analytical · **Primary level:** C3

**Scope decision:** Analytical exact-rational algorithm; implementation completeness and global optimality not accepted.

**Material claim / gap:** The research algorithm uses exact rational controlled matrices to construct finite span certificates and finite-horizon discriminating public-policy trees within the specified alphabet and search class.

**Premises:** Finite rational representation, normalization, common observation model, declared horizon and permitted policy information are methodological assumptions.

**Limits:** No accepted Lean root establishes algorithm-to-implementation correspondence or general optimality beyond that search class. This run does not upgrade the analytical claim.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P01 — Are attraction, choice and commitment intention logically equivalent in the model?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Representability of flags and specific reversal witness, not population independence.

**Material claim / gap:** Every combination of attraction flag, optional choice and commitment-intention flag is representable in the declared report structure. A separate Boolean update reverses the strict part of its stipulated weak relation.

**Premises:** The report fields are independent constructor fields; the update and weak relation are definitions of finite examples.

**Limits:** Representability does not imply statistical or causal independence in people. An intention flag is not enacted commitment, permission or durable agreement.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Examples.attraction_choice_commitment_free`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L31) — type record 255 (zero-based); axioms: none.
- [`FRT.Examples.interaction_reverses_preference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L18) — type record 263 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P02 — Does choosing differently reveal genuine preference reversal?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Cross-menu availability and strict best comparisons required; ties and singleton menus challenge missing guards.

**Material claim / gap:** If different alternatives are strictly best before and after, and each remains available in the other menu, the two weak relations contain opposite strict comparisons. Mere changes of best choice do not imply this.

**Premises:** Strict means one directed weak comparison with the reverse absent. Strict-best behavior and mutual menu availability are explicit hypotheses; rational-choice interpretation remains external.

**Limits:** Compiled witnesses retain one tied relation or one fixed strict ranking while changing choices. Singleton menus make strict-best alternatives vacuous relative to excluded options.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.choice_reversal_reveals_strict_reversal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L19) — type record 228 (zero-based); axioms: none.
- [`FRT.Continuation.fixed_ranking_matches_trace`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L58) — type record 240 (zero-based); axioms: none.
- [`FRT.Continuation.menu_changes_do_not_reveal_change`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L42) — type record 246 (zero-based); axioms: none.
- [`FRT.Continuation.tied_choices_do_not_reveal_change`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L36) — type record 252 (zero-based); axioms: none.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `RegistryKP.strict_choice_contract` — `knowledge-preference-review/KPContracts.lean:79`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.
- `RegistryKP.tied_best_not_strict_reversal` — `knowledge-preference-review/KPContracts.lean:85`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.
- `RegistryKP.singleton_menu_not_strict_reversal` — `knowledge-preference-review/KPContracts.lean:92`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P03 — Must preferences be complete or scalar?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Specific Pareto incomparability and lexicographic noncompensation, not human utility calibration.

**Material claim / gap:** Reflexivity and transitivity allow distinct alternatives to remain incomparable. Opposing two-coordinate bundles are incomparable under Pareto order; in the specified lexicographic order no finite secondary gain compensates a primary loss.

**Premises:** Preference does not require completeness. Pareto and lex order, coordinate roles and natural-number quantities are explicitly defined.

**Limits:** These witnesses refute unnecessary completeness/additivity assumptions. They do not establish a particular human ranking or psychological noncompensation law.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Attributes.lex_secondary_cannot_compensate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L95) — type record 27 (zero-based); axioms: propext.
- [`FRT.Continuation.Attributes.opposing_bundles_incomparable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L61) — type record 28 (zero-based); axioms: propext.
- [`FRT.Continuation.distinct_incomparable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L17) — type record 233 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P04 — Can a commitment be endorsed now but rejected later?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Fixed plan and nonempty unanimous model set; not universal lack of plans or permission.

**Material claim / gap:** A fixed declared plan can be accepted at one time and rejected later. Robust endorsement of that plan is nonempty unanimous acceptance; restricting to a nonempty subset preserves it, and conflicting evaluators rule it out.

**Premises:** Declared plan, acceptable predicate, admissible evaluator class and subset relation are distinct formal inputs.

**Limits:** The failure concerns the named plan, not existence of every possible plan. Endorsement is separate from execution, consent, obligation and relationship persistence.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.endorsement_can_reverse`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L62) — type record 234 (zero-based); axioms: none.
- [`FRT.Continuation.incompatible_evaluators_no_robust_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L82) — type record 241 (zero-based); axioms: none.
- [`FRT.Continuation.robust_endorsement_refines`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L75) — type record 250 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P05 — Does interaction discover compatibility or create it?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Named reference-policy agreement, override separation and reporting rival; anchor assumes access.

**Material claim / gap:** The specified discovery and transformation models agree under a seed-fixing reference policy but disagree under a particular override. A separate adaptive reporting-shift mechanism matches transformation under common public policies; a direct state anchor separates that pair.

**Premises:** Binary state/action updates, seed mixture, reporting channel and the additional deterministic state component of the anchor are stipulated.

**Limits:** The direct anchor assumes access to what it measures. No empirical anchor validation, universal mechanism identification or interpersonal authorization is supplied.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Examples.direct_anchor_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L119) — type record 260 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Examples.mechanisms_agree_under_reference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L63) — type record 264 (zero-based); axioms: none.
- [`FRT.Examples.mechanisms_not_interventionally_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L72) — type record 265 (zero-based); axioms: none.
- [`FRT.Examples.transformation_shift_adaptively_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L53) — type record 277 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P06 — Can order of encounters change outcomes?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Pairwise global commutation suffices for permutations, not necessity or adaptive/stochastic extension.

**Material claim / gap:** Executing permuted action lists has the same final state if every pair of action maps commutes at every state. An explicit noncommuting Boolean example has different final states.

**Premises:** Total deterministic maps, common initial state and List.Perm are formal hypotheses; actions run in chronological fold order.

**Limits:** Global commutation is sufficient, not necessary for a particular sequence/outcome. This theorem does not automatically cover state-dependent policies or stochastic kernels.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Examples.same_actions_different_outcomes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L12) — type record 273 (zero-based); axioms: none.
- [`FRT.order_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean#L10) — type record 298 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P07 — Can belief change explain apparent value change?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Named learning/transformation trace equality and direct anchor; binary rationalization is not empirical identification.

**Material claim / gap:** In the binary consequence model a chosen act can be rationalized by either fixed evaluator with suitable beliefs or fixed belief with suitable evaluator. The stipulated learn/transform models have the same finite selected-act traces from the shared initial orientation; their direct desired-state anchor differs.

**Premises:** Strict full-menu choices, known task consequence map, initial likely=true for the trace equivalence and the exact update rules delimit the model.

**Limits:** The anchor reads the desired state by definition. No evidence here establishes an imperfect human belief anchor, its stability or absence of measurement reactivity.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.anchor_distinguishes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L82) — type record 226 (zero-based); axioms: none.
- [`FRT.Continuation.every_choice_has_fixed_belief`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L87) — type record 236 (zero-based); axioms: none.
- [`FRT.Continuation.every_choice_has_fixed_evaluator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L83) — type record 237 (zero-based); axioms: none.
- [`FRT.Continuation.mechanisms_choice_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L58) — type record 245 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P08 — Can imperfect recall mimic preference transformation?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Specific recall/formation update and positive-copy anchor; no memory diagnosis.

**Material claim / gap:** The defined recall update equals the formation update numerically, so all supplied signal-choice path masses coincide. In a specified known-consequence task with positive copy mass, a negative anchored choice separates the alternatives.

**Premises:** Common initial mass/path, bit filter and copy/retain weights are shared. Positive totals are required before calling masses probabilities; separation assumes c>0.

**Limits:** This is a named rival construction, not a universal memory diagnostic. Receipt, retained memory, reporting and evaluator measurement remain separate constructs.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Probabilistic.Recall.guaranteed_delivery_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L39) — type record 123 (zero-based); axioms: propext.
- [`FRT.Continuation.Probabilistic.Recall.recall_choice_path_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L29) — type record 124 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P09 — Can multidimensional attributes distinguish belief and preference?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Coefficient equality and exact weak-tradeoff grid filter; endpoint and nonempty conditions matter.

**Material claim / gap:** Equal effective weight-times-gain coefficients give equal scores and best sets. With fixed total weight and known deliveries, the filter contains exactly grid weights satisfying all weak tradeoffs; attained endpoints fill every intermediate integer and additional tradeoffs shrink the set.

**Premises:** Axes, bundles, gains, units and normalization are fixed. Tradeoffs use weak inequalities so ties permit either report; the known-consequence interpretation is separate from the filter calculation.

**Limits:** Empty candidate sets are possible. Identical effective coefficients can hide different weights/gains, and scale/rationality/within-block stability need independent justification.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Attributes.best_iff_of_coefficients`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L28) — type record 20 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Attributes.candidates_no_gaps`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L151) — type record 24 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Attributes.candidates_refine`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L165) — type record 26 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Attributes.mem_candidates_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L146) — type record 23 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Attributes.strict_reversal_with_anchor_split`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L109) — type record 29 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P10 — When do repeated anchored comparisons require genuine change?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Independent nonempty integer intervals and attained endpoints; unrestricted drift not arbitrary correlated restriction.

**Material claim / gap:** Two nonempty integer intervals produce exactly the signed difference interval. The filtered-candidate version requires attained bounding endpoints; an unrestricted additive drift in a nonnegative symmetric integer interval widens the difference interval exactly.

**Premises:** Common scale/target, ordered endpoints, global bounds and endpoint membership are hypotheses. Drift is an externally supplied budget.

**Limits:** This sharpness belongs to the declared interval-only class. Repeated-person linkage, correlated restrictions or unavailable endpoint combinations can make an application narrower.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Attributes.bounded_drift_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L218) — type record 22 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.Attributes.candidate_change_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L191) — type record 25 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.Attributes.signed_change_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L174) — type record 21 (zero-based); axioms: Classical.choice, Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P11 — Can probabilistic Bayesian learning be order invariant while evaluator formation is not?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Fixed likelihood weights and exact swap gap, strictness only with positive parameters; no arbitrary adaptive commutation.

**Material claim / gap:** Multiplicative evidence updates with fixed likelihood weights commute. The two-order formation difference equals total*c*c and is multiplied by r at each common later input. The two reporting assignments give identical finite conditional trace masses.

**Premises:** The same likelihoods, initial masses and copy/retain rates are used; probability interpretation needs positive normalizers and possible signal paths.

**Limits:** Strict effects need positive amplitude/copy and, for nonempty suffix, positive retention. This is not commutation of every adaptive Bayesian update; response shift remains a rival.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Probabilistic.evidence_permutation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L61) — type record 130 (zero-based); axioms: propext.
- [`FRT.Continuation.Probabilistic.formation_swap_gain`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L105) — type record 131 (zero-based); axioms: propext.
- [`FRT.Continuation.Probabilistic.formation_swap_suffix_gain`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L139) — type record 132 (zero-based); axioms: propext.
- [`FRT.Continuation.Probabilistic.order_different_evaluator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L236) — type record 136 (zero-based); axioms: none.
- [`FRT.Continuation.Probabilistic.order_same_belief`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L233) — type record 137 (zero-based); axioms: none.
- [`FRT.Continuation.Probabilistic.report_trace_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L217) — type record 140 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P12 — Can retention be identified from two lag measurements?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Nonzero amplitude and second scale required for cross-products; copy ratio also needs decomposition.

**Material claim / gap:** For the two specified Int lag cross-product equations, nonzero first amplitude b0 and nonzero second scale t1 imply r0*t1=r1*t0. Ratio language additionally requires nonzero denominators; the copy relation uses the copy-plus-retention decompositions.

**Premises:** The formal algebra is over Int and concludes cross-product equality. Nonzero denominators, stable channel gain, geometric dynamics and common lag interpretation are additional requirements for ratio semantics.

**Limits:** Compiled zero-amplitude and zero-scale examples satisfy the equalities but break the desired conclusion when those guards are dropped. Arbitrary two observations do not identify retention.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Probabilistic.copy_ratio_of_retention`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L47) — type record 125 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Probabilistic.reported_swap_gap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L8) — type record 141 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Probabilistic.retention_identified_from_two_lags`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L33) — type record 142 (zero-based); axioms: propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `RegistryKP.zero_amplitude_loses_retention` — `knowledge-preference-review/KPContracts.lean:160`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.
- `RegistryKP.zero_scale_loses_retention` — `knowledge-preference-review/KPContracts.lean:163`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P13 — Can heterogeneous rates be detected from lag moments?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Lag-zero positive amplitudes and distinct rates; shifted non-strict inequality only.

**Material claim / gap:** At lag zero the moment determinant equals a sum of nonnegative pairwise amplitude products times squared rate separations. Strictness is equivalent to two positive-amplitude components with unequal rates. The shifted inequality holds at every lag.

**Premises:** The theorem is raw Nat algebra on a finite component list; zero weights and repeated rates are allowed. Common denominators/normalization are additional interpretation conditions when these numbers represent rates or probability contrasts.

**Limits:** A zero-amplitude different rate gives no strict gap, and zero-rate components can vanish at later lags. This does not identify a population mixture from finite noisy observations.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Probabilistic.Mixtures.determinant_eq_dispersion`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L58) — type record 120 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Probabilistic.Mixtures.log_convex`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L88) — type record 121 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Probabilistic.Mixtures.strict_iff_heterogeneous`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L140) — type record 122 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.Probabilistic.distinct_rates_strict`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L19) — type record 127 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Probabilistic.moment_gap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L12) — type record 126 (zero-based); axioms: propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `RegistryKP.zero_amplitude_has_no_strict_moment_gap` — `knowledge-preference-review/KPContracts.lean:171`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P14 — Can partners' evaluations evolve reciprocally without converging?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Synchronous round scaling and two-cycle; strict mixed-weight contraction requires discord and positive mixed weights.

**Material claim / gap:** The specified two-person update multiplies total mass by the common round total. Perfect synchronous copying swaps discordant masses and returns to the initial mass after two rounds. Strict scaled disagreement contraction needs positive discord and positive one-copy/one-retain weight.

**Premises:** Joint masses may be dependent; both participants use preceding-state bits. A refused joint task scales the mass instead of performing that task update.

**Limits:** Perfect copying need not converge; the compiled one-sided discord witness cycles. Formal refusal is not a claim that actual refusal has no psychological consequences.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Probabilistic.full_copy_two_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L88) — type record 133 (zero-based); axioms: propext.
- [`FRT.Continuation.Probabilistic.reciprocal_total`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L30) — type record 134 (zero-based); axioms: propext.
- [`FRT.Continuation.Probabilistic.refusal_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L46) — type record 138 (zero-based); axioms: none.
- [`FRT.Continuation.Probabilistic.refusal_B`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L50) — type record 139 (zero-based); axioms: none.
- [`FRT.Continuation.Probabilistic.strict_disagreement_contraction`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L95) — type record 145 (zero-based); axioms: propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `RegistryKP.full_copy_not_strictly_contracting` — `knowledge-preference-review/KPContracts.lean:176`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P15 — Can voluntary selection change which responses are observed?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Normalized local model and one selection distortion; do not infer bias sign or discard refusals.

**Material claim / gap:** Local bit-based accept decisions embed in a normalized controlled transition when mass totals are positive. In the fixed example nobody changes, yet the accepted records contain agreement while discordant cases appear among refusals.

**Premises:** Offers are distinct from two local decisions, and each decision sees only its own bit. The public acceptance report is truthful by the defined observation channel.

**Limits:** This gives one possible selection distortion, not a universal bias direction or magnitude. Dropping refusal/offer records changes the estimand.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Probabilistic.localMove_norm`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L50) — type record 135 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Probabilistic.selection_accepts_only_agreement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L83) — type record 143 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Probabilistic.selection_transcript_masses`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L88) — type record 144 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P16 — Can fair or shifting measurement hide actual transformation?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Fix the report word and length for fair channel equality; complement/swap symmetry and named reporting rival.

**Material claim / gap:** Fix any report word. Equal-length latent traces have equal trace weights through a fair symmetric binary channel. Complementing latent bits and swapping weights preserves the specified trace weight; the named reporting rival is not universal.

**Premises:** BinaryChannel includes positive total weight; traceWeight multiplies conditionally independent report weights. The length and channel transformation are explicit.

**Limits:** Unknown orientation/calibration prevents interpreting reports as latent labels. Agreement under a fixed schedule is mechanism-specific rather than universal observational equivalence.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.BinaryChannel.complemented_trace_swap_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L133) — type record 5 (zero-based); axioms: propext.
- [`FRT.BinaryChannel.traceWeight_eq_of_fair`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L61) — type record 8 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Examples.noisy_schedule_agreement_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L53) — type record 271 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Examples.reporting_shift_matches_transformation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L105) — type record 272 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P17 — Does a known non-fair reporting channel identify latent trace mixtures?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Known nonfair symmetric product channel and all report words at fixed length; correlated-error extension explicitly rejected.

**Material claim / gap:** For a known nonfair symmetric product channel and fixed trace length, equality at every report word forces equality of signed latent weights at every latent word of that length.

**Premises:** Arbitrary dependence of latent bits is allowed. The conditional error law is still the declared product; all report words, same length and nonfair weights are needed.

**Limits:** The compiled correlated-error matrix with each marginal 3/4 correct loses latent parity, refuting extension to arbitrary correlated reporting errors. Injectivity alone does not guarantee numerically stable estimation.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.BinaryChannel.fair_one_bit_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L92) — type record 6 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.BinaryChannel.reportMixture_injective`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L60) — type record 7 (zero-based); axioms: Classical.choice, Quot.sound, propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `RegistryKP.all_reports_product_channel_contract` — `knowledge-preference-review/KPContracts.lean:102`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.
- `RegistryKP.nonfair_marginals_with_correlated_errors_can_hide_latent_parity` — `knowledge-preference-review/KPContracts.lean:120`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P18 — How much real preference change is compatible with measurement error?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Sharp feasible finite count intervals with stated error/missingness; independent contrast not individual transitions.

**Material claim / gap:** All binary tables with the given total, reported positives and error budget yield exactly the stated prevalence interval. With observed r of n and unrestricted missing labels, the upper bound additionally includes n-r. Separated independently feasible intervals force an aggregate contrast.

**Premises:** Counts are valid integers with q<=r<=n, error budget concerns observed records, and the target is a prevalence count. No missing-at-random premise is imposed.

**Limits:** Bounds do not identify who changed. Aggregate calibration contrasts require the specified channel/budget; arbitrary missing labels preserve a deliberately broad set.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.BinaryMeasurement.latent_change_needed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L179) — type record 12 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.BinaryTable.identified_prevalence_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L72) — type record 13 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.BinaryTable.prevalence_interval`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L92) — type record 14 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.IncompleteBinaryTable.positive_contrast_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L59) — type record 279 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.IncompleteBinaryTable.prevalence_interval`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L24) — type record 278 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.identified_nested`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L16) — type record 297 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P19 — How many people changed if only aggregate counts are known?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Exact paired integer overlap lattice; valid marginals and shared cohort, not continuous interval alone.

**Material claim / gap:** For a four-cell table of the same binary cohort, attainable off-diagonal changes satisfy d+2k=p+q with overlap between max(0,p+q-n) and min(p,q). Valid marginals attain both stated endpoints.

**Premises:** Same cohort, binary exact margins and unrestricted joint pairing are modeling assumptions. Table totals and margins are formal constraints; interval-marginal minimum also needs ordered valid bounds.

**Limits:** For n=100,p=50,q=60 the exact set is even d from 10 through 90; 11 is impossible. Pair identities, reporting error and missingness require additional models.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Paired.change_bounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L32) — type record 288 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Paired.changes_iff_overlap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L15) — type record 289 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Paired.lower_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L43) — type record 290 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Paired.minimum_change_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L81) — type record 291 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Paired.upper_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L54) — type record 292 (zero-based); axioms: Classical.choice, Quot.sound, propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `RegistryKP.paired_100_50_60_contract` — `knowledge-preference-review/KPContracts.lean:127`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.
- `RegistryKP.paired_endpoints_and_odd_gap` — `knowledge-preference-review/KPContracts.lean:136`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P20 — How does weak calibration affect identification?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Same observed estimate, gain and tolerance with fixed reference channel; outer not sharp bounds; comment erratum.

**Material claim / gap:** For valid latent counts, exact report distance is gain times count distance. Two candidates fitting the SAME estimate give a combined-tolerance bound. The drift comparison uses the stated reference channel and n times drift. The separate drift_retention_bounds lemma is a multiplication of supplied Nat gain-ratio inequalities; it does not itself estimate a retention ratio. The frozen Heterogeneous.lean comment must read rho=2/5 (copy=3/5); the theorem arithmetic is unchanged.

**Premises:** Sensitivity and false-positive weights share a resolution; fitted error and channel-drift budgets are inputs. Division or inverse precision needs positive gain.

**Limits:** A flat channel equates latent counts 0 and 100 exactly. Frozen Heterogeneous.lean has a comment saying second retention 3/5 although its arithmetic uses r=2,c=3,total=5; the accepted arithmetic and registry unequal-retention claim remain intact.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.BinaryMeasurement.ambiguity_with_drift`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L75) — type record 10 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.BinaryMeasurement.calibrated_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L63) — type record 11 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.BinaryMeasurement.exact_report_distance`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L51) — type record 9 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Probabilistic.drift_retention_bounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L41) — type record 128 (zero-based); axioms: propext.
- [`FRT.Continuation.Probabilistic.drifting_channel_counterexample`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L55) — type record 129 (zero-based); axioms: none.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `RegistryKP.zero_gain_does_not_bound_latent_change` — `knowledge-preference-review/KPContracts.lean:146`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.
- `RegistryKP.exact_calibration_contract` — `knowledge-preference-review/KPContracts.lean:151`; checked log `knowledge-preference-review/logs/kp-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## P21 — What coverage does exact finite-grid statistical inference guarantee?

**Original status:** Analytical · **Primary level:** C3

**Scope decision:** Analytical finite-grid coverage, no accepted coverage theorem; off-grid and sample dependence unresolved.

**Material claim / gap:** Exact-tail inversion gives the stated coverage for the declared finite-grid count law; allowing probability beta of interval-containment failure reduces the guarantee by at most beta. Dyadic projection preserves the covered latent object.

**Premises:** The true parameter belongs to the fixed grid; cohorts or dyads are iid under the specified law, with within-dyad dependence allowed. Tails and containment bounds are correctly specified.

**Limits:** There is no accepted Lean coverage theorem. Off-grid parameters, selected samples, dependence between dyads and empirical calibration remain unresolved; no promotion is made.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## D01 — Does compatibility in every possible world guarantee a common feasible plan?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Nonempty model class, universal-before-existential distinction; observation-cell conflict blocks uniform policy.

**Material claim / gap:** A common feasible-and-acceptable plan for every model in a nonempty class yields a feasible-and-acceptable plan in each model. The reverse quantifier exchange fails: the Boolean model requiring plan equal to its hidden bit has a plan in each world and no common plan. For policies, equal observer records with incompatible successful actions likewise preclude one observation-based rule.

**Premises:** Formal: nonempty admissible class and fixed feasible/acceptable predicates. Structural: RobustlyCompatible nests one plan outside all models; UniformOneStep chooses from the observer record, requires permission and the goal after attempt.

**Limits:** Do not move existential plan choice inside the universal model quantifier and keep the same claim. An empty class is not a successful robust plan. These are existence claims, not probability or optimality claims.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.RelationalKernel.cell_conflict_blocks_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L73) — type record 102 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.uniform_implies_worldwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L64) — type record 172 (zero-based); axioms: none.
- [`FRT.Continuation.possible_in_each_not_robust`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L23) — type record 248 (zero-based); axioms: none.
- [`FRT.Continuation.robust_compatibility_implies_each`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L15) — type record 249 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## D02 — Can one know what would have happened with a different partner or timing?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Fixed counterfactual observation map over two models, no person-specific probability.

**Material claim / gap:** For alternativeOutcome(model,action)=action AND model, the factual action false always fails while the alternative action true equals the hidden model bit. Therefore no function of the factual Boolean outcome returns the alternative outcome for both model values. One rival admits a successful alternative and the other admits none.

**Premises:** Structural: this exact two-model structural equation, factual action false and unrealized action true; all actions are declared feasible in the accompanying compatibility witnesses.

**Limits:** The impossibility is for the stated observation map over both rivals. Revealing the model bit would remove it. It does not imply an individual historical counterfactual has a particular probability.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.counterfactual_not_identified`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L39) — type record 232 (zero-based); axioms: none.
- [`FRT.Continuation.failed_actual_can_have_acceptable_alternative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L49) — type record 238 (zero-based); axioms: none.
- [`FRT.Continuation.failed_actual_can_have_no_acceptable_alternative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L54) — type record 239 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## D03 — Can better information restore a feasible voluntary policy?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Inhabited cells of fixed nonempty domain and coarse record factoring through fine; more data cannot create permission.

**Material claim / gap:** On a fixed nonempty admissible session class, a single observation-based optional-action policy succeeds everywhere exactly when each inhabited observation cell has some common allowed goal-achieving action. If every coarse record is a fixed function of the fine record on admissible states, composing a working coarse policy with that function produces a working fine policy.

**Premises:** Formal: inhabited class, fixed task/kernel/goal; refinement equality on every admissible session. Structural: success requires an action, its current guard and its post-action goal. Classical choice is used for abstract cell-to-policy selection.

**Limits:** More data that changes the task/domain is outside the refinement theorem. More information does not create a feasible or authorized action. The cell characterization is not itself an executable search algorithm.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PolicyExample.coarse_has_no_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L209) — type record 103 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.PolicyExample.fine_has_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L217) — type record 104 (zero-based); axioms: none.
- [`FRT.Continuation.RelationalKernel.uniform_iff_cellwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L33) — type record 101 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.uniform_survives_observation_refinement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L87) — type record 173 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## D04 — Can independent people coordinate without shared private information?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Local functions versus worldwise witnesses; specified information conflict, not universal disclosure advice.

**Material claim / gap:** Two deterministic local rules, one per observer, imply a valid action pair in each possible world. If one observer cannot distinguish two worlds and no fixed action for that observer can participate in valid pairs in both worlds, no such pair of local rules exists. The specified two-bit task is impossible with own-bit-only views and possible when both views contain both bits.

**Premises:** Formal: nonempty possible-world class and separate functions of each local record. Structural: one simultaneous deterministic round; validity is the supplied joint task relation.

**Limits:** Worldwise feasibility permits dependence on the hidden world and is weaker than local implementability. The result is not a general requirement to disclose private information or proof all decentralized tasks fail.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.LocalExample.both_informed_possible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L75) — type record 86 (zero-based); axioms: none.
- [`FRT.Continuation.LocalExample.private_only_impossible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L57) — type record 88 (zero-based); axioms: none.
- [`FRT.Continuation.local_conflict_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L24) — type record 87 (zero-based); axioms: none.
- [`FRT.Continuation.local_conflict_B`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L36) — type record 243 (zero-based); axioms: none.
- [`FRT.Continuation.local_implies_worldwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L16) — type record 244 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## D05 — Can a model synthesize an exact feasible policy?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Local soundness/completeness over listed states/actions; global nonempty worlds and exhaustive actions.

**Material claim / gap:** Local selection is exact over the listed actions and matching listed states (an empty cell is vacuous); global equivalence requires a nonempty supplied world list and exhaustive actions. This is not completeness for omitted worlds.

**Premises:** Formal: decidable observation equality, finite lists, Boolean goal; exhaustive action membership for the global iff. Structural: empty-cell universals are true; the global interface separately checks nonemptiness.

**Limits:** Compiled challenges show raw empty-cell success, global empty-domain rejection, incomplete-action false negatives and omitted-world false positives relative to a broader domain. No coverage of unlisted possible worlds is established.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.RelationalKernel.canSynthesize_iff_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L111) — type record 164 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.synthesizeCell_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L90) — type record 163 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.synthesizeCell_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L80) — type record 162 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.selectFirst_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L24) — type record 155 (zero-based); axioms: propext.
- [`FRT.Continuation.selectFirst_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L10) — type record 156 (zero-based); axioms: propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `FRTRegistryReview.d05_local_contract` — `contracts-review/BoundaryContracts.lean:15`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.d05_raw_empty_cell_accepts` — `contracts-review/BoundaryContracts.lean:29`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.d05_global_empty_rejected` — `contracts-review/BoundaryContracts.lean:32`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.d05_complete_nonempty_witness` — `contracts-review/BoundaryContracts.lean:35`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.d05_coarse_nonempty_obstruction` — `contracts-review/BoundaryContracts.lean:39`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.d05_incomplete_actions_miss_policy` — `contracts-review/BoundaryContracts.lean:43`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.d05_missing_world_hides_conflict` — `contracts-review/BoundaryContracts.lean:55`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## D06 — Can finite-horizon actions be synthesized under observation uncertainty?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Exact finite horizon and complete listed actions; not earlier stop, arbitrary worlds or infinite horizon.

**Material claim / gap:** For an exhaustive action list, the global exact-horizon checker succeeds precisely when a policy based on the full observation history can execute allowed actions for the specified number of rounds and meet the goal at that horizon in every listed initial session. The extracted policy is sound for each listed session; cell completeness requires an inhabited cell.

**Premises:** Formal: Nat horizon, finite world/action lists, decidable observation equality and exhaustive actions. Structural: deterministic attempts, observation-history policies, no exogenous controls in this model, positive horizon requires action rather than stopping.

**Limits:** Success by an earlier time is a different bounded-stopping property. An empty local cell may be vacuous; global nonemptiness prevents an empty world list from being accepted. No infinite-horizon or stochastic completeness claim.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.RelationalKernel.canCellHorizon_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L139) — type record 152 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.canHorizon_iff_robustPolicy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L209) — type record 161 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.cellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L113) — type record 159 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.horizonPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L193) — type record 160 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## D07 — Can a plan stop early and recheck consent?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Bounded stopping and actual guard recheck; revoke at execution blocks named scope.

**Material claim / gap:** Within the fixed action budget, finite synthesis matches a policy that may stop when the goal holds and otherwise takes currently allowed actions. A synthesized proposal is checked again when executed. Revoking a required owner for the exact action scope before execution makes the guarded execution return none.

**Premises:** Formal: exhaustive actions for iff, inhabited cells where required, current session supplied to execution, required-owner membership, decidable identities/scopes. Structural: stopping is permitted independently of success; None counts as successful stopping only when the goal holds.

**Limits:** Earlier synthesis does not entail future permission. The theorem does not promise success after arbitrary unmodeled revocations or give a policy authority to prevent withdrawal.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.RelationalKernel.canCellWithin_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L82) — type record 153 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.canWithin_iff_robustStopping`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L185) — type record 166 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.execute_rechecks_guard`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L241) — type record 168 (zero-based); axioms: propext.
- [`FRT.Continuation.RelationalKernel.revoke_at_execution_aborts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L249) — type record 171 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.withinCellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L52) — type record 165 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## D08 — Can a plan remain robust to exogenous authorization changes?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Enumerated owner-checked post-action controls plus no control; pre-initial revocation represented in initial worlds.

**Material claim / gap:** The bounded policy handles the enumerated post-action owner-checked controls and the no-control alternative; initial controls must be represented in the initial session set.

**Premises:** Formal: exhaustive actions, finite listed sessions/schedules, decidable identities/scopes/observations, fixed Nat budget. Structural: action then control history then observation; all declared alternatives are universally quantified, not sampled.

**Limits:** Compiled two-step witness succeeds with no schedules and fails when an exact-scope revocation schedule is admitted. A one-step witness also distinguishes pre-initial revocation from post-action revocation. This rejects any all-future-controls reading of a supplied finite schedule list.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.RelationalKernel.blocked_world_prevents_cell_success`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L277) — type record 151 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.canControlCell_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L170) — type record 154 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.canControlWithin_iff_robustControl`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L236) — type record 158 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.controlCellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L135) — type record 157 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.applyControls_world_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L16) — type record 227 (zero-based); axioms: none.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `FRTRegistryReview.d08_one_round_contract` — `contracts-review/BoundaryContracts.lean:62`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.d08_omitted_control_changes_result` — `contracts-review/BoundaryContracts.lean:83`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.d08_initial_revocation_is_separate` — `contracts-review/BoundaryContracts.lean:88`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## D09 — Does a stable relationship state imply a desired outcome?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Strict Nat descent at nonfixed state, not weak descent; fixed point need not meet goal.

**Material claim / gap:** A deterministic total step with a Nat-valued rank strictly decreasing at each nonfixed state reaches a fixed point within any bound on its initial rank. Boolean negation has no fixed point, and the specified blocked kernel can be stationary without reaching its count goal.

**Premises:** Formal: strict decrease for every nonfixed state and a finite initial Nat bound. Structural: fixed point means step x=x; the goal predicate is independent.

**Limits:** A weakly nonincreasing rank is insufficient for termination; a constant-rank toggle is a simple rival. Fixed point does not imply acceptable outcome, wellbeing, fairness or successful action.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.UnifiedExample.stable_blocked_state_not_goal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L121) — type record 225 (zero-based); axioms: none.
- [`FRT.Continuation.eventually_fixed_within`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L20) — type record 235 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.toggle_has_no_fixed_point`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L41) — type record 253 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## D10 — Can networks converge to agreement yet be wrong?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Synchronous fixed source rule and common reached root sufficient; consensus may be wrong.

**Material claim / gap:** After n synchronous single-source copying rounds, each node holds the initial signal of the node reached by following its source n times. A common reached root therefore suffices for consensus. Constant incorrect signals and identity-source disagreement give separate witnesses that consensus need not be true and communication structure need not produce consensus.

**Premises:** Formal: fixed source function, common round n and common-root condition. Structural: deterministic synchronous copying with no independent truth update.

**Limits:** Common ancestry is sufficient, not necessary for coincidental agreement. The claims do not extend automatically to asynchronous, noisy, multi-source or changing-source rules.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.common_source_consensus`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L68) — type record 230 (zero-based); axioms: none.
- [`FRT.Continuation.consensus_can_be_wrong`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L76) — type record 231 (zero-based); axioms: none.
- [`FRT.Continuation.isolated_network_disagrees`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L84) — type record 242 (zero-based); axioms: none.
- [`FRT.Continuation.networkAt_eq_follow`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L58) — type record 229 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## A01 — Can previous consent authorize a later different interaction?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Nonempty required owner set, exact scope and currently active grants; valid continuing grant not perpetual consent.

**Material claim / gap:** Permission in this ledger requires at least one required participant and an active exact-scope grant from every required participant. Revoking a required grant, exiting or rejoining prevents that permission; another scope cannot restore the revoked bit. Denial survives event histories containing no matching grant.

**Premises:** Formal: required membership, decidable identities/scopes, exact scope inequality for the other-scope result, no matching grant throughout the history. Structural: grant only acts for an active owner; exit/rejoin clear that owner grants.

**Limits:** A valid unchanged grant can persist; these lemmas do not require a new grant before every action. Removing nonemptiness would make permission for no participants vacuous. Old authorization cannot establish present actual willingness.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Authorization.denial_persists_over_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L148) — type record 30 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Authorization.exit_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L64) — type record 31 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Authorization.other_scope_does_not_restore`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L85) — type record 32 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Authorization.rejoin_requires_fresh_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L72) — type record 33 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Authorization.revoke_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L56) — type record 34 (zero-based); axioms: Quot.sound, propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `FRTRegistryReview.a01_no_grant_blocks` — `contracts-review/BoundaryContracts.lean:107`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a01_revoked_scope_does_not_follow_other_scope` — `contracts-review/BoundaryContracts.lean:113`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## A02 — Can preference or commitment override missing permission?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Guard combines current nonempty permission, feasibility and willingness; stutter is abstract transition only.

**Material claim / gap:** The kernel allows an action iff the nonempty required list has active exact-scope grants, the action is feasible and every required participant is willing. A denied attempt returns the same modeled session. Separate examples show preference and commitment fields do not set missing grants.

**Premises:** Formal/structural: declared required list, scope, feasible and willing functions; attempt is a guarded world transition with unchanged auth. The expanded bridge exposes the existential participant and every active/granted/willing condition.

**Limits:** Compiled witnesses independently remove a grant, remove current willingness and replace the required list by empty; all deny the action. Stuttering constrains this abstraction, not all psychological or material consequences of a proposal.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Communication.meeting_and_commitment_do_not_extend_scope`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L174) — type record 64 (zero-based); axioms: none.
- [`FRT.Continuation.RelationalKernel.allowed_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L57) — type record 149 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.attempt_blocked`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L78) — type record 150 (zero-based); axioms: propext.
- [`FRT.Continuation.RelationalKernel.refusal_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L96) — type record 170 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.UnifiedExample.changed_preference_does_not_restore_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L114) — type record 223 (zero-based); axioms: none.
- [`FRT.Continuation.UnifiedExample.commitment_does_not_follow_preference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L111) — type record 224 (zero-based); axioms: none.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `FRTRegistryReview.a02_explicit_guard_contract` — `contracts-review/BoundaryContracts.lean:98`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a02_empty_required_blocks` — `contracts-review/BoundaryContracts.lean:110`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a02_willingness_is_separate` — `contracts-review/BoundaryContracts.lean:118`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## A03 — Can refusal change an individual without executing a joint act?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Refusal frame separates local from joint update; local reaction may change.

**Material claim / gap:** With allowed=false, refusalStep applies the stipulated local reaction while keeping the joint component unchanged. Choosing Boolean negation for both updates gives a concrete denied transition whose local component changes and joint component does not.

**Premises:** Structural: distinct local and joint product components, localReaction and jointUpdate functions, Boolean gate; no restrictions on the form of localReaction beyond its type.

**Limits:** This is a frame property of the supplied update rule. It neither says refusal has no effect nor proves any direction of a human emotional response.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.EndogenousDynamics.refusal_can_transform_local`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L75) — type record 80 (zero-based); axioms: none.
- [`FRT.Continuation.EndogenousDynamics.refusal_joint_invariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L72) — type record 81 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## A04 — Can an old relationship episode be resurrected by stale events?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Monotonic closedThrough and named stale ID operations; fresh episode requires fresh approvals, not authentication.

**Material claim / gap:** The closedThrough watermark never decreases along the specified event history. IDs at or below it remain unable to propose, approve, form or close an episode. Closing a live current episode clears its state; the renewal fixture starts a new ID whose formation requires fresh approvals.

**Premises:** Structural: Nat episode identifiers, nextId derived from the watermark, live-phase precondition, typed proposal/approval/formation/closure transitions and the guarded adapter.

**Limits:** Stale-event immunity concerns these exact transitions and IDs. It does not authenticate external identities, cancel independent duties or prove recovery/reconciliation effects.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.RelationshipEpisodes.history_closed_monotone`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L110) — type record 182 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationshipEpisodes.old_id_stays_stale`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L119) — type record 183 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationshipEpisodes.renewed_requires_fresh`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L134) — type record 184 (zero-based); axioms: none.
- [`FRT.Continuation.RelationshipEpisodes.stale_guarded_events`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L195) — type record 185 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationshipEpisodes.unilateral_close`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L73) — type record 94 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## A05 — Can modeled episode closure occur without resources for physical relocation?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Existential coexistence of closure and false physical feasibility; exact count set under valid observations, not unrestricted independence.

**Material claim / gap:** One declared ledger witness has a closed episode and physicalFeasibility=false. The valid relocation observations characterize the exact additional-move count set; neither existential coexistence nor the count result establishes general independence or a causal effect of closure.

**Premises:** Formal: finite observations and count; structural explanation uses the same hidden left/right intent with OR of currently feasible intents, then OR of intent among previous nonmovers. Counts permit arbitrary dependence across rows.

**Limits:** At least one blocked route is enough for a cap contribution; requiring both routes blocked would be too strong. Formal closure does not cause a move, make relocation feasible or establish safety.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PersistenceExit.live_episode_closes_without_resources`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L91) — type record 95 (zero-based); axioms: propext.
- [`FRT.Continuation.PersistenceExit.sharp_additions`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L45) — type record 96 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## A06 — Can a controller erase the impact of a person's choices while preserving observed history?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Full audit equality versus performed-only replay, counterfactual policy suppression; no real coercion detector.

**Material claim / gap:** Every performed routed action passes the supplied allowed guard. Equality of the full audit plus final state with the no-controller replay occurs exactly when no override was issued on the actual run. A controller that redirects only departures from a retained policy preserves the entire actual run yet makes the performed trajectory invariant to replacing that policy.

**Premises:** Formal: deterministic Protocol and Controller, fixed initial state/input list, decidable Action equality for redirection. Structural: subsequent state depends on input and performed action; full audit retains proposed/replacement/performed fields.

**Limits:** An unchanged actual run does not show counterfactual proposal autonomy. Equality of performed-only records is weaker than equality of the full audit. The constructed controller is an existence witness, not a detector in observed people.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.AgencyIntervention.performed_allowed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L36) — type record 15 (zero-based); axioms: propext.
- [`FRT.Continuation.AgencyIntervention.redirect_erases_policy_variation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L183) — type record 17 (zero-based); axioms: propext.
- [`FRT.Continuation.AgencyIntervention.redirect_performed_independent_of_proposal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L172) — type record 16 (zero-based); axioms: propext.
- [`FRT.Continuation.AgencyIntervention.redirect_preserves_actual_replay`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L159) — type record 18 (zero-based); axioms: propext.
- [`FRT.Continuation.AgencyIntervention.replay_eq_iff_no_overrides`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L79) — type record 19 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## A07 — Can support, role or authority be inferred from social involvement?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Exact member-set equality, scope and all trusted guards; necessary exactness is not standalone sufficient permission.

**Material claim / gap:** The allowed_exact theorem gives necessary exact member-set equality and scope; other required guard conditions remain necessary. Duplicates or reordering do not add a distinct member. Trusted actor data do not establish real identity or consent.

**Premises:** Structural: trusted Contract.derive and scopeFor, sameMembers set semantics, Option actor supplied by trusted boundary. Formal: denied authority belongs to the relevant list; grant-irrelevance holds world and relevant auth fields fixed.

**Limits:** allowed_exact supplies necessary conditions, not their sufficiency by themselves. Compiled witnesses show duplicates/reordering are accepted while extra identity, missing identity, unknown/noninitiating actor, wrong scope and declared authority denial fail.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.SocialRoles.Contract.allowed_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L172) — type record 210 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialRoles.Contract.controller_denial_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L285) — type record 211 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialRoles.Contract.excess_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L191) — type record 212 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialRoles.Contract.grant_irrelevant_outside_list`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L220) — type record 213 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialRoles.Contract.institution_denial_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L301) — type record 214 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialRoles.Contract.omitted_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L183) — type record 215 (zero-based); axioms: Quot.sound, propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `FRTRegistryReview.a07_full_nonempty_witness` — `contracts-review/BoundaryContracts.lean:134`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a07_omission_blocks` — `contracts-review/BoundaryContracts.lean:136`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a07_extra_party_blocks` — `contracts-review/BoundaryContracts.lean:138`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a07_duplicate_not_extra_party` — `contracts-review/BoundaryContracts.lean:140`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a07_wrong_scope_blocks` — `contracts-review/BoundaryContracts.lean:142`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a07_unknown_actor_blocks` — `contracts-review/BoundaryContracts.lean:144`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a07_noninitiator_blocks` — `contracts-review/BoundaryContracts.lean:146`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a07_controller_denial_blocks` — `contracts-review/BoundaryContracts.lean:148`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.a07_institution_denial_blocks` — `contracts-review/BoundaryContracts.lean:150`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## A08 — Can a role edit undo personal revocation?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Owner-matching trusted actor field and exact revocation frame; no cryptographic claim.

**Material claim / gap:** A control submitted with some owner equal to eventOwner revokes the exact owner/scope bit. A different actor leaves the session unchanged. A subsequent permitted role edit preserves that revoked grant, and revoking a currently required party prevents the corresponding request.

**Premises:** Formal: decidable identities/scopes and required-party membership. Structural: actor equality is the authentication assumption, roleUpdate changes network only and keeps auth separate.

**Limits:** An attacker able to forge the trusted actor field lies outside this theorem. Role changes may change future derived footprints, but cannot by themselves restore the exact stored grant.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.SocialRoles.authenticated_revoke`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L372) — type record 201 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialRoles.revoke_blocks_current`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L402) — type record 219 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialRoles.revoke_then_roleUpdate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L390) — type record 220 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialRoles.wrong_owner_control`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L377) — type record 222 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S01 — Do friendships and group memberships collapse into one relation?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Tie/membership frames and partition invariant conditional on every context and transition restriction.

**Material claim / gap:** Editing a tie leaves memberships unchanged and editing membership leaves ties unchanged. A selected layer and its generated opportunities remain inside a fixed partition if the initial layer and every context are inside it and every next layer obeys the stated opportunity-and-approval transition restriction.

**Premises:** Formal: fixed partition/layer, initial and per-time context restrictions, admissible transitions. Structural: Opportunity is context edge or two-edge tie path; existing edges may disappear freely; other layers are unconstrained.

**Limits:** The invariant is imposed by transition premises, not a prediction that segregation emerges. Removing a cross-partition-context restriction permits a new cross-partition opportunity. A frame does not imply causal independence across endogenous policies.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.NetworkOpportunity.no_cross_opportunity_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L58) — type record 93 (zero-based); axioms: none.
- [`FRT.Continuation.SocialRoles.layer_partition_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L47) — type record 217 (zero-based); axioms: none.
- [`FRT.Continuation.SocialRoles.membership_edit_preserves_ties`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L74) — type record 218 (zero-based); axioms: none.
- [`FRT.Continuation.SocialRoles.tie_edit_preserves_members`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L70) — type record 221 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S02 — Can two individually available activities compete for one resource?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Concatenated demand and shared stock, separate witnesses not joint; two-credit nonempty case.

**Material claim / gap:** If concatenated unit-demand lists fit a common resource book, each list separately fits. The reverse fails for two one-credit demands sharing a one-credit key. Similarly, both Boolean individual goals can be attainable under a reached-profile constraint while their conjunction is unattainable. Distinct completed offers sharing an agent require at least two initial credits for that agent.

**Premises:** Formal: Nat capacities, repeated-key demand counts, same book; distinct offers and both membership/completion hypotheses for the two-credit result. Structural: indivisible unit demands and shared accounting.

**Limits:** Compiled one-credit and two-credit witnesses confirm both obstruction and a nonempty satisfying case. Deduplicating repeated keys or treating separate witnesses as separate resource stocks changes the model.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.ResourceAllocation.credit_individual_not_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L419) — type record 191 (zero-based); axioms: propext.
- [`FRT.Continuation.ResourceAllocation.joint_fits_each`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L83) — type record 192 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.ResourceAllocation.one_credit_not_two`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L403) — type record 193 (zero-based); axioms: none.
- [`FRT.Continuation.Scheduling.two_tasks_require_two_credits`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L80) — type record 197 (zero-based); axioms: Classical.choice, Quot.sound, propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `FRTRegistryReview.s02_joint_budget_contract` — `contracts-review/BoundaryContracts.lean:155`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.s02_individual_not_joint` — `contracts-review/BoundaryContracts.lean:163`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.s02_two_credits_joint_witness` — `contracts-review/BoundaryContracts.lean:168`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S03 — Can queue order determine who gets an opportunity?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Specific eligible-order and scheduler throughput differences; no fairness conclusion.

**Material claim / gap:** The first eligible item selected from a menu can differ when the same eligible items are reordered. A declared three-offer scheduler consumes shared credits such that one order completes one offer and another completes two. Event replay preserves the initial accounting balance under the specified supply/admin rules.

**Premises:** Structural: deterministic first-match choice, serialized offer order, fixed initial credits and current guards. Formal: initial balance for conservation.

**Limits:** The examples establish possible order sensitivity, not that every order changes outcomes or which order is fair. Accounting preservation is independent of throughput and welfare.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.ResourceAllocation.Rules.runEvents_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L483) — type record 190 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.ResourceAllocation.same_edges_different_order`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L411) — type record 194 (zero-based); axioms: none.
- [`FRT.Continuation.Scheduling.order_can_change_throughput`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L124) — type record 196 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S04 — Can a system allocate resources while preserving permissions and stock?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Serialized attempts/events preserve declared accounting with inflows, not concurrent or physical audit.

**Material claim / gap:** An allowed resource request passes the inherited relational guard. A denied attempt stutters; an allowed attempt debits exactly its declared demand and does not change authorization. From a balanced book, attempts and serialized events remain balanced, hence used stock never exceeds initial supply plus recorded inflow.

**Premises:** Formal: initial Balanced equation and enough available stock where debits occur. Structural: trusted demand/controller catalog, guarded supply inflow/outflow, separate admin/consent events, exact Nat bookkeeping.

**Limits:** This is not conservation with zero external flows, a proof of correct real inventories or a concurrent execution theorem. Positive inflow is explicitly allowed. Arbitrary unauthorized mutation of the book is outside the transition model.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.ResourceAllocation.Rules.allowed_kernel`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L253) — type record 186 (zero-based); axioms: propext.
- [`FRT.Continuation.ResourceAllocation.Rules.attempt_auth_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L315) — type record 187 (zero-based); axioms: propext.
- [`FRT.Continuation.ResourceAllocation.Rules.attempt_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L306) — type record 188 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.ResourceAllocation.Rules.blocked_stutters`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L302) — type record 189 (zero-based); axioms: propext.
- [`FRT.Continuation.ResourceAllocation.Rules.runEvents_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L483) — type record 190 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.ResourceAllocation.used_bound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L510) — type record 195 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S05 — Do perceived opportunities equal actual opportunities?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Report rejection/receipt order and material projection for fixed event list; endogenous policies may change submissions.

**Material claim / gap:** Availability starts unknown. Forged-source, future-dated and strictly older reports leave the record map unchanged under their stated tests; equal timestamps are treated by receipt order. Delivering a report does not change material core. Erasing report events from a fixed event list gives the same material core replay.

**Premises:** Formal: actor mismatch/future timestamp/strictly older comparison; fixed initial core, config and full event list. Structural: separately stored report records, trusted reportPermit and clock, materialEvents projection.

**Limits:** The theorem does not guarantee report truth. Reports may affect which future requests an endogenous policy submits, so fixed-event projection does not imply equality of those policy-generated trajectories.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.AvailabilityHistory.Config.deliver_core`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L93) — type record 35 (zero-based); axioms: none.
- [`FRT.Continuation.AvailabilityHistory.Config.forged_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L122) — type record 36 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.AvailabilityHistory.Config.future_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L129) — type record 37 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.AvailabilityHistory.Config.older_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L137) — type record 38 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.AvailabilityHistory.Config.run_material_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L231) — type record 39 (zero-based); axioms: propext.
- [`FRT.Continuation.AvailabilityHistory.initial_unknown`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L54) — type record 40 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S06 — Does social conformity reveal private endorsement?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Named motive rival and projection excluding endorsement, not all observers or actual beliefs.

**Material claim / gap:** The specified sincere and pressured motive states produce the same compliance output while their endorsement bits differ. Changing an owner private endorsement changes that field while every declared public observation stays equal because the observation projection excludes endorsement.

**Premises:** Structural: exact compliance function and NormState public/private field split; authenticated owner update for the explicit differing-endorsement witness.

**Limits:** Hidden-field equality is relative to this observation projection. Adding an independently informative endorsement measurement changes the model. No inference about actual secret beliefs or universal concealment follows.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.SocialNorms.endorse_hidden`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L194) — type record 204 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.SocialNorms.opposite_private_same_view`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L401) — type record 206 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.SocialNorms.same_compliance_opposite_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L167) — type record 208 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S07 — Can approval or reputation substitute for personal permission?

**Original status:** Protocol · **Primary level:** C0

**Scope decision:** Report and endorsement edits preserve current guard, not all future decisions.

**Material claim / gap:** Report delivery and private endorsement edits leave the allowed-request decision unchanged. In particular a positive report cannot repair an inherited resource-rule denial. Authenticated revocation sets the personal grant false independently of these record operations.

**Premises:** Structural: the allowed function reads the material core, while delivery/endorse update separate fields; exact owner/scope revocation through the inherited protocol.

**Limits:** The separation is an explicit write/read frame. It does not rule out a policy changing its next proposal based on reports, nor prevent a separately declared institution from exercising actual guard authority.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.SocialNorms.Config.approval_cannot_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L278) — type record 198 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialNorms.Config.private_allowed_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L290) — type record 199 (zero-based); axioms: propext.
- [`FRT.Continuation.SocialNorms.Config.report_allowed_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L284) — type record 200 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialNorms.Config.revoke_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L316) — type record 202 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S08 — Do distinct sources necessarily provide independent evidence?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Lineage reconciliation and normalized marginal/joint distinction, no independent-draw assumption from source IDs.

**Material claim / gap:** Adding an already-present payload does not change the lineage reconciliation, and an unrelated topic does not affect its flags. Distinct named origins alone do not imply independent draws: correlated-bit and product-bit seed lists have equal normalized marginals and a different joint-event mass.

**Premises:** Formal: exact payload membership and topic inequality. Structural: trusted origin/topic/revision identity, latest-revision reconciliation and uniform list-entry weights.

**Limits:** Counting sources is not multiplying independent likelihoods. The actual joint witness is correlated versus product, not necessarily negative correlation. Different list lengths require cross-multiplied normalization.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.SocialNorms.distinct_not_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L133) — type record 203 (zero-based); axioms: propext.
- [`FRT.Continuation.SocialNorms.equal_marginals_different_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L140) — type record 205 (zero-based); axioms: none.
- [`FRT.Continuation.SocialNorms.reconciled_duplicate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L108) — type record 207 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.SocialNorms.unrelated_topic_ignored`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L113) — type record 209 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S09 — Can popularity be interpreted as intrinsic desirability?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Named exposure/response kernels and fixed nextFavorite rule, not arbitrary exposure policies.

**Material claim / gap:** Two named exposure/response kernels reverse their response-rate ranking but agree on every observation mass. With the specified nextFavorite update, they consequently agree on all finite trace masses from a common starting favorite. Imposing the named equal-exposure kernel separates one observation mass.

**Premises:** Structural: Kernel.Valid, common total mass 48, product path weights and nextFavorite depending only on the latest positive recorded response. Formal trace equality ranges over every finite observation list for this fixed update.

**Limits:** This is not quantification over every possible adaptive exposure policy. Response rank cannot be read from popularity in this witness, but calibrated exposure may distinguish the named rivals.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PopularityDynamics.adaptive_trace_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L75) — type record 106 (zero-based); axioms: propext.
- [`FRT.Continuation.PopularityDynamics.common_exposure_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L85) — type record 107 (zero-based); axioms: none.
- [`FRT.Continuation.PopularityDynamics.equal_observed_mass`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L61) — type record 105 (zero-based); axioms: none.
- [`FRT.Continuation.PopularityDynamics.reversed_response_rank`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L56) — type record 108 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S10 — Can aggregate relationship shares identify preference differences?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Aggregate formation counts with missing exposure denominators admit opposite signs; no demographic conclusion.

**Material claim / gap:** Valid formation tables with the same total exposure and same two formed counts can have positive, zero or negative conditional upward-formation contrast. Consequently no Boolean function of those aggregate observations classifies positive contrast for every valid table. The cross-product share comparison is an algebraic equivalence.

**Premises:** Formal: positive denominators and formed counts bounded by exposure for valid-table interpretation. Structural: observation removes the two separate exposure counts; contrast uses their cross-products.

**Limits:** Aggregate formed counts cannot substitute for subgroup exposure denominators. The three fixtures are mathematical populations, not evidence of demographic or gender sorting.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.MarketIdentification.no_sign_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L54) — type record 91 (zero-based); axioms: propext.
- [`FRT.Continuation.MarketIdentification.share_comparison`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L27) — type record 92 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.MarketIdentification.witness_contrasts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L46) — type record 89 (zero-based); axioms: propext.
- [`FRT.Continuation.MarketIdentification.witness_same_observation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L42) — type record 90 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S11 — Can matching patterns distinguish opportunity from willingness?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Sharp four-cell count constraints and named edge-factorization ambiguity, not equilibrium or causal diagnosis.

**Material claim / gap:** The exact possible right-willing counts are characterized by nonnegative four-cell tables with fixed total, left count and joint count, or a stated bound between formed and joint counts. Independently, the same Boolean feasible-edge mask can factor as restricted opportunity or restricted willingness, leaving common-capacity partial-assignment predicates equal.

**Premises:** Formal: count feasibility inequalities, common exposure set and censoring budget. Structural: feasible=exposed AND willing; assignment may return none; capacity proposition held identical across rivals.

**Limits:** Equality of feasible assignment predicates does not give an equilibrium distribution or identify the reason a missing edge is absent. The censoring budget is assumed, not estimated.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.ReciprocalSelection.censored_right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L39) — type record 147 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.ReciprocalSelection.opportunity_preference_edge_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L74) — type record 148 (zero-based); axioms: propext.
- [`FRT.Continuation.ReciprocalSelection.right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L19) — type record 146 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.RelationalMeasurement.partial_assignment_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L109) — type record 179 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S12 — What do directional totals, net scores and additive decompositions identify?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Min score is not joint event count; net/sum injectivity not feasibility; full rectangular grid for additive representation.

**Material claim / gap:** For bounded integer directional scores with nonnegative net d, possible min(p,q) values are exactly k≥0 with k+d≤m. Sum plus difference determine the ordered pair but do not ensure integer feasibility of arbitrary reported sum/net. On a full grid, all zero rectangle contrasts are equivalent to an additive actor-plus-partner representation; unrestricted relational effects admit gauge shifts. Four bounded errors produce contrast at most four times the error bound.

**Premises:** Formal: integer scales, nonnegative net orientation, fixed bounds, full grid with base actor/partner, error bounds for all four cells. Structural: overlap is the minimum of two totals; interval_right_count_iff is a separate contingency-table claim.

**Limits:** Minimum score is not a joint mutual-event count. Injectivity is not existence: parity and bounds remain. Sparse observed rectangles do not give the full-grid representation. The error bound is not claimed as a converse.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.RelationalMeasurement.actor_gauge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L93) — type record 174 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalMeasurement.additive_iff_rectangles`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L75) — type record 175 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalMeasurement.interval_right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L9) — type record 176 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.RelationalMeasurement.net_and_total_injective`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L63) — type record 177 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.RelationalMeasurement.overlap_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L48) — type record 178 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.RelationalMeasurement.rectangle_error_bound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L101) — type record 180 (zero-based); axioms: Classical.choice, Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S13 — Can influence be separated from choosing similar people?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Named ordinary traces agree under endogenous readiness/context relation; interventions separate named rivals only.

**Material claim / gap:** The stated influence, selection and shared-context mechanisms agree along every finite ordinary trace because ordinary inputs tie contact to the stipulated readiness/context relation. Named withholding and context-off inputs separate particular mechanisms in the declared update equations.

**Premises:** Structural: binary readiness/contact or Star state, exact ordinary update/record maps, fixed candidate/permit/withhold inputs and named witness initial state.

**Limits:** Ordinary-trace equality does not hold for arbitrary interventions; the separating fixtures demonstrate that restriction. A mathematical forced input is not authorization to compel real contact.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Coevolution.context_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L102) — type record 43 (zero-based); axioms: none.
- [`FRT.Continuation.Coevolution.ordinary_trace_equal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L78) — type record 49 (zero-based); axioms: propext.
- [`FRT.Continuation.Coevolution.withholding_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L96) — type record 55 (zero-based); axioms: none.
- [`FRT.Continuation.EndogenousDynamics.ordinary_all_horizons`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L17) — type record 79 (zero-based); axioms: none.
- [`FRT.Continuation.EndogenousDynamics.withholding_contact_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L23) — type record 83 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S14 — Does a person's assignment define their actual social exposure?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Finite catalog image and zero-stratum undefined conditional, not causal identification of realized contact.

**Material claim / gap:** Equal own assignment can coexist with different four-agent exposure values. For any supplied finite candidate list, the identified target list contains t exactly when a listed candidate matches the observation signature and maps to t. The conditionalCount interface returns none if the requested exposure stratum has zero design count.

**Premises:** Formal: decidable signature equality and finite candidate/design lists. Structural: explicit exposure mapping, one atom per design entry and signature filtering.

**Limits:** Candidate filtering cannot identify a target excluded from its catalog. Conditioning on realized contact is not causal identification. Zero support yields undefined conditional output, not zero effect.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Coevolution.mem_identified_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L173) — type record 48 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Coevolution.own_assignment_not_exposure`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L111) — type record 50 (zero-based); axioms: none.
- [`FRT.Continuation.Coevolution.zero_mass_undefined`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L191) — type record 56 (zero-based); axioms: Classical.choice, Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S15 — Do pairwise or marginal observations suffice for joint policy inference?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Three distinct countermodels: support, marginals and local policy incompatibility.

**Material claim / gap:** Equal seed support need not give equal normalized mass; equal actor-wise marginals need not give the same joint law; and actions available separately for each hidden bit need not be implementable by a function of a constant local observation. Each claim is demonstrated by a finite named countermodel.

**Premises:** Structural: list multiplicities are probability weights; aligned/opposed joint draws have fixed equal marginals; hidden-bit policy domain is Unit.

**Limits:** Support matching and local marginal matching are weaker than a compatible joint law. Worldwise action witnesses cannot be combined into an observation-measurable policy without a lifting argument.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Coevolution.equal_local_opposite_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L215) — type record 45 (zero-based); axioms: none.
- [`FRT.Continuation.Coevolution.hidden_bit_no_local_policy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L221) — type record 46 (zero-based); axioms: none.
- [`FRT.Continuation.Coevolution.initial_mass_mismatch`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L204) — type record 47 (zero-based); axioms: propext.
- [`FRT.Continuation.Coevolution.pointwise_not_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L226) — type record 51 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S16 — When can an observation-dependent joint stochastic model be projected safely?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Exact ordered seed projection with multiplicity and common accessible policy; support or normalized law alone insufficient.

**Material claim / gap:** If every full-state successor projects to the reduced successor and every emitted record agrees for every action/draw, one common public-history-and-device-draw policy produces equal traces. Mapping the entire ordered joint seed list exactly to the reduced list yields equal ordered transcript lists; positive original length transfers denominator positivity. Equal permitted-policy raw joint-weight functions cannot support different decoded targets.

**Premises:** Formal: universal pointwise successor/record compatibility, same choose function, same draw schedule and exact ordered initial map. Positivity is a separate hypothesis of seed_denominator, not seed_law_projection. The no-decoder theorem itself needs neither nonempty permitted policy class nor positive scales.

**Limits:** Compiled examples distinguish equal support from normalized law and equal laws from ordered-list equality. Matching support or using a policy with inaccessible private input does not establish projection. Raw-weight equality is not by itself a justified normalized-probability interpretation.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Coevolution.controlled_target_not_identified`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L297) — type record 44 (zero-based); axioms: Quot.sound.
- [`FRT.Continuation.Coevolution.seed_denominator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L285) — type record 52 (zero-based); axioms: propext.
- [`FRT.Continuation.Coevolution.seed_law_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265) — type record 54 (zero-based); axioms: none.
- [`FRT.Continuation.Coevolution.trace_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L244) — type record 53 (zero-based); axioms: none.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `FRTRegistryReview.s16_projection_contract` — `contracts-review/BoundaryContracts.lean:177`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.s16_support_insufficient` — `contracts-review/BoundaryContracts.lean:184`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.s16_ordered_list_stronger_than_law` — `contracts-review/BoundaryContracts.lean:192`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## S17 — What do the finite binary effect-count and recurrence bounds establish?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Separate exact integer box and recurrence bound; causal interpretation needs consistency and measurement.

**Material claim / gap:** For four nonnegative integer factual-cell capacities, freely choosing benefit/harm counts in their respective intervals yields every net integer effect from minus the two harm capacities to the two benefit capacities and nothing outside. Separately, a positive-scale recurrence dominated by gain times distance plus shock stays within a constant bound when the initial condition and every per-time bound inequality hold.

**Premises:** Formal: all four cell capacities nonnegative; arbitrary bounded integer allocations. Envelope: positive scale, initial distance bound, recurrence inequality and gain*bound+shock≤scale*bound at every time.

**Limits:** The two results are distinct. The finite box becomes a causal identified set only after consistency and population/measurement premises; the envelope assumes rather than derives the recurrence. No general endogenous-network causal theorem follows.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.EndogenousDynamics.effect_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L29) — type record 78 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.EndogenousDynamics.robust_envelope`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L51) — type record 82 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## G01 — Can independent goals each be possible but jointly impossible?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Replacement closure iff every goal family bundles; for a particular family only sufficient.

**Material claim / gap:** For a nonempty reached-profile set and a finite complete agent list, EVERY goal family being jointly attainable whenever its members are individually attainable is equivalent to replacement closure. For a single fixed goal family, replacement closure is sufficient, not necessary.

**Premises:** Formal: decidable Agent equality, complete finite list and a reached-profile witness. Structural: dependent outcome profile and replacement of a single coordinate.

**Limits:** Shared credits violate replacement closure and can make individually attainable goals jointly unattainable. A single successful goal combination does not prove closure. Reached must be linked to actual admissible histories for historical interpretation.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Capabilities.all_goals_joint_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L49) — type record 42 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Capabilities.bundle_on`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L27) — type record 41 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Scheduling.two_tasks_require_two_credits`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L80) — type record 197 (zero-based); axioms: Classical.choice, Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## G02 — Can practicing a relationship skill transfer to another context?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Stable address/interpretation and admitted matching feedback plus current allowed predicate; not general human transfer.

**Material claim / gap:** Training stores the most recent admitted feedback at the rule-selected address, falling back to the initial entry. Two addresses with equal initial entries and matching admitted feedback at every lesson give equal responses under the same current allowed predicate. Request-based transfer holds when request meaning is preserved, feedback confirms the project, later feedback is absent or agrees, and execution is allowed.

**Premises:** Formal: address equalities, stable later feedback and permission at the new encounter. Structural: optional confirmed labels, four concrete address rules, latest-wins memory and response filter.

**Limits:** Remembered response is not permission: denied filter returns none. Stable request equality and confirmation are assumptions, not a theory of human learning or a proof interpretation never changes.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PracticeTransfer.denied_response`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L68) — type record 115 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.PracticeTransfer.rehearsal_agreement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L85) — type record 117 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.PracticeTransfer.response_permitted`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L62) — type record 118 (zero-based); axioms: propext.
- [`FRT.Continuation.PracticeTransfer.train_lookup`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L47) — type record 116 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.PracticeTransfer.transfer_under_stable_interpretation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L109) — type record 119 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## G03 — Can capabilities persist beyond relationship exit?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Missing skill catalog, affordable methods and currently permitted route; preparation not actual learning or achievement.

**Material claim / gap:** A preparation plan exists iff every missing required skill is offered and in the catalog and the minimal required plan cost fits the budget. Method-selection versions choose one listed method per listed project/scenario. Route execution additionally requires nonempty current participant authorization and possessed skills. Exit or exact-scope revocation removes exactly the previously runnable routes that require the affected owner/scope; more skills preserve routes when auth is fixed.

**Premises:** Formal: finite catalogs/requirements/scenarios and Nat cost; exact membership and current auth. Structural: practiceCost sums catalog entries, so duplicates count repeatedly; route participants cannot be empty.

**Limits:** Feasible preparation is not completed learning, future permission, available opportunity or goal achievement. Scenario lists do not cover all futures automatically. Skill monotonicity holds auth fixed.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PortableCapability.canPrepare_alternative_methods`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L120) — type record 110 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.PortableCapability.canPrepare_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L68) — type record 109 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.PortableCapability.canPrepare_permitted_routes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L266) — type record 111 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.PortableCapability.runnable_after_exit_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L175) — type record 112 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.PortableCapability.runnable_after_revoke_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L197) — type record 113 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.PortableCapability.runnable_of_more_skills`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L225) — type record 114 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## G04 — Does providing help guarantee the recipient's independent achievement?

**Original status:** Candidate · **Primary level:** C3

**Scope decision:** Historical source-only support/duty project-ledger frame; no accepted proof or downstream effect.

**Material claim / gap:** At the separately pinned SR5 candidate source, executing a request whose action is exactly support slot or duty slot leaves the project ledger projection unchanged. This is only a source-inspected frame claim and is excluded from accepted root export/replay.

**Premises:** Candidate structural premise: Lifecycle.Material.Config/State, named action constructor and candidate attempt implementation. No accepted SR4 declaration exists for these roots in this audit.

**Limits:** Unchanged project ledger for one event does not establish that support cannot help, that duties lack effects, or that downstream achievements are absent. No promotion to accepted or compiled-with-SR4 result.

**C3 historical candidate sources (not accepted/exported):**
- [`FRT.Continuation.Lifecycle.Material.duty_not_achievement`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L162)
- [`FRT.Continuation.Lifecycle.Material.support_not_achievement`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L154)

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## G05 — Can relationship exit coexist with independent duties and other roles?

**Original status:** Candidate · **Primary level:** C3

**Scope decision:** Historical source-only closure and named operation frame/commutation, not arbitrary composition.

**Material claim / gap:** At the pinned candidate snapshot, either named participant can close a live current episode. Scoped episode steps preserve declared network/duties/book/projects fields; the named permitted role edit preserves episodes and commutes with the named episode operation. These are source-only candidate claims.

**Premises:** Candidate structural premises: trusted Catalog and Pair, actor identity, live ledger, exact localStep/stepAt/scopedStep/editRole operations and role permit. Closure does not require the joint authorization that would prevent withdrawal.

**Limits:** No claim covers every overlapping material operation, unknown slot or independently evolving obligation. A named operation frame is not general system independence. Candidate names remain excluded from accepted proofs.

**C3 historical candidate sources (not accepted/exported):**
- [`FRT.Continuation.Lifecycle.episode_frame`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L168)
- [`FRT.Continuation.Lifecycle.left_closes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L49)
- [`FRT.Continuation.Lifecycle.right_closes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L55)
- [`FRT.Continuation.Lifecycle.role_episode_frame`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L190)
- [`FRT.Continuation.Lifecycle.role_step_commutes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L472)

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## G06 — Can stale scope controls ever reauthorize a new episode?

**Original status:** Candidate · **Primary level:** C3

**Scope decision:** Historical initial FutureClear and serialized input scope; no promotion or authentication guarantee.

**Material claim / gap:** The pinned candidate defines fresh authorization satisfying FutureClear and preserves that property along its serialized input histories when initially true. Episode IDs and control keys at or below the original closure watermark remain ineffective in the stated later-history projections.

**Premises:** Candidate formal/structural premises: initial FutureClear, trusted catalog, fixed slot/incarnation/watermark model, exact serialized Input history, role permission and old-ID inequalities.

**Limits:** The initial invariant cannot be omitted. Source-level freshness is not cryptographic authentication or proof all external stale-key attacks are impossible. These four roots are excluded from accepted SR4 export.

**C3 historical candidate sources (not accepted/exported):**
- [`FRT.Continuation.Lifecycle.fresh_auth_clear`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L314)
- [`FRT.Continuation.Lifecycle.history_clear`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L438)
- [`FRT.Continuation.Lifecycle.history_old_control_inert`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L454)
- [`FRT.Continuation.Lifecycle.history_old_episode_inert`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L446)

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## L01 — Does costly helping establish genuine concern?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Weak score thresholds admit ties; direct valuation/private return confounded; exclusion is an assumption.

**Material claim / gap:** The folded score interval contains exactly scores inside the prior interval that satisfy every weak helped/declined threshold response. Direct valuation plus private return enters one total score: the two named motives with different direct valuation give identical ordinary compatible responses, while an imposed zero-private-return unit-cost comparison separates them.

**Premises:** Formal: integer cost/score and fixed prior; structural: both help/decline feasible, help means cost≤score and decline means score≤cost. The score is stable within each observed block; exclusions and gain interpretation are substantive assumptions.

**Limits:** Compiled equal-cost tie admits both labels. Compiled motive scores agree despite different direct valuation. The separation works only when the private-return exclusion actually holds; costly action alone is not a sincerity diagnosis.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Concern.same_ordinary_responses`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L93) — type record 76 (zero-based); axioms: propext.
- [`FRT.Continuation.Concern.within_scoreBounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L36) — type record 72 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Concern.zero_private_return_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L101) — type record 77 (zero-based); axioms: propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `FRTRegistryReview.l01_score_contract` — `contracts-review/BoundaryContracts.lean:200`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.l01_tie_admits_both` — `contracts-review/BoundaryContracts.lean:205`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.l01_private_return_rival` — `contracts-review/BoundaryContracts.lean:209`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.l01_exclusion_changes_compatibility` — `contracts-review/BoundaryContracts.lean:214`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## L02 — Can concern be bounded without knowing every motive?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Exact before/after/drift score set conditional on saturated scalar model; infeasible boxes none.

**Material claim / gap:** The reported interval, or none for infeasible score boxes, equals the set of responsiveness values for which some before score and after score satisfy their prior/response constraints and their difference minus responsiveness lies in the symmetric declared drift band. Empty score constraints yield no values.

**Premises:** Formal: Int scores, fixed finite weak-threshold records, common prior, Nat drift bound. Structural: two stable block scores and additive bounded nuisance change.

**Limits:** A nonempty widened set can contain zero or both signs. Sharpness is for this saturated scalar model, not a proof the drift budget is realistic, a universal concern measure or a causal effect in people.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Concern.responseBounds_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L72) — type record 73 (zero-based); axioms: Classical.choice, Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## L03 — Can error in reported choices undermine motive inference?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** One pooled integer flip budget and score cells; separate budgets change target.

**Material claim / gap:** For a fixed integer score, the count of incompatible response labels is the minimum number of flips needed while retaining costs. The finite score-cell partition records exactly score membership and violation count. Pairing before/after cells under one pooled flip budget and drift band gives exactly feasible responsiveness values; zero budget recovers the error-free model.

**Premises:** Formal: finite records, fixed costs/prior, nonnegative pooled count budget and drift. Structural: repairs keep or flip each helped Boolean; ties can make either label compatible; record absence is not a flip.

**Limits:** Separate per-block budgets would be a different feasible set. The theorem neither estimates the error rate nor handles arbitrary selection/missingness. Individual label dependence is unrestricted subject to the pooled count cap.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Concern.Repair.violations_le`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L40) — type record 69 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Concern.feasibleWithErrors_zero_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L163) — type record 70 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Concern.repair_at_violations`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L30) — type record 71 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.Concern.responsesWithErrors_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L131) — type record 75 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.Concern.scoreCells_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L90) — type record 74 (zero-based); axioms: Classical.choice, Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## L04 — Can multiple consistent moral perspectives conflict collectively?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Strict extension iff acyclic; nonempty finite menu retention even with cycles; direct incoming reduction only acyclic.

**Material claim / gap:** Every cited edge can be preserved in an irreflexive transitive relation exactly when the edge relation has no nonempty directed cycle. Independently, any nonempty finite eligible menu has an option without one-way incoming reachability, even in cyclic graphs. Only under acyclicity does retention reduce to absence of a direct incoming edge.

**Premises:** Formal: nonempty finite menu for existence; no-cycle condition for the direct-edge characterization. Structural: PreservesAll does not require a total/scalar order; Retained ignores reachability that has a return path; ineligible actions cannot mediate paths.

**Limits:** Compiled two-cycle has no strict preserving extension but retains an option with a direct incoming edge; compiled empty menu has none. Thus a cycle blocks one strict-ranking requirement, not all decision rules or moral reasoning.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PluralAgency.preservesAll_iff_no_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L53) — type record 97 (zero-based); axioms: none.
- [`FRT.Continuation.PluralAgency.retained_exists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L102) — type record 98 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.PluralAgency.retained_iff_no_incoming`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L111) — type record 99 (zero-based); axioms: none.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `FRTRegistryReview.l04_extension_contract` — `contracts-review/BoundaryContracts.lean:224`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.l04_cycle_retains_with_incoming` — `contracts-review/BoundaryContracts.lean:231`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.
- `FRTRegistryReview.l04_empty_menu_no_retained` — `contracts-review/BoundaryContracts.lean:248`; checked log `contracts-review/logs/boundary-contracts-with-axiom-audit.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## L05 — Can complete factual knowledge resolve all accounts of love?

**Original status:** Counterexample · **Primary level:** C0

**Scope decision:** Cartesian history/view model, nonempty interpretations and records ignoring views; no normative truth claim.

**Material claim / gap:** On the Cartesian product of factual histories and a fixed nonempty set of live interpretations, with records that ignore interpretation, knowing the claim across that product is equivalent to knowing each live interpretation claim in the original factual model. Nonemptiness is explicitly carried on both sides.

**Premises:** Formal: fixed live predicate and claim, nonempty live set for warranted statement; structural: admissibility is factual-admissible AND live-view, observation projects only factual history, and factivity separately needs actual admissibility.

**Limits:** History-dependent live views or observations revealing the view require a different construction. Complete factual information need not select a normative interpretation; the theorem is not a definition of genuine love.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PluralAgency.robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134) — type record 100 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## V01 — Does forced-action equivalence imply voluntary-interaction equivalence?

**Original status:** Analytical · **Primary level:** C3

**Scope decision:** Analytical offered-opportunity kernel and public-prefix factorization; private-uptake countermodel, no accepted adapter.

**Material claim / gap:** For a finite hidden-state response process and a common public-history offer policy, a transcript probability factors into a fixed offer-response weight and the product of public policy probabilities. Equality of these weights implies equality of covered policy laws. Recovering weights conversely requires positive coverage of each word. This says nothing about forced contact or a policy using hidden private information.

**Premises:** D: finite joint transition kernel includes local uptake and refusal; S: normalized initial/transition masses, policy independent of hidden state conditional on recorded public history, invariant response mechanism across policies; T: admissible offers and scopes are separately established.

**Limits:** No actual guard/local-information adapter or full VR1 Lean theorem. An empty policy family makes comparison uninformative; unobserved or zero-coverage words remain unresolved.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Probabilistic.localMove_norm`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L50) — type record 135 (zero-based); axioms: Quot.sound, propext.
- [`FRT.adaptive_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L178) — type record 276 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## V02 — Can randomized invitations identify effects of actual interaction?

**Original status:** Analytical · **Primary level:** C3

**Scope decision:** Analytical principal offer-effect bounds, randomized positive arms and p>0; finite integer checks not contact effects.

**Material claim / gap:** For binary G,Y0,Y1 and p=P(G=1)>0, the potential-accepter offer contrast equals (a-r)/p, where a=E[G Y1] and r=E[G Y0]. The feasible r interval is [max(0,b+p-1),min(p,b)], b=E[Y0]. This yields exactly the stated offer-effect bounds over unrestricted population mixtures, not the whole-population contact effect.

**Premises:** S: randomized offer independent of complete type, both assignment arms positive, consistency, one-sided participation and authorized outcome observation even for decliners; D: arbitrary coupling of the two outcomes within each uptake stratum; E: the outcome itself must be defined and measured.

**Limits:** Finite enumeration verifies integer supports only. No Lean proof, actual FRT adapter, human estimand validation, exclusion assumption, or continuous proof replay is supplied by these checks.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## V03 — Can a shared authorization prefix tighten principal-stratum bounds?

**Original status:** Analytical · **Primary level:** C3

**Scope decision:** Analytical common eligibility and free coupling; overlap zero yields undefined, no actual protocol lift.

**Material claim / gap:** Retain analytical: same shared eligibility event, valid marginals and free couplings; for s=0 the conditional contrast is undefined. Positive overlap limits are not silently interpreted as a closed interval for finite uniform cohorts.

**Premises:** D: same event E across counterfactual regimes, not equal marginal eligibility; S: identified accurate marginals, arbitrary population mixtures and free outcome labels conditional on type; T: eligibility, closure and scope must be derived from actual histories. Zero denominator is excluded.

**Limits:** No witness lifting to actual FRT protocol. If lower overlap is zero, report the possible undefined target and the positive-overlap union/limits. A finite uniform population has discrete attainable ratios.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## V04 — Can a full response-tree model yield sharp identified sets?

**Original status:** Analytical · **Primary level:** C3

**Scope decision:** Analytical normalized complete type LP, positive denominator separate; no certified generator or solver proof.

**Material claim / gap:** For a finite, complete set of admissible deterministic response types and unrestricted normalized mixture weights, the identified linear target set is the image of the nonempty polytope {x>=0:Ax=b}. Minima and maxima are attained and convex mixing fills the interval. A feasible primal witness plus a matching dual inequality certifies an endpoint. Conditional ratios need their own denominator conditions.

**Premises:** D: complete type enumeration and normalized columns; S: one common type mixture independent of randomized regime, known observation likelihood and accurate b; T: all local-policy, permission, stock and history constraints are encoded. Independence restrictions may be nonlinear and therefore absent from the LP.

**Limits:** No certified type generator, exact LP certificate implementation, formal sharpness bridge, or proof of actual-model completeness. An infeasible polytope rejects the model/data conjunction; it is not an assertion about a relationship.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## V05 — Can a third regime identify overlap between two voluntary allocation regimes?

**Original status:** Analytical · **Primary level:** C3

**Scope decision:** Analytical shared exact-one request bits and common eligibility; network unit, no actual guarded lift.

**Material claim / gap:** For a network of three participants with the same valid local request bit across its two contexts, common E, and allocation only when exactly one endpoint requests, (D0,D1,D2) has even parity. Thus 2s=p0+p1-p2. Nonnegative masses of 000,110,101,011 and their complementary request orientations establish the stated saturated feasibility claim.

**Premises:** D: AB/AC/BC counterfactual pair regimes, exactly-one collision rule, common eligibility, identical local information/request bits, one-unit stock reset only between counterfactual regimes; S: randomized positive arms and free network-outcome labels; T: grants are current and authorization is independent of eligibility.

**Limits:** No actual guarded-protocol adapter. The both-success unit is a network, not necessarily the same winning individual. Nonbalanced receipt orientation or protocol-derived outcomes can impose extra restrictions; s=0 leaves theta undefined.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## V06 — Are all pairwise compatible receipts jointly realizable?

**Original status:** Analytical · **Primary level:** C3

**Scope decision:** Analytical pairwise/triple/full-tree relaxation separation under oriented receipts; not universal strictness.

**Material claim / gap:** A family of independently valid pairwise couplings need not extend to one triple law, and a triple law supported on pairwise-compatible oriented receipts need not arise from one shared request vector. In the stated balanced saturated model, clique compatibility adds s<=m-p2 while full shared requests fix s=(p0+p1-p2)/2.

**Premises:** D: distinguish separate pair couplings M2a, a common triple distribution M2b, and full response-tree mixtures M3; S: balanced oriented receipt marginals and free outcome labels. The target must be defined on the distribution actually present.

**Limits:** This is one strict separation example, not strictness of every adjacent relaxation for every dataset. Binary success bits alone lose the oriented-receipt restriction. Actual full-tree compatibility remains unproved.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## V07 — How sensitive are sharp conclusions to changing local strategies across regimes?

**Original status:** Analytical · **Primary level:** C3

**Scope decision:** Analytical odd-parity mass budget with shared eligibility and free couplings, not measured violation rate.

**Material claim / gap:** At fixed overlap s, D0 XOR D1 has probability p0+p1-2s. Its minimum possible mismatch with D2 is the absolute difference from p2. Under unrestricted eligible patterns, an unconditional odd-parity mass budget delta gives exactly the stated interval for s; the oriented clique model also requires s<=m-p2.

**Premises:** D: retain shared eligibility and the chosen permitted pattern class; S: delta bounds unconditional latent odd-parity mass, arbitrary nesting/coupling and free outcomes. A specified fraction of policy violations can imply the bound, but the converse does not identify that fraction.

**Limits:** No measured human threshold or calibrated protocol violation rate. If deviations change eligibility, information, grants or outcome constraints, this model may be only an outer relaxation or inapplicable. Actual dynamic lifting remains open.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## V08 — Can global response trees be decomposed into local bags?

**Original status:** Analytical · **Primary level:** C3

**Scope decision:** Analytical running-intersection bag gluing, full separator laws and bag-local targets; global constraints outside bags unresolved.

**Material claim / gap:** On a finite tree of bags satisfying running intersection, normalized bag laws with equal complete separator marginals can be glued by conditional sampling. The resulting joint law preserves each bag marginal and every constraint contained in a bag. It preserves sums of bag-local expectations and positive-denominator ratios of those sums.

**Premises:** D: full strategy/history variables, running intersection and every global constraint represented in a bag; S: full separator agreement and arbitrary dependence allowed. Zero-mass separators are never sampled; required additional cross-bag independence is a separate restriction.

**Limits:** No actual decomposition/extraction checker or general complexity result. Loopy graphs, coarse observable separators, cross-bag constraints, or cross-bag targets require further reasoning.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O01 — What causes a particular person to fall in love?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open causal/person-specific falling-in-love target; toy rival models do not identify human causes.

**Material claim / gap:** The cited finite models exhibit pairs of stipulated internal mechanisms that agree on every considered finite observation trace. They disprove a universal decoder on those model classes. They do not determine the cause of one person’s attraction or rule out identification with additional validated observations.

**Premises:** D: Communication collapses attraction/friendliness through observableFactors; EvaluatorDynamics uses the fixed learn/transform rules and binary states; E/S: human construct, target population, causal regime and calibrated observation law are unspecified.

**Limits:** Retain open. No empirical target proof or causal forecast; a separately specified discriminating measurement and ethically valid design are needed.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Communication.opposed_attraction_same_adaptive_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L101) — type record 67 (zero-based); axioms: propext.
- [`FRT.Continuation.mechanisms_choice_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L58) — type record 245 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O02 — Does continued effort improve the chance of voluntary relationship formation?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open human causal effort target; no optimal effort prescription or guarantee.

**Material claim / gap:** Portable preparation characterizes whether one affordable skill plan leaves a runnable route in every separately supplied scenario. Revocation at execution aborts a required action. Neither statement gives a probability law under which continued effort increases future voluntary formation.

**Premises:** F/D: finite catalogs, practice cost, offered skills, predeclared scenarios and route permissions; T: current permission at execution; E/S: effort, future opportunity and relationship outcome mechanisms have no identified causal model.

**Limits:** Retain open. No persuasion policy or optimal effort prescription follows; future independently chosen goals and permission must be modeled separately.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PortableCapability.canPrepare_permitted_routes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L266) — type record 111 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.RelationalKernel.revoke_at_execution_aborts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L249) — type record 171 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O03 — Can two people intentionally become more compatible over time?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open empirical intentional compatibility improvement; formal possibilities only.

**Material claim / gap:** The cited composability result characterizes joint attainability of all independently attainable goals by closure under coordinate replacement, for a nonempty reached set with complete finite agent coverage. The interval theorem characterizes an integer difference under stipulated nonempty intervals and drift. Neither entails human compatibility improvement.

**Premises:** F: DecidableEq Agent, complete finite list, nonempty reached set, ordered before/after intervals and nonnegative drift; D: arbitrary goal predicates and replacement closure; E: comparable compatibility measures and transformation processes are absent.

**Limits:** Retain open. Actual joint constraints, stable measurement interpretation and voluntarily selected goals need an independent bridge.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Attributes.bounded_drift_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L218) — type record 22 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.Capabilities.all_goals_joint_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L49) — type record 42 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O04 — What predicts long-term satisfaction, commitment and separation?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open longitudinal prediction; no calibrated satisfaction or separation outcome model.

**Material claim / gap:** The formal endorsement witness is existential over a time-indexed acceptability predicate; it demonstrates possible reversal. Episode closure is a deterministic ledger transition for a current live episode. These provide no predictor, rate or causal mechanism of long-term satisfaction or separation.

**Premises:** D: Commitment stores a declared plan; Endorses applies an externally chosen predicate; episode phase/ID determine closure; T: accepted close event is trusted; E/S: longitudinal measurements and predictive population design remain unspecified.

**Limits:** Retain open. Distinguish a declared plan, current endorsement, episode state, satisfaction and physical behavior before any predictive validation.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.RelationshipEpisodes.unilateral_close`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L73) — type record 94 (zero-based); axioms: propext.
- [`FRT.Continuation.endorsement_can_reverse`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L62) — type record 234 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O05 — How do family, religious institutions and cultural norms causally affect relationships?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open causal effects of institutions, family and culture; structural roles not effects.

**Material claim / gap:** The role contract proves that an allowed request has the declared stakeholder footprint and scope; it does not derive their real-world legitimacy. The norm witness makes equal compliance coexist with opposite stipulated endorsement. Neither result identifies cultural, family or religious causal effects.

**Premises:** F/D: contract derive/scopeFor functions, matching declared participants and external willingness; T: authenticated actor, institutional/controller catalogs; N: who legitimately has authority; E/S: exposure and cultural measures.

**Limits:** Retain open. Population-specific causal and measurement evidence and explicit normative scope are required; involvement alone does not establish authority.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.SocialNorms.same_compliance_opposite_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L167) — type record 208 (zero-based); axioms: none.
- [`FRT.Continuation.SocialRoles.Contract.allowed_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L172) — type record 210 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O06 — Can hypergamy, assortative mating or alternative-partner choice be explained causally?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open causal sorting/exposure and matching; conditional aggregate nonidentification only.

**Material claim / gap:** No decoder of total exposure plus formation counts correctly determines the conditional rate sign on every valid table in the specified class. An exposure mask and a willingness mask can also produce the same feasible edges. These are bounded nonidentification claims, not a causal explanation of population sorting.

**Premises:** F/D: positive exposure counts, counts bounded by exposures, fixed symbolic rank dimension, conjunction of masks and common capacity rules; E/S: population categories, alternatives and mechanisms are not identified.

**Limits:** Retain open. No universal gender/rank conclusion; justified availability and selection measurements are needed.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.MarketIdentification.no_sign_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L54) — type record 91 (zero-based); axioms: propext.
- [`FRT.Continuation.ReciprocalSelection.opportunity_preference_edge_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L74) — type record 148 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O07 — What is genuine love, and can it be measured universally?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open measurement/normative target; score sets and plural accounts restricted.

**Material claim / gap:** Concern bounds exactly characterize integer score differences compatible with declared threshold records and bounded private-payoff drift; interpretation-robust knowledge is a Cartesian product equivalence across a declared live account set. Neither statement defines genuine love or measures it universally.

**Premises:** D: weak help/decline thresholds permit ties, score intervals may be empty, fixed history-independent live accounts; E: truthful measurement and construct meaning; N: account choice and interpretation.

**Limits:** Retain open. A motive classifier or universal scale is not licensed. Formal constraints and empirical/normative justification stay separate.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Concern.responseBounds_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L72) — type record 73 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.PluralAgency.robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134) — type record 100 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O08 — Can forgiveness or repair be distinguished from reconciliation and obligation?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open repair/forgiveness effects; separate closure and permission, no obligation.

**Material claim / gap:** A modeled episode can close while contact scope is absent, and a finite nonempty eligible menu has a retained option under the one-way priority relation. These are independent protocol and order facts; no forgiveness, repair effect, reconciliation duty or behavioral response follows.

**Premises:** F/D: current live episode, nonempty finite menu, stipulated priority/eligibility; T: trusted close event; N/E: harm, repair, forgiveness and duties require separate definitions and justification.

**Limits:** Retain open. Independent repair and current contact permission require separate modeling and empirical/ethical review.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PluralAgency.retained_exists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L102) — type record 98 (zero-based); axioms: Classical.choice, Quot.sound, propext.
- [`FRT.Continuation.RelationshipEpisodes.guarded_close_without_contact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L183) — type record 181 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O09 — What constitutes flourishing and moral development through relationships?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open flourishing and moral development constructs; formal capability not wellbeing.

**Material claim / gap:** Adding possessed skills preserves an already runnable route with the same authorization and route requirements. Robust knowledge across accounts preserves the declared product interpretation. Neither makes the route valuable, guarantees achievement, or defines flourishing.

**Premises:** F/D: pointwise skill inclusion, fixed auth, fixed route and eligible interpretations; E: wellbeing, opportunity and outcomes; N: agent-selected goals and welfare accounts.

**Limits:** Retain open. Separate capability, permission, achieved outcome and independently chosen wellbeing measures.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PluralAgency.robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134) — type record 100 (zero-based); axioms: none.
- [`FRT.Continuation.PortableCapability.runnable_of_more_skills`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L225) — type record 114 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O10 — How do people recover and maintain networks after separation?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open recovery trajectories; ledger closure is not relocation or psychological recovery.

**Material claim / gap:** The accepted leave function returns a closed current episode together with a supplied false physical-feasibility flag. This separates ledger closure from successful relocation. It contains no affective recovery, time-course or persistence-of-support theorem.

**Premises:** D: leave is pair(close ledger, physicalFeasibility), live current ID; T: genuine leave event; E/S: recovery measures, residence, safety and networks; historical Lifecycle is candidate-only.

**Limits:** Retain open. Historical SR5 lifecycle candidates were not imported or accepted; no prescribed recovery stages follow.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.PersistenceExit.live_episode_closes_without_resources`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L91) — type record 95 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O11 — Can all existing formal mechanisms compose without losing guarantees?

**Original status:** Open · **Primary level:** C3

**Scope decision:** Open formal composition; restricted projection and guard do not prove whole system.

**Material claim / gap:** Trace projection preserves ordered observations when every coupled transition and report agrees under one projection and both systems use the same shared-record policy. Seed-law projection additionally requires equality of the mapped ordered joint seed list, including multiplicities. This is a restricted preservation bridge, not composition of all components.

**Premises:** F: pointwise successor/report compatibility and exact mapped seed-list equality; D: shared policy and initial empty record; T: guards and local information need additional adapters; S: multiplicities encode rational law, positive size needed to interpret probabilities.

**Limits:** Retain open. Initialization, shared writes, resource conflicts, joint noise and forward/back local-strategy lifting remain unproved end to end.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Coevolution.seed_law_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265) — type record 54 (zero-based); axioms: none.
- [`FRT.Continuation.Coevolution.trace_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L244) — type record 53 (zero-based); axioms: none.
- [`FRT.Continuation.RelationalKernel.allowed_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L57) — type record 149 (zero-based); axioms: Quot.sound, propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O12 — Does the playable Town faithfully implement all FRT mathematics?

**Original status:** Open · **Primary level:** C3

**Scope decision:** Open product correspondence; finite fixture parity not complete refinement.

**Material claim / gap:** The audience-retention theorem establishes filter-before-cap equality for one update. The budget theorem conserves a successfully debited natural-number amount; the formation theorem blocks a pre-episode when either supplied willingness bit is false. These subclaims do not cover all simulator, scheduler, serializer or renderer behavior.

**Premises:** F/D: exact functions, input guards, newest-first log and audience predicate; T: true visibility and willingness inputs; E: no human parameter interpretation; engineering correspondence requires a declared implementation relation.

**Limits:** Retain open. A whole implementation refinement proof or explicitly complete finite certification is absent.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.AutonomousTown.retainFor_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L64) — type record 4 (zero-based); axioms: propext.
- [`FRT.Continuation.LivingWorld.refusal_blocks_formation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L39) — type record 84 (zero-based); axioms: propext.
- [`FRT.Continuation.LivingWorld.spend_conserves`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L9) — type record 85 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O13 — Can a FRT mechanism be falsified and outperform existing explanations?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open empirical prediction/falsification against baselines, no superiority claim.

**Material claim / gap:** The registry proposes scientific evaluation but contains no cited theorem or dataset establishing comparative predictive superiority. A mathematical observation-equivalence witness constrains a chosen experiment; it does not establish universal unfalsifiability or performance against empirical competitors.

**Premises:** S: preregistered estimand, sampling, rival models, uncertainty and held-out evaluation; E: validated observations/outcomes; T/N: ethically authorized data and design.

**Limits:** Retain open. A discriminating prediction, baseline and independent evaluation must be specified before claiming success.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O14 — Can empirical validation generalize across cultures and relationship types?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open transport across actual populations and contexts; polymorphism not invariance.

**Material claim / gap:** No cited transport theorem connects a measured source population to new cultures or relationship types. Abstract polymorphism of a Lean type does not establish measurement invariance or causal transport across actual populations.

**Premises:** E/S: population definitions, sampling/selection, measurement invariance and heterogeneity; N/T: context-specific interpretation and authorized measurement.

**Limits:** Retain open. Explicit transport assumptions and suitable independent evidence are missing.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O15 — Can actual consent, coercion, or identity be inferred reliably from records?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open consent/coercion/identity measurement and external authentication; guards insufficient.

**Material claim / gap:** Revoking a required participant’s exact scope falsifies the modeled Permits predicate. A request with actor=none is blocked. These facts do not prove that an actor=some i field is authentic, that a grant is freely given, or that a record detects coercion.

**Premises:** F/D: scope equality, member premise, Boolean grants and actor Option; T: authenticated identity and trusted current ledger; E/N: actual free refusal and coercion cannot be inferred from those data constructors.

**Limits:** Retain open. External authentication and voluntariness assumptions require explicit verification beyond this kernel.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Authorization.revoke_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L56) — type record 34 (zero-based); axioms: Quot.sound, propext.
- [`FRT.Continuation.SocialRoles.Contract.unauthenticated_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L213) — type record 216 (zero-based); axioms: propext.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O16 — Can global stochastic decentralized planning handle arbitrary networks and resources?

**Original status:** Open · **Primary level:** C3

**Scope decision:** Open arbitrary stochastic decentralized resource/network synthesis; fixed projection not lifting.

**Material claim / gap:** One-round local realizability requires a single pair of observation-based policies that works in every admissible world. Indistinguishable worlds with conflicting actions obstruct it. Seed projection covers a fixed compatible shared policy, not arbitrary stochastic decentralized planning.

**Premises:** F/D: nonempty possible-world domain, fixed observation maps and valid-action predicate; S: specified joint disturbances and initialization; T: resource and permission dynamics must be encoded.

**Limits:** Retain open. No arbitrary-network synthesis or universal local-policy lifting theorem is supplied.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.Continuation.Coevolution.hidden_bit_no_local_policy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L221) — type record 46 (zero-based); axioms: none.
- [`FRT.Continuation.Coevolution.seed_law_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265) — type record 54 (zero-based); axioms: none.
- [`FRT.Continuation.local_conflict_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L24) — type record 87 (zero-based); axioms: none.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## O17 — Which FRT results are genuinely original mathematical contributions?

**Original status:** Open · **Primary level:** C3

**Scope decision:** Open originality/literature assessment, no novelty inference from theorem counts.

**Material claim / gap:** Theorem validity and source correspondence do not certify originality. The cited response-type, coupling, parity and gluing arguments must be compared against prior work at their exact hypotheses and conclusions before any new general result is claimed.

**Premises:** S: theorem-level comparison and source access record; E: empirical originality is a different claim; no Lean binder can substitute for a literature priority assessment.

**Limits:** Retain open. No external human peer-review or novelty verdict; do not turn declaration counts into a discovery claim.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X01 — What conditions preserve strict preference when a weak relation changes?

**Original status:** Formal · **Primary level:** C0

**Scope decision:** Accepted pointwise-equivalence strict-invariance theorem; optional pair-local weakening separately supported by scratch bridge.

**Material claim / gap:** The accepted result is global pointwise relation equivalence implies strict comparison equivalence at each pair. A pair-local sufficient condition has a separately checked external scratch bridge; it is not a new accepted FRT theorem.

**Premises:** F: implicit universe, type X, relations p,q; explicit stable: forall x y, p x y iff q x y and x,y; D: Strict r x y = r x y and not r y x. No instance binder. Accepted proof axioms: propext.

**Limits:** The accepted theorem remains accepted; scratch bridges are verification evidence, not added foundations. Sandboxed independent kernel replay is environment-blocked. Human preference interpretation and empirical graph measurement remain external.

**C0 direct theorem references (related only for nonaccepted targets):**
- [`FRT.strict_invariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L43) — type record 300 (zero-based); axioms: propext.

**C1 supplemental checked scratch results (previous session, normal Lean kernel):**
- `FRTRegistryReviewX01.pair_local_invariance` — `analytical-review/X01Contracts.lean:18`; checked log `analytical-review/x01-contracts-final.log`.
- `FRTRegistryReviewX01.accepted_to_contract` — `analytical-review/X01Contracts.lean:28`; checked log `analytical-review/x01-contracts-final.log`.
- `FRTRegistryReviewX01.contract_to_accepted_shape` — `analytical-review/X01Contracts.lean:35`; checked log `analytical-review/x01-contracts-final.log`.
- `FRTRegistryReviewX01.nonempty_strict_witness` — `analytical-review/X01Contracts.lean:44`; checked log `analytical-review/x01-contracts-final.log`.
- `FRTRegistryReviewX01.same_self_observations` — `analytical-review/X01Contracts.lean:48`; checked log `analytical-review/x01-contracts-final.log`.
- `FRTRegistryReviewX01.same_self_observations_different_strict` — `analytical-review/X01Contracts.lean:51`; checked log `analytical-review/x01-contracts-final.log`.
- `FRTRegistryReviewX01.forward_only_counterexample` — `analytical-review/X01Contracts.lean:58`; checked log `analytical-review/x01-contracts-final.log`.
- `FRTRegistryReviewX01.converse_counterexample` — `analytical-review/X01Contracts.lean:64`; checked log `analytical-review/x01-contracts-final.log`.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X02 — How does interpersonal trust form, calibrate and recover after betrayal?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open calibrated trust formation/repair; duplicate and truthful-record lemmas not trustworthiness.

**Material claim / gap:** Truthful-delivery knowledge is conditional on truth throughout every compatible admissible history. Duplicate-copy invariance assumes already verified shared origin and matching bit. Neither condition identifies trustworthiness or calibrates a person’s trust/reliance dynamics.

**Premises:** F/D: appended record retains old observation, truthful-delivery premise, declared source ID and roster; T: actual provenance; E/S: reliability beliefs, reliance, vulnerability and trust calibration.

**Limits:** Retain open. No empirically calibrated trust-learning or betrayal-repair model; distinguish need-based reliance from trust.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X03 — When does jealousy or fear of losing a partner change behavior?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open jealousy/fear mechanisms; preference and edge rivals not diagnoses.

**Material claim / gap:** Binary evaluator and feasible-edge rivals establish ambiguity about preference versus belief or availability in their stipulated response maps. The cited formal states do not measure jealousy, entitlement or fear, so their nonidentification examples cannot diagnose those affects.

**Premises:** D: binary desire/belief and exposure/willingness masks; E: distinct affect and perceived/actual alternatives; S/N: causal interpretation and autonomous response choices.

**Limits:** Retain open. A rival affect model, calibrated measures and defensible intervention regime remain unspecified.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X04 — How do loneliness, belonging and social isolation interact with relationships?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open loneliness/belonging measures and causal effects; topology not subjective state.

**Material claim / gap:** An abstract social topology or correlated response law does not encode a validated mapping from tie count to loneliness, belonging or wellbeing. The related formal knowledge/capability results cannot establish a psychological effect without that mapping.

**Premises:** D: typed ties and observer projections; E: subjective loneliness, support access and chosen solitude; S: target population and measurement law; N: chosen goals.

**Limits:** Retain open. Separate structural and subjective measures and their population-specific validity are unresolved.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X05 — How do friendship and family ties evolve independently of romantic ties?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open nonromantic longitudinal mechanisms; candidate episode frames remain unaccepted.

**Material claim / gap:** Typed role and tie layers allow separate representation; this alone gives no longitudinal causal law for friendship or family. Historical SR5 episode frame claims are candidates and cannot be imported as accepted evidence for this question.

**Premises:** D: independent layer types, permitted edits and historical candidate episode frames; T: role/scope boundaries; E/S: nonromantic life-course mechanisms.

**Limits:** Retain open and preserve candidate status. No SR5 implementation, acceptance or nonromantic empirical inference was performed.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X06 — What distinguishes attraction, attachment, dependence, and practical persistence?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open joint measurement of attraction/attachment/dependence; move and intent distinct.

**Material claim / gap:** The physical-persistence model separates intent and feasibility from whether a move occurred. A changing report flag or a closed episode is a different variable. None of these is a validated joint measurement of attraction, attachment or dependence.

**Premises:** D: Boolean movement/feasibility and declared episode state; E: attraction, attachment, housing constraints and dependence; S: repeated measurement comparability and causal alternatives.

**Limits:** Retain open. Distinct latent constructs, measurements and plausible safety-aware rivals require separate evidence.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X07 — Can social power, dependency or coercion invalidate inferred voluntary choice?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open empirical power/coercion measurement; controller countermodel cannot detect actual coercion.

**Material claim / gap:** A controller can preserve an observed performed trajectory while suppressing counterfactual policy variation in the specified protocol. Therefore a successful guard check or matching replay is insufficient to certify actual autonomy. This is an epistemic warning within the model, not a detector of real coercion.

**Premises:** D: route/actual/advance functions and controller counterfactuals; T: genuine current permission and identity; E/N: real freedom to refuse, threats, power and safe alternatives.

**Limits:** Retain open. Governance, external voluntariness and power measurements are unresolved; no person-level diagnosis follows.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X08 — How do digital platforms, algorithms and online identity shape acquaintance?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open platform identity and algorithmic effects; toy exposure/response rivals only.

**Material claim / gap:** The popularity witness swaps exposure/response factors while keeping their products and hence finite adaptive trace weights equal at the fixed scale. The endogenous-dynamics witness matches ordinary traces despite different intervention responses. These toy mechanisms do not audit any actual digital platform.

**Premises:** D: kernel scale 48, bounded integer exposure/response masses, fixed public favorite update; S/E: platform identity, assignment/exposure, missing impressions and calibrated response mechanisms; T: authorized data.

**Limits:** Retain open. No platform-specific identity, algorithmic causal effect, or empirical explanation is identified.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X09 — Can repair of a relationship restore trust without restoring the relationship?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open trust repair without reconciliation; structural separation does not prove effect.

**Material claim / gap:** Episode closure and absence of contact can coexist in the ledger, and reasons can be represented on an independent eligible menu. This logical separation does not prove that an act repairs trust, requires forgiveness, or restores a relationship.

**Premises:** D: live/current episode and scoped permission; N/E: reparative meaning, harm, accountability and trustworthiness; T: independently authorized action.

**Limits:** Retain open. Model repair independently of reconciliation and evaluate any effect separately; current permission is not implied.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X10 — How does unequal resource access affect relationship dependence and bargaining?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open unequal-resource bargaining/welfare; shared-capacity obstruction not human effect.

**Material claim / gap:** Coordinate replacement can fail under shared capacity, while physical exit may be infeasible despite a closed episode. These facts constrain admissible bargaining models but do not supply a welfare theorem or estimate the effects of unequal resources.

**Premises:** D: shared stock, feasible profiles, ownership and physical feasibility; N: legitimate control and welfare criterion; E/S: dependence and outside opportunities; T: independently valid permissions.

**Limits:** Retain open. Voluntary bargaining, safe alternatives and welfare assumptions require explicit formal and empirical treatment.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X11 — How do life events and shocks change relationship trajectories?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open actual stress and shock pathways; conditional recurrence not causal model.

**Material claim / gap:** A supplied recurrence inequality plus a positive scale and a uniform shock/gain budget bounds a modeled distance. This is a conditional numerical invariant, not a model of what causes a life event or how real stress changes a relationship.

**Premises:** F: positive scale, initial distance bound, per-step inequality and gain/shock budget; D: time-indexed natural-number envelope; E/S: stress exposure, timing and population heterogeneity.

**Limits:** Retain open. Actual stress pathways, longitudinal calibration and distinguishable rival mechanisms are missing.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X12 — How do language, misunderstanding and different local meanings affect connection?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open language/pragmatics construct; stable meaning assumed, not inferred.

**Material claim / gap:** A learned label transfers when the request address matches, admitted feedback remains absent or agrees, and the new action is allowed. Truthful delivery similarly assumes semantic truth across compatible histories. These conditions do not provide a general theory of language or cultural pragmatics.

**Premises:** F/D: request address, confirmed label and stable later feedback; T: verification of feedback and current permission; E/S: shared or changing meaning and contextual interpretation.

**Limits:** Retain open. No universal communication advice; interpretation stability must itself be justified.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X13 — When does a relationship help or hinder independent identity and autonomy?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open identity/autonomy/wellbeing; preparation and measurement bounds not validated outcomes.

**Material claim / gap:** Interval-compatible change and affordable portable preparation characterize stipulated measurements and route menus. They do not identify changes in autonomy, identity or wellbeing. Historical LifecycleMaterial remains unaccepted candidate evidence in this registry.

**Premises:** D: integer score intervals, budget/skill catalog, fixed scenarios and candidate material ledger; E: comparable identity/development measures; N: independently chosen ends and welfare interpretation; T: current scope.

**Limits:** Retain open. Delivered preparation is not achievement; goal availability, identity interpretation and wellbeing effects need separate justification.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X14 — Can a model represent multiple simultaneous commitments without assuming exclusivity?

**Original status:** Open · **Primary level:** C3

**Scope decision:** Open arbitrary overlapping commitments; historical SR5 candidate frames not promoted.

**Material claim / gap:** The accepted single-current-episode ledger and a plural priority graph do not prove composition of arbitrarily overlapping commitments. Multi-slot and optional-exclusivity claims linked through G05/G06 remain historical candidates, with shared-resource and withdrawal-order obligations unresolved.

**Premises:** D: initialized valid catalog, slots, distinct scopes, shared capacity and optional exclusivity; T: event ownership and withdrawal ordering; N: no preferred relationship arrangement follows.

**Limits:** Retain open. No multi-slot implementation, accepted composition proof, or stage advancement was performed.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X15 — How do privacy choices and selective disclosure change social learning?

**Original status:** Open · **Primary level:** C3

**Scope decision:** Open formal endogenous privacy-learning tradeoff; scoped filters alone do not optimize.

**Material claim / gap:** Appending a signal preserves prior record distinctions, while audience narrowing removes visible edges in an already annotated chronological graph. These operators do not determine an optimal privacy-learning tradeoff or equate a private fact with a missing measurement.

**Premises:** F/D: retained original record, authorized audience projection, existing annotation and parent<child ordering; T: true provenance, scope and retention; E/S: endogenous disclosure and missingness mechanisms; N: privacy goals.

**Limits:** Retain open. Authorized observation policy, endogenous choice to disclose and information retention require a separate tradeoff model.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

## X16 — How do moral or religious commitments affect incompatible preferences and choices?

**Original status:** Open · **Primary level:** C2

**Scope decision:** Open empirical/normative moral and religious effects; formal account structures not moral verdicts.

**Material claim / gap:** The priority and interpretation constructions formalize consequences of a declared account set. WithInterpretations assumes Cartesian admissibility of history and view; identical records can leave accounts disagreeing. This does not rank people, establish moral truth, or infer a religious causal effect.

**Premises:** D: eligible menus, priority graph, fixed nonempty live views and product admissibility; N: account authority/justification; E/S: institutional exposure and population measurement; T: authority remains separate from permission.

**Limits:** Retain open. Empirical and normative questions require separate evidence; no universal theological or moral conclusion is supplied.

**C2:** No human applicability verified. Interpretive/empirical claims remain subject to the above limits.

