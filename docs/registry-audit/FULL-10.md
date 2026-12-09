# Full declaration extracts — 10

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Research/Stability.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean) · blob `a62abb7c9a6d5c400858e012acd76c6ba3701a19`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L6) · [L49](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L49) · [L53](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L53) · [L93](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L93)

### `FRT.Continuation.eventually_fixed_within`

Questions D09 · Lean log verified · [L20–38](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L20-L38)

```lean
theorem eventually_fixed_within {X : Type u} (step : X → X) (rank : X → Nat)
    (decreases : ∀ x, step x ≠ x → rank (step x) < rank x)
    (n : Nat) (x : X) (bound : rank x ≤ n) :
    ∃ k, k ≤ n ∧ step (evolve step x k) = evolve step x k := by
  induction n generalizing x with
  | zero =>
    refine ⟨0, Nat.le_refl _, ?_⟩
    change step x = x
    apply Classical.byContradiction
    intro hn
    have smaller := decreases x hn
    omega
  | succ n ih =>
    by_cases fixed : step x = x
    · exact ⟨0, Nat.zero_le _, fixed⟩
    · have smaller := decreases x fixed
      have nextBound : rank (step x) ≤ n := by omega
      obtain ⟨k, hk, fixedNext⟩ := ih (step x) nextBound
      exact ⟨k + 1, Nat.succ_le_succ hk, fixedNext⟩
```

### `FRT.Continuation.toggle_has_no_fixed_point`

Questions D09 · Lean log verified · [L41–42](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L41-L42)

```lean
theorem toggle_has_no_fixed_point (x : Bool) : (!x) ≠ x := by
  cases x <;> decide
```

### `FRT.Continuation.networkAt_eq_follow`

Questions D10 · Lean log verified · [L58–65](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L58-L65)

```lean
theorem networkAt_eq_follow {Agent : Type u} {Signal : Type v}
    (source : Agent → Agent) (initial : Agent → Signal) (n : Nat) (i : Agent) :
    networkAt source initial n i = initial (follow source i n) := by
  induction n generalizing i with
  | zero => rfl
  | succ n ih =>
    change networkAt source initial n (source i) = initial (follow source (source i) n)
    exact ih (source i)
```

### `FRT.Continuation.common_source_consensus`

Questions D10 · Lean log verified · [L68–73](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L68-L73)

```lean
theorem common_source_consensus {Agent : Type u} {Signal : Type v}
    (source : Agent → Agent) (initial : Agent → Signal) (n : Nat) (root : Agent)
    (reaches : ∀ i, follow source i n = root) :
    ∀ i, networkAt source initial n i = initial root := by
  intro i
  rw [networkAt_eq_follow, reaches i]
```

### `FRT.Continuation.consensus_can_be_wrong`

Questions D10 · Lean log verified · [L76–82](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L76-L82)

```lean
theorem consensus_can_be_wrong :
    (∀ i : Bool, networkAt id (fun _ => false) 3 i = false) ∧
    (true : Bool) ≠ false := by
  constructor
  · intro i
    rfl
  · decide
```

### `FRT.Continuation.isolated_network_disagrees`

Questions D10 · Lean log verified · [L84–91](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L84-L91)

```lean
theorem isolated_network_disagrees (n : Nat) :
    networkAt (id : Bool → Bool) id n false ≠ networkAt id id n true := by
  have unchanged : ∀ i : Bool, networkAt id id n i = i := by
    induction n with
    | zero => intro i; rfl
    | succ n ih => intro i; exact ih i
  rw [unchanged false, unchanged true]
  decide
```

## Research/Stopping.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean) · blob `5aab0475e8801711c5640578d9ad63948c561928`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L5) · [L10](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L10) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L18) · [L27](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L27) · [L42](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L42) · [L165](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L165) · [L172](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L172) · [L179](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L179) · [L225](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L225) · [L231](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L231) · [L258](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L258)

### `FRT.Continuation.RelationalKernel.withinCellPolicy_sound`

Questions D07 · Lean log verified · [L52–80](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L52-L80)

