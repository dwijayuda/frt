import FRT

set_option warningAsError true

open FRT FRT.Examples

example : attractionChecks = (false, false) := by decide
example : mutualChecks = (true, true) := by decide

-- Inadmissible actual histories need not satisfy a proposition they "know".
private def emptyCell : Information Unit Bool Unit := ⟨fun _ => False, fun _ _ _ => ()⟩
example : emptyCell.Knows () 0 (fun _ => False) true := fun _ impossible _ => impossible

-- A decoder on an empty image can have an empty codomain, even with unreachable records.
private def emptyObserve : Empty → Unit := Empty.elim
private def emptyTarget : Empty → Empty := Empty.elim

example : ∃ decode : Image emptyObserve → Empty,
    ∀ h, decode (toImage emptyObserve h) = emptyTarget h :=
  (identifiable_iff_fiberConstant _ _).mpr (fun h => h.elim)

example : ¬ Nonempty (Unit → Empty) := fun ⟨decode⟩ => Empty.elim (decode ())

-- At an admissible actual world an excluded alternative does not block knowledge.
private def restricted : Information Unit Bool Unit := ⟨(· = true), fun _ _ _ => ()⟩
instance : DecidablePred restricted.admissible := fun h => inferInstanceAs (Decidable (h = true))
private def bits : Enumeration Bool := ⟨[false, true], by decide⟩
example : restricted.checkKnowledge bits () 0 (· = true) true = true := by decide

def main : IO Unit := do
  unless attractionChecks == (false, false) && mutualChecks == (true, true) do
    throw <| IO.userError "Epistemic fixture mismatch"
  IO.println "FRT epistemic checks passed."
