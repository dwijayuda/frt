# Full declaration extracts — 03

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Measurement/Paired.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean) · blob `0c784e0008919fec77908a83016daaca152501da`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L5) · [L10](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L10) · [L66](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L66) · [L116](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L116) · [L117](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L117)

### `FRT.Paired.changes_iff_overlap`

Questions P19 · Lean log verified · [L15–30](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L15-L30)

```lean
theorem changes_iff_overlap (n p q d : Nat) :
    Identified (Consistent n p q) BinaryTable.mismatches d ↔
      ∃ k, p + q - n ≤ k ∧ k ≤ min p q ∧ d + 2 * k = p + q := by
  constructor
  · rintro ⟨t, ⟨total, first, second⟩, changes⟩
    unfold BinaryTable.total BinaryTable.latent BinaryTable.reported BinaryTable.mismatches at *
    refine ⟨t.truePositive, by omega, Nat.le_min.mpr ⟨by omega, by omega⟩, by omega⟩
  · rintro ⟨k, lower, upper, eq⟩
    have kp := (Nat.le_min.mp upper).1
    have kq := (Nat.le_min.mp upper).2
    refine ⟨⟨k, p-k, q-k, n-(p+q-k)⟩, ?_, ?_⟩
    · unfold Consistent BinaryTable.total BinaryTable.latent BinaryTable.reported
      dsimp only
      omega
    · change (p-k)+(q-k)=d
      omega
```

### `FRT.Paired.change_bounds`

Questions P19 · Lean log verified · [L32–39](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L32-L39)

```lean
theorem change_bounds {n p q d : Nat}
    (fits : Identified (Consistent n p q) BinaryTable.mismatches d) :
    natDistance p q ≤ d ∧ d ≤ min (p+q) (2*n-p-q) := by
  obtain ⟨t, ⟨total, first, second⟩, changes⟩ := fits
  unfold BinaryTable.total BinaryTable.latent BinaryTable.reported BinaryTable.mismatches at *
  unfold natDistance
  simp only [Nat.le_min]
  omega
```

### `FRT.Paired.lower_attainable`

Questions P19 · Lean log verified · [L43–52](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L43-L52)

```lean
theorem lower_attainable (n p q : Nat) (hp : p ≤ n) (hq : q ≤ n) :
    Identified (Consistent n p q) BinaryTable.mismatches (natDistance p q) := by
  apply (changes_iff_overlap n p q _).mpr
  refine ⟨min p q, Nat.le_min.mpr ⟨by omega, by omega⟩, Nat.le_refl _, ?_⟩
  unfold natDistance
  by_cases ordered : p ≤ q
  · rw [Nat.min_eq_left ordered]
    omega
  · rw [Nat.min_eq_right (by omega : q ≤ p)]
    omega
```

### `FRT.Paired.upper_attainable`

Questions P19 · Lean log verified · [L54–62](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L54-L62)

```lean
theorem upper_attainable (n p q : Nat) (hp : p ≤ n) (hq : q ≤ n) :
    Identified (Consistent n p q) BinaryTable.mismatches (min (p+q) (2*n-p-q)) := by
  apply (changes_iff_overlap n p q _).mpr
  refine ⟨p+q-n, Nat.le_refl _, Nat.le_min.mpr ⟨by omega, by omega⟩, ?_⟩
  by_cases h : p+q ≤ n
  · rw [Nat.min_eq_left (by omega : p+q ≤ 2*n-p-q)]
    omega
  · rw [Nat.min_eq_right (by omega : 2*n-p-q ≤ p+q)]
    omega
```

### `FRT.Paired.minimum_change_attainable`

Questions P19 · Lean log verified · [L81–114](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L81-L114)