```lean
theorem withinCellPolicy_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (n : Nat) (worlds : List (Session World Agent Scope))
    (success : K.canCellWithin observer actions goal worlds n = true)
    (s : Session World Agent Scope) (hs : s ∈ worlds) :
    K.StoppingViable observer (K.withinCellPolicy observer actions goal worlds n)
      (fun x => goal x = true) s n := by
  induction n generalizing worlds s with
  | zero => exact ⟨rfl, List.all_eq_true.mp success s hs⟩
  | succ n ih =>
    let test := K.horizonAction observer worlds (fun next => K.canCellWithin observer actions goal next n)
    by_cases achieved : (worlds.all fun t => goal t.world) = true
    · apply Or.inl
      refine ⟨?_, List.all_eq_true.mp achieved s hs⟩
      simp [withinCellPolicy, chooseWithin, achieved]
    · have disj := Bool.or_eq_true_iff.mp success
      have anyGood : actions.any test = true := disj.resolve_left achieved
      obtain ⟨a, found⟩ := selectFirst_complete test actions (List.any_eq_true.mp anyGood)
      have checked := (selectFirst_sound test actions a found).2
      have both := Bool.and_eq_true_iff.mp checked
      have allowed := List.all_eq_true.mp both.1 s hs
      have nextGood := List.all_eq_true.mp both.2 s hs
      have chosen : K.chooseWithin observer actions goal worlds (n + 1) = some a := by
        simp [chooseWithin, achieved, test, found]
      apply Or.inr
      refine ⟨a, ?_, allowed, ?_⟩
      · simp [withinCellPolicy, chosen]
      · have child := ih _ nextGood (K.attempt s a) (K.successor_member observer worlds a s hs)
        simpa [withinCellPolicy, chosen] using child
```

### `FRT.Continuation.RelationalKernel.canCellWithin_complete`

Questions D07 · Lean log verified · [L82–127](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L82-L127)

```lean
theorem canCellWithin_complete (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (complete : ∀ a, a ∈ actions) (n : Nat) (worlds : List (Session World Agent Scope))
    (inhabited : ∃ s, s ∈ worlds) (policy : List Observation → Option Action)
    (viable : ∀ s ∈ worlds, K.StoppingViable observer policy (fun x => goal x = true) s n) :
    K.canCellWithin observer actions goal worlds n = true := by
  induction n generalizing worlds policy with
  | zero => exact List.all_eq_true.mpr (fun s hs => (viable s hs).2)
  | succ n ih =>
    obtain ⟨s₀, mem₀⟩ := inhabited
    apply Bool.or_eq_true_iff.mpr
    rcases viable s₀ mem₀ with stop | ⟨a, selected, _, _⟩
    · apply Or.inl
      apply List.all_eq_true.mpr
      intro s hs
      rcases viable s hs with done | ⟨b, sel, _, _⟩
      · exact done.2
      · have impossible : (none : Option Action) = some b := stop.1.symm.trans sel
        cases impossible
    · apply Or.inr
      have allUse : ∀ s ∈ worlds, K.allowed s a = true ∧
          K.StoppingViable observer
            (fun tail => policy (K.observe observer (K.attempt s a).world :: tail))
            (fun x => goal x = true) (K.attempt s a) n := by
        intro s hs
        rcases viable s hs with done | ⟨b, sel, allowed, next⟩
        · have impossible : (none : Option Action) = some a := done.1.symm.trans selected
          cases impossible
        · have eq : a = b := Option.some.inj (selected.symm.trans sel)
          subst b
          exact ⟨allowed, next⟩
      apply List.any_eq_true.mpr
      refine ⟨a, complete a, ?_⟩
      apply Bool.and_eq_true_iff.mpr
      refine ⟨List.all_eq_true.mpr (fun s hs => (allUse s hs).1), List.all_eq_true.mpr ?_⟩
      intro s hs
      let o := K.observe observer (K.attempt s a).world
      let next := K.successorCell observer worlds a o
      apply ih next ⟨K.attempt s a, K.successor_member observer worlds a s hs⟩
        (fun tail => policy (o :: tail))
      intro t ht
      have facts := (K.mem_observationCell observer (worlds.map fun x => K.attempt x a) o t).mp ht
      obtain ⟨parent, hp, rfl⟩ := List.mem_map.mp facts.1
      have result := (allUse parent hp).2
      rw [facts.2] at result
      exact result
```

### `FRT.Continuation.RelationalKernel.canWithin_iff_robustStopping`

Questions D07 · Lean log verified · [L185–220](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L185-L220)

