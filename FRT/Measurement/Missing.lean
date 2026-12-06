import FRT.Measurement.Partial

namespace FRT

/-- Binary latent outcomes with arbitrarily missing reports. Misclassification
    budget applies only to observed reports; missing latent values are unrestricted. -/
structure IncompleteBinaryTable where
  observed : BinaryTable
  missingPositive : Nat
  missingNegative : Nat

namespace IncompleteBinaryTable

def latent (t : IncompleteBinaryTable) : Nat :=
  t.observed.latent + t.missingPositive

def Consistent (n r q e : Nat) (t : IncompleteBinaryTable) : Prop :=
  BinaryTable.Consistent r q e t.observed ∧
  t.missingPositive + t.missingNegative = n - r ∧ r ≤ n

/-- Exact lattice-sharp identification when r of n reports are observed,
    q are positive, and at most e observed reports are incorrect.
    No missing-at-random assumption is imposed. -/
theorem prevalence_interval (n r q e p : Nat) (hr : r ≤ n) (hq : q ≤ r) :
    Identified (Consistent n r q e) latent p ↔
      q - e ≤ p ∧ p ≤ min r (q + e) + (n - r) := by
  constructor
  · rintro ⟨t, ⟨observed, missing, _⟩, target⟩
    have bounds := (BinaryTable.prevalence_interval r q e t.observed.latent hq).mp
      ⟨t.observed, observed, rfl⟩
    unfold latent at target
    omega
  · rintro ⟨lower, upper⟩
    let hi := min r (q + e)
    have loHi : q - e ≤ hi := Nat.le_min.mpr ⟨by omega, by omega⟩
    let present := min p hi
    have presentLo : q - e ≤ present := Nat.le_min.mpr ⟨lower, loHi⟩
    have presentHi : present ≤ hi := Nat.min_le_right _ _
    have presentLe : present ≤ p := Nat.min_le_left _ _
    have missingLe : p - present ≤ n - r := by
      dsimp [present]
      by_cases h : p ≤ hi
      · rw [Nat.min_eq_left h, Nat.sub_self]
        exact Nat.zero_le _
      · rw [Nat.min_eq_right (by omega : hi ≤ p)]
        change p ≤ hi + (n - r) at upper
        omega
    obtain ⟨table, fits, equal⟩ :=
      (BinaryTable.prevalence_interval r q e present hq).mpr ⟨presentLo, presentHi⟩
    refine ⟨⟨table, p - present, n - r - (p - present)⟩, ⟨fits, ?_, hr⟩, ?_⟩
    · change (p - present) + (n - r - (p - present)) = n - r
      omega
    · change table.latent + (p - present) = p
      omega

/-- A strict population contrast is forced exactly when the two independent
    sharp intervals are separated in the corresponding direction.
    Equal total resolutions and separately admissible tables are required. -/
theorem positive_contrast_iff (n r₀ q₀ e₀ r₁ q₁ e₁ : Nat)
    (hr₀ : r₀ ≤ n) (hq₀ : q₀ ≤ r₀) (hr₁ : r₁ ≤ n) (hq₁ : q₁ ≤ r₁) :
    (∀ t₀ t₁, Consistent n r₀ q₀ e₀ t₀ → Consistent n r₁ q₁ e₁ t₁ →
      latent t₀ < latent t₁) ↔
    min r₀ (q₀ + e₀) + (n - r₀) < q₁ - e₁ := by
  constructor
  · intro every
    have low₀ : q₀ - e₀ ≤ min r₀ (q₀ + e₀) := Nat.le_min.mpr ⟨by omega, by omega⟩
    have low₁ : q₁ - e₁ ≤ min r₁ (q₁ + e₁) := Nat.le_min.mpr ⟨by omega, by omega⟩
    obtain ⟨t₀, h₀, eq₀⟩ := (prevalence_interval n r₀ q₀ e₀ _ hr₀ hq₀).mpr
      ⟨by omega, Nat.le_refl _⟩
    obtain ⟨t₁, h₁, eq₁⟩ := (prevalence_interval n r₁ q₁ e₁ _ hr₁ hq₁).mpr
      ⟨Nat.le_refl _, by omega⟩
    have lt := every t₀ t₁ h₀ h₁
    omega
  · intro separated t₀ t₁ h₀ h₁
    have b₀ := (prevalence_interval n r₀ q₀ e₀ _ hr₀ hq₀).mp ⟨t₀, h₀, rfl⟩
    have b₁ := (prevalence_interval n r₁ q₁ e₁ _ hr₁ hq₁).mp ⟨t₁, h₁, rfl⟩
    omega

end IncompleteBinaryTable
end FRT
