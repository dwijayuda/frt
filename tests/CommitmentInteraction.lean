import FRT.Research.CommitmentInteraction
import Lean.Data.Json

open FRT.Continuation.CommitmentInteraction
open Lean

def fixture (records : List Observation) : Json :=
  Json.mkObj [
    ("records", toJson (records.map (fun o => [o.baseline, o.accessOnly, o.optionOnly, o.both]))),
    ("bounds", toJson ((cohortBounds records).map (fun (lo, hi) => [lo, hi])))]

def main : IO Unit := do
  let ambiguous : Observation := ⟨false, none, false, true⟩
  let negative : Observation := ⟨false, true, false, false⟩
  let positive : Observation := ⟨false, false, false, true⟩
  let impossible : Observation := ⟨true, false, none, none⟩
  let cases := allObservations.map (fun o => [o]) ++
    [[], [ambiguous, negative], [ambiguous, negative, positive], [ambiguous, impossible]]
  IO.println (toJson (cases.map fixture)).compress