```lean
theorem minimum_change_attainable (n l₀ u₀ l₁ u₁ : Nat)
    (h₀ : l₀ ≤ u₀) (h₁ : l₁ ≤ u₁) (hn₀ : u₀ ≤ n) (hn₁ : u₁ ≤ n) :
    Identified (MarginalIntervals n l₀ u₀ l₁ u₁) BinaryTable.mismatches
      (max (l₀-u₁) (l₁-u₀)) := by
  have construct : ∀ p q, l₀ ≤ p → p ≤ u₀ → l₁ ≤ q → q ≤ u₁ →
      Identified (MarginalIntervals n l₀ u₀ l₁ u₁) BinaryTable.mismatches (natDistance p q) := by
    intro p q pa pb qa qb
    obtain ⟨t, ⟨total, first, second⟩, eq⟩ :=
      lower_attainable n p q (by omega) (by omega)
    exact ⟨t, ⟨total, by omega, by omega, by omega, by omega⟩, eq⟩
  by_cases separated₀ : u₀ < l₁
  · have eq : natDistance u₀ l₁ = max (l₀-u₁) (l₁-u₀) := by
      unfold natDistance
      rw [Nat.sub_eq_zero_of_le (by omega : l₀ ≤ u₁), Nat.zero_max]
      omega
    rw [← eq]
    exact construct u₀ l₁ h₀ (Nat.le_refl _) (Nat.le_refl _) h₁
  · by_cases separated₁ : u₁ < l₀
    · have eq : natDistance l₀ u₁ = max (l₀-u₁) (l₁-u₀) := by
        unfold natDistance
        rw [Nat.sub_eq_zero_of_le (by omega : l₁ ≤ u₀), Nat.max_zero]
        omega
      rw [← eq]
      exact construct l₀ u₁ (Nat.le_refl _) h₀ h₁ (Nat.le_refl _)
    · have in₀ : max l₀ l₁ ≤ u₀ := Nat.max_le.mpr ⟨h₀, by omega⟩
      have in₁ : max l₀ l₁ ≤ u₁ := Nat.max_le.mpr ⟨by omega, h₁⟩
      have eq : max (l₀-u₁) (l₁-u₀) = 0 := by
        rw [Nat.sub_eq_zero_of_le (by omega : l₀ ≤ u₁),
          Nat.sub_eq_zero_of_le (by omega : l₁ ≤ u₀)]
        rfl
      rw [eq]
      have witness := construct (max l₀ l₁) (max l₀ l₁)
        (Nat.le_max_left _ _) in₀ (Nat.le_max_right _ _) in₁
      simpa [natDistance] using witness
```

## Measurement/Partial.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean) · blob `73207f10a8ecb22ce98fa3456a3e8173087dc7ef`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L6) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L9) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L12) · [L28](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L28) · [L30](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L30) · [L41](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L41) · [L49](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L49) · [L55](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L55) · [L57](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L57) · [L59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L59) · [L60](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L60) · [L61](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L61) · [L63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L63) · [L99](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L99) · [L102](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L102) · [L108](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L108) · [L109](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L109) · [L111](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L111) · [L207](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L207) · [L208](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L208)

### `FRT.identified_nested`

Questions P18 · Lean log verified · [L16–20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L16-L20)

```lean
theorem identified_nested {M Y : Type} {strong weak : M → Prop} {target : M → Y}
    (implies : ∀ m, strong m → weak m) {y : Y} (fits : Identified strong target y) :
    Identified weak target y :=
  let ⟨m, hm, reaches⟩ := fits
  ⟨m, implies m hm, reaches⟩
```

### `FRT.BinaryTable.identified_prevalence_iff`

Questions P18 · Lean log verified · [L72–90](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L72-L90)

