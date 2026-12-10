# Source audit D

Source-level check only. Signatures expose explicit premises; enclosing section variables and definitions may add implicit premises. Each reference is matched by source-local identifier; qualified names are not independently resolved by Lean.

## Research/ConcernIdentification

Blob `22cc7e8b667ef674908e6121561228b06daf53a1`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean).

- L01 — [`within_scoreBounds`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L36)

```lean
theorem within_scoreBounds (initial : Interval) (records : List Response) (value : Int) :
    Within (scoreBounds initial records) value ↔
      Within initial value ∧ ∀ response ∈ records, response.compatible value
```

- L02, O07 — [`responseBounds_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L72)

```lean
theorem responseBounds_exact (prior : Interval) (before after : List Response)
    (drift : Nat) (responsiveness : Int) :
    (match responseBounds (scoreBounds prior before) (scoreBounds prior after) drift with
     | some bounds => Within bounds responsiveness
     | none => False) ↔ feasible prior before after drift responsiveness
```

- L01 — [`same_ordinary_responses`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L93)

```lean
theorem same_ordinary_responses (gain : Bool) (response : Response) :
    gainOnly.direct ≠ matchingPrivateReturn.direct ∧
    (response.compatible (gainOnly.score gain) ↔
      response.compatible (matchingPrivateReturn.score gain))
```

- L01 — [`zero_private_return_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L101)

```lean
theorem zero_private_return_separates (helped : Bool) :
    ((Response.mk 1 helped).compatible
      ({gainOnly with privateReturn
```

## Research/ConcernRecordError

Blob `9ffee63c03e059e299888a66284f5fce42536aed`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean).

- L03 — [`repair_at_violations`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L30)

```lean
theorem repair_at_violations (x : Int) (records : List Response) :
    Repair x records (violations x records)
```

- L03 — [`Repair.violations_le`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L40)

```lean
theorem Repair.violations_le {x records n} (repair : Repair x records n) :
    violations x records ≤ n
```

- L03 — [`scoreCells_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L90)

```lean
theorem scoreCells_exact (prior : Interval) (records : List Response) (x : Int) (n : Nat) :
    (∃ cell ∈ scoreCells prior records, Within cell.1 x ∧ cell.2 = n) ↔
      Within prior x ∧ violations x records = n
```

- L03 — [`responsesWithErrors_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L131)

```lean
theorem responsesWithErrors_exact (prior : Interval) (before after : List Response)
    (budget drift : Nat) (response : Int) :
    (∃ bounds ∈ responsesWithErrors prior before after budget drift, Within bounds response) ↔
      feasibleWithErrors prior before after budget drift response
```

- L03 — [`feasibleWithErrors_zero_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L163)

```lean
theorem feasibleWithErrors_zero_iff (prior : Interval) (before after : List Response)
    (drift : Nat) (response : Int) :
    feasibleWithErrors prior before after 0 drift response ↔ feasible prior before after drift response
```

## Research/Consent

Blob `caad01e61b9ff58a1ca923a04af06e205bb0e2cc`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean).

- A01, O15 — [`revoke_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L56)

```lean
theorem revoke_blocks (s : Authorization Agent Scope) {participants : Agent → Prop}
    {who : Agent} (member : participants who) (scope : Scope) :
    ¬ (s.revoke who scope).Permits participants scope
```

- A01 — [`exit_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L64)

```lean
theorem exit_blocks (s : Authorization Agent Scope) {participants : Agent → Prop}
    {who : Agent} (member : participants who) (scope : Scope) :
    ¬ (s.exit who).Permits participants scope
```

- A01 — [`rejoin_requires_fresh_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L72)

```lean
theorem rejoin_requires_fresh_grant (s : Authorization Agent Scope)
    {participants : Agent → Prop} {who : Agent} (member : participants who) (scope : Scope) :
    ¬ (s.rejoin who).Permits participants scope
```

- A01 — [`other_scope_does_not_restore`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L85)

```lean
theorem other_scope_does_not_restore (s : Authorization Agent Scope)
    (who : Agent) {revoked other : Scope} (different : revoked ≠ other) :
    ((s.revoke who revoked).grant who other).granted who revoked = false
```

## Research/ControlGame

