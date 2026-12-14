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

/-- An intervention can retain or open feasibility independently for the
    two participants. Intention is the same in the two regimes. -/
structure SelectiveOpening where
  observed : Observation
  feasibleLeftAfter : Bool
  feasibleRightAfter : Bool

def SelectiveOpening.valid (o : SelectiveOpening) : Bool :=
  o.observed.valid && (!o.observed.feasibleLeft || o.feasibleLeftAfter) &&
    (!o.observed.feasibleRight || o.feasibleRightAfter)

def SelectiveOpening.canAddMove (o : SelectiveOpening) : Bool :=
  !o.observed.moved &&
    ((o.feasibleLeftAfter && !o.observed.feasibleLeft) ||
      (o.feasibleRightAfter && !o.observed.feasibleRight))

def SelectiveOpening.explainedBy (o : SelectiveOpening) (left right added : Bool) : Prop :=
  o.valid = true ∧
    ((left && o.observed.feasibleLeft) || (right && o.observed.feasibleRight)) = o.observed.moved ∧
    (((left && o.feasibleLeftAfter) || (right && o.feasibleRightAfter)) && !o.observed.moved) = added

/-- A selective opening can create an additional move exactly when the
    record shows no move and at least one blocked participant gains access. -/
theorem selective_record_iff (o : SelectiveOpening) (added : Bool) :
    (∃ left right, o.explainedBy left right added) ↔
      o.valid = true ∧ (added = true → o.canAddMove = true) := by
  obtain ⟨⟨l, r, moved⟩, nextL, nextR⟩ := o
  cases l <;> cases r <;> cases moved <;> cases nextL <;> cases nextR <;> cases added <;>
    simp [Bool.exists_bool, SelectiveOpening.explainedBy, SelectiveOpening.valid,
      SelectiveOpening.canAddMove, Observation.valid]

inductive CompatibleSelectiveAdditions : List SelectiveOpening → Nat → Prop
  | empty : CompatibleSelectiveAdditions [] 0
  | cons {o rest n added} :
      (∃ left right, o.explainedBy left right added) →
      CompatibleSelectiveAdditions rest n →
      CompatibleSelectiveAdditions (o :: rest) (added.toNat + n)

-- The previous bound needs only the per-record compatibility of the extra
-- move bit. This representative preserves those possibilities, not the
-- original participant intentions or access masks.
private def boundRecord (o : SelectiveOpening) : Observation :=
  if o.valid then ⟨true, !o.canAddMove, false⟩ else ⟨false, false, true⟩

private theorem boundRecord_valid (o : SelectiveOpening) :
    (boundRecord o).valid = o.valid := by
  cases h : o.valid <;> simp [boundRecord, Observation.valid, h]

private theorem boundRecord_cap (o : SelectiveOpening) (valid : o.valid = true) :
    (boundRecord o).canAddMove = o.canAddMove := by
  simp [boundRecord, Observation.canAddMove, valid]

private theorem boundRecord_explained (o : SelectiveOpening) (added : Bool) :
    (∃ left right, o.explainedBy left right added) ↔
      (∃ left right, (boundRecord o).explainedBy left right added) := by
  rw [selective_record_iff, record_iff, boundRecord_valid]
  constructor
  · intro ⟨valid, cap⟩
    exact ⟨valid, fun h => (boundRecord_cap o valid).trans (cap h)⟩
  · intro ⟨valid, cap⟩
    exact ⟨valid, fun h => (boundRecord_cap o valid).symm.trans (cap h)⟩

private theorem selective_additions_map (plans : List SelectiveOpening) (n : Nat) :
    CompatibleSelectiveAdditions plans n ↔ CompatibleAdditions (plans.map boundRecord) n := by
  constructor
  · intro h
    induction h with
    | empty => exact .empty
    | @cons o rest n added head tail ih =>
      exact .cons ((boundRecord_explained o added).mp head) ih
  · induction plans generalizing n with
    | nil =>
      intro h
      cases h
      exact .empty
    | cons o rest ih =>
      intro h
      cases h with
      | cons head tail => exact .cons ((boundRecord_explained o _).mpr head) (ih _ tail)

private theorem selective_cap_map (plans : List SelectiveOpening)
    (valid : ∀ o ∈ plans, o.valid = true) :
    additionCap (plans.map boundRecord) = (plans.map fun o => o.canAddMove.toNat).sum := by
  induction plans with
  | nil => rfl
  | cons o rest ih =>
    obtain ⟨headValid, tailValid⟩ := List.forall_mem_cons.mp valid
    simp [additionCap, boundRecord_cap o headValid, ih tailValid]

/-- Every integer up to the number of eligible records is attained. The
    collection model places no constraints linking one record to another. -/
theorem sharp_selective_additions (plans : List SelectiveOpening) (n : Nat) :
    CompatibleSelectiveAdditions plans n ↔
      (∀ o ∈ plans, o.valid = true) ∧ n ≤ (plans.map fun o => o.canAddMove.toNat).sum := by
  rw [selective_additions_map, sharp_additions]
  have valid_iff : (∀ o ∈ plans.map boundRecord, o.valid = true) ↔ (∀ o ∈ plans, o.valid = true) := by
    simp [boundRecord_valid]
  rw [valid_iff]
  exact and_congr_right fun valid => by rw [selective_cap_map plans valid]

open RelationshipEpisodes

/-- The current authorization's closure and the success of a requested
    physical move are different outcomes of a unilateral event. -/
def leave (s : Ledger) (episode : Nat) (physicalFeasibility : Bool) : Ledger × Bool :=
  (close s episode, physicalFeasibility)

theorem live_episode_closes_without_resources (s : Ledger) (live : s.phase ≠ none) :
    leave s s.nextId false = (⟨s.closedThrough + 1, none, false, false⟩, false) := by
  simp [leave, unilateral_close s live]

end FRT.Continuation.PersistenceExit
