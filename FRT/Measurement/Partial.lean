import Std

namespace FRT

/-- Values attained by admissible models satisfying all observed restrictions. -/
def Identified {M Y : Type} (consistent : M → Prop) (target : M → Y) (y : Y) : Prop :=
  ∃ m, consistent m ∧ target m = y

def ExactlyIdentified {M Y : Type} (consistent : M → Prop) (target : M → Y) (y : Y) : Prop :=
  Identified consistent target y ∧ ∀ z, Identified consistent target z → z = y

def RobustAt {M Y : Type} (consistent : M → Prop) (target : M → Y) (acceptable : Y → Prop) :
    Prop :=
  (∃ m, consistent m) ∧ ∀ y, Identified consistent target y → acceptable y

theorem identified_nested {M Y : Type} {strong weak : M → Prop} {target : M → Y}
    (implies : ∀ m, strong m → weak m) {y : Y} (fits : Identified strong target y) :
    Identified weak target y :=
  let ⟨m, hm, reaches⟩ := fits
  ⟨m, implies m hm, reaches⟩

theorem robust_of_nonempty_refinement {M Y : Type} {strong weak : M → Prop}
    {target : M → Y} {acceptable : Y → Prop}
    (implies : ∀ m, strong m → weak m) (nonempty : ∃ m, strong m)
    (robust : RobustAt weak target acceptable) : RobustAt strong target acceptable :=
  ⟨nonempty, fun _ fits => robust.2 _ (identified_nested implies fits)⟩

def Within (a b tolerance : Nat) : Prop := a ≤ b + tolerance ∧ b ≤ a + tolerance

instance (a b tolerance : Nat) : Decidable (Within a b tolerance) :=
  inferInstanceAs (Decidable (a ≤ b + tolerance ∧ b ≤ a + tolerance))

theorem Within.symm {a b tolerance : Nat} (h : Within a b tolerance) : Within b a tolerance :=
  ⟨h.2, h.1⟩

theorem Within.trans {a b c x y : Nat} (left : Within a b x) (right : Within b c y) :
    Within a c (x + y) := by
  unfold Within at *
  omega

def natDistance (a b : Nat) : Nat := (a - b) + (b - a)

theorem within_iff_distance {a b tolerance : Nat} : Within a b tolerance ↔
    natDistance a b ≤ tolerance := by
  unfold Within natDistance
  omega

/-- Nonnegative masses on the four combinations of latent bit and reported bit. -/
structure BinaryTable where
  truePositive : Nat
  falseNegative : Nat
  falsePositive : Nat
  trueNegative : Nat

namespace BinaryTable

def total (t : BinaryTable) : Nat :=
  t.truePositive + t.falseNegative + t.falsePositive + t.trueNegative
def latent (t : BinaryTable) : Nat := t.truePositive + t.falseNegative
def reported (t : BinaryTable) : Nat := t.truePositive + t.falsePositive
def mismatches (t : BinaryTable) : Nat := t.falseNegative + t.falsePositive

def Consistent (n q budget : Nat) (t : BinaryTable) : Prop :=
  t.total = n ∧ t.reported = q ∧ t.mismatches ≤ budget

theorem prevalence_within_misclassification (t : BinaryTable) :
    Within t.latent t.reported t.mismatches := by
  unfold Within latent reported mismatches
  omega

/-- Sharp over all nonnegative tables at resolution 1/n for positive total n. -/
theorem identified_prevalence_iff (n q budget p : Nat) :
    Identified (Consistent n q budget) latent p ↔
      q ≤ n ∧ p ≤ n ∧ Within p q budget := by
  constructor
  · rintro ⟨t, ⟨totalEq, reportedEq, err⟩, latentEq⟩
    have diff := t.prevalence_within_misclassification
    unfold Within total reported latent mismatches at *
    omega
  · rintro ⟨hq, hp, close⟩
    unfold Within at close
    by_cases ordered : p ≤ q
    · refine ⟨⟨p, 0, q - p, n - q⟩, ?_⟩
      unfold Consistent total reported latent mismatches
      dsimp only
      omega
    · refine ⟨⟨q, p - q, 0, n - p⟩, ?_⟩
      unfold Consistent total reported latent mismatches
      dsimp only
      omega

theorem prevalence_interval (n q budget p : Nat) (hq : q ≤ n) :
    Identified (Consistent n q budget) latent p ↔
      q - budget ≤ p ∧ p ≤ min n (q + budget) := by
  rw [identified_prevalence_iff]
  simp only [Within, Nat.le_min]
  omega

end BinaryTable

/-- Sensitivity and false-positive weights at the same chosen resolution. -/
structure BinaryMeasurement (width : Nat) where
  sensitivity : Nat
  falsePositive : Nat
  sensitivity_le : sensitivity ≤ width
  falsePositive_le : falsePositive ≤ width

namespace BinaryMeasurement
variable {m : Nat}

def report (channel : BinaryMeasurement m) (n p : Nat) : Nat :=
  channel.sensitivity * p + channel.falsePositive * (n - p)