Blob `2a62740309c72432dae9f70006cf84957c9b8c5d`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean).

- D08 — [`applyControls_world_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L16)

```lean
theorem applyControls_world_unchanged {W : Type u} {A : Type v} {S : Type w}
    [DecidableEq A] [DecidableEq S] (s : Session W A S) (events : ControlHistory A S) :
    (applyControls s events).world = s.world
```

- D08 — [`controlCellPolicy_sound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L135)

```lean
theorem controlCellPolicy_sound (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (n : Nat) (worlds : List (Session W A S))
    (success : K.canControlCell read actions schedules goal worlds n = true)
    (s : Session W A S) (hs : s ∈ worlds) :
    K.ControlViable read schedules (K.controlCellPolicy read actions schedules goal worlds n)
      (fun x => goal x = true) s n
```

- D08 — [`canControlCell_complete`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L170)

```lean
theorem canControlCell_complete (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (complete : ∀ a, a ∈ actions) (n : Nat) (worlds : List (Session W A S))
    (inhabited : ∃ s, s ∈ worlds) (policy : List O → Option Act)
    (viable : ∀ s ∈ worlds, K.ControlViable read schedules policy (fun x => goal x = true) s n) :
    K.canControlCell read actions schedules goal worlds n = true
```

- D08 — [`canControlWithin_iff_robustControl`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L236)

```lean
theorem canControlWithin_iff_robustControl (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (n : Nat) (complete : ∀ a, a ∈ actions) :
    K.canControlWithin read worlds actions schedules goal n = true ↔
      K.RobustControl read worlds schedules (fun x => goal x = true) n
```

- D08 — [`blocked_world_prevents_cell_success`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L277)

```lean
theorem blocked_world_prevents_cell_success (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool) (n : Nat)
    (s : Session W A S) (member : s ∈ worlds) (unmet : goal s.world = false)
    (blocked : ∀ a ∈ actions, K.allowed s a = false) :
    K.canControlCell read actions schedules goal worlds n = false
```

## Research/ConversationGraph

Blob `45fd8a050dc79487a39c5ce1508e43fbb6e25ac6`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean).

- K11 — [`mem_observedLinks_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L24)

```lean
theorem mem_observedLinks_iff (visible : Nat → Bool) (annotated : List Link) (e : Link) :
    e ∈ observedLinks visible annotated ↔
      e ∈ annotated ∧ e.parent < e.child ∧ visible e.parent = true ∧ visible e.child = true
```

- K11 — [`hidden_parent_excludes`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L37)

```lean
theorem hidden_parent_excludes {visible : Nat → Bool} {annotated : List Link} {e : Link}
    (hidden : visible e.parent = false) : e ∉ observedLinks visible annotated
```

- K11 — [`no_observed_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L56)

```lean
theorem no_observed_cycle (visible : Nat → Bool) (annotated : List Link) (x : Nat) :
    ¬ Path (observedLinks visible annotated) x x
```

- K11 — [`replay_edge_before_cursor`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L66)

```lean
theorem replay_edge_before_cursor {visible : Nat → Bool} {cursor : Nat}
    {annotated : List Link} {e : Link}
    (seen : e ∈ observedLinks (beforeCursor visible cursor) annotated) :
    e.parent < cursor ∧ e.child < cursor
```

## Research/Counterfactual

Blob `787e6cf24a2d3da0f90a90657b17e9b8a2c1d1a9`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean).

- D01 — [`robust_compatibility_implies_each`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L15)

```lean
theorem robust_compatibility_implies_each {Model : Type u} {Plan : Type v}
    {admissible : Model → Prop} {feasible acceptable : Model → Plan → Prop}
    (h : RobustlyCompatible admissible feasible acceptable) {m : Model}
    (hm : admissible m) : Compatible (feasible m) (acceptable m)
```

- D01 — [`possible_in_each_not_robust`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L23)

```lean
theorem possible_in_each_not_robust :
    (∀ m : Bool, Compatible (fun _ : Bool => True) (fun p => p = m)) ∧
    ¬ RobustlyCompatible (fun _ : Bool => True) (fun _ (_ : Bool) => True)
      (fun m p => p = m)
```

- D02 — [`counterfactual_not_identified`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L39)

