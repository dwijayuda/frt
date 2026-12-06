import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT.Continuation.Probabilistic

example : (evidenceRun 3 1 prior orderA).yes = 9 := by decide
example : (evidenceRun 3 1 prior orderA).no = 3 := by decide
example : (formationRun 1 1 initialEvaluator orderA).total = 8 := by decide
example : (formationRun 1 1 initialEvaluator orderB).total = 8 := by decide
example : choice (evidenceRun 3 1 prior [true,false]) true = none := by decide

private def asList (w : Mass) : List Nat := [w.yes,w.no]
private def path : List (Bool × Option Bool) := [(true,some true),(true,some true),(false,some false)]
example : selectionTraceMass 3 1 1 1 (reportedEvaluator .transformation) prior initialEvaluator path = 4 := by decide
example : selectionTraceMass 3 1 1 1 (reportedEvaluator .fixed) prior initialEvaluator path = 0 := by decide

example : (formationRun 2 3 initialEvaluator [false,true,false,true]).yes =
    (formationRun 2 3 initialEvaluator [true,false,false,true]).yes + 36 :=
  formation_swap_suffix_gain 2 3 initialEvaluator [false,true]

private def calibrated : FRT.BinaryMeasurement 10 := ⟨9,1,by decide,by decide⟩
private def lagGap (suffix : List Bool) : Nat :=
  let x := formationRun 1 1 initialEvaluator (false :: true :: suffix)
  let y := formationRun 1 1 initialEvaluator (true :: false :: suffix)
  FRT.natDistance (calibrated.report x.total x.yes) (calibrated.report y.total y.yes)

example : lagGap [] = 8 := by decide
example : lagGap [true] = 8 := by decide
example : lagGap [true,false] = 8 := by decide

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("beliefs", Lean.toJson ([orderA,orderB].map fun xs => asList (evidenceRun 3 1 prior xs))),
    ("evaluators", Lean.toJson ([orderA,orderB].map fun xs => asList (formationRun 1 1 initialEvaluator xs))),
    ("reported_true", Lean.toJson ([orderA,orderB].map fun xs =>
      selectionMass (reportedEvaluator .transformation) (evidenceRun 3 1 prior xs)
        (formationRun 1 1 initialEvaluator xs) (some true))),
    ("lag_gap_mass", Lean.toJson [lagGap [],lagGap [true],lagGap [true,false]]),
    ("path_mass", Lean.toJson [
      selectionTraceMass 3 1 1 1 (reportedEvaluator .fixed) prior initialEvaluator path,
      selectionTraceMass 3 1 1 1 (reportedEvaluator .transformation) prior initialEvaluator path,
      selectionTraceMass 3 1 1 1 (reportedEvaluator .reportingShift) prior initialEvaluator path])]