```lean
theorem identified_prevalence_iff (n q budget p : Nat) :
    Identified (Consistent n q budget) latent p ↔
      q ≤ n ∧ p ≤ n ∧ Within p q budget := by
  constructor
  · rintro ⟨t, ⟨totalEq, reportedEq, err⟩, latentEq⟩
    have diff := t.prevalence_within_misclassification
    unfold Within total reported latent mismatches at *
    omega
  · rintro ⟨hq, hp, close⟩
    unfold Within at close
    by_cases ordered : p ≤ q
    · refine ⟨⟨p, 0, q - p, n - q⟩, ?_⟩
      unfold Consistent total reported latent mismatches
      dsimp only
      omega
    · refine ⟨⟨q, p - q, 0, n - p⟩, ?_⟩
      unfold Consistent total reported latent mismatches
      dsimp only
      omega
```

### `FRT.BinaryTable.prevalence_interval`

Questions P18 · Lean log verified · [L92–97](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L92-L97)

```lean
theorem prevalence_interval (n q budget p : Nat) (hq : q ≤ n) :
    Identified (Consistent n q budget) latent p ↔
      q - budget ≤ p ∧ p ≤ min n (q + budget) := by
  rw [identified_prevalence_iff]
  simp only [Within, Nat.le_min]
  omega
```

### `FRT.BinaryMeasurement.latent_change_needed`

Questions P18 · Lean log verified · [L179–189](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L179-L189)

```lean
theorem latent_change_needed (x y : BinaryMeasurement m) {n p q delta k : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (hs : Within x.sensitivity y.sensitivity delta)
    (hf : Within x.falsePositive y.falsePositive delta)
    (large : n * delta + m * k < natDistance (x.report n p) (y.report n q)) :
    k < natDistance p q := by
  have upper := within_iff_distance.mp (joint_change_bound x y hp hq hs hf)
  apply Nat.lt_of_not_ge
  intro small
  have bound := Nat.mul_le_mul_left m small
  omega
```

## Research/AgencyIntervention.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean) · blob `44c898d016dbbc5f7e7c14db62577f2ef0aff0e2`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L5) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L9) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L15) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L18) · [L20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L20) · [L25](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L25) · [L31](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L31) · [L54](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L54) · [L62](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L62) · [L108](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L108) · [L114](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L114) · [L153](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L153) · [L202](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L202)

### `FRT.Continuation.AgencyIntervention.performed_allowed`

Questions A06 · Lean log verified · [L36–44](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L36-L44)

```lean
theorem performed_allowed (p : Protocol State Input Action) (control : Controller State Input Action)
    (state : State) (input : Input) (proposal performed : Action)
    (didAct : (route p control state input proposal).performed = some performed) :
    p.allowed state input performed = true := by
  by_cases h : p.allowed state input ((control state input proposal).getD proposal) = true
  · have same : (control state input proposal).getD proposal = performed := by
      simpa [route, h] using didAct
    simpa [same] using h
  · simp [route, h] at didAct
```

### `FRT.Continuation.AgencyIntervention.replay_eq_iff_no_overrides`

Questions A06 · Lean log verified · [L79–104](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L79-L104)

```lean
theorem replay_eq_iff_no_overrides (p : Protocol State Input Action)
    (control : Controller State Input Action) (start : State) (inputs : List Input) :
    replay p control start inputs = replay p withoutController start inputs ↔
      NoOverrides (replay p control start inputs).1 := by
  constructor
  · intro eq
    rw [eq]
    exact uncontrolled_trace_is_idle p start inputs
  · induction inputs generalizing start with
    | nil => intro _; rfl
    | cons input rest ih =>
      intro noOverride
      let first := actual p control start input
      let next := p.advance start input first.performed
      have firstQuiet : first.replacement = none := noOverride first List.mem_cons_self
      have firstEq : first = actual p withoutController start input :=
        route_eq_without_if_idle p control start input _ firstQuiet
      have tailQuiet : NoOverrides (replay p control next rest).1 :=
        fun entry member => noOverride entry (List.mem_cons_of_mem first member)
      have tailEq := ih next tailQuiet
      change (first :: (replay p control next rest).1, (replay p control next rest).2) = _
      rw [tailEq]
      have nextEq : next = p.advance start input (actual p withoutController start input).performed :=
        congrArg (fun entry => p.advance start input entry.performed) firstEq
      rw [firstEq, nextEq]
      rfl
```

