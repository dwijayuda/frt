import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.UnifiedExample

example : kernel.allowed initial true = false := by decide
example : kernel.allowed bothGranted true = true := by decide
example : kernel.allowed forged true = false := by decide
example : kernel.allowed rejoined true = false := by decide
example : kernel.allowed restored true = true := by decide
example : (kernel.attempt forged true).world.count = 1 := by decide
example : (kernel.attempt restored true).world.count = 2 := by decide
example : ¬ kernel.RobustPlan (fun s => s = initial) (fun w => w.count = 1) [true] :=
  kernel.no_robust_plan_with_blocked_first (s := initial) rfl (by decide)

private def trace : List (SessionEvent Bool Bool Bool) :=
  [.control false (.grant true true), .propose true, .control true (.exit true),
   .control true (.rejoin true), .propose true]

example : (kernel.replay withdrawn trace).world.count = 1 := by decide
example : (kernel.replay withdrawn trace).auth.granted true true = false := by decide

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("authorization", Lean.toJson ([initial, bothGranted, changed, withdrawn, forged, rejoined, restored].map
      fun s => kernel.allowed s true)),
    ("world_count", Lean.toJson ([initial, bothGranted, changed, withdrawn, forged, rejoined, restored,
      kernel.attempt restored true].map fun s => s.world.count)),
    ("preference_commitment", Lean.toJson [changed.world.preferenceA, changed.world.committedA]),
    ("denied_trace", Lean.toJson [(kernel.replay withdrawn trace).world.count,
      if (kernel.replay withdrawn trace).auth.granted true true then 1 else 0])]
