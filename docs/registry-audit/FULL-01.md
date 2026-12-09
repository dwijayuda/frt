# Full declaration extracts — 01

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Dynamics/NoisyTrace.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean) · blob `9829f5924177c0294bb3de81e2e7dce75e9a41a0`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L6) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L11) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L13) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L16) · [L20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L20) · [L27](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L27) · [L125](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L125) · [L144](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L144) · [L145](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L145)

### `FRT.BinaryChannel.traceWeight_eq_of_fair`

Questions P16 · Lean log verified · [L61–78](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L61-L78)

```lean
theorem traceWeight_eq_of_fair (channel : BinaryChannel)
    (fair : channel.matchWeight = channel.flipWeight) {states other : List Bool}
    (sameLength : states.length = other.length) (reports : List Bool) :
    channel.traceWeight states reports = channel.traceWeight other reports := by
  induction states generalizing other reports with
  | nil =>
    cases other with
    | nil => rfl
    | cons t other => simp at sameLength
  | cons s states ih =>
    cases other with
    | nil => simp at sameLength
    | cons t other =>
      cases reports with
      | nil => rfl
      | cons r reports =>
        simp only [List.length_cons, Nat.succ.injEq] at sameLength
        simp [traceWeight, reportWeight, fair, ih sameLength reports]
```

### `FRT.BinaryChannel.complemented_trace_swap_eq`

Questions P16 · Lean log verified · [L133–142](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L133-L142)

```lean
theorem complemented_trace_swap_eq (channel : BinaryChannel) (states reports : List Bool) :
    channel.swapWeights.traceWeight (states.map not) reports = channel.traceWeight states reports := by
  induction states generalizing reports with
  | nil => cases reports <;> rfl
  | cons state states ih =>
    cases reports with
    | nil => rfl
    | cons report reports =>
      simp only [List.map_cons, traceWeight, ih]
      cases state <;> cases report <;> rfl
```

## Dynamics/Path.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean) · blob `58b1acb416d0b86f9f2e97f696aba397864abeac`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean#L6) · [L23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean#L23)

### `FRT.order_independent`

