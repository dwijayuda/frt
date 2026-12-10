# Full declaration extracts — 07

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Research/MarketIdentification.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean) · blob `856d3b80ae381d9a566e6504ec5e3bd515ab6eb6`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L7) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L13) · [L17](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L17) · [L22](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L22) · [L35](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L35) · [L36](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L36) · [L37](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L37) · [L66](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L66)

### `FRT.Continuation.MarketIdentification.share_comparison`

Questions S10 · Lean log verified · [L27–33](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L27-L33)

```lean
theorem share_comparison (t : Table) :
    t.upwardContrast ↔
      (t.formedUp + t.formedDown) * t.exposedUp <
        t.formedUp * (t.exposedUp + t.exposedDown) := by
  unfold Table.upwardContrast
  rw [Nat.add_mul, Nat.mul_add]
  omega
```

### `FRT.Continuation.MarketIdentification.witness_same_observation`

Questions S10 · Lean log verified · [L42–44](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L42-L44)

```lean
theorem witness_same_observation :
    positive.observation = neutral.observation ∧
    neutral.observation = negative.observation := by decide
```

### `FRT.Continuation.MarketIdentification.witness_contrasts`

Questions S10 · Lean log verified · [L46–50](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L46-L50)

```lean
theorem witness_contrasts :
    positive.upwardContrast ∧
    neutral.formedDown * neutral.exposedUp = neutral.formedUp * neutral.exposedDown ∧
    negative.formedUp * negative.exposedDown < negative.formedDown * negative.exposedUp := by
  simp [Table.upwardContrast, positive, neutral, negative]
```

### `FRT.Continuation.MarketIdentification.no_sign_decoder`

Questions S10, O06 · Lean log verified · [L54–64](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L54-L64)

```lean
theorem no_sign_decoder
    (decode : Nat × Nat × Nat → Bool)
    (correct : ∀ t : Table, t.valid →
      (decode t.observation = true ↔ t.upwardContrast)) : False := by
  have hp : decode positive.observation = true :=
    (correct positive witness_valid.1).2 witness_contrasts.1
  have hn : decode negative.observation = true := by
    rw [← witness_same_observation.2, ← witness_same_observation.1]
    exact hp
  have h := (correct negative witness_valid.2.2).1 hn
  simp [Table.upwardContrast, negative] at h
```

## Research/MixtureMoments.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean) · blob `50cf010560d78c6374714ad127f6abb1f8a06c78`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L7) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L9) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L12) · [L28](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L28) · [L32](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L32) · [L76](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L76) · [L172](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L172)

### `FRT.Continuation.Probabilistic.Mixtures.determinant_eq_dispersion`

Questions P13 · Lean log verified · [L58–73](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L58-L73)

```lean
theorem determinant_eq_dispersion (xs : List Component) :
    moment xs 0 * moment xs 2 = moment xs 1 * moment xs 1 + dispersion xs := by
  induction xs with
  | nil => simp [moment, dispersion]
  | cons x xs ih =>
    obtain ⟨a, r⟩ := x
    simp only [moment_cons, dispersion, Nat.pow_zero, Nat.pow_succ, Nat.one_mul, Nat.mul_one]
    calc
      _ = (a*r)*(a*r) + moment xs 0 * moment xs 2 +
          a * (r*r * moment xs 0 + moment xs 2) := by
        simp only [Nat.mul_add, Nat.add_mul]
        ac_rfl
      _ = _ := by
        rw [ih, cross_identity]
        simp only [Nat.mul_add, Nat.add_mul]
        ac_rfl
```

### `FRT.Continuation.Probabilistic.Mixtures.log_convex`

Questions P13 · Lean log verified · [L88–92](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L88-L92)

```lean
theorem log_convex (xs : List Component) (k : Nat) :
    moment xs (k+1) * moment xs (k+1) ≤ moment xs k * moment xs (k+2) := by
  conv => rhs; lhs; rw [← Nat.add_zero k, moment_shift]
  rw [moment_shift xs k 1, moment_shift xs k 2, determinant_eq_dispersion]
  omega
```

