import FRT.Research.MarketIdentification

namespace FRT.Continuation.ReciprocalSelection

/-- Counts of two independently specified willingness bits on the same
exposure set. Joint willingness is a conjunction, not an independence assumption. -/
structure Table where
  both : Nat
  leftOnly : Nat
  rightOnly : Nat
  neither : Nat

def Table.total (t : Table) : Nat := t.both + t.leftOnly + t.rightOnly + t.neither
def Table.left (t : Table) : Nat := t.both + t.leftOnly
def Table.right (t : Table) : Nat := t.both + t.rightOnly

/-- Sharp integer identified set, including endpoints. No sampling or
causal interpretation is implicit in these contingency counts. -/
theorem right_count_iff (n a j b : Nat) :
    (∃ t : Table, t.total = n ∧ t.left = a ∧ t.both = j ∧ t.right = b) ↔
      j ≤ a ∧ a ≤ n ∧ j ≤ b ∧ b ≤ j + (n - a) := by
  constructor
  · rintro ⟨t, ht, ha, hj, hb⟩
    unfold Table.total at ht
    unfold Table.left at ha
    unfold Table.right at hb
    omega
  · rintro ⟨hja, han, hjb, hbn⟩
    refine ⟨⟨j, a - j, b - j, n - a - (b - j)⟩, ?_, ?_, rfl, ?_⟩
    · change j + (a - j) + (b - j) + (n - a - (b - j)) = n
      omega
    · change j + (a - j) = a
      omega
    · change j + (b - j) = b
      omega

/-- Formation is a subset of joint willingness, with at most k missed
joint events. This is an exact integer identified set under that budget. -/
theorem censored_right_count_iff (n a f k b : Nat) :
    (∃ t : Table, t.total = n ∧ t.left = a ∧ t.right = b ∧
      f ≤ t.both ∧ t.both ≤ f + k) ↔
      f ≤ a ∧ a ≤ n ∧ f ≤ b ∧ b ≤ n ∧ b ≤ f + k + (n - a) := by
  constructor
  · rintro ⟨t, ht, ha, hb, hf, hk⟩
    obtain ⟨hja, han, hjb, hbound⟩ :=
      (right_count_iff n a t.both b).mp ⟨t, ht, ha, rfl, hb⟩
    omega
  · rintro ⟨hfa, han, hfb, hbn, hbound⟩
    let j := f + (b - (f + (n - a)))
    have hja : j ≤ a := by
      dsimp [j]
      omega
    have hjb : j ≤ b := by
      dsimp [j]
      omega
    have hjbound : b ≤ j + (n - a) := by
      dsimp [j]
      omega
    obtain ⟨t, ht, ha, hj, hb⟩ :=
      (right_count_iff n a j b).mpr ⟨hja, han, hjb, hjbound⟩
    refine ⟨t, ht, ha, hb, ?_, ?_⟩
    · rw [hj]
      dsimp [j]
      omega
    · rw [hj]
      dsimp [j]
      omega

/-- An exposure restriction and a willingness restriction produce exactly
the same feasible edge set for arbitrary agent and type spaces. -/
def feasible {A B : Type} (exposed willing : A → B → Bool) (a : A) (b : B) : Bool :=
  exposed a b && willing a b

theorem opportunity_preference_edge_equivalence {A B : Type}
    (sameType : A → B → Bool) (a : A) (b : B) :
    feasible sameType (fun _ _ => true) a b =
      feasible (fun _ _ => true) sameType a b := by
  simp [feasible]

/-- Any complete assignment (including noninjective ones) has the same
feasibility predicate under these rival mechanisms. Capacity constraints
independent of the mechanism can be intersected with either predicate. -/
theorem opportunity_preference_assignment_equivalence {A B : Type}
    (sameType : A → B → Bool) (assignment : A → B) :
    (∀ a, feasible sameType (fun _ _ => true) a (assignment a) = true) ↔
      (∀ a, feasible (fun _ _ => true) sameType a (assignment a) = true) := by
  simp [feasible]

end FRT.Continuation.ReciprocalSelection
