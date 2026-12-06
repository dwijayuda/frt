import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.HorizonExample

example : (kernel true).canWithin false worlds actions goal 2 = true := by decide
example : (kernel true).canWithin false worlds actions goal 3 = true := by decide
example : (kernel false).canWithin false worlds actions goal 3 = false := by decide
example : (kernel true).canWithin false [] actions goal 3 = false := by decide
example : (kernel true).RobustStopping false worlds (fun w => goal w = true) 3 :=
  ((kernel true).canWithin_iff_robustStopping false worlds actions goal 3 complete_actions).mp (by decide)

-- One initial observation already satisfies the goal; the other needs a step.
private def mixed : List (Session World Bool Unit) :=
  [⟨⟨false, true, true⟩, (start false).auth⟩, ⟨⟨true, true, false⟩, (start true).auth⟩]
example : (kernel true).canHorizon false mixed actions goal 0 = false := by decide
example : (kernel true).canHorizon false mixed actions goal 1 = false := by decide
example : (kernel true).canWithin false mixed actions goal 1 = true := by decide
example : (kernel true).withinPolicy false mixed actions goal 1 [1] = none := by decide
example : (kernel true).withinPolicy false mixed actions goal 1 [2] = some .right := by decide

private def ready := (kernel true).attempt (start true) .ask
example : (kernel true).allowed ready .right = true := by decide
example : let current := submit ready true (.revoke true ())
    (if (kernel true).allowed current .right then some ((kernel true).attempt current .right) else none) = none :=
  (kernel true).revoke_at_execution_aborts ready .right true (by decide)

private def tag : RelationalKernel.Decision Action → String
  | .inconsistent => "inconsistent"
  | .achieved => "achieved"
  | .noPlan => "noPlan"
  | .propose .ask => "ask"
  | .propose .left => "left"
  | .propose .right => "right"

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("bounded", Lean.toJson ((List.range 5).map fun n =>
      (kernel true).canWithin false worlds actions goal n)),
    ("mixed_exact", Lean.toJson ((List.range 2).map fun n =>
      (kernel true).canHorizon false mixed actions goal n)),
    ("mixed_within", Lean.toJson ((kernel true).canWithin false mixed actions goal 1)),
    ("decisions", Lean.toJson [
      tag ((kernel true).decideWithinCell false [] actions goal 2),
      tag ((kernel true).decideWithinCell false worlds actions goal 0),
      tag ((kernel true).decideWithinCell false worlds actions goal 2),
      tag ((kernel true).decideWithinCell false ((kernel true).observationCell false mixed 1) actions goal 1)]),
    ("withdrawal", Lean.toJson ((kernel true).allowed (submit ready true (.revoke true ())) .right))]
