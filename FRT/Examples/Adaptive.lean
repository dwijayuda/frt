import FRT.Stochastic.Controlled
import FRT.Examples.NoisyDiscovery

namespace FRT.Examples
open FiniteIndex

/-- Uniform hidden entry bit, deterministic state transition, and a noisy report. -/
def bitProcess (channel : BinaryChannel) (move meaning : Bool → Bool → Bool) :
    Controlled Bool Bool Bool FiniteIndex.bool 2 channel.total where
  states := FiniteIndex.bool
  initial _ := 1
  initial_norm := rfl
  initial_pos := by decide
  step x a y o := if y = move x a then channel.reportWeight (meaning x a) o else 0
  step_norm x a := by
    cases hm : move x a <;> cases h : meaning x a <;>
      simp [FiniteIndex.sum, FiniteIndex.bool, BinaryChannel.reportWeight, BinaryChannel.total,
        Nat.add_comm]
  step_pos := channel.total_pos

theorem bitProcess_forcedFrom_cons (channel : BinaryChannel) (move meaning : Bool → Bool → Bool)
    (x a o : Bool) (tail : Transcript Bool Bool) :
    (bitProcess channel move meaning).forcedFrom x ((a, o) :: tail) =
      channel.reportWeight (meaning x a) o *
        (bitProcess channel move meaning).forcedFrom (move x a) tail := by
  cases h : move x a <;>
    simp [Controlled.forcedFrom, FiniteIndex.sum, FiniteIndex.bool, bitProcess, h]

def adaptiveTransformation (channel : BinaryChannel) :=
  bitProcess channel (fun _ a => a) (fun _ a => a)

def adaptiveReportingShift (channel : BinaryChannel) :=
  bitProcess channel (fun x _ => x) (fun _ a => a)

/-- Viewed as a channel on the unchanged bit, the second model uses an action-indexed swap. -/
theorem shift_step_is_action_dependent_channel (channel : BinaryChannel) (state action report : Bool) :
    (adaptiveReportingShift channel).step state action state report =
      (if action = state then channel else channel.swapWeights).reportWeight state report := by
  cases state <;> cases action <;> cases report <;> rfl

theorem transformation_shift_from (channel : BinaryChannel) (path : Transcript Bool Bool)
    (x y : Bool) :
    (adaptiveTransformation channel).forcedFrom x path =
      (adaptiveReportingShift channel).forcedFrom y path := by
  induction path generalizing x y with
  | nil => rfl
  | cons head tail ih =>
    rcases head with ⟨a, o⟩
    unfold adaptiveTransformation adaptiveReportingShift
    rw [bitProcess_forcedFrom_cons, bitProcess_forcedFrom_cons]
    exact congrArg (channel.reportWeight a o * ·) (ih a y)

theorem transformation_shift_adaptively_equivalent (channel : BinaryChannel)
    (choose : Transcript Bool Bool → Bool → Nat) (path : Transcript Bool Bool) :
    (adaptiveTransformation channel).joint choose path =
      (adaptiveReportingShift channel).joint choose path := by
  apply adaptive_equivalence
  intro t
  unfold Controlled.forced
  exact congrArg (FiniteIndex.bool.sum) (funext fun x =>
    congrArg (1 * ·) (transformation_shift_from channel t x x))

def accurate : BinaryChannel := ⟨1, 0, by decide⟩

def reportsSeed := bitProcess accurate (fun x _ => x) (fun x _ => x)
def reportsComplement := bitProcess accurate (fun x _ => x) (fun x _ => !x)

theorem seed_complement_from (path : Transcript Bool Bool) (x : Bool) :
    reportsSeed.forcedFrom x path = reportsComplement.forcedFrom (!x) path := by
  induction path with
  | nil => rfl
  | cons head tail ih =>
    rcases head with ⟨a, o⟩
    unfold reportsSeed reportsComplement
    rw [bitProcess_forcedFrom_cons, bitProcess_forcedFrom_cons, Bool.not_not]
    exact congrArg (accurate.reportWeight x o * ·) ih

theorem seed_complement_marginal_equivalence (path : Transcript Bool Bool) :
    reportsSeed.forced path = reportsComplement.forced path := by
  change 1 * reportsSeed.forcedFrom false path + (1 * reportsSeed.forcedFrom true path + 0) =
    1 * reportsComplement.forcedFrom false path + (1 * reportsComplement.forcedFrom true path + 0)
  rw [seed_complement_from path false, seed_complement_from path true]
  simp [Nat.add_comm]

/-- This function selects using the entry bit, outside the public-policy information class. -/
def seedAware (M : Controlled Bool Bool Bool FiniteIndex.bool 2 1) (path : Transcript Bool Bool) :
    Nat :=
  M.states.sum fun x =>
    M.initial x * M.jointFrom (fun _ a => if a = x then 1 else 0) [] x path

theorem latent_policy_separates_equal_marginals :
    seedAware reportsSeed [(true, true)] = 1 ∧
    seedAware reportsComplement [(true, true)] = 0 := by decide

theorem conditional_distinction_can_disappear_after_mixing :
    reportsSeed.forcedFrom true [(true, true)] = 1 ∧
    reportsComplement.forcedFrom true [(true, true)] = 0 ∧
    reportsSeed.forced [(true, true)] = reportsComplement.forced [(true, true)] := by decide

def pairBits : FiniteIndex (Bool × Bool) :=
  ⟨⟨[(false, false), (false, true), (true, false), (true, true)], by
    rintro ⟨a, b⟩; cases a <;> cases b <;> decide⟩, by decide⟩

/-- The second observation is a direct, deterministic state anchor. -/
def anchored (channel : BinaryChannel) (move : Bool → Bool → Bool) :
    Controlled Bool Bool (Bool × Bool) pairBits 2 channel.total where
  states := FiniteIndex.bool
  initial _ := 1
  initial_norm := rfl
  initial_pos := by decide
  step x a y report :=
    if y = move x a ∧ report.2 = y then channel.reportWeight a report.1 else 0
  step_norm x a := by
    cases move x a <;> cases a <;>
      simp [FiniteIndex.sum, FiniteIndex.bool, pairBits, BinaryChannel.reportWeight,
        BinaryChannel.total, Nat.add_comm]
  step_pos := channel.total_pos

theorem direct_anchor_separates :
    (anchored accurate (fun _ a => a)).forced [(true, (true, true))] = 2 ∧
    (anchored accurate (fun x _ => x)).forced [(true, (true, true))] = 1 := by decide

end FRT.Examples
