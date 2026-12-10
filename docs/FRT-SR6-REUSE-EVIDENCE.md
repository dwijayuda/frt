# SR6 theorem reuse and evidence crosswalk
Design-only ledger, 2026-12-10; CC BY 4.0 original annotations, FRT contributors. Exact accepted infrastructure parent 3e248b39aa6b7849638a995c31eee2241c41a257, accepted SR5 da163396f73c2e258f148bef5400f6c9df801708. Actual accepted-infrastructure theory logs [push 148744010809](https://github.com/dwijayuda/frt/actions/runs/48427237949/job/148744010809) and [PR 148744086212](https://github.com/dwijayuda/frt/actions/runs/48427261578/job/148744086212) both retrieved. Each reports 1815 audited FRT theorem declarations; checked all 48 selected fully qualified reuse anchors against individual log entries and exact source headers, matching transitive collectAxioms results in both jobs. Source-level applicability audit and assumptions below. The inherited strict audit rejects unsafe/custom axioms and accepts only propext, Classical.choice, Quot.sound; these are reported axiom dependencies, not a list of modeling assumptions. Source headers retain implicit file-scope type variables and instances; inspect linked module for their definitions. No new Lean execution at this design revision yet, no external proof reimplementation, no assertion that arbitrary proposed extensions are proved. Acceptance and scientific evidence remain bounded to parent declarations and original premises. See [design](FRT-SR6-DESIGN.md), [literature](FRT-SR6-LITERATURE.md), [design scratch evidence](FRT-SR6-DESIGN-VERIFICATION.md).

## Claim-specific R/F/S/E/V
R = explicit mathematical representation proposed in design, not implemented generalized object. F inherited only for named conditional declarations; proposed SR6-specific bridge/proof not established. S-inherited = actual accepted exact parent fixture/CI where applicable; S-design = independently executed finite reference calculation, never actual Lean/adapter parity. E = source-specific construct/population not proof of model; N/A mathematical fact, unknown actual motives. V = demonstrated validation of specific FRT mechanism, none.
| ID | R | F scope / missing bridge | S scope | E scope | V |
|---|---|---|---|---|---|
| D1 typed authority/menus | Proposed six-role typed current scopes | SR1/SR2/SR5 conditional guard/control lemmas below; generalized multi-beneficiary adapter and active/willingness/observer composition not proved | inherited SR1–5 exact oracles; 983040 tiny reference cases, 8232 batch histories; no new runtime parity | autonomy support/decline contextual construct; actual permissions and legal rights unknown | not established |
| D2 finite vector identified set | Proposed exact joint existential, rectangular special case | inherited CF01/02/04/05 scalar only; new finite witness enumeration and joint nuisance/pooled error proof pending | 93312 comparisons, shared-nuisance and nonrectangular negatives; inherited Concern exports and Python fixtures | Vu 2023 information avoidance/task samples; Ariely and Dana abstract task evidence; no measured theta | not established |
| D3 rival motives and scalar bridge | Proposed targets, rival fibers, anchor restrictions | inherited decoder criterion and CF03 exact rival pair; new two-coordinate embedding/anchor bridge pending | 8 diagonal menus, contrast at nuisance 0/1, 320 scalar checks; actual parent CF fixtures only | Batson, Clark/Mills, image and sacrifice research scoped; actual motive unknown | not established |
| D4 plural reasons, retained and knowledge | Proposed induced menus, account provenance, record constraints | PA01/02/03 for same relation/menu/product interpretations; rederive if changing views/record; common policy requires true cellwise conditions | 65536 graphs/menus and 64 information pairs; inherited PluralAgency/Policy examples | N/A graph/order fact; religious/contextual E distinct, not account ranking | not established |
| D5 multi-beneficiary resources/commitments | Proposed bundle vs sequence, separate preparation/achievement | FC requires replacement closure, PC fixed scenarios, SR2 book balance/SR5 support frame; new event bridge pending | 15 nonempty profile sets, guards/batches above; inherited resource, original PC/PT/episodes/SR5 parity | Koestner three-month studies, Righetti meta-analysis (willingness/cost distinction) | not established |
| D6 conservative SR5 embedding | Proposed named old templates, exact ports and projection | original Lifecycle and Material declarations only, new projection theorem pending | inherited 659136 SR5 rows, 14 reference mutants, 7200 original episode rows; no new adapter parity | N/A mathematical embedding | not established |
| D7 scope and future empirical design | Proposed measurement/ethics protocol, separate actor/analyst | receipt visibility limited to named observer predicate; no empirical mechanism theorem | no participants or actual new human study; CI inherited only | bounded population claims in literature (including Henrich/Aji); missing source details flagged | not established |

Baseline S provenance: accepted SR5 #7568621566 and infrastructure #7569859870/#7570067629. Actual parent [legacy push 48427237816](https://github.com/dwijayuda/frt/actions/runs/48427237816), [legacy PR 48427261479](https://github.com/dwijayuda/frt/actions/runs/48427261479), [separated push 48427237949](https://github.com/dwijayuda/frt/actions/runs/48427237949), [separated PR 48427261578](https://github.com/dwijayuda/frt/actions/runs/48427261578). Original commands in .github/workflows/ci.yml and accepted reusable workflows: Lean build and audit, tests/Concern.lean and ConcernRecordError.lean exports, tests/PluralAgency.lean, tests/Policy.lean and original fixtures, Python unittest discovery, PC/PT/AgencyIntervention cross-language comparisons, all SR1–SR5 oracles. Parent evidence 110 Python, 13 JS model, 2 static lab, 182 headless, 79 browser cases per engine; 28 receipt digests (not 29), original accepted three hashes retained; 31 ZIPs inspected with disclosed duplicate artifact 404. These certify inherited scope only. New design revision needs actual exact-head old/new CI. No proof of actual motive, causal estimate or human validation; no inflated S/F for proposed claims.

## Reuse declarations and essential premises (48)
### FRT/Theorems/Identifiability.lean
Pinned blob `7e85629fe78270e037974bc1cd55e0d8610a0487`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Theorems/Identifiability.lean).


