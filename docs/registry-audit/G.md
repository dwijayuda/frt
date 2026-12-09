# Source audit G

Source-level check only. Signatures expose explicit premises; enclosing section variables and definitions may add implicit premises. Each reference is matched by source-local identifier; qualified names are not independently resolved by Lean.

## Research/Policy

Blob `2189067d36439e35aa0da093b77c34340cad8419`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean).

- D03 — [`uniform_iff_cellwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L33)

```lean
theorem uniform_iff_cellwise (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) :
    K.UniformOneStep observer admissible goal ↔ K.CellwiseOneStep observer admissible goal
```

- D01 — [`uniform_implies_worldwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L64)

```lean
theorem uniform_implies_worldwise (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (uniform : K.UniformOneStep observer admissible goal)
    (s : Session World Agent Scope) (possible : admissible s) :
    ∃ a, K.OneStep goal s a
```

- D01 — [`cell_conflict_blocks_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L73)

```lean
theorem cell_conflict_blocks_uniform (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (s t : Session World Agent Scope)
    (hs : admissible s) (ht : admissible t)
    (same : K.observe observer s.world = K.observe observer t.world)
    (conflict : ∀ a, ¬ (K.OneStep goal s a ∧ K.OneStep goal t a)) :
    ¬ K.UniformOneStep observer admissible goal
```

- D03 — [`uniform_survives_observation_refinement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L87)

```lean
theorem uniform_survives_observation_refinement
    (K : RelationalKernel World Agent Scope Action Observation)
    (coarse fine : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (forget : Observation → Observation)
    (refinement : ∀ s : Session World Agent Scope, admissible s →
      K.observe coarse s.world = forget (K.observe fine s.world))
    (uniform : K.UniformOneStep coarse admissible goal) :
    K.UniformOneStep fine admissible goal
```

- D03 — [`coarse_has_no_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L209)

```lean
theorem coarse_has_no_uniform : ¬ kernel.UniformOneStep false possible goal
```

- D03 — [`fine_has_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L217)

```lean
theorem fine_has_uniform : kernel.UniformOneStep true possible goal
```

## Research/PopularityDynamics

Blob `8a9e3bac4e309a72a1ee72204b86b0b373cd0760`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean).

- S09 — [`reversed_response_rank`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L56)

```lean
theorem reversed_response_rank (favored : Bool) :
    (worldX favored).responseB < (worldX favored).responseA ∧
    (worldY favored).responseA < (worldY favored).responseB
```

- S09 — [`equal_observed_mass`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L61)

```lean
theorem equal_observed_mass (favored : Bool) (obs : Option Bool) :
    (worldX favored).mass obs = (worldY favored).mass obs
```

- S09 — [`adaptive_trace_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L75)

```lean
theorem adaptive_trace_equivalence (state : Bool) (obs : List (Option Bool)) :
    traceMass worldX state obs = traceMass worldY state obs
```

- S09 — [`common_exposure_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L85)

```lean
theorem common_exposure_separates :
    (Kernel.mass ⟨3,3,2,1⟩ (some true)) ≠
      (Kernel.mass ⟨3,3,1,2⟩ (some true))
```

## Research/PortableCapability

Blob `924c5eff1c10419dfde3b83a3f9143be2a1800f4`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean).

