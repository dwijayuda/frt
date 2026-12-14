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

def selectiveFixture (plans : List SelectiveOpening) : Json := Json.mkObj [
  ("plans", toJson (plans.map (fun o =>
    [o.observed.feasibleLeft, o.observed.feasibleRight, o.observed.moved,
      o.feasibleLeftAfter, o.feasibleRightAfter]))),
  ("valid", toJson (plans.all SelectiveOpening.valid)),
  ("upper", toJson ((plans.map fun o => o.canAddMove.toNat).sum))]

def selectiveCases : List (List SelectiveOpening) :=
  let bits := [false, true]
  let singles : List (List SelectiveOpening) :=
    bits.flatMap fun left => bits.flatMap fun right => bits.flatMap fun moved =>
      bits.flatMap fun leftAfter => bits.map fun rightAfter =>
        [⟨⟨left, right, moved⟩, leftAfter, rightAfter⟩]
  let studio : List SelectiveOpening :=
    [⟨⟨false, false, false⟩, false, false⟩, ⟨⟨true, false, false⟩, true, true⟩,
      ⟨⟨true, false, true⟩, true, false⟩]
  [] :: singles ++ [studio]

def fixture (observations : List Observation) (selective : List (List SelectiveOpening) := []) : Json := Json.mkObj [
  ("observations", toJson (observations.map (fun o =>
    [o.feasibleLeft, o.feasibleRight, o.moved]))),
  ("valid", toJson (observations.all Observation.valid)),
  ("upper", toJson (additionCap observations)),
  ("selective", toJson (selective.map selectiveFixture))]

def main : IO Unit := do
  let cases := [[⟨false, false, true⟩], [⟨false, true, false⟩],
    [⟨true, true, true⟩, ⟨false, true, true⟩], study]
  IO.println (toJson (fixture [] selectiveCases :: cases.map (fun c => fixture c))).compress