### `FRT.Continuation.AgencyIntervention.redirect_preserves_actual_replay`

Questions A06 · Lean log verified · [L159–168](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L159-L168)

```lean
theorem redirect_preserves_actual_replay [DecidableEq Action] (p : Protocol State Input Action)
    (start : State) (inputs : List Input) :
    replay p (redirectAlternatives p) start inputs = replay p withoutController start inputs := by
  induction inputs generalizing start with
  | nil => rfl
  | cons input rest ih =>
    have first : actual p (redirectAlternatives p) start input = actual p withoutController start input :=
      route_eq_without_if_idle p (redirectAlternatives p) start input _
        (by simp [redirectAlternatives])
    simp only [replay, first, ih]
```

### `FRT.Continuation.AgencyIntervention.redirect_performed_independent_of_proposal`

Questions A06 · Lean log verified · [L172–178](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L172-L178)

```lean
theorem redirect_performed_independent_of_proposal [DecidableEq Action]
    (p : Protocol State Input Action) (state : State) (input : Input) (proposal : Action) :
    (route p (redirectAlternatives p) state input proposal).performed =
      (actual p withoutController state input).performed := by
  by_cases h : proposal = p.choose state input
  · simp [route, actual, redirectAlternatives, withoutController, h] <;> rfl
  · simp [route, actual, redirectAlternatives, withoutController, h] <;> rfl
```

### `FRT.Continuation.AgencyIntervention.redirect_erases_policy_variation`

Questions A06 · Lean log verified · [L183–200](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L183-L200)

```lean
theorem redirect_erases_policy_variation [DecidableEq Action]
    (p : Protocol State Input Action) (alternate : State → Input → Action)
    (start : State) (inputs : List Input) :
    performedReplay {p with choose := alternate} (redirectAlternatives p) start inputs =
      performedReplay p withoutController start inputs := by
  induction inputs generalizing start with
  | nil => rfl
  | cons input rest ih =>
    let a := (route p (redirectAlternatives p) start input (alternate start input)).performed
    let b := (actual p withoutController start input).performed
    let next := fun performed => p.advance start input performed
    let prepend := fun performed (result : List (Option Action) × State) =>
      (performed :: result.1, result.2)
    change prepend a (performedReplay {p with choose := alternate} (redirectAlternatives p)
      (next a) rest) = prepend b (performedReplay p withoutController (next b) rest)
    have same : a = b := redirect_performed_independent_of_proposal p start input _
    rw [same]
    exact congrArg (prepend b) (ih (next b))
```

## Research/AutonomousTown.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean) · blob `e8363030ccda4d1640e8d85250250fe0925d6030`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L7) · [L34](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L34) · [L56](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L56) · [L59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L59) · [L81](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L81)

### `FRT.AutonomousTown.noContactPreservesMemory`

Questions K12 · Lean log verified · [L12–16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L12-L16)

```lean
theorem noContactPreservesMemory {Agent Quality : Type} [DecidableEq Agent]
    (memory : Agent → Option Quality) (contact : Option Agent)
    (actual : Agent → Quality) (target : Agent) (h : contact ≠ some target) :
    refresh memory contact actual target = memory target := by
  simp [refresh, h]
```

### `FRT.AutonomousTown.localDecisionInvariant`

Questions K12 · Lean log verified · [L21–30](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L21-L30)

```lean
theorem localDecisionInvariant {Agent Quality Decision : Type} [DecidableEq Agent]
    (memory : Agent → Option Quality) (contact : Option Agent)
    (left right : Agent → Quality) (decide : (Agent → Option Quality) → Decision)
    (h : ∀ target, contact = some target → left target = right target) :
    decide (refresh memory contact left) = decide (refresh memory contact right) := by
  congr 1
  funext target
  by_cases seen : contact = some target
  · simp [refresh, seen, h target seen]
  · simp [refresh, seen]
```