```lean
theorem canWithin_iff_robustStopping (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) (complete : ∀ a, a ∈ actions) :
    K.canWithin observer worlds actions goal n = true ↔
      K.RobustStopping observer worlds (fun x => goal x = true) n := by
  constructor
  · intro success
    have nonempty := (Bool.and_eq_true_iff.mp success).1
    have inhabited : ∃ s, s ∈ worlds := by
      cases worlds with
      | nil => simp at nonempty
      | cons s rest => exact ⟨s, by simp⟩
    refine ⟨inhabited, K.withinPolicy observer worlds actions goal n, ?_⟩
    intro s hs
    have good := List.all_eq_true.mp (Bool.and_eq_true_iff.mp success).2 s hs
    exact K.withinCellPolicy_sound observer actions goal n _ good s
      ((K.mem_observationCell _ _ _ _).mpr ⟨hs, rfl⟩)
  · rintro ⟨inhabited, policy, viable⟩
    apply Bool.and_eq_true_iff.mpr
    constructor
    · obtain ⟨s, hs⟩ := inhabited
      cases worlds with
      | nil => simp at hs
      | cons s rest => rfl
    · apply List.all_eq_true.mpr
      intro s hs
      let o := K.observe observer s.world
      apply K.canCellWithin_complete observer actions goal complete n
        (K.observationCell observer worlds o)
        ⟨s, (K.mem_observationCell observer worlds o s).mpr ⟨hs, rfl⟩⟩
        (fun tail => policy (o :: tail))
      intro t ht
      have facts := (K.mem_observationCell observer worlds o t).mp ht
      have good := viable t facts.1
      rw [facts.2] at good
      exact good
```

### `FRT.Continuation.RelationalKernel.execute_rechecks_guard`

Questions D07 · Lean log verified · [L241–248](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L241-L248)

```lean
theorem execute_rechecks_guard
    (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) :
    (if K.allowed s a then some (K.attempt s a) else none) = none ↔
      K.allowed s a = false := by
  cases K.allowed s a <;> simp

omit [DecidableEq Observation] in
```

### `FRT.Continuation.RelationalKernel.revoke_at_execution_aborts`

Questions D07, O02 · Lean log verified · [L249–256](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L249-L256)

```lean
theorem revoke_at_execution_aborts
    [DecidableEq Agent] [DecidableEq Scope]
    (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) (who : Agent)
    (member : who ∈ K.required a) :
    let current := submit s who (.revoke who (K.scope a))
    (if K.allowed current a then some (K.attempt current a) else none) = none := by
  exact (K.execute_rechecks_guard _ _).mpr (K.revocation_blocks_future s a who member)
```

## Research/Synthesis.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean) · blob `3b3e2f08f21e23074eb122ee04a1a1c5ab97ef6d`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L6) · [L42](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L42) · [L44](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L44) · [L49](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L49) · [L75](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L75) · [L103](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L103) · [L146](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L146) · [L147](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L147)

### `FRT.Continuation.selectFirst_sound`

Questions D05 · Lean log verified · [L10–22](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L10-L22)

```lean
theorem selectFirst_sound {A : Type u} (test : A → Bool) (xs : List A) (a : A)
    (selected : selectFirst test xs = some a) : a ∈ xs ∧ test a = true := by
  induction xs with
  | nil => simp [selectFirst] at selected
  | cons x xs ih =>
    by_cases hx : test x = true
    · have eq : x = a := Option.some.inj (by simpa [selectFirst, hx] using selected)
      subst a
      exact ⟨by simp, hx⟩
    · have tail : selectFirst test xs = some a := by
        simpa [selectFirst, hx] using selected
      obtain ⟨mem, good⟩ := ih tail
      exact ⟨List.mem_cons_of_mem _ mem, good⟩
```

### `FRT.Continuation.selectFirst_complete`

Questions D05 · Lean log verified · [L24–40](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L24-L40)

```lean
theorem selectFirst_complete {A : Type u} (test : A → Bool) (xs : List A)
    (witness : ∃ a ∈ xs, test a = true) : ∃ a, selectFirst test xs = some a := by
  induction xs with
  | nil =>
    obtain ⟨a, mem, _⟩ := witness
    simp at mem
  | cons x xs ih =>
    by_cases hx : test x = true
    · exact ⟨x, by simp [selectFirst, hx]⟩
    · obtain ⟨a, mem, good⟩ := witness
      have tail : a ∈ xs := by
        rcases List.mem_cons.mp mem with eq | rest
        · subst a
          exact False.elim (hx good)
        · exact rest
      obtain ⟨b, found⟩ := ih ⟨a, tail, good⟩
      exact ⟨b, by simpa [selectFirst, hx] using found⟩
```

