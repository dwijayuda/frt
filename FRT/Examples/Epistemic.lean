import FRT.Finite.Knowledge
import FRT.Theorems.Identifiability

namespace FRT.Examples

def worlds : Enumeration (Fin 3) :=
  ⟨[0, 1, 2], by decide⟩

def attraction (i : Bool) (h : Fin 3) : Prop := h ≠ (if i then 1 else 2)

instance (i : Bool) : DecidablePred (attraction i) :=
  fun h => inferInstanceAs (Decidable (h ≠ (if i then 1 else 2)))

def mutualAttraction (h : Fin 3) : Prop := attraction false h ∧ attraction true h

instance : DecidablePred mutualAttraction :=
  fun h => inferInstanceAs (Decidable (attraction false h ∧ attraction true h))

/-- Each participant observes their own attraction in this example. -/
def attractionModel : Information Bool (Fin 3) Bool :=
  ⟨fun _ => True, fun i _ h => decide (attraction i h)⟩

instance : DecidablePred attractionModel.admissible := fun _ => isTrue trivial

def attractionChecks : Bool × Bool :=
  (attractionModel.checkKnowledge worlds false 0 mutualAttraction 0,
   attractionModel.checkKnowledge worlds true 0 mutualAttraction 0)

theorem mutual_attraction_without_knowledge :
    mutualAttraction 0 ∧ ∀ i, ¬ attractionModel.Knows i 0 mutualAttraction 0 := by
  refine ⟨by decide, ?_⟩
  intro i known
  cases i
  · exact (by decide : ¬ mutualAttraction 1) (known 1 trivial rfl)
  · exact (by decide : ¬ mutualAttraction 2) (known 2 trivial rfl)

/-- At world 0 Alice can reach 1, and Bob can go from 1 to 2. -/
def commonModel : Information Bool (Fin 3) Bool :=
  ⟨fun _ => True, fun i _ h => decide (h = (if i then 0 else 2))⟩

instance : DecidablePred commonModel.admissible := fun _ => isTrue trivial

def group (_ : Bool) : Prop := True

def beforeLast (h : Fin 3) : Prop := h ≠ 2

instance : DecidablePred beforeLast := fun h => inferInstanceAs (Decidable (h ≠ 2))

def mutualChecks : Bool × Bool :=
  (commonModel.checkKnowledge worlds false 0 beforeLast 0,
   commonModel.checkKnowledge worlds true 0 beforeLast 0)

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

theorem attraction_not_identifiable :
    ¬ ∃ decode : Image (attractionModel.observe false 0) → Bool,
      ∀ h, decode (toImage (attractionModel.observe false 0) h) = decide (mutualAttraction h) := by
  apply no_image_decoder (h := (0 : Fin 3)) (k := 1)
  · rfl
  · decide

end FRT.Examples