### `FRT.AutonomousTown.replayPreservesUnseen`

Questions K12 · Lean log verified · [L41–53](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L41-L53)

```lean
theorem replayPreservesUnseen {Agent Quality : Type} [DecidableEq Agent]
    (slots : List (Option Agent × (Agent → Quality))) (memory : Agent → Option Quality)
    (target : Agent) (h : ∀ slot ∈ slots, slot.1 ≠ some target) :
    replay slots memory target = memory target := by
  induction slots generalizing memory with
  | nil => rfl
  | cons head rest ih =>
    obtain ⟨contact, actual⟩ := head
    have hTail : ∀ slot ∈ rest, slot.1 ≠ some target :=
      fun slot hs => h slot (List.mem_cons_of_mem _ hs)
    have hHead : contact ≠ some target := h (contact, actual) (by simp)
    change replay rest (refresh memory contact actual) target = memory target
    rw [ih _ hTail, noContactPreservesMemory _ _ _ _ hHead]
```

### `FRT.AutonomousTown.retainFor_exact`

Questions K12, O12 · Lean log verified · [L64–72](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L64-L72)

```lean
theorem retainFor_exact {Event : Type} (limit : Nat) (visible : Event → Bool)
    (event : Event) (log : List Event) :
    retainFor limit visible event (audienceView limit visible log) =
      audienceView limit visible (event :: log) := by
  cases h : visible event
  · simp [retainFor, audienceView, h]
  · cases limit with
    | zero => simp [retainFor, audienceView, h]
    | succ n => simp [retainFor, audienceView, h, List.take_take]
```

### `FRT.AutonomousTown.capBeforeFilterHidesVisible`

Questions K12 · Lean log verified · [L76–79](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L76-L79)

```lean
theorem capBeforeFilterHidesVisible {Event : Type} (visible : Event → Bool)
    (shown hidden : Event) (shownTrue : visible shown = true) (hiddenFalse : visible hidden = false) :
    (([hidden, shown].take 1).filter visible) ≠ audienceView 1 visible [hidden, shown] := by
  simp [audienceView, shownTrue, hiddenFalse]
```

## Research/AvailabilityHistory.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean) · blob `3cfaaf641cbc300f8e4e4f88cd805f89adce030d`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L3) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L4) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L8) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L14) · [L21](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L21) · [L27](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L27) · [L33](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L33) · [L38](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L38) · [L60](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L60) · [L68](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L68) · [L73](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L73) · [L75](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L75) · [L77](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L77) · [L79](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L79) · [L86](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L86) · [L146](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L146) · [L148](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L148) · [L160](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L160) · [L163](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L163) · [L169](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L169) · [L175](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L175) · [L176](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L176) · [L178](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L178) · [L181](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L181) · [L187](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L187) · [L245](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L245) · [L250](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L250) · [L252](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L252)

### `FRT.Continuation.AvailabilityHistory.initial_unknown`

Questions S05 · Lean log verified · [L54–55](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L54-L55)

```lean
theorem initial_unknown (s : ResourceAllocation.State Agent Role Group Scope Act Key)
    (i : Agent) (a : Act) : (start s).records i a = none := rfl
```

### `FRT.Continuation.AvailabilityHistory.Config.deliver_core`

Questions S05 · Lean log verified · [L93–95](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L93-L95)

```lean
theorem deliver_core (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) : (c.deliver s actor m).core = s.core := rfl
```

### `FRT.Continuation.AvailabilityHistory.Config.forged_rejected`

Questions S05 · Lean log verified · [L122–127](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L122-L127)

```lean
theorem forged_rejected (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (forged : actor ≠ some m.source) :
    (c.deliver s actor m).records = s.records := by
  apply c.deliver_denied
  simp [reportGate, forged]
```

### `FRT.Continuation.AvailabilityHistory.Config.future_rejected`