### `FRT.Continuation.RelationalKernel.synthesizeCell_sound`

Questions D05 · Lean log verified · [L80–88](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L80-L88)

```lean
theorem synthesizeCell_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (o : Observation) (a : Action)
    (selected : K.synthesizeCell observer worlds actions goal o = some a) :
    a ∈ actions ∧ ∀ s ∈ worlds, K.observe observer s.world = o →
      K.OneStep (fun x => goal x = true) s a := by
  obtain ⟨mem, correct⟩ := selectFirst_sound (K.worksForCell observer worlds goal o)
    actions a selected
  exact ⟨mem, (K.worksForCell_iff observer worlds goal o a).mp correct⟩
```

### `FRT.Continuation.RelationalKernel.synthesizeCell_complete`

Questions D05 · Lean log verified · [L90–98](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L90-L98)

```lean
theorem synthesizeCell_complete (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (o : Observation)
    (witness : ∃ a ∈ actions, ∀ s ∈ worlds, K.observe observer s.world = o →
      K.OneStep (fun x => goal x = true) s a) :
    ∃ a, K.synthesizeCell observer worlds actions goal o = some a := by
  obtain ⟨a, mem, good⟩ := witness
  exact selectFirst_complete (K.worksForCell observer worlds goal o) actions
    ⟨a, mem, (K.worksForCell_iff observer worlds goal o a).mpr good⟩
```

### `FRT.Continuation.RelationalKernel.canSynthesize_iff_uniform`

Questions D05 · Lean log verified · [L111–144](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L111-L144)

```lean
theorem canSynthesize_iff_uniform
    (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (complete : ∀ a, a ∈ actions) :
    K.canSynthesize observer worlds actions goal = true ↔
      K.UniformOneStep observer (fun s => s ∈ worlds) (fun x => goal x = true) := by
  unfold canSynthesize
  rw [Bool.and_eq_true_iff, List.all_eq_true]
  constructor
  · rintro ⟨nonempty, every⟩
    have inhabited : ∃ s, s ∈ worlds := by
      cases worlds with
      | nil => simp at nonempty
      | cons s tail => exact ⟨s, by simp⟩
    refine ⟨inhabited, K.synthesizeCell observer worlds actions goal, ?_⟩
    intro s hs
    have check := every s hs
    cases h : K.synthesizeCell observer worlds actions goal (K.observe observer s.world) with
    | none => simp [h] at check
    | some a =>
      exact ⟨a, rfl, (K.synthesizeCell_sound observer worlds actions goal _ a h).2 s hs rfl⟩
  · intro uniform
    have cells := (K.uniform_iff_cellwise observer (fun s => s ∈ worlds)
      (fun x => goal x = true)).mp uniform
    constructor
    · obtain ⟨s, hs⟩ := cells.1
      cases worlds with
      | nil => simp at hs
      | cons head tail => rfl
    · intro s hs
      obtain ⟨a, good⟩ := cells.2 _ ⟨s, hs, rfl⟩
      obtain ⟨b, found⟩ := K.synthesizeCell_complete observer worlds actions goal _
        ⟨a, complete a, good⟩
      simp [found]
```

## Research/Unified.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean) · blob `2ca090165ebb5fd84350e10f522d99483a622938`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L7) · [L31](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L31) · [L38](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L38) · [L47](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L47) · [L49](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L49) · [L52](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L52) · [L68](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L68) · [L117](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L117) · [L119](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L119) · [L127](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L127) · [L144](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L144) · [L148](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L148) · [L150](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L150) · [L153](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L153) · [L158](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L158) · [L163](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L163) · [L219](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L219) · [L220](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L220)

### `FRT.Continuation.RelationalKernel.allowed_iff`

Questions A02, O11 · Lean log verified · [L57–64](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L57-L64)

```lean
theorem allowed_iff (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) :
    K.allowed s a = true ↔
      s.auth.Permits (fun i => i ∈ K.required a) (K.scope a) ∧
      K.feasible s.world a = true ∧
      (∀ i ∈ K.required a, K.willing s.world i a = true) := by
  unfold allowed
  rw [Bool.and_eq_true_iff, Bool.and_eq_true_iff, authorized_iff, List.all_eq_true]
```

### `FRT.Continuation.RelationalKernel.attempt_blocked`

Questions A02 · Lean log verified · [L78–80](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L78-L80)

