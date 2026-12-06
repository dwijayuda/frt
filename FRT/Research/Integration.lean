import FRT.Research.Preference
import FRT.Research.Counterfactual
import FRT.Research.Stability
import FRT.Research.Consent
import FRT.Dynamics.Path

namespace FRT.Continuation

theorem Preference.strict_transitive {X : Type u} (p : Preference X) {x y z : X}
    (xy : Strict p.weak x y) (yz : Strict p.weak y z) : Strict p.weak x z :=
  ⟨p.transitive xy.1 yz.1, fun zx => xy.2 (p.transitive yz.1 zx)⟩

/-- Incomplete preferences have no comparison between distinct alternatives in this example. -/
def equalityPreference (X : Type u) : Preference X :=
  ⟨Eq, fun _ => rfl, fun xy yz => xy.trans yz⟩

theorem distinct_incomparable {X : Type u} {x y : X} (different : x ≠ y) :
    ¬ (equalityPreference X).weak x y ∧ ¬ (equalityPreference X).weak y x :=
  ⟨different, Ne.symm different⟩

/-- A binary ranking with one strictly preferred option. -/
def ranked (top : Bool) : Preference Bool where
  weak x y := x = y ∨ x = top
  reflexive x := Or.inl rfl
  transitive := by
    intro x y z xy yz
    rcases xy with eq | best
    · rw [eq]
      exact yz
    · exact Or.inr best

/-- Fixed ranking; only availability of its top alternative changes. -/
def menuFor (top available : Bool) (x : Bool) : Prop :=
  x = !top ∨ (available = true ∧ x = top)

def fixedChoice (top available : Bool) : Bool := if available then top else !top

theorem fixed_choice_strict (top available : Bool) :
    StrictBest (ranked top).weak (menuFor top available) (fixedChoice top available) := by
  cases top <;> cases available <;>
    (constructor
     · simp [menuFor, fixedChoice]
     · intro y hy hne
       cases y <;> simp_all [menuFor, fixedChoice, ranked, Strict])

theorem changing_top_strict (top : Bool) :
    StrictBest (ranked top).weak (fun _ => True) top := by
  refine ⟨trivial, ?_⟩
  intro y _ different
  exact ⟨Or.inr rfl, fun reverse => different (reverse.elim id id)⟩

/-- Every finite binary choice trace can be produced by a fixed ranking with hidden menus.
    The same trace can be produced by changing top-ranked alternatives with a full menu.
    This is a construction, not evidence that real agents have these mechanisms. -/
def availabilityTrace (top : Bool) (choices : List Bool) : List Bool :=
  choices.map fun x => x == top

theorem fixed_ranking_matches_trace (top : Bool) (choices : List Bool) :
    (availabilityTrace top choices).map (fixedChoice top) = choices := by
  induction choices with
  | nil => rfl
  | cons x xs ih =>
    change fixedChoice top (x == top) ::
      (availabilityTrace top xs).map (fixedChoice top) = x :: xs
    rw [ih]
    cases top <;> cases x <;> rfl

/-- Count transitions that actually change the state, along any finite action list. -/
def moveCount {X : Type u} {A : Type v} [DecidableEq X]
    (step : A → X → X) (x : X) : List A → Nat
  | [] => 0
  | a :: tail => (if step a x = x then 0 else 1) + moveCount step (step a x) tail

/-- A uniform decreasing rank bounds the total number of genuine state changes under arbitrary
    action sequences, including realized adaptive sequences. No claim about when a future action
    will occur follows from this finite bound. -/
theorem changes_plus_final_rank_le {X : Type u} {A : Type v} [DecidableEq X]
    (step : A → X → X) (rank : X → Nat)
    (decreases : ∀ a x, step a x ≠ x → rank (step a x) < rank x)
    (x : X) (actions : List A) :
    moveCount step x actions + rank (runActions step x actions) ≤ rank x := by
  induction actions generalizing x with
  | nil => simp [moveCount, runActions]
  | cons a tail ih =>
    change (if step a x = x then 0 else 1) + moveCount step (step a x) tail +
      rank (runActions step (step a x) tail) ≤ rank x
    have rest := ih (step a x)
    by_cases fixed : step a x = x
    · simpa [fixed] using rest
    · have drop := decreases a x fixed
      simp [fixed] <;> omega