### `FRT.Continuation.Probabilistic.Mixtures.strict_iff_heterogeneous`

Questions P13 · Lean log verified · [L140–157](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L140-L157)

```lean
theorem strict_iff_heterogeneous (xs : List Component) :
    moment xs 1 * moment xs 1 < moment xs 0 * moment xs 2 ↔
      ∃ x ∈ xs, ∃ y ∈ xs, 0 < x.1 ∧ 0 < y.1 ∧ x.2 ≠ y.2 := by
  classical
  rw [determinant_eq_dispersion]
  rw [Nat.lt_add_right_iff_pos, Nat.pos_iff_ne_zero, Ne, dispersion_eq_zero_iff]
  constructor
  · intro different
    apply Classical.byContradiction
    intro absent
    apply different
    intro x hx y hy px py
    apply Classical.byContradiction
    intro unequal
    exact absent ⟨x, hx, y, hy, px, py, unequal⟩
  · intro witness same
    obtain ⟨x, hx, y, hy, px, py, unequal⟩ := witness
    exact unequal (same x hx y hy px py)
```

## Research/Multidimensional.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean) · blob `0e61e099819770f9c9cd031bf629941cb640633f`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L6) · [L10](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L10) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L14) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L16) · [L19](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L19) · [L34](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L34) · [L55](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L55) · [L59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L59) · [L73](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L73) · [L76](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L76) · [L99](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L99) · [L100](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L100) · [L101](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L101) · [L102](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L102) · [L103](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L103) · [L104](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L104) · [L118](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L118) · [L123](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L123) · [L127](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L127) · [L143](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L143) · [L171](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L171) · [L238](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L238) · [L244](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L244)

### `FRT.Continuation.Attributes.best_iff_of_coefficients`

Questions P09 · Lean log verified · [L28–32](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L28-L32)

```lean
theorem best_iff_of_coefficients (axes : List d) (e f : Evaluation d)
    (same : ∀ i, coefficient e i = coefficient f i)
    (menu : Bundle d → Prop) (x : Bundle d) :
    Best (relation axes e) menu x ↔ Best (relation axes f) menu x := by
  simp [Best, relation, score_eq_of_coefficients axes e f same]
```

### `FRT.Continuation.Attributes.opposing_bundles_incomparable`

Questions P03 · Lean log verified · [L61–70](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L61-L70)

```lean
theorem opposing_bundles_incomparable :
    ¬ (pareto Bool).weak (two 1 0) (two 0 1) ∧
    ¬ (pareto Bool).weak (two 0 1) (two 1 0) := by
  constructor
  · intro h
    have bad := h true
    simp [two] at bad
  · intro h
    have bad := h false
    simp [two] at bad
```

### `FRT.Continuation.Attributes.lex_secondary_cannot_compensate`

Questions P03 · Lean log verified · [L95–97](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L95-L97)

```lean
theorem lex_secondary_cannot_compensate (n : Nat) :
    lex (two 1 0) (two 0 n) ∧ ¬ lex (two 0 n) (two 1 0) := by
  simp [lex, two]
```

### `FRT.Continuation.Attributes.strict_reversal_with_anchor_split`

Questions P09 · Lean log verified · [L109–114](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L109-L114)

```lean
theorem strict_reversal_with_anchor_split :
    score axes₂ baseline left < score axes₂ baseline right ∧
    score axes₂ changedWeight right < score axes₂ changedWeight left ∧
    score axes₂ changedGain right < score axes₂ changedGain left ∧
    score axes₂ (known changedGain.weight) left < score axes₂ (known changedGain.weight) right := by
  decide
```

### `FRT.Continuation.Attributes.mem_candidates_iff`

Questions P09 · Lean log verified · [L146–148](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L146-L148)

