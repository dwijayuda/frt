import FRT

set_option warningAsError true

open FRT FRT.Examples

example : pathOutcomes = (false, true) := by decide
example : mechanismChecks = (true, false) := by decide
example : discovery.trace not false 1 = some (true, false) := rfl
example : transformation.trace not false 1 = some (true, true) := rfl

-- Feasibility can depend on an earlier joint action through the chronological prefix.
private def noRepeat : Dynamics Unit (Profile Bool Bool) Unit where
  initial _ := True
  feasible past selected := ∀ n, selected false ≠ past.actions n false
  step _ _ _ _ := True

private def continuousAction : Trajectory Unit (Profile Bool Bool) Unit :=
  ⟨fun _ => (), fun _ _ => true, fun _ => ()⟩

example : ¬ noRepeat.Admissible continuousAction := by
  intro valid
  exact (valid.2 1).1 ⟨0, by decide⟩ rfl

private def informative : BinaryChannel := ⟨9, 1, by decide⟩
private def fair : BinaryChannel := ⟨1, 1, by decide⟩
private def alwaysFlip : BinaryChannel := ⟨0, 1, by decide⟩

example : informative.traceWeight (discovery.postStates false [false, true]) [false, true] = 9 := rfl
example : informative.traceWeight (transformation.postStates false [false, true]) [false, true] = 81 := rfl
example : reportingShiftWeight informative false [false, true] [false, true] = 81 := rfl
example : informative.traceWeight [false, true] [false] = 0 := rfl
example : BinaryChannel.sumReports 0 (informative.traceWeight []) = 1 := rfl
example : NoisyInterventionalEquivalence fair (fun _ => True) :=
  (noisy_interventional_equivalence_iff fair _).mpr (Or.inl rfl)
example : NoisyScheduleAgreement alwaysFlip true [true, true] :=
  (noisy_schedule_agreement_iff alwaysFlip _ _).mpr
    (Or.inl (fun a ha => by simpa using ha))
example : ¬ NoisyScheduleAgreement alwaysFlip true [true, false] := by
  intro agreement
  have equalMass := agreement [false, false]
  change 1 = 0 at equalMass
  exact Nat.noConfusion equalMass

def main : IO Unit := do
  unless pathOutcomes == (false, true) && mechanismChecks == (true, false) do
    throw <| IO.userError "Dynamics fixture mismatch"
  IO.println "FRT dynamics checks passed."
