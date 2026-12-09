# Full declaration extracts — 02

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Examples/Evidence.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean) · blob `1dacb5ac2532d4e3784d166aa63046f2e6e88948`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L4) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L12) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L13) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L15) · [L66](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L66)

### `FRT.Examples.selective_disclosure`

Questions K06 · Lean log verified · [L20–27](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L20-L27)

```lean
theorem selective_disclosure :
    (hidden.appendSignal privateSignal).Knows false 0 fact true ∧
    ¬ (hidden.appendSignal privateSignal).Knows true 0 fact true := by
  refine ⟨?_, fun known => Bool.noConfusion (known false trivial rfl)⟩
  apply Information.knowledge_from_truthful_delivery (M := hidden)
    (signal := privateSignal) (s := true) (i := false) (t := 0) (h := true) (p := fact) rfl
  intro k _ heard
  exact (Option.some.inj heard)
```

### `FRT.Examples.assertion_without_truth`

Questions K06 · Lean log verified · [L31–34](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L31-L34)

```lean
theorem assertion_without_truth :
    assertion false 0 false = some true ∧ ¬ fact false ∧
    ¬ (hidden.appendSignal assertion).Knows false 0 fact false :=
  ⟨rfl, Bool.noConfusion, fun known => Bool.noConfusion (known false trivial rfl)⟩
```

### `FRT.Examples.forgetting_loses_knowledge`

Questions K05 · Lean log verified · [L39–42](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L39-L42)

```lean
theorem forgetting_loses_knowledge :
    forgetting.Knows () 0 fact true ∧ ¬ forgetting.Knows () 1 fact true := by
  refine ⟨?_, fun known => Bool.noConfusion (known false trivial rfl)⟩
  exact fun _ _ same => same.symm
```

### `FRT.Examples.changing_fact_loses_knowledge`

Questions K05 · Lean log verified · [L46–51](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L46-L51)

```lean
theorem changing_fact_loses_knowledge :
    hidden.Refines false 0 1 ∧
    hidden.Knows false 0 (timeFact 0) true ∧
    ¬ hidden.Knows false 1 (timeFact 1) true :=
  ⟨fun _ _ _ _ _ => rfl, fun _ _ _ => Or.inl rfl,
    fun known => (known true trivial rfl).elim Nat.noConfusion Bool.noConfusion⟩
```

### `FRT.Examples.expanding_admissibility_loses_knowledge`

Questions K05 · Lean log verified · [L56–59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L56-L59)

```lean
theorem expanding_admissibility_loses_knowledge :
    narrower.admissible true ∧ hidden.admissible true ∧
    narrower.Knows false 0 fact true ∧ ¬ hidden.Knows false 0 fact true :=
  ⟨rfl, trivial, fun _ holds _ => holds, fun known => Bool.noConfusion (known false trivial rfl)⟩
```

## Examples/Modal.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean) · blob `34dbadece8cb1f41b33fb8af205174fe006ce7f0`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean#L4) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean#L15) · [L28](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean#L28)

### `FRT.Examples.mutual_knowledge_can_fail_at_second_level`