```lean
theorem mem_candidates_iff (total w : Nat) (qs : List Tradeoff) :
    w ∈ candidates total qs ↔ w ≤ total ∧ ∀ q ∈ qs, Compatible total w q := by
  simp [candidates, Nat.lt_succ_iff]
```

### `FRT.Continuation.Attributes.candidates_no_gaps`

Questions P09 · Lean log verified · [L151–163](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L151-L163)

```lean
theorem candidates_no_gaps {total lo mid hi : Nat} {qs : List Tradeoff}
    (hlo : lo ∈ candidates total qs) (hhi : hi ∈ candidates total qs)
    (lower : lo ≤ mid) (upper : mid ≤ hi) : mid ∈ candidates total qs := by
  rw [mem_candidates_iff] at hlo hhi ⊢
  refine ⟨Nat.le_trans upper hhi.1, ?_⟩
  intro q hq
  have l := hlo.2 q hq
  have h := hhi.2 q hq
  cases side : q.leftChosen
  · simp [Compatible, side] at h ⊢
    exact Nat.le_trans (Nat.mul_le_mul_left _ upper) h
  · simp [Compatible, side] at l ⊢
    exact Nat.le_trans l (Nat.mul_le_mul_left _ lower)
```

### `FRT.Continuation.Attributes.candidates_refine`

Questions P09 · Lean log verified · [L165–168](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L165-L168)

```lean
theorem candidates_refine {total : Nat} {qs : List Tradeoff} {w : Nat} (q : Tradeoff)
    (h : w ∈ candidates total (q :: qs)) : w ∈ candidates total qs := by
  rw [mem_candidates_iff] at h ⊢
  exact ⟨h.1, fun obs seen => h.2 obs (List.mem_cons_of_mem q seen)⟩
```

### `FRT.Continuation.Attributes.signed_change_iff`

Questions P10 · Lean log verified · [L174–187](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L174-L187)

```lean
theorem signed_change_iff {lo₀ hi₀ lo₁ hi₁ delta : Int}
    (beforeNonempty : lo₀ ≤ hi₀) (afterNonempty : lo₁ ≤ hi₁) :
    (∃ before after : Int,
      lo₀ ≤ before ∧ before ≤ hi₀ ∧ lo₁ ≤ after ∧ after ≤ hi₁ ∧ after - before = delta) ↔
    (changeBounds (lo₀, hi₀) (lo₁, hi₁)).1 ≤ delta ∧
      delta ≤ (changeBounds (lo₀, hi₀) (lo₁, hi₁)).2 := by
  change _ ↔ lo₁ - hi₀ ≤ delta ∧ delta ≤ hi₁ - lo₀
  constructor
  · rintro ⟨before, after, h₁, h₂, h₃, h₄, heq⟩
    omega
  · intro ⟨lower, upper⟩
    by_cases h : lo₀ ≤ lo₁ - delta
    · exact ⟨lo₁ - delta, lo₁, h, by omega, by omega, afterNonempty, by omega⟩
    · exact ⟨lo₀, lo₀ + delta, by omega, beforeNonempty, by omega, by omega, by omega⟩
```

### `FRT.Continuation.Attributes.candidate_change_iff`

Questions P10 · Lean log verified · [L191–214](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L191-L214)

