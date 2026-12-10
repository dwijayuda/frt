# Source audit I

Source-level check only. Signatures expose explicit premises; enclosing section variables and definitions may add implicit premises. Each reference is matched by source-local identifier; qualified names are not independently resolved by Lean.

## Research/Stopping

Blob `5aab0475e8801711c5640578d9ad63948c561928`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean).

- D07 — [`withinCellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L52)

```lean
theorem withinCellPolicy_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (n : Nat) (worlds : List (Session World Agent Scope))
    (success : K.canCellWithin observer actions goal worlds n = true)
    (s : Session World Agent Scope) (hs : s ∈ worlds) :
    K.StoppingViable observer (K.withinCellPolicy observer actions goal worlds n)
      (fun x => goal x = true) s n
```

- D07 — [`canCellWithin_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L82)

```lean
theorem canCellWithin_complete (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (complete : ∀ a, a ∈ actions) (n : Nat) (worlds : List (Session World Agent Scope))
    (inhabited : ∃ s, s ∈ worlds) (policy : List Observation → Option Action)
    (viable : ∀ s ∈ worlds, K.StoppingViable observer policy (fun x => goal x = true) s n) :
    K.canCellWithin observer actions goal worlds n = true
```

- D07 — [`canWithin_iff_robustStopping`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L185)

```lean
theorem canWithin_iff_robustStopping (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) (complete : ∀ a, a ∈ actions) :
    K.canWithin observer worlds actions goal n = true ↔
      K.RobustStopping observer worlds (fun x => goal x = true) n
```

- D07 — [`execute_rechecks_guard`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L241)

```lean
theorem execute_rechecks_guard
    (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) :
    (if K.allowed s a then some (K.attempt s a) else none) = none ↔
      K.allowed s a = false
```

- D07, O02 — [`revoke_at_execution_aborts`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stopping.lean#L249)

```lean
theorem revoke_at_execution_aborts
    [DecidableEq Agent] [DecidableEq Scope]
    (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) (who : Agent)
    (member : who ∈ K.required a) :
    let current
```

## Research/Synthesis

Blob `3b3e2f08f21e23074eb122ee04a1a1c5ab97ef6d`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean).

- D05 — [`selectFirst_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L10)

```lean
theorem selectFirst_sound {A : Type u} (test : A → Bool) (xs : List A) (a : A)
    (selected : selectFirst test xs = some a) : a ∈ xs ∧ test a = true
```

- D05 — [`selectFirst_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L24)

```lean
theorem selectFirst_complete {A : Type u} (test : A → Bool) (xs : List A)
    (witness : ∃ a ∈ xs, test a = true) : ∃ a, selectFirst test xs = some a
```

- D05 — [`synthesizeCell_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L80)

```lean
theorem synthesizeCell_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (o : Observation) (a : Action)
    (selected : K.synthesizeCell observer worlds actions goal o = some a) :
    a ∈ actions ∧ ∀ s ∈ worlds, K.observe observer s.world = o →
      K.OneStep (fun x => goal x = true) s a
```

- D05 — [`synthesizeCell_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L90)

```lean
theorem synthesizeCell_complete (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (o : Observation)
    (witness : ∃ a ∈ actions, ∀ s ∈ worlds, K.observe observer s.world = o →
      K.OneStep (fun x => goal x = true) s a) :
    ∃ a, K.synthesizeCell observer worlds actions goal o = some a
```

