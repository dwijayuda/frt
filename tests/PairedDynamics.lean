import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT
open FRT.Continuation

example : Identified (Paired.Consistent 100 50 50) BinaryTable.mismatches 0 :=
  Paired.lower_attainable 100 50 50 (by decide) (by decide)
example : Identified (Paired.Consistent 100 50 50) BinaryTable.mismatches 100 :=
  Paired.upper_attainable 100 50 50 (by decide) (by decide)
example : ¬ Identified (Paired.Consistent 100 50 50) BinaryTable.mismatches 1 := by
  intro fits
  obtain ⟨k, _, _, eq⟩ := (Paired.changes_iff_overlap 100 50 50 1).mp fits
  omega

example : Identified (Paired.MarginalIntervals 100 20 30 50 60) BinaryTable.mismatches 20 :=
  Paired.minimum_change_attainable 100 20 30 50 60 (by decide) (by decide) (by decide) (by decide)
example : Identified (Paired.MarginalIntervals 100 20 40 30 60) BinaryTable.mismatches 0 :=
  Paired.minimum_change_attainable 100 20 40 30 60 (by decide) (by decide) (by decide) (by decide)

private def signals := [false, true, true, false]
private def initial : EvalState := ⟨false,true⟩

example : evalTrace learn selectedAct initial signals = [false,true,true,false] := by decide
example : evalTrace transform selectedAct initial signals = [false,true,true,false] := by decide
example : evalTrace learn EvalState.desired initial signals = [false,false,false,false] := by decide
example : evalTrace transform EvalState.desired initial signals = [false,true,true,false] := by decide

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("choices_learning", Lean.toJson (evalTrace learn selectedAct initial signals)),
    ("choices_transforming", Lean.toJson (evalTrace transform selectedAct initial signals)),
    ("anchor_learning", Lean.toJson (evalTrace learn EvalState.desired initial signals)),
    ("anchor_transforming", Lean.toJson (evalTrace transform EvalState.desired initial signals))]
