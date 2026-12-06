import FRT.Measurement.Missing

namespace FRT

namespace Paired

/-- Reuse the four-cell count representation for two latent binary values
    of the same cohort. The row and column are time 0 and time 1, not truth
    and report. Off-diagonal counts now mean changes, not errors. -/
def Consistent (n p q : Nat) (t : BinaryTable) : Prop :=
  t.total = n ∧ t.latent = p ∧ t.reported = q

/-- Exact attainable changes at fixed marginals, including the lattice
    parity restriction. k is the count positive at both times. -/
theorem changes_iff_overlap (n p q d : Nat) :
    Identified (Consistent n p q) BinaryTable.mismatches d ↔
      ∃ k, p + q - n ≤ k ∧ k ≤ min p q ∧ d + 2 * k = p + q := by
  constructor
  · rintro ⟨t, ⟨total, first, second⟩, changes⟩
    unfold BinaryTable.total BinaryTable.latent BinaryTable.reported BinaryTable.mismatches at *
    refine ⟨t.truePositive, by omega, Nat.le_min.mpr ⟨by omega, by omega⟩, by omega⟩
  · rintro ⟨k, lower, upper, eq⟩
    have kp := (Nat.le_min.mp upper).1
    have kq := (Nat.le_min.mp upper).2
    refine ⟨⟨k, p-k, q-k, n-(p+q-k)⟩, ?_, ?_⟩
    · unfold Consistent BinaryTable.total BinaryTable.latent BinaryTable.reported
      dsimp only
      omega
    · change (p-k)+(q-k)=d
      omega

theorem change_bounds {n p q d : Nat}
    (fits : Identified (Consistent n p q) BinaryTable.mismatches d) :
    natDistance p q ≤ d ∧ d ≤ min (p+q) (2*n-p-q) := by
  obtain ⟨t, ⟨total, first, second⟩, changes⟩ := fits
  unfold BinaryTable.total BinaryTable.latent BinaryTable.reported BinaryTable.mismatches at *
  unfold natDistance
  simp only [Nat.le_min]
  omega

/-- Fréchet endpoints are attained on the finite count lattice.
    The exact set between them can exclude alternating integer counts. -/
theorem lower_attainable (n p q : Nat) (hp : p ≤ n) (hq : q ≤ n) :
    Identified (Consistent n p q) BinaryTable.mismatches (natDistance p q) := by
  apply (changes_iff_overlap n p q _).mpr
  refine ⟨min p q, Nat.le_min.mpr ⟨by omega, by omega⟩, Nat.le_refl _, ?_⟩
  unfold natDistance
  by_cases ordered : p ≤ q
  · rw [Nat.min_eq_left ordered]
    omega
  · rw [Nat.min_eq_right (by omega : q ≤ p)]
    omega

theorem upper_attainable (n p q : Nat) (hp : p ≤ n) (hq : q ≤ n) :
    Identified (Consistent n p q) BinaryTable.mismatches (min (p+q) (2*n-p-q)) := by
  apply (changes_iff_overlap n p q _).mpr
  refine ⟨p+q-n, Nat.le_refl _, Nat.le_min.mpr ⟨by omega, by omega⟩, ?_⟩
  by_cases h : p+q ≤ n
  · rw [Nat.min_eq_left (by omega : p+q ≤ 2*n-p-q)]
    omega
  · rw [Nat.min_eq_right (by omega : 2*n-p-q ≤ p+q)]
    omega

/-- Marginal uncertainty only: linked observation patterns, correlated
    errors and restrictions on individual transitions are not assumed. -/
def MarginalIntervals (n l₀ u₀ l₁ u₁ : Nat) (t : BinaryTable) : Prop :=
  t.total = n ∧ l₀ ≤ t.latent ∧ t.latent ≤ u₀ ∧
    l₁ ≤ t.reported ∧ t.reported ≤ u₁

theorem minimum_change_bound {n l₀ u₀ l₁ u₁ : Nat} {t : BinaryTable}
    (fits : MarginalIntervals n l₀ u₀ l₁ u₁ t) :
    max (l₀-u₁) (l₁-u₀) ≤ t.mismatches := by
  obtain ⟨_, a, b, c, d⟩ := fits
  unfold BinaryTable.latent BinaryTable.reported at *
  unfold BinaryTable.mismatches
  exact Nat.max_le.mpr ⟨by omega, by omega⟩

/-- The smallest possible number of changing individuals with only two
    interval-constrained marginals is their separation (zero if overlapping).
    This is a sharp result for the declared marginal-only model class. -/
theorem minimum_change_attainable (n l₀ u₀ l₁ u₁ : Nat)
    (h₀ : l₀ ≤ u₀) (h₁ : l₁ ≤ u₁) (hn₀ : u₀ ≤ n) (hn₁ : u₁ ≤ n) :
    Identified (MarginalIntervals n l₀ u₀ l₁ u₁) BinaryTable.mismatches
      (max (l₀-u₁) (l₁-u₀)) := by
  have construct : ∀ p q, l₀ ≤ p → p ≤ u₀ → l₁ ≤ q → q ≤ u₁ →
      Identified (MarginalIntervals n l₀ u₀ l₁ u₁) BinaryTable.mismatches (natDistance p q) := by
    intro p q pa pb qa qb
    obtain ⟨t, ⟨total, first, second⟩, eq⟩ :=
      lower_attainable n p q (by omega) (by omega)
    exact ⟨t, ⟨total, by omega, by omega, by omega, by omega⟩, eq⟩
  by_cases separated₀ : u₀ < l₁
  · have eq : natDistance u₀ l₁ = max (l₀-u₁) (l₁-u₀) := by
      unfold natDistance
      rw [Nat.sub_eq_zero_of_le (by omega : l₀ ≤ u₁), Nat.zero_max]
      omega
    rw [← eq]
    exact construct u₀ l₁ h₀ (Nat.le_refl _) (Nat.le_refl _) h₁
  · by_cases separated₁ : u₁ < l₀
    · have eq : natDistance l₀ u₁ = max (l₀-u₁) (l₁-u₀) := by
        unfold natDistance
        rw [Nat.sub_eq_zero_of_le (by omega : l₁ ≤ u₀), Nat.max_zero]
        omega
      rw [← eq]
      exact construct l₀ u₁ (Nat.le_refl _) h₀ h₁ (Nat.le_refl _)
    · have in₀ : max l₀ l₁ ≤ u₀ := Nat.max_le.mpr ⟨h₀, by omega⟩
      have in₁ : max l₀ l₁ ≤ u₁ := Nat.max_le.mpr ⟨by omega, h₁⟩
      have eq : max (l₀-u₁) (l₁-u₀) = 0 := by
        rw [Nat.sub_eq_zero_of_le (by omega : l₀ ≤ u₁),
          Nat.sub_eq_zero_of_le (by omega : l₁ ≤ u₀)]
        rfl
      rw [eq]
      have witness := construct (max l₀ l₁) (max l₀ l₁)
        (Nat.le_max_left _ _) in₀ (Nat.le_max_right _ _) in₁
      simpa [natDistance] using witness

end Paired
end FRT
