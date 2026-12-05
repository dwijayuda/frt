import FRT.Research.Preference

namespace FRT.Continuation

/-- A feasible jointly acceptable plan in a particular model. Neither optimality nor probability
    is implicit in existence. -/
def Compatible {Plan : Type u} (feasible acceptable : Plan → Prop) : Prop :=
  ∃ p, feasible p ∧ acceptable p

/-- A single plan must work in every admissible model, not merely one plan per model. -/
def RobustlyCompatible {Model : Type u} {Plan : Type v}
    (admissible : Model → Prop) (feasible acceptable : Model → Plan → Prop) : Prop :=
  ∃ p, RobustEndorsement admissible (fun m q => feasible m q ∧ acceptable m q) p

theorem robust_compatibility_implies_each {Model : Type u} {Plan : Type v}
    {admissible : Model → Prop} {feasible acceptable : Model → Plan → Prop}
    (h : RobustlyCompatible admissible feasible acceptable) {m : Model}
    (hm : admissible m) : Compatible (feasible m) (acceptable m) := by
  obtain ⟨p, robust⟩ := h
  exact ⟨p, robust.2 m hm⟩

/-- Every world has a feasible acceptable choice, but no one choice works in all worlds. -/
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

/-- Two structural models share the observed outcome under action false; they can disagree under
    the unrealized action true. The model bit is not accessible to the observer. -/
def alternativeOutcome (model action : Bool) : Bool := action && model

theorem counterfactual_not_identified :
    ¬ ∃ decode : Bool → Bool, ∀ m : Bool,
      decode (alternativeOutcome m false) = alternativeOutcome m true := by
  rintro ⟨decode, correct⟩
  have h₀ := correct false
  have h₁ := correct true
  change decode false = false at h₀
  change decode false = true at h₁
  exact Bool.noConfusion (h₀.symm.trans h₁)

theorem failed_actual_can_have_acceptable_alternative :
    alternativeOutcome true false = false ∧
    Compatible (fun _ : Bool => True) (fun a => alternativeOutcome true a = true) :=
  ⟨rfl, ⟨true, trivial, rfl⟩⟩

theorem failed_actual_can_have_no_acceptable_alternative :
    alternativeOutcome false false = false ∧
    ¬ Compatible (fun _ : Bool => True) (fun a => alternativeOutcome false a = true) := by
  refine ⟨rfl, ?_⟩
  rintro ⟨a, _, good⟩
  cases a <;> contradiction

end FRT.Continuation
