import FRT.Research.LagIdentification

namespace FRT.Continuation.Probabilistic

/-- Two components with nonnegative amplitude weights and retention numerators.
    Common retention denominator is external. At successive lags the
    normalized contrasts are M(k)/t^k, up to a common amplitude scale. -/
def moment (a b x y k : Nat) : Nat := a*x^k + b*y^k

/-- The three-lag determinant is a weighted squared retention difference.
    Using y=x+d avoids truncated subtraction in natural arithmetic. -/
theorem moment_gap (a b x d : Nat) :
    moment a b x (x+d) 0 * moment a b x (x+d) 2 =
      moment a b x (x+d) 1 * moment a b x (x+d) 1 + a*b*d*d := by
  simp only [moment, Nat.pow_zero, Nat.pow_one, Nat.pow_succ, Nat.mul_one,
    Nat.mul_add, Nat.add_mul]
  ac_rfl

theorem distinct_rates_strict (a b x d : Nat) (ha : 0 < a) (hb : 0 < b) (hd : 0 < d) :
    moment a b x (x+d) 1 * moment a b x (x+d) 1 <
      moment a b x (x+d) 0 * moment a b x (x+d) 2 := by
  rw [moment_gap]
  have pos := Nat.mul_pos (Nat.mul_pos (Nat.mul_pos ha hb) hd) hd
  omega

/-- All later triples satisfy the same determinant identity with attenuated
    amplitudes. Zero retention can disappear from later contrasts. -/
theorem moment_shift (a b x y k j : Nat) :
    moment a b x y (k+j) = moment (a*x^k) (b*y^k) x y j := by
  simp only [moment, Nat.pow_add, Nat.mul_assoc]

theorem homogeneous_equal (a x : Nat) :
    moment a 0 x x 0 * moment a 0 x x 2 =
      moment a 0 x x 1 * moment a 0 x x 1 := by
  simpa using moment_gap a 0 x 0

/-- If the ratio of the later reporting gain to the initial gain is bounded
    by lo/scale and hi/scale, these are necessary cross-product bounds for
    retention. The contrast weights are d0=g0*c² and d1=g1*c²*r.
    Normalization by the transition total is external. -/
theorem drift_retention_bounds (g₀ g₁ c r lo hi scale : Nat)
    (lower : lo*g₀ ≤ scale*g₁) (upper : scale*g₁ ≤ hi*g₀) :
    lo*(g₀*c*c)*r ≤ scale*(g₁*c*c*r) ∧
      scale*(g₁*c*c*r) ≤ hi*(g₀*c*c)*r := by
  constructor
  · have h := Nat.mul_le_mul_right (c*c*r) lower
    simpa only [Nat.mul_assoc] using h
  · have h := Nat.mul_le_mul_right (c*c*r) upper
    simpa only [Nat.mul_assoc] using h

/-- Exact ambiguity: two distinct update rates and time-varying gains
    reproduce the same three normalized contrasts 1/5, 1/10, 1/20.
    First model rho=1/2, gain=4/5 at all lags.
    Second model rho=3/5, gains 5/9,25/36,125/144. -/
theorem drifting_channel_counterexample :
    5*3*3*5 = 9*5*5 ∧
    25*3*3*2*10 = 36*5*5*5 ∧
    125*3*3*2*2*20 = 144*5*5*5*5 ∧
    1*5 ≠ 3*2 := by decide

end FRT.Continuation.Probabilistic
