# Full declaration extracts — 11

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Stochastic/Controlled.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean) · blob `33bcb19a0e87c3f9a7770c83c1e87ee8fe911d80`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L6) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L9) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L13) · [L68](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L68) · [L70](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L70) · [L73](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L73) · [L83](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L83) · [L104](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L104) · [L109](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L109) · [L115](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L115) · [L121](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L121) · [L125](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L125) · [L126](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L126) · [L129](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L129) · [L134](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L134) · [L137](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L137) · [L144](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L144) · [L148](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L148) · [L196](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L196) · [L199](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L199) · [L245](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L245) · [L287](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L287)

### `FRT.adaptive_equivalence`

Questions K13, V01 · Lean log verified · [L178–183](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L178-L183)

```lean
theorem adaptive_equivalence {Y : Type} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d)
    (fixed : ∀ path, M.forced path = N.forced path)
    (choose : Transcript A O → A → Nat) (path : Transcript A O) :
    M.joint choose path = N.joint choose path := by
  rw [M.joint_factor, N.joint_factor, fixed]
```

### `FRT.fixed_equivalence_of_cover`

Questions K13 · Lean log verified · [L185–194](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L185-L194)

```lean
theorem fixed_equivalence_of_cover {Y : Type} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d) {allowed : (Transcript A O → A → Nat) → Prop}
    (cover : ∀ path, ∃ choose, allowed choose ∧ 0 < policyFactor choose [] path)
    (equal : ∀ choose, allowed choose → ∀ path, M.joint choose path = N.joint choose path) :
    ∀ path, M.forced path = N.forced path := by
  intro path
  obtain ⟨choose, permitted, positive⟩ := cover path
  have both := equal choose permitted path
  rw [M.joint_factor, N.joint_factor] at both
  exact Nat.eq_of_mul_eq_mul_left positive both
```

### `FRT.schedule_factor`

Questions K13 · Lean log verified · [L249–261](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L249-L261)

```lean
theorem schedule_factor {A O : Type} [DecidableEq A] (fallback : A)
    (past path : Transcript A O) :
    policyFactor (scheduleWeights ((past ++ path).map Prod.fst) fallback) past path = 1 := by
  induction path generalizing past with
  | nil => rfl
  | cons round tail ih =>
    rcases round with ⟨a, o⟩
    have align : past ++ (a, o) :: tail = (past ++ [(a, o)]) ++ tail := by simp
    simp only [policyFactor]
    rw [show scheduleWeights ((past ++ (a, o) :: tail).map Prod.fst) fallback past a = 1 by
      simp [scheduleWeights]]
    rw [Nat.one_mul, align]
    exact ih (past ++ [(a, o)])
```

### `FRT.adaptive_event_equivalence`

Questions K13 · Lean log verified · [L279–285](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L279-L285)

```lean
theorem adaptive_event_equivalence {X Y A O : Type} (actions : FiniteIndex A)
    {records : FiniteIndex O} {i d : Nat} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d) (fixed : ∀ path, M.forced path = N.forced path)
    (choose : Transcript A O → A → Nat) (n : Nat) (event : Transcript A O → Bool) :
    sumPaths actions records n (fun path => if event path then M.joint choose path else 0) =
      sumPaths actions records n (fun path => if event path then N.joint choose path else 0) := by
  simp only [adaptive_equivalence M N fixed]
```

## Stochastic/TraceMixture.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean) · blob `c73a35d8bc28b508d82a1cba2151923aae6d1950`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L6) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L15) · [L107](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L107)

### `FRT.BinaryChannel.reportMixture_injective`

Questions P17 · Lean log verified · [L60–90](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L60-L90)

```lean
theorem reportMixture_injective (channel : BinaryChannel)
    (informative : channel.matchWeight ≠ channel.flipWeight) (n : Nat)
    (weights other : List Bool → Int)
    (same : ∀ reports, reports.length = n →
      channel.reportMixture n weights reports = channel.reportMixture n other reports) :
    ∀ latent, latent.length = n → weights latent = other latent := by
  induction n generalizing weights other with
  | zero =>
    intro latent length
    cases latent with
    | nil => exact same [] rfl
    | cons x xs => simp at length
  | succ n ih =>
    have pair (tail : List Bool) (short : tail.length = n) :
        channel.reportMixture n (fun xs => weights (false :: xs)) tail =
            channel.reportMixture n (fun xs => other (false :: xs)) tail ∧
        channel.reportMixture n (fun xs => weights (true :: xs)) tail =
            channel.reportMixture n (fun xs => other (true :: xs)) tail := by
      have h₀ := same (false :: tail) (by simp [short])
      have h₁ := same (true :: tail) (by simp [short])
      have positive := channel.total_pos
      exact unmix (channel.matchWeight : Int) (channel.flipWeight : Int)
        _ _ _ _ (by omega) (by omega) h₀ h₁
    intro latent length
    cases latent with
    | nil => simp at length
    | cons state tail =>
      have short : tail.length = n := by simpa using length
      cases state
      · exact ih _ _ (fun xs len => (pair xs len).1) tail short
      · exact ih _ _ (fun xs len => (pair xs len).2) tail short
```

