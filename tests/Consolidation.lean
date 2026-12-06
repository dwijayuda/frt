import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT
open FRT.Continuation
open FRT.Continuation.HorizonExample

example : Identified (IncompleteBinaryTable.Consistent 100 80 40 5)
    IncompleteBinaryTable.latent 65 :=
  (IncompleteBinaryTable.prevalence_interval 100 80 40 5 65 (by decide) (by decide)).mpr (by decide)
example : ¬ Identified (IncompleteBinaryTable.Consistent 100 80 40 5)
    IncompleteBinaryTable.latent 66 := by
  intro fits
  have h := (IncompleteBinaryTable.prevalence_interval 100 80 40 5 66 (by decide) (by decide)).mp fits
  omega

example : StrictChoice false false 10 8 := by decide
example : StrictChoice false true 10 2 := by decide
example : StrictChoice true true 10 8 := by decide
example : decodeEvaluator true 10 2 = false := by decide
example : decodeEvaluator true 10 8 = true := by decide

private def read (s : Session World Bool Unit) : Nat := (kernel true).observe false s.world
private def tag : RelationalKernel.Decision Action → String
  | .inconsistent => "inconsistent"
  | .achieved => "achieved"
  | .noPlan => "noPlan"
  | .propose .ask => "ask"
  | .propose .left => "left"
  | .propose .right => "right"

private def decision (initial : Nat) (history : List (Action × Nat)) (budget : Nat) :=
  tag ((kernel true).decideAfterHistory read worlds actions [] goal initial history budget)

example : decision 99 [] 2 = "inconsistent" := by decide
example : decision 0 [(.ask, 99)] 1 = "inconsistent" := by decide
example : decision 0 [(.left, 1)] 1 = "inconsistent" := by decide
example : decision 0 [] 2 = "ask" := by decide
example : decision 0 [(.ask, 1)] 1 = "left" := by decide
example : decision 0 [(.ask, 2)] 1 = "right" := by decide
example : decision 0 [(.ask, 2), (.right, 2)] 0 = "achieved" := by decide

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("bounds", Lean.toJson ([40 - 5, min 80 (40 + 5) + (100 - 80)] : List Nat)),
    ("choices", Lean.toJson (([false, true] : List Bool).flatMap fun d =>
      ([false, true] : List Bool).flatMap fun a =>
        (List.range 11).map fun p => decide (StrictChoice d a 10 p))),
    ("decoded", Lean.toJson (([false, true] : List Bool).flatMap fun a =>
      (List.range 11).map fun p => decodeEvaluator a 10 p)),
    ("decisions", Lean.toJson [decision 99 [] 2, decision 0 [(.ask, 99)] 1,
      decision 0 [(.left, 1)] 1, decision 0 [] 2, decision 0 [(.ask, 1)] 1,
      decision 0 [(.ask, 2)] 1, decision 0 [(.ask, 2), (.right, 2)] 0])]
