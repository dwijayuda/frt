import FRT.Research.Consent

namespace FRT.Continuation.Communication

set_option genCtorIdx false in
inductive Channel where
  | text | inPerson
  deriving Repr

/-- The small response model uses four coordinates. Other relational
    properties have no stipulated effect and cannot be inferred here. -/
structure PrivateState where
  attraction : Bool
  friendliness : Bool
  available : Bool
  comfortable : Bool

/-- Quotient of private state used by this particular response channel. -/
def observableFactors (s : PrivateState) : Bool × Bool :=
  (s.attraction || s.friendliness, s.available && s.comfortable)

/-- Topic identifies a semantic vertex. An optional earlier turn identifies
    the parent of a follow-up. Commands are separate from received events. -/
structure Turn where
  topic : Nat
  parent : Option Nat
  channel : Channel
  sent : Bool
  replyChosen : Bool
  disclosureChosen : Bool
  disclosureInScope : Bool

set_option genCtorIdx false in
inductive Evidence where
  | noMessage
  | replied (topic : Nat) (parent : Option Nat) (channel : Channel)
      (delayed : Bool) (disclosed : Bool)
  deriving Repr

/-- A person's choice to decline dominates any modeled inclination. A disclosed
    item requires a positive choice and a topic boundary. Silence is pooled
    across several possible causes by this observation interface. -/
def evidenceOf (s : PrivateState) (t : Turn) : Evidence :=
  let (inclination, ready) := observableFactors s
  if t.sent && t.replyChosen && inclination then
    .replied t.topic t.parent t.channel (!ready) (t.disclosureChosen && t.disclosureInScope)
  else .noMessage

theorem evidence_factors {x y : PrivateState} (same : observableFactors x = observableFactors y)
    (t : Turn) : evidenceOf x t = evidenceOf y t := by simp [evidenceOf, same]

theorem refusal_has_no_message (s : PrivateState) (t : Turn)
    (refused : t.replyChosen = false) : evidenceOf s t = .noMessage := by
  simp [evidenceOf, refused]

theorem out_of_scope_no_disclosure (s : PrivateState) (t : Turn)
    (blocked : t.disclosureInScope = false) :
    evidenceOf s t ≠ .replied t.topic t.parent t.channel delayed true := by
  intro impossible
  let disclosed : Evidence → Bool
    | .replied _ _ _ _ flag => flag
    | .noMessage => false
  have flag := congrArg disclosed impossible
  simp only [evidenceOf, blocked, Bool.and_false] at flag
  split at flag <;> contradiction

/-- All policy inputs are computed from earlier observations. A missing action
    stops this finite experiment. The chronological history is appended once. -/
def run (advance : PrivateState → Turn → PrivateState)
    (policy : List Evidence → Option Turn) : Nat → PrivateState → List Evidence → List Evidence
  | 0, _, history => history
  | k+1, state, history =>
    match policy history with
    | none => history
    | some turn =>
      run advance policy k (advance state turn) (history ++ [evidenceOf state turn])

/-- Observational congruence extends to every finite horizon of every common
    observation-based policy if the two dynamics preserve the matched factors. -/
theorem adaptive_trace_eq (moveX moveY : PrivateState → Turn → PrivateState)
    (preserves : ∀ x y t, observableFactors x = observableFactors y →
      observableFactors (moveX x t) = observableFactors (moveY y t))
    (policy : List Evidence → Option Turn) (horizon : Nat) (x y : PrivateState)
    (same : observableFactors x = observableFactors y) (history : List Evidence) :
    run moveX policy horizon x history = run moveY policy horizon y history := by
  induction horizon generalizing x y history with
  | zero => rfl
  | succ k ih =>
    cases h : policy history with
    | none => simp [run, h]
    | some turn =>
      simp only [run, h, evidence_factors same turn]
      exact ih _ _ (preserves _ _ _ same) _

def attracted : PrivateState := ⟨true, false, false, true⟩
def friendly : PrivateState := ⟨false, true, true, false⟩
def unchanged (s : PrivateState) (_ : Turn) := s

