# Full declaration extracts — 05

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Research/ConversationGraph.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean) · blob `45fd8a050dc79487a39c5ce1508e43fbb6e25ac6`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L7) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L11) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L18) · [L21](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L21) · [L45](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L45) · [L63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L63) · [L74](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L74)

### `FRT.Continuation.Communication.mem_observedLinks_iff`

Questions K11 · Lean log verified · [L24–27](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L24-L27)

```lean
theorem mem_observedLinks_iff (visible : Nat → Bool) (annotated : List Link) (e : Link) :
    e ∈ observedLinks visible annotated ↔
      e ∈ annotated ∧ e.parent < e.child ∧ visible e.parent = true ∧ visible e.child = true := by
  simp [observedLinks, usable, Bool.and_eq_true, and_assoc]
```

### `FRT.Continuation.Communication.hidden_parent_excludes`

Questions K11 · Lean log verified · [L37–42](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L37-L42)

```lean
theorem hidden_parent_excludes {visible : Nat → Bool} {annotated : List Link} {e : Link}
    (hidden : visible e.parent = false) : e ∉ observedLinks visible annotated := by
  intro seen
  have h := ((mem_observedLinks_iff _ _ _).mp seen).2.2.1
  rw [hidden] at h
  contradiction
```

### `FRT.Continuation.Communication.no_observed_cycle`

Questions K11 · Lean log verified · [L56–59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L56-L59)

```lean
theorem no_observed_cycle (visible : Nat → Bool) (annotated : List Link) (x : Nat) :
    ¬ Path (observedLinks visible annotated) x x := by
  intro closed
  exact (Nat.lt_irrefl x) (observedPath_moves_forward closed)
```

### `FRT.Continuation.Communication.replay_edge_before_cursor`