Questions S05 · Lean log verified · [L129–135](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L129-L135)

```lean
theorem future_rejected (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (future : s.tick < m.asOf) :
    (c.deliver s actor m).records = s.records := by
  apply c.deliver_denied
  have no : ¬ m.asOf ≤ s.tick := Nat.not_le.mpr future
  simp [reportGate, no]
```

### `FRT.Continuation.AvailabilityHistory.Config.older_rejected`

Questions S05 · Lean log verified · [L137–144](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L137-L144)

```lean
theorem older_rejected (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (e : Entry Agent)
    (old : s.records m.recipient m.action = some e) (older : m.asOf < e.asOf) :
    (c.deliver s actor m).records = s.records := by
  apply c.deliver_denied
  have no : ¬ e.asOf ≤ m.asOf := Nat.not_le.mpr older
  simp [reportGate, fresh, old, no]
```

### `FRT.Continuation.AvailabilityHistory.Config.run_material_projection`

Questions S05 · Lean log verified · [L231–241](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L231-L241)

```lean
theorem run_material_projection (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key)
    (es : List (Event Agent Role Group Scope Act Key)) :
    (c.run s es).core =
      c.rules.runEvents c.adminPermit c.supplyPermit s.core (materialEvents es) := by
  induction es generalizing s with
  | nil => rfl
  | cons e es ih =>
    cases e with
    | material event => exact ih (c.material s event)
    | report actor m => exact ih (c.deliver s actor m)
```

## Research/CheckedInterface.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean) · blob `9506074432be15e04d1f865271d5030c7d2774f6`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L5) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L12) · [L35](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L35) · [L58](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L58) · [L74](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L74) · [L90](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L90)

### `FRT.Continuation.RelationalKernel.empty_cell_inconsistent`

Questions K08 · Lean log verified · [L67–70](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L67-L70)

```lean
theorem empty_cell_inconsistent (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool) (n : Nat) :
    K.decideControlCell read [] actions schedules goal n = .inconsistent := rfl
```

### `FRT.Continuation.RelationalKernel.inconsistent_history_no_proposal`

Questions K08 · Lean log verified · [L82–88](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L82-L88)

```lean
theorem inconsistent_history_no_proposal (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (initial : O) (history : List (Act × O)) (n : Nat)
    (empty : K.replaySuccess read schedules (readCell read worlds initial) history = []) :
    K.decideAfterHistory read worlds actions schedules goal initial history n = .inconsistent := by
  simp [decideAfterHistory, empty, empty_cell_inconsistent]
```

## Research/Coevolution.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean) · blob `ac69659a69b474bfa116b735eed151bf34924103`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L2) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L3) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L4) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L5) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L7) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L9) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L11) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L16) · [L20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L20) · [L28](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L28) · [L35](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L35) · [L38](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L38) · [L43](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L43) · [L47](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L47) · [L57](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L57) · [L59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L59) · [L62](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L62) · [L72](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L72) · [L92](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L92) · [L93](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L93) · [L94](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L94) · [L108](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L108) · [L120](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L120) · [L122](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L122) · [L126](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L126) · [L131](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L131) · [L133](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L133) · [L159](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L159) · [L169](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L169) · [L182](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L182) · [L185](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L185) · [L197](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L197) · [L201](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L201) · [L202](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L202) · [L212](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L212) · [L213](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L213) · [L234](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L234) · [L236](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L236) · [L314](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L314) · [L316](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L316) · [L317](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L317) · [L318](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L318) · [L323](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L323) · [L354](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L354) · [L365](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L365) · [L367](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L367)

### `FRT.Continuation.Coevolution.ordinary_trace_equal`

Questions S13 · Lean log verified · [L78–84](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L78-L84)

