import FRT.Research.EndogenousDynamics

namespace FRT.Continuation.RelationshipEpisodes

/-- One pair's formation protocol. The current attempt is numbered
closedThrough+1. Idle, proposed and active are none, some false and some true.
All earlier numbers denote closed attempts. This is not a full social state. -/
structure Ledger where
  closedThrough : Nat
  phase : Option Bool
  leftGrant : Bool
  rightGrant : Bool

def Ledger.nextId (s : Ledger) : Nat := s.closedThrough + 1

def initial : Ledger := ⟨0, none, false, false⟩

def propose (s : Ledger) (id : Nat) : Ledger :=
  if id = s.nextId ∧ s.phase = none then
    ⟨s.closedThrough, some false, false, false⟩ else s

/-- Side is supplied by the authenticated voluntary event boundary. -/
def approve (s : Ledger) (id : Nat) (left : Bool) : Ledger :=
  if id = s.nextId ∧ s.phase = some false then
    if left then {s with leftGrant := true} else {s with rightGrant := true}
  else s

def form (s : Ledger) (id : Nat) : Ledger :=
  if id = s.nextId ∧ s.phase = some false ∧
      s.leftGrant = true ∧ s.rightGrant = true then
    ⟨s.closedThrough, some true, false, false⟩ else s

/-- A verified event from either participant can close the current proposal
or episode. A fresh proposal can never reuse its number. -/
def close (s : Ledger) (id : Nat) : Ledger :=
  if id = s.nextId ∧ s.phase ≠ none then
    ⟨s.closedThrough+1, none, false, false⟩ else s

set_option genCtorIdx false in
inductive Event where
  | propose (id : Nat)
  | approve (id : Nat) (left : Bool)
  | form (id : Nat)
  | close (id : Nat)

def step (s : Ledger) : Event → Ledger
  | .propose id => propose s id
  | .approve id left => approve s id left
  | .form id => form s id
  | .close id => close s id

def run (s : Ledger) : List Event → Ledger
  | [] => s
  | e :: es => run (step s e) es

theorem fresh_proposal (s : Ledger) (idle : s.phase = none) :
    propose s s.nextId = ⟨s.closedThrough, some false, false, false⟩ := by
  simp [propose, idle]

theorem no_form_without_left (s : Ledger) (id : Nat) (denied : s.leftGrant = false) :
    form s id = s := by simp [form, denied]

theorem no_form_without_right (s : Ledger) (id : Nat) (denied : s.rightGrant = false) :
    form s id = s := by simp [form, denied]

theorem single_approval_preserves_other (s : Ledger) (id : Nat) :
    (approve s id true).rightGrant = s.rightGrant ∧
    (approve s id false).leftGrant = s.leftGrant := by
  unfold approve
  split <;> simp

theorem unilateral_close (s : Ledger) (live : s.phase ≠ none) :
    close s s.nextId = ⟨s.closedThrough+1, none, false, false⟩ := by
  simp [close, live]

/-- Stale events of every kind are inert, not only stale grants. -/
theorem stale_events_inert (s : Ledger) (id : Nat) (old : id ≤ s.closedThrough) :
    propose s id = s ∧ (∀ left, approve s id left = s) ∧
    form s id = s ∧ close s id = s := by
  have different : id ≠ s.nextId := by
    unfold Ledger.nextId
    omega
  simp [propose, approve, form, close, different]

theorem step_closed_monotone (s : Ledger) (e : Event) :
    s.closedThrough ≤ (step s e).closedThrough := by
  cases e with
  | propose id =>
    change s.closedThrough ≤ (propose s id).closedThrough
    unfold propose
    split <;> exact Nat.le_refl _
  | approve id left =>
    change s.closedThrough ≤ (approve s id left).closedThrough
    unfold approve
    split
    · cases left <;> exact Nat.le_refl _
    · exact Nat.le_refl _
  | form id =>
    change s.closedThrough ≤ (form s id).closedThrough
    unfold form
    split <;> exact Nat.le_refl _
  | close id =>
    change s.closedThrough ≤ (close s id).closedThrough
    unfold close
    split
    · exact Nat.le_succ _
    · exact Nat.le_refl _

theorem history_closed_monotone (s : Ledger) (events : List Event) :
    s.closedThrough ≤ (run s events).closedThrough := by
  induction events generalizing s with
  | nil => simp [run]
  | cons e es ih =>
    exact Nat.le_trans (step_closed_monotone s e) (ih (step s e))

/-- Once an ID is closed, no subsequent event sequence can make that
same ID eligible for a new proposal, grant, formation or closure. -/
theorem old_id_stays_stale (s : Ledger) (id : Nat) (old : id ≤ s.closedThrough)
    (events : List Event) :
    propose (run s events) id = run s events ∧
    (∀ left, approve (run s events) id left = run s events) ∧
    form (run s events) id = run s events ∧
    close (run s events) id = run s events :=
  stale_events_inert (run s events) id
    (Nat.le_trans old (history_closed_monotone s events))

/-- A concrete renewed episode has a fresh number and fresh grants. -/
def firstEpisode : Ledger := run initial
  [.propose 1, .approve 1 true, .approve 1 false, .form 1]

def secondProposal : Ledger := run firstEpisode [.close 1, .propose 2]

theorem renewed_requires_fresh :
    firstEpisode.phase = some true ∧
    secondProposal.phase = some false ∧
    (form secondProposal 2).phase = some false ∧
    (approve secondProposal 1 true).leftGrant = false := by decide

theorem fresh_mutual_renewal :
    (run secondProposal [.approve 2 true, .approve 2 false, .form 2]).phase = some true := by decide

end FRT.Continuation.RelationshipEpisodes
