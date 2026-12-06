import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT FRT.Examples

private def skewed : BinaryChannel := ⟨9, 1, by decide⟩

private def feedback (h : Transcript Bool Bool) (a : Bool) : Nat :=
  if a = ((h.getLast?).map Prod.snd).getD false then 2 else 1

private def feedbackPolicy : CausalPolicy Bool Bool FiniteIndex.bool 3 :=
  ⟨feedback, by
    intro h
    have total : ∀ b : Bool, (if false = b then 2 else 1) + ((if true = b then 2 else 1) + 0) = 3 :=
      fun b => by cases b <;> decide
    exact total _, by decide⟩

private def path : Transcript Bool Bool := [(true, true), (true, false)]

example : (adaptiveTransformation skewed).joint feedback path = 36 := by decide
example : (adaptiveReportingShift skewed).joint feedback path = 36 := by decide
example : sumPaths FiniteIndex.bool FiniteIndex.bool 2
    ((adaptiveTransformation skewed).joint feedbackPolicy.weight) = 1800 :=
  (adaptiveTransformation skewed).joint_total feedbackPolicy 2

-- Feasible public paths with a zero action probability stay zero.
private def firstFalse : CausalPolicy Bool Bool FiniteIndex.bool 1 :=
  CausalPolicy.deterministic FiniteIndex.bool fun _ => false
example : (adaptiveTransformation skewed).joint firstFalse.weight [(true, true)] = 0 := by decide

private def mixtureWeights : List Bool → Int := fun xs => if xs = [false] then 2 else 3
example : skewed.reportMixture 1 mixtureWeights [false] = 21 := by decide
example : skewed.reportMixture 1 mixtureWeights [true] = 29 := by decide

example : ExactlyIdentified (BinaryTable.Consistent 10 6 0) BinaryTable.latent 6 := by
  constructor
  · exact (BinaryTable.prevalence_interval 10 6 0 6 (by decide)).mpr (by decide)
  · intro z fits
    have bounds := (BinaryTable.prevalence_interval 10 6 0 z (by decide)).mp fits
    omega

example : ∀ z, z ≤ 10 → Identified (BinaryTable.Consistent 10 6 10) BinaryTable.latent z := by
  intro z bounded
  apply (BinaryTable.prevalence_interval 10 6 10 z (by decide)).mpr
  omega

example : ¬ ∃ t, BinaryTable.Consistent 10 11 0 t := by
  rintro ⟨t, fits⟩
  have witness : Identified (BinaryTable.Consistent 10 11 0) BinaryTable.latent t.latent :=
    ⟨t, fits, rfl⟩
  have impossible := (BinaryTable.identified_prevalence_iff 10 11 0 t.latent).mp witness
  omega

example : Identified (BinaryTable.Consistent 10 6 1) BinaryTable.latent 5 :=
  (BinaryTable.prevalence_interval 10 6 1 5 (by decide)).mpr (by decide)

example : Identified (BinaryTable.Consistent 10 6 1) BinaryTable.latent 7 :=
  (BinaryTable.prevalence_interval 10 6 1 7 (by decide)).mpr (by decide)

example : ¬ Identified (BinaryTable.Consistent 10 6 1) BinaryTable.latent 4 :=
  fun h => by have bounds := (BinaryTable.prevalence_interval 10 6 1 4 (by decide)).mp h; omega

private def ordinary : BinaryMeasurement 10 := ⟨8, 2, by decide, by decide⟩
example : 4 < natDistance 0 10 :=
  BinaryMeasurement.latent_change_needed ordinary ordinary (n := 10) (p := 0) (q := 10)
    (delta := 1) (k := 4) (by decide) (by decide) (by decide) (by decide) (by decide)

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("feedback", Lean.toJson [(adaptiveTransformation skewed).joint feedback path,
      (adaptiveReportingShift skewed).joint feedback path]),
    ("seed_aware", Lean.toJson [seedAware reportsSeed [(true, true)],
      seedAware reportsComplement [(true, true)]]),
    ("anchor", Lean.toJson [(anchored accurate (fun _ a => a)).forced [(true, (true, true))],
      (anchored accurate (fun x _ => x)).forced [(true, (true, true))]]),
    ("mix", Lean.toJson [skewed.reportMixture 1 mixtureWeights [false], skewed.reportMixture 1 mixtureWeights [true]]),
    ("prevalence_endpoints", Lean.toJson ([6 - 1, min 10 (6 + 1)] : List Nat))]
