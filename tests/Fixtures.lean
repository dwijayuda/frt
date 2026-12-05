import FRT
import Lean.Data.Json

set_option warningAsError true

open FRT FRT.Examples

private def pair (p : Bool × Bool) : Lean.Json := Lean.toJson [p.1, p.2]

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("attraction", pair attractionChecks),
    ("mutual_knowledge", pair mutualChecks),
    ("selective_disclosure", pair disclosureChecks),
    ("order", pair pathOutcomes),
    ("mechanisms", pair mechanismChecks)]