```lean
theorem candidate_change_iff {total lo₀ hi₀ lo₁ hi₁ : Nat}
    {first second : List Tradeoff} (delta : Int)
    (a : lo₀ ∈ candidates total first) (b : hi₀ ∈ candidates total first)
    (c : lo₁ ∈ candidates total second) (d : hi₁ ∈ candidates total second)
    (bound₀ : ∀ w ∈ candidates total first, lo₀ ≤ w ∧ w ≤ hi₀)
    (bound₁ : ∀ w ∈ candidates total second, lo₁ ≤ w ∧ w ≤ hi₁) :
    (∃ before ∈ candidates total first, ∃ after ∈ candidates total second,
      (after : Int) - before = delta) ↔
    (lo₁ : Int) - hi₀ ≤ delta ∧ delta ≤ (hi₁ : Int) - lo₀ := by
  have ordered₀ : (lo₀ : Int) ≤ hi₀ := by have := (bound₀ _ a).2; omega
  have ordered₁ : (lo₁ : Int) ≤ hi₁ := by have := (bound₁ _ c).2; omega
  constructor
  · rintro ⟨x, hx, y, hy, eq⟩
    obtain ⟨xl, xu⟩ := bound₀ x hx
    obtain ⟨yl, yu⟩ := bound₁ y hy
    omega
  · intro bounds
    obtain ⟨x, y, xl, xu, yl, yu, eq⟩ :=
      (signed_change_iff (delta := delta) ordered₀ ordered₁).mpr bounds
    have castX : (x.toNat : Int) = x := by omega
    have castY : (y.toNat : Int) = y := by omega
    refine ⟨x.toNat, candidates_no_gaps a b (by omega) (by omega),
      y.toNat, candidates_no_gaps c d (by omega) (by omega), ?_⟩
    omega
```

### `FRT.Continuation.Attributes.bounded_drift_iff`

Questions P10, O03 · Lean log verified · [L218–236](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L218-L236)

```lean
theorem bounded_drift_iff {lo₀ hi₀ lo₁ hi₁ drift delta : Int}
    (beforeNonempty : lo₀ ≤ hi₀) (afterNonempty : lo₁ ≤ hi₁) (nonnegative : 0 ≤ drift) :
    (∃ before after : Int, lo₀ ≤ before ∧ before ≤ hi₀ ∧ lo₁ ≤ after ∧ after ≤ hi₁ ∧
      -drift ≤ (after - before) - delta ∧ (after - before) - delta ≤ drift) ↔
    lo₁ - hi₀ - drift ≤ delta ∧ delta ≤ hi₁ - lo₀ + drift := by
  have exactChange := @signed_change_iff lo₀ hi₀ lo₁ hi₁
  constructor
  · rintro ⟨before, after, h₁, h₂, h₃, h₄, h₅, h₆⟩
    omega
  · intro ⟨lower, upper⟩
    have span : lo₁ - hi₀ ≤ hi₁ - lo₀ := by omega
    let observed := max (lo₁ - hi₀) (delta - drift)
    have hLow : lo₁ - hi₀ ≤ observed := Int.le_max_left ..
    have hDrift : delta - drift ≤ observed := Int.le_max_right ..
    have hHigh : observed ≤ hi₁ - lo₀ := Int.max_le.mpr ⟨span, by omega⟩
    have hDriftHigh : observed ≤ delta + drift := Int.max_le.mpr ⟨by omega, by omega⟩
    obtain ⟨before, after, h₁, h₂, h₃, h₄, difference⟩ :=
      (exactChange (delta := observed) beforeNonempty afterNonempty).mpr ⟨hLow, hHigh⟩
    exact ⟨before, after, h₁, h₂, h₃, h₄, by omega, by omega⟩
```

## Research/NetworkOpportunity.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean) · blob `7d566c3dd4caaa17ce532af0af00e6a2bde542a4`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L5) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L9) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L12) · [L28](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L28) · [L68](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L68)

### `FRT.Continuation.NetworkOpportunity.no_cross_opportunity_history`

Questions S01 · Lean log verified · [L58–66](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L58-L66)

```lean
theorem no_cross_opportunity_history {A : Type u} {G : Type v} (group : A → G)
    (context ties approvals : Nat → Rel A)
    (initial : WithinPartition group (ties 0))
    (contexts : ∀ t, WithinPartition group (context t))
    (steps : ∀ t, Admissible (context t) (ties t) (approvals t) (ties (t+1))) :
    ∀ t, WithinPartition group (Opportunity (context t) (ties t)) := by
  intro t
  exact opportunity_within group _ _ (contexts t)
    (no_cross_partition_history group context ties approvals initial contexts steps t)
```

