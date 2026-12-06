import FRT.Research.LivingWorld

namespace FRT.Continuation.MarketIdentification

/-- One focal exposure per opportunity; rank direction is relative to a
specified dimension, not a universal desirability score. -/
structure Table where
  exposedUp : Nat
  exposedDown : Nat
  formedUp : Nat
  formedDown : Nat

def Table.valid (t : Table) : Prop :=
  0 < t.exposedUp ∧ 0 < t.exposedDown ∧
  t.formedUp ≤ t.exposedUp ∧ t.formedDown ≤ t.exposedDown

def Table.observation (t : Table) : Nat × Nat × Nat :=
  (t.exposedUp + t.exposedDown, t.formedUp, t.formedDown)

/-- Cross-multiplied comparison of conditional formation rates.
This is not a comparison of individual preferences. -/
def Table.upwardContrast (t : Table) : Prop :=
  t.formedDown * t.exposedUp < t.formedUp * t.exposedDown

/-- A positive conditional contrast is equivalent to an upward formation
share exceeding the upward exposure share when denominators are positive. -/
theorem share_comparison (t : Table) :
    t.upwardContrast ↔
      (t.formedUp + t.formedDown) * t.exposedUp <
        t.formedUp * (t.exposedUp + t.exposedDown) := by
  unfold Table.upwardContrast
  rw [Nat.add_mul, Nat.mul_add]
  omega

def positive : Table := ⟨30, 70, 12, 8⟩
def neutral : Table := ⟨60, 40, 12, 8⟩
def negative : Table := ⟨80, 20, 12, 8⟩

theorem witness_valid : positive.valid ∧ neutral.valid ∧ negative.valid := by
  simp [Table.valid, positive, neutral, negative]

theorem witness_same_observation :
    positive.observation = neutral.observation ∧
    neutral.observation = negative.observation := by decide

theorem witness_contrasts :
    positive.upwardContrast ∧
    neutral.formedDown * neutral.exposedUp = neutral.formedUp * neutral.exposedDown ∧
    negative.formedUp * negative.exposedDown < negative.formedDown * negative.exposedUp := by
  simp [Table.upwardContrast, positive, neutral, negative]

/-- No classifier of the sign works for every valid table if it sees
only total opportunities and realized formation counts. -/
theorem no_sign_decoder
    (decode : Nat × Nat × Nat → Bool)
    (correct : ∀ t : Table, t.valid →
      (decode t.observation = true ↔ t.upwardContrast)) : False := by
  have hp : decode positive.observation = true :=
    (correct positive witness_valid.1).2 witness_contrasts.1
  have hn : decode negative.observation = true := by
    rw [← witness_same_observation.2, ← witness_same_observation.1]
    exact hp
  have h := (correct negative witness_valid.2.2).1 hn
  simp [Table.upwardContrast, negative] at h

end FRT.Continuation.MarketIdentification
