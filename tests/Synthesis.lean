import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.PolicyExample

private def worlds : List (Session Bool Bool Unit) := [session false, session true]
private def actions : List Bool := [false, true]

example : kernel.canSynthesize false worlds actions id = false := by decide
example : kernel.canSynthesize true worlds actions id = true := by decide
example : kernel.canSynthesize true [] actions id = false := by decide
example : kernel.canSynthesize true worlds [] id = false := by decide
example : kernel.canSynthesize true worlds [false] id = false := by decide
example : kernel.canSynthesize true (worlds ++ worlds) actions id = true := by decide
example : kernel.synthesizeCell false worlds actions id false = none := by decide
example : kernel.synthesizeCell true worlds actions id false = some false := by decide
example : kernel.synthesizeCell true worlds actions id true = some true := by decide

example : kernel.UniformOneStep true (fun s => s ∈ worlds) (fun x => id x = true) :=
  (kernel.canSynthesize_iff_uniform true worlds actions id (by intro a; cases a <;> decide)).mp
    (by decide)

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("coarse", Lean.toJson (kernel.canSynthesize false worlds actions id)),
    ("fine", Lean.toJson (kernel.canSynthesize true worlds actions id)),
    ("empty_worlds", Lean.toJson (kernel.canSynthesize true [] actions id)),
    ("empty_actions", Lean.toJson (kernel.canSynthesize true worlds [] id)),
    ("incomplete_actions", Lean.toJson (kernel.canSynthesize true worlds [false] id)),
    ("fine_policy", Lean.toJson ([false, true].map fun o =>
      kernel.synthesizeCell true worlds actions id o))]