## Research/PersistenceExit.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean) · blob `e42b7aa0704175a66d35f39dfb6d7d7a351b3db3`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L7) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L12) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L15) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L18) · [L32](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L32) · [L36](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L36) · [L84](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L84) · [L88](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L88) · [L95](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L95)

### `FRT.Continuation.PersistenceExit.sharp_additions`

Questions A05 · Lean log verified · [L45–82](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L45-L82)

```lean
theorem sharp_additions (observations : List Observation) (n : Nat) :
    CompatibleAdditions observations n ↔
      (∀ o ∈ observations, o.valid = true) ∧ n ≤ additionCap observations := by
  constructor
  · intro h
    induction h with
    | empty => simp [additionCap]
    | @cons o rest n added head tail ih =>
      obtain ⟨valid, cap⟩ := (record_iff o added).mp head
      have headBound : added.toNat ≤ o.canAddMove.toNat := by
        cases h : added <;> simp [h, cap]
      exact ⟨List.forall_mem_cons.mpr ⟨valid, ih.1⟩,
        Nat.add_le_add headBound ih.2⟩
  · induction observations generalizing n with
    | nil =>
      intro ⟨_, bound⟩
      have zero : n = 0 := Nat.eq_zero_of_le_zero bound
      subst n
      exact .empty
    | cons o rest ih =>
      intro ⟨valid, bound⟩
      obtain ⟨headValid, tailValid⟩ := List.forall_mem_cons.mp valid
      have zeroFits : ∃ left right, o.explainedBy left right false :=
        (record_iff o false).mpr ⟨headValid, by simp⟩
      cases cap : o.canAddMove with
      | false =>
        have tailBound : n ≤ additionCap rest := by simpa [additionCap, cap] using bound
        simpa using CompatibleAdditions.cons zeroFits (ih n ⟨tailValid, tailBound⟩)
      | true =>
        cases n with
        | zero => exact .cons zeroFits (ih 0 ⟨tailValid, Nat.zero_le _⟩)
        | succ n =>
          have tailBound : n ≤ additionCap rest := by
            simp [additionCap, cap] at bound
            omega
          have oneFits : ∃ left right, o.explainedBy left right true :=
            (record_iff o true).mpr ⟨headValid, fun _ => cap⟩
          simpa [Nat.add_comm] using CompatibleAdditions.cons oneFits (ih n ⟨tailValid, tailBound⟩)
```

### `FRT.Continuation.PersistenceExit.live_episode_closes_without_resources`

Questions A05, O10 · Lean log verified · [L91–93](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L91-L93)

```lean
theorem live_episode_closes_without_resources (s : Ledger) (live : s.phase ≠ none) :
    leave s s.nextId false = (⟨s.closedThrough + 1, none, false, false⟩, false) := by
  simp [leave, unilateral_close s live]
```

## Research/PluralAgency.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean) · blob `862e3a06bfabd77809f8547c0102eaee542ee5d4`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L5) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L9) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L13) · [L17](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L17) · [L21](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L21) · [L23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L23) · [L43](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L43) · [L45](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L45) · [L63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L63) · [L70](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L70) · [L127](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L127) · [L146](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L146)

### `FRT.Continuation.PluralAgency.preservesAll_iff_no_cycle`

Questions L04 · Lean log verified · [L53–59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L53-L59)

```lean
theorem preservesAll_iff_no_cycle (priority : Act → Act → Prop) :
    PreservesAll priority ↔ ∀ a, ¬ Chain priority a a := by
  constructor
  · rintro ⟨ranking, irreflexive, transitive, includes⟩ a cycle
    exact irreflexive a (cycle.lift transitive includes)
  · intro noCycle
    exact ⟨Chain priority, noCycle, fun _ _ _ ab bc => ab.append bc, fun _ _ e => .edge e⟩
```

