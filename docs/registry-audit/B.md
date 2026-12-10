# Source audit B

Source-level check only. Signatures expose explicit premises; enclosing section variables and definitions may add implicit premises. Each reference is matched by source-local identifier; qualified names are not independently resolved by Lean.

## Examples/Modal

Blob `34dbadece8cb1f41b33fb8af205174fe006ce7f0`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean).

- K02 — [`mutual_knowledge_can_fail_at_second_level`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean#L19)

```lean
theorem mutual_knowledge_can_fail_at_second_level :
    (everyone fact).Holds commonModel valuation 0 0 ∧
      ¬ (everyone (everyone fact)).Holds commonModel valuation 0 0
```

## Examples/NoisyDiscovery

Blob `5b76d93b596710a0b386f73839fb170c0b13b512`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean).

- P16 — [`noisy_schedule_agreement_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L53)

```lean
theorem noisy_schedule_agreement_iff (channel : BinaryChannel) (seed : Bool)
    (actions : List Bool) :
    NoisyScheduleAgreement channel seed actions ↔
      (∀ a ∈ actions, a = seed) ∨ channel.matchWeight = channel.flipWeight
```

- P16 — [`reporting_shift_matches_transformation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L105)

```lean
theorem reporting_shift_matches_transformation (channel : BinaryChannel) (seed : Bool)
    (actions reports : List Bool) :
    reportingShiftWeight channel seed actions reports =
      channel.traceWeight (transformation.postStates seed actions) reports
```

## Finite/Formula

Blob `82813274bd182aaa7989a2f87b8c3c09e58e5490`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean).

- K07 — [`evaluate_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L51)

```lean
theorem evaluate_iff (M : Information A H O) (worlds : Enumeration H) (agents : Enumeration A)
    (valuation : Atom → H → Bool) (t : Time) (formula : Formula A Atom) (h : H)
    [DecidablePred M.admissible] [DecidableEq O] :
    evaluate M worlds agents valuation t formula h = true ↔ Holds M valuation t formula h
```

## Finite/Knowledge

Blob `a84eea93524049d68007ad60e6d86c4c03b2cbd2`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean).

- K07 — [`checkKnowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L21)

```lean
theorem checkKnowledge_iff (M : Information A H O) (worlds : Enumeration H)
    (i : A) (t : Time) (p : H → Prop) (h : H)
    [DecidablePred M.admissible] [DecidableEq O] [DecidablePred p] :
    M.checkKnowledge worlds i t p h = true ↔ M.Knows i t p h
```

## Measurement/Calibration

Blob `2a7cc79c38cc631ebac3d9e75bd8ca9bb086b106`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean).

- P20 — [`exact_report_distance`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L51)

```lean
theorem exact_report_distance (x : BinaryMeasurement m) {n p q : Nat}
    (hp : p ≤ n) (hq : q ≤ n) :
    natDistance (x.report n p) (x.report n q) = x.gain * natDistance p q
```

