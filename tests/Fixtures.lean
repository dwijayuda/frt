import FRT
import Lean.Data.Json

set_option warningAsError true

open FRT FRT.Examples

private def pair (p : Bool × Bool) : Lean.Json := Lean.toJson [p.1, p.2]

private def noisyTraceWeights : List Nat :=
  let channel : BinaryChannel := ⟨9, 1, by decide⟩
  let actions := [false, true]
  [channel.traceWeight (discovery.postStates false actions) [false, true],
   channel.traceWeight (transformation.postStates false actions) [false, true]]

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("attraction", pair attractionChecks),
    ("mutual_knowledge", pair mutualChecks),
    ("modal_nested", pair modalChecks),
    ("selective_disclosure", pair disclosureChecks),
    ("order", pair pathOutcomes),
    ("noisy_trace_weights", Lean.toJson noisyTraceWeights),
    ("mechanisms", pair mechanismChecks)]
