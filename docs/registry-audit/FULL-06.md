# Full declaration extracts — 06

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Research/Horizon.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean) · blob `7a90f34eebe86f1f60b2f6fbca3990197d835f58`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L5) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L9) · [L23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L23) · [L37](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L37) · [L44](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L44) · [L51](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L51) · [L62](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L62) · [L78](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L78) · [L178](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L178) · [L187](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L187) · [L244](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L244)

### `FRT.Continuation.RelationalKernel.cellPolicy_sound`

Questions D06 · Lean log verified · [L113–135](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L113-L135)

```lean
theorem cellPolicy_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (n : Nat) (worlds : List (Session World Agent Scope))
    (success : K.canCellHorizon observer actions goal worlds n = true)
    (s : Session World Agent Scope) (hs : s ∈ worlds) :
    K.SuffixViable observer (K.cellPolicy observer actions goal worlds n)
      (fun x => goal x = true) s n := by
  induction n generalizing worlds s with
  | zero =>
    exact List.all_eq_true.mp success s hs
  | succ n ih =>
    let test := K.horizonAction observer worlds (fun next => K.canCellHorizon observer actions goal next n)
    have anyGood : actions.any test = true := success
    obtain ⟨a, found⟩ := selectFirst_complete test actions (List.any_eq_true.mp anyGood)
    have checked := (selectFirst_sound test actions a found).2
    have both := Bool.and_eq_true_iff.mp checked
    have allowed := List.all_eq_true.mp both.1 s hs
    have nextGood := List.all_eq_true.mp both.2 s hs
    have chosen : K.chooseHorizon observer actions goal worlds (n + 1) = some a := found
    refine ⟨a, ?_, allowed, ?_⟩
    · simp [cellPolicy, chosen]
    · have child := ih _ nextGood (K.attempt s a) (K.successor_member observer worlds a s hs)
      simpa [cellPolicy, chosen] using child
```

### `FRT.Continuation.RelationalKernel.canCellHorizon_complete`

Questions D06 · Lean log verified · [L139–174](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L139-L174)

```lean
theorem canCellHorizon_complete (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (complete : ∀ a, a ∈ actions) (n : Nat) (worlds : List (Session World Agent Scope))
    (inhabited : ∃ s, s ∈ worlds) (policy : List Observation → Option Action)
    (viable : ∀ s ∈ worlds, K.SuffixViable observer policy (fun x => goal x = true) s n) :
    K.canCellHorizon observer actions goal worlds n = true := by
  induction n generalizing worlds policy with
  | zero =>
    exact List.all_eq_true.mpr viable
  | succ n ih =>
    obtain ⟨s₀, mem₀⟩ := inhabited
    obtain ⟨a, selected, _, _⟩ := viable s₀ mem₀
    have allUse : ∀ s ∈ worlds, K.allowed s a = true ∧
        K.SuffixViable observer
          (fun tail => policy (K.observe observer (K.attempt s a).world :: tail))
          (fun x => goal x = true) (K.attempt s a) n := by
      intro s hs
      obtain ⟨b, sel, allowed, next⟩ := viable s hs
      have eq : a = b := Option.some.inj (selected.symm.trans sel)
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

### `FRT.Continuation.RelationalKernel.horizonPolicy_sound`

Questions D06 · Lean log verified · [L193–204](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L193-L204)

```lean
theorem horizonPolicy_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) (success : K.canHorizon observer worlds actions goal n = true)
    (s : Session World Agent Scope) (hs : s ∈ worlds) :
    K.PolicyViable observer (K.horizonPolicy observer worlds actions goal n)
      (fun x => goal x = true) s [K.observe observer s.world] n := by
  have good := List.all_eq_true.mp (Bool.and_eq_true_iff.mp success).2 s hs
  have member := (K.mem_observationCell observer worlds (K.observe observer s.world) s).mpr ⟨hs, rfl⟩
  have suffixProof := K.cellPolicy_sound observer actions goal n _ good s member
  apply (K.suffix_iff_policyViable observer (K.horizonPolicy observer worlds actions goal n)
    (fun x => goal x = true) s [K.observe observer s.world] n).mp
  exact suffixProof
