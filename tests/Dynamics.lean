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

def main : IO Unit := do
  unless pathOutcomes == (false, true) && mechanismChecks == (true, false) do
    throw <| IO.userError "Dynamics fixture mismatch"
  IO.println "FRT dynamics checks passed."
