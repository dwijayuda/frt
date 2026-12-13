import FRT.Research.PersistenceExit

set_option warningAsError true
open FRT.Continuation.RelationshipEpisodes

/-- A05: evaluate the accepted leave operation on its concrete live episode. -/
def main : IO Unit := do
  for feasible in [false, true] do
    let (s, moved) := FRT.Continuation.PersistenceExit.leave firstEpisode 1 feasible
    let phase : Nat := match s.phase with
      | none => 0
      | some false => 1
      | some true => 2
    IO.println (String.intercalate "," ["A05", toString feasible, toString s.closedThrough,
      toString phase, toString s.leftGrant, toString s.rightGrant, toString moved])