```lean
theorem ordinary_trace_equal (m : Mechanism) (s : Star) (zs : List (Links × Bool)) :
    ordinaryTrace m s zs = ordinaryTrace .influence s zs := by
  induction zs generalizing s with
  | nil => rfl
  | cons z rest ih =>
    rcases z with ⟨p,n⟩
    simp only [ordinaryTrace, ordinary_step_equal m s p n, ih]
```

### `FRT.Continuation.Coevolution.withholding_separates`

Questions S13 · Lean log verified · [L96–100](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L96-L100)

```lean
theorem withholding_separates :
    (step .influence witness noContact).focal ≠
      (step .selection witness noContact).focal ∧
    (step .influence witness noContact).focal ≠
      (step .common witness noContact).focal := by decide
```

### `FRT.Continuation.Coevolution.context_separates`

Questions S13 · Lean log verified · [L102–104](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L102-L104)

```lean
theorem context_separates :
    (step .selection witness contextOff).focal ≠
      (step .common witness contextOff).focal := by decide
```

### `FRT.Continuation.Coevolution.own_assignment_not_exposure`

Questions S14 · Lean log verified · [L111–114](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L111-L114)

```lean
theorem own_assignment_not_exposure :
    ((false,false,false,false) : Bool × Bool × Bool × Bool).1 =
      ((false,false,false,true) : Bool × Bool × Bool × Bool).1 ∧
    exposure4 (false,false,false,false) ≠ exposure4 (false,false,false,true) := by decide
```

### `FRT.Continuation.Coevolution.mem_identified_iff`

Questions S14 · Lean log verified · [L173–177](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L173-L177)

```lean
theorem mem_identified_iff [DecidableEq O] (signature : M → O) (target : M → T)
    (observed : O) (candidates : List M) (t : T) :
    t ∈ identifiedTargets signature target observed candidates ↔
      ∃ m ∈ candidates, signature m = observed ∧ target m = t := by
  simp [identifiedTargets, List.mem_map, mem_compatible_iff, and_assoc]
```

### `FRT.Continuation.Coevolution.zero_mass_undefined`

Questions S14 · Lean log verified · [L191–193](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L191-L193)

```lean
theorem zero_mass_undefined (mapping outcome : A → Bool) (wanted : Bool) (design : List A)
    (h : exposureCount mapping wanted design = 0) :
    conditionalCount mapping outcome wanted design = none := by simp [conditionalCount,h]
```

### `FRT.Continuation.Coevolution.initial_mass_mismatch`

Questions S15 · Lean log verified · [L204–210](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L204-L210)

```lean
theorem initial_mass_mismatch :
    (∀ b : Bool, b ∈ initHeavyFalse ↔ b ∈ initHeavyTrue) ∧
    (initHeavyFalse.filter id).length ≠ (initHeavyTrue.filter id).length := by
  constructor
  · intro b
    cases b <;> decide
  · decide
```

### `FRT.Continuation.Coevolution.equal_local_opposite_joint`

Questions S15 · Lean log verified · [L215–219](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L215-L219)

```lean
theorem equal_local_opposite_joint :
    (alignedDraws.filter Prod.fst).length = (opposedDraws.filter Prod.fst).length ∧
    (alignedDraws.filter Prod.snd).length = (opposedDraws.filter Prod.snd).length ∧
    (alignedDraws.filter fun a => a.1 == a.2).length ≠
      (opposedDraws.filter fun a => a.1 == a.2).length := by decide
```

### `FRT.Continuation.Coevolution.hidden_bit_no_local_policy`

Questions S15, O16 · Lean log verified · [L221–224](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L221-L224)

```lean
theorem hidden_bit_no_local_policy :
    ¬ ∃ choose : Unit → Bool, ∀ b : Bool, choose () = b := by
  rintro ⟨choose,h⟩
  exact Bool.noConfusion ((h false).symm.trans (h true))
```

### `FRT.Continuation.Coevolution.pointwise_not_uniform`

Questions S15 · Lean log verified · [L226–229](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L226-L229)

