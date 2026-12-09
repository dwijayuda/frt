# Source audit F

Source-level check only. Signatures expose explicit premises; enclosing section variables and definitions may add implicit premises. Each reference is matched by source-local identifier; qualified names are not independently resolved by Lean.

## Research/LivingWorld

Blob `eb62850698a471384b3d5751d42eb8879c5824bc`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean).

- O12 — [`spend_conserves`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L9)

```lean
theorem spend_conserves {budget cost remaining : Nat}
    (h : spend budget cost = some remaining) : remaining + cost = budget
```

- O12 — [`refusal_blocks_formation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LivingWorld.lean#L39)

```lean
theorem refusal_blocks_formation (left right : Bool)
    (h : left = false ∨ right = false) : form Phase.pre left right = Phase.pre
```

## Research/LocalStochastic

Blob `001e572bef246a02585b91a9658758c67ab58cd5`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean).

- P15, V01 — [`localMove_norm`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L50)

```lean
theorem localMove_norm (a b c d : Nat) (chooseA chooseB : Bool → Bool)
    (x offer : BitPair) :
    FRT.Examples.pairBits.sum (localMove a b c d chooseA chooseB x offer) = roundTotal a b c d
```

- P15 — [`selection_accepts_only_agreement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L83)

```lean
theorem selection_accepts_only_agreement :
    nextObserved selectionExample (true,true) true (true,true) = 1 ∧
    nextObserved selectionExample (true,true) true (true,false) = 0 ∧
    nextObserved selectionExample (true,true) false (true,false) = 1
```

- P15 — [`selection_transcript_masses`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LocalStochastic.lean#L88)

```lean
theorem selection_transcript_masses :
    selectionExample.forced [((true,true),true)] = 1 ∧
    selectionExample.forced [((true,true),false)] = 1
```

## Research/MarketIdentification

Blob `856d3b80ae381d9a566e6504ec5e3bd515ab6eb6`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean).

- S10 — [`share_comparison`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L27)

```lean
theorem share_comparison (t : Table) :
    t.upwardContrast ↔
      (t.formedUp + t.formedDown) * t.exposedUp <
        t.formedUp * (t.exposedUp + t.exposedDown)
```

- S10 — [`witness_same_observation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L42)

```lean
theorem witness_same_observation :
    positive.observation = neutral.observation ∧
    neutral.observation = negative.observation
```

- S10 — [`witness_contrasts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L46)

```lean
theorem witness_contrasts :
    positive.upwardContrast ∧
    neutral.formedDown * neutral.exposedUp = neutral.formedUp * neutral.exposedDown ∧
    negative.formedUp * negative.exposedDown < negative.formedDown * negative.exposedUp
```

- S10, O06 — [`no_sign_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MarketIdentification.lean#L54)

```lean
theorem no_sign_decoder
    (decode : Nat × Nat × Nat → Bool)
    (correct : ∀ t : Table, t.valid →
      (decode t.observation = true ↔ t.upwardContrast)) : False
```

## Research/MixtureMoments

Blob `50cf010560d78c6374714ad127f6abb1f8a06c78`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean).

- P13 — [`determinant_eq_dispersion`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L58)

```lean
theorem determinant_eq_dispersion (xs : List Component) :
    moment xs 0 * moment xs 2 = moment xs 1 * moment xs 1 + dispersion xs
```

- P13 — [`log_convex`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L88)

```lean
theorem log_convex (xs : List Component) (k : Nat) :
    moment xs (k+1) * moment xs (k+1) ≤ moment xs k * moment xs (k+2)
```

- P13 — [`strict_iff_heterogeneous`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/MixtureMoments.lean#L140)

```lean
theorem strict_iff_heterogeneous (xs : List Component) :
    moment xs 1 * moment xs 1 < moment xs 0 * moment xs 2 ↔
      ∃ x ∈ xs, ∃ y ∈ xs, 0 < x.1 ∧ 0 < y.1 ∧ x.2 ≠ y.2
```

## Research/Multidimensional

Blob `0e61e099819770f9c9cd031bf629941cb640633f`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean).

- P09 — [`best_iff_of_coefficients`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L28)

```lean
theorem best_iff_of_coefficients (axes : List d) (e f : Evaluation d)
    (same : ∀ i, coefficient e i = coefficient f i)
    (menu : Bundle d → Prop) (x : Bundle d) :
    Best (relation axes e) menu x ↔ Best (relation axes f) menu x
```

- P03 — [`opposing_bundles_incomparable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L61)

```lean
theorem opposing_bundles_incomparable :
    ¬ (pareto Bool).weak (two 1 0) (two 0 1) ∧
    ¬ (pareto Bool).weak (two 0 1) (two 1 0)
```

- P03 — [`lex_secondary_cannot_compensate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L95)

```lean
theorem lex_secondary_cannot_compensate (n : Nat) :
    lex (two 1 0) (two 0 n) ∧ ¬ lex (two 0 n) (two 1 0)
```

- P09 — [`strict_reversal_with_anchor_split`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L109)

```lean
theorem strict_reversal_with_anchor_split :
    score axes₂ baseline left < score axes₂ baseline right ∧
    score axes₂ changedWeight right < score axes₂ changedWeight left ∧
    score axes₂ changedGain right < score axes₂ changedGain left ∧
    score axes₂ (known changedGain.weight) left < score axes₂ (known changedGain.weight) right
```

- P09 — [`mem_candidates_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L146)

```lean
theorem mem_candidates_iff (total w : Nat) (qs : List Tradeoff) :
    w ∈ candidates total qs ↔ w ≤ total ∧ ∀ q ∈ qs, Compatible total w q
```

- P09 — [`candidates_no_gaps`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L151)

