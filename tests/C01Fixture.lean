import FRT.Examples.Epistemic

set_option warningAsError true
open FRT FRT.Examples

/-- Executable export from the accepted Lean model; no new theorem or valuation. -/
def main : IO Unit := do
  for i in [false, true] do
    for h in worlds.entries do
      let cell := worlds.entries.filter fun k =>
        decide (attractionModel.admissible k) &&
          (attractionModel.observe i 0 h == attractionModel.observe i 0 k)
      let cellText := String.intercalate "|" (cell.map fun k => toString k.val)
      let own := attractionModel.observe i 0 h
      let km := attractionModel.checkKnowledge worlds i 0 mutualAttraction h
      let kn := attractionModel.checkKnowledge worlds i 0 (fun k => ¬ mutualAttraction k) h
      let name := if i then "Mira" else "Alex"
      IO.println (String.intercalate "," [name, toString h.val, toString own,
        cellText, toString (decide (mutualAttraction h)), toString km, toString kn])