```lean
theorem attempt_blocked (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) (blocked : K.allowed s a = false) :
    K.attempt s a = s := by simp [attempt, blocked]
```

### `FRT.Continuation.RelationalKernel.refusal_blocks`

Questions A02 · Lean log verified · [L96–104](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L96-L104)

```lean
theorem refusal_blocks (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) {i : Agent}
    (member : i ∈ K.required a) (refusal : K.willing s.world i a = false) :
    K.allowed s a = false := by
  cases h : K.allowed s a with
  | false => rfl
  | true =>
    have accepts := ((K.allowed_iff s a).mp h).2.2 i member
    exact False.elim (Bool.noConfusion (refusal.symm.trans accepts))
```

## Research/Viability.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean) · blob `dc2d10ec493e51ecc2f238ea58a757dc1d2f7c89`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L5) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L7) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L13) · [L20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L20) · [L48](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L48) · [L73](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L73) · [L75](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L75) · [L79](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L79) · [L86](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L86) · [L94](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L94) · [L97](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L97) · [L100](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L100) · [L102](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L102) · [L104](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L104) · [L106](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L106) · [L109](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L109) · [L132](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L132) · [L133](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L133)

### `FRT.Continuation.UnifiedExample.commitment_does_not_follow_preference`

Questions A02 · Lean log verified · [L111–112](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L111-L112)

```lean
theorem commitment_does_not_follow_preference :
    changed.world.preferenceA = true ∧ changed.world.committedA = false := by decide
```

### `FRT.Continuation.UnifiedExample.changed_preference_does_not_restore_grant`

Questions A02 · Lean log verified · [L114–115](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L114-L115)

```lean
theorem changed_preference_does_not_restore_grant :
    withdrawn.world.preferenceB = true ∧ kernel.allowed withdrawn true = false := by decide
```

### `FRT.Continuation.UnifiedExample.stable_blocked_state_not_goal`

Questions D09 · Lean log verified · [L121–127](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L121-L127)

```lean
theorem stable_blocked_state_not_goal :
    (kernel.attempt initial true).world.count = 0 ∧
    ¬ kernel.Viable (fun w => w.count = 1) initial [true] := by
  refine ⟨by decide, ?_⟩
  intro viable
  have denied : kernel.allowed initial true = false := by decide
  exact Bool.noConfusion (denied.symm.trans viable.1)
```

## Research/VoluntaryScheduling.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean) · blob `bebb532a1b77da6a4d7c4816d08bfc6e10f16f30`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L7) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L12) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L13) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L14) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L16) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L18) · [L21](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L21) · [L24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L24) · [L29](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L29) · [L32](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L32) · [L77](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L77) · [L116](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L116) · [L117](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L117) · [L118](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L118) · [L119](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L119) · [L120](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L120) · [L132](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L132)

### `FRT.Continuation.Scheduling.order_can_change_throughput`

Questions S03 · Lean log verified · [L124–127](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L124-L127)

```lean
theorem order_can_change_throughput :
    (run consenting oneCredit [first, second, third]).1 = [first] ∧
      (run consenting oneCredit [second, third, first]).1 = [second, third] :=
  ⟨rfl, rfl⟩
```

## Stochastic/AllHorizon.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean) · blob `d71d21291886ac94461a362cb0d240df78093fde`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean#L3) · [L30](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean#L30)

### `FRT.forced_eq_of_closed`

Questions K14 · Lean log verified · [L9–28](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean#L9-L28)

```lean
theorem forced_eq_of_closed {X Y A O : Type} {records : FiniteIndex O}
    {i d : Nat} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d)
    (good : (X → Nat) → (Y → Nat) → Prop)
    (base : good (fun _ => 1) (fun _ => 1))
    (closed : ∀ a o f g, good f g →
      good (fun x => M.states.sum (fun y => M.step x a y o * f y))
           (fun x => N.states.sum (fun y => N.step x a y o * g y)))
    (output : ∀ f g, good f g →
      M.states.sum (fun x => M.initial x * f x) =
      N.states.sum (fun x => N.initial x * g x))
    (path : Transcript A O) : M.forced path = N.forced path := by
  have invariant : good (fun x => M.forcedFrom x path)
      (fun x => N.forcedFrom x path) := by
    induction path with
    | nil => exact base
    | cons round tail ih =>
      rcases round with ⟨a, o⟩
      exact closed a o _ _ ih
  exact output _ _ invariant
```