theorem report_le (channel : BinaryMeasurement m) {n p : Nat} (hp : p ≤ n) :
    channel.report n p ≤ m * n := by
  have s := Nat.mul_le_mul_right p channel.sensitivity_le
  have f := Nat.mul_le_mul_right (n - p) channel.falsePositive_le
  have split : p + (n - p) = n := by omega
  have combined : m * p + m * (n - p) = m * n := by rw [← Nat.mul_add, split]
  unfold report
  omega

theorem reporting_shift_bound (x y : BinaryMeasurement m) {n p delta : Nat} (hp : p ≤ n)
    (hs : Within x.sensitivity y.sensitivity delta)
    (hf : Within x.falsePositive y.falsePositive delta) :
    Within (x.report n p) (y.report n p) (n * delta) := by
  obtain ⟨hs₁, hs₂⟩ := hs
  obtain ⟨hf₁, hf₂⟩ := hf
  have s₁ := Nat.mul_le_mul_right p hs₁
  have s₂ := Nat.mul_le_mul_right p hs₂
  have f₁ := Nat.mul_le_mul_right (n - p) hf₁
  have f₂ := Nat.mul_le_mul_right (n - p) hf₂
  simp only [Nat.add_mul] at s₁ s₂ f₁ f₂
  have split : p + (n - p) = n := by omega
  have slack : delta * p + delta * (n - p) = n * delta := by
    rw [← Nat.mul_add, split, Nat.mul_comm]
  unfold Within report
  omega

private theorem report_ordered (x : BinaryMeasurement m) {n p q : Nat}
    (ordered : p ≤ q) (hq : q ≤ n) :
    Within (x.report n p) (x.report n q) (m * (q - p)) := by
  let d := q - p
  have removed : n - p = (n - q) + d := by dsimp [d]; omega
  have added : q = p + d := by dsimp [d]; omega
  have atP : x.report n p =
      x.sensitivity * p + x.falsePositive * (n - q) + x.falsePositive * d := by
    unfold report
    rw [removed, Nat.mul_add, Nat.add_assoc]
  have atQ : x.report n q =
      x.sensitivity * p + x.falsePositive * (n - q) + x.sensitivity * d := by
    have move : x.sensitivity * q = x.sensitivity * p + x.sensitivity * d := by
      exact (congrArg (x.sensitivity * ·) added).trans (Nat.mul_add _ _ _)
    unfold report
    rw [move]
    ac_rfl
  have s := Nat.mul_le_mul_right d x.sensitivity_le
  have f := Nat.mul_le_mul_right d x.falsePositive_le
  change Within (x.report n p) (x.report n q) (m * d)
  unfold Within
  rw [atP, atQ]
  omega

theorem latent_change_bound (channel : BinaryMeasurement m) {n p q : Nat}
    (hp : p ≤ n) (hq : q ≤ n) :
    Within (channel.report n p) (channel.report n q) (m * natDistance p q) := by
  by_cases ordered : p ≤ q
  · simpa [natDistance, Nat.sub_eq_zero_of_le ordered] using channel.report_ordered ordered hq
  · have reverse : q ≤ p := by omega
    simpa [natDistance, Nat.sub_eq_zero_of_le reverse] using (channel.report_ordered reverse hp).symm

theorem joint_change_bound (x y : BinaryMeasurement m) {n p q delta : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (hs : Within x.sensitivity y.sensitivity delta)
    (hf : Within x.falsePositive y.falsePositive delta) :
    Within (x.report n p) (y.report n q) (n * delta + m * natDistance p q) :=
  (reporting_shift_bound x y hp hs hf).trans (latent_change_bound y hp hq)

theorem latent_change_needed (x y : BinaryMeasurement m) {n p q delta k : Nat}
    (hp : p ≤ n) (hq : q ≤ n)
    (hs : Within x.sensitivity y.sensitivity delta)
    (hf : Within x.falsePositive y.falsePositive delta)
    (large : n * delta + m * k < natDistance (x.report n p) (y.report n q)) :
    k < natDistance p q := by
  have upper := within_iff_distance.mp (joint_change_bound x y hp hq hs hf)
  apply Nat.lt_of_not_ge
  intro small
  have bound := Nat.mul_le_mul_left m small
  omega

theorem shift_bound_attainable (n p m delta : Nat) (hp : p ≤ n) (hdelta : delta ≤ m) :
    ∃ x y : BinaryMeasurement m,
      Within x.sensitivity y.sensitivity delta ∧
      Within x.falsePositive y.falsePositive delta ∧
      y.report n p = x.report n p + n * delta := by
  refine ⟨⟨0, 0, Nat.zero_le m, Nat.zero_le m⟩, ⟨delta, delta, hdelta, hdelta⟩,
    ?_, ?_, ?_⟩
  · change Within 0 delta delta
    unfold Within
    omega
  · change Within 0 delta delta
    unfold Within
    omega
  · have split : p + (n - p) = n := by omega
    simp only [report, Nat.zero_mul, Nat.zero_add, ← Nat.mul_add, split, Nat.mul_comm delta n]

end BinaryMeasurement
end FRT
