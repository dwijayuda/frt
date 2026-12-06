import FRT.Core.Transition
import FRT.Measurement.Partial

namespace FRT.Continuation

/-- Reflexive and transitive preference; totality is deliberately not required. -/
structure Preference (X : Type u) where
  weak : X → X → Prop
  reflexive : ∀ x, weak x x
  transitive : ∀ {x y z}, weak x y → weak y z → weak x z

def Best {X : Type u} (p : X → X → Prop) (menu : X → Prop) (x : X) : Prop :=
  menu x ∧ ∀ y, menu y → p x y

/-- A uniquely strictly best feasible alternative, a stronger assumption than choice alone. -/
def StrictBest {X : Type u} (p : X → X → Prop) (menu : X → Prop) (x : X) : Prop :=
  menu x ∧ ∀ y, menu y → y ≠ x → Strict p x y

theorem choice_reversal_reveals_strict_reversal {X : Type u}
    {before after : X → X → Prop} {m₀ m₁ : X → Prop} {x y : X}
    (different : x ≠ y) (first : StrictBest before m₀ x)
    (second : StrictBest after m₁ y) (yAvailable : m₀ y) (xAvailable : m₁ x) :
    Strict before x y ∧ Strict after y x :=
  ⟨first.2 y yAvailable (Ne.symm different), second.2 x xAvailable different⟩

theorem choice_reversal_excludes_invariant {X : Type u}
    {before after : X → X → Prop} {m₀ m₁ : X → Prop} {x y : X}
    (different : x ≠ y) (first : StrictBest before m₀ x)
    (second : StrictBest after m₁ y) (yAvailable : m₀ y) (xAvailable : m₁ x) :
    ¬ (∀ a b, before a b ↔ after a b) := by
  intro invariant
  have reversed := choice_reversal_reveals_strict_reversal different first second yAvailable xAvailable
  exact reversed.1.2 ((invariant y x).mpr reversed.2.1)

/-- Mere best-choice observations can switch even under invariant tied preferences. -/
theorem tied_choices_do_not_reveal_change :
    Best (fun (_ _ : Bool) => True) (fun _ => True) false ∧
    Best (fun (_ _ : Bool) => True) (fun _ => True) true :=
  ⟨⟨trivial, fun _ _ => trivial⟩, ⟨trivial, fun _ _ => trivial⟩⟩

/-- A fixed strict ranking can yield changed choices when feasible alternatives change. -/
theorem menu_changes_do_not_reveal_change :
    StrictBest (fun (x y : Bool) => x = y ∨ x = false) (fun x => x = false) false ∧
    StrictBest (fun (x y : Bool) => x = y ∨ x = false) (fun x => x = true) true := by
  constructor
  · refine ⟨rfl, ?_⟩
    intro y available distinct
    exact False.elim (distinct available)
  · refine ⟨rfl, ?_⟩
    intro y available distinct
    exact False.elim (distinct available)

/-- A commitment is a declared plan, not proof that its execution is authorized. -/
structure Commitment (Plan : Type u) where
  declared : Plan

/-- Evaluate a plan using a specified evaluator at a specified time. -/
def Endorses {Plan : Type u} (acceptable : Nat → Plan → Prop)
    (time : Nat) (c : Commitment Plan) : Prop :=
  acceptable time c.declared

theorem endorsement_can_reverse :
    ∃ (acceptable : Nat → Bool → Prop) (c : Commitment Bool),
      Endorses acceptable 0 c ∧ ¬ Endorses acceptable 1 c := by
  refine ⟨fun t p => p = (t == 0), ⟨true⟩, ?_, ?_⟩
  · rfl
  · change ¬ (true = false)
    decide

/-- Robust endorsement requires at least one admissible evaluator and acceptance by all. -/
def RobustEndorsement {Model : Type u} {Plan : Type v}
    (admissible : Model → Prop) (accepts : Model → Plan → Prop) (plan : Plan) : Prop :=
  (∃ m, admissible m) ∧ ∀ m, admissible m → accepts m plan

theorem robust_endorsement_refines {Model : Type u} {Plan : Type v}
    {strong weak : Model → Prop} {accepts : Model → Plan → Prop} {plan : Plan}
    (refines : ∀ m, strong m → weak m) (nonempty : ∃ m, strong m)
    (robust : RobustEndorsement weak accepts plan) :
    RobustEndorsement strong accepts plan :=
  ⟨nonempty, fun m hm => robust.2 m (refines m hm)⟩

theorem incompatible_evaluators_no_robust_endorsement {Model : Type u} {Plan : Type v}
    {admissible : Model → Prop} {accepts : Model → Plan → Prop} {p : Plan}
    {m₀ m₁ : Model} (h₀ : admissible m₀) (h₁ : admissible m₁)
    (conflict : accepts m₀ p → ¬ accepts m₁ p) :
    ¬ RobustEndorsement admissible accepts p := by
  intro robust
  exact conflict (robust.2 m₀ h₀) (robust.2 m₁ h₁)

end FRT.Continuation
