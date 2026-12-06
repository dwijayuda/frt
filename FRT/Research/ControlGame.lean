import FRT.Research.Stopping

namespace FRT.Continuation

/-- A finite exogenous control history consists of owner-checked submissions.
    The external identity and voluntariness assumptions of submit still apply. -/
abbrev ControlHistory (Agent : Type u) (Scope : Type v) :=
  List (Agent × ConsentEvent Agent Scope)

def applyControls {W : Type u} {A : Type v} {S : Type w}
    [DecidableEq A] [DecidableEq S] (s : Session W A S) :
    ControlHistory A S → Session W A S
  | [] => s
  | e :: es => applyControls (submit s e.1 e.2) es

theorem applyControls_world_unchanged {W : Type u} {A : Type v} {S : Type w}
    [DecidableEq A] [DecidableEq S] (s : Session W A S) (events : ControlHistory A S) :
    (applyControls s events).world = s.world := by
  induction events generalizing s with
  | nil => rfl
  | cons e es ih =>
    exact (ih (submit s e.1 e.2)).trans (submit_world_unchanged s e.1 e.2)

/-- The environment may choose any declared schedule, or no change.
    It is not a probability model, and the list must not be mistaken for all
    physically or socially possible events. -/
def controlAlternatives {W : Type u} {A : Type v} {S : Type w}
    [DecidableEq A] [DecidableEq S] (s : Session W A S)
    (schedules : List (ControlHistory A S)) : List (Session W A S) :=
  s :: schedules.map (applyControls s)

theorem controlAlternatives_contains_self {W : Type u} {A : Type v} {S : Type w}
    [DecidableEq A] [DecidableEq S] (s : Session W A S)
    (schedules : List (ControlHistory A S)) : s ∈ controlAlternatives s schedules := by
  simp [controlAlternatives]

theorem alternatives_preserve_world {W : Type u} {A : Type v} {S : Type w}
    [DecidableEq A] [DecidableEq S] (s t : Session W A S)
    (schedules : List (ControlHistory A S)) (member : t ∈ controlAlternatives s schedules) :
    t.world = s.world := by
  rcases List.mem_cons.mp member with same | rest
  · rw [same]
  · obtain ⟨events, _, rfl⟩ := List.mem_map.mp rest
    exact applyControls_world_unchanged s events

namespace RelationalKernel

variable {W : Type u} {A : Type v} {S : Type w} {Act : Type a} {O : Type o}
    [DecidableEq A] [DecidableEq S] [DecidableEq O]

/-- The declared observation may include genuinely public permission signals.
    It does not automatically expose the authorization ledger or private state. -/
def readCell (read : Session W A S → O) (worlds : List (Session W A S)) (o : O) :
    List (Session W A S) :=
  worlds.filter fun s => decide (read s = o)

omit [DecidableEq A] [DecidableEq S] in
theorem mem_readCell (read : Session W A S → O) (worlds : List (Session W A S))
    (o : O) (s : Session W A S) :
    s ∈ readCell read worlds o ↔ s ∈ worlds ∧ read s = o := by
  simp [readCell, List.mem_filter]

/-- Temporal order: authorized action, then an exogenous control history,
    then the next observation. Expand the initial possibilities by the same
    alternatives when modeling possible changes before the initial observation. -/
def controlSuccessors (K : RelationalKernel W A S Act O)
    (worlds : List (Session W A S)) (schedules : List (ControlHistory A S)) (a : Act) :
    List (Session W A S) :=
  worlds.flatMap fun s => controlAlternatives (K.attempt s a) schedules

omit [DecidableEq O] in
theorem mem_controlSuccessors (K : RelationalKernel W A S Act O)
    (worlds : List (Session W A S)) (schedules : List (ControlHistory A S))
    (a : Act) (t : Session W A S) :
    t ∈ K.controlSuccessors worlds schedules a ↔
      ∃ s ∈ worlds, t ∈ controlAlternatives (K.attempt s a) schedules := by
  simp [controlSuccessors, List.mem_flatMap]

def controlAction (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S))
    (schedules : List (ControlHistory A S))
    (recurse : List (Session W A S) → Bool) (a : Act) : Bool :=
  (worlds.all fun s => K.allowed s a) &&
    ((K.controlSuccessors worlds schedules a).all fun t =>
      recurse (readCell read (K.controlSuccessors worlds schedules a) (read t)))

/-- Bounded worst-case success, not expected utility or a prediction of
    future cooperation. A participant's grant may be withdrawn in any
    enumerated control branch. -/
