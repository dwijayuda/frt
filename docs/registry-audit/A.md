# Source audit A — dynamics and epistemic foundations

Exact source signatures (not a fresh kernel check). Each item shows the registry IDs, source line and declared premises; only declarations present in the specified module are listed. Other modules in a row are checked separately. Section variables and definitions must also be consulted for implicit assumptions.

## Dynamics/NoisyTrace

Blob `9829f5924177c0294bb3de81e2e7dce75e9a41a0`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean).

- P16 — [`traceWeight_eq_of_fair`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L61)

```lean
theorem traceWeight_eq_of_fair (channel : BinaryChannel)
    (fair : channel.matchWeight = channel.flipWeight) {states other : List Bool}
    (sameLength : states.length = other.length) (reports : List Bool) :
    channel.traceWeight states reports = channel.traceWeight other reports
```

- P16 — [`complemented_trace_swap_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/NoisyTrace.lean#L133)

```lean
theorem complemented_trace_swap_eq (channel : BinaryChannel) (states reports : List Bool) :
    channel.swapWeights.traceWeight (states.map not) reports = channel.traceWeight states reports
```

## Dynamics/Path

Blob `58b1acb416d0b86f9f2e97f696aba397864abeac`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean).

- P06 — [`order_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Dynamics/Path.lean#L10)

```lean
theorem order_independent {X : Type u} {A : Type v} {step : A → X → X}
    (commute : ∀ a b x, step a (step b x) = step b (step a x))
    {left right : List A} (sameActions : left.Perm right) (start : X) :
    runActions step start left = runActions step start right
```

## Epistemic/Change

Blob `8686ed1c073a673a686c9681051c990f7d8e3f36`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean).

- K05 — [`knowledge_persists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L11)

```lean
theorem knowledge_persists {M : Information A H O} {i : A} {earlier later : Time}
    {h : H} {p : H → Prop} (valid : M.admissible h)
    (refinement : M.Refines i earlier later) (known : M.Knows i earlier p h) :
    M.Knows i later p h
```

- K06 — [`appendSignal_preserves_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L22)

```lean
theorem appendSignal_preserves_knowledge {M : Information A H O} {S : Type z}
    {signal : A → Time → H → S} {i : A} {t : Time} {h : H} {p : H → Prop}
    (known : M.Knows i t p h) : (M.appendSignal signal).Knows i t p h
```

- K06 — [`knowledge_from_truthful_delivery`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Change.lean#L27)

```lean
theorem knowledge_from_truthful_delivery {M : Information A H O} {S : Type z}
    {signal : A → Time → H → Option S} {i : A} {t : Time} {h : H} {s : S} {p : H → Prop}
    (heard : signal i t h = some s)
    (truthful : ∀ k, M.admissible k → signal i t k = some s → p k) :
    (M.appendSignal signal).Knows i t p h
```

## Epistemic/Knowledge

Blob `dec2fc3d1d24f503431f7aefc74cc5c9b7af88fd`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean).

- K04 — [`sameRecord_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L19)

```lean
theorem sameRecord_equivalence (i : A) (t : Time) : Equivalence (M.SameRecord i t)
```

- K04 — [`knows_factive`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L27)

```lean
theorem knows_factive (ha : M.admissible h) (hk : M.Knows i t p h) : p h
```

- K04 — [`knows_distribution`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L34)

```lean
theorem knows_distribution (hpq : M.Knows i t (fun k => p k → q k) h)
    (hp : M.Knows i t p h) : M.Knows i t q h
```

- K04 — [`knows_positive`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L38)

```lean
theorem knows_positive (hp : M.Knows i t p h) :
    M.Knows i t (M.Knows i t p) h
```

- K04 — [`knows_negative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L42)

```lean
theorem knows_negative (hp : ¬ M.Knows i t p h) :
    M.Knows i t (fun k => ¬ M.Knows i t p k) h
```

- K02 — [`common_implies_mutual`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Epistemic/Knowledge.lean#L58)

```lean
theorem common_implies_mutual {group : A → Prop} (ha : M.admissible h)
    (hc : M.Common group t p h) : M.Mutual group t p h
```

## Examples/Adaptive

Blob `4975a012a54799bbdc681c6f704bfd2b968401bc`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean).