### `FRT.Continuation.PluralAgency.retained_exists`

Questions L04, O08 · Lean log verified · [L102–107](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L102-L107)

```lean
theorem retained_exists (priority : Act → Act → Prop) (menu : List Act) (nonempty : menu ≠ []) :
    ∃ a, Retained priority (fun b => b ∈ menu) a := by
  let edge := onMenu (fun b => b ∈ menu) priority
  obtain ⟨a, inside, maximal⟩ := undominated_exists (oneWay edge)
    (fun _ h => h.2 h.1) (fun _ _ _ => oneWay_transitive) menu nonempty
  exact ⟨a, inside, fun b h => maximal b h.1.endpoints.1 h⟩
```

### `FRT.Continuation.PluralAgency.retained_iff_no_incoming`

Questions L04 · Lean log verified · [L111–123](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L111-L123)

```lean
theorem retained_iff_no_incoming {priority : Act → Act → Prop} {eligible : Act → Prop}
    (noCycle : ∀ a, ¬ Chain (onMenu eligible priority) a a) (a : Act) :
    Retained priority eligible a ↔ eligible a ∧ ∀ b, ¬ onMenu eligible priority b a := by
  constructor
  · rintro ⟨inside, maximal⟩
    refine ⟨inside, fun b incoming => maximal b ⟨.edge incoming, ?_⟩⟩
    intro back
    exact noCycle a (back.append (.edge incoming))
  · rintro ⟨inside, noIncoming⟩
    refine ⟨inside, fun _ dominated => ?_⟩
    cases dominated.1 with
    | edge e => exact noIncoming _ e
    | tail _ e => exact noIncoming _ e
```

### `FRT.Continuation.PluralAgency.robust_knowledge_iff`

Questions L05, O07, O09 · Lean log verified · [L134–144](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134-L144)

```lean
theorem robust_knowledge_iff (M : FRT.Information A H O) (live : View → Prop)
    (claim : H → View → Prop) (i : A) (t : FRT.Time) (h : H) (view : View) :
    ((∃ v, live v) ∧
      (withInterpretations M live).Knows i t (fun pair => claim pair.1 pair.2) (h, view)) ↔
      (∃ v, live v) ∧ ∀ v, live v → M.Knows i t (fun k => claim k v) h := by
  constructor
  · rintro ⟨hasView, knows⟩
    exact ⟨hasView, fun v hv k hk same => knows (k, v) ⟨hk, hv⟩ same⟩
  · rintro ⟨hasView, all⟩
    exact ⟨hasView, fun pair admissible same =>
      all pair.2 admissible.2 pair.1 admissible.1 same⟩
```

## Research/Policy.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean) · blob `2189067d36439e35aa0da093b77c34340cad8419`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L5) · [L10](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L10) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L16) · [L24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L24) · [L116](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L116) · [L125](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L125) · [L182](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L182) · [L184](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L184) · [L188](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L188) · [L196](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L196) · [L199](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L199) · [L201](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L201) · [L229](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L229)

### `FRT.Continuation.RelationalKernel.uniform_iff_cellwise`

Questions D03 · Lean log verified · [L33–62](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L33-L62)

```lean
theorem uniform_iff_cellwise (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) :
    K.UniformOneStep observer admissible goal ↔ K.CellwiseOneStep observer admissible goal := by
  constructor
  · rintro ⟨nonempty, policy, valid⟩
    refine ⟨nonempty, ?_⟩
    intro o
    rintro ⟨s, hs, ho⟩
    obtain ⟨a, hp, _⟩ := valid s hs
    rw [ho] at hp
    refine ⟨a, ?_⟩
    intro t ht same
    obtain ⟨b, hb, good⟩ := valid t ht
    rw [same] at hb
    have eq : a = b := Option.some.inj (hp.symm.trans hb)
    simpa [eq] using good
  · rintro ⟨nonempty, cells⟩
    classical
    let policy : Observation → Option Action := fun o =>
      if h : ∃ s, admissible s ∧ K.observe observer s.world = o then
        some (Classical.choose (cells o h))
      else none
    refine ⟨nonempty, policy, ?_⟩
    intro s hs
    have existsCell : ∃ t, admissible t ∧
        K.observe observer t.world = K.observe observer s.world := ⟨s, hs, rfl⟩
    refine ⟨Classical.choose (cells _ existsCell), ?_, ?_⟩
    · simp [policy, existsCell]
    · exact (Classical.choose_spec (cells _ existsCell)) s hs rfl
```

