import FRT.Research.ProbabilisticPreference

namespace FRT.Continuation.Probabilistic.Recall

/-- A fixed evaluator with a one-bit memory. Retain the remembered evidence
    with weight r, or replace it by the most recent supplied signal with
    weight c. External task signals are shared by both mechanisms. -/
def recallStep (c r : Nat) (memory : Mass) (signal : Bool) : Mass :=
  if signal then ⟨c * memory.total + r * memory.yes, r * memory.no⟩
  else ⟨r * memory.yes, c * memory.total + r * memory.no⟩

theorem recall_step_eq (c r : Nat) (memory : Mass) (signal : Bool) :
    recallStep c r memory signal = formationStep c r memory signal := by
  cases signal <;> simp [recallStep, formationStep, Nat.mul_comm, Nat.add_comm]

/-- For ordinary choice, the two acts produce opposite consequences under
    the remembered orientation. A fixed evaluator selects the act expected
    to deliver its preferred consequence. Under formation the acts deliver
    their own consequences, and the evaluator changes. Both observed acts
    therefore read the respective bit. Filter on that observed act. -/
def retainObservation (state : Mass) (selected : Bool) : Mass :=
  if selected then ⟨state.yes, 0⟩ else ⟨0, state.no⟩

def pathMass (move : Mass → Bool → Mass) (state : Mass) : List (Bool × Bool) → Nat
  | [] => state.total
  | (signal, selected) :: rest =>
    pathMass move (retainObservation (move state signal) selected) rest

theorem recall_choice_path_eq (c r : Nat) (initial : Mass) (path : List (Bool × Bool)) :
    pathMass (recallStep c r) initial path = pathMass (formationStep c r) initial path := by
  have same : recallStep c r = formationStep c r := funext fun m => funext fun s =>
    recall_step_eq c r m s
  rw [same]

/-- Known consequence acts deliver their own consequence in both models.
    A fixed positive evaluator then never makes a negative anchored choice.
    For a positive initial mass and a negative signal, formation puts c
    units of mass on a negative anchored choice (before normalization). -/
theorem guaranteed_delivery_separates (c r : Nat) (positive : 0 < c) :
    (retainObservation (formationStep c r ⟨1, 0⟩ false) false).total = c ∧
    (retainObservation ⟨c + r, 0⟩ false).total = 0 ∧
    (retainObservation (formationStep c r ⟨1, 0⟩ false) false).total >
      (retainObservation ⟨c + r, 0⟩ false).total := by
  simpa [retainObservation, formationStep, Mass.total] using positive

end FRT.Continuation.Probabilistic.Recall