```lean
theorem pointwise_not_uniform :
    (∀ b : Bool, ∃ a : Bool, a = b) ∧
    ¬ (∃ choose : Unit → Bool, ∀ b : Bool, choose () = b) :=
  ⟨fun b => ⟨b,rfl⟩,hidden_bit_no_local_policy⟩
```

### `FRT.Continuation.Coevolution.trace_projection`

Questions S16, O11 · Lean log verified · [L244–256](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L244-L256)

```lean
theorem trace_projection (p : X → Y)
    (f : X → A → E → X × O) (g : Y → A → E → Y × O)
    (joint : ∀ x a e, p (f x a e).1 = (g (p x) a e).1 ∧
      (f x a e).2 = (g (p x) a e).2)
    (choose : List O → D → A) (past : List O) (x : X)
    (zs : List (Draw D E)) :
    trace f choose past x zs = trace g choose past (p x) zs := by
  induction zs generalizing x past with
  | nil => rfl
  | cons z zs ih =>
    have h := joint x (choose past z.1) z.2
    simp only [trace]
    rw [← h.1, ← h.2, ih]
```

### `FRT.Continuation.Coevolution.seed_law_projection`

Questions S16, O11, O16 · Lean log verified · [L265–280](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265-L280)

```lean
theorem seed_law_projection (p : X → Y)
    (f : X → A → E → X × O) (g : Y → A → E → Y × O)
    (joint : ∀ x a e, p (f x a e).1 = (g (p x) a e).1 ∧
      (f x a e).2 = (g (p x) a e).2)
    (choose : List O → D → A)
    (full : List (X × List (Draw D E))) (reduced : List (Y × List (Draw D E)))
    (initial : full.map (fun z => (p z.1,z.2)) = reduced) :
    full.map (fun z => trace f choose [] z.1 z.2) =
      reduced.map (fun z => trace g choose [] z.1 z.2) := by
  rw [← initial]
  clear initial reduced
  induction full with
  | nil => rfl
  | cons z zs ih =>
    simp only [List.map_cons]
    rw [trace_projection p f g joint choose [] z.1 z.2, ih]
```

### `FRT.Continuation.Coevolution.seed_denominator`

Questions S16 · Lean log verified · [L285–292](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L285-L292)

```lean
theorem seed_denominator (p : X → Y)
    (full : List (X × List (Draw D E))) (reduced : List (Y × List (Draw D E)))
    (initial : full.map (fun z => (p z.1,z.2)) = reduced)
    (positive : 0 < full.length) :
    full.length = reduced.length ∧ 0 < reduced.length := by
  have h := congrArg List.length initial
  simp only [List.length_map] at h
  exact ⟨h,h ▸ positive⟩
```

### `FRT.Continuation.Coevolution.controlled_target_not_identified`

Questions S16 · Lean log verified · [L297–312](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L297-L312)

```lean
theorem controlled_target_not_identified
    {records : FRT.FiniteIndex O} {actions : FRT.FiniteIndex A} {i d p : Nat}
    (M : FRT.Controlled X A O records i d) (N : FRT.Controlled Y A O records i d)
    (permitted : FRT.CausalPolicy A O actions p → Prop)
    (equal : ∀ policy, permitted policy → ∀ path,
      M.joint policy.weight path = N.joint policy.weight path)
    (left right : T) (different : left ≠ right) :
    ¬ ∃ decode : ((Subtype permitted) → FRT.Transcript A O → Nat) → T,
      decode (fun c path => M.joint c.val.weight path) = left ∧
      decode (fun c path => N.joint c.val.weight path) = right := by
  rintro ⟨decode,hM,hN⟩
  have h : (fun (c : Subtype permitted) path => M.joint c.val.weight path) =
      (fun (c : Subtype permitted) path => N.joint c.val.weight path) := by
    funext c path
    exact equal c.val c.property path
  exact different (hM.symm.trans ((congrArg decode h).trans hN))
```