### `FRT.Continuation.RelationalKernel.uniform_implies_worldwise`

Questions D01 · Lean log verified · [L64–71](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L64-L71)

```lean
theorem uniform_implies_worldwise (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (uniform : K.UniformOneStep observer admissible goal)
    (s : Session World Agent Scope) (possible : admissible s) :
    ∃ a, K.OneStep goal s a := by
  obtain ⟨_, _, valid⟩ := uniform
  obtain ⟨a, _, good⟩ := valid s possible
  exact ⟨a, good⟩
```

### `FRT.Continuation.RelationalKernel.cell_conflict_blocks_uniform`

Questions D01 · Lean log verified · [L73–83](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L73-L83)

```lean
theorem cell_conflict_blocks_uniform (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (s t : Session World Agent Scope)
    (hs : admissible s) (ht : admissible t)
    (same : K.observe observer s.world = K.observe observer t.world)
    (conflict : ∀ a, ¬ (K.OneStep goal s a ∧ K.OneStep goal t a)) :
    ¬ K.UniformOneStep observer admissible goal := by
  intro uniform
  have cells := (K.uniform_iff_cellwise observer admissible goal).mp uniform
  obtain ⟨a, common⟩ := cells.2 _ ⟨s, hs, rfl⟩
  exact conflict a ⟨common s hs rfl, common t ht same.symm⟩
```

### `FRT.Continuation.RelationalKernel.uniform_survives_observation_refinement`

Questions D03 · Lean log verified · [L87–100](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L87-L100)

```lean
theorem uniform_survives_observation_refinement
    (K : RelationalKernel World Agent Scope Action Observation)
    (coarse fine : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (forget : Observation → Observation)
    (refinement : ∀ s : Session World Agent Scope, admissible s →
      K.observe coarse s.world = forget (K.observe fine s.world))
    (uniform : K.UniformOneStep coarse admissible goal) :
    K.UniformOneStep fine admissible goal := by
  obtain ⟨nonempty, policy, valid⟩ := uniform
  refine ⟨nonempty, fun o => policy (forget o), ?_⟩
  intro s hs
  obtain ⟨a, hp, good⟩ := valid s hs
  rw [refinement s hs] at hp
  exact ⟨a, hp, good⟩
```

### `FRT.Continuation.PolicyExample.coarse_has_no_uniform`

Questions D03 · Lean log verified · [L209–215](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L209-L215)

```lean
theorem coarse_has_no_uniform : ¬ kernel.UniformOneStep false possible goal := by
  apply kernel.cell_conflict_blocks_uniform false possible goal (session false) (session true)
    ⟨false, rfl⟩ ⟨true, rfl⟩ rfl
  intro a both
  cases a with
  | false => exact Bool.noConfusion both.2.1
  | true => exact Bool.noConfusion both.1.1
```

### `FRT.Continuation.PolicyExample.fine_has_uniform`

Questions D03 · Lean log verified · [L217–223](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Policy.lean#L217-L223)

```lean
theorem fine_has_uniform : kernel.UniformOneStep true possible goal := by
  refine ⟨⟨session false, false, rfl⟩, some, ?_⟩
  intro s hs
  obtain ⟨x, rfl⟩ := hs
  refine ⟨x, ?_, ?_⟩
  · cases x <;> rfl
  · cases x <;> exact ⟨rfl, rfl⟩
```