- G03 — [`canPrepare_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L68)

```lean
theorem canPrepare_iff (menu : PracticeMenu Skill) (budget : Nat)
    (requirements : List (Skill → Bool)) :
    CanPrepare menu budget requirements ↔
      (∀ skill, Missing menu.possessed requirements skill →
        skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
      practiceCost menu (trainRequired menu.possessed requirements) ≤ budget
```

- G03 — [`canPrepare_alternative_methods`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L120)

```lean
theorem canPrepare_alternative_methods (menu : PracticeMenu Skill) (budget : Nat)
    (projects : List (List (Skill → Bool))) :
    (∃ plan : Skill → Bool, practiceCost menu plan ≤ budget ∧
      (∀ skill, plan skill = true → skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
      (∀ methods ∈ projects, ∃ needs ∈ methods, Covers menu.possessed plan [needs])) ↔
      ∃ selected ∈ methodSelections projects,
        (∀ skill, Missing menu.possessed selected skill →
          skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
        practiceCost menu (trainRequired menu.possessed selected) ≤ budget
```

- G03 — [`runnable_after_exit_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L175)

```lean
theorem runnable_after_exit_iff [DecidableEq Agent]
    (auth : Authorization Agent Scope) (possessed : Skill → Bool)
    (route : Route Agent Scope Skill) (former : Agent) :
    runnable (auth.exit former) possessed route = true ↔
      runnable auth possessed route = true ∧ former ∉ route.participants
```

- G03 — [`runnable_after_revoke_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L197)

```lean
theorem runnable_after_revoke_iff [DecidableEq Agent] [DecidableEq Scope]
    (auth : Authorization Agent Scope) (possessed : Skill → Bool)
    (route : Route Agent Scope Skill) (former : Agent) (scope : Scope) :
    runnable (auth.revoke former scope) possessed route = true ↔
      runnable auth possessed route = true ∧
        ¬ (former ∈ route.participants ∧ route.scope = scope)
```

- G03, O09 — [`runnable_of_more_skills`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L225)

```lean
theorem runnable_of_more_skills (auth : Authorization Agent Scope)
    (old new : Skill → Bool) (includes : ∀ skill, old skill = true → new skill = true)
    (route : Route Agent Scope Skill) (before : runnable auth old route = true) :
    runnable auth new route = true
```

- G03, O02 — [`canPrepare_permitted_routes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L266)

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

## Research/PracticeTransfer

Blob `67e16c472d9a1c42b123946cb68c8ea52b132dad`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean).

- G02 — [`train_lookup`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L47)

```lean
theorem train_lookup (rule : Rule) (start : Memory) (lessons : List Lesson) (address : Nat) :
    train rule start lessons address =
      (latest rule address lessons).orElse (fun _ => start address)
```

- G02 — [`response_permitted`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L62)

```lean
theorem response_permitted {rule : Rule} {memory : Memory} {e : Encounter}
    {allowed : Bool → Bool} {project : Bool}
    (response : respond rule memory e allowed = some project) : allowed project = true
```

- G02 — [`denied_response`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L68)

```lean
theorem denied_response {rule : Rule} {memory : Memory} {e : Encounter}
    {allowed : Bool → Bool} {address : Nat} {project : Bool}
    (key : rule.address e = some address) (remembered : memory address = some project)
    (denied : allowed project = false) : respond rule memory e allowed = none
```

- G02 — [`rehearsal_agreement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L85)

```lean
theorem rehearsal_agreement (r s : Rule) (left right : Memory) (lessons : List Lesson)
    (e : Encounter) (allowed : Bool → Bool) {a b : Nat}
    (leftAddress : r.address e = some a) (rightAddress : s.address e = some b)
    (startSame : left a = right b)
    (same : ∀ l ∈ lessons, feedbackAt r a l = feedbackAt s b l) :
    respond r (train r left lessons) e allowed =
      respond s (train s right lessons) e allowed
```

- G02 — [`transfer_under_stable_interpretation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L109)

```lean
theorem transfer_under_stable_interpretation (start : Memory) (lesson : Lesson)
    (later : List Lesson) (encounter : Encounter) (allowed : Bool → Bool) (project : Bool)
    (taught : lesson.encounter.request = encounter.request)
    (label : lesson.confirmed = some project)
    (stable : ∀ l ∈ later, feedbackAt .request encounter.request l = none ∨
      feedbackAt .request encounter.request l = some project)
    (permitted : allowed project = true) :
    respond .request (train .request start (lesson :: later)) encounter allowed = some project
```

## Research/Preference

Blob `ff2b94ee28348cf56eb7b6057b6fc28758c7d0c3`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean).

- P02 — [`choice_reversal_reveals_strict_reversal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L19)

```lean
theorem choice_reversal_reveals_strict_reversal {X : Type u}
    {before after : X → X → Prop} {m₀ m₁ : X → Prop} {x y : X}
    (different : x ≠ y) (first : StrictBest before m₀ x)
    (second : StrictBest after m₁ y) (yAvailable : m₀ y) (xAvailable : m₁ x) :
    Strict before x y ∧ Strict after y x
```

- P02 — [`tied_choices_do_not_reveal_change`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L36)

```lean
theorem tied_choices_do_not_reveal_change :
    Best (fun (_ _ : Bool) => True) (fun _ => True) false ∧
    Best (fun (_ _ : Bool) => True) (fun _ => True) true
```

- P02 — [`menu_changes_do_not_reveal_change`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L42)

```lean
theorem menu_changes_do_not_reveal_change :
    StrictBest (fun (x y : Bool) => x = y ∨ x = false) (fun x => x = false) false ∧
    StrictBest (fun (x y : Bool) => x = y ∨ x = false) (fun x => x = true) true
```

- P04, O04 — [`endorsement_can_reverse`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L62)

```lean
theorem endorsement_can_reverse :
    ∃ (acceptable : Nat → Bool → Prop) (c : Commitment Bool),
      Endorses acceptable 0 c ∧ ¬ Endorses acceptable 1 c
```

- P04 — [`robust_endorsement_refines`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L75)

```lean
theorem robust_endorsement_refines {Model : Type u} {Plan : Type v}
    {strong weak : Model → Prop} {accepts : Model → Plan → Prop} {plan : Plan}
    (refines : ∀ m, strong m → weak m) (nonempty : ∃ m, strong m)
    (robust : RobustEndorsement weak accepts plan) :
    RobustEndorsement strong accepts plan
```

- P04 — [`incompatible_evaluators_no_robust_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L82)

```lean
theorem incompatible_evaluators_no_robust_endorsement {Model : Type u} {Plan : Type v}
    {admissible : Model → Prop} {accepts : Model → Plan → Prop} {p : Plan}
    {m₀ m₁ : Model} (h₀ : admissible m₀) (h₁ : admissible m₁)
    (conflict : accepts m₀ p → ¬ accepts m₁ p) :
    ¬ RobustEndorsement admissible accepts p
```

## Research/ProbabilisticPreference

Blob `48c02622ac3d15e60ca4790990b6624e8065e9af`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean).

