# Source audit E

Source-level check only. Signatures expose explicit premises; enclosing section variables and definitions may add implicit premises. Each reference is matched by source-local identifier; qualified names are not independently resolved by Lean. Lifecycle sources are unaccepted SR5 candidates.

## Research/EvaluatorDynamics

Blob `e530eff99a2db79fb975a83c8d4f08b363b76bb1`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean).

- P07, O01 — [`mechanisms_choice_equivalent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L58)

```lean
theorem mechanisms_choice_equivalent (d : Bool) (signals : List Bool) :
    evalTrace learn selectedAct ⟨d, true⟩ signals =
      evalTrace transform selectedAct ⟨d, true⟩ signals
```

- P07 — [`anchor_distinguishes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L82)

```lean
theorem anchor_distinguishes (d : Bool) :
    evalTrace learn EvalState.desired ⟨d, true⟩ [!d] ≠
      evalTrace transform EvalState.desired ⟨d, true⟩ [!d]
```

## Research/Evaluators

Blob `376939b7d84ff3956bf108add0858e62471e2e0f`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean).

- P07 — [`every_choice_has_fixed_evaluator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L83)

```lean
theorem every_choice_has_fixed_evaluator (desired act : Bool) :
    StrictChoice desired act 1 (beliefFor desired act)
```

- P07 — [`every_choice_has_fixed_belief`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L87)

```lean
theorem every_choice_has_fixed_belief (act : Bool) :
    StrictChoice act act 1 1
```

## Research/Heterogeneous

Blob `7b6bf7a097c50e8495d5acb96dc6f758793c0da2`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean).

- P13 — [`moment_gap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L12)

```lean
theorem moment_gap (a b x d : Nat) :
    moment a b x (x+d) 0 * moment a b x (x+d) 2 =
      moment a b x (x+d) 1 * moment a b x (x+d) 1 + a*b*d*d
```

- P13 — [`distinct_rates_strict`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L19)

```lean
theorem distinct_rates_strict (a b x d : Nat) (ha : 0 < a) (hb : 0 < b) (hd : 0 < d) :
    moment a b x (x+d) 1 * moment a b x (x+d) 1 <
      moment a b x (x+d) 0 * moment a b x (x+d) 2
```

- P20 — [`drift_retention_bounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L41)

```lean
theorem drift_retention_bounds (g₀ g₁ c r lo hi scale : Nat)
    (lower : lo*g₀ ≤ scale*g₁) (upper : scale*g₁ ≤ hi*g₀) :
    lo*(g₀*c*c)*r ≤ scale*(g₁*c*c*r) ∧
      scale*(g₁*c*c*r) ≤ hi*(g₀*c*c)*r
```

- P20 — [`drifting_channel_counterexample`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L55)

```lean
theorem drifting_channel_counterexample :
    5*3*3*5 = 9*5*5 ∧
    25*3*3*2*10 = 36*5*5*5 ∧
    125*3*3*2*2*20 = 144*5*5*5*5 ∧
    1*5 ≠ 3*2
```

## Research/Horizon

Blob `7a90f34eebe86f1f60b2f6fbca3990197d835f58`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean).

- D06 — [`cellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L113)

```lean
theorem cellPolicy_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (n : Nat) (worlds : List (Session World Agent Scope))
    (success : K.canCellHorizon observer actions goal worlds n = true)
    (s : Session World Agent Scope) (hs : s ∈ worlds) :
    K.SuffixViable observer (K.cellPolicy observer actions goal worlds n)
      (fun x => goal x = true) s n
```

