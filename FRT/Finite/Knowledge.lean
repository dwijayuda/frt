import FRT.Epistemic.Knowledge

namespace FRT

/-- A finite enumeration is complete even when its type is empty. Duplicates are immaterial. -/
structure Enumeration (H : Type u) where
  entries : List H
  complete : ∀ h, h ∈ entries

namespace Information

variable {A : Type u} {H : Type v} {O : Type w}

/-- Decides one knowledge modality for an executable valuation on enumerated histories. -/
def checkKnowledge (M : Information A H O) (worlds : Enumeration H)
    (i : A) (t : Time) (p : H → Prop) (h : H)
    [DecidablePred M.admissible] [DecidableEq O] [DecidablePred p] : Bool :=
  worlds.entries.all fun k =>
    decide (M.admissible k → M.observe i t h = M.observe i t k → p k)

theorem checkKnowledge_iff (M : Information A H O) (worlds : Enumeration H)
    (i : A) (t : Time) (p : H → Prop) (h : H)
    [DecidablePred M.admissible] [DecidableEq O] [DecidablePred p] :
    M.checkKnowledge worlds i t p h = true ↔ M.Knows i t p h := by
  unfold checkKnowledge Knows SameRecord
  rw [List.all_eq_true]
  constructor
  · intro checked k
    exact of_decide_eq_true (checked k (worlds.complete k))
  · intro known k _
    exact decide_eq_true (known k)

end Information
end FRT
