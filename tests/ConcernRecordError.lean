import FRT
import Lean.Data.Json

open FRT.Continuation.Concern
open Lean

def fixture (prior : Interval) (before after : List Response) (budget drift : Nat) : Json :=
  let encode (records : List Response) :=
    toJson (records.map (fun r => Json.arr #[toJson r.cost, toJson r.helped]))
  Json.mkObj [
    ("prior", toJson prior),
    ("before", encode before),
    ("after", encode after),
    ("budget", toJson budget),
    ("drift", toJson drift),
    ("sharp", toJson (responsesWithErrors prior before after budget drift))]

def main : IO Unit := do
  let conflicting : List Response := [⟨4, true⟩, ⟨0, false⟩]
  let anchored : List Response := [⟨2, true⟩, ⟨2, false⟩]
  IO.println (toJson [
    fixture (0, 4) conflicting anchored 0 0,
    fixture (0, 4) conflicting anchored 1 0,
    fixture (0, 4) conflicting anchored 1 1,
    fixture (0, 4) conflicting anchored 1 2,
    fixture (0, 4) conflicting conflicting 1 0,
    fixture (0, 4) conflicting conflicting 2 0,
    fixture (1, 0) [] [] 1 2,
    fixture (-3, -2) [⟨-2, false⟩, ⟨-2, true⟩] [] 1 0,
    fixture (-1000000000, 1000000000) [⟨1000000000, true⟩, ⟨-1000000000, false⟩]
      [⟨0, true⟩, ⟨0, false⟩] 1 0]).compress
