import FRT.Research.EndogenousDynamics

namespace FRT.Continuation.PopularityDynamics

/-- One step of a two-color reinforcement urn. The expected next share
equals the current share after clearing the positive denominators. This
is the elementary Pólya urn martingale identity, not a human law. -/
theorem urn_mean_numerator (a b : Nat) :
    a * (a + 1) + b * a = a * (a + b + 1) := by
  simp only [Nat.mul_add, Nat.mul_one]
  rw [Nat.mul_comm b a]
  ac_rfl

/-- Each round has one potential impression. The third outcome is no
positive response (including no impression). All masses are on a common
scale of 48 = 12 exposure units * 4 response units. -/
structure Kernel where
  exposureA : Nat
  exposureB : Nat
  responseA : Nat
  responseB : Nat

def Kernel.Valid (k : Kernel) : Prop :=
  k.exposureA + k.exposureB ≤ 12 ∧ k.responseA ≤ 4 ∧ k.responseB ≤ 4

def Kernel.mass (k : Kernel) : Option Bool → Nat
  | some true => k.exposureA * k.responseA
  | some false => k.exposureB * k.responseB
  | none => 48 - (k.exposureA * k.responseA + k.exposureB * k.responseB)

theorem valid_mass_total (k : Kernel) (h : k.Valid) :
    k.mass (some true) + k.mass (some false) + k.mass none = 48 := by
  obtain ⟨he, ha, hb⟩ := h
  have ma := Nat.mul_le_mul_left k.exposureA ha
  have mb := Nat.mul_le_mul_left k.exposureB hb
  have total := Nat.mul_le_mul_right 4 he
  rw [Nat.add_mul] at total
  simp only [Kernel.mass]
  omega

/-- Visibility responds to the last positive observation; this is a
candidate adaptive policy with fixed but opposite response-rate ranks. -/
def visibility (favored : Bool) : Nat × Nat :=
  if favored then (3,1) else (1,3)

def worldX (favored : Bool) : Kernel :=
  ⟨(visibility favored).1, 2 * (visibility favored).2, 2, 1⟩

def worldY (favored : Bool) : Kernel :=
  ⟨2 * (visibility favored).1, (visibility favored).2, 1, 2⟩

theorem worlds_valid (favored : Bool) :
    (worldX favored).Valid ∧ (worldY favored).Valid := by
  cases favored <;> simp [worldX, worldY, visibility, Kernel.Valid]

theorem reversed_response_rank (favored : Bool) :
    (worldX favored).responseB < (worldX favored).responseA ∧
    (worldY favored).responseA < (worldY favored).responseB := by
  cases favored <;> decide

theorem equal_observed_mass (favored : Bool) (obs : Option Bool) :
    (worldX favored).mass obs = (worldY favored).mass obs := by
  cases favored <;> cases obs <;> first | decide | (rename_i x; cases x <;> decide)

/-- Common public state updates use only the recorded positive responses.
No response preserves the previous favorite. -/
def nextFavorite (old : Bool) (obs : Option Bool) : Bool :=
  obs.getD old

def traceMass (kernel : Bool → Kernel) (state : Bool) : List (Option Bool) → Nat
  | [] => 1
  | obs :: rest => (kernel state).mass obs *
      traceMass kernel (nextFavorite state obs) rest

theorem adaptive_trace_equivalence (state : Bool) (obs : List (Option Bool)) :
    traceMass worldX state obs = traceMass worldY state obs := by
  induction obs generalizing state with
  | nil => rfl
  | cons o os ih =>
    simp only [traceMass, equal_observed_mass, ih]

/-- A known impression policy distinguishes these particular response
mechanisms. The same exposure weights are imposed on the two candidates.
This is a hypothetical observation design, not authorization for contact. -/
theorem common_exposure_separates :
    (Kernel.mass ⟨3,3,2,1⟩ (some true)) ≠
      (Kernel.mass ⟨3,3,1,2⟩ (some true)) := by decide

end FRT.Continuation.PopularityDynamics
