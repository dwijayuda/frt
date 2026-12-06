import FRT.Research.Viability

namespace FRT.Continuation.RelationalKernel

variable {World : Type u} {Agent : Type v} {Scope : Type w} {Action : Type a}
    {Observation : Type o}

/-- Success is an allowed action followed by the declared goal, not merely a
    proposal that happens to leave the goal true. -/
def OneStep (K : RelationalKernel World Agent Scope Action Observation)
    (goal : World → Prop) (s : Session World Agent Scope) (a : Action) : Prop :=
  K.allowed s a = true ∧ goal (K.attempt s a).world

/-- A single observation-based policy must work throughout a nonempty class.
    None is allowed as a policy output, but is not a successful one-step plan. -/
def UniformOneStep (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) : Prop :=
  (∃ s, admissible s) ∧
    ∃ policy : Observation → Option Action, ∀ s, admissible s →
      ∃ a, policy (K.observe observer s.world) = some a ∧ K.OneStep goal s a

/-- Every nonempty observation cell has a single common successful action. -/
def CellwiseOneStep (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) : Prop :=
  (∃ s, admissible s) ∧ ∀ o,
    (∃ s, admissible s ∧ K.observe observer s.world = o) →
    ∃ a, ∀ s, admissible s → K.observe observer s.world = o → K.OneStep goal s a

/-- Exact one-step characterization, using classical choice to select an action
    for each inhabited cell. It does not assert an effective synthesis algorithm. -/
theorem uniform_iff_cellwise (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) :
    K.UniformOneStep observer admissible goal ↔ K.CellwiseOneStep observer admissible goal := by
  constructor
  · rintro ⟨nonempty, policy, valid⟩
    refine ⟨nonempty, ?_⟩
    intro o
    rintro ⟨s, hs, ho⟩
    obtain ⟨a, hp, _⟩ := valid s hs
    rw [ho] at hp
    refine ⟨a, ?_⟩
    intro t ht same
    obtain ⟨b, hb, good⟩ := valid t ht
    rw [same] at hb
    have eq : a = b := Option.some.inj (hp.symm.trans hb)
    simpa [eq] using good
  · rintro ⟨nonempty, cells⟩
    classical
    let policy : Observation → Option Action := fun o =>
      if h : ∃ s, admissible s ∧ K.observe observer s.world = o then
        some (Classical.choose (cells o h))
      else none
    refine ⟨nonempty, policy, ?_⟩
    intro s hs
    have existsCell : ∃ t, admissible t ∧
        K.observe observer t.world = K.observe observer s.world := ⟨s, hs, rfl⟩
    refine ⟨Classical.choose (cells _ existsCell), ?_, ?_⟩
    · simp [policy, existsCell]
    · exact (Classical.choose_spec (cells _ existsCell)) s hs rfl

