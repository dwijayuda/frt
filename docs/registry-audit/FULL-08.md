# Full declaration extracts — 08

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Research/PopularityDynamics.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean) · blob `8a9e3bac4e309a72a1ee72204b86b0b373cd0760`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L3) · [L17](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L17) · [L23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L23) · [L26](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L26) · [L43](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L43) · [L46](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L46) · [L49](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L49) · [L67](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L67) · [L70](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L70) · [L89](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L89)

### `FRT.Continuation.PopularityDynamics.reversed_response_rank`

Questions S09 · Lean log verified · [L56–59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L56-L59)

```lean
theorem reversed_response_rank (favored : Bool) :
    (worldX favored).responseB < (worldX favored).responseA ∧
    (worldY favored).responseA < (worldY favored).responseB := by
  cases favored <;> decide
```

### `FRT.Continuation.PopularityDynamics.equal_observed_mass`

Questions S09 · Lean log verified · [L61–63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L61-L63)

```lean
theorem equal_observed_mass (favored : Bool) (obs : Option Bool) :
    (worldX favored).mass obs = (worldY favored).mass obs := by
  cases favored <;> cases obs <;> first | decide | (rename_i x; cases x <;> decide)
```

### `FRT.Continuation.PopularityDynamics.adaptive_trace_equivalence`

Questions S09 · Lean log verified · [L75–80](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L75-L80)

```lean
theorem adaptive_trace_equivalence (state : Bool) (obs : List (Option Bool)) :
    traceMass worldX state obs = traceMass worldY state obs := by
  induction obs generalizing state with
  | nil => rfl
  | cons o os ih =>
    simp only [traceMass, equal_observed_mass, ih]
```

### `FRT.Continuation.PopularityDynamics.common_exposure_separates`

