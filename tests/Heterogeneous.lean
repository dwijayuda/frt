import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT.Continuation.Probabilistic

private def start : PairMass := ⟨0,1,0,0⟩
private def asList (w : PairMass) : List Nat := [w.ff,w.ft,w.tf,w.tt]

example : moment 1 1 1 3 0 * moment 1 1 1 3 2 >
    moment 1 1 1 3 1 * moment 1 1 1 3 1 := distinct_rates_strict 1 1 1 2 (by decide) (by decide) (by decide)
example : (reciprocalStep 1 1 1 1 start).disagree = 2 := by decide
example : (reciprocalStep 1 0 1 0 start).tf = 1 := by decide
example : (reciprocalRun 1 0 1 0 start [(true,true),(true,true)]).ft = 1 := by decide
example : (reciprocalRun 1 1 1 1 start [(true,false),(true,true)]).disagree = 8 := by decide

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("moments", Lean.toJson ((List.range 4).map fun k => moment 1 1 1 3 k)),
    ("balanced", Lean.toJson (asList (reciprocalStep 1 1 1 1 start))),
    ("asymmetric", Lean.toJson (asList (reciprocalStep 2 1 1 3 start))),
    ("swap", Lean.toJson (asList (reciprocalStep 1 0 1 0 start))),
    ("refusal", Lean.toJson (asList (acceptedStep 1 1 1 1 start true false))),
    ("two_round", Lean.toJson (asList (reciprocalRun 1 1 1 1 start [(true,false),(true,true)]))),
    ("selected", Lean.toJson [nextObserved selectionExample (true,true) true (true,true),
      nextObserved selectionExample (true,true) true (true,false),
      nextObserved selectionExample (true,true) false (true,false)])]