theorem uniform_implies_worldwise (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (uniform : K.UniformOneStep observer admissible goal)
    (s : Session World Agent Scope) (possible : admissible s) :
    ∃ a, K.OneStep goal s a := by
  obtain ⟨_, _, valid⟩ := uniform
  obtain ⟨a, _, good⟩ := valid s possible
  exact ⟨a, good⟩

theorem cell_conflict_blocks_uniform (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (s t : Session World Agent Scope)
    (hs : admissible s) (ht : admissible t)
    (same : K.observe observer s.world = K.observe observer t.world)
    (conflict : ∀ a, ¬ (K.OneStep goal s a ∧ K.OneStep goal t a)) :
    ¬ K.UniformOneStep observer admissible goal := by
  intro uniform
  have cells := (K.uniform_iff_cellwise observer admissible goal).mp uniform
  obtain ⟨a, common⟩ := cells.2 _ ⟨s, hs, rfl⟩
  exact conflict a ⟨common s hs rfl, common t ht same.symm⟩

/-- An observation refinement can emulate the old policy by forgetting extra
    information. It cannot guarantee that such information is obtainable. -/
theorem uniform_survives_observation_refinement
    (K : RelationalKernel World Agent Scope Action Observation)
    (coarse fine : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (forget : Observation → Observation)
    (refinement : ∀ s : Session World Agent Scope, admissible s →
      K.observe coarse s.world = forget (K.observe fine s.world))
    (uniform : K.UniformOneStep coarse admissible goal) :
    K.UniformOneStep fine admissible goal := by
  obtain ⟨nonempty, policy, valid⟩ := uniform
  refine ⟨nonempty, fun o => policy (forget o), ?_⟩
  intro s hs
  obtain ⟨a, hp, good⟩ := valid s hs
  rw [refinement s hs] at hp
  exact ⟨a, hp, good⟩

theorem robust_singleton_implies_uniform
    (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (a : Action)
    (robust : K.RobustPlan admissible goal [a]) :
    K.UniformOneStep observer admissible goal := by
  refine ⟨robust.1, fun _ => some a, ?_⟩
  intro s hs
  exact ⟨a, rfl, robust.2 s hs⟩

/-- Fixed-horizon policy viability on a full observation history. The history
    initially contains the declared observation and grows only after success.
    None at a positive remaining horizon means failure to complete this plan.
    No future external control events are included in this definition. -/
def PolicyViable (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (policy : List Observation → Option Action)
    (goal : World → Prop) (s : Session World Agent Scope)
    (history : List Observation) : Nat → Prop
  | 0 => goal s.world
  | n + 1 => ∃ a, policy history = some a ∧ K.allowed s a = true ∧
      K.PolicyViable observer policy goal (K.attempt s a)
        (history ++ [K.observe observer (K.attempt s a).world]) n

def RobustPolicy (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (n : Nat) : Prop :=
  (∃ s, admissible s) ∧ ∃ policy : List Observation → Option Action,
    ∀ s, admissible s → K.PolicyViable observer policy goal s
      [K.observe observer s.world] n

theorem robust_policy_one_iff_uniform
    (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) :
    K.RobustPolicy observer admissible goal 1 ↔
      K.UniformOneStep observer admissible goal := by
  constructor
  · rintro ⟨nonempty, policy, valid⟩
    exact ⟨nonempty, fun o => policy [o], valid⟩
  · rintro ⟨nonempty, policy, valid⟩
    refine ⟨nonempty, fun h => h.head?.bind policy, ?_⟩
    intro s hs
    exact valid s hs

/-- Even a longer observation-based policy needs a common authorized first
    action in every inhabited initial observation cell. -/
theorem robust_policy_requires_common_first
    (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (n : Nat)
    (robust : K.RobustPolicy observer admissible goal (n + 1)) :
    K.UniformOneStep observer admissible (fun _ => True) := by
  obtain ⟨nonempty, policy, valid⟩ := robust
  refine ⟨nonempty, fun o => policy [o], ?_⟩
  intro s hs
  obtain ⟨a, hp, allowed, _⟩ := valid s hs
  exact ⟨a, hp, allowed, trivial⟩

/-- Current authorization cannot imply unconditional future permission if a
    required participant can revoke between now and the proposed action. -/
theorem revocation_blocks_future
    [DecidableEq Agent] [DecidableEq Scope]
    (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) (who : Agent)
    (member : who ∈ K.required a) :
    K.allowed (submit s who (.revoke who (K.scope a))) a = false := by
  apply K.denied_blocks _ _ member
  simp [submit, eventOwner, Authorization.applyEvent, Authorization.revoke]

theorem no_unconditional_future_permission
    [DecidableEq Agent] [DecidableEq Scope]
    (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) (who : Agent)
    (member : who ∈ K.required a) :
    ¬ (∀ events : List (SessionEvent Agent Scope Action), K.allowed (K.replay s events) a = true) := by
  intro guarantee
  have good := guarantee [.control who (.revoke who (K.scope a))]
  change K.allowed (submit s who (.revoke who (K.scope a))) a = true at good
  exact Bool.noConfusion ((K.revocation_blocks_future s a who member).symm.trans good)

end FRT.Continuation.RelationalKernel

namespace FRT.Continuation.PolicyExample

/-- The hidden bit is a stipulated task state, not a personal trait score.
    Agent false sees a constant record; agent true sees the bit. -/
def kernel : RelationalKernel Bool Bool Unit Bool Bool where
  required _ := [false, true]
  scope _ := ()
  feasible x a := x == a
  willing _ _ _ := true
  transition _ _ := true
  observe i x := i && x

def session (x : Bool) : Session Bool Bool Unit :=
  ⟨x, ⟨fun _ => true, fun _ _ => true⟩⟩

def possible (s : Session Bool Bool Unit) : Prop := ∃ x, s = session x

def goal (x : Bool) : Prop := x = true

theorem per_world_success (s : Session Bool Bool Unit) (hs : possible s) :
    ∃ a, kernel.OneStep goal s a := by
  obtain ⟨x, rfl⟩ := hs
  refine ⟨x, ?_⟩
  cases x <;> exact ⟨rfl, rfl⟩

theorem coarse_has_no_uniform : ¬ kernel.UniformOneStep false possible goal := by
  apply kernel.cell_conflict_blocks_uniform false possible goal (session false) (session true)
    ⟨false, rfl⟩ ⟨true, rfl⟩ rfl
  intro a both
  cases a with
  | false => exact Bool.noConfusion both.2.1
  | true => exact Bool.noConfusion both.1.1

theorem fine_has_uniform : kernel.UniformOneStep true possible goal := by
  refine ⟨⟨session false, false, rfl⟩, some, ?_⟩
  intro s hs
  obtain ⟨x, rfl⟩ := hs
  refine ⟨x, ?_, ?_⟩
  · cases x <;> rfl
  · cases x <;> exact ⟨rfl, rfl⟩

theorem no_common_singleton (a : Bool) : ¬ kernel.RobustPlan possible goal [a] :=
  fun robust => coarse_has_no_uniform
    (kernel.robust_singleton_implies_uniform false possible goal a robust)

end FRT.Continuation.PolicyExample