### `FRT.BinaryChannel.fair_one_bit_ambiguity`

Questions P17 · Lean log verified · [L92–105](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L92-L105)

```lean
theorem fair_one_bit_ambiguity (channel : BinaryChannel)
    (fair : channel.matchWeight = channel.flipWeight) :
    ∃ w v : List Bool → Int,
      w [false] ≠ v [false] ∧ ∀ r, r.length = 1 →
        channel.reportMixture 1 w r = channel.reportMixture 1 v r := by
  refine ⟨fun path => if path = [false] then 1 else 0,
    fun path => if path = [true] then 1 else 0, by decide, ?_⟩
  intro r hr
  cases r with
  | nil => simp at hr
  | cons bit tail =>
    cases tail with
    | nil => cases bit <;> simp [reportMixture, reportWeight, fair]
    | cons b bs => simp at hr
```

## Theorems/Identifiability.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean) · blob `7e85629fe78270e037974bc1cd55e0d8610a0487`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L5) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L8) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L11) · [L44](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L44)

### `FRT.identifiable_iff_fiberConstant`

Questions K03 · Lean log verified · [L14–23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L14-L23)

```lean
theorem identifiable_iff_fiberConstant {H : Type u} {O : Type v} {Y : Type w} (observe : H → O) (target : H → Y) :
    (∃ decode : Image observe → Y, ∀ h, decode (toImage observe h) = target h) ↔
      FiberConstant observe target := by
  constructor
  · rintro ⟨decode, correct⟩ h k same
    have images : toImage observe h = toImage observe k := Subtype.ext same
    exact (correct h).symm.trans ((congrArg decode images).trans (correct k))
  · intro constant
    refine ⟨fun o => target (Classical.choose o.property), fun h => ?_⟩
    exact constant _ h (Classical.choose_spec (toImage observe h).property)
```

### `FRT.totalDecoder_of_fiberConstant`

Questions K03 · Lean log verified · [L25–34](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L25-L34)

```lean
theorem totalDecoder_of_fiberConstant {H : Type u} {O : Type v} {Y : Type w} (observe : H → O) (target : H → Y)
    (fallback : Y) (constant : FiberConstant observe target) :
    ∃ decode : O → Y, ∀ h, decode (observe h) = target h := by
  classical
  obtain ⟨decode, correct⟩ := (identifiable_iff_fiberConstant observe target).mpr constant
  refine ⟨fun o => if reached : ∃ h, observe h = o then decode ⟨o, reached⟩ else fallback, ?_⟩
  intro h
  have reached : ∃ k, observe k = observe h := ⟨h, rfl⟩
  simp only [dite_eq_left reached]
  exact correct h
```

### `FRT.no_image_decoder`

Questions K03 · Lean log verified · [L36–42](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L36-L42)

```lean
theorem no_image_decoder {H : Type u} {O : Type v} {Y : Type w} {observe : H → O} {target : H → Y}
    {h k : H} (same : observe h = observe k) (different : target h ≠ target k) :
    ¬ ∃ decode : Image observe → Y, ∀ z, decode (toImage observe z) = target z :=
  fun ⟨decode, correct⟩ =>
    different ((correct h).symm.trans
      ((congrArg decode (Subtype.ext same : toImage observe h = toImage observe k)).trans
        (correct k)))
```

## Core/Transition.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean) · blob `1754fb6c0ed75ddd093dea533a874c38884bff8b`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L5) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L8) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L13) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L18) · [L21](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L21) · [L26](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L26) · [L32](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L32) · [L40](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L40) · [L49](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L49)

### `FRT.strict_invariant`

Questions X01 · Lean log verified · [L43–47](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L43-L47)

```lean
theorem strict_invariant {X : Type u} {p q : X → X → Prop}
    (stable : ∀ x y, p x y ↔ q x y) (x y : X) :
    Strict p x y ↔ Strict q x y := by
  unfold Strict
  rw [stable x y, stable y x]
```
