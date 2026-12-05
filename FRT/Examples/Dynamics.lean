import FRT.Core.Transition
import FRT.Dynamics.Path
import FRT.Dynamics.Mechanism

namespace FRT.Examples

def interact (action state : Bool) : Bool := if action then !state else true

def pathOutcomes : Bool × Bool :=
  (runActions interact false [false, true], runActions interact false [true, false])

theorem same_actions_different_outcomes :
    ([false, true] : List Bool).Perm [true, false] ∧ pathOutcomes.1 ≠ pathOutcomes.2 :=
  ⟨List.Perm.swap _ _ [], by decide⟩

def weakByState (state x y : Bool) : Prop := x = y ∨ x = state

theorem interaction_reverses_preference :
    Strict (weakByState false) false true ∧
    Strict (weakByState (interact true false)) true false := by
  change ((false = true ∨ false = false) ∧ ¬ (true = false ∨ true = false)) ∧
    ((true = false ∨ true = true) ∧ ¬ (false = true ∨ false = true))
  decide

/-- Each combination of separately declared constructs is realizable in this toy class. -/
structure RelationalReport where
  attraction : Bool
  choice : Option Unit
  commitmentIntention : Bool

theorem attraction_choice_commitment_free (a c k : Bool) :
    ∃ report : RelationalReport, report.attraction = a ∧
      report.choice.isSome = c ∧ report.commitmentIntention = k :=
  ⟨⟨a, if c then some () else none, k⟩, rfl, by cases c <;> rfl, rfl⟩

abbrev ExperimentRecord := Option (Bool × Bool)

def discovery : Experiment Bool Bool Bool ExperimentRecord :=
  ⟨id, fun _ state => state, fun _ => none, fun action state => some (action, state)⟩

def transformation : Experiment Bool Bool Bool ExperimentRecord :=
  ⟨fun _ => false, fun action _ => action, fun _ => none,
    fun action state => some (action, state)⟩

theorem discovery_is_fixed : PreservesCompatibility discovery id := fun _ _ => rfl

theorem transformation_can_change : ¬ PreservesCompatibility transformation id := by
  intro stable
  exact Bool.noConfusion (stable false true)

theorem mechanisms_equivalent_iff_policy_fixes_seed (policy : Bool → Bool) :
    ObservationallyEquivalent discovery transformation policy ↔ ∀ seed, policy seed = seed := by
  constructor
  · intro agreement seed
    exact (congrArg Prod.snd (Option.some.inj (agreement seed 1))).symm
  · intro fixed seed t
    cases t with
    | zero => rfl
    | succ t =>
      change some (policy seed, seed) = some (policy seed, policy seed)
      rw [fixed seed]

theorem mechanisms_agree_under_reference :
    ObservationallyEquivalent discovery transformation id :=
  (mechanisms_equivalent_iff_policy_fixes_seed id).mpr fun _ => rfl

theorem mechanisms_disagree_under_override :
    ¬ ObservationallyEquivalent discovery transformation not :=
  fun agreement => Bool.noConfusion
    ((mechanisms_equivalent_iff_policy_fixes_seed not).mp agreement false)

theorem mechanisms_not_interventionally_equivalent :
    ¬ InterventionallyEquivalent discovery transformation (fun _ => True) :=
  fun equivalent => mechanisms_disagree_under_override (equivalent not trivial)

def mechanismChecks : Bool × Bool :=
  (discovery.trace id true 1 == transformation.trace id true 1,
   discovery.trace not false 1 == transformation.trace not false 1)

end FRT.Examples
