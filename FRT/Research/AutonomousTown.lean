import Std

namespace FRT.AutonomousTown

/-- AW01. In one scheduled slot, an actor's memory is refreshed only for
    the contact recorded by the observation channel. -/
def refresh {Agent Quality : Type} [DecidableEq Agent]
    (memory : Agent → Option Quality) (contact : Option Agent)
    (actual : Agent → Quality) (target : Agent) : Option Quality :=
  if contact = some target then some (actual target) else memory target

theorem noContactPreservesMemory {Agent Quality : Type} [DecidableEq Agent]
    (memory : Agent → Option Quality) (contact : Option Agent)
    (actual : Agent → Quality) (target : Agent) (h : contact ≠ some target) :
    refresh memory contact actual target = memory target := by
  simp [refresh, h]

/-- AW02. Contact and observed values determine the next observation record.
    An arbitrary deterministic local decision using it cannot distinguish
    the two worlds in this slot when they agree on the observed contact. -/
theorem localDecisionInvariant {Agent Quality Decision : Type} [DecidableEq Agent]
    (memory : Agent → Option Quality) (contact : Option Agent)
    (left right : Agent → Quality) (decide : (Agent → Option Quality) → Decision)
    (h : ∀ target, contact = some target → left target = right target) :
    decide (refresh memory contact left) = decide (refresh memory contact right) := by
  congr 1
  funext target
  by_cases seen : contact = some target
  · simp [refresh, seen, h target seen]
  · simp [refresh, seen]

/-- AW03. A fixed encounter trace that never exposes a target gives no new
    observation of that target, even when all its actual values vary. -/
def replay {Agent Quality : Type} [DecidableEq Agent]
    (slots : List (Option Agent × (Agent → Quality))) (memory : Agent → Option Quality) :
    Agent → Option Quality :=
  match slots with
  | [] => memory
  | (contact, actual) :: rest => replay rest (refresh memory contact actual)

theorem replayPreservesUnseen {Agent Quality : Type} [DecidableEq Agent]
    (slots : List (Option Agent × (Agent → Quality))) (memory : Agent → Option Quality)
    (target : Agent) (h : ∀ slot ∈ slots, slot.1 ≠ some target) :
    replay slots memory target = memory target := by
  induction slots generalizing memory with
  | nil => rfl
  | cons head rest ih =>
    obtain ⟨contact, actual⟩ := head
    have hTail : ∀ slot ∈ rest, slot.1 ≠ some target :=
      fun slot hs => h slot (List.mem_cons_of_mem _ hs)
    have hHead : contact ≠ some target := h (contact, actual) (by simp)
    change replay rest (refresh memory contact actual) target = memory target
    rw [ih _ hTail, noContactPreservesMemory _ _ _ _ hHead]

/-- Newest-first, an audience sees only its own most recent retained events. -/
def audienceView {Event : Type} (limit : Nat) (visible : Event → Bool) (log : List Event) :
    List Event := (log.filter visible).take limit

def retainFor {Event : Type} (limit : Nat) (visible : Event → Bool)
    (event : Event) (previous : List Event) : List Event :=
  if visible event then (event :: previous).take limit else previous

/-- Online projection agrees with filtering the full trace before truncation. -/
theorem retainFor_exact {Event : Type} (limit : Nat) (visible : Event → Bool)
    (event : Event) (log : List Event) :
    retainFor limit visible event (audienceView limit visible log) =
      audienceView limit visible (event :: log) := by
  cases h : visible event
  · simp [retainFor, audienceView, h]
  · cases limit with
    | zero => simp [retainFor, audienceView, h]
    | succ n => simp [retainFor, audienceView, h, List.take_take]

/-- With a shared count limit before filtering, one invisible event hides
    the most recent previously visible event. -/
theorem capBeforeFilterHidesVisible {Event : Type} (visible : Event → Bool)
    (shown hidden : Event) (shownTrue : visible shown = true) (hiddenFalse : visible hidden = false) :
    (([hidden, shown].take 1).filter visible) ≠ audienceView 1 visible [hidden, shown] := by
  simp [audienceView, shownTrue, hiddenFalse]

end FRT.AutonomousTown
