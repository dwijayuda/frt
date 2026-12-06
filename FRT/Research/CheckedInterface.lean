import FRT.Research.ControlGame

namespace FRT.Continuation.RelationalKernel

variable {W : Type u} {A : Type v} {S : Type w} {Act : Type a} {O : Type o}
    [DecidableEq A] [DecidableEq S] [DecidableEq O]

/-- Update on a genuinely observed successful action and new observation.
    Worlds in which the recorded action was not allowed are excluded.
    This is conditioning on success, NOT a causal intervention that forces an
    unauthorized action. The success record must be independently justified. -/
def afterSuccess (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S))
    (schedules : List (ControlHistory A S)) (a : Act) (o : O) :
    List (Session W A S) :=
  readCell read (K.controlSuccessors (worlds.filter fun s => K.allowed s a) schedules a) o

theorem mem_afterSuccess (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S))
    (schedules : List (ControlHistory A S)) (a : Act) (o : O) (t : Session W A S) :
    t ∈ K.afterSuccess read worlds schedules a o ↔
      ∃ s ∈ worlds, K.allowed s a = true ∧
        t ∈ controlAlternatives (K.attempt s a) schedules ∧ read t = o := by
  unfold afterSuccess
  rw [mem_readCell, K.mem_controlSuccessors]
  constructor
  · rintro ⟨⟨s, mem, branch⟩, seen⟩
    have facts := List.mem_filter.mp mem
    exact ⟨s, facts.1, facts.2, branch, seen⟩
  · rintro ⟨s, mem, allowed, branch, seen⟩
    exact ⟨⟨s, List.mem_filter.mpr ⟨mem, allowed⟩, branch⟩, seen⟩

/-- The history records actions that actually succeeded, not actions
    reconstructed by a planner from observations alone. -/
def replaySuccess (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (schedules : List (ControlHistory A S))
    (worlds : List (Session W A S)) : List (Act × O) → List (Session W A S)
  | [] => worlds
  | (a, o) :: rest => K.replaySuccess read schedules
      (K.afterSuccess read worlds schedules a o) rest

theorem replay_empty_stays_empty (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (schedules : List (ControlHistory A S))
    (history : List (Act × O)) :
    K.replaySuccess read schedules [] history = [] := by
  induction history with
  | nil => rfl
  | cons pair rest ih =>
    cases pair with
    | mk a o =>
      change K.replaySuccess read schedules (K.afterSuccess read [] schedules a o) rest = []
      have empty : K.afterSuccess read [] schedules a o = [] := rfl
      rw [empty, ih]

/-- Public bounded decision on current possible sessions. An empty cell
    never authorizes a proposal. noPlan is relative to the supplied candidate
    actions and budget, not all conceivable futures. -/
def decideControlCell (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool) (n : Nat) : Decision Act :=
  if worlds.isEmpty then .inconsistent
  else if worlds.all (fun s => goal s.world) then .achieved
  else match K.chooseControl read actions schedules goal worlds n with
    | none => .noPlan
    | some a => .propose a

theorem empty_cell_inconsistent (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool) (n : Nat) :
    K.decideControlCell read [] actions schedules goal n = .inconsistent := rfl

/-- Public entry point combines initial observation, recorded successful
    interactions and consistency checks. Budget is remaining actions. -/
def decideAfterHistory (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (initial : O) (history : List (Act × O)) (n : Nat) : Decision Act :=
  K.decideControlCell read
    (K.replaySuccess read schedules (readCell read worlds initial) history)
    actions schedules goal n

theorem inconsistent_history_no_proposal (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (initial : O) (history : List (Act × O)) (n : Nat)
    (empty : K.replaySuccess read schedules (readCell read worlds initial) history = []) :
    K.decideAfterHistory read worlds actions schedules goal initial history n = .inconsistent := by
  simp [decideAfterHistory, empty, empty_cell_inconsistent]

end FRT.Continuation.RelationalKernel