- P11 — [`evidence_permutation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L61)

```lean
theorem evidence_permutation (m f : Nat) (w : Mass) {xs ys : List Bool}
    (perm : xs.Perm ys) :
    evidenceRun m f w xs = evidenceRun m f w ys
```

- P11 — [`formation_swap_gain`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L105)

```lean
theorem formation_swap_gain (c r : Nat) (w : Mass) :
    (formationStep c r (formationStep c r w false) true).yes =
      (formationStep c r (formationStep c r w true) false).yes + w.total*c*c
```

- P11 — [`formation_swap_suffix_gain`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L139)

```lean
theorem formation_swap_suffix_gain (c r : Nat) (w : Mass) (suffix : List Bool) :
    (formationRun c r w (false :: true :: suffix)).yes =
      (formationRun c r w (true :: false :: suffix)).yes + w.total*c*c*r^suffix.length
```

- P11 — [`report_trace_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L217)

```lean
theorem report_trace_equivalence (m f c r : Nat) (belief hidden : Mass)
    (path : List (Bool × Option Bool)) :
    selectionTraceMass m f c r (reportedEvaluator .transformation) belief hidden path =
      selectionTraceMass m f c r (reportedEvaluator .reportingShift) belief hidden path
```

- P11 — [`order_same_belief`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L233)

```lean
theorem order_same_belief :
    evidenceRun 3 1 prior orderA = evidenceRun 3 1 prior orderB
```

- P11 — [`order_different_evaluator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L236)

```lean
theorem order_different_evaluator :
    (formationRun 1 1 initialEvaluator orderA).yes = 4 ∧
    (formationRun 1 1 initialEvaluator orderB).yes = 7
```

## Research/ProjectCapabilities

Blob `a4adc1797ff338bb4d173734e052942662a6fb23`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean).

- G01 — [`bundle_on`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L27)

```lean
theorem bundle_on [DecidableEq Agent] {reached : Profile Outcome → Prop}
    (closed : ClosedUnderReplacement reached) (base : Profile Outcome) (initial : reached base)
    (agents : List Agent) (goal : (i : Agent) → Outcome i → Prop)
    (individual : ∀ i ∈ agents, CanAchieve reached i (goal i)) :
    ∃ profile, reached profile ∧ ∀ i ∈ agents, goal i (profile i)
```

- G01, O03 — [`all_goals_joint_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L49)

```lean
theorem all_goals_joint_iff [DecidableEq Agent] (reached : Profile Outcome → Prop)
    (agents : List Agent) (complete : ∀ i, i ∈ agents)
    (nonempty : ∃ p, reached p) :
    (∀ goal : (i : Agent) → Outcome i → Prop,
      (∀ i, CanAchieve reached i (goal i)) →
      ∃ profile, reached profile ∧ ∀ i, goal i (profile i)) ↔
    ClosedUnderReplacement reached
```

- S02, G01 — [`two_tasks_require_two_credits`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L80)

```lean
theorem two_tasks_require_two_credits (ledger : Ledger) (offers : List Offer)
    (credits : Credits) {agent : Nat} {x y : Offer} (different : x ≠ y)
    (xParty : parties x agent) (yParty : parties y agent)
    (xDone : x ∈ (run ledger credits offers).1)
    (yDone : y ∈ (run ledger credits offers).1) : 2 ≤ credits agent
```

## Research/Recall

Blob `84d4eff8ba2ae4834897fee3db37ff7e3ebcf7f0`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean).

- P08 — [`recall_choice_path_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L29)

```lean
theorem recall_choice_path_eq (c r : Nat) (initial : Mass) (path : List (Bool × Bool)) :
    pathMass (recallStep c r) initial path = pathMass (formationStep c r) initial path
```

- P08 — [`guaranteed_delivery_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L39)

```lean
theorem guaranteed_delivery_separates (c r : Nat) (positive : 0 < c) :
    (retainObservation (formationStep c r ⟨1, 0⟩ false) false).total = c ∧
    (retainObservation ⟨c + r, 0⟩ false).total = 0 ∧
    (retainObservation (formationStep c r ⟨1, 0⟩ false) false).total >
      (retainObservation ⟨c + r, 0⟩ false).total
```