/-- Identical trajectories despite opposite attraction and friendliness and
    different causes of delayed completion. The witnesses include disclosure. -/
theorem opposed_attraction_same_adaptive_evidence
    (policy : List Evidence → Option Turn) (horizon : Nat) :
    attracted.attraction ≠ friendly.attraction ∧
      run unchanged policy horizon attracted [] = run unchanged policy horizon friendly [] := by
  refine ⟨by decide, ?_⟩
  exact adaptive_trace_eq unchanged unchanged (fun _ _ _ h => h) policy horizon
    attracted friendly rfl []

def changingAttraction (s : PrivateState) (_ : Turn) : PrivateState :=
  { s with
    attraction := if s.attraction || s.friendliness then !s.attraction else false
    friendliness := s.attraction || s.friendliness }

def changingContext (s : PrivateState) (_ : Turn) : PrivateState :=
  { s with available := s.comfortable, comfortable := s.available }

theorem attraction_move_preserves (s : PrivateState) (t : Turn) :
    observableFactors (changingAttraction s t) = observableFactors s := by
  cases s with
  | mk attraction friendliness available comfortable =>
    cases attraction <;> cases friendliness <;> rfl

theorem context_move_preserves (s : PrivateState) (t : Turn) :
    observableFactors (changingContext s t) = observableFactors s := by
  simp [observableFactors, changingContext, Bool.and_comm]

/-- The two rivals may keep changing privately without producing different
    feedback histories. Attrition and private policies are separate questions. -/
theorem evolving_rivals_same_evidence (policy : List Evidence → Option Turn) (horizon : Nat) :
    run changingAttraction policy horizon attracted [] =
      run changingContext policy horizon friendly [] := by
  refine adaptive_trace_eq changingAttraction changingContext ?_ policy horizon
    attracted friendly rfl []
  intro x y t same
  rw [attraction_move_preserves, context_move_preserves, same]

def fictionalTurns : List Turn :=
  [⟨0, none, .text, true, true, false, true⟩,
   ⟨1, some 0, .text, true, true, true, true⟩,
   ⟨2, some 1, .inPerson, true, false, false, false⟩]

theorem fictional_transcript :
    fictionalTurns.map (evidenceOf attracted) =
      [.replied 0 none .text true false, .replied 1 (some 0) .text true true,
       .noMessage] ∧
    fictionalTurns.map (evidenceOf friendly) = fictionalTurns.map (evidenceOf attracted) :=
  ⟨rfl, rfl⟩

/-- Cross-posting the same received evidence preserves its information
    partition, regardless of the dependence in the underlying states. -/
theorem mirrored_observations_same_partition {World Signal : Type}
    (observe : World → Signal) (x y : World) :
    (observe x, observe x) = (observe y, observe y) ↔ observe x = observe y := by
  constructor
  · exact congrArg Prod.fst
  · intro same
    rw [same]

set_option genCtorIdx false in
inductive SpeechAct where
  | ordinary | disclose | proposeMeeting | agreeToMeet | declareCommitment
  | grant (agent : Bool) (scope : Nat)
  | revoke (agent : Bool) (scope : Nat)
  | leave (agent : Bool)

/-- A meeting agreement and a declaration are distinct from the protocol's
    executable authorization grants. This formal state is a local model. -/
def ledgerStep (s : Authorization Bool Nat) : SpeechAct → Authorization Bool Nat
  | .grant who scope => s.grant who scope
  | .revoke who scope => s.revoke who scope
  | .leave who => s.exit who
  | _ => s

theorem meeting_and_commitment_do_not_extend_scope (s : Authorization Bool Nat) :
    ledgerStep (ledgerStep s .agreeToMeet) .declareCommitment = s := rfl

theorem grant_on_other_scope_cannot_undo_withdrawal (s : Authorization Bool Nat)
    (who : Bool) {closed unrelated : Nat} (different : unrelated ≠ closed) :
    (ledgerStep (ledgerStep s (.revoke who closed)) (.grant who unrelated)).granted who closed =
      false := by
  exact Authorization.other_scope_does_not_restore s who (Ne.symm different)

end FRT.Continuation.Communication
