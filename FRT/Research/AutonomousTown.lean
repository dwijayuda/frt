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

end FRT.AutonomousTown