```

### `FRT.Continuation.RelationalKernel.canHorizon_iff_robustPolicy`

Questions D06 · Lean log verified · [L209–242](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L209-L242)

```lean
theorem canHorizon_iff_robustPolicy (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) (complete : ∀ a, a ∈ actions) :
    K.canHorizon observer worlds actions goal n = true ↔
      K.RobustPolicy observer (fun s => s ∈ worlds) (fun x => goal x = true) n := by
  constructor
  · intro success
    have nonempty := (Bool.and_eq_true_iff.mp success).1
    have inhabited : ∃ s, s ∈ worlds := by
      cases worlds with
      | nil => simp at nonempty
      | cons s rest => exact ⟨s, by simp⟩
    exact ⟨inhabited, K.horizonPolicy observer worlds actions goal n,
      fun s hs => K.horizonPolicy_sound observer worlds actions goal n success s hs⟩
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
      apply K.canCellHorizon_complete observer actions goal complete n
        (K.observationCell observer worlds o)
        ⟨s, (K.mem_observationCell observer worlds o s).mpr ⟨hs, rfl⟩⟩
        (fun tail => policy ([o] ++ tail))
      intro t ht
      have facts := (K.mem_observationCell observer worlds o t).mp ht
      apply (K.suffix_iff_policyViable observer policy (fun x => goal x = true) t [o] n).mpr
      have good := viable t facts.1
      rw [facts.2] at good
      exact good
```

## Research/Integration.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean) · blob `b5f573eeca4491a03ebf8e4cb3e069d616d8b562`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L2) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L3) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L4) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L5) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L7) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L14) · [L22](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L22) · [L33](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L33) · [L36](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L36) · [L55](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L55) · [L69](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L69) · [L95](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L95) · [L107](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L107) · [L113](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L113) · [L115](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L115) · [L117](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L117) · [L123](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L123) · [L127](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L127) · [L173](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L173) · [L174](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L174)

### `FRT.Continuation.distinct_incomparable`

Questions P03 · Lean log verified · [L17–19](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L17-L19)

```lean
theorem distinct_incomparable {X : Type u} {x y : X} (different : x ≠ y) :
    ¬ (equalityPreference X).weak x y ∧ ¬ (equalityPreference X).weak y x :=
  ⟨different, Ne.symm different⟩
```

### `FRT.Continuation.fixed_ranking_matches_trace`

Questions P02 · Lean log verified · [L58–66](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L58-L66)

```lean
theorem fixed_ranking_matches_trace (top : Bool) (choices : List Bool) :
    (availabilityTrace top choices).map (fixedChoice top) = choices := by
  induction choices with
  | nil => rfl
  | cons x xs ih =>
    change fixedChoice top (x == top) ::
      (availabilityTrace top xs).map (fixedChoice top) = x :: xs
    rw [ih]
    cases top <;> cases x <;> rfl
```

### `FRT.Continuation.Authorization.denial_persists_over_history`

Questions A01 · Lean log verified · [L148–160](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L148-L160)

```lean
theorem denial_persists_over_history (s : Authorization Agent Scope) (who : Agent)
    (scope : Scope) (events : List (ConsentEvent Agent Scope))
    (denied : s.granted who scope = false)
    (noGrant : ∀ e ∈ events, ¬ GrantsAt who scope e) :
    (s.applyEvents events).granted who scope = false := by
  induction events generalizing s with
  | nil => exact denied
  | cons e es ih =>
    change ((s.applyEvent e).applyEvents es).granted who scope = false
    apply ih
    · exact denial_preserved_without_grant s who scope e denied (noGrant e (by simp))
    · intro ev mem
      exact noGrant ev (by simp [mem])
