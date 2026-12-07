import FRT.Research.RelationshipEpisodes

namespace FRT.Continuation.PersistenceExit

/-- A physical separation requires intent and the resources or opportunity
    to move for at least one participant. Authorization is a separate state. -/
structure Observation where
  feasibleLeft : Bool
  feasibleRight : Bool
  moved : Bool

def Observation.valid (o : Observation) : Bool :=
  !o.moved || o.feasibleLeft || o.feasibleRight

def Observation.canAddMove (o : Observation) : Bool :=
  !o.moved && !(o.feasibleLeft && o.feasibleRight)

def Observation.explainedBy (o : Observation) (left right added : Bool) : Prop :=
  ((left && o.feasibleLeft) || (right && o.feasibleRight)) = o.moved ∧
    ((left || right) && !o.moved) = added

/-- A common opportunity change can create an extra move only where a
    nonmoving pair has at least one blocked participant. Intent may be
    dependent across individuals or correlated with feasibility. -/
theorem record_iff (o : Observation) (added : Bool) :
    (∃ left right : Bool, o.explainedBy left right added) ↔
      o.valid = true ∧ (added = true → o.canAddMove = true) := by
  obtain ⟨l, r, moved⟩ := o
  cases l <;> cases r <;> cases moved <;> cases added <;>
    simp [Bool.exists_bool, Observation.explainedBy, Observation.valid, Observation.canAddMove]

def additionCap : List Observation → Nat
  | [] => 0
  | o :: rest => o.canAddMove.toNat + additionCap rest

inductive CompatibleAdditions : List Observation → Nat → Prop
  | empty : CompatibleAdditions [] 0
  | cons {o rest n added} :
      (∃ left right, o.explainedBy left right added) →
      CompatibleAdditions rest n →
      CompatibleAdditions (o :: rest) (added.toNat + n)

/-- The complete integer set over unrestricted configurations for the same
    observed pairs. Holds without independence or a common latent preference. -/
theorem sharp_additions (observations : List Observation) (n : Nat) :
    CompatibleAdditions observations n ↔
      (∀ o ∈ observations, o.valid = true) ∧ n ≤ additionCap observations := by
  constructor
  · intro h
    induction h with
    | empty => simp [additionCap]
    | @cons o rest n added head tail ih =>
      obtain ⟨valid, cap⟩ := (record_iff o added).mp head
      have headBound : added.toNat ≤ o.canAddMove.toNat := by
        cases h : added <;> simp [h, cap]
      exact ⟨List.forall_mem_cons.mpr ⟨valid, ih.1⟩,
        Nat.add_le_add headBound ih.2⟩
  · induction observations generalizing n with
    | nil =>
      intro ⟨_, bound⟩
      have zero : n = 0 := Nat.eq_zero_of_le_zero bound
      subst n
      exact .empty
    | cons o rest ih =>
      intro ⟨valid, bound⟩
      obtain ⟨headValid, tailValid⟩ := List.forall_mem_cons.mp valid
      have zeroFits : ∃ left right, o.explainedBy left right false :=
        (record_iff o false).mpr ⟨headValid, by simp⟩
      cases cap : o.canAddMove with
      | false =>
        have tailBound : n ≤ additionCap rest := by simpa [additionCap, cap] using bound
        simpa using CompatibleAdditions.cons zeroFits (ih n ⟨tailValid, tailBound⟩)
      | true =>
        cases n with
        | zero => exact .cons zeroFits (ih 0 ⟨tailValid, Nat.zero_le _⟩)
        | succ n =>
          have tailBound : n ≤ additionCap rest := by
            simp [additionCap, cap] at bound
            omega
          have oneFits : ∃ left right, o.explainedBy left right true :=
            (record_iff o true).mpr ⟨headValid, fun _ => cap⟩
          simpa [Nat.add_comm] using CompatibleAdditions.cons oneFits (ih n ⟨tailValid, tailBound⟩)

open RelationshipEpisodes

/-- The current authorization's closure and the success of a requested
    physical move are different outcomes of a unilateral event. -/
def leave (s : Ledger) (episode : Nat) (physicalFeasibility : Bool) : Ledger × Bool :=
  (close s episode, physicalFeasibility)

theorem live_episode_closes_without_resources (s : Ledger) (live : s.phase ≠ none) :
    leave s s.nextId false = (⟨s.closedThrough + 1, none, false, false⟩, false) := by
  simp [leave, unilateral_close s live]

end FRT.Continuation.PersistenceExit