Questions S09 · Lean log verified · [L85–87](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PopularityDynamics.lean#L85-L87)

```lean
theorem common_exposure_separates :
    (Kernel.mass ⟨3,3,2,1⟩ (some true)) ≠
      (Kernel.mass ⟨3,3,1,2⟩ (some true)) := by decide
```

## Research/PortableCapability.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean) · blob `924c5eff1c10419dfde3b83a3f9143be2a1800f4`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L5) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L9) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L15) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L18) · [L21](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L21) · [L32](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L32) · [L60](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L60) · [L86](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L86) · [L137](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L137) · [L160](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L160) · [L164](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L164) · [L169](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L169) · [L234](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L234) · [L237](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L237) · [L288](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L288)

### `FRT.Continuation.PortableCapability.canPrepare_iff`

Questions G03 · Lean log verified · [L68–83](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L68-L83)

```lean
theorem canPrepare_iff (menu : PracticeMenu Skill) (budget : Nat)
    (requirements : List (Skill → Bool)) :
    CanPrepare menu budget requirements ↔
      (∀ skill, Missing menu.possessed requirements skill →
        skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
      practiceCost menu (trainRequired menu.possessed requirements) ≤ budget := by
  constructor
  · rintro ⟨plan, affordable, valid, covers⟩
    have includes := (covers_iff_includes_required _ _ _).mp covers
    refine ⟨fun skill missing => valid skill (includes skill missing), ?_⟩
    exact Nat.le_trans (practiceCost_mono menu _ _ (fun skill selected =>
      includes skill ((trainRequired_iff _ _ _).mp selected))) affordable
  · rintro ⟨valid, affordable⟩
    exact ⟨_, affordable, fun skill selected => valid skill ((trainRequired_iff _ _ _).mp selected),
      (covers_iff_includes_required _ _ _).mpr (fun skill missing =>
        (trainRequired_iff _ _ _).mpr missing)⟩
```

### `FRT.Continuation.PortableCapability.canPrepare_alternative_methods`

Questions G03 · Lean log verified · [L120–135](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L120-L135)

```lean
theorem canPrepare_alternative_methods (menu : PracticeMenu Skill) (budget : Nat)
    (projects : List (List (Skill → Bool))) :
    (∃ plan : Skill → Bool, practiceCost menu plan ≤ budget ∧
      (∀ skill, plan skill = true → skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
      (∀ methods ∈ projects, ∃ needs ∈ methods, Covers menu.possessed plan [needs])) ↔
      ∃ selected ∈ methodSelections projects,
        (∀ skill, Missing menu.possessed selected skill →
          skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
        practiceCost menu (trainRequired menu.possessed selected) ≤ budget := by
  constructor
  · rintro ⟨plan, affordable, valid, each⟩
    obtain ⟨selected, member, covers⟩ := (covers_some_selection_iff _ _ _).mpr each
    exact ⟨selected, member, (canPrepare_iff _ _ _).mp ⟨plan, affordable, valid, covers⟩⟩
  · rintro ⟨selected, member, conditions⟩
    obtain ⟨plan, affordable, valid, covers⟩ := (canPrepare_iff _ _ _).mpr conditions
    exact ⟨plan, affordable, valid, (covers_some_selection_iff _ _ _).mp ⟨selected, member, covers⟩⟩
```

### `FRT.Continuation.PortableCapability.runnable_after_exit_iff`

Questions G03 · Lean log verified · [L175–193](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L175-L193)

```lean
theorem runnable_after_exit_iff [DecidableEq Agent]
    (auth : Authorization Agent Scope) (possessed : Skill → Bool)
    (route : Route Agent Scope Skill) (former : Agent) :
    runnable (auth.exit former) possessed route = true ↔
      runnable auth possessed route = true ∧ former ∉ route.participants := by
  simp only [runnable, Bool.and_eq_true, authorized_iff]
  constructor
  · rintro ⟨permit, skills⟩
    have absent : former ∉ route.participants := fun member =>
      Authorization.exit_blocks auth member route.scope permit
    refine ⟨⟨⟨permit.1, ?_⟩, skills⟩, absent⟩
    intro agent member
    have different : agent ≠ former := fun same => absent (same ▸ member)
    simpa [Authorization.exit, different] using permit.2 agent member
  · rintro ⟨⟨permit, skills⟩, absent⟩
    refine ⟨⟨permit.1, ?_⟩, skills⟩
    intro agent member
    have different : agent ≠ former := fun same => absent (same ▸ member)
    simpa [Authorization.exit, different] using permit.2 agent member
```

### `FRT.Continuation.PortableCapability.runnable_after_revoke_iff`

Questions G03 · Lean log verified · [L197–221](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L197-L221)

```lean
theorem runnable_after_revoke_iff [DecidableEq Agent] [DecidableEq Scope]
    (auth : Authorization Agent Scope) (possessed : Skill → Bool)
    (route : Route Agent Scope Skill) (former : Agent) (scope : Scope) :
    runnable (auth.revoke former scope) possessed route = true ↔
      runnable auth possessed route = true ∧
        ¬ (former ∈ route.participants ∧ route.scope = scope) := by
  simp only [runnable, Bool.and_eq_true, authorized_iff]
  constructor
  · rintro ⟨permit, skills⟩
    have unaffected : ¬ (former ∈ route.participants ∧ route.scope = scope) := by
      rintro ⟨member, sameScope⟩
      exact Authorization.revoke_blocks auth member route.scope (sameScope ▸ permit)
    refine ⟨⟨⟨permit.1, ?_⟩, skills⟩, unaffected⟩
    intro agent member
    have different : ¬ (agent = former ∧ route.scope = scope) := by
      rintro ⟨rfl, same⟩
      exact unaffected ⟨member, same⟩
    simpa only [Authorization.revoke, ite_eq_right different] using permit.2 agent member
  · rintro ⟨⟨permit, skills⟩, unaffected⟩
    refine ⟨⟨permit.1, ?_⟩, skills⟩
    intro agent member
    have different : ¬ (agent = former ∧ route.scope = scope) := by
      rintro ⟨rfl, same⟩
      exact unaffected ⟨member, same⟩
    simpa only [Authorization.revoke, ite_eq_right different] using permit.2 agent member
```

### `FRT.Continuation.PortableCapability.runnable_of_more_skills`

Questions G03, O09 · Lean log verified · [L225–230](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L225-L230)

```lean
theorem runnable_of_more_skills (auth : Authorization Agent Scope)
    (old new : Skill → Bool) (includes : ∀ skill, old skill = true → new skill = true)
    (route : Route Agent Scope Skill) (before : runnable auth old route = true) :
    runnable auth new route = true := by
  simp only [runnable, Bool.and_eq_true, List.all_eq_true] at before ⊢
  exact ⟨before.1, fun skill member => includes skill (before.2 skill member)⟩
```

### `FRT.Continuation.PortableCapability.canPrepare_permitted_routes`

Questions G03, O02 · Lean log verified · [L266–286](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PortableCapability.lean#L266-L286)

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
        practiceCost menu (trainRequired menu.possessed selected) ≤ budget := by
  rw [← canPrepare_alternative_methods]
  constructor
  · rintro ⟨plan, affordable, valid, routes⟩
    refine ⟨plan, affordable, valid, ?_⟩
    intro methods member
    obtain ⟨scenario, listed, rfl⟩ := List.mem_map.mp member
    exact (runnable_iff_covers_permitted _ _ _).mp (routes scenario listed)
  · rintro ⟨plan, affordable, valid, methods⟩
    exact ⟨plan, affordable, valid, fun scenario listed =>
      (runnable_iff_covers_permitted _ _ _).mpr
        (methods _ (List.mem_map.mpr ⟨scenario, listed, rfl⟩))⟩
```

## Research/PracticeTransfer.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean) · blob `67e16c472d9a1c42b123946cb68c8ea52b132dad`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L7) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L15) · [L20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L20) · [L23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L23) · [L29](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L29) · [L31](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L31) · [L34](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L34) · [L37](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L37) · [L41](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L41) · [L58](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L58) · [L124](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L124)

### `FRT.Continuation.PracticeTransfer.train_lookup`

Questions G02 · Lean log verified · [L47–56](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L47-L56)

```lean
theorem train_lookup (rule : Rule) (start : Memory) (lessons : List Lesson) (address : Nat) :
    train rule start lessons address =
      (latest rule address lessons).orElse (fun _ => start address) := by
  induction lessons generalizing start with
  | nil => rfl
  | cons lesson later ih =>
    change train rule (teach rule start lesson) later address = _
    rw [ih]
    cases h : latest rule address later <;>
      cases label : feedbackAt rule address lesson <;> simp [latest, teach, h, label]
```

### `FRT.Continuation.PracticeTransfer.response_permitted`

Questions G02 · Lean log verified · [L62–65](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L62-L65)

```lean
theorem response_permitted {rule : Rule} {memory : Memory} {e : Encounter}
    {allowed : Bool → Bool} {project : Bool}
    (response : respond rule memory e allowed = some project) : allowed project = true := by
  simpa [respond] using (Option.filter_eq_some_iff.mp response).2
```

### `FRT.Continuation.PracticeTransfer.denied_response`

Questions G02 · Lean log verified · [L68–72](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L68-L72)

```lean
theorem denied_response {rule : Rule} {memory : Memory} {e : Encounter}
    {allowed : Bool → Bool} {address : Nat} {project : Bool}
    (key : rule.address e = some address) (remembered : memory address = some project)
    (denied : allowed project = false) : respond rule memory e allowed = none := by
  simp [respond, key, remembered, denied]
```

### `FRT.Continuation.PracticeTransfer.rehearsal_agreement`

Questions G02 · Lean log verified · [L85–92](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L85-L92)

```lean
theorem rehearsal_agreement (r s : Rule) (left right : Memory) (lessons : List Lesson)
    (e : Encounter) (allowed : Bool → Bool) {a b : Nat}
    (leftAddress : r.address e = some a) (rightAddress : s.address e = some b)
    (startSame : left a = right b)
    (same : ∀ l ∈ lessons, feedbackAt r a l = feedbackAt s b l) :
    respond r (train r left lessons) e allowed =
      respond s (train s right lessons) e allowed := by
  simp [respond, leftAddress, rightAddress, train_lookup, latest_agrees r s a b lessons same, startSame]
```

### `FRT.Continuation.PracticeTransfer.transfer_under_stable_interpretation`

Questions G02 · Lean log verified · [L109–122](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PracticeTransfer.lean#L109-L122)

```lean
theorem transfer_under_stable_interpretation (start : Memory) (lesson : Lesson)
    (later : List Lesson) (encounter : Encounter) (allowed : Bool → Bool) (project : Bool)
    (taught : lesson.encounter.request = encounter.request)
    (label : lesson.confirmed = some project)
    (stable : ∀ l ∈ later, feedbackAt .request encounter.request l = none ∨
      feedbackAt .request encounter.request l = some project)
    (permitted : allowed project = true) :
    respond .request (train .request start (lesson :: later)) encounter allowed = some project := by
  have learned : teach .request start lesson encounter.request = some project := by
    simp [teach, feedbackAt, Rule.address, taught, label]
  have recalled := retains_entry .request (teach .request start lesson) later learned stable
  change respond .request (train .request (teach .request start lesson) later) encounter allowed =
    some project
  simp [respond, Rule.address, recalled, permitted]
```

## Research/Preference.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean) · blob `ff2b94ee28348cf56eb7b6057b6fc28758c7d0c3`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L4) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L7) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L12) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L16) · [L54](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L54) · [L58](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L58) · [L71](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L71) · [L90](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L90)

### `FRT.Continuation.choice_reversal_reveals_strict_reversal`

Questions P02 · Lean log verified · [L19–24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L19-L24)

```lean
theorem choice_reversal_reveals_strict_reversal {X : Type u}
    {before after : X → X → Prop} {m₀ m₁ : X → Prop} {x y : X}
    (different : x ≠ y) (first : StrictBest before m₀ x)
    (second : StrictBest after m₁ y) (yAvailable : m₀ y) (xAvailable : m₁ x) :
    Strict before x y ∧ Strict after y x :=
  ⟨first.2 y yAvailable (Ne.symm different), second.2 x xAvailable different⟩
```

### `FRT.Continuation.tied_choices_do_not_reveal_change`

Questions P02 · Lean log verified · [L36–39](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L36-L39)

```lean
theorem tied_choices_do_not_reveal_change :
    Best (fun (_ _ : Bool) => True) (fun _ => True) false ∧
    Best (fun (_ _ : Bool) => True) (fun _ => True) true :=
  ⟨⟨trivial, fun _ _ => trivial⟩, ⟨trivial, fun _ _ => trivial⟩⟩
```

### `FRT.Continuation.menu_changes_do_not_reveal_change`

Questions P02 · Lean log verified · [L42–51](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L42-L51)

```lean
theorem menu_changes_do_not_reveal_change :
    StrictBest (fun (x y : Bool) => x = y ∨ x = false) (fun x => x = false) false ∧
    StrictBest (fun (x y : Bool) => x = y ∨ x = false) (fun x => x = true) true := by
  constructor
  · refine ⟨rfl, ?_⟩
    intro y available distinct
    exact False.elim (distinct available)
  · refine ⟨rfl, ?_⟩
    intro y available distinct
    exact False.elim (distinct available)
```

### `FRT.Continuation.endorsement_can_reverse`

Questions P04, O04 · Lean log verified · [L62–68](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L62-L68)

```lean
theorem endorsement_can_reverse :
    ∃ (acceptable : Nat → Bool → Prop) (c : Commitment Bool),
      Endorses acceptable 0 c ∧ ¬ Endorses acceptable 1 c := by
  refine ⟨fun t p => p = (t == 0), ⟨true⟩, ?_, ?_⟩
  · rfl
  · change ¬ (true = false)
    decide
```

### `FRT.Continuation.robust_endorsement_refines`

Questions P04 · Lean log verified · [L75–80](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L75-L80)

```lean
theorem robust_endorsement_refines {Model : Type u} {Plan : Type v}
    {strong weak : Model → Prop} {accepts : Model → Plan → Prop} {plan : Plan}
    (refines : ∀ m, strong m → weak m) (nonempty : ∃ m, strong m)
    (robust : RobustEndorsement weak accepts plan) :
    RobustEndorsement strong accepts plan :=
  ⟨nonempty, fun m hm => robust.2 m (refines m hm)⟩
```

### `FRT.Continuation.incompatible_evaluators_no_robust_endorsement`

Questions P04 · Lean log verified · [L82–88](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Preference.lean#L82-L88)

```lean
theorem incompatible_evaluators_no_robust_endorsement {Model : Type u} {Plan : Type v}
    {admissible : Model → Prop} {accepts : Model → Plan → Prop} {p : Plan}
    {m₀ m₁ : Model} (h₀ : admissible m₀) (h₁ : admissible m₁)
    (conflict : accepts m₀ p → ¬ accepts m₁ p) :
    ¬ RobustEndorsement admissible accepts p := by
  intro robust
  exact conflict (robust.2 m₀ h₀) (robust.2 m₁ h₁)
```

## Research/ProbabilisticPreference.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean) · blob `48c02622ac3d15e60ca4790990b6624e8065e9af`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L7) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L11) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L16) · [L19](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L19) · [L73](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L73) · [L77](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L77) · [L150](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L150) · [L180](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L180) · [L185](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L185) · [L189](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L189) · [L193](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L193) · [L202](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L202) · [L206](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L206) · [L228](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L228) · [L229](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L229) · [L230](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L230) · [L231](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L231) · [L246](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L246)

### `FRT.Continuation.Probabilistic.evidence_permutation`

Questions P11 · Lean log verified · [L61–68](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L61-L68)

```lean
theorem evidence_permutation (m f : Nat) (w : Mass) {xs ys : List Bool}
    (perm : xs.Perm ys) :
    evidenceRun m f w xs = evidenceRun m f w ys := by
  induction perm generalizing w with
  | nil => rfl
  | cons a h ih => exact ih (evidenceStep m f w a)
  | swap a b rest => exact evidence_adjacent_swap m f w _ _ rest
  | trans h₁ h₂ ih₁ ih₂ => exact (ih₁ w).trans (ih₂ w)
```

### `FRT.Continuation.Probabilistic.formation_swap_gain`

Questions P11 · Lean log verified · [L105–117](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L105-L117)

```lean
theorem formation_swap_gain (c r : Nat) (w : Mass) :
    (formationStep c r (formationStep c r w false) true).yes =
      (formationStep c r (formationStep c r w true) false).yes + w.total*c*c := by
  have a : (formationStep c r (formationStep c r w false) true).yes =
      w.yes*r*r + w.total*(c+r)*c := by
    change (formationStep c r w false).yes*r + (formationStep c r w false).total*c = _
    rw [formation_total]
    simp [formationStep]
  have b : (formationStep c r (formationStep c r w true) false).yes =
      (w.yes*r+w.total*c)*r := by simp [formationStep]
  rw [a,b]
  simp only [Nat.add_mul, Nat.mul_add]
  ac_rfl
```

### `FRT.Continuation.Probabilistic.formation_swap_suffix_gain`

Questions P11 · Lean log verified · [L139–146](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L139-L146)

```lean
theorem formation_swap_suffix_gain (c r : Nat) (w : Mass) (suffix : List Bool) :
    (formationRun c r w (false :: true :: suffix)).yes =
      (formationRun c r w (true :: false :: suffix)).yes + w.total*c*c*r^suffix.length := by
  change (formationRun c r (formationStep c r (formationStep c r w false) true) suffix).yes =
    (formationRun c r (formationStep c r (formationStep c r w true) false) suffix).yes + _
  apply formation_gap_suffix
  · simp only [formation_total]
  · exact formation_swap_gain c r w
```

### `FRT.Continuation.Probabilistic.report_trace_equivalence`

Questions P11 · Lean log verified · [L217–220](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L217-L220)

```lean
theorem report_trace_equivalence (m f c r : Nat) (belief hidden : Mass)
    (path : List (Bool × Option Bool)) :
    selectionTraceMass m f c r (reportedEvaluator .transformation) belief hidden path =
      selectionTraceMass m f c r (reportedEvaluator .reportingShift) belief hidden path := rfl
```

### `FRT.Continuation.Probabilistic.order_same_belief`

Questions P11 · Lean log verified · [L233–234](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L233-L234)

```lean
theorem order_same_belief :
    evidenceRun 3 1 prior orderA = evidenceRun 3 1 prior orderB := by rfl
```

### `FRT.Continuation.Probabilistic.order_different_evaluator`

Questions P11 · Lean log verified · [L236–238](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProbabilisticPreference.lean#L236-L238)

```lean
theorem order_different_evaluator :
    (formationRun 1 1 initialEvaluator orderA).yes = 4 ∧
    (formationRun 1 1 initialEvaluator orderB).yes = 7 := by decide
```

## Research/ProjectCapabilities.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean) · blob `a4adc1797ff338bb4d173734e052942662a6fb23`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L5) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L6) · [L10](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L10) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L14) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L18) · [L22](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L22) · [L74](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L74) · [L76](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L76) · [L104](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L104)

### `FRT.Continuation.Capabilities.bundle_on`

Questions G01 · Lean log verified · [L27–44](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L27-L44)

```lean
theorem bundle_on [DecidableEq Agent] {reached : Profile Outcome → Prop}
    (closed : ClosedUnderReplacement reached) (base : Profile Outcome) (initial : reached base)
    (agents : List Agent) (goal : (i : Agent) → Outcome i → Prop)
    (individual : ∀ i ∈ agents, CanAchieve reached i (goal i)) :
    ∃ profile, reached profile ∧ ∀ i ∈ agents, goal i (profile i) := by
  induction agents with
  | nil => exact ⟨base, initial, by simp⟩
  | cons i rest ih =>
    obtain ⟨tailProfile, tailReached, tailGoals⟩ := ih
      (fun j member => individual j (List.mem_cons_of_mem i member))
    obtain ⟨donor, donorReached, ownGoal⟩ := individual i List.mem_cons_self
    refine ⟨replaceAt tailProfile donor i, closed _ _ tailReached donorReached i, ?_⟩
    intro j member
    by_cases same : j = i
    · subst j
      simpa [replaceAt] using ownGoal
    · have inTail : j ∈ rest := (List.mem_cons.mp member).resolve_left same
      simpa [replaceAt, same] using tailGoals j inTail
```

### `FRT.Continuation.Capabilities.all_goals_joint_iff`

Questions G01, O03 · Lean log verified · [L49–72](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L49-L72)

```lean
theorem all_goals_joint_iff [DecidableEq Agent] (reached : Profile Outcome → Prop)
    (agents : List Agent) (complete : ∀ i, i ∈ agents)
    (nonempty : ∃ p, reached p) :
    (∀ goal : (i : Agent) → Outcome i → Prop,
      (∀ i, CanAchieve reached i (goal i)) →
      ∃ profile, reached profile ∧ ∀ i, goal i (profile i)) ↔
    ClosedUnderReplacement reached := by
  constructor
  · intro all base donor baseReached donorReached i
    let desired := replaceAt base donor i
    obtain ⟨profile, profileReached, agrees⟩ := all (fun j x => x = desired j) (by
      intro j
      by_cases same : j = i
      · exact ⟨donor, donorReached, by simp [desired, replaceAt, same]⟩
      · exact ⟨base, baseReached, by simp [desired, replaceAt, same]⟩)
    have eq : profile = desired := funext agrees
    change reached desired
    rw [← eq]
    exact profileReached
  · intro closed goal individual
    obtain ⟨base, initial⟩ := nonempty
    obtain ⟨profile, profileReached, goals⟩ :=
      bundle_on closed base initial agents goal (fun i _ => individual i)
    exact ⟨profile, profileReached, fun i => goals i (complete i)⟩
```

### `FRT.Continuation.Scheduling.two_tasks_require_two_credits`

Questions S02, G01 · Lean log verified · [L80–102](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ProjectCapabilities.lean#L80-L102)

```lean
theorem two_tasks_require_two_credits (ledger : Ledger) (offers : List Offer)
    (credits : Credits) {agent : Nat} {x y : Offer} (different : x ≠ y)
    (xParty : parties x agent) (yParty : parties y agent)
    (xDone : x ∈ (run ledger credits offers).1)
    (yDone : y ∈ (run ledger credits offers).1) : 2 ≤ credits agent := by
  have bound := run_uses_at_most ledger offers credits agent
  rw [uses, List.countP_eq_length_filter] at bound
  have hx : x ∈ (run ledger credits offers).1.filter (fun task => includes task agent) :=
    List.mem_filter.mpr ⟨xDone, xParty⟩
  have hy : y ∈ (run ledger credits offers).1.filter (fun task => includes task agent) :=
    List.mem_filter.mpr ⟨yDone, yParty⟩
  generalize (run ledger credits offers).1.filter (fun task => includes task agent) = matched
    at hx hy bound
  cases matched with
  | nil => simp at hx
  | cons first rest =>
    cases rest with
    | nil =>
      simp at hx hy
      exact False.elim (different (hx.trans hy.symm))
    | cons second rest =>
      simp at bound
      omega
```

## Research/Recall.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean) · blob `84d4eff8ba2ae4834897fee3db37ff7e3ebcf7f0`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L3) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L8) · [L21](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L21) · [L24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L24) · [L46](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L46)

### `FRT.Continuation.Probabilistic.Recall.recall_choice_path_eq`

Questions P08 · Lean log verified · [L29–33](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L29-L33)

```lean
theorem recall_choice_path_eq (c r : Nat) (initial : Mass) (path : List (Bool × Bool)) :
    pathMass (recallStep c r) initial path = pathMass (formationStep c r) initial path := by
  have same : recallStep c r = formationStep c r := funext fun m => funext fun s =>
    recall_step_eq c r m s
  rw [same]
```

### `FRT.Continuation.Probabilistic.Recall.guaranteed_delivery_separates`

Questions P08 · Lean log verified · [L39–44](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Recall.lean#L39-L44)

```lean
theorem guaranteed_delivery_separates (c r : Nat) (positive : 0 < c) :
    (retainObservation (formationStep c r ⟨1, 0⟩ false) false).total = c ∧
    (retainObservation ⟨c + r, 0⟩ false).total = 0 ∧
    (retainObservation (formationStep c r ⟨1, 0⟩ false) false).total >
      (retainObservation ⟨c + r, 0⟩ false).total := by
  simpa [retainObservation, formationStep, Mass.total] using positive
```
