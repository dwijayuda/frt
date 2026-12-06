import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.HorizonExample

example : (kernel true).canHorizon false worlds actions goal 0 = false := by decide
example : (kernel true).canHorizon false [] actions goal 0 = false := by decide
example : (kernel true).canHorizon false worlds [] goal 2 = false := by decide
example : (kernel true).canHorizon false worlds [.ask, .left] goal 2 = false := by decide
example : (kernel true).canHorizon false (worlds ++ worlds) actions goal 2 = true := by decide
example : (kernel true).canHorizon false worlds actions goal 3 = false := by decide
example : (kernel true).horizonPolicy false worlds actions goal 2 [0] = some .ask := by decide
example : (kernel true).horizonPolicy false worlds actions goal 2 [0, 1] = some .left := by decide
example : (kernel true).horizonPolicy false worlds actions goal 2 [0, 2] = some .right := by decide
example : (kernel true).horizonPolicy false worlds actions goal 2 [0, 2, 2] = none := by decide

private def revoked := submit (start false) true (.revoke true ())
example : (kernel true).canHorizon false [revoked, start true] actions goal 2 = false := by decide

private def label : Option Action → String
  | none => "none"
  | some .ask => "ask"
  | some .left => "left"
  | some .right => "right"

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("informative", Lean.toJson ((List.range 4).map fun n =>
      (kernel true).canHorizon false worlds actions goal n)),
    ("blind", Lean.toJson ((List.range 4).map fun n =>
      (kernel false).canHorizon false worlds actions goal n)),
    ("policy", Lean.toJson ([[0], [0, 1], [0, 2], [0, 2, 2]].map fun h =>
      label ((kernel true).horizonPolicy false worlds actions goal 2 h))),
    ("revoked", Lean.toJson ((kernel true).canHorizon false [revoked, start true] actions goal 2)),
    ("empty_worlds", Lean.toJson ((kernel true).canHorizon false [] actions goal 0)),
    ("incomplete_actions", Lean.toJson ((kernel true).canHorizon false worlds [.ask, .left] goal 2))]