```

## Research/LagIdentification.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean) · blob `a9637850fd289c1f06192ff59153e7bb54f2e986`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L4) · [L56](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L56)

### `FRT.Continuation.Probabilistic.reported_swap_gap`

Questions P12 · Lean log verified · [L8–29](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L8-L29)

```lean
theorem reported_swap_gap {m : Nat} (channel : BinaryMeasurement m)
    (c r : Nat) (w : Mass) (suffix : List Bool) :
    let x := formationRun c r w (false :: true :: suffix)
    let y := formationRun c r w (true :: false :: suffix)
    natDistance (channel.report x.total x.yes) (channel.report y.total y.yes) =
      channel.gain * (w.total*c*c*r^suffix.length) := by
  dsimp only
  let x := formationRun c r w (false :: true :: suffix)
  let y := formationRun c r w (true :: false :: suffix)
  change natDistance (channel.report x.total x.yes) (channel.report y.total y.yes) = _
  have same : x.total = y.total := by
    dsimp [x,y]
    simp only [formation_run_total, List.length_cons]
  have xp : x.yes ≤ x.total := by unfold Mass.total; omega
  have yp : y.yes ≤ x.total := by rw [same]; unfold Mass.total; omega
  have gap : x.yes = y.yes + w.total*c*c*r^suffix.length :=
    formation_swap_suffix_gain c r w suffix
  rw [← same, channel.exact_report_distance xp yp]
  have distance : natDistance x.yes y.yes = w.total*c*c*r^suffix.length := by
    unfold natDistance
    omega
  rw [distance]
```

### `FRT.Continuation.Probabilistic.retention_identified_from_two_lags`

Questions P12 · Lean log verified · [L33–45](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L33-L45)

```lean
theorem retention_identified_from_two_lags
    (b₀ b₁ t₀ t₁ r₀ r₁ : Int)
    (nonzero : b₀ ≠ 0) (scale : t₁ ≠ 0)
    (atZero : b₀*t₁*t₁ = b₁*t₀*t₀)
    (atOne : b₀*r₀*t₁*t₁*t₁ = b₁*r₁*t₀*t₀*t₀) :
    r₀*t₁ = r₁*t₀ := by
  have z : b₀*t₁*t₁ ≠ 0 := Int.mul_ne_zero (Int.mul_ne_zero nonzero scale) scale
  apply Int.eq_of_mul_eq_mul_left z
  calc
    (b₀*t₁*t₁)*(r₀*t₁) = b₀*r₀*t₁*t₁*t₁ := by ac_rfl
    _ = b₁*r₁*t₀*t₀*t₀ := atOne
    _ = (b₁*t₀*t₀)*(r₁*t₀) := by ac_rfl
    _ = (b₀*t₁*t₁)*(r₁*t₀) := by rw [atZero]
```

### `FRT.Continuation.Probabilistic.copy_ratio_of_retention`

Questions P12 · Lean log verified · [L47–54](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L47-L54)

```lean
theorem copy_ratio_of_retention (c₀ c₁ r₀ r₁ t₀ t₁ : Int)
    (total₀ : c₀+r₀=t₀) (total₁ : c₁+r₁=t₁)
    (retention : r₀*t₁=r₁*t₀) : c₀*t₁=c₁*t₀ := by
  have h₀ := congrArg (· * t₁) total₀
  have h₁ := congrArg (· * t₀) total₁
  simp only [Int.add_mul] at h₀ h₁
  rw [Int.mul_comm t₁ t₀] at h₁
  omega
