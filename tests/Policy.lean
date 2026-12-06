import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.PolicyExample

example : ¬ kernel.RobustPolicy false possible goal 1 :=
  fun policy => coarse_has_no_uniform ((kernel.robust_policy_one_iff_uniform false possible goal).mp policy)
example : kernel.RobustPolicy true possible goal 1 :=
  (kernel.robust_policy_one_iff_uniform true possible goal).mpr fine_has_uniform

example : kernel.allowed (session false) false = true := by decide
example : kernel.allowed (session false) true = false := by decide
example : kernel.allowed (session true) false = false := by decide
example : kernel.allowed (session true) true = true := by decide

example : kernel.allowed (submit (session true) true (.revoke true ())) true = false := by decide

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("coarse_observations", Lean.toJson [kernel.observe false false, kernel.observe false true]),
    ("fine_observations", Lean.toJson [kernel.observe true false, kernel.observe true true]),
    ("allowed_matrix", Lean.toJson ([false, true].map fun x =>
      [kernel.allowed (session x) false, kernel.allowed (session x) true])),
    ("revoked", Lean.toJson (kernel.allowed (submit (session true) true (.revoke true ())) true))]