```lean
theorem candidates_no_gaps {total lo mid hi : Nat} {qs : List Tradeoff}
    (hlo : lo ∈ candidates total qs) (hhi : hi ∈ candidates total qs)
    (lower : lo ≤ mid) (upper : mid ≤ hi) : mid ∈ candidates total qs
```

- P09 — [`candidates_refine`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L165)

```lean
theorem candidates_refine {total : Nat} {qs : List Tradeoff} {w : Nat} (q : Tradeoff)
    (h : w ∈ candidates total (q :: qs)) : w ∈ candidates total qs
```

- P10 — [`signed_change_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L174)

```lean
theorem signed_change_iff {lo₀ hi₀ lo₁ hi₁ delta : Int}
    (beforeNonempty : lo₀ ≤ hi₀) (afterNonempty : lo₁ ≤ hi₁) :
    (∃ before after : Int,
      lo₀ ≤ before ∧ before ≤ hi₀ ∧ lo₁ ≤ after ∧ after ≤ hi₁ ∧ after - before = delta) ↔
    (changeBounds (lo₀, hi₀) (lo₁, hi₁)).1 ≤ delta ∧
      delta ≤ (changeBounds (lo₀, hi₀) (lo₁, hi₁)).2
```

- P10 — [`candidate_change_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L191)

```lean
theorem candidate_change_iff {total lo₀ hi₀ lo₁ hi₁ : Nat}
    {first second : List Tradeoff} (delta : Int)
    (a : lo₀ ∈ candidates total first) (b : hi₀ ∈ candidates total first)
    (c : lo₁ ∈ candidates total second) (d : hi₁ ∈ candidates total second)
    (bound₀ : ∀ w ∈ candidates total first, lo₀ ≤ w ∧ w ≤ hi₀)
    (bound₁ : ∀ w ∈ candidates total second, lo₁ ≤ w ∧ w ≤ hi₁) :
    (∃ before ∈ candidates total first, ∃ after ∈ candidates total second,
      (after : Int) - before = delta) ↔
    (lo₁ : Int) - hi₀ ≤ delta ∧ delta ≤ (hi₁ : Int) - lo₀
```

- P10, O03 — [`bounded_drift_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Multidimensional.lean#L218)

```lean
theorem bounded_drift_iff {lo₀ hi₀ lo₁ hi₁ drift delta : Int}
    (beforeNonempty : lo₀ ≤ hi₀) (afterNonempty : lo₁ ≤ hi₁) (nonnegative : 0 ≤ drift) :
    (∃ before after : Int, lo₀ ≤ before ∧ before ≤ hi₀ ∧ lo₁ ≤ after ∧ after ≤ hi₁ ∧
      -drift ≤ (after - before) - delta ∧ (after - before) - delta ≤ drift) ↔
    lo₁ - hi₀ - drift ≤ delta ∧ delta ≤ hi₁ - lo₀ + drift
```

## Research/NetworkOpportunity

Blob `7d566c3dd4caaa17ce532af0af00e6a2bde542a4`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean).

- S01 — [`no_cross_opportunity_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/NetworkOpportunity.lean#L58)

```lean
theorem no_cross_opportunity_history {A : Type u} {G : Type v} (group : A → G)
    (context ties approvals : Nat → Rel A)
    (initial : WithinPartition group (ties 0))
    (contexts : ∀ t, WithinPartition group (context t))
    (steps : ∀ t, Admissible (context t) (ties t) (approvals t) (ties (t+1))) :
    ∀ t, WithinPartition group (Opportunity (context t) (ties t))
```

## Research/PersistenceExit

Blob `e42b7aa0704175a66d35f39dfb6d7d7a351b3db3`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean).

- A05 — [`sharp_additions`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L45)

```lean
theorem sharp_additions (observations : List Observation) (n : Nat) :
    CompatibleAdditions observations n ↔
      (∀ o ∈ observations, o.valid = true) ∧ n ≤ additionCap observations
```

- A05, O10 — [`live_episode_closes_without_resources`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PersistenceExit.lean#L91)

```lean
theorem live_episode_closes_without_resources (s : Ledger) (live : s.phase ≠ none) :
    leave s s.nextId false = (⟨s.closedThrough + 1, none, false, false⟩, false)
```

## Research/PluralAgency

Blob `862e3a06bfabd77809f8547c0102eaee542ee5d4`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean).

- L04 — [`preservesAll_iff_no_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L53)

```lean
theorem preservesAll_iff_no_cycle (priority : Act → Act → Prop) :
    PreservesAll priority ↔ ∀ a, ¬ Chain priority a a
```

- L04, O08 — [`retained_exists`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L102)

```lean
theorem retained_exists (priority : Act → Act → Prop) (menu : List Act) (nonempty : menu ≠ []) :
    ∃ a, Retained priority (fun b => b ∈ menu) a
```

- L04 — [`retained_iff_no_incoming`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L111)

```lean
theorem retained_iff_no_incoming {priority : Act → Act → Prop} {eligible : Act → Prop}
    (noCycle : ∀ a, ¬ Chain (onMenu eligible priority) a a) (a : Act) :
    Retained priority eligible a ↔ eligible a ∧ ∀ b, ¬ onMenu eligible priority b a
```

- L05, O07, O09 — [`robust_knowledge_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/PluralAgency.lean#L134)

```lean
theorem robust_knowledge_iff (M : FRT.Information A H O) (live : View → Prop)
    (claim : H → View → Prop) (i : A) (t : FRT.Time) (h : H) (view : View) :
    ((∃ v, live v) ∧
      (withInterpretations M live).Knows i t (fun pair => claim pair.1 pair.2) (h, view)) ↔
      (∃ v, live v) ∧ ∀ v, live v → M.Knows i t (fun k => claim k v) h
```