- D05 — [`canSynthesize_iff_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Synthesis.lean#L111)

```lean
theorem canSynthesize_iff_uniform
    (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (complete : ∀ a, a ∈ actions) :
    K.canSynthesize observer worlds actions goal = true ↔
      K.UniformOneStep observer (fun s => s ∈ worlds) (fun x => goal x = true)
```

## Research/Unified

Blob `2ca090165ebb5fd84350e10f522d99483a622938`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean).

- A02, O11 — [`allowed_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L57)

```lean
theorem allowed_iff (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) :
    K.allowed s a = true ↔
      s.auth.Permits (fun i => i ∈ K.required a) (K.scope a) ∧
      K.feasible s.world a = true ∧
      (∀ i ∈ K.required a, K.willing s.world i a = true)
```

- A02 — [`attempt_blocked`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L78)

```lean
theorem attempt_blocked (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) (blocked : K.allowed s a = false) :
    K.attempt s a = s
```

- A02 — [`refusal_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Unified.lean#L96)

```lean
theorem refusal_blocks (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) {i : Agent}
    (member : i ∈ K.required a) (refusal : K.willing s.world i a = false) :
    K.allowed s a = false
```

## Research/Viability

Blob `dc2d10ec493e51ecc2f238ea58a757dc1d2f7c89`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean).

- A02 — [`commitment_does_not_follow_preference`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L111)

```lean
theorem commitment_does_not_follow_preference :
    changed.world.preferenceA = true ∧ changed.world.committedA = false
```

- A02 — [`changed_preference_does_not_restore_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L114)

```lean
theorem changed_preference_does_not_restore_grant :
    withdrawn.world.preferenceB = true ∧ kernel.allowed withdrawn true = false
```

- D09 — [`stable_blocked_state_not_goal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Viability.lean#L121)

```lean
theorem stable_blocked_state_not_goal :
    (kernel.attempt initial true).world.count = 0 ∧
    ¬ kernel.Viable (fun w => w.count = 1) initial [true]
```

## Research/VoluntaryScheduling

Blob `bebb532a1b77da6a4d7c4816d08bfc6e10f16f30`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean).

- S03 — [`order_can_change_throughput`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/VoluntaryScheduling.lean#L124)

```lean
theorem order_can_change_throughput :
    (run consenting oneCredit [first, second, third]).1 = [first] ∧
      (run consenting oneCredit [second, third, first]).1 = [second, third]
```

## Stochastic/AllHorizon

Blob `d71d21291886ac94461a362cb0d240df78093fde`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean).

- K14 — [`forced_eq_of_closed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/AllHorizon.lean#L9)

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
    (path : Transcript A O) : M.forced path = N.forced path
```

## Stochastic/Controlled

Blob `33bcb19a0e87c3f9a7770c83c1e87ee8fe911d80`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean).

- K13, V01 — [`adaptive_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L178)

```lean
theorem adaptive_equivalence {Y : Type} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d)
    (fixed : ∀ path, M.forced path = N.forced path)
    (choose : Transcript A O → A → Nat) (path : Transcript A O) :
    M.joint choose path = N.joint choose path
```

- K13 — [`fixed_equivalence_of_cover`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L185)

```lean
theorem fixed_equivalence_of_cover {Y : Type} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d) {allowed : (Transcript A O → A → Nat) → Prop}
    (cover : ∀ path, ∃ choose, allowed choose ∧ 0 < policyFactor choose [] path)
    (equal : ∀ choose, allowed choose → ∀ path, M.joint choose path = N.joint choose path) :
    ∀ path, M.forced path = N.forced path
```

- K13 — [`schedule_factor`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L249)

```lean
theorem schedule_factor {A O : Type} [DecidableEq A] (fallback : A)
    (past path : Transcript A O) :
    policyFactor (scheduleWeights ((past ++ path).map Prod.fst) fallback) past path = 1
```

- K13 — [`adaptive_event_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/Controlled.lean#L279)

```lean
theorem adaptive_event_equivalence {X Y A O : Type} (actions : FiniteIndex A)
    {records : FiniteIndex O} {i d : Nat} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d) (fixed : ∀ path, M.forced path = N.forced path)
    (choose : Transcript A O → A → Nat) (n : Nat) (event : Transcript A O → Bool) :
    sumPaths actions records n (fun path => if event path then M.joint choose path else 0) =
      sumPaths actions records n (fun path => if event path then N.joint choose path else 0)
```

## Stochastic/TraceMixture

Blob `c73a35d8bc28b508d82a1cba2151923aae6d1950`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean).

- P17 — [`reportMixture_injective`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L60)

```lean
theorem reportMixture_injective (channel : BinaryChannel)
    (informative : channel.matchWeight ≠ channel.flipWeight) (n : Nat)
    (weights other : List Bool → Int)
    (same : ∀ reports, reports.length = n →
      channel.reportMixture n weights reports = channel.reportMixture n other reports) :
    ∀ latent, latent.length = n → weights latent = other latent
```

- P17 — [`fair_one_bit_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Stochastic/TraceMixture.lean#L92)

```lean
theorem fair_one_bit_ambiguity (channel : BinaryChannel)
    (fair : channel.matchWeight = channel.flipWeight) :
    ∃ w v : List Bool → Int,
      w [false] ≠ v [false] ∧ ∀ r, r.length = 1 →
        channel.reportMixture 1 w r = channel.reportMixture 1 v r
```
