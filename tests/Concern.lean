import FRT
import Lean.Data.Json

open FRT.Continuation.Concern
open Lean

def fixture (prior : Interval) (before after : List Response) (drift : Nat) : Json :=
  let encode (records : List Response) :=
    toJson (records.map (fun r => Json.arr #[toJson r.cost, toJson r.helped]))
  Json.mkObj [
    ("prior", toJson prior),
    ("before", encode before),
    ("after", encode after),
    ("drift", toJson drift),
    ("sharp", toJson (responseBounds (scoreBounds prior before) (scoreBounds prior after) drift))]

def main : IO Unit := do
  let before : List Response := [⟨2, true⟩, ⟨3, false⟩]
  let after : List Response := [⟨5, true⟩, ⟨6, false⟩]
  IO.println (toJson [
    fixture (0, 9) before after 0,
    fixture (0, 9) before after 1,
    fixture (0, 9) before after 2,
    fixture (0, 9) after before 2,
    fixture (0, 9) [⟨4, true⟩, ⟨4, false⟩] before 0,
    fixture (0, 9) [⟨5, true⟩, ⟨4, false⟩] after 2,
    fixture (-2, 3) [] [] 3,
    fixture (0, -1) [] [] 0]).compress
