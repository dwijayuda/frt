import FRT.Core.Transition

namespace FRT.Preference

/-- The declared behavioral rule: the selected item is strictly ahead of every other feasible item. -/
def StrictSelection {X : Type u} (ranking : X → X → Prop) (menu : X → Prop) (chosen : X) : Prop :=
  menu chosen ∧ ∀ other, menu other → other ≠ chosen → Strict ranking chosen other

/-- Opposite strict selections from a shared menu witness a reversal on that comparison. -/
theorem opposite_selections_reverse {X : Type u} {first after : X → X → Prop}
    {menu : X → Prop} {a b : X} (distinct : a ≠ b)
    (beforeChoice : StrictSelection first menu a) (afterChoice : StrictSelection after menu b) :
    Strict first a b ∧ Strict after b a :=
  ⟨beforeChoice.2 b afterChoice.1 (Ne.symm distinct), afterChoice.2 a beforeChoice.1 distinct⟩

/-- Opposite selections need not imply reversal if feasibility changes. -/
theorem changed_menu_same_ranking (ranking : Bool → Bool → Prop) :
    StrictSelection ranking (· = false) false ∧
      StrictSelection ranking (· = true) true :=
  ⟨⟨rfl, fun _ feasible different => False.elim (different feasible)⟩,
   ⟨rfl, fun _ feasible different => False.elim (different feasible)⟩⟩

/-- A choice observation can remain absent until a menu is supplied. -/
def observeSingleChoice (favorite : Bool) (offered : Bool) : Option Bool :=
  if offered then some favorite else none

/-- Discovering a fixed preference and transforming a preference can agree on both choice records. -/
theorem hidden_preference_change :
    observeSingleChoice true false = observeSingleChoice false false ∧
      observeSingleChoice true true = observeSingleChoice true true ∧ false ≠ true := by
  decide

end FRT.Preference
