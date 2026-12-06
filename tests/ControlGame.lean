import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.HorizonExample

private def read (s : Session World Bool Unit) : Nat := (kernel true).observe false s.world
private def withdrawal : List (ControlHistory Bool Unit) := [[(true, .revoke true ())]]
private def otherGrant : List (ControlHistory Bool Unit) := [[(false, .grant false ())]]

example : (kernel true).canControlWithin read worlds actions [] goal 2 = true := by decide
example : (kernel true).canControlWithin read worlds actions withdrawal goal 2 = false := by decide
example : (kernel true).canControlWithin read worlds actions withdrawal goal 3 = false := by decide
example : (kernel true).canControlWithin read worlds actions otherGrant goal 2 = true := by decide

example : ¬ (kernel true).RobustControl read worlds withdrawal (fun w => goal w = true) 2 := by
  intro robust
  have h := ((kernel true).canControlWithin_iff_robustControl read worlds actions withdrawal
    goal 2 complete_actions).mpr robust
  have no : (kernel true).canControlWithin read worlds actions withdrawal goal 2 = false := by decide
  exact Bool.noConfusion (no.symm.trans h)

private def ready := (kernel true).attempt (start true) .ask
private def done := (kernel true).attempt ready .right
private def withdrawnReady := submit ready true (.revoke true ())

-- If the goal is reached by the allowed action, later revocation does not undo
-- the task-state goal; it blocks subsequent permission, not past events.
example : (kernel true).canControlWithin read [ready] actions withdrawal goal 1 = true := by decide
example : (kernel true).canControlWithin read [done] actions withdrawal goal 0 = true := by decide
example : (kernel true).canControlWithin read [withdrawnReady] actions withdrawal goal 3 = false := by decide

-- Exogenous changes to authorization do not imply changes to the world.
example : (applyControls ready [(true, .exit true), (true, .rejoin true)]).world = ready.world :=
  applyControls_world_unchanged _ _

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("unchanged", Lean.toJson ((kernel true).canControlWithin read worlds actions [] goal 2)),
    ("withdrawal", Lean.toJson ((List.range 4).map fun n =>
      (kernel true).canControlWithin read worlds actions withdrawal goal n)),
    ("unrelated", Lean.toJson ((kernel true).canControlWithin read worlds actions otherGrant goal 2)),
    ("ready", Lean.toJson ((kernel true).canControlWithin read [ready] actions withdrawal goal 1)),
    ("already_done", Lean.toJson ((kernel true).canControlWithin read [done] actions withdrawal goal 0))]
