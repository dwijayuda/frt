import FRT
import Lean.Data.Json

open FRT.Continuation.Attributes
open Lean
abbrev Mixtures := FRT.Continuation.Probabilistic.Mixtures.moment

def tradeoffJson (q : Tradeoff) : Json := toJson (q.u, q.v, q.leftChosen)
def menuRows := [exampleMenus, ⟨1, 2, true⟩ :: exampleMenus, ⟨1, 3, true⟩ :: exampleMenus, []]
def mixtureRows : List (List (Nat × Nat)) :=
  [[], [(2, 0), (3, 1), (4, 2)], [(3, 2), (4, 2), (0, 5)], [(1, 0), (2, 1)]]

def main : IO Unit := do
  let evaluations := [baseline, changedWeight, changedGain, known changedGain.weight]
  let scores := evaluations.map fun e => [score axes₂ e left, score axes₂ e right]
  let menus := menuRows.map fun qs => Json.mkObj
    [("menus", toJson (qs.map tradeoffJson)), ("candidates", toJson (candidates 12 qs))]
  let before : Int × Int := (6, 8)
  let after : Int × Int := (8, 8)
  let change := Json.mkObj [("before", toJson before), ("after", toJson after),
    ("bounds", toJson (changeBounds before after))]
  let mixtures := mixtureRows.map fun xs => Json.mkObj
    [("components", toJson xs), ("moments", toJson ((List.range 5).map (Mixtures xs))),
    ("dispersion", toJson (FRT.Continuation.Probabilistic.Mixtures.dispersion xs))]
  let paths : List (List (Bool × Bool)) :=
    [[], [(true, true), (false, false)], [(true, false), (false, true)],
      [(false, false), (true, true), (true, false)]]
  let recallRows := paths.map fun path => Json.mkObj [
    ("path", toJson path),
    ("mass", toJson (FRT.Continuation.Probabilistic.Recall.pathMass
      (FRT.Continuation.Probabilistic.Recall.recallStep 2 3) ⟨1, 1⟩ path))]
  IO.println (Json.mkObj [("scores", toJson scores), ("menus", toJson menus),
    ("total", toJson (12 : Nat)), ("change", change),
    ("mixtures", toJson mixtures), ("recall", toJson recallRows)]).compress