Questions P06 · Lean log verified · [L10–21](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean#L10-L21)

```lean
theorem order_independent {X : Type u} {A : Type v} {step : A → X → X}
    (commute : ∀ a b x, step a (step b x) = step b (step a x))
    {left right : List A} (sameActions : left.Perm right) (start : X) :
    runActions step start left = runActions step start right := by
  induction sameActions generalizing start with
  | nil => rfl
  | cons a _ ih => exact ih (step a start)
  | swap a b tail =>
    change runActions step (step a (step b start)) tail =
      runActions step (step b (step a start)) tail
    rw [commute a b start]
  | trans _ _ ih₁ ih₂ => exact (ih₁ start).trans (ih₂ start)
```

## Epistemic/Change.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean) · blob `8686ed1c073a673a686c9681051c990f7d8e3f36`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L5) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L7) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L18) · [L35](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L35) · [L39](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L39)

### `FRT.Information.knowledge_persists`

Questions K05 · Lean log verified · [L11–15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L11-L15)

```lean
theorem knowledge_persists {M : Information A H O} {i : A} {earlier later : Time}
    {h : H} {p : H → Prop} (valid : M.admissible h)
    (refinement : M.Refines i earlier later) (known : M.Knows i earlier p h) :
    M.Knows i later p h :=
  fun k hk same => known k hk (refinement h k valid hk same)
```

### `FRT.Information.appendSignal_preserves_knowledge`

Questions K06 · Lean log verified · [L22–25](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L22-L25)

```lean
theorem appendSignal_preserves_knowledge {M : Information A H O} {S : Type z}
    {signal : A → Time → H → S} {i : A} {t : Time} {h : H} {p : H → Prop}
    (known : M.Knows i t p h) : (M.appendSignal signal).Knows i t p h :=
  fun k hk same => known k hk (congrArg Prod.fst same)
```

### `FRT.Information.knowledge_from_truthful_delivery`

Questions K06 · Lean log verified · [L27–32](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L27-L32)

```lean
theorem knowledge_from_truthful_delivery {M : Information A H O} {S : Type z}
    {signal : A → Time → H → Option S} {i : A} {t : Time} {h : H} {s : S} {p : H → Prop}
    (heard : signal i t h = some s)
    (truthful : ∀ k, M.admissible k → signal i t k = some s → p k) :
    (M.appendSignal signal).Knows i t p h :=
  fun k hk same => truthful k hk ((congrArg Prod.snd same).symm.trans heard)
```

## Epistemic/Knowledge.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean) · blob `dec2fc3d1d24f503431f7aefc74cc5c9b7af88fd`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L5) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L8) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L12) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L14) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L16) · [L22](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L22) · [L25](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L25) · [L46](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L46) · [L50](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L50) · [L55](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L55) · [L62](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L62) · [L63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L63)

### `FRT.Information.sameRecord_equivalence`

Questions K04 · Lean log verified · [L19–20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L19-L20)

```lean
theorem sameRecord_equivalence (i : A) (t : Time) : Equivalence (M.SameRecord i t) :=
  ⟨fun _ => rfl, Eq.symm, Eq.trans⟩
```

### `FRT.Information.knows_factive`

Questions K04 · Lean log verified · [L27–28](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L27-L28)

```lean
theorem knows_factive (ha : M.admissible h) (hk : M.Knows i t p h) : p h :=
  hk h ha rfl
```

### `FRT.Information.knows_distribution`

Questions K04 · Lean log verified · [L34–36](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L34-L36)

```lean
theorem knows_distribution (hpq : M.Knows i t (fun k => p k → q k) h)
    (hp : M.Knows i t p h) : M.Knows i t q h :=
  fun k ha he => hpq k ha he (hp k ha he)
```

### `FRT.Information.knows_positive`

Questions K04 · Lean log verified · [L38–40](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L38-L40)

```lean
theorem knows_positive (hp : M.Knows i t p h) :
    M.Knows i t (M.Knows i t p) h :=
  fun _ _ he k ha hke => hp k ha (he.trans hke)
```

### `FRT.Information.knows_negative`

Questions K04 · Lean log verified · [L42–44](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L42-L44)

```lean
theorem knows_negative (hp : ¬ M.Knows i t p h) :
    M.Knows i t (fun k => ¬ M.Knows i t p k) h :=
  fun _ _ he hk => hp (fun l ha hl => hk l ha (he.symm.trans hl))
```

### `FRT.Information.common_implies_mutual`

Questions K02 · Lean log verified · [L58–60](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L58-L60)

```lean
theorem common_implies_mutual {group : A → Prop} (ha : M.admissible h)
    (hc : M.Common group t p h) : M.Mutual group t p h :=
  fun _ hg k hk he => hc k (.step (.refl ha) hg hk he)
```

## Examples/Adaptive.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean) · blob `4975a012a54799bbdc681c6f704bfd2b968401bc`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L4) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L5) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L8) · [L29](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L29) · [L32](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L32) · [L63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L63) · [L65](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L65) · [L66](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L66) · [L86](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L86) · [L100](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L100) · [L105](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L105) · [L123](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L123)

### `FRT.Examples.transformation_shift_adaptively_equivalent`

Questions P05 · Lean log verified · [L53–61](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L53-L61)

```lean
theorem transformation_shift_adaptively_equivalent (channel : BinaryChannel)
    (choose : Transcript Bool Bool → Bool → Nat) (path : Transcript Bool Bool) :
    (adaptiveTransformation channel).joint choose path =
      (adaptiveReportingShift channel).joint choose path := by
  apply adaptive_equivalence
  intro t
  unfold Controlled.forced
  exact congrArg (FiniteIndex.bool.sum) (funext fun x =>
    congrArg (1 * ·) (transformation_shift_from channel t x x))
```

### `FRT.Examples.conditional_distinction_can_disappear_after_mixing`

Questions K13 · Lean log verified · [L95–98](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L95-L98)

```lean
theorem conditional_distinction_can_disappear_after_mixing :
    reportsSeed.forcedFrom true [(true, true)] = 1 ∧
    reportsComplement.forcedFrom true [(true, true)] = 0 ∧
    reportsSeed.forced [(true, true)] = reportsComplement.forced [(true, true)] := by decide
```

### `FRT.Examples.direct_anchor_separates`

Questions P05 · Lean log verified · [L119–121](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L119-L121)

```lean
theorem direct_anchor_separates :
    (anchored accurate (fun _ a => a)).forced [(true, (true, true))] = 2 ∧
    (anchored accurate (fun x _ => x)).forced [(true, (true, true))] = 1 := by decide
```

## Examples/Dynamics.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean) · blob `224de55fcca72852f7d22a1ad8b236a6fbec24a2`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L2) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L5) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L7) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L9) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L16) · [L26](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L26) · [L36](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L36) · [L38](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L38) · [L41](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L41) · [L76](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L76) · [L80](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L80)

### `FRT.Examples.same_actions_different_outcomes`

Questions P06 · Lean log verified · [L12–14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L12-L14)

```lean
theorem same_actions_different_outcomes :
    ([false, true] : List Bool).Perm [true, false] ∧ pathOutcomes.1 ≠ pathOutcomes.2 :=
  ⟨List.Perm.swap _ _ [], by decide⟩
```

### `FRT.Examples.interaction_reverses_preference`

Questions P01 · Lean log verified · [L18–23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L18-L23)

```lean
theorem interaction_reverses_preference :
    Strict (weakByState false) false true ∧
    Strict (weakByState (interact true false)) true false := by
  change ((false = true ∨ false = false) ∧ ¬ (true = false ∨ true = false)) ∧
    ((true = false ∨ true = true) ∧ ¬ (false = true ∨ false = true))
  decide
```

### `FRT.Examples.attraction_choice_commitment_free`

Questions P01 · Lean log verified · [L31–34](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L31-L34)

```lean
theorem attraction_choice_commitment_free (a c k : Bool) :
    ∃ report : RelationalReport, report.attraction = a ∧
      report.choice.isSome = c ∧ report.commitmentIntention = k :=
  ⟨⟨a, if c then some () else none, k⟩, rfl, by cases c <;> rfl, rfl⟩
```

### `FRT.Examples.mechanisms_agree_under_reference`

Questions P05 · Lean log verified · [L63–65](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L63-L65)

```lean
theorem mechanisms_agree_under_reference :
    ObservationallyEquivalent discovery transformation id :=
  (mechanisms_equivalent_iff_policy_fixes_seed id).mpr fun _ => rfl
```

### `FRT.Examples.mechanisms_not_interventionally_equivalent`

Questions P05 · Lean log verified · [L72–74](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L72-L74)

```lean
theorem mechanisms_not_interventionally_equivalent :
    ¬ InterventionallyEquivalent discovery transformation (fun _ => True) :=
  fun equivalent => mechanisms_disagree_under_override (equivalent not trivial)
```

## Examples/Epistemic.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean) · blob `7c349866b68ec95e35a2fdb760365084171dae25`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L4) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L6) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L9) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L11) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L14) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L16) · [L20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L20) · [L23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L23) · [L25](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L25) · [L38](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L38) · [L41](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L41) · [L43](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L43) · [L45](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L45) · [L47](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L47) · [L49](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L49) · [L75](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L75)

### `FRT.Examples.mutual_attraction_without_knowledge`

Questions K01 · Lean log verified · [L29–35](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L29-L35)

```lean
theorem mutual_attraction_without_knowledge :
    mutualAttraction 0 ∧ ∀ i, ¬ attractionModel.Knows i 0 mutualAttraction 0 := by
  refine ⟨by decide, ?_⟩
  intro i known
  cases i
  · exact (by decide : ¬ mutualAttraction 1) (known 1 trivial rfl)
  · exact (by decide : ¬ mutualAttraction 2) (known 2 trivial rfl)
```

### `FRT.Examples.attraction_not_identifiable`

Questions K01 · Lean log verified · [L68–73](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L68-L73)

```lean
theorem attraction_not_identifiable :
    ¬ ∃ decode : Image (attractionModel.observe false 0) → Bool,
      ∀ h, decode (toImage (attractionModel.observe false 0) h) = decide (mutualAttraction h) := by
  apply no_image_decoder (h := (0 : Fin 3)) (k := 1)
  · rfl
  · decide
```

### `FRT.Examples.mutual_without_common`

Questions K02 · Lean log verified · [L53–66](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L53-L66)

```lean
theorem mutual_without_common :
    commonModel.Mutual group 0 beforeLast 0 ∧ ¬ commonModel.Common group 0 beforeLast 0 := by
  constructor
  · intro i _
    apply (commonModel.checkKnowledge_iff worlds i 0 beforeLast 0).mp
    cases i <;> decide
  · intro common
    have first : commonModel.Reachable group 0 0 1 :=
      .step (agent := false) (.refl trivial) trivial trivial rfl
    have last : commonModel.Reachable group 0 0 2 :=
      .step (agent := true) first trivial trivial rfl
    exact beforeLast_ne (common 2 last)
where
  beforeLast_ne : ¬ beforeLast 2 := by decide
```
