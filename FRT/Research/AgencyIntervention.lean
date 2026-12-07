import Std

namespace FRT.Continuation.AgencyIntervention

variable {State : Type u} {Input : Type v} {Action : Type w}

/-- The actor selects a proposal from the available decision state. A separate
    guard governs whether the selected act can actually be performed. -/
structure Protocol (State : Type u) (Input : Type v) (Action : Type w) where
  choose : State → Input → Action
  allowed : State → Input → Action → Bool
  advance : State → Input → Option Action → State

/-- A replacement can have the same label as the proposal it replaces. -/
abbrev Controller (State : Type u) (Input : Type v) (Action : Type w) :=
  State → Input → Action → Option Action

def withoutController : Controller State Input Action := fun _ _ _ => none

structure Entry (Action : Type w) where
  proposed : Action
  replacement : Option Action
  performed : Option Action

def route (p : Protocol State Input Action) (control : Controller State Input Action)
    (state : State) (input : Input) (proposal : Action) : Entry Action :=
  let replacement := control state input proposal
  let selected := replacement.getD proposal
  ⟨proposal, replacement, if p.allowed state input selected then some selected else none⟩

def actual (p : Protocol State Input Action) (control : Controller State Input Action)
    (state : State) (input : Input) : Entry Action :=
  route p control state input (p.choose state input)

/-- AG01. A controller selects what to check. It cannot grant permission. -/
theorem performed_allowed (p : Protocol State Input Action) (control : Controller State Input Action)
    (state : State) (input : Input) (proposal performed : Action)
    (didAct : (route p control state input proposal).performed = some performed) :
    p.allowed state input performed = true := by
  by_cases h : p.allowed state input ((control state input proposal).getD proposal) = true
  · have same : (control state input proposal).getD proposal = performed := by
      simpa [route, h] using didAct
    simpa [same] using h
  · simp [route, h] at didAct

theorem route_eq_without_if_idle (p : Protocol State Input Action)
    (control : Controller State Input Action) (state : State) (input : Input) (proposal : Action)
    (idle : control state input proposal = none) :
    route p control state input proposal = route p withoutController state input proposal := by
  simp [route, idle, withoutController] <;> rfl

/-- The state transition can depend on the elapsed opportunity and the performed
    act. The complete audit also retains the actor's proposal and any override. -/
def replay (p : Protocol State Input Action) (control : Controller State Input Action)
    (start : State) : List Input → List (Entry Action) × State
  | [] => ([], start)
  | input :: rest =>
    let entry := actual p control start input
    let tail := replay p control (p.advance start input entry.performed) rest
    (entry :: tail.1, tail.2)

def NoOverrides (entries : List (Entry Action)) : Prop :=
  ∀ entry ∈ entries, entry.replacement = none

private theorem uncontrolled_trace_is_idle (p : Protocol State Input Action)
    (start : State) (inputs : List Input) :
    NoOverrides (replay p withoutController start inputs).1 := by
  induction inputs generalizing start with
  | nil => simp [NoOverrides, replay]
  | cons first later ih =>
    intro entry member
    rcases List.mem_cons.mp member with same | rest
    · subst entry
      rfl
    · exact ih _ entry rest

/-- AG02. Removing a controller preserves the full audit and terminal state
    exactly when it issued no override along the actual run. -/
theorem replay_eq_iff_no_overrides (p : Protocol State Input Action)
    (control : Controller State Input Action) (start : State) (inputs : List Input) :
    replay p control start inputs = replay p withoutController start inputs ↔
      NoOverrides (replay p control start inputs).1 := by
  constructor
  · intro eq
    rw [eq]
    exact uncontrolled_trace_is_idle p start inputs
  · induction inputs generalizing start with
    | nil => intro _; rfl
    | cons input rest ih =>
      intro noOverride
      let first := actual p control start input
      let next := p.advance start input first.performed
      have firstQuiet : first.replacement = none := noOverride first List.mem_cons_self
      have firstEq : first = actual p withoutController start input :=
        route_eq_without_if_idle p control start input _ firstQuiet
      have tailQuiet : NoOverrides (replay p control next rest).1 :=
        fun entry member => noOverride entry (List.mem_cons_of_mem first member)
      have tailEq := ih next tailQuiet
      change (first :: (replay p control next rest).1, (replay p control next rest).2) = _
      rw [tailEq]
      have nextEq : next = p.advance start input (actual p withoutController start input).performed :=
        congrArg (fun entry => p.advance start input entry.performed) firstEq
      rw [firstEq, nextEq]
      rfl

/-- Discard the proposal and its provenance while retaining performed acts and
    the terminal state. This projection need not be an agent's actual record. -/
def performedReplay (p : Protocol State Input Action) (control : Controller State Input Action)
    (start : State) (inputs : List Input) : List (Option Action) × State :=
  let result := replay p control start inputs
  (result.1.map Entry.performed, result.2)

