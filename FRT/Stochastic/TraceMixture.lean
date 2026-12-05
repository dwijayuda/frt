import FRT.Dynamics.NoisyTrace

namespace FRT.BinaryChannel

/-- Exact linear extension of independent repeated reports to signed mixture weights. -/
def reportMixture (channel : BinaryChannel) : Nat → (List Bool → Int) → List Bool → Int
  | 0, weights, [] => weights []
  | n + 1, weights, report :: tail =>
    (channel.reportWeight false report : Int) *
      channel.reportMixture n (fun trace => weights (false :: trace)) tail +
    (channel.reportWeight true report : Int) *
      channel.reportMixture n (fun trace => weights (true :: trace)) tail
  | _, _, _ => 0

def sumCube : Nat → (List Bool → Int) → Int
  | 0, f => f []
  | n + 1, f => sumCube n (fun xs => f (false :: xs)) + sumCube n (fun xs => f (true :: xs))

private theorem sumCube_mul (n : Nat) (w : List Bool → Int) (c : Int) :
    sumCube n (fun xs => c * w xs) = c * sumCube n w := by
  induction n generalizing w with
  | zero => rfl
  | succ n ih => simp only [sumCube, ih, Int.mul_add]

theorem reportMixture_is_weighted_sum (channel : BinaryChannel) (n : Nat)
    (weights : List Bool → Int) (reports : List Bool) (length : reports.length = n) :
    channel.reportMixture n weights reports =
      sumCube n (fun latent => (channel.traceWeight latent reports : Int) * weights latent) := by
  induction n generalizing weights reports with
  | zero =>
    cases reports with
    | nil => simp [reportMixture, traceWeight, sumCube]
    | cons head tail => simp at length
  | succ n ih =>
    cases reports with
    | nil => simp at length
    | cons report tail =>
      have short : tail.length = n := by simpa using length
      simp only [reportMixture, sumCube, traceWeight, Int.natCast_mul, Int.mul_assoc, sumCube_mul]
      rw [ih _ tail short, ih _ tail short]

private theorem unmix (m f a b c d : Int) (sumNonzero : m + f ≠ 0) (unequal : m ≠ f)
    (first : m * a + f * b = m * c + f * d)
    (second : f * a + m * b = f * c + m * d) : a = c ∧ b = d := by
  have reindex (x y : Int) : (m + f) * (x + y) = (m * x + f * y) + (f * x + m * y) := by
    simp only [Int.add_mul, Int.mul_add]
    ac_rfl
  have sum : a + b = c + d := Int.eq_of_mul_eq_mul_left sumNonzero (by
    rw [reindex a b, reindex c d, first, second])
  have offset := congrArg (f * ·) sum
  simp only [Int.mul_add] at offset
  have nonzero : m - f ≠ 0 := by omega
  have cancel : (m - f) * a = (m - f) * c := by
    simp only [Int.sub_mul]
    omega
  have sameA := Int.eq_of_mul_eq_mul_left nonzero cancel
  exact ⟨sameA, by omega⟩

/-- Injectivity on the length-n cube, including arbitrary correlated latent traces. -/
theorem reportMixture_injective (channel : BinaryChannel)
    (informative : channel.matchWeight ≠ channel.flipWeight) (n : Nat)
    (weights other : List Bool → Int)
    (same : ∀ reports, reports.length = n →
      channel.reportMixture n weights reports = channel.reportMixture n other reports) :
    ∀ latent, latent.length = n → weights latent = other latent := by
  induction n generalizing weights other with
  | zero =>
    intro latent length
    cases latent with
    | nil => exact same [] rfl
    | cons x xs => simp at length
  | succ n ih =>
    have pair (tail : List Bool) (short : tail.length = n) :
        channel.reportMixture n (fun xs => weights (false :: xs)) tail =
            channel.reportMixture n (fun xs => other (false :: xs)) tail ∧
        channel.reportMixture n (fun xs => weights (true :: xs)) tail =
            channel.reportMixture n (fun xs => other (true :: xs)) tail := by
      have h₀ := same (false :: tail) (by simp [short])
      have h₁ := same (true :: tail) (by simp [short])
      have positive := channel.total_pos
      exact unmix (channel.matchWeight : Int) (channel.flipWeight : Int)
        _ _ _ _ (by omega) (by omega) h₀ h₁
    intro latent length
    cases latent with
    | nil => simp at length
    | cons state tail =>
      have short : tail.length = n := by simpa using length
      cases state
      · exact ih _ _ (fun xs len => (pair xs len).1) tail short
      · exact ih _ _ (fun xs len => (pair xs len).2) tail short

theorem fair_one_bit_ambiguity (channel : BinaryChannel)
    (fair : channel.matchWeight = channel.flipWeight) :
    ∃ w v : List Bool → Int,
      w [false] ≠ v [false] ∧ ∀ r, r.length = 1 →
        channel.reportMixture 1 w r = channel.reportMixture 1 v r := by
  refine ⟨fun path => if path = [false] then 1 else 0,
    fun path => if path = [true] then 1 else 0, by decide, ?_⟩
  intro r hr
  cases r with
  | nil => simp at hr
  | cons bit tail =>
    cases tail with
    | nil => cases bit <;> simp [reportMixture, reportWeight, fair]
    | cons b bs => simp at hr

end FRT.BinaryChannel
