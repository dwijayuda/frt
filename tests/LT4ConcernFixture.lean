import FRT.Research.ConcernIdentification

set_option warningAsError true
open FRT.Continuation.Concern

/-- Executed CF03 finite rival scores; the two inequalities encode Response.compatible. -/
def main : IO Unit := do
  for gain in [false, true] do
    for zero in [false, true] do
      for direct in [true, false] do
        let m := if direct then gainOnly else matchingPrivateReturn
        let m := if zero then { m with privateReturn := fun _ => 0 } else m
        let s := m.score gain
        IO.println (String.intercalate "," ["CF03", toString gain, toString zero,
          if direct then "direct" else "private-return",
          toString (decide ((1 : Int) ≤ s)), toString (decide (s ≤ (1 : Int)))])
