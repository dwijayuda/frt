import FRT
import Lean.Data.Json

open FRT.Continuation.PersistenceExit
open Lean

def study : List Observation :=
  List.replicate 10 ⟨true, false, true⟩ ++
  List.replicate 5 ⟨true, true, true⟩ ++
  List.replicate 50 ⟨true, true, false⟩ ++
  List.replicate 20 ⟨true, false, false⟩ ++
  List.replicate 15 ⟨false, false, false⟩

def fixture (observations : List Observation) : Json := Json.mkObj [
  ("observations", toJson (observations.map (fun o =>
    [o.feasibleLeft, o.feasibleRight, o.moved]))),
  ("valid", toJson (observations.all Observation.valid)),
  ("upper", toJson (additionCap observations))]

def main : IO Unit := do
  let cases := [[], [⟨false, false, true⟩], [⟨false, true, false⟩],
    [⟨true, true, true⟩, ⟨false, true, true⟩], study]
  IO.println (toJson (cases.map fixture)).compress
