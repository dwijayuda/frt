import FRT.Research.Synthesis

namespace FRT.Continuation.RelationalKernel

variable {World : Type u} {Agent : Type v} {Scope : Type w} {Action : Type a}
    {Observation : Type o} [DecidableEq Observation]

/-- Current possibilities consistent with the declared observation. -/
def observationCell (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (o : Observation) :
    List (Session World Agent Scope) :=
  worlds.filter fun s => decide (K.observe observer s.world = o)

theorem mem_observationCell (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (o : Observation)
    (s : Session World Agent Scope) :
    s ∈ K.observationCell observer worlds o ↔
      s ∈ worlds ∧ K.observe observer s.world = o := by
  simp [observationCell, List.mem_filter]

/-- Predict all successors, then partition them by the newly observed record.
    Only invoke this update for actions allowed throughout the current cell. -/
def successorCell (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (a : Action)
    (o : Observation) : List (Session World Agent Scope) :=
  K.observationCell observer (worlds.map fun s => K.attempt s a) o

theorem successor_member (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (a : Action)
    (s : Session World Agent Scope) (hs : s ∈ worlds) :
    K.attempt s a ∈ K.successorCell observer worlds a (K.observe observer (K.attempt s a).world) :=
  (K.mem_observationCell _ _ _ _).mpr
    ⟨List.mem_map.mpr ⟨s, hs, rfl⟩, rfl⟩

/-- AND/OR search: choose one allowed action (OR); require success in every
    reachable next observation cell (AND). Repeated cells are harmless. -/
def horizonAction (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope))
    (recurse : List (Session World Agent Scope) → Bool) (a : Action) : Bool :=
  (worlds.all fun s => K.allowed s a) &&
    (worlds.all fun s => recurse
      (K.successorCell observer worlds a (K.observe observer (K.attempt s a).world)))

def canCellHorizon (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (worlds : List (Session World Agent Scope)) : Nat → Bool
  | 0 => worlds.all fun s => goal s.world
  | n + 1 => actions.any (K.horizonAction observer worlds
      (fun next => K.canCellHorizon observer actions goal next n))

def chooseHorizon (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (worlds : List (Session World Agent Scope)) (remaining : Nat) : Option Action :=
  match remaining with
  | 0 => none
  | n + 1 => selectFirst (K.horizonAction observer worlds
      (fun next => K.canCellHorizon observer actions goal next n)) actions

/-- A policy for a current information cell consumes only the suffix of
    observations obtained AFTER entering that cell. Recompute the possible
    worlds from the declared model and previous selected actions. -/
def cellPolicy (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (worlds : List (Session World Agent Scope)) : Nat → List Observation → Option Action
  | 0, _ => none
  | n + 1, history =>
    match K.chooseHorizon observer actions goal worlds (n + 1) with
    | none => none
    | some a =>
      match history with
      | [] => some a
      | o :: tail => K.cellPolicy observer actions goal
          (K.successorCell observer worlds a o) n tail

/-- Equivalent suffixProof-history formulation of the earlier PolicyViable predicate.
    The policy consumes an empty suffix first, then each subsequent observation.
    Positive horizon requires execution, not merely a refusal or abstention. -/
def SuffixViable (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (policy : List Observation → Option Action)
    (goal : World → Prop) (s : Session World Agent Scope) : Nat → Prop
  | 0 => goal s.world
  | n + 1 => ∃ a, policy [] = some a ∧ K.allowed s a = true ∧
      K.SuffixViable observer
        (fun tail => policy (K.observe observer (K.attempt s a).world :: tail))
        goal (K.attempt s a) n

omit [DecidableEq Observation] in
theorem suffix_iff_policyViable (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (policy : List Observation → Option Action)
    (goal : World → Prop) (s : Session World Agent Scope) (past : List Observation) (n : Nat) :
    K.SuffixViable observer (fun tail => policy (past ++ tail)) goal s n ↔
      K.PolicyViable observer policy goal s past n := by
  induction n generalizing s past with
  | zero => rfl
  | succ n ih =>
    change (∃ a, policy (past ++ []) = some a ∧ K.allowed s a = true ∧
      K.SuffixViable observer
        (fun tail => policy (past ++ (K.observe observer (K.attempt s a).world :: tail)))
        goal (K.attempt s a) n) ↔ _
    rw [List.append_nil]
    constructor
    · rintro ⟨a, selected, allowed, viable⟩
      refine ⟨a, selected, allowed, ?_⟩
      apply (ih (K.attempt s a) (past ++ [K.observe observer (K.attempt s a).world])).mp
      simpa only [List.append_assoc, List.singleton_append] using viable
    · rintro ⟨a, selected, allowed, viable⟩
      refine ⟨a, selected, allowed, ?_⟩
      have suffixProof := (ih (K.attempt s a) (past ++ [K.observe observer (K.attempt s a).world])).mpr viable
      simpa only [List.append_assoc, List.singleton_append] using suffixProof

/-- Soundness: the executable extracted policy succeeds for every possible
    current session whenever the finite search succeeds. -/
theorem cellPolicy_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (n : Nat) (worlds : List (Session World Agent Scope))
    (success : K.canCellHorizon observer actions goal worlds n = true)
    (s : Session World Agent Scope) (hs : s ∈ worlds) :
    K.SuffixViable observer (K.cellPolicy observer actions goal worlds n)
      (fun x => goal x = true) s n := by
  induction n generalizing worlds s with
  | zero =>
    exact List.all_eq_true.mp success s hs
  | succ n ih =>
    let test := K.horizonAction observer worlds (fun next => K.canCellHorizon observer actions goal next n)
    have anyGood : actions.any test = true := success
    obtain ⟨a, found⟩ := selectFirst_complete test actions (List.any_eq_true.mp anyGood)
    have checked := (selectFirst_sound test actions a found).2
    have both := Bool.and_eq_true_iff.mp checked
    have allowed := List.all_eq_true.mp both.1 s hs
    have nextGood := List.all_eq_true.mp both.2 s hs
    have chosen : K.chooseHorizon observer actions goal worlds (n + 1) = some a := found
    refine ⟨a, ?_, allowed, ?_⟩
    · simp [cellPolicy, chosen]
    · have child := ih _ nextGood (K.attempt s a) (K.successor_member observer worlds a s hs)
      simpa [cellPolicy, chosen] using child

/-- Completeness for an inhabited information cell and a complete action list:
    any successful observation-suffix policy implies that the search succeeds. -/
theorem canCellHorizon_complete (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (actions : List Action) (goal : World → Bool)
    (complete : ∀ a, a ∈ actions) (n : Nat) (worlds : List (Session World Agent Scope))
    (inhabited : ∃ s, s ∈ worlds) (policy : List Observation → Option Action)
    (viable : ∀ s ∈ worlds, K.SuffixViable observer policy (fun x => goal x = true) s n) :
    K.canCellHorizon observer actions goal worlds n = true := by
  induction n generalizing worlds policy with
  | zero =>
    exact List.all_eq_true.mpr viable
  | succ n ih =>
    obtain ⟨s₀, mem₀⟩ := inhabited
    obtain ⟨a, selected, _, _⟩ := viable s₀ mem₀
    have allUse : ∀ s ∈ worlds, K.allowed s a = true ∧
        K.SuffixViable observer
          (fun tail => policy (K.observe observer (K.attempt s a).world :: tail))
          (fun x => goal x = true) (K.attempt s a) n := by
      intro s hs
      obtain ⟨b, sel, allowed, next⟩ := viable s hs
      have eq : a = b := Option.some.inj (selected.symm.trans sel)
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

/-- Entry point: partition the initial possibilities by the initial observation.
    An empty global model class is rejected even at horizon zero. -/
def canHorizon (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) : Bool :=
  !worlds.isEmpty && worlds.all fun s =>
    K.canCellHorizon observer actions goal
      (K.observationCell observer worlds (K.observe observer s.world)) n

/-- The executable policy is a function of the FULL observation history, not
    the actual session. An empty history has no selected action. -/
def horizonPolicy (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) : List Observation → Option Action
  | [] => none
  | o :: tail => K.cellPolicy observer actions goal (K.observationCell observer worlds o) n tail

theorem horizonPolicy_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) (success : K.canHorizon observer worlds actions goal n = true)
    (s : Session World Agent Scope) (hs : s ∈ worlds) :
    K.PolicyViable observer (K.horizonPolicy observer worlds actions goal n)
      (fun x => goal x = true) s [K.observe observer s.world] n := by
  have good := List.all_eq_true.mp (Bool.and_eq_true_iff.mp success).2 s hs
  have member := (K.mem_observationCell observer worlds (K.observe observer s.world) s).mpr ⟨hs, rfl⟩
  have suffixProof := K.cellPolicy_sound observer actions goal n _ good s member
  apply (K.suffix_iff_policyViable observer (K.horizonPolicy observer worlds actions goal n)
    (fun x => goal x = true) s [K.observe observer s.world] n).mp
  exact suffixProof

/-- Full fixed-horizon equivalence to the original observation-history policy
    semantics. Soundness uses the extracted executable policy; completeness
    additionally requires the candidate action list to be exhaustive. -/
theorem canHorizon_iff_robustPolicy (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (n : Nat) (complete : ∀ a, a ∈ actions) :
    K.canHorizon observer worlds actions goal n = true ↔
      K.RobustPolicy observer (fun s => s ∈ worlds) (fun x => goal x = true) n := by
  constructor
  · intro success
    have nonempty := (Bool.and_eq_true_iff.mp success).1
    have inhabited : ∃ s, s ∈ worlds := by
      cases worlds with
      | nil => simp at nonempty
      | cons s rest => exact ⟨s, by simp⟩
    exact ⟨inhabited, K.horizonPolicy observer worlds actions goal n,
      fun s hs => K.horizonPolicy_sound observer worlds actions goal n success s hs⟩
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
      apply K.canCellHorizon_complete observer actions goal complete n
        (K.observationCell observer worlds o)
        ⟨s, (K.mem_observationCell observer worlds o s).mpr ⟨hs, rfl⟩⟩
        (fun tail => policy ([o] ++ tail))
      intro t ht
      have facts := (K.mem_observationCell observer worlds o t).mp ht
      apply (K.suffix_iff_policyViable observer policy (fun x => goal x = true) t [o] n).mpr
      have good := viable t facts.1
      rw [facts.2] at good
      exact good

end FRT.Continuation.RelationalKernel
