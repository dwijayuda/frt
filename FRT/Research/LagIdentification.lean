import FRT.Research.ProbabilisticPreference
import FRT.Measurement.Calibration

namespace FRT.Continuation.Probabilistic

/-- The evaluator order gap passes through a shared stationary reporting
    channel. Absolute report masses use the same total at each order. -/
theorem reported_swap_gap {m : Nat} (channel : BinaryMeasurement m)
    (c r : Nat) (w : Mass) (suffix : List Bool) :
    let x := formationRun c r w (false :: true :: suffix)
    let y := formationRun c r w (true :: false :: suffix)
    natDistance (channel.report x.total x.yes) (channel.report y.total y.yes) =
      channel.gain * (w.total*c*c*r^suffix.length) := by
  dsimp only
  let x := formationRun c r w (false :: true :: suffix)
  let y := formationRun c r w (true :: false :: suffix)
  change natDistance (channel.report x.total x.yes) (channel.report y.total y.yes) = _
  have same : x.total = y.total := by
    dsimp [x,y]
    simp only [formation_run_total, List.length_cons]
  have xp : x.yes ≤ x.total := by unfold Mass.total; omega
  have yp : y.yes ≤ x.total := by rw [same]; unfold Mass.total; omega
  have gap : x.yes = y.yes + w.total*c*c*r^suffix.length :=
    formation_swap_suffix_gain c r w suffix
  rw [← same, channel.exact_report_distance xp yp]
  have distance : natDistance x.yes y.yes = w.total*c*c*r^suffix.length := by
    unfold natDistance
    omega
  rw [distance]

/-- Equal normalized contrasts b/t² and b*r/t³ identify the retention
    ratio even when the unknown nonzero measurement amplitudes differ. -/
theorem retention_identified_from_two_lags
    (b₀ b₁ t₀ t₁ r₀ r₁ : Int)
    (nonzero : b₀ ≠ 0) (scale : t₁ ≠ 0)
    (atZero : b₀*t₁*t₁ = b₁*t₀*t₀)
    (atOne : b₀*r₀*t₁*t₁*t₁ = b₁*r₁*t₀*t₀*t₀) :
    r₀*t₁ = r₁*t₀ := by
  have z : b₀*t₁*t₁ ≠ 0 := Int.mul_ne_zero (Int.mul_ne_zero nonzero scale) scale
  apply Int.eq_of_mul_eq_mul_left z
  calc
    (b₀*t₁*t₁)*(r₀*t₁) = b₀*r₀*t₁*t₁*t₁ := by ac_rfl
    _ = b₁*r₁*t₀*t₀*t₀ := atOne
    _ = (b₁*t₀*t₀)*(r₁*t₀) := by ac_rfl
    _ = (b₀*t₁*t₁)*(r₁*t₀) := by rw [atZero]

theorem copy_ratio_of_retention (c₀ c₁ r₀ r₁ t₀ t₁ : Int)
    (total₀ : c₀+r₀=t₀) (total₁ : c₁+r₁=t₁)
    (retention : r₀*t₁=r₁*t₀) : c₀*t₁=c₁*t₀ := by
  have h₀ := congrArg (· * t₁) total₀
  have h₁ := congrArg (· * t₀) total₁
  simp only [Int.add_mul] at h₀ h₁
  rw [Int.mul_comm t₁ t₀] at h₁
  omega

end FRT.Continuation.Probabilistic
