import Std

namespace FRT

/-- Rational symmetric reporting channel with positive total weight. -/
structure BinaryChannel where
  matchWeight : Nat
  flipWeight : Nat
  total_pos : 0 < matchWeight + flipWeight

namespace BinaryChannel

def total (channel : BinaryChannel) : Nat :=
  channel.matchWeight + channel.flipWeight

def reportWeight (channel : BinaryChannel) (state report : Bool) : Nat :=
  if state = report then channel.matchWeight else channel.flipWeight

/-- Product weights for conditionally independent reports. Invalid lengths have weight zero. -/
def traceWeight (channel : BinaryChannel) : List Bool → List Bool → Nat
  | [], [] => 1
  | state :: states, report :: reports =>
    channel.reportWeight state report * channel.traceWeight states reports
  | _, _ => 0

/-- Sum over all report strings of the specified length, each appearing once in the recursion. -/
def sumReports : Nat → (List Bool → Nat) → Nat
  | 0, weight => weight []
  | n + 1, weight =>
    sumReports n (fun tail => weight (false :: tail)) +
    sumReports n (fun tail => weight (true :: tail))

private theorem sumReports_mul (n : Nat) (scale : Nat) (weight : List Bool → Nat) :
    sumReports n (fun reports => scale * weight reports) = scale * sumReports n weight := by
  induction n generalizing weight with
  | zero => rfl
  | succ n ih =>
    simp only [sumReports, ih, Nat.mul_add]

/-- The common denominator for the normalized report law at a given horizon. -/
theorem traceWeight_total (channel : BinaryChannel) (states : List Bool) :
    sumReports states.length (channel.traceWeight states) = channel.total ^ states.length := by
  induction states with
  | nil => rfl
  | cons state states ih =>
    simp only [List.length_cons, sumReports, traceWeight, sumReports_mul, ih, Nat.pow_succ]
    cases state <;>
      simp [reportWeight, total, Nat.add_mul, Nat.mul_comm, Nat.add_comm]

private theorem head_weight_of_law_eq (channel : BinaryChannel) {s t : Bool}
    {states other : List Bool} (sameLength : states.length = other.length)
    (equalLaw : ∀ r, channel.traceWeight (s :: states) r = channel.traceWeight (t :: other) r)
    (report : Bool) : channel.reportWeight s report = channel.reportWeight t report := by
  have sameSum := congrArg (sumReports states.length) (funext fun r => equalLaw (report :: r))
  simp only [traceWeight, sumReports_mul] at sameSum
  rw [channel.traceWeight_total states, sameLength, channel.traceWeight_total other] at sameSum
  have positive : 0 < channel.total ^ other.length :=
    Nat.pow_pos channel.total_pos
  exact Nat.eq_of_mul_eq_mul_right positive sameSum

theorem traceWeight_eq_of_fair (channel : BinaryChannel)
    (fair : channel.matchWeight = channel.flipWeight) {states other : List Bool}
    (sameLength : states.length = other.length) (reports : List Bool) :
    channel.traceWeight states reports = channel.traceWeight other reports := by
  induction states generalizing other reports with
  | nil =>
    cases other with
    | nil => rfl
    | cons t other => simp at sameLength
  | cons s states ih =>
    cases other with
    | nil => simp at sameLength
    | cons t other =>
      cases reports with
      | nil => rfl
      | cons r reports =>
        simp only [List.length_cons, Nat.succ.injEq] at sameLength
        simp [traceWeight, reportWeight, fair, ih sameLength reports]

/-- Positive total mass makes equality of weights equivalent to equality of report probabilities. -/
theorem traceWeight_eq_iff (channel : BinaryChannel) {states other : List Bool}
    (sameLength : states.length = other.length) :
    (∀ r, channel.traceWeight states r = channel.traceWeight other r) ↔
      states = other ∨ channel.matchWeight = channel.flipWeight := by
  constructor
  · intro equalLaw
    by_cases fair : channel.matchWeight = channel.flipWeight
    · exact Or.inr fair
    · refine Or.inl ?_
      induction states generalizing other with
      | nil =>
        cases other with
        | nil => rfl
        | cons t other => simp at sameLength
      | cons s states ih =>
        cases other with
        | nil => simp at sameLength
        | cons t other =>
          simp only [List.length_cons, Nat.succ.injEq] at sameLength
          have sameHead : s = t := by
            have masses := channel.head_weight_of_law_eq sameLength equalLaw s
            by_cases equal : s = t
            · exact equal
            · have different : t ≠ s := Ne.symm equal
              exact False.elim (fair (by simpa [reportWeight, different] using masses))
          subst t
          have positiveReport : ∃ r, 0 < channel.reportWeight s r := by
            if positiveMatch : 0 < channel.matchWeight then
              exact ⟨s, by simpa [reportWeight] using positiveMatch⟩
            else
              have positiveFlip : 0 < channel.flipWeight := by
                have positive := channel.total_pos
                omega
              exact ⟨!s, by cases s <;> simpa [reportWeight] using positiveFlip⟩
          obtain ⟨r, positive⟩ := positiveReport
          have tails : ∀ reports, channel.traceWeight states reports =
              channel.traceWeight other reports := fun reports =>
            Nat.eq_of_mul_eq_mul_left positive (equalLaw (r :: reports))
          rw [ih sameLength tails]
  · rintro (rfl | fair) reports
    · rfl
    · exact channel.traceWeight_eq_of_fair fair sameLength reports

/-- Reverse the relative weights of matching and flipping an underlying bit. -/
def swapWeights (channel : BinaryChannel) : BinaryChannel :=
  ⟨channel.flipWeight, channel.matchWeight, Nat.add_comm _ _ ▸ channel.total_pos⟩

theorem swapWeights_total (channel : BinaryChannel) :
    channel.swapWeights.total = channel.total :=
  Nat.add_comm _ _

/-- If the channel is uncalibrated, reversing the latent bits can preserve the observed law. -/
theorem complemented_trace_swap_eq (channel : BinaryChannel) (states reports : List Bool) :
    channel.swapWeights.traceWeight (states.map not) reports = channel.traceWeight states reports := by
  induction states generalizing reports with
  | nil => cases reports <;> rfl
  | cons state states ih =>
    cases reports with
    | nil => rfl
    | cons report reports =>
      simp only [List.map_cons, traceWeight, ih]
      cases state <;> cases report <;> rfl

end BinaryChannel
end FRT