/-- Compare controllers on the states actually visited under the left controller. -/
def SamePerformedAlong (p : Protocol State Input Action)
    (left right : Controller State Input Action) (start : State) : List Input → Prop
  | [] => True
  | input :: rest =>
    let performed := (actual p left start input).performed
    performed = (actual p right start input).performed ∧
      SamePerformedAlong p left right (p.advance start input performed) rest

/-- AG03. Agreement on performed acts along one reached path exactly characterizes
    equality of projected histories and final state. -/
theorem performedReplay_eq_iff_same_along (p : Protocol State Input Action)
    (left right : Controller State Input Action) (start : State) (inputs : List Input) :
    performedReplay p left start inputs = performedReplay p right start inputs ↔
      SamePerformedAlong p left right start inputs := by
  induction inputs generalizing start with
  | nil => simp [performedReplay, replay, SamePerformedAlong]
  | cons first rest ih =>
    let a := (actual p left start first).performed
    let b := (actual p right start first).performed
    let next := fun performed => p.advance start first performed
    let prepend := fun performed (result : List (Option Action) × State) =>
      (performed :: result.1, result.2)
    change prepend a (performedReplay p left (next a) rest) =
      prepend b (performedReplay p right (next b) rest) ↔
      a = b ∧ SamePerformedAlong p left right (next a) rest
    constructor
    · intro fullEq
      have acts := List.cons.inj (congrArg Prod.fst fullEq)
      have finalEq := congrArg (fun (result : List (Option Action) × State) => result.2) fullEq
      refine ⟨acts.1, (ih (next a)).mp (Prod.ext ?_ ?_)⟩
      · simpa only [acts.1] using acts.2
      · simpa only [acts.1] using finalEq
    · rintro ⟨sameAct, sameTail⟩
      have tailEq := (ih (next a)).mpr sameTail
      rw [sameAct] at tailEq ⊢
      exact congrArg (prepend b) tailEq

/-- The controller predicts the actor's retained policy at each encountered
    state. It intervenes only on a different proposed act. -/
def redirectAlternatives [DecidableEq Action] (p : Protocol State Input Action) :
    Controller State Input Action :=
  fun state input proposed =>
    if proposed = p.choose state input then none else some (p.choose state input)

/-- AG04. Redirecting every rival attempt leaves the complete actual run intact. -/
theorem redirect_preserves_actual_replay [DecidableEq Action] (p : Protocol State Input Action)
    (start : State) (inputs : List Input) :
    replay p (redirectAlternatives p) start inputs = replay p withoutController start inputs := by
  induction inputs generalizing start with
  | nil => rfl
  | cons input rest ih =>
    have first : actual p (redirectAlternatives p) start input = actual p withoutController start input :=
      route_eq_without_if_idle p (redirectAlternatives p) start input _
        (by simp [redirectAlternatives])
    simp only [replay, first, ih]

/-- At any fixed opportunity, every tested proposal has the same performed
    outcome when redirected. A blocked nominal act still remains blocked. -/
theorem redirect_performed_independent_of_proposal [DecidableEq Action]
    (p : Protocol State Input Action) (state : State) (input : Input) (proposal : Action) :
    (route p (redirectAlternatives p) state input proposal).performed =
      (actual p withoutController state input).performed := by
  by_cases h : proposal = p.choose state input
  · simp [route, actual, redirectAlternatives, withoutController, h] <;> rfl
  · simp [route, actual, redirectAlternatives, withoutController, h] <;> rfl

/-- AG05. Even replacing the actor's policy over the entire schedule leaves the
    performed trajectory unchanged when the controller continues to enforce
    the original policy and state evolves only from the performed acts. -/
theorem redirect_erases_policy_variation [DecidableEq Action]
    (p : Protocol State Input Action) (alternate : State → Input → Action)
    (start : State) (inputs : List Input) :
    performedReplay {p with choose := alternate} (redirectAlternatives p) start inputs =
      performedReplay p withoutController start inputs := by
  induction inputs generalizing start with
  | nil => rfl
  | cons input rest ih =>
    let a := (route p (redirectAlternatives p) start input (alternate start input)).performed
    let b := (actual p withoutController start input).performed
    let next := fun performed => p.advance start input performed
    let prepend := fun performed (result : List (Option Action) × State) =>
      (performed :: result.1, result.2)
    change prepend a (performedReplay {p with choose := alternate} (redirectAlternatives p)
      (next a) rest) = prepend b (performedReplay p withoutController (next b) rest)
    have same : a = b := redirect_performed_independent_of_proposal p start input _
    rw [same]
    exact congrArg (prepend b) (ih (next b))

end FRT.Continuation.AgencyIntervention
