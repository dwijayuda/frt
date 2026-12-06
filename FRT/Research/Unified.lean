import FRT.Research.Integration

namespace FRT.Continuation

/-- The required participant list is declared by the action specification, not by
    the agent proposing it. An empty list cannot authorize a joint interaction. -/
def authorized {Agent : Type u} {Scope : Type v} (auth : Authorization Agent Scope)
    (required : List Agent) (scope : Scope) : Bool :=
  match required with
  | [] => false
  | _ :: _ => required.all fun i => auth.active i && auth.granted i scope

theorem authorized_iff {Agent : Type u} {Scope : Type v} (auth : Authorization Agent Scope)
    (required : List Agent) (scope : Scope) :
    authorized auth required scope = true ↔ auth.Permits (fun i => i ∈ required) scope := by
  cases required with
  | nil => simp [authorized, Authorization.Permits]
  | cons head tail =>
    change (List.all (head :: tail) (fun i => auth.active i && auth.granted i scope) = true) ↔ _
    rw [List.all_eq_true]
    constructor
    · intro all
      refine ⟨⟨head, by simp⟩, ?_⟩
      intro i member
      exact Bool.and_eq_true_iff.mp (all i member)
    · intro permitted i member
      exact Bool.and_eq_true_iff.mpr (permitted.2 i member)

/-- A world may contain individual states, preferences, commitments, directed/shared
    relational properties, memory and context. Authorization is deliberately separate. -/
structure Session (World : Type u) (Agent : Type v) (Scope : Type w) where
  world : World
  auth : Authorization Agent Scope

/-- Deterministic finite-action interface. Acceptance is a separately specified
    current willingness signal, NOT inferred from attraction or commitment.
    The observer interface is a declared projection, not omniscient access. -/
structure RelationalKernel (World : Type u) (Agent : Type v) (Scope : Type w)
    (Action : Type a) (Observation : Type o) where
  required : Action → List Agent
  scope : Action → Scope
  feasible : World → Action → Bool
  willing : World → Agent → Action → Bool
  transition : Action → World → World
  observe : Agent → World → Observation

namespace RelationalKernel

variable {World : Type u} {Agent : Type v} {Scope : Type w} {Action : Type a}
    {Observation : Type o}

def allowed (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) : Bool :=
  authorized s.auth (K.required a) (K.scope a) &&
    (K.feasible s.world a && (K.required a).all fun i => K.willing s.world i a)

theorem allowed_iff (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) :
    K.allowed s a = true ↔
      s.auth.Permits (fun i => i ∈ K.required a) (K.scope a) ∧
      K.feasible s.world a = true ∧
      (∀ i ∈ K.required a, K.willing s.world i a = true) := by
  unfold allowed
  rw [Bool.and_eq_true_iff, Bool.and_eq_true_iff, authorized_iff, List.all_eq_true]

/-- A blocked proposal is a stutter in this world abstraction. The caller can
    separately inspect the success bit; no promise about real refusal effects. -/
def attempt (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) : Session World Agent Scope :=
  if K.allowed s a then { s with world := K.transition a s.world } else s

theorem attempt_auth_unchanged (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) :
    (K.attempt s a).auth = s.auth := by
  unfold attempt
  split <;> rfl

theorem attempt_blocked (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) (blocked : K.allowed s a = false) :
    K.attempt s a = s := by simp [attempt, blocked]

theorem attempt_permitted_world (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) (allowed : K.allowed s a = true) :
    (K.attempt s a).world = K.transition a s.world := by simp [attempt, allowed]

theorem denied_blocks (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) {i : Agent}
    (member : i ∈ K.required a) (denied : s.auth.granted i (K.scope a) = false) :
    K.allowed s a = false := by
  cases h : K.allowed s a with
  | false => rfl
  | true =>
    have granted := ((K.allowed_iff s a).mp h).1.2 i member |>.2
    exact False.elim (Bool.noConfusion (denied.symm.trans granted))

theorem refusal_blocks (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) {i : Agent}
    (member : i ∈ K.required a) (refusal : K.willing s.world i a = false) :
    K.allowed s a = false := by
  cases h : K.allowed s a with
  | false => rfl
  | true =>
    have accepts := ((K.allowed_iff s a).mp h).2.2 i member
    exact False.elim (Bool.noConfusion (refusal.symm.trans accepts))

/-- The rank applies to world changes, not to the authorization ledger.
    Grant, exit and revoke are never restricted by this rank. -/
theorem attempt_rank_nonincrease (K : RelationalKernel World Agent Scope Action Observation)
    (rank : World → Nat) (decrease : ∀ a x, rank (K.transition a x) ≤ rank x)
    (s : Session World Agent Scope) (a : Action) :
    rank (K.attempt s a).world ≤ rank s.world := by
  unfold attempt
  split
  · exact decrease a s.world
  · exact Nat.le_refl _