- P20 — [`calibrated_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L63)

```lean
theorem calibrated_ambiguity (x : BinaryMeasurement m) {n p q r e₀ e₁ : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (fits₀ : Within (x.report n p) r e₀)
    (fits₁ : Within (x.report n q) r e₁) :
    x.gain * natDistance p q ≤ e₀+e₁
```

- P20 — [`ambiguity_with_drift`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L75)

```lean
theorem ambiguity_with_drift (x y : BinaryMeasurement m) {n p q delta tolerance : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (hs : Within x.sensitivity y.sensitivity delta)
    (hf : Within x.falsePositive y.falsePositive delta)
    (close : Within (x.report n p) (y.report n q) tolerance) :
    x.gain * natDistance p q ≤ tolerance + n*delta
```

## Measurement/Missing

Blob `f8257ce6efc970629c46e5e31e3e269a5565164d`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean).

- P18 — [`prevalence_interval`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L24)

```lean
theorem prevalence_interval (n r q e p : Nat) (hr : r ≤ n) (hq : q ≤ r) :
    Identified (Consistent n r q e) latent p ↔
      q - e ≤ p ∧ p ≤ min r (q + e) + (n - r)
```

- P18 — [`positive_contrast_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L59)

```lean
theorem positive_contrast_iff (n r₀ q₀ e₀ r₁ q₁ e₁ : Nat)
    (hr₀ : r₀ ≤ n) (hq₀ : q₀ ≤ r₀) (hr₁ : r₁ ≤ n) (hq₁ : q₁ ≤ r₁) :
    (∀ t₀ t₁, Consistent n r₀ q₀ e₀ t₀ → Consistent n r₁ q₁ e₁ t₁ →
      latent t₀ < latent t₁) ↔
    min r₀ (q₀ + e₀) + (n - r₀) < q₁ - e₁
```

## Measurement/Paired

Blob `0c784e0008919fec77908a83016daaca152501da`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean).

- P19 — [`changes_iff_overlap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L15)

```lean
theorem changes_iff_overlap (n p q d : Nat) :
    Identified (Consistent n p q) BinaryTable.mismatches d ↔
      ∃ k, p + q - n ≤ k ∧ k ≤ min p q ∧ d + 2 * k = p + q
```

- P19 — [`change_bounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L32)

```lean
theorem change_bounds {n p q d : Nat}
    (fits : Identified (Consistent n p q) BinaryTable.mismatches d) :
    natDistance p q ≤ d ∧ d ≤ min (p+q) (2*n-p-q)
```

- P19 — [`lower_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L43)

```lean
theorem lower_attainable (n p q : Nat) (hp : p ≤ n) (hq : q ≤ n) :
    Identified (Consistent n p q) BinaryTable.mismatches (natDistance p q)
```

- P19 — [`upper_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L54)

```lean
theorem upper_attainable (n p q : Nat) (hp : p ≤ n) (hq : q ≤ n) :
    Identified (Consistent n p q) BinaryTable.mismatches (min (p+q) (2*n-p-q))
```

- P19 — [`minimum_change_attainable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Paired.lean#L81)

```lean
theorem minimum_change_attainable (n l₀ u₀ l₁ u₁ : Nat)
    (h₀ : l₀ ≤ u₀) (h₁ : l₁ ≤ u₁) (hn₀ : u₀ ≤ n) (hn₁ : u₁ ≤ n) :
    Identified (MarginalIntervals n l₀ u₀ l₁ u₁) BinaryTable.mismatches
      (max (l₀-u₁) (l₁-u₀))
```

## Measurement/Partial

Blob `73207f10a8ecb22ce98fa3456a3e8173087dc7ef`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean).

- P18 — [`identified_nested`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L16)

```lean
theorem identified_nested {M Y : Type} {strong weak : M → Prop} {target : M → Y}
    (implies : ∀ m, strong m → weak m) {y : Y} (fits : Identified strong target y) :
    Identified weak target y
```

- P18 — [`identified_prevalence_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L72)

```lean
theorem identified_prevalence_iff (n q budget p : Nat) :
    Identified (Consistent n q budget) latent p ↔
      q ≤ n ∧ p ≤ n ∧ Within p q budget
```

- P18 — [`prevalence_interval`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L92)

```lean
theorem prevalence_interval (n q budget p : Nat) (hq : q ≤ n) :
    Identified (Consistent n q budget) latent p ↔
      q - budget ≤ p ∧ p ≤ min n (q + budget)
```

- P18 — [`latent_change_needed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Partial.lean#L179)

```lean
theorem latent_change_needed (x y : BinaryMeasurement m) {n p q delta k : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (hs : Within x.sensitivity y.sensitivity delta)
    (hf : Within x.falsePositive y.falsePositive delta)
    (large : n * delta + m * k < natDistance (x.report n p) (y.report n q)) :
    k < natDistance p q
```
