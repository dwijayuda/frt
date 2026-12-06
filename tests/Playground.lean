import FRT
import Lean.Data.Json

set_option warningAsError true

namespace PlaygroundFixtures
open FRT FRT.Examples

private def worldList : List (Fin 4) := [0, 1, 2, 3]
private def attraction (w : Fin 4) : Bool × Bool := (decide (w.val < 2), w.val % 2 == 0)

private def record (stage : Nat) (agent : Bool) (w : Fin 4) : Option Bool × Option Bool :=
  if stage = 2 then (none, none) else
    if stage = 1 then (some (attraction w).1, some (attraction w).2) else
      if agent then (none, some (attraction w).2) else (some (attraction w).1, none)

private def epistemic (stage : Nat) : Information Bool (Fin 4) (Option Bool × Option Bool) :=
  ⟨fun _ => True, fun agent _ => record stage agent⟩

private def possible (stage : Nat) (agent : Bool) (w : Fin 4) : List Nat :=
  (worldList.filter fun k => (epistemic stage).observe agent 0 w == (epistemic stage).observe agent 0 k)
    |>.map Fin.val

private def reciprocity (w : Fin 4) : Prop := (attraction w).1 = true ∧ (attraction w).2 = true

example : ¬ (epistemic 0).Knows false 0 reciprocity 0 := fun knows =>
  Bool.noConfusion ((knows 1 trivial rfl).2)
example : ¬ (epistemic 0).Knows true 0 reciprocity 0 := fun knows =>
  Bool.noConfusion ((knows 2 trivial rfl).1)
example : (epistemic 1).Knows false 0 reciprocity 0 := by
  intro k _ same
  have equal : (some true, some true) = (some (attraction k).1, some (attraction k).2) := same
  exact ⟨(Option.some.inj (congrArg Prod.fst equal)).symm,
    (Option.some.inj (congrArg Prod.snd equal)).symm⟩

private def browserPolicy (mode : Bool) (h : Transcript Bool Bool) (a : Bool) : Nat :=
  if mode then
    if a = ((h.getLast?).map Prod.snd).getD false then 2 else 1
  else if a then 1 else 0

private def rounds : List (Bool × Bool) := [(false, false), (false, true), (true, false), (true, true)]
private def paths : List (Transcript Bool Bool) :=
  rounds.flatMap fun a => [ [a] ] ++ rounds.map (fun b => [a, b])

private def processWeights (flip : Fin 11) (feedback : Bool) (h : Transcript Bool Bool) : List Nat :=
  let c : BinaryChannel := ⟨10 - flip.val, flip.val, by have := flip.isLt; omega⟩
  let fixed := bitProcess c (fun x _ => x) (fun x _ => x)
  [fixed.joint (browserPolicy feedback) h,
   (adaptiveTransformation c).joint (browserPolicy feedback) h,
   (adaptiveReportingShift c).joint (browserPolicy feedback) h]

private def recordsJson (h : Transcript Bool Bool) : Lean.Json :=
  Lean.toJson (h.map fun (a, b) => [a, b])

def main : IO Unit := do
  let worlds := [0, 1, 2].map fun stage =>
    worldList.map fun w => [possible stage false w, possible stage true w]
  let weights := ([0, 1, 5, 10] : List (Fin 11)).flatMap fun flip =>
    [false, true].flatMap fun feedback => paths.map fun h => Lean.Json.mkObj [
      ("flip", Lean.toJson flip.val), ("feedback", Lean.toJson feedback),
      ("history", recordsJson h), ("weights", Lean.toJson (processWeights flip feedback h))]
  let endpoints := (List.range 12).map fun q => (List.range 11).map fun e =>
    if q > 10 then ([] : List Nat) else [q - e, min 10 (q + e)]
  let anchor := [(anchored accurate (fun _ a => a)).forced [(true, (true, true))],
      (anchored accurate (fun x _ => x)).forced [(true, (true, true))]]
  let seed := [seedAware reportsSeed [(true, true)], seedAware reportsComplement [(true, true)]]
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("version", Lean.toJson (1 : Nat)),
    ("worlds", Lean.toJson worlds),
    ("decoder", Lean.toJson (decide ((fun (_ : Bool) => true) false = (fun (_ : Bool) => true) true))),
    ("weights", Lean.Json.arr weights.toArray),
    ("bounds", Lean.toJson endpoints),
    ("anchor", Lean.toJson anchor),
    ("seedAware", Lean.toJson seed),
    ("order", Lean.toJson [FRT.runActions interact false [false,true], FRT.runActions interact false [true,false]]),
    ("preference", Lean.toJson [interact true false, interact true true])]
end PlaygroundFixtures

def main : IO Unit := PlaygroundFixtures.main