end RelationalKernel

def eventOwner {Agent : Type u} {Scope : Type v} : ConsentEvent Agent Scope → Agent
  | .grant i _ => i
  | .revoke i _ => i
  | .exit i => i
  | .rejoin i => i

/-- The caller identity is assumed supplied by a trusted boundary.
    This is not a cryptographic authentication implementation. -/
def submit {World : Type u} {Agent : Type v} {Scope : Type w}
    [DecidableEq Agent] [DecidableEq Scope]
    (s : Session World Agent Scope) (actor : Agent) (e : ConsentEvent Agent Scope) :
    Session World Agent Scope :=
  if actor = eventOwner e then { s with auth := s.auth.applyEvent e } else s

theorem submit_wrong_owner {World : Type u} {Agent : Type v} {Scope : Type w}
    [DecidableEq Agent] [DecidableEq Scope]
    (s : Session World Agent Scope) (actor : Agent) (e : ConsentEvent Agent Scope)
    (wrong : actor ≠ eventOwner e) : submit s actor e = s := by simp [submit, wrong]

theorem submit_world_unchanged {World : Type u} {Agent : Type v} {Scope : Type w}
    [DecidableEq Agent] [DecidableEq Scope]
    (s : Session World Agent Scope) (actor : Agent) (e : ConsentEvent Agent Scope) :
    (submit s actor e).world = s.world := by unfold submit; split <;> rfl

set_option genCtorIdx false in
inductive SessionEvent (Agent : Type u) (Scope : Type v) (Action : Type w) where
  | control (actor : Agent) (event : ConsentEvent Agent Scope)
  | propose (action : Action)

namespace RelationalKernel

variable {World : Type u} {Agent : Type v} {Scope : Type w} {Action : Type a}
    {Observation : Type o} [DecidableEq Agent] [DecidableEq Scope]

def advance (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) : SessionEvent Agent Scope Action → Session World Agent Scope
  | .control actor e => submit s actor e
  | .propose a => K.attempt s a

def replay (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) : List (SessionEvent Agent Scope Action) → Session World Agent Scope
  | [] => s
  | e :: es => K.replay (K.advance s e) es

def MatchingGrant (who : Agent) (scope : Scope) : SessionEvent Agent Scope Action → Prop
  | .control actor (.grant i k) => actor = who ∧ i = who ∧ k = scope
  | _ => False

theorem advance_preserves_denial (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (who : Agent) (scope : Scope)
    (e : SessionEvent Agent Scope Action)
    (denied : s.auth.granted who scope = false) (noGrant : ¬ MatchingGrant who scope e) :
    (K.advance s e).auth.granted who scope = false := by
  cases e with
  | propose a =>
    rw [advance, attempt_auth_unchanged]
    exact denied
  | control actor e =>
    change (submit s actor e).auth.granted who scope = false
    by_cases correct : actor = eventOwner e
    · have noOriginal : ¬ Authorization.GrantsAt who scope e := by
        intro grant
        cases e with
        | grant i k =>
          obtain ⟨hi, hk⟩ := grant
          exact noGrant ⟨correct.trans hi, hi, hk⟩
        | revoke i k => exact grant
        | exit i => exact grant
        | rejoin i => exact grant
      simp only [submit, correct, ite_true]
      exact Authorization.denial_preserved_without_grant s.auth who scope e denied noOriginal
    · rw [submit_wrong_owner s actor e correct]
      exact denied

theorem replay_preserves_denial (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (who : Agent) (scope : Scope)
    (events : List (SessionEvent Agent Scope Action))
    (denied : s.auth.granted who scope = false)
    (noGrant : ∀ e ∈ events, ¬ MatchingGrant who scope e) :
    (K.replay s events).auth.granted who scope = false := by
  induction events generalizing s with
  | nil => exact denied
  | cons e es ih =>
    change (K.replay (K.advance s e) es).auth.granted who scope = false
    apply ih
    · exact K.advance_preserves_denial s who scope e denied (noGrant e (by simp))
    · intro event member
      exact noGrant event (by simp [member])

/-- No interaction or forged/unrelated control event restores denied authorization.
    The final proposal is therefore blocked if the required grant has not been renewed. -/
theorem replay_denial_blocks (K : RelationalKernel World Agent Scope Action Observation)
    (s : Session World Agent Scope) (a : Action) {who : Agent}
    (member : who ∈ K.required a) (events : List (SessionEvent Agent Scope Action))
    (denied : s.auth.granted who (K.scope a) = false)
    (noGrant : ∀ e ∈ events, ¬ MatchingGrant who (K.scope a) e) :
    K.attempt (K.replay s events) a = K.replay s events :=
  K.attempt_blocked _ _ (K.denied_blocks _ _ member
    (K.replay_preserves_denial s who (K.scope a) events denied noGrant))

end RelationalKernel
end FRT.Continuation
