import FRT.Dynamics.NoisyTrace
import FRT.Examples.Dynamics

namespace FRT

/-- Iterate the transition, retaining each post-action state and omitting the initial state. -/
def Experiment.postStates {U : Type u} {A : Type v} {X : Type w} {O : Type z}
    (M : Experiment U A X O) (seed : U) (actions : List A) : List X :=
  run M.step (M.initial seed) actions
where
  run (step : A → X → X) (current : X) : List A → List X
    | [] => []
    | action :: tail =>
      let next := step action current
      next :: run step next tail

namespace Examples

private theorem discovery_run (state : Bool) (actions : List Bool) :
    Experiment.postStates.run discovery.step state actions = actions.map (fun _ => state) := by
  induction actions with
  | nil => rfl
  | cons action tail ih =>
    change state :: Experiment.postStates.run discovery.step state tail = state :: _
    rw [ih]

private theorem transformation_run (state : Bool) (actions : List Bool) :
    Experiment.postStates.run transformation.step state actions = actions := by
  induction actions generalizing state with
  | nil => rfl
  | cons action tail ih =>
    change action :: Experiment.postStates.run transformation.step action tail = action :: tail
    rw [ih]

private theorem map_constant_eq_iff (state : Bool) (actions : List Bool) :
    actions.map (fun _ => state) = actions ↔ ∀ a ∈ actions, a = state := by
  induction actions with
  | nil => simp
  | cons action tail ih =>
    simp only [List.map_cons, List.cons.injEq, ih, List.mem_cons]
    constructor
    · rintro ⟨head, rest⟩ a (rfl | inside)
      · exact head.symm
      · exact rest a inside
    · intro allSame
      exact ⟨(allSame action (Or.inl rfl)).symm, fun a inside => allSame a (Or.inr inside)⟩

/-- Observable law conditional on seed and a preselected schedule. Action labels are given. -/
def NoisyScheduleAgreement (channel : BinaryChannel) (seed : Bool) (actions : List Bool) : Prop :=
  ∀ reports, channel.traceWeight (discovery.postStates seed actions) reports =
    channel.traceWeight (transformation.postStates seed actions) reports

theorem noisy_schedule_agreement_iff (channel : BinaryChannel) (seed : Bool)
    (actions : List Bool) :
    NoisyScheduleAgreement channel seed actions ↔
      (∀ a ∈ actions, a = seed) ∨ channel.matchWeight = channel.flipWeight := by
  unfold NoisyScheduleAgreement Experiment.postStates
  rw [discovery_run, transformation_run, channel.traceWeight_eq_iff (List.length_map _),
    map_constant_eq_iff]
  rfl

/-- Open-loop interventions choose a finite action schedule from the entry seed. -/
def NoisyInterventionalEquivalence (channel : BinaryChannel)
    (allowed : (Bool → List Bool) → Prop) : Prop :=
  ∀ policy, allowed policy → ∀ seed, NoisyScheduleAgreement channel seed (policy seed)

theorem noisy_interventional_equivalence_iff (channel : BinaryChannel)
    (allowed : (Bool → List Bool) → Prop) :
    NoisyInterventionalEquivalence channel allowed ↔
      channel.matchWeight = channel.flipWeight ∨
        (∀ policy, allowed policy → ∀ seed a, a ∈ policy seed → a = seed) := by
  constructor
  · intro equivalent
    by_cases fair : channel.matchWeight = channel.flipWeight
    · exact Or.inl fair
    · refine Or.inr ?_
      intro policy permitted seed
      exact ((noisy_schedule_agreement_iff channel seed (policy seed)).mp
        (equivalent policy permitted seed)).resolve_right fair
  · intro conditions policy permitted seed
    apply (noisy_schedule_agreement_iff channel seed (policy seed)).mpr
    exact conditions.elim Or.inr (fun stable => Or.inl (stable policy permitted seed))

theorem override_has_report_witness (channel : BinaryChannel)
    (nonFair : channel.matchWeight ≠ channel.flipWeight)
    {seed action : Bool} {actions : List Bool} (performed : action ∈ actions)
    (different : action ≠ seed) :
    ∃ reports, channel.traceWeight (discovery.postStates seed actions) reports ≠
      channel.traceWeight (transformation.postStates seed actions) reports := by
  apply Classical.byContradiction
  intro noWitness
  have agree : NoisyScheduleAgreement channel seed actions := fun reports =>
    Classical.byContradiction (fun differs => noWitness ⟨reports, differs⟩)
  have sameActions := ((noisy_schedule_agreement_iff channel seed actions).mp agree).resolve_right nonFair
  exact different (sameActions action performed)

/-- A fixed latent bit with an action-dependent measurement channel. -/
def reportingShiftWeight (channel : BinaryChannel) (seed : Bool) : List Bool → List Bool → Nat
  | [], [] => 1
  | action :: actions, report :: reports =>
    let activeChannel := if action = seed then channel else channel.swapWeights
    activeChannel.reportWeight seed report * reportingShiftWeight channel seed actions reports
  | _, _ => 0

theorem reporting_shift_matches_transformation (channel : BinaryChannel) (seed : Bool)
    (actions reports : List Bool) :
    reportingShiftWeight channel seed actions reports =
      channel.traceWeight (transformation.postStates seed actions) reports := by
  have same : reportingShiftWeight channel seed actions reports = channel.traceWeight actions reports := by
    induction actions generalizing reports with
    | nil => cases reports <;> rfl
    | cons action actions ih =>
      cases reports with
      | nil => rfl
      | cons report reports =>
        simp only [reportingShiftWeight, BinaryChannel.traceWeight, ih]
        cases action <;> cases seed <;> cases report <;> rfl
  unfold Experiment.postStates
  rw [transformation_run]
  exact same

end Examples
end FRT