```lean
theorem counterfactual_not_identified :
    ¬ ∃ decode : Bool → Bool, ∀ m : Bool,
      decode (alternativeOutcome m false) = alternativeOutcome m true
```

- D02 — [`failed_actual_can_have_acceptable_alternative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L49)

```lean
theorem failed_actual_can_have_acceptable_alternative :
    alternativeOutcome true false = false ∧
    Compatible (fun _ : Bool => True) (fun a => alternativeOutcome true a = true)
```

- D02 — [`failed_actual_can_have_no_acceptable_alternative`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L54)

```lean
theorem failed_actual_can_have_no_acceptable_alternative :
    alternativeOutcome false false = false ∧
    ¬ Compatible (fun _ : Bool => True) (fun a => alternativeOutcome false a = true)
```

## Research/Decentralized

Blob `ff4735c48bae7cffec25f3106bde9765d8ed7209`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean).

- D04 — [`local_implies_worldwise`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L16)

```lean
theorem local_implies_worldwise {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop}
    (localPlan : LocalRealizable possible seeA seeB valid) (w : W) (hw : possible w) :
    ∃ a b, valid w a b
```

- D04, O16 — [`local_conflict_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L24)

```lean
theorem local_conflict_A {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop} (x y : W)
    (hx : possible x) (hy : possible y) (same : seeA x = seeA y)
    (conflict : ∀ a b c, ¬ (valid x a b ∧ valid y a c)) :
    ¬ LocalRealizable possible seeA seeB valid
```

- D04 — [`local_conflict_B`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L36)

```lean
theorem local_conflict_B {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop} (x y : W)
    (hx : possible x) (hy : possible y) (same : seeB x = seeB y)
    (conflict : ∀ a b c, ¬ (valid x a c ∧ valid y b c)) :
    ¬ LocalRealizable possible seeA seeB valid
```

- D04 — [`private_only_impossible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L57)

```lean
theorem private_only_impossible :
    ¬ LocalRealizable (fun _ : Bool × Bool => True) Prod.fst Prod.snd valid
```

- D04 — [`both_informed_possible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L75)

```lean
theorem both_informed_possible :
    LocalRealizable (fun _ : Bool × Bool => True) id id valid
```

## Research/EndogenousDynamics

Blob `f7ca8d1a90ac09ae141550ba3711e7dde1d9d091`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean).

- S13 — [`ordinary_all_horizons`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L17)

```lean
theorem ordinary_all_horizons (readiness : List Bool) :
    ordinaryTrace influence readiness = ordinaryTrace selection readiness
```

- S13 — [`withholding_contact_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L23)

```lean
theorem withholding_contact_separates :
    influence false true ≠ selection false true
```

- S17 — [`effect_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L29)

```lean
theorem effect_count_iff (n00 n01 n10 n11 d : Int)
    (h00 : 0 ≤ n00) (h01 : 0 ≤ n01) (h10 : 0 ≤ n10) (h11 : 0 ≤ n11) :
    (∃ b00 b11 h01' h10' : Int,
      0 ≤ b00 ∧ b00 ≤ n00 ∧ 0 ≤ b11 ∧ b11 ≤ n11 ∧
      0 ≤ h01' ∧ h01' ≤ n01 ∧ 0 ≤ h10' ∧ h10' ≤ n10 ∧
      d = b00 + b11 - h01' - h10') ↔
    -(n01+n10) ≤ d ∧ d ≤ n00+n11
```

- S17 — [`robust_envelope`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L51)

```lean
theorem robust_envelope (scale bound : Nat) (gain shock distance : Nat → Nat)
    (positive : 0 < scale) (initial : distance 0 ≤ bound)
    (step : ∀ t, scale * distance (t+1) ≤ gain t * distance t + shock t)
    (budget : ∀ t, gain t * bound + shock t ≤ scale * bound) :
    ∀ t, distance t ≤ bound
```

- A03 — [`refusal_joint_invariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L72)

```lean
theorem refusal_joint_invariant {X J : Type} (r : X → X) (u : J → J) (x : X) (j : J) :
    (refusalStep r u false x j).2 = j
```

- A03 — [`refusal_can_transform_local`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L75)

```lean
theorem refusal_can_transform_local :
    refusalStep not not false false false = (true,false)
```
