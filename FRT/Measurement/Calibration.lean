import FRT.Measurement.Partial

namespace FRT

namespace BinaryMeasurement

variable {m : Nat}

/-- The exact gain of a calibrated binary channel, on integer mass scales.
    A small nonzero gain permits identification but amplifies uncertainty. -/
def gain (x : BinaryMeasurement m) : Nat :=
  natDistance x.sensitivity x.falsePositive

private theorem distance_symm (a b : Nat) : natDistance a b = natDistance b a := by
  unfold natDistance
  omega

private theorem exact_ordered (x : BinaryMeasurement m) {n p q : Nat}
    (order : p ≤ q) (hq : q ≤ n) :
    natDistance (x.report n p) (x.report n q) = x.gain * (q-p) := by
  let d := q-p
  have removed : n-p = (n-q)+d := by dsimp [d]; omega
  have added : q = p+d := by dsimp [d]; omega
  have atP : x.report n p =
      x.sensitivity*p + x.falsePositive*(n-q) + x.falsePositive*d := by
    unfold report
    rw [removed, Nat.mul_add, Nat.add_assoc]
  have atQ : x.report n q =
      x.sensitivity*p + x.falsePositive*(n-q) + x.sensitivity*d := by
    have move : x.sensitivity*q = x.sensitivity*p + x.sensitivity*d :=
      (congrArg (x.sensitivity * ·) added).trans (Nat.mul_add _ _ _)
    unfold report
    rw [move]
    ac_rfl
  change natDistance (x.report n p) (x.report n q) = x.gain*d
  rw [atP, atQ]
  unfold gain natDistance
  by_cases h : x.sensitivity ≤ x.falsePositive
  · have diff : x.falsePositive = x.sensitivity + (x.falsePositive-x.sensitivity) := by omega
    have prod : x.falsePositive*d = x.sensitivity*d + (x.falsePositive-x.sensitivity)*d :=
      (congrArg (· * d) diff).trans (Nat.add_mul _ _ _)
    rw [Nat.sub_eq_zero_of_le h, Nat.zero_add]
    omega
  · have h' : x.falsePositive ≤ x.sensitivity := by omega
    have diff : x.sensitivity = x.falsePositive + (x.sensitivity-x.falsePositive) := by omega
    have prod : x.sensitivity*d = x.falsePositive*d + (x.sensitivity-x.falsePositive)*d :=
      (congrArg (· * d) diff).trans (Nat.add_mul _ _ _)
    rw [Nat.sub_eq_zero_of_le h', Nat.add_zero]
    omega

theorem exact_report_distance (x : BinaryMeasurement m) {n p q : Nat}
    (hp : p ≤ n) (hq : q ≤ n) :
    natDistance (x.report n p) (x.report n q) = x.gain * natDistance p q := by
  by_cases order : p ≤ q
  · simpa [natDistance, Nat.sub_eq_zero_of_le order] using x.exact_ordered order hq
  · have reverse : q ≤ p := by omega
    rw [distance_symm (x.report n p) (x.report n q), distance_symm p q]
    simpa [natDistance, Nat.sub_eq_zero_of_le reverse] using x.exact_ordered reverse hp

/-- Two candidate latent masses consistent with the same report estimate
    cannot differ by more than their combined report tolerance divided
    by the gain (stated without division so zero gain stays explicit). -/
theorem calibrated_ambiguity (x : BinaryMeasurement m) {n p q r e₀ e₁ : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (fits₀ : Within (x.report n p) r e₀)
    (fits₁ : Within (x.report n q) r e₁) :
    x.gain * natDistance p q ≤ e₀+e₁ := by
  have b := within_iff_distance.mp (fits₀.trans fits₁.symm)
  rw [x.exact_report_distance hp hq] at b
  exact b

/-- Calibrated uncertainty with reporting drift. Two reports that are
    close do not force close latent masses unless the reference gain is
    separated from zero and drift is constrained. -/
theorem ambiguity_with_drift (x y : BinaryMeasurement m) {n p q delta tolerance : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (hs : Within x.sensitivity y.sensitivity delta)
    (hf : Within x.falsePositive y.falsePositive delta)
    (close : Within (x.report n p) (y.report n q) tolerance) :
    x.gain * natDistance p q ≤ tolerance + n*delta := by
  have drift := reporting_shift_bound x y hq hs hf
  have b := within_iff_distance.mp (close.trans drift.symm)
  rw [x.exact_report_distance hp hq] at b
  exact b

/-- Improved forward bound using the actual calibrated gain of the
    reference channel, rather than its entire weight resolution. -/
theorem contrast_with_drift (x y : BinaryMeasurement m) {n p q delta : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (hs : Within x.sensitivity y.sensitivity delta)
    (hf : Within x.falsePositive y.falsePositive delta) :
    natDistance (x.report n p) (y.report n q) ≤
      x.gain * natDistance p q + n*delta := by
  have same : Within (x.report n p) (x.report n q) (x.gain * natDistance p q) :=
    within_iff_distance.mpr (Nat.le_of_eq (x.exact_report_distance hp hq))
  exact within_iff_distance.mp (same.trans (reporting_shift_bound x y hq hs hf))

end BinaryMeasurement
end FRT
