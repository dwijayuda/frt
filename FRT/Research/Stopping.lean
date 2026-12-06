import FRT.Research.Horizon

namespace FRT.Continuation.RelationalKernel

variable {World : Type u} {Agent : Type v} {Scope : Type w} {Action : Type a}
    {Observation : Type o} [DecidableEq Observation]

/-- Unlike an exact horizon, a bounded horizon permits early completion in
    any information cell whose worlds all satisfy the goal. -/
def canCellWithin (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (worlds : List (Session World Agent Scope)) : Nat → Bool
  | 0 => worlds.all fun s => goal s.world
  | n + 1 => (worlds.all fun s => goal s.world) ||
      actions.any (K.horizonAction observer worlds
        (fun next => K.canCellWithin observer actions goal next n))

def chooseWithin (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (worlds : List (Session World Agent Scope)) (budget : Nat) : Option Action :=
  match budget with
  | 0 => none
  | n + 1 => if worlds.all (fun s => goal s.world) then none
    else selectFirst (K.horizonAction observer worlds
      (fun next => K.canCellWithin observer actions goal next n)) actions

def withinCellPolicy (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (worlds : List (Session World Agent Scope)) : Nat → List Observation → Option Action
  | 0, _ => none
  | n + 1, history =>
    match K.chooseWithin observer actions goal worlds (n + 1) with
    | none => none
    | some a =>
      match history with
      | [] => some a
      | o :: tail => K.withinCellPolicy observer actions goal
          (K.successorCell observer worlds a o) n tail

/-- None means voluntary stopping; it is successful only if the modeled goal
    holds. A blocked action cannot count as a successful step. -/
def StoppingViable (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (policy : List Observation → Option Action)
    (goal : World → Prop) (s : Session World Agent Scope) : Nat → Prop
  | 0 => policy [] = none ∧ goal s.world
  | n + 1 => (policy [] = none ∧ goal s.world) ∨
      ∃ a, policy [] = some a ∧ K.allowed s a = true ∧
        K.StoppingViable observer
          (fun tail => policy (K.observe observer (K.attempt s a).world :: tail))
          goal (K.attempt s a) n

theorem withinCellPolicy_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (n : Nat) (worlds : List (Session World Agent Scope))
    (success : K.canCellWithin observer actions goal worlds n = true)
    (s : Session World Agent Scope) (hs : s ∈ worlds) :
    K.StoppingViable observer (K.withinCellPolicy observer actions goal worlds n)
      (fun x => goal x = true) s n := by
  induction n generalizing worlds s with
  | zero => exact ⟨rfl, List.all_eq_true.mp success s hs⟩
  | succ n ih =>
    let test := K.horizonAction observer worlds (fun next => K.canCellWithin observer actions goal next n)
    by_cases achieved : (worlds.all fun t => goal t.world) = true
    · apply Or.inl
      refine ⟨?_, List.all_eq_true.mp achieved s hs⟩
      simp [withinCellPolicy, chooseWithin, achieved]
    · have disj := Bool.or_eq_true_iff.mp success
      have anyGood : actions.any test = true := disj.resolve_left achieved
      obtain ⟨a, found⟩ := selectFirst_complete test actions (List.any_eq_true.mp anyGood)
      have checked := (selectFirst_sound test actions a found).2
      have both := Bool.and_eq_true_iff.mp checked
      have allowed := List.all_eq_true.mp both.1 s hs
      have nextGood := List.all_eq_true.mp both.2 s hs
      have chosen : K.chooseWithin observer actions goal worlds (n + 1) = some a := by
        simp [chooseWithin, achieved, test, found]
      apply Or.inr
      refine ⟨a, ?_, allowed, ?_⟩
      · simp [withinCellPolicy, chosen]
      · have child := ih _ nextGood (K.attempt s a) (K.successor_member observer worlds a s hs)
        simpa [withinCellPolicy, chosen] using child

theorem canCellWithin_complete (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (complete : ∀ a, a ∈ actions) (n : Nat) (worlds : List (Session World Agent Scope))
    (inhabited : ∃ s, s ∈ worlds) (policy : List Observation → Option Action)
    (viable : ∀ s ∈ worlds, K.StoppingViable observer policy (fun x => goal x = true) s n) :
    K.canCellWithin observer actions goal worlds n = true := by
  induction n generalizing worlds policy with
  | zero => exact List.all_eq_true.mpr (fun s hs => (viable s hs).2)
  | succ n ih =>
    obtain ⟨s₀, mem₀⟩ := inhabited
    apply Bool.or_eq_true_iff.mpr
    rcases viable s₀ mem₀ with stop | ⟨a, selected, _, _⟩
    · apply Or.inl
      apply List.all_eq_true.mpr
      intro s hs
      rcases viable s hs with done | ⟨b, sel, _, _⟩
      · exact done.2
      · have impossible : (none : Option Action) = some b := stop.1.symm.trans sel
        cases impossible
    · apply Or.inr
      have allUse : ∀ s ∈ worlds, K.allowed s a = true ∧
          K.StoppingViable observer
            (fun tail => policy (K.observe observer (K.attempt s a).world :: tail))
            (fun x => goal x = true) (K.attempt s a) n := by
        intro s hs
        rcases viable s hs with done | ⟨b, sel, allowed, next⟩
        · have impossible : (none : Option Action) = some a := done.1.symm.trans selected
          cases impossible
        · have eq : a = b := Option.some.inj (selected.symm.trans sel)
          subst b
          exact ⟨allowed, next⟩
      apply List.any_eq_true.mpr
      refine ⟨a, complete a, ?_⟩
      apply Bool.and_eq_true_iff.mpr
      refine ⟨List.all_eq_true.mpr (fun s hs => (allUse s hs).1), List.all_eq_true.mpr ?_⟩
      intro s hs
      let o := K.observe observer (K.attempt s a).world
      let next := K.successorCell observer worlds a o
      apply ih next ⟨K.attempt s a, K.successor_member observer worlds a s hs⟩
        (fun tail => policy (o :: tail))
      intro t ht
      have facts := (K.mem_observationCell observer (worlds.map fun x => K.attempt x a) o t).mp ht
      obtain ⟨parent, hp, rfl⟩ := List.mem_map.mp facts.1
      have result := (allUse parent hp).2
      rw [facts.2] at result
      exact result

theorem canCellWithin_monotone (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (n : Nat) (worlds : List (Session World Agent Scope))
    (success : K.canCellWithin observer actions goal worlds n = true) :
    K.canCellWithin observer actions goal worlds (n + 1) = true := by
  induction n generalizing worlds with
  | zero => exact Bool.or_eq_true_iff.mpr (Or.inl success)
  | succ n ih =>
    apply Bool.or_eq_true_iff.mpr
    rcases Bool.or_eq_true_iff.mp success with already | move
    · exact Or.inl already
    · apply Or.inr
      obtain ⟨a, mem, good⟩ := List.any_eq_true.mp move
      refine List.any_eq_true.mpr ⟨a, mem, ?_⟩
      have both := Bool.and_eq_true_iff.mp good
      refine Bool.and_eq_true_iff.mpr ⟨both.1, List.all_eq_true.mpr ?_⟩
      intro s hs
      exact ih _ (List.all_eq_true.mp both.2 s hs)

theorem exact_implies_within_cell (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (n : Nat) (worlds : List (Session World Agent Scope))
    (success : K.canCellHorizon observer actions goal worlds n = true) :
    K.canCellWithin observer actions goal worlds n = true := by
  induction n generalizing worlds with
  | zero => exact success
  | succ n ih =>
    apply Bool.or_eq_true_iff.mpr
    apply Or.inr
    obtain ⟨a, mem, good⟩ := List.any_eq_true.mp success
    refine List.any_eq_true.mpr ⟨a, mem, ?_⟩
    have both := Bool.and_eq_true_iff.mp good
    refine Bool.and_eq_true_iff.mpr ⟨both.1, List.all_eq_true.mpr ?_⟩
    intro s hs
    exact ih _ (List.all_eq_true.mp both.2 s hs)

def canWithin (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) : Bool :=
  !worlds.isEmpty && worlds.all fun s =>
    K.canCellWithin observer actions goal
      (K.observationCell observer worlds (K.observe observer s.world)) n

def withinPolicy (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) : List Observation → Option Action
  | [] => none
  | o :: tail => K.withinCellPolicy observer actions goal (K.observationCell observer worlds o) n tail

omit [DecidableEq Observation] in
def RobustStopping (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope))
    (goal : World → Prop) (n : Nat) : Prop :=
  (∃ s, s ∈ worlds) ∧ ∃ policy : List Observation → Option Action, ∀ s ∈ worlds,
    K.StoppingViable observer (fun tail => policy (K.observe observer s.world :: tail)) goal s n

theorem canWithin_iff_robustStopping (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) (complete : ∀ a, a ∈ actions) :
    K.canWithin observer worlds actions goal n = true ↔
      K.RobustStopping observer worlds (fun x => goal x = true) n := by
  constructor
  · intro success
    have nonempty := (Bool.and_eq_true_iff.mp success).1
    have inhabited : ∃ s, s ∈ worlds := by
      cases worlds with
      | nil => simp at nonempty
      | cons s rest => exact ⟨s, by simp⟩
    refine ⟨inhabited, K.withinPolicy observer worlds actions goal n, ?_⟩
    intro s hs
    have good := List.all_eq_true.mp (Bool.and_eq_true_iff.mp success).2 s hs
    exact K.withinCellPolicy_sound observer actions goal n _ good s
      ((K.mem_observationCell _ _ _ _).mpr ⟨hs, rfl⟩)
  · rintro ⟨inhabited, policy, viable⟩
    apply Bool.and_eq_true_iff.mpr
    constructor
    · obtain ⟨s, hs⟩ := inhabited
      cases worlds with
      | nil => simp at hs
      | cons s rest => rfl
    · apply List.all_eq_true.mpr
      intro s hs
      let o := K.observe observer s.world
      apply K.canCellWithin_complete observer actions goal complete n
        (K.observationCell observer worlds o)
        ⟨s, (K.mem_observationCell observer worlds o s).mpr ⟨hs, rfl⟩⟩
        (fun tail => policy (o :: tail))
      intro t ht
      have facts := (K.mem_observationCell observer worlds o t).mp ht
      have good := viable t facts.1
      rw [facts.2] at good
      exact good

set_option genCtorIdx false in
/-- UI-facing decisions distinguish goal completion from model inconsistency
    and inability to find a successful plan. None alone is ambiguous. -/
inductive Decision (A : Type u) where
  | inconsistent
  | achieved
  | noPlan
  | propose (action : A)

def decideWithinCell (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) : Decision Action :=
  if worlds.isEmpty then .inconsistent
  else if worlds.all (fun s => goal s.world) then .achieved
  else match K.chooseWithin observer actions goal worlds n with
    | none => .noPlan
    | some a => .propose a

omit [DecidableEq Observation] in
theorem execute_rechecks_guard
    (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) :
    (if K.allowed s a then some (K.attempt s a) else none) = none ↔
      K.allowed s a = false := by
  cases K.allowed s a <;> simp

omit [DecidableEq Observation] in
theorem revoke_at_execution_aborts
    [DecidableEq Agent] [DecidableEq Scope]
    (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) (who : Agent)
    (member : who ∈ K.required a) :
    let current := submit s who (.revoke who (K.scope a))
    (if K.allowed current a then some (K.attempt current a) else none) = none := by
  exact (K.execute_rechecks_guard _ _).mpr (K.revocation_blocks_future s a who member)

end FRT.Continuation.RelationalKernel