Questions K02 · Lean log verified · [L19–26](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Modal.lean#L19-L26)

```lean
theorem mutual_knowledge_can_fail_at_second_level :
    (everyone fact).Holds commonModel valuation 0 0 ∧
      ¬ (everyone (everyone fact)).Holds commonModel valuation 0 0 := by
  refine ⟨((everyone fact).evaluate_iff commonModel worlds both valuation 0 0).mp (by decide), ?_⟩
  intro knownTwice
  have accepted := ((everyone (everyone fact)).evaluate_iff commonModel worlds both valuation 0 0).mpr
    knownTwice
  exact Bool.noConfusion ((by decide : modalChecks.2 = false).symm.trans accepted)
```

## Examples/NoisyDiscovery.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean) · blob `5b76d93b596710a0b386f73839fb170c0b13b512`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L4) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L7) · [L17](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L17) · [L49](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L49) · [L63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L63) · [L98](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L98) · [L122](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L122) · [L123](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L123)

### `FRT.Examples.noisy_schedule_agreement_iff`

Questions P16 · Lean log verified · [L53–60](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L53-L60)

```lean
theorem noisy_schedule_agreement_iff (channel : BinaryChannel) (seed : Bool)
    (actions : List Bool) :
    NoisyScheduleAgreement channel seed actions ↔
      (∀ a ∈ actions, a = seed) ∨ channel.matchWeight = channel.flipWeight := by
  unfold NoisyScheduleAgreement Experiment.postStates
  rw [discovery_run, transformation_run, channel.traceWeight_eq_iff (List.length_map _),
    map_constant_eq_iff]
  rfl
```

### `FRT.Examples.reporting_shift_matches_transformation`

Questions P16 · Lean log verified · [L105–120](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/NoisyDiscovery.lean#L105-L120)

```lean
theorem reporting_shift_matches_transformation (channel : BinaryChannel) (seed : Bool)
    (actions reports : List Bool) :
    reportingShiftWeight channel seed actions reports =
      channel.traceWeight (transformation.postStates seed actions) reports := by
  have same : reportingShiftWeight channel seed actions reports = channel.traceWeight actions reports := by
    induction actions generalizing reports with
    | nil => cases reports <;> rfl
    | cons action actions ih =>
      cases reports with
      | nil => rfl
      | cons report reports =>
        simp only [reportingShiftWeight, BinaryChannel.traceWeight, ih]
        cases action <;> cases seed <;> cases report <;> rfl
  unfold Experiment.postStates
  rw [transformation_run]
  exact same
```

## Finite/Formula.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean) · blob `82813274bd182aaa7989a2f87b8c3c09e58e5490`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L3) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L8) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L15) · [L17](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L17) · [L20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L20) · [L29](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L29) · [L85](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L85) · [L86](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L86)

### `FRT.Formula.evaluate_iff`

Questions K07 · Lean log verified · [L51–83](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Formula.lean#L51-L83)

```lean
theorem evaluate_iff (M : Information A H O) (worlds : Enumeration H) (agents : Enumeration A)
    (valuation : Atom → H → Bool) (t : Time) (formula : Formula A Atom) (h : H)
    [DecidablePred M.admissible] [DecidableEq O] :
    evaluate M worlds agents valuation t formula h = true ↔ Holds M valuation t formula h := by
  induction formula generalizing h with
  | atom name => rfl
  | neg body ih =>
    simp only [evaluate, Holds]
    constructor
    · intro no yes
      rw [(ih h).mpr yes] at no
      exact Bool.noConfusion no
    · intro no
      cases result : evaluate M worlds agents valuation t body h with
      | false => rfl
      | true => exact False.elim (no ((ih h).mp result))
  | conj left right ihLeft ihRight =>
    simp only [evaluate, Holds, Bool.and_eq_true, ihLeft h, ihRight h]
  | knows agent body ih =>
    exact checkKnowledge_substitution M worlds agent t h _ _ ih
  | everyone group body ih =>
    simp only [evaluate, Holds, List.all_eq_true, Bool.or_eq_true, Information.Mutual]
    constructor
    · intro successful i member
      rcases successful i (agents.complete i) with outside | known
      · rw [member] at outside
        exact Bool.noConfusion outside
      · exact (checkKnowledge_substitution M worlds i t h _ _ ih).mp known
    · intro known i _
      cases member : group i with
      | false => exact Or.inl rfl
      | true => exact Or.inr ((checkKnowledge_substitution M worlds i t h _ _ ih).mpr
          (known i member))
```

## Finite/Knowledge.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean) · blob `a84eea93524049d68007ad60e6d86c4c03b2cbd2`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L6) · [L10](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L10) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L12) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L15) · [L33](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L33) · [L34](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L34)

### `FRT.Information.checkKnowledge_iff`

Questions K07 · Lean log verified · [L21–31](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Finite/Knowledge.lean#L21-L31)

```lean
theorem checkKnowledge_iff (M : Information A H O) (worlds : Enumeration H)
    (i : A) (t : Time) (p : H → Prop) (h : H)
    [DecidablePred M.admissible] [DecidableEq O] [DecidablePred p] :
    M.checkKnowledge worlds i t p h = true ↔ M.Knows i t p h := by
  unfold checkKnowledge Knows SameRecord
  rw [List.all_eq_true]
  constructor
  · intro checked k
    exact of_decide_eq_true (checked k (worlds.complete k))
  · intro known k _
    exact decide_eq_true (known k)
```

## Measurement/Calibration.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean) · blob `2a7cc79c38cc631ebac3d9e75bd8ca9bb086b106`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L5) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L7) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L11) · [L98](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L98) · [L99](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L99)

### `FRT.BinaryMeasurement.exact_report_distance`

Questions P20 · Lean log verified · [L51–58](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L51-L58)

```lean
theorem exact_report_distance (x : BinaryMeasurement m) {n p q : Nat}
    (hp : p ≤ n) (hq : q ≤ n) :
    natDistance (x.report n p) (x.report n q) = x.gain * natDistance p q := by
  by_cases order : p ≤ q
  · simpa [natDistance, Nat.sub_eq_zero_of_le order] using x.exact_ordered order hq
  · have reverse : q ≤ p := by omega
    rw [distance_symm (x.report n p) (x.report n q), distance_symm p q]
    simpa [natDistance, Nat.sub_eq_zero_of_le reverse] using x.exact_ordered reverse hp
```

### `FRT.BinaryMeasurement.calibrated_ambiguity`

Questions P20 · Lean log verified · [L63–70](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L63-L70)

```lean
theorem calibrated_ambiguity (x : BinaryMeasurement m) {n p q r e₀ e₁ : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (fits₀ : Within (x.report n p) r e₀)
    (fits₁ : Within (x.report n q) r e₁) :
    x.gain * natDistance p q ≤ e₀+e₁ := by
  have b := within_iff_distance.mp (fits₀.trans fits₁.symm)
  rw [x.exact_report_distance hp hq] at b
  exact b
```

### `FRT.BinaryMeasurement.ambiguity_with_drift`

Questions P20 · Lean log verified · [L75–84](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Calibration.lean#L75-L84)

```lean
theorem ambiguity_with_drift (x y : BinaryMeasurement m) {n p q delta tolerance : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (hs : Within x.sensitivity y.sensitivity delta)
    (hf : Within x.falsePositive y.falsePositive delta)
    (close : Within (x.report n p) (y.report n q) tolerance) :
    x.gain * natDistance p q ≤ tolerance + n*delta := by
  have drift := reporting_shift_bound x y hq hs hf
  have b := within_iff_distance.mp (close.trans drift.symm)
  rw [x.exact_report_distance hp hq] at b
  exact b
```

## Measurement/Missing.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean) · blob `f8257ce6efc970629c46e5e31e3e269a5565164d`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L7) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L12) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L14) · [L17](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L17) · [L79](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L79) · [L80](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L80)

### `FRT.IncompleteBinaryTable.prevalence_interval`

Questions P18 · Lean log verified · [L24–54](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L24-L54)

```lean
theorem prevalence_interval (n r q e p : Nat) (hr : r ≤ n) (hq : q ≤ r) :
    Identified (Consistent n r q e) latent p ↔
      q - e ≤ p ∧ p ≤ min r (q + e) + (n - r) := by
  constructor
  · rintro ⟨t, ⟨observed, missing, _⟩, target⟩
    have bounds := (BinaryTable.prevalence_interval r q e t.observed.latent hq).mp
      ⟨t.observed, observed, rfl⟩
    unfold latent at target
    omega
  · rintro ⟨lower, upper⟩
    let hi := min r (q + e)
    have loHi : q - e ≤ hi := Nat.le_min.mpr ⟨by omega, by omega⟩
    let present := min p hi
    have presentLo : q - e ≤ present := Nat.le_min.mpr ⟨lower, loHi⟩
    have presentHi : present ≤ hi := Nat.min_le_right _ _
    have presentLe : present ≤ p := Nat.min_le_left _ _
    have missingLe : p - present ≤ n - r := by
      dsimp [present]
      by_cases h : p ≤ hi
      · rw [Nat.min_eq_left h, Nat.sub_self]
        exact Nat.zero_le _
      · rw [Nat.min_eq_right (by omega : hi ≤ p)]
        change p ≤ hi + (n - r) at upper
        omega
    obtain ⟨table, fits, equal⟩ :=
      (BinaryTable.prevalence_interval r q e present hq).mpr ⟨presentLo, presentHi⟩
    refine ⟨⟨table, p - present, n - r - (p - present)⟩, ⟨fits, ?_, hr⟩, ?_⟩
    · change (p - present) + (n - r - (p - present)) = n - r
      omega
    · change table.latent + (p - present) = p
      omega
```

### `FRT.IncompleteBinaryTable.positive_contrast_iff`

Questions P18 · Lean log verified · [L59–77](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Measurement/Missing.lean#L59-L77)

```lean
theorem positive_contrast_iff (n r₀ q₀ e₀ r₁ q₁ e₁ : Nat)
    (hr₀ : r₀ ≤ n) (hq₀ : q₀ ≤ r₀) (hr₁ : r₁ ≤ n) (hq₁ : q₁ ≤ r₁) :
    (∀ t₀ t₁, Consistent n r₀ q₀ e₀ t₀ → Consistent n r₁ q₁ e₁ t₁ →
      latent t₀ < latent t₁) ↔
    min r₀ (q₀ + e₀) + (n - r₀) < q₁ - e₁ := by
  constructor
  · intro every
    have low₀ : q₀ - e₀ ≤ min r₀ (q₀ + e₀) := Nat.le_min.mpr ⟨by omega, by omega⟩
    have low₁ : q₁ - e₁ ≤ min r₁ (q₁ + e₁) := Nat.le_min.mpr ⟨by omega, by omega⟩
    obtain ⟨t₀, h₀, eq₀⟩ := (prevalence_interval n r₀ q₀ e₀ _ hr₀ hq₀).mpr
      ⟨by omega, Nat.le_refl _⟩
    obtain ⟨t₁, h₁, eq₁⟩ := (prevalence_interval n r₁ q₁ e₁ _ hr₁ hq₁).mpr
      ⟨Nat.le_refl _, by omega⟩
    have lt := every t₀ t₁ h₀ h₁
    omega
  · intro separated t₀ t₁ h₀ h₁
    have b₀ := (prevalence_interval n r₀ q₀ e₀ _ hr₀ hq₀).mp ⟨t₀, h₀, rfl⟩
    have b₁ := (prevalence_interval n r₁ q₁ e₁ _ hr₁ hq₁).mp ⟨t₁, h₁, rfl⟩
    omega
```