/-- A joint plan must be acceptable to each required participant. No interpersonal utility
    aggregation or majority vote can stand in for this requirement. -/
def JointlyAcceptable {Agent : Type u} {Plan : Type v}
    (required : Agent → Prop) (accepts : Agent → Plan → Prop) (p : Plan) : Prop :=
  (∃ i, required i) ∧ ∀ i, required i → accepts i p

theorem refusal_blocks_joint_plan {Agent : Type u} {Plan : Type v}
    {required : Agent → Prop} {accepts : Agent → Plan → Prop} {p : Plan} {i : Agent}
    (member : required i) (refusal : ¬ accepts i p) :
    ¬ JointlyAcceptable required accepts p :=
  fun joint => refusal (joint.2 i member)

-- Direct pattern matching avoids the optional unsafe runtime constructor-index helper.
set_option genCtorIdx false in
inductive ConsentEvent (Agent : Type u) (Scope : Type v) where
  | grant (who : Agent) (scope : Scope)
  | revoke (who : Agent) (scope : Scope)
  | exit (who : Agent)
  | rejoin (who : Agent)

namespace Authorization

variable {Agent : Type u} {Scope : Type v} [DecidableEq Agent] [DecidableEq Scope]

def applyEvent (s : Authorization Agent Scope) : ConsentEvent Agent Scope → Authorization Agent Scope
  | .grant i k => s.grant i k
  | .revoke i k => s.revoke i k
  | .exit i => s.exit i
  | .rejoin i => s.rejoin i

def GrantsAt (who : Agent) (scope : Scope) : ConsentEvent Agent Scope → Prop
  | .grant i k => i = who ∧ k = scope
  | _ => False

def applyEvents (s : Authorization Agent Scope) : List (ConsentEvent Agent Scope) → Authorization Agent Scope
  | [] => s
  | e :: es => applyEvents (s.applyEvent e) es

theorem denial_preserved_without_grant (s : Authorization Agent Scope) (who : Agent)
    (scope : Scope) (e : ConsentEvent Agent Scope) (denied : s.granted who scope = false)
    (noGrant : ¬ GrantsAt who scope e) :
    (s.applyEvent e).granted who scope = false := by
  cases e with
  | grant i k =>
    by_cases sameAgent : who = i
    · by_cases sameScope : scope = k
      · exact False.elim (noGrant ⟨sameAgent.symm, sameScope.symm⟩)
      · simp [applyEvent, grant, sameScope, denied]
    · simp [applyEvent, grant, sameAgent, denied]
  | revoke i k => simp [applyEvent, revoke, denied]
  | exit i => simp [applyEvent, exit, denied]
  | rejoin i => simp [applyEvent, rejoin, denied]

/-- Revoked permission cannot reappear through unrelated events or rejoining.
    Only a new matching grant can possibly restore it. -/
theorem denial_persists_over_history (s : Authorization Agent Scope) (who : Agent)
    (scope : Scope) (events : List (ConsentEvent Agent Scope))
    (denied : s.granted who scope = false)
    (noGrant : ∀ e ∈ events, ¬ GrantsAt who scope e) :
    (s.applyEvents events).granted who scope = false := by
  induction events generalizing s with
  | nil => exact denied
  | cons e es ih =>
    change ((s.applyEvent e).applyEvents es).granted who scope = false
    apply ih
    · exact denial_preserved_without_grant s who scope e denied (noGrant e (by simp))
    · intro ev mem
      exact noGrant ev (by simp [mem])

/-- If a required participant's permission was denied and no fresh grant occurred, the
    joint action remains unauthorized after the entire recorded history. -/
theorem denied_history_blocks_joint_action (s : Authorization Agent Scope)
    {required : Agent → Prop} {who : Agent} (member : required who) (scope : Scope)
    (events : List (ConsentEvent Agent Scope)) (denied : s.granted who scope = false)
    (noGrant : ∀ e ∈ events, ¬ GrantsAt who scope e) :
    ¬ (s.applyEvents events).Permits required scope := by
  intro permitted
  have h := denial_persists_over_history s who scope events denied noGrant
  exact Bool.noConfusion (h.symm.trans (permitted.2 who member).2)

end Authorization
end FRT.Continuation