def canControlCell (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (worlds : List (Session W A S)) : Nat → Bool
  | 0 => worlds.all fun s => goal s.world
  | n + 1 => (worlds.all fun s => goal s.world) ||
      actions.any (K.controlAction read worlds schedules
        (fun next => K.canControlCell read actions schedules goal next n))

def chooseControl (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (worlds : List (Session W A S)) (n : Nat) : Option Act :=
  match n with
  | 0 => none
  | k + 1 => if worlds.all (fun s => goal s.world) then none
    else selectFirst (K.controlAction read worlds schedules
      (fun next => K.canControlCell read actions schedules goal next k)) actions

def controlCellPolicy (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (worlds : List (Session W A S)) : Nat → List O → Option Act
  | 0, _ => none
  | n + 1, history =>
    match K.chooseControl read actions schedules goal worlds (n + 1) with
    | none => none
    | some a =>
      match history with
      | [] => some a
      | o :: tail => K.controlCellPolicy read actions schedules goal
          (readCell read (K.controlSuccessors worlds schedules a) o) n tail

/-- Success of an observation-history policy against every declared control
    history at every round. Stopping is physically allowed even when the
    goal fails, but that is not success for this specified goal. -/
def ControlViable (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (schedules : List (ControlHistory A S))
    (policy : List O → Option Act) (goal : W → Prop) (s : Session W A S) : Nat → Prop
  | 0 => policy [] = none ∧ goal s.world
  | n + 1 => (policy [] = none ∧ goal s.world) ∨
      ∃ a, policy [] = some a ∧ K.allowed s a = true ∧
        ∀ t ∈ controlAlternatives (K.attempt s a) schedules,
          K.ControlViable read schedules (fun tail => policy (read t :: tail)) goal t n

theorem controlCellPolicy_sound (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (n : Nat) (worlds : List (Session W A S))
    (success : K.canControlCell read actions schedules goal worlds n = true)
    (s : Session W A S) (hs : s ∈ worlds) :
    K.ControlViable read schedules (K.controlCellPolicy read actions schedules goal worlds n)
      (fun x => goal x = true) s n := by
  induction n generalizing worlds s with
  | zero => exact ⟨rfl, List.all_eq_true.mp success s hs⟩
  | succ n ih =>
    let test := K.controlAction read worlds schedules (fun next =>
      K.canControlCell read actions schedules goal next n)
    by_cases achieved : (worlds.all fun t => goal t.world) = true
    · apply Or.inl
      refine ⟨?_, List.all_eq_true.mp achieved s hs⟩
      simp [controlCellPolicy, chooseControl, achieved]
    · have anyGood : actions.any test = true := (Bool.or_eq_true_iff.mp success).resolve_left achieved
      obtain ⟨a, found⟩ := selectFirst_complete test actions (List.any_eq_true.mp anyGood)
      have checked := (selectFirst_sound test actions a found).2
      have both := Bool.and_eq_true_iff.mp checked
      have allowed := List.all_eq_true.mp both.1 s hs
      have chosen : K.chooseControl read actions schedules goal worlds (n + 1) = some a := by
        simp [chooseControl, achieved, test, found]
      apply Or.inr
      refine ⟨a, ?_, allowed, ?_⟩
      · simp [controlCellPolicy, chosen]
      · intro t ht
        have member := (K.mem_controlSuccessors worlds schedules a t).mpr ⟨s, hs, ht⟩
        have nextGood := List.all_eq_true.mp both.2 t member
        have inCell := (mem_readCell read (K.controlSuccessors worlds schedules a) (read t) t).mpr
          ⟨member, rfl⟩
        have child := ih _ nextGood t inCell
        simpa [controlCellPolicy, chosen] using child

theorem canControlCell_complete (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (complete : ∀ a, a ∈ actions) (n : Nat) (worlds : List (Session W A S))
    (inhabited : ∃ s, s ∈ worlds) (policy : List O → Option Act)
    (viable : ∀ s ∈ worlds, K.ControlViable read schedules policy (fun x => goal x = true) s n) :
    K.canControlCell read actions schedules goal worlds n = true := by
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
      · have impossible : (none : Option Act) = some b := stop.1.symm.trans sel
        cases impossible
    · apply Or.inr
      have allUse : ∀ s ∈ worlds, K.allowed s a = true ∧
          ∀ t ∈ controlAlternatives (K.attempt s a) schedules,
            K.ControlViable read schedules (fun tail => policy (read t :: tail))
              (fun x => goal x = true) t n := by
        intro s hs
        rcases viable s hs with done | ⟨b, sel, allowed, next⟩
        · have impossible : (none : Option Act) = some a := done.1.symm.trans selected
          cases impossible
        · have eq : a = b := Option.some.inj (selected.symm.trans sel)
          subst b
          exact ⟨allowed, next⟩
      apply List.any_eq_true.mpr
      refine ⟨a, complete a, ?_⟩
      apply Bool.and_eq_true_iff.mpr
      refine ⟨List.all_eq_true.mpr (fun s hs => (allUse s hs).1), List.all_eq_true.mpr ?_⟩
      intro t ht
      let next := readCell read (K.controlSuccessors worlds schedules a) (read t)
      have member := (mem_readCell read (K.controlSuccessors worlds schedules a) (read t) t).mpr
        ⟨ht, rfl⟩
      apply ih next ⟨t, member⟩ (fun tail => policy (read t :: tail))
      intro u hu
      have facts := (mem_readCell read (K.controlSuccessors worlds schedules a) (read t) u).mp hu
      obtain ⟨parent, hp, branch⟩ := (K.mem_controlSuccessors worlds schedules a u).mp facts.1
      have good := (allUse parent hp).2 u branch
      rw [facts.2] at good
      exact good

def canControlWithin (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool) (n : Nat) : Bool :=
  !worlds.isEmpty && worlds.all fun s =>
    K.canControlCell read actions schedules goal (readCell read worlds (read s)) n

def controlPolicy (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool) (n : Nat) : List O → Option Act
  | [] => none
  | o :: tail => K.controlCellPolicy read actions schedules goal (readCell read worlds o) n tail

def RobustControl (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S))
    (schedules : List (ControlHistory A S)) (goal : W → Prop) (n : Nat) : Prop :=
  (∃ s, s ∈ worlds) ∧ ∃ policy : List O → Option Act, ∀ s ∈ worlds,
    K.ControlViable read schedules (fun tail => policy (read s :: tail)) goal s n

theorem canControlWithin_iff_robustControl (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (n : Nat) (complete : ∀ a, a ∈ actions) :
    K.canControlWithin read worlds actions schedules goal n = true ↔
      K.RobustControl read worlds schedules (fun x => goal x = true) n := by
  constructor
  · intro success
    have nonempty := (Bool.and_eq_true_iff.mp success).1
    have inhabited : ∃ s, s ∈ worlds := by
      cases worlds with
      | nil => simp at nonempty
      | cons s rest => exact ⟨s, by simp⟩
    refine ⟨inhabited, K.controlPolicy read worlds actions schedules goal n, ?_⟩
    intro s hs
    have good := List.all_eq_true.mp (Bool.and_eq_true_iff.mp success).2 s hs
    exact K.controlCellPolicy_sound read actions schedules goal n _ good s
      ((mem_readCell _ _ _ _).mpr ⟨hs, rfl⟩)
  · rintro ⟨inhabited, policy, viable⟩
    apply Bool.and_eq_true_iff.mpr
    constructor
    · obtain ⟨s, hs⟩ := inhabited
      cases worlds with
      | nil => simp at hs
      | cons s rest => rfl
    · apply List.all_eq_true.mpr
      intro s hs
      let o := read s
      apply K.canControlCell_complete read actions schedules goal complete n
        (readCell read worlds o)
        ⟨s, (mem_readCell read worlds o s).mpr ⟨hs, rfl⟩⟩
        (fun tail => policy (o :: tail))
      intro t ht
      have facts := (mem_readCell read worlds o t).mp ht
      have good := viable t facts.1
      rw [facts.2] at good
      exact good

/-- A possible session with an unmet goal and every candidate action blocked
    rules out a common goal-achieving plan in its information cell. The
    participant can still stop, and later new information may change the model. -/
theorem blocked_world_prevents_cell_success (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool) (n : Nat)
    (s : Session W A S) (member : s ∈ worlds) (unmet : goal s.world = false)
    (blocked : ∀ a ∈ actions, K.allowed s a = false) :
    K.canControlCell read actions schedules goal worlds n = false := by
  have noGoal : (worlds.all fun t => goal t.world) = false := by
    cases h : (worlds.all fun t => goal t.world) with
    | false => rfl
    | true => exact False.elim (Bool.noConfusion (unmet.symm.trans (List.all_eq_true.mp h s member)))
  cases n with
  | zero => exact noGoal
  | succ n =>
    cases h : K.canControlCell read actions schedules goal worlds (n + 1) with
    | false => rfl
    | true =>
      have move := (Bool.or_eq_true_iff.mp h).resolve_left (by simp [noGoal])
      obtain ⟨a, mem, good⟩ := List.any_eq_true.mp move
      have allowed := List.all_eq_true.mp (Bool.and_eq_true_iff.mp good).1 s member
      exact False.elim (Bool.noConfusion ((blocked a mem).symm.trans allowed))

end RelationalKernel
end FRT.Continuation