- P05 — [`transformation_shift_adaptively_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L53)

```lean
theorem transformation_shift_adaptively_equivalent (channel : BinaryChannel)
    (choose : Transcript Bool Bool → Bool → Nat) (path : Transcript Bool Bool) :
    (adaptiveTransformation channel).joint choose path =
      (adaptiveReportingShift channel).joint choose path
```

- K13 — [`conditional_distinction_can_disappear_after_mixing`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L95)

```lean
theorem conditional_distinction_can_disappear_after_mixing :
    reportsSeed.forcedFrom true [(true, true)] = 1 ∧
    reportsComplement.forcedFrom true [(true, true)] = 0 ∧
    reportsSeed.forced [(true, true)] = reportsComplement.forced [(true, true)]
```

- P05 — [`direct_anchor_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Adaptive.lean#L119)

```lean
theorem direct_anchor_separates :
    (anchored accurate (fun _ a => a)).forced [(true, (true, true))] = 2 ∧
    (anchored accurate (fun x _ => x)).forced [(true, (true, true))] = 1
```

## Examples/Dynamics

Blob `224de55fcca72852f7d22a1ad8b236a6fbec24a2`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean).

- P06 — [`same_actions_different_outcomes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L12)

```lean
theorem same_actions_different_outcomes :
    ([false, true] : List Bool).Perm [true, false] ∧ pathOutcomes.1 ≠ pathOutcomes.2
```

- P01 — [`interaction_reverses_preference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L18)

```lean
theorem interaction_reverses_preference :
    Strict (weakByState false) false true ∧
    Strict (weakByState (interact true false)) true false
```

- P01 — [`attraction_choice_commitment_free`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L31)

```lean
theorem attraction_choice_commitment_free (a c k : Bool) :
    ∃ report : RelationalReport, report.attraction = a ∧
      report.choice.isSome = c ∧ report.commitmentIntention = k
```

- P05 — [`mechanisms_agree_under_reference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L63)

```lean
theorem mechanisms_agree_under_reference :
    ObservationallyEquivalent discovery transformation id
```

- P05 — [`mechanisms_not_interventionally_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Dynamics.lean#L72)

```lean
theorem mechanisms_not_interventionally_equivalent :
    ¬ InterventionallyEquivalent discovery transformation (fun _ => True)
```

## Examples/Epistemic

Blob `7c349866b68ec95e35a2fdb760365084171dae25`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean).

- K01 — [`mutual_attraction_without_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L29)

```lean
theorem mutual_attraction_without_knowledge :
    mutualAttraction 0 ∧ ∀ i, ¬ attractionModel.Knows i 0 mutualAttraction 0
```

- K01 — [`attraction_not_identifiable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L68)

```lean
theorem attraction_not_identifiable :
    ¬ ∃ decode : Image (attractionModel.observe false 0) → Bool,
      ∀ h, decode (toImage (attractionModel.observe false 0) h) = decide (mutualAttraction h)
```

## Examples/Evidence

Blob `1dacb5ac2532d4e3784d166aa63046f2e6e88948`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean).

- K06 — [`selective_disclosure`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L20)

```lean
theorem selective_disclosure :
    (hidden.appendSignal privateSignal).Knows false 0 fact true ∧
    ¬ (hidden.appendSignal privateSignal).Knows true 0 fact true
```

- K06 — [`assertion_without_truth`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L31)

```lean
theorem assertion_without_truth :
    assertion false 0 false = some true ∧ ¬ fact false ∧
    ¬ (hidden.appendSignal assertion).Knows false 0 fact false
```

- K05 — [`forgetting_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L39)

```lean
theorem forgetting_loses_knowledge :
    forgetting.Knows () 0 fact true ∧ ¬ forgetting.Knows () 1 fact true
```

- K05 — [`changing_fact_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L46)

```lean
theorem changing_fact_loses_knowledge :
    hidden.Refines false 0 1 ∧
    hidden.Knows false 0 (timeFact 0) true ∧
    ¬ hidden.Knows false 1 (timeFact 1) true
```

- K05 — [`expanding_admissibility_loses_knowledge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Evidence.lean#L56)

```lean
theorem expanding_admissibility_loses_knowledge :
    narrower.admissible true ∧ hidden.admissible true ∧
    narrower.Knows false 0 fact true ∧ ¬ hidden.Knows false 0 fact true
```