Questions K11 · Lean log verified · [L66–72](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConversationGraph.lean#L66-L72)

```lean
theorem replay_edge_before_cursor {visible : Nat → Bool} {cursor : Nat}
    {annotated : List Link} {e : Link}
    (seen : e ∈ observedLinks (beforeCursor visible cursor) annotated) :
    e.parent < cursor ∧ e.child < cursor := by
  have facts := (mem_observedLinks_iff _ _ _).mp seen
  simp [beforeCursor, Bool.and_eq_true] at facts
  exact ⟨facts.2.2.1.2, facts.2.2.2.2⟩
```

## Research/Counterfactual.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean) · blob `787e6cf24a2d3da0f90a90657b17e9b8a2c1d1a9`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L7) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L11) · [L37](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L37) · [L61](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L61)

### `FRT.Continuation.robust_compatibility_implies_each`

Questions D01 · Lean log verified · [L15–20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L15-L20)

```lean
theorem robust_compatibility_implies_each {Model : Type u} {Plan : Type v}
    {admissible : Model → Prop} {feasible acceptable : Model → Plan → Prop}
    (h : RobustlyCompatible admissible feasible acceptable) {m : Model}
    (hm : admissible m) : Compatible (feasible m) (acceptable m) := by
  obtain ⟨p, robust⟩ := h
  exact ⟨p, robust.2 m hm⟩
```

### `FRT.Continuation.possible_in_each_not_robust`

Questions D01 · Lean log verified · [L23–33](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L23-L33)

```lean
theorem possible_in_each_not_robust :
    (∀ m : Bool, Compatible (fun _ : Bool => True) (fun p => p = m)) ∧
    ¬ RobustlyCompatible (fun _ : Bool => True) (fun _ (_ : Bool) => True)
      (fun m p => p = m) := by
  constructor
  · intro m
    exact ⟨m, trivial, rfl⟩
  · rintro ⟨p, robust⟩
    have h₀ := (robust.2 false trivial).2
    have h₁ := (robust.2 true trivial).2
    exact Bool.noConfusion (h₀.symm.trans h₁)
```

### `FRT.Continuation.counterfactual_not_identified`

Questions D02 · Lean log verified · [L39–47](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L39-L47)

```lean
theorem counterfactual_not_identified :
    ¬ ∃ decode : Bool → Bool, ∀ m : Bool,
      decode (alternativeOutcome m false) = alternativeOutcome m true := by
  rintro ⟨decode, correct⟩
  have h₀ := correct false
  have h₁ := correct true
  change decode false = false at h₀
  change decode false = true at h₁
  exact Bool.noConfusion (h₀.symm.trans h₁)
```

### `FRT.Continuation.failed_actual_can_have_acceptable_alternative`

Questions D02 · Lean log verified · [L49–52](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L49-L52)

```lean
theorem failed_actual_can_have_acceptable_alternative :
    alternativeOutcome true false = false ∧
    Compatible (fun _ : Bool => True) (fun a => alternativeOutcome true a = true) :=
  ⟨rfl, ⟨true, trivial, rfl⟩⟩
```

### `FRT.Continuation.failed_actual_can_have_no_acceptable_alternative`

Questions D02 · Lean log verified · [L54–59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Counterfactual.lean#L54-L59)

```lean
theorem failed_actual_can_have_no_acceptable_alternative :
    alternativeOutcome false false = false ∧
    ¬ Compatible (fun _ : Bool => True) (fun a => alternativeOutcome false a = true) := by
  refine ⟨rfl, ?_⟩
  rintro ⟨a, _, good⟩
  cases a <;> contradiction
```

## Research/Decentralized.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean) · blob `ff4735c48bae7cffec25f3106bde9765d8ed7209`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L3) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L8) · [L48](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L48) · [L52](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L52) · [L79](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L79) · [L80](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L80)

### `FRT.Continuation.local_implies_worldwise`

Questions D04 · Lean log verified · [L16–22](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L16-L22)

```lean
theorem local_implies_worldwise {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop}
    (localPlan : LocalRealizable possible seeA seeB valid) (w : W) (hw : possible w) :
    ∃ a b, valid w a b := by
  obtain ⟨_, f, g, good⟩ := localPlan
  exact ⟨f (seeA w), g (seeB w), good w hw⟩
```

### `FRT.Continuation.local_conflict_A`

Questions D04, O16 · Lean log verified · [L24–34](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L24-L34)

```lean
theorem local_conflict_A {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop} (x y : W)
    (hx : possible x) (hy : possible y) (same : seeA x = seeA y)
    (conflict : ∀ a b c, ¬ (valid x a b ∧ valid y a c)) :
    ¬ LocalRealizable possible seeA seeB valid := by
  rintro ⟨_, f, g, good⟩
  have gx := good x hx
  have gy := good y hy
  rw [← same] at gy
  exact conflict _ _ _ ⟨gx, gy⟩
```

### `FRT.Continuation.local_conflict_B`

Questions D04 · Lean log verified · [L36–46](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L36-L46)

```lean
theorem local_conflict_B {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop} (x y : W)
    (hx : possible x) (hy : possible y) (same : seeB x = seeB y)
    (conflict : ∀ a b c, ¬ (valid x a c ∧ valid y b c)) :
    ¬ LocalRealizable possible seeA seeB valid := by
  rintro ⟨_, f, g, good⟩
  have gx := good x hx
  have gy := good y hy
  rw [← same] at gy
  exact conflict _ _ _ ⟨gx, gy⟩
```

### `FRT.Continuation.LocalExample.private_only_impossible`

Questions D04 · Lean log verified · [L57–61](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L57-L61)

```lean
theorem private_only_impossible :
    ¬ LocalRealizable (fun _ : Bool × Bool => True) Prod.fst Prod.snd valid := by
  apply local_conflict_A (false, false) (false, true) trivial trivial rfl
  intro a b c both
  exact Bool.noConfusion (both.1.1.symm.trans both.2.1)
```

### `FRT.Continuation.LocalExample.both_informed_possible`

Questions D04 · Lean log verified · [L75–77](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Decentralized.lean#L75-L77)

```lean
theorem both_informed_possible :
    LocalRealizable (fun _ : Bool × Bool => True) id id valid :=
  ⟨⟨(false,false), trivial⟩, Prod.snd, Prod.fst, fun _ _ => ⟨rfl,rfl⟩⟩
```

## Research/EndogenousDynamics.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean) · blob `f7ca8d1a90ac09ae141550ba3711e7dde1d9d091`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L4) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L9) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L11) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L13) · [L68](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L68) · [L78](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L78)

### `FRT.Continuation.EndogenousDynamics.ordinary_all_horizons`

Questions S13 · Lean log verified · [L17–19](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L17-L19)

```lean
theorem ordinary_all_horizons (readiness : List Bool) :
    ordinaryTrace influence readiness = ordinaryTrace selection readiness := by
  rfl
```

### `FRT.Continuation.EndogenousDynamics.withholding_contact_separates`

Questions S13 · Lean log verified · [L23–24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L23-L24)

```lean
theorem withholding_contact_separates :
    influence false true ≠ selection false true := by decide
```

### `FRT.Continuation.EndogenousDynamics.effect_count_iff`

Questions S17 · Lean log verified · [L29–46](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L29-L46)

```lean
theorem effect_count_iff (n00 n01 n10 n11 d : Int)
    (h00 : 0 ≤ n00) (h01 : 0 ≤ n01) (h10 : 0 ≤ n10) (h11 : 0 ≤ n11) :
    (∃ b00 b11 h01' h10' : Int,
      0 ≤ b00 ∧ b00 ≤ n00 ∧ 0 ≤ b11 ∧ b11 ≤ n11 ∧
      0 ≤ h01' ∧ h01' ≤ n01 ∧ 0 ≤ h10' ∧ h10' ≤ n10 ∧
      d = b00 + b11 - h01' - h10') ↔
    -(n01+n10) ≤ d ∧ d ≤ n00+n11 := by
  constructor
  · rintro ⟨b,c,h,i,hb,hb',hc,hc',hh,hh',hi,hi',eq⟩
    omega
  · rintro ⟨lower, upper⟩
    by_cases pos : 0 ≤ d
    · by_cases fits : d ≤ n00
      · exact ⟨d,0,0,0,pos,fits,by omega,h11,by omega,h01,by omega,h10,by omega⟩
      · exact ⟨n00,d-n00,0,0,h00,by omega,by omega,by omega,by omega,h01,by omega,h10,by omega⟩
    · by_cases fits : -d ≤ n01
      · exact ⟨0,0,-d,0,by omega,h00,by omega,h11,by omega,fits,by omega,h10,by omega⟩
      · exact ⟨0,0,n01,-d-n01,by omega,h00,by omega,h11,h01,by omega,by omega,by omega,by omega⟩
```

### `FRT.Continuation.EndogenousDynamics.robust_envelope`

Questions S17 · Lean log verified · [L51–63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L51-L63)

```lean
theorem robust_envelope (scale bound : Nat) (gain shock distance : Nat → Nat)
    (positive : 0 < scale) (initial : distance 0 ≤ bound)
    (step : ∀ t, scale * distance (t+1) ≤ gain t * distance t + shock t)
    (budget : ∀ t, gain t * bound + shock t ≤ scale * bound) :
    ∀ t, distance t ≤ bound := by
  intro t
  induction t with
  | zero => exact initial
  | succ t ih =>
    have mul := Nat.mul_le_mul_left (gain t) ih
    have next : scale * distance (t+1) ≤ scale * bound := by
      exact Nat.le_trans (step t) (Nat.le_trans (Nat.add_le_add_right mul _) (budget t))
    exact (Nat.mul_le_mul_left_iff positive).mp next
```

### `FRT.Continuation.EndogenousDynamics.refusal_joint_invariant`

Questions A03 · Lean log verified · [L72–73](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L72-L73)

```lean
theorem refusal_joint_invariant {X J : Type} (r : X → X) (u : J → J) (x : X) (j : J) :
    (refusalStep r u false x j).2 = j := rfl
```

### `FRT.Continuation.EndogenousDynamics.refusal_can_transform_local`

Questions A03 · Lean log verified · [L75–76](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EndogenousDynamics.lean#L75-L76)

```lean
theorem refusal_can_transform_local :
    refusalStep not not false false false = (true,false) := rfl
```

## Research/EvaluatorDynamics.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean) · blob `e530eff99a2db79fb975a83c8d4f08b363b76bb1`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L3) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L8) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L12) · [L19](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L19) · [L22](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L22) · [L25](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L25) · [L87](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L87)

### `FRT.Continuation.mechanisms_choice_equivalent`

Questions P07, O01 · Lean log verified · [L58–61](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L58-L61)

```lean
theorem mechanisms_choice_equivalent (d : Bool) (signals : List Bool) :
    evalTrace learn selectedAct ⟨d, true⟩ signals =
      evalTrace transform selectedAct ⟨d, true⟩ signals := by
  rw [learning_choice_trace, transformation_choice_trace _ _ rfl]
```

### `FRT.Continuation.anchor_distinguishes`

Questions P07 · Lean log verified · [L82–85](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/EvaluatorDynamics.lean#L82-L85)

```lean
theorem anchor_distinguishes (d : Bool) :
    evalTrace learn EvalState.desired ⟨d, true⟩ [!d] ≠
      evalTrace transform EvalState.desired ⟨d, true⟩ [!d] := by
  cases d <;> decide
```

## Research/Evaluators.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean) · blob `376939b7d84ff3956bf108add0858e62471e2e0f`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L3) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L9) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L11) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L14) · [L17](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L17) · [L36](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L36) · [L81](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L81) · [L105](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L105) · [L115](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L115)

### `FRT.Continuation.every_choice_has_fixed_evaluator`

Questions P07 · Lean log verified · [L83–85](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L83-L85)

```lean
theorem every_choice_has_fixed_evaluator (desired act : Bool) :
    StrictChoice desired act 1 (beliefFor desired act) := by
  cases desired <;> cases act <;> decide
```

### `FRT.Continuation.every_choice_has_fixed_belief`

Questions P07 · Lean log verified · [L87–88](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Evaluators.lean#L87-L88)

```lean
theorem every_choice_has_fixed_belief (act : Bool) :
    StrictChoice act act 1 1 := by cases act <;> decide
```

## Research/Heterogeneous.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean) · blob `7b6bf7a097c50e8495d5acb96dc6f758793c0da2`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L3) · [L8](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L8) · [L61](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L61)

### `FRT.Continuation.Probabilistic.moment_gap`

Questions P13 · Lean log verified · [L12–17](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L12-L17)

```lean
theorem moment_gap (a b x d : Nat) :
    moment a b x (x+d) 0 * moment a b x (x+d) 2 =
      moment a b x (x+d) 1 * moment a b x (x+d) 1 + a*b*d*d := by
  simp only [moment, Nat.pow_zero, Nat.pow_succ, Nat.mul_one,
    Nat.mul_add, Nat.add_mul]
  ac_rfl
```

### `FRT.Continuation.Probabilistic.distinct_rates_strict`

Questions P13 · Lean log verified · [L19–24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L19-L24)

```lean
theorem distinct_rates_strict (a b x d : Nat) (ha : 0 < a) (hb : 0 < b) (hd : 0 < d) :
    moment a b x (x+d) 1 * moment a b x (x+d) 1 <
      moment a b x (x+d) 0 * moment a b x (x+d) 2 := by
  rw [moment_gap]
  have pos := Nat.mul_pos (Nat.mul_pos (Nat.mul_pos ha hb) hd) hd
  omega
```

### `FRT.Continuation.Probabilistic.drift_retention_bounds`

Questions P20 · Lean log verified · [L41–49](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L41-L49)

```lean
theorem drift_retention_bounds (g₀ g₁ c r lo hi scale : Nat)
    (lower : lo*g₀ ≤ scale*g₁) (upper : scale*g₁ ≤ hi*g₀) :
    lo*(g₀*c*c)*r ≤ scale*(g₁*c*c*r) ∧
      scale*(g₁*c*c*r) ≤ hi*(g₀*c*c)*r := by
  constructor
  · have h := Nat.mul_le_mul_right (c*c*r) lower
    simpa only [Nat.mul_assoc] using h
  · have h := Nat.mul_le_mul_right (c*c*r) upper
    simpa only [Nat.mul_assoc] using h
```

### `FRT.Continuation.Probabilistic.drifting_channel_counterexample`

Questions P20 · Lean log verified · [L55–59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Heterogeneous.lean#L55-L59)

```lean
theorem drifting_channel_counterexample :
    5*3*3*5 = 9*5*5 ∧
    25*3*3*2*10 = 36*5*5*5 ∧
    125*3*3*2*2*20 = 144*5*5*5*5 ∧
    1*5 ≠ 3*2 := by decide
```