- D06 — [`canCellHorizon_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L139)

```lean
theorem canCellHorizon_complete (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (complete : ∀ a, a ∈ actions) (n : Nat) (worlds : List (Session World Agent Scope))
    (inhabited : ∃ s, s ∈ worlds) (policy : List Observation → Option Action)
    (viable : ∀ s ∈ worlds, K.SuffixViable observer policy (fun x => goal x = true) s n) :
    K.canCellHorizon observer actions goal worlds n = true
```

- D06 — [`horizonPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L193)

```lean
theorem horizonPolicy_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) (success : K.canHorizon observer worlds actions goal n = true)
    (s : Session World Agent Scope) (hs : s ∈ worlds) :
    K.PolicyViable observer (K.horizonPolicy observer worlds actions goal n)
      (fun x => goal x = true) s [K.observe observer s.world] n
```

- D06 — [`canHorizon_iff_robustPolicy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Horizon.lean#L209)

```lean
theorem canHorizon_iff_robustPolicy (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) (complete : ∀ a, a ∈ actions) :
    K.canHorizon observer worlds actions goal n = true ↔
      K.RobustPolicy observer (fun s => s ∈ worlds) (fun x => goal x = true) n
```

## Research/Integration

Blob `b5f573eeca4491a03ebf8e4cb3e069d616d8b562`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean).

- P03 — [`distinct_incomparable`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L17)

```lean
theorem distinct_incomparable {X : Type u} {x y : X} (different : x ≠ y) :
    ¬ (equalityPreference X).weak x y ∧ ¬ (equalityPreference X).weak y x
```

- P02 — [`fixed_ranking_matches_trace`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L58)

```lean
theorem fixed_ranking_matches_trace (top : Bool) (choices : List Bool) :
    (availabilityTrace top choices).map (fixedChoice top) = choices
```

- A01 — [`denial_persists_over_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Integration.lean#L148)

```lean
theorem denial_persists_over_history (s : Authorization Agent Scope) (who : Agent)
    (scope : Scope) (events : List (ConsentEvent Agent Scope))
    (denied : s.granted who scope = false)
    (noGrant : ∀ e ∈ events, ¬ GrantsAt who scope e) :
    (s.applyEvents events).granted who scope = false
```

## Research/LagIdentification

Blob `a9637850fd289c1f06192ff59153e7bb54f2e986`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean).

- P12 — [`reported_swap_gap`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L8)

```lean
theorem reported_swap_gap {m : Nat} (channel : BinaryMeasurement m)
    (c r : Nat) (w : Mass) (suffix : List Bool) :
    let x
```

- P12 — [`retention_identified_from_two_lags`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L33)

```lean
theorem retention_identified_from_two_lags
    (b₀ b₁ t₀ t₁ r₀ r₁ : Int)
    (nonzero : b₀ ≠ 0) (scale : t₁ ≠ 0)
    (atZero : b₀*t₁*t₁ = b₁*t₀*t₀)
    (atOne : b₀*r₀*t₁*t₁*t₁ = b₁*r₁*t₀*t₀*t₀) :
    r₀*t₁ = r₁*t₀
```

- P12 — [`copy_ratio_of_retention`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/LagIdentification.lean#L47)

```lean
theorem copy_ratio_of_retention (c₀ c₁ r₀ r₁ t₀ t₁ : Int)
    (total₀ : c₀+r₀=t₀) (total₁ : c₁+r₁=t₁)
    (retention : r₀*t₁=r₁*t₀) : c₀*t₁=c₁*t₀
```

## Research/Lifecycle

Blob `48110b18f4233945f73606675936dc77b2c2c3d5`, [source](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean).

- G05 — [`left_closes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L49)

```lean
theorem left_closes (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (claimed : List Nat) (live : s.phase ≠ none) :
    localStep p auth policy s ⟨some p.left,claimed,.close s.nextId⟩ =
      ⟨s.closedThrough+1,none,false,false⟩
```

- G05 — [`right_closes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L55)

```lean
theorem right_closes (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (claimed : List Nat) (live : s.phase ≠ none) :
    localStep p auth policy s ⟨some p.right,claimed,.close s.nextId⟩ =
      ⟨s.closedThrough+1,none,false,false⟩
```

- G05 — [`episode_frame`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L168)

```lean
theorem episode_frame (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) :
    (stepAt c auth s slot r).network = s.network ∧
    (stepAt c auth s slot r).duties = s.duties ∧
    (stepAt c auth s slot r).book = s.book ∧
    (stepAt c auth s slot r).projects = s.projects
```

- G05 — [`role_episode_frame`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L190)

```lean
theorem role_episode_frame (s : State) (actor : Option Nat)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (e : SocialRoles.Edit Nat Nat Nat) :
    (editRole s actor permit e).episodes = s.episodes
```

- G06 — [`fresh_auth_clear`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L314)

```lean
theorem fresh_auth_clear (core : State) (active : Nat → Bool) :
    FutureClear ⟨core,freshAuth active⟩
```

- G06 — [`history_clear`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L438)

```lean
theorem history_clear (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (clear : FutureClear s) :
    FutureClear (history c permit s xs)
```

- G06 — [`history_old_episode_inert`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L446)

```lean
theorem history_old_episode_inert (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (slot : Nat) (r : Request)
    (old : eventId r.event ≤ (s.core.episodes slot).closedThrough) :
    (scopedStep c (history c permit s xs) slot r).core.episodes slot =
      (history c permit s xs).core.episodes slot
```

- G06 — [`history_old_control_inert`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L454)

```lean
theorem history_old_control_inert (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (slot id : Nat)
    (actor : Option Nat) (grant : Bool)
    (old : id ≤ (s.core.episodes slot).closedThrough) :
    scopeControl c (history c permit s xs) actor (slot,id) grant =
      history c permit s xs
```

- G05 — [`role_step_commutes`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/Lifecycle.lean#L472)

```lean
theorem role_step_commutes (c : Catalog) (s : ScopedState)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (actor : Option Nat) (edit : SocialRoles.Edit Nat Nat Nat)
    (slot : Nat) (r : Request) :
    scopedStep c {s with core
```

## Research/LifecycleMaterial

Blob `0641df757b5512da463a6306e1973ab904d0721f`, [source](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean).

- G04 — [`support_not_achievement`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L154)

```lean
theorem support_not_achievement (c : Config) (s : State) (slot : Nat)
    (q : Request) (h : q.action = .support slot) :
    (attempt c s q).life.core.projects = s.life.core.projects
```

- G04 — [`duty_not_achievement`](https://github.com/dwijayuda/frt/blob/77248345cbd1742fc215997c6cddb3897cd2a4f8/FRT/Research/LifecycleMaterial.lean#L162)

```lean
theorem duty_not_achievement (c : Config) (s : State) (slot : Nat)
    (q : Request) (h : q.action = .duty slot) :
    (attempt c s q).life.core.projects = s.life.core.projects
```