```

## Research/Lifecycle.lean

[Full source module](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean) · blob `48110b18f4233945f73606675936dc77b2c2c3d5`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L2) · [L3](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L5) · [L6](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L6) · [L11](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L11) · [L15](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L15) · [L17](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L17) · [L20](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L20) · [L25](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L25) · [L36](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L36) · [L78](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L78) · [L134](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L134) · [L144](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L144) · [L149](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L149) · [L154](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L154) · [L183](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L183) · [L224](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L224) · [L226](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L226) · [L229](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L229) · [L234](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L234) · [L238](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L238) · [L246](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L246) · [L307](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L307) · [L311](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L311) · [L389](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L389) · [L391](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L391) · [L399](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L399) · [L484](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L484)

### `FRT.Continuation.Lifecycle.left_closes`

Questions G05 · candidate lexical name · [L49–53](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L49-L53)

```lean
theorem left_closes (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (claimed : List Nat) (live : s.phase ≠ none) :
    localStep p auth policy s ⟨some p.left,claimed,.close s.nextId⟩ =
      ⟨s.closedThrough+1,none,false,false⟩ := by
  simpa [localStep,actorOK] using unilateral_close s live
```

### `FRT.Continuation.Lifecycle.right_closes`

Questions G05 · candidate lexical name · [L55–59](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L55-L59)

```lean
theorem right_closes (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (claimed : List Nat) (live : s.phase ≠ none) :
    localStep p auth policy s ⟨some p.right,claimed,.close s.nextId⟩ =
      ⟨s.closedThrough+1,none,false,false⟩ := by
  simpa [localStep,actorOK] using unilateral_close s live
```

### `FRT.Continuation.Lifecycle.episode_frame`

Questions G05 · candidate lexical name · [L168–173](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L168-L173)

```lean
theorem episode_frame (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) :
    (stepAt c auth s slot r).network = s.network ∧
    (stepAt c auth s slot r).duties = s.duties ∧
    (stepAt c auth s slot r).book = s.book ∧
    (stepAt c auth s slot r).projects = s.projects := ⟨rfl,rfl,rfl,rfl⟩
```

### `FRT.Continuation.Lifecycle.role_episode_frame`

Questions G05 · candidate lexical name · [L190–197](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L190-L197)

```lean
theorem role_episode_frame (s : State) (actor : Option Nat)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (e : SocialRoles.Edit Nat Nat Nat) :
    (editRole s actor permit e).episodes = s.episodes := by
  cases actor with
  | none => rfl
  | some i =>
    cases h : permit i e <;> simp [editRole,h]
```

### `FRT.Continuation.Lifecycle.fresh_auth_clear`

Questions G06 · candidate lexical name · [L314–317](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L314-L317)

```lean
theorem fresh_auth_clear (core : State) (active : Nat → Bool) :
    FutureClear ⟨core,freshAuth active⟩ := by
  intro i slot id h
  rfl
```

### `FRT.Continuation.Lifecycle.history_clear`

Questions G06 · candidate lexical name · [L438–444](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L438-L444)

```lean
theorem history_clear (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (clear : FutureClear s) :
    FutureClear (history c permit s xs) := by
  induction xs generalizing s with
  | nil => exact clear
  | cons e es ih => exact ih (advance c permit s e) (advance_clear c permit s e clear)
```

### `FRT.Continuation.Lifecycle.history_old_episode_inert`

Questions G06 · candidate lexical name · [L446–452](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L446-L452)

```lean
theorem history_old_episode_inert (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (slot : Nat) (r : Request)
    (old : eventId r.event ≤ (s.core.episodes slot).closedThrough) :
    (scopedStep c (history c permit s xs) slot r).core.episodes slot =
      (history c permit s xs).core.episodes slot :=
  scoped_old_inert c _ slot r (Nat.le_trans old (history_monotone c permit s xs slot))
```

### `FRT.Continuation.Lifecycle.history_old_control_inert`

Questions G06 · candidate lexical name · [L454–467](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L454-L467)

```lean
theorem history_old_control_inert (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (slot id : Nat)
    (actor : Option Nat) (grant : Bool)
    (old : id ≤ (s.core.episodes slot).closedThrough) :
    scopeControl c (history c permit s xs) actor (slot,id) grant =
      history c permit s xs := by
  apply scope_wrong_key
  intro eq
  have h := congrArg Prod.snd eq
  change id = ((history c permit s xs).core.episodes slot).nextId at h
  have mono := history_monotone c permit s xs slot
  unfold Ledger.nextId at h
  omega
```

### `FRT.Continuation.Lifecycle.role_step_commutes`

Questions G05 · candidate lexical name · [L472–482](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L472-L482)

```lean
theorem role_step_commutes (c : Catalog) (s : ScopedState)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (actor : Option Nat) (edit : SocialRoles.Edit Nat Nat Nat)
    (slot : Nat) (r : Request) :
    scopedStep c {s with core := editRole s.core actor permit edit} slot r =
      {scopedStep c s slot r with core := editRole (scopedStep c s slot r).core actor permit edit} := by
  cases actor with
  | none => rfl
  | some i =>
    cases h : permit i edit <;>
      simp only [editRole,h,ite_true,ite_false,Bool.false_eq_true] <;> rfl
```

## Research/LifecycleMaterial.lean

[Full source module](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean) · blob `0641df757b5512da463a6306e1973ab904d0721f`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L4) · [L10](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L10) · [L16](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L16) · [L17](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L17) · [L19](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L19) · [L25](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L25) · [L34](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L34) · [L38](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L38) · [L48](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L48) · [L62](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L62) · [L67](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L67) · [L76](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L76) · [L94](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L94) · [L97](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L97) · [L99](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L99) · [L102](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L102) · [L107](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L107) · [L115](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L115) · [L128](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L128) · [L209](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L209) · [L225](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L225) · [L229](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L229) · [L243](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L243)

### `FRT.Continuation.Lifecycle.Material.support_not_achievement`

Questions G04 · candidate lexical name · [L154–160](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L154-L160)

```lean
theorem support_not_achievement (c : Config) (s : State) (slot : Nat)
    (q : Request) (h : q.action = .support slot) :
    (attempt c s q).life.core.projects = s.life.core.projects := by
  by_cases yes : allowed c s q = true
  · simp only [attempt,yes,ite_true,h]
    rfl
  · simp [attempt,yes]
```

### `FRT.Continuation.Lifecycle.Material.duty_not_achievement`

Questions G04 · candidate lexical name · [L162–168](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L162-L168)

```lean
theorem duty_not_achievement (c : Config) (s : State) (slot : Nat)
    (q : Request) (h : q.action = .duty slot) :
    (attempt c s q).life.core.projects = s.life.core.projects := by
  by_cases yes : allowed c s q = true
  · simp only [attempt,yes,ite_true,h]
    rfl
  · simp [attempt,yes]
```

## Research/LivingWorld.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean) · blob `eb62850698a471384b3d5751d42eb8879c5824bc`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L6) · [L23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L23) · [L25](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L25) · [L26](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L26) · [L27](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L27) · [L29](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L29) · [L34](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L34) · [L60](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L60)

### `FRT.Continuation.LivingWorld.spend_conserves`

Questions O12 · Lean log verified · [L9–15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L9-L15)

```lean
theorem spend_conserves {budget cost remaining : Nat}
    (h : spend budget cost = some remaining) : remaining + cost = budget := by
  by_cases hc : cost ≤ budget
  · simp [spend, hc] at h
    rw [← h]
    exact Nat.sub_add_cancel hc
  · simp [spend, hc] at h
```

### `FRT.Continuation.LivingWorld.refusal_blocks_formation`

Questions O12 · Lean log verified · [L39–45](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L39-L45)

```lean
theorem refusal_blocks_formation (left right : Bool)
    (h : left = false ∨ right = false) : form Phase.pre left right = Phase.pre := by
  rcases h with h | h
  · subst left
    cases right <;> rfl
  · subst right
    cases left <;> rfl
```

## Research/LocalStochastic.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean) · blob `001e572bef246a02585b91a9658758c67ab58cd5`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L4) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L6) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L8) · [L20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L20) · [L32](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L32) · [L35](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L35) · [L45](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L45) · [L62](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L62) · [L74](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L74) · [L78](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L78) · [L92](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L92)

### `FRT.Continuation.Probabilistic.localMove_norm`

Questions P15, V01 · Lean log verified · [L50–56](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L50-L56)

```lean
theorem localMove_norm (a b c d : Nat) (chooseA chooseB : Bool → Bool)
    (x offer : BitPair) :
    FRT.Examples.pairBits.sum (localMove a b c d chooseA chooseB x offer) = roundTotal a b c d := by
  let votes := localChoices chooseA chooseB x offer
  change FRT.Examples.pairBits.sum
    (acceptedStep a b c d (pointMass x) votes.1 votes.2).at = _
  rw [sum_pair_mass, accepted_total, point_total, Nat.one_mul]
```

### `FRT.Continuation.Probabilistic.selection_accepts_only_agreement`

Questions P15 · Lean log verified · [L83–86](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L83-L86)

```lean
theorem selection_accepts_only_agreement :
    nextObserved selectionExample (true,true) true (true,true) = 1 ∧
    nextObserved selectionExample (true,true) true (true,false) = 0 ∧
    nextObserved selectionExample (true,true) false (true,false) = 1 := by decide
```

### `FRT.Continuation.Probabilistic.selection_transcript_masses`

Questions P15 · Lean log verified · [L88–90](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L88-L90)

```lean
theorem selection_transcript_masses :
    selectionExample.forced [((true,true),true)] = 1 ∧
    selectionExample.forced [((true,true),false)] = 1 := by decide
```