- **D3** [`FRT.identifiable_iff_fiberConstant`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Theorems/Identifiability.lean#L14); transitive axioms `[Classical.choice]`. Exact decoder on image of specified observation iff target constant on its fibers; not identification of unknown true motive.

- **D3** [`FRT.no_image_decoder`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Theorems/Identifiability.lean#L36); transitive axioms `[]`. Two histories with equal observation and unequal target refute an image decoder. Must construct admissible rivals.

### FRT/Research/ConcernIdentification.lean
Pinned blob `22cc7e8b667ef674908e6121561228b06daf53a1`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ConcernIdentification.lean).


- **D2/D3** [`FRT.Continuation.Concern.within_scoreBounds`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ConcernIdentification.lean#L36); transitive axioms `[propext, Quot.sound]`. Integer prior box and genuinely feasible binary weak-choice labels at known costs; total latent pre-cost score, not direct motive.

- **D2/D3** [`FRT.Continuation.Concern.responseBounds_exact`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ConcernIdentification.lean#L72); transitive axioms `[propext, Classical.choice, Quot.sound]`. Sharp scalar one-unit responsiveness set under specified symmetric nuisance drift and before/after feasible score blocks; no vector or causal generalization.

- **D3** [`FRT.Continuation.Concern.same_ordinary_responses`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ConcernIdentification.lean#L93); transitive axioms `[propext]`. Two particular direct/private-return rivals, pointwise ordinary response equivalence; same adaptive histories require additional policy assumptions.

- **D3** [`FRT.Continuation.Concern.zero_private_return_separates`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ConcernIdentification.lean#L101); transitive axioms `[propext]`. Particular contrast with stipulated removal of private return, positive gain, unit cost; no practical guarantee of exclusion.

### FRT/Research/ConcernRecordError.lean
Pinned blob `9ffee63c03e059e299888a66284f5fce42536aed`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ConcernRecordError.lean).


- **D2/D3** [`FRT.Continuation.Concern.responsesWithErrors_exact`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ConcernRecordError.lean#L131); transitive axioms `[propext, Classical.choice, Quot.sound]`. Fixed costs, integer weak labels and one pooled flip budget, bounded drift; does not repair authorization or missing menu records.

- **D2/D3** [`FRT.Continuation.Concern.feasibleWithErrors_zero_iff`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ConcernRecordError.lean#L163); transitive axioms `[propext, Quot.sound]`. Zero flips recovers original scalar feasible set, possibly empty; not arbitrary menu classification.

### FRT/Research/PluralAgency.lean
Pinned blob `862e3a06bfabd77809f8547c0102eaee542ee5d4`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PluralAgency.lean).


- **D4** [`FRT.Continuation.PluralAgency.preservesAll_iff_no_cycle`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PluralAgency.lean#L53); transitive axioms `[]`. Any cited strict relation, irreflexive transitive extension iff no nonempty cycle; not complete order or moral truth.

- **D4** [`FRT.Continuation.PluralAgency.retained_exists`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PluralAgency.lean#L102); transitive axioms `[propext, Classical.choice, Quot.sound]`. Finite nonempty eligible list; one-way domination on induced graph, retained is diagnostic not obligatory action.

- **D4** [`FRT.Continuation.PluralAgency.retained_iff_no_incoming`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PluralAgency.lean#L111); transitive axioms `[]`. Acyclic induced menu; no-incoming equivalence only under noCycle.

- **D4** [`FRT.Continuation.PluralAgency.robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PluralAgency.lean#L134); transitive axioms `[]`. Fixed independent live view predicate, same factual record, nonempty view set; warranted/factive use separately needs admissible actual history. History-dependent views need a different contract.

### FRT/Research/ProjectCapabilities.lean
Pinned blob `a4adc1797ff338bb4d173734e052942662a6fb23`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ProjectCapabilities.lean).


- **D5** [`FRT.Continuation.Capabilities.bundle_on`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ProjectCapabilities.lean#L27); transitive axioms `[propext, Quot.sound]`. Reached base and replacement closure plus separate goal witnesses for listed agents. Shared resources can destroy closure.

- **D5** [`FRT.Continuation.Capabilities.all_goals_joint_iff`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ProjectCapabilities.lean#L49); transitive axioms `[propext, Quot.sound]`. Nonempty reached set, complete agent list, universal goal bundling iff replacement closure. Not general joint attainment.

- **D5** [`FRT.Continuation.Scheduling.two_tasks_require_two_credits`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ProjectCapabilities.lean#L80); transitive axioms `[propext, Classical.choice, Quot.sound]`. Two distinct executed offers both require same agent; at least two credits. Restricted scheduling model.

### FRT/Research/PortableCapability.lean
Pinned blob `924c5eff1c10419dfde3b83a3f9143be2a1800f4`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PortableCapability.lean).


- **D5/D6** [`FRT.Continuation.PortableCapability.canPrepare_permitted_routes`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PortableCapability.lean#L266); transitive axioms `[propext, Quot.sound]`. Declared scenario-specific route authorization, one plan, missing skills catalog/offered and budget; later separate scenario choices not simultaneous realizations.

- **D5/D6** [`FRT.Continuation.PortableCapability.runnable_after_revoke_iff`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PortableCapability.lean#L197); transitive axioms `[propext, Quot.sound]`. Only specified grant revoked, skills and routes fixed; exact participant-and-scope dependency, not physical feasibility.

- **D5** [`FRT.Continuation.PortableCapability.runnable_of_more_skills`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PortableCapability.lean#L225); transitive axioms `[propext, Quot.sound]`. Held permission fixed, skills inclusion; no general causal effect of support.

### FRT/Research/PracticeTransfer.lean
Pinned blob `67e16c472d9a1c42b123946cb68c8ea52b132dad`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PracticeTransfer.lean).


- **D5/D6** [`FRT.Continuation.PracticeTransfer.denied_response`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/PracticeTransfer.lean#L68); transitive axioms `[propext, Quot.sound]`. Known remembered label at address, current allowed false => no response; no fallback or claimed skill acquisition.

### FRT/Research/AgencyIntervention.lean
Pinned blob `44c898d016dbbc5f7e7c14db62577f2ef0aff0e2`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/AgencyIntervention.lean).


- **D1** [`FRT.Continuation.AgencyIntervention.performed_allowed`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/AgencyIntervention.lean#L36); transitive axioms `[propext]`. Given performed route output, actual permitted act; controller does not supply permission; trusted protocol allowed predicate.

### FRT/Research/SocialRoles.lean
Pinned blob `7fd40571e7ff1617bc854a36fe14a9bdd0cf7ae3`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/SocialRoles.lean).


- **D1** [`FRT.Continuation.SocialRoles.Contract.omitted_blocks`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/SocialRoles.lean#L183); transitive axioms `[propext, Quot.sound]`. Needed derived participant absent from claimed list; exact current contract.

- **D1** [`FRT.Continuation.SocialRoles.Contract.excess_blocks`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/SocialRoles.lean#L191); transitive axioms `[propext, Quot.sound]`. Claimed but unneeded principal blocks; rights derivation assumed correct.

- **D1** [`FRT.Continuation.SocialRoles.Contract.allowed_exact`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/SocialRoles.lean#L172); transitive axioms `[propext, Quot.sound]`. Admission implies both-way footprint membership and exact scope, not sufficient alone for admission.

- **D1** [`FRT.Continuation.SocialRoles.Contract.grant_irrelevant_outside_list`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/SocialRoles.lean#L220); transitive axioms `[propext, Quot.sound]`. Same world and active/current grant values for all claimed principals; outside grant change doesn't alone alter admission; controllers/institutions and world fixed.

- **D1/D7** [`FRT.Continuation.SocialRoles.receipt_hidden`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/SocialRoles.lean#L121); transitive axioms `[propext]`. Observer outside declared audience sees none for that receipt, not global privacy/security.

- **D1/D5** [`FRT.Continuation.SocialRoles.authenticated_revoke`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/SocialRoles.lean#L372); transitive axioms `[propext, Quot.sound]`. Trusted identity owner event, exact scope; no unrelated permission premise.

### FRT/Research/ResourceAllocation.lean
Pinned blob `91b6b55f9744e3b2aa48c7683cb2a6edc68c4047`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ResourceAllocation.lean).


- **D5** [`FRT.Continuation.ResourceAllocation.fits_iff`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ResourceAllocation.lean#L51); transitive axioms `[propext, Quot.sound]`. Per-key multiset demand bounded by current stock, not independent fits or real-world capability.

- **D1/D5** [`FRT.Continuation.ResourceAllocation.Rules.blocked_stutters`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ResourceAllocation.lean#L302); transitive axioms `[propext]`. Allowed=false implies attempt leaves state unchanged; separate refusal record outside this transition.

- **D5** [`FRT.Continuation.ResourceAllocation.Rules.attempt_balanced`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ResourceAllocation.lean#L306); transitive axioms `[propext, Quot.sound]`. Initial Book.Balanced, restricted Rules attempt preserves balance.

- **D5** [`FRT.Continuation.ResourceAllocation.credit_individual_not_joint`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/ResourceAllocation.lean#L419); transitive axioms `[propext]`. Concrete witness each individual goal possible but no joint profile.

### FRT/Research/Lifecycle.lean
Pinned blob `357d7096064bbd79773405fc427bf7ee6dcc705f`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/Lifecycle.lean).


- **D1/D6** [`FRT.Continuation.Lifecycle.left_closes`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/Lifecycle.lean#L49); transitive axioms `[propext, Classical.choice, Quot.sound]`. Authenticated left participant at nextId, live phase; arbitrary claimed/policy/auth inputs; local ledger result.

- **D1/D6** [`FRT.Continuation.Lifecycle.right_closes`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/Lifecycle.lean#L55); transitive axioms `[propext, Classical.choice, Quot.sound]`. Corresponding right participant, live phase and current ID.

- **D1/D6** [`FRT.Continuation.Lifecycle.close_current`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/Lifecycle.lean#L276); transitive axioms `[propext, Classical.choice, Quot.sound]`. Known slot and live phase; specific left participant, checked catalog adapter.

- **D5/D6** [`FRT.Continuation.Lifecycle.episode_frame`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/Lifecycle.lean#L269); transitive axioms `[propext, Classical.choice, Quot.sound]`. Existing stepAt preserves network, duties, book, projects; not arbitrary new event.

- **D1/D6** [`FRT.Continuation.Lifecycle.scoped_old_inert`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/Lifecycle.lean#L410); transitive axioms `[propext, Classical.choice, Quot.sound]`. Old eventId ≤ closedThrough implies targeted episode ledger unchanged; do not overclaim entire new state.

### FRT/Research/LifecycleMaterial.lean
Pinned blob `7915f1cdd45e8d54d72716146e7984f97c70924e`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean).


- **D5/D6** [`FRT.Continuation.Lifecycle.Material.batch_balanced`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L422); transitive axioms `[propext, Classical.choice, Quot.sound]`. Initial book balance, existing fixed Config/event type and runBatch; new bundle adapter needs own preservation bridge.

- **D6** [`FRT.Continuation.Lifecycle.Material.batch_exclusive`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L416); transitive axioms `[propext, Classical.choice, Quot.sound]`. Initial catalog-specific ExclusiveOK; existing batch semantics, no arbitrary config change.

- **D5** [`FRT.Continuation.Lifecycle.Material.support_not_achievement`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L154); transitive axioms `[propext, Classical.choice, Quot.sound]`. Action is support slot; project vector unchanged even when support succeeds.

- **D5** [`FRT.Continuation.Lifecycle.Material.duty_not_achievement`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L162); transitive axioms `[propext, Classical.choice, Quot.sound]`. Action is duty slot; project vector unchanged.

- **D5** [`FRT.Continuation.Lifecycle.Material.project_other`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L170); transitive axioms `[propext, Classical.choice, Quot.sound]`. Action project i, j≠i => other project unchanged.

- **D5/D6** [`FRT.Continuation.Lifecycle.Material.portable_project_correspondence`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L442); transitive axioms `[propext, Classical.choice, Quot.sound]`. Equality of portableReady and own authorization+structural gate; does not prove full allowed/delivery.

- **D1/D5** [`FRT.Continuation.Lifecycle.Material.revoke_before_material`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L311); transitive axioms `[propext, Classical.choice, Quot.sound]`. Explicit equal-time two-event list with withdrawal first; not network timing.

- **D1/D5** [`FRT.Continuation.Lifecycle.Material.revoke_contact_recheck`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L316); transitive axioms `[propext, Classical.choice, Quot.sound]`. Known catalog slot, actual member, current contact request; no material effect after scoped revoke.

- **D1/D5** [`FRT.Continuation.Lifecycle.Material.missing_grant_blocks`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L261); transitive axioms `[propext, Classical.choice, Quot.sound]`. Derived participant and current scope grant false; attempt unchanged.

- **D1/D7** [`FRT.Continuation.Lifecycle.Material.diagnostic_none_iff`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L488); transitive axioms `[propext, Classical.choice, Quot.sound]`. Audit diagnostic none iff allowed; no motive or public observation inference.

- **D1/D7** [`FRT.Continuation.Lifecycle.Material.audit_abstention`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/LifecycleMaterial.lean#L498); transitive axioms `[propext, Classical.choice, Quot.sound]`. Audit submission none distinguishes abstention from admitted request and denial.

### FRT/Research/Policy.lean
Pinned blob `2189067d36439e35aa0da093b77c34340cad8419`. [Source at accepted infrastructure parent](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/Policy.lean).


- **D4** [`FRT.Continuation.RelationalKernel.uniform_iff_cellwise`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/Policy.lean#L33); transitive axioms `[propext, Classical.choice, Quot.sound]`. Nonempty admissible set, common action per observation cell to reach specified goal iff one-step uniform policy; not mere pointwise feasibility.

- **D1/D4** [`FRT.Continuation.RelationalKernel.no_unconditional_future_permission`](https://github.com/dwijayuda/frt/blob/3e248b39aa6b7849638a995c31eee2241c41a257/FRT/Research/Policy.lean#L171); transitive axioms `[propext, Quot.sound]`. Any required member can revoke scope in event history, defeats unconditional future permission.

## B1–B3 applicability and adversarial review
B1 target/observation/fiber and actual authorized records relevant; no new stochastic initial or conditional law, random policy, all-horizon/refinement or strategic equivalence claimed. Nonempty observation cell and live view guard; known menu and actual execution distinct; joint policy conditions retained for any future probabilistic extension. D6 must prove scoped forward preservation and matched lifts only for claimed old-template correspondence; no arbitrary graph/role composition. B2 six event roles, independently validated instantiated scope/footprint, resource/authority and willingness separated, withdrawal/no-contact independent of unrelated guards, observer records scoped. Explicit external trust/catalog/authentication premises, not legal or moral standing. B3 E and source access ledger separate; theoretical prior art not E, actual motives unknown, no V. No new theorem names promised as existing. All initial invariants and source premises above remain. No weakening accepted source, tests or CI; manifest unchanged on docs-only design. 
The closest reuse is exact for scalar CF and graph PA statements; generalized vector identification and new typed multi-beneficiary material effects require new bridge proofs after separate authorization. Reuse of source definitions and premise-preserving instantiation preferred to duplicate formalism. This is an internal computational and source review, not independent external peer review.

## Source-local declaration headers for traceability
### FRT.identifiable_iff_fiberConstant
Source FRT/Theorems/Identifiability.lean:14; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem identifiable_iff_fiberConstant {H : Type u} {O : Type v} {Y : Type w} (observe : H → O) (target : H → Y) :
    (∃ decode : Image observe → Y, ∀ h, decode (toImage observe h) = target h) ↔
      FiberConstant observe target
```

### FRT.no_image_decoder
Source FRT/Theorems/Identifiability.lean:36; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem no_image_decoder {H : Type u} {O : Type v} {Y : Type w} {observe : H → O} {target : H → Y}
    {h k : H} (same : observe h = observe k) (different : target h ≠ target k) :
    ¬ ∃ decode : Image observe → Y, ∀ z, decode (toImage observe z) = target z
```

### FRT.Continuation.Concern.within_scoreBounds
Source FRT/Research/ConcernIdentification.lean:36; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem within_scoreBounds (initial : Interval) (records : List Response) (value : Int) :
    Within (scoreBounds initial records) value ↔
      Within initial value ∧ ∀ response ∈ records, response.compatible value
```

### FRT.Continuation.Concern.responseBounds_exact
Source FRT/Research/ConcernIdentification.lean:72; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem responseBounds_exact (prior : Interval) (before after : List Response)
    (drift : Nat) (responsiveness : Int) :
    (match responseBounds (scoreBounds prior before) (scoreBounds prior after) drift with
     | some bounds => Within bounds responsiveness
     | none => False) ↔ feasible prior before after drift responsiveness
```

### FRT.Continuation.Concern.same_ordinary_responses
Source FRT/Research/ConcernIdentification.lean:93; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem same_ordinary_responses (gain : Bool) (response : Response) :
    gainOnly.direct ≠ matchingPrivateReturn.direct ∧
    (response.compatible (gainOnly.score gain) ↔
      response.compatible (matchingPrivateReturn.score gain))
```

### FRT.Continuation.Concern.zero_private_return_separates
Source FRT/Research/ConcernIdentification.lean:101; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem zero_private_return_separates (helped : Bool) :
    ((Response.mk 1 helped).compatible
      ({gainOnly with privateReturn
```

### FRT.Continuation.Concern.responsesWithErrors_exact
Source FRT/Research/ConcernRecordError.lean:131; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem responsesWithErrors_exact (prior : Interval) (before after : List Response)
    (budget drift : Nat) (response : Int) :
    (∃ bounds ∈ responsesWithErrors prior before after budget drift, Within bounds response) ↔
      feasibleWithErrors prior before after budget drift response
```

### FRT.Continuation.Concern.feasibleWithErrors_zero_iff
Source FRT/Research/ConcernRecordError.lean:163; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem feasibleWithErrors_zero_iff (prior : Interval) (before after : List Response)
    (drift : Nat) (response : Int) :
    feasibleWithErrors prior before after 0 drift response ↔ feasible prior before after drift response
```

### FRT.Continuation.PluralAgency.preservesAll_iff_no_cycle
Source FRT/Research/PluralAgency.lean:53; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem preservesAll_iff_no_cycle (priority : Act → Act → Prop) :
    PreservesAll priority ↔ ∀ a, ¬ Chain priority a a
```

### FRT.Continuation.PluralAgency.retained_exists
Source FRT/Research/PluralAgency.lean:102; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem retained_exists (priority : Act → Act → Prop) (menu : List Act) (nonempty : menu ≠ []) :
    ∃ a, Retained priority (fun b => b ∈ menu) a
```

### FRT.Continuation.PluralAgency.retained_iff_no_incoming
Source FRT/Research/PluralAgency.lean:111; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem retained_iff_no_incoming {priority : Act → Act → Prop} {eligible : Act → Prop}
    (noCycle : ∀ a, ¬ Chain (onMenu eligible priority) a a) (a : Act) :
    Retained priority eligible a ↔ eligible a ∧ ∀ b, ¬ onMenu eligible priority b a
```

### FRT.Continuation.PluralAgency.robust_knowledge_iff
Source FRT/Research/PluralAgency.lean:134; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem robust_knowledge_iff (M : FRT.Information A H O) (live : View → Prop)
    (claim : H → View → Prop) (i : A) (t : FRT.Time) (h : H) (view : View) :
    ((∃ v, live v) ∧
      (withInterpretations M live).Knows i t (fun pair => claim pair.1 pair.2) (h, view)) ↔
      (∃ v, live v) ∧ ∀ v, live v → M.Knows i t (fun k => claim k v) h
```

### FRT.Continuation.Capabilities.bundle_on
Source FRT/Research/ProjectCapabilities.lean:27; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem bundle_on [DecidableEq Agent] {reached : Profile Outcome → Prop}
    (closed : ClosedUnderReplacement reached) (base : Profile Outcome) (initial : reached base)
    (agents : List Agent) (goal : (i : Agent) → Outcome i → Prop)
    (individual : ∀ i ∈ agents, CanAchieve reached i (goal i)) :
    ∃ profile, reached profile ∧ ∀ i ∈ agents, goal i (profile i)
```

### FRT.Continuation.Capabilities.all_goals_joint_iff
Source FRT/Research/ProjectCapabilities.lean:49; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem all_goals_joint_iff [DecidableEq Agent] (reached : Profile Outcome → Prop)
    (agents : List Agent) (complete : ∀ i, i ∈ agents)
    (nonempty : ∃ p, reached p) :
    (∀ goal : (i : Agent) → Outcome i → Prop,
      (∀ i, CanAchieve reached i (goal i)) →
      ∃ profile, reached profile ∧ ∀ i, goal i (profile i)) ↔
    ClosedUnderReplacement reached
```

### FRT.Continuation.Scheduling.two_tasks_require_two_credits
Source FRT/Research/ProjectCapabilities.lean:80; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem two_tasks_require_two_credits (ledger : Ledger) (offers : List Offer)
    (credits : Credits) {agent : Nat} {x y : Offer} (different : x ≠ y)
    (xParty : parties x agent) (yParty : parties y agent)
    (xDone : x ∈ (run ledger credits offers).1)
    (yDone : y ∈ (run ledger credits offers).1) : 2 ≤ credits agent
```

### FRT.Continuation.PortableCapability.canPrepare_permitted_routes
Source FRT/Research/PortableCapability.lean:266; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem canPrepare_permitted_routes [DecidableEq Skill] (menu : PracticeMenu Skill)
    (budget : Nat) (scenarios : List (Scenario Agent Scope Skill)) :
    (∃ plan : Skill → Bool, practiceCost menu plan ≤ budget ∧
      (∀ skill, plan skill = true → skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
      (∀ scenario ∈ scenarios, ∃ route ∈ scenario.2,
        runnable scenario.1 (fun skill => menu.possessed skill || plan skill) route = true)) ↔
      ∃ selected ∈ methodSelections (scenarios.map permittedMethods),
        (∀ skill, Missing menu.possessed selected skill →
          skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
        practiceCost menu (trainRequired menu.possessed selected) ≤ budget
```

### FRT.Continuation.PortableCapability.runnable_after_revoke_iff
Source FRT/Research/PortableCapability.lean:197; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem runnable_after_revoke_iff [DecidableEq Agent] [DecidableEq Scope]
    (auth : Authorization Agent Scope) (possessed : Skill → Bool)
    (route : Route Agent Scope Skill) (former : Agent) (scope : Scope) :
    runnable (auth.revoke former scope) possessed route = true ↔
      runnable auth possessed route = true ∧
        ¬ (former ∈ route.participants ∧ route.scope = scope)
```

### FRT.Continuation.PortableCapability.runnable_of_more_skills
Source FRT/Research/PortableCapability.lean:225; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem runnable_of_more_skills (auth : Authorization Agent Scope)
    (old new : Skill → Bool) (includes : ∀ skill, old skill = true → new skill = true)
    (route : Route Agent Scope Skill) (before : runnable auth old route = true) :
    runnable auth new route = true
```

### FRT.Continuation.PracticeTransfer.denied_response
Source FRT/Research/PracticeTransfer.lean:68; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem denied_response {rule : Rule} {memory : Memory} {e : Encounter}
    {allowed : Bool → Bool} {address : Nat} {project : Bool}
    (key : rule.address e = some address) (remembered : memory address = some project)
    (denied : allowed project = false) : respond rule memory e allowed = none
```

### FRT.Continuation.AgencyIntervention.performed_allowed
Source FRT/Research/AgencyIntervention.lean:36; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem performed_allowed (p : Protocol State Input Action) (control : Controller State Input Action)
    (state : State) (input : Input) (proposal performed : Action)
    (didAct : (route p control state input proposal).performed = some performed) :
    p.allowed state input performed = true
```

### FRT.Continuation.SocialRoles.Contract.omitted_blocks
Source FRT/Research/SocialRoles.lean:183; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem omitted_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (needed : i ∈ (c.derive s.world.network r.action).required)
    (missing : i ∉ r.claimed) : c.kernel.allowed s r = false
```

### FRT.Continuation.SocialRoles.Contract.excess_blocks
Source FRT/Research/SocialRoles.lean:191; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem excess_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (extra : i ∈ r.claimed)
    (unneeded : i ∉ (c.derive s.world.network r.action).required) :
    c.kernel.allowed s r = false
```

### FRT.Continuation.SocialRoles.Contract.allowed_exact
Source FRT/Research/SocialRoles.lean:172; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem allowed_exact (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (h : c.kernel.allowed s r = true) :
    ((∀ i ∈ r.claimed, i ∈ (c.derive s.world.network r.action).required) ∧
      (∀ i ∈ (c.derive s.world.network r.action).required, i ∈ r.claimed)) ∧
      r.scope = c.scopeFor s.world.network r.action
```

### FRT.Continuation.SocialRoles.Contract.grant_irrelevant_outside_list
Source FRT/Research/SocialRoles.lean:220; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem grant_irrelevant_outside_list (c : Contract Agent Role Group Scope Act)
    (w : World Agent Role Group Act) (a b : Authorization Agent Scope)
    (r : Request Agent Scope Act)
    (same : ∀ i ∈ r.claimed,
      a.active i = b.active i ∧ a.granted i r.scope = b.granted i r.scope) :
    c.kernel.allowed ⟨w, a⟩ r = true ↔ c.kernel.allowed ⟨w, b⟩ r = true
```

### FRT.Continuation.SocialRoles.receipt_hidden
Source FRT/Research/SocialRoles.lean:121; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem receipt_hidden [DecidableEq Agent] (receipt : Receipt Agent Act) (i : Agent)
    (denied : i ∉ receipt.audience) : receipt.visible i = none
```

### FRT.Continuation.SocialRoles.authenticated_revoke
Source FRT/Research/SocialRoles.lean:372; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem authenticated_revoke [DecidableEq Agent] [DecidableEq Scope]
    (s : Session WorldType Agent Scope) (i : Agent) (k : Scope) :
    (control s (some i) (.revoke i k)).auth.granted i k = false
```

### FRT.Continuation.ResourceAllocation.fits_iff
Source FRT/Research/ResourceAllocation.lean:51; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem fits_iff [DecidableEq Key] (b : Book Key) (xs : List Key) :
    fits b xs = true ↔ ∀ k, need k xs ≤ b.remaining k
```

### FRT.Continuation.ResourceAllocation.Rules.blocked_stutters
Source FRT/Research/ResourceAllocation.lean:302; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem blocked_stutters (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (h : r.allowed s q = false) : r.attempt s q = s
```

### FRT.Continuation.ResourceAllocation.Rules.attempt_balanced
Source FRT/Research/ResourceAllocation.lean:306; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem attempt_balanced (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (supply : Key → Nat) (balance : s.book.Balanced supply) :
    (r.attempt s q).book.Balanced supply
```

### FRT.Continuation.ResourceAllocation.credit_individual_not_joint
Source FRT/Research/ResourceAllocation.lean:419; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem credit_individual_not_joint :
    (∀ i : Bool, Capabilities.CanAchieve creditProfile i (fun x => x = true)) ∧
    ¬ (∃ p, creditProfile p ∧ ∀ i, p i = true)
```

### FRT.Continuation.Lifecycle.left_closes
Source FRT/Research/Lifecycle.lean:49; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem left_closes (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (claimed : List Nat) (live : s.phase ≠ none) :
    localStep p auth policy s ⟨some p.left,claimed,.close s.nextId⟩ =
      ⟨s.closedThrough+1,none,false,false⟩
```

### FRT.Continuation.Lifecycle.right_closes
Source FRT/Research/Lifecycle.lean:55; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem right_closes (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (claimed : List Nat) (live : s.phase ≠ none) :
    localStep p auth policy s ⟨some p.right,claimed,.close s.nextId⟩ =
      ⟨s.closedThrough+1,none,false,false⟩
```

### FRT.Continuation.Lifecycle.close_current
Source FRT/Research/Lifecycle.lean:276; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem close_current (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (claimed : List Nat) (known : slot ∈ c.slots)
    (live : (s.episodes slot).phase ≠ none) :
    (stepAt c auth s slot ⟨some (c.pair slot).left,claimed,.close (s.episodes slot).nextId⟩).episodes slot =
      ⟨(s.episodes slot).closedThrough+1,none,false,false⟩
```

### FRT.Continuation.Lifecycle.episode_frame
Source FRT/Research/Lifecycle.lean:269; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem episode_frame (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) :
    (stepAt c auth s slot r).network = s.network ∧
    (stepAt c auth s slot r).duties = s.duties ∧
    (stepAt c auth s slot r).book = s.book ∧
    (stepAt c auth s slot r).projects = s.projects
```

### FRT.Continuation.Lifecycle.scoped_old_inert
Source FRT/Research/Lifecycle.lean:410; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem scoped_old_inert (c : Catalog) (s : ScopedState) (slot : Nat) (r : Request)
    (old : eventId r.event ≤ (s.core.episodes slot).closedThrough) :
    (scopedStep c s slot r).core.episodes slot = s.core.episodes slot
```

### FRT.Continuation.Lifecycle.Material.batch_balanced
Source FRT/Research/LifecycleMaterial.lean:422; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem batch_balanced (c : Config)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (events : List BatchEvent) (supply : Nat → Nat)
    (good : s.life.core.book.Balanced supply) :
    (runBatch c permit s events).life.core.book.Balanced supply
```

### FRT.Continuation.Lifecycle.Material.batch_exclusive
Source FRT/Research/LifecycleMaterial.lean:416; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem batch_exclusive (c : Config)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (events : List BatchEvent) (good : ExclusiveOK c.catalog s.life.core) :
    ExclusiveOK c.catalog (runBatch c permit s events).life.core
```

### FRT.Continuation.Lifecycle.Material.support_not_achievement
Source FRT/Research/LifecycleMaterial.lean:154; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem support_not_achievement (c : Config) (s : State) (slot : Nat)
    (q : Request) (h : q.action = .support slot) :
    (attempt c s q).life.core.projects = s.life.core.projects
```

### FRT.Continuation.Lifecycle.Material.duty_not_achievement
Source FRT/Research/LifecycleMaterial.lean:162; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem duty_not_achievement (c : Config) (s : State) (slot : Nat)
    (q : Request) (h : q.action = .duty slot) :
    (attempt c s q).life.core.projects = s.life.core.projects
```

### FRT.Continuation.Lifecycle.Material.project_other
Source FRT/Research/LifecycleMaterial.lean:170; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem project_other (c : Config) (s : State) (i j : Nat)
    (q : Request) (h : q.action = .project i) (other : j ≠ i) :
    (attempt c s q).life.core.projects j = s.life.core.projects j
```

### FRT.Continuation.Lifecycle.Material.portable_project_correspondence
Source FRT/Research/LifecycleMaterial.lean:442; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem portable_project_correspondence (c : Config) (s : State) (i : Nat) :
    portableReady c s i =
      (authorized (auth s) [i] (scope (.project i)) && structural c s (.project i))
```

### FRT.Continuation.Lifecycle.Material.revoke_before_material
Source FRT/Research/LifecycleMaterial.lean:311; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem revoke_before_material (c : Config) (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (q : Request) (actor : Option Nat) (key : EpisodeKey) :
    runBatch c permit s [.material q,.episodeRevoke actor key] =
      attempt c (controlEpisode c s actor key false) q
```

### FRT.Continuation.Lifecycle.Material.revoke_contact_recheck
Source FRT/Research/LifecycleMaterial.lean:316; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem revoke_contact_recheck (c : Config) (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (q : Request) (i slot : Nat)
    (member : i ∈ (c.catalog.pair slot).members) (known : slot ∈ c.catalog.slots)
    (action : q.action = .contact slot (s.life.core.episodes slot).nextId) :
    runBatch c permit s [.material q,.episodeRevoke (some i) (currentKey s.life.core slot)] =
      controlEpisode c s (some i) (currentKey s.life.core slot) false
```

### FRT.Continuation.Lifecycle.Material.missing_grant_blocks
Source FRT/Research/LifecycleMaterial.lean:261; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem missing_grant_blocks (c : Config) (s : State) (q : Request) (i : Nat)
    (member : i ∈ participants c.catalog q.action)
    (denied : (auth s).granted i (scope q.action) = false) : attempt c s q = s
```

### FRT.Continuation.Lifecycle.Material.diagnostic_none_iff
Source FRT/Research/LifecycleMaterial.lean:488; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem diagnostic_none_iff (c : Config) (s : State) (q : Request) :
    diagnostic c s q = none ↔ allowed c s q = true
```

### FRT.Continuation.Lifecycle.Material.audit_abstention
Source FRT/Research/LifecycleMaterial.lean:498; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem audit_abstention (c : Config) (s : State) :
    auditSubmission c s none = none
```

### FRT.Continuation.RelationalKernel.uniform_iff_cellwise
Source FRT/Research/Policy.lean:33; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem uniform_iff_cellwise (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) :
    K.UniformOneStep observer admissible goal ↔ K.CellwiseOneStep observer admissible goal
```

### FRT.Continuation.RelationalKernel.no_unconditional_future_permission
Source FRT/Research/Policy.lean:171; exact source-local declaration header (namespace and file-scope variables supplied by linked module):
```lean
theorem no_unconditional_future_permission
    [DecidableEq Agent] [DecidableEq Scope]
    (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) (who : Agent)
    (member : who ∈ K.required a) :
    ¬ (∀ events : List (SessionEvent Agent Scope Action), K.allowed (K.replay s events) a = true)
```
