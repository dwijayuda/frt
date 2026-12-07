import FRT.Research.ConcernIdentification

namespace FRT.Continuation.Concern

private instance (r : Response) (x : Int) : Decidable (r.compatible x) := by
  unfold Response.compatible
  split <;> infer_instance

/-- An incompatible observed response requires a flipped label at the same cost. -/
def violations (x : Int) : List Response → Nat
  | [] => 0
  | r :: rs => violations x rs + if r.compatible x then 0 else 1

/-- Flip the choice label while keeping the cost of its menu fixed. -/
def Response.flip (r : Response) : Response := {r with helped := !r.helped}

private theorem flip_compatible {r : Response} {x : Int} (h : ¬ r.compatible x) :
    r.flip.compatible x := by
  cases r with
  | mk cost helped =>
    cases helped <;> simp [Response.flip, Response.compatible] at * <;> omega

/-- A corrected trace uses the original costs and either keeps or flips each label. -/
inductive Repair (x : Int) : List Response → Nat → Prop where
  | nil : Repair x [] 0
  | keep {rs n} (r : Response) : r.compatible x → Repair x rs n → Repair x (r :: rs) n
  | flip {rs n} (r : Response) : r.flip.compatible x → Repair x rs n → Repair x (r :: rs) (n + 1)

/-- Repair every incompatible record, leaving the compatible labels unchanged. -/
theorem repair_at_violations (x : Int) (records : List Response) :
    Repair x records (violations x records) := by
  induction records with
  | nil => exact .nil
  | cons r rs ih =>
    by_cases h : r.compatible x
    · simpa [violations, h] using Repair.keep r h ih
    · simpa [violations, h] using Repair.flip r (flip_compatible h) ih

/-- Every compatible repair uses at least as many flips as the violation count. -/
theorem Repair.violations_le {x records n} (repair : Repair x records n) :
    violations x records ≤ n := by
  induction repair with
  | nil => simp [violations]
  | keep r h _ ih => simpa [violations, h] using ih
  | flip r _ _ ih =>
    by_cases h : r.compatible x <;> simp [violations, h] <;> omega

private def restrictViolation (i : Interval) (r : Response) : Interval :=
  if r.helped then (i.1, min i.2 (r.cost - 1))
  else (max i.1 (r.cost + 1), i.2)

private theorem within_restrictViolation (i : Interval) (r : Response) (x : Int) :
    Within (restrictViolation i r) x ↔ Within i x ∧ ¬ r.compatible x := by
  cases r with
  | mk cost helped =>
    cases helped <;> simp [restrictViolation, Within, Response.compatible, Int.max_le, Int.le_min] <;>
      omega

abbrev ScoreCell := Interval × Nat

private def nonemptyCell (bounds : Interval) (count : Nat) : List ScoreCell :=
  if bounds.1 ≤ bounds.2 then [(bounds, count)] else []

private theorem in_cell (bounds : Interval) (count : Nat) (x : Int) (n : Nat) :
    (∃ cell ∈ nonemptyCell bounds count, Within cell.1 x ∧ cell.2 = n) ↔
      Within bounds x ∧ count = n := by
  by_cases h : bounds.1 ≤ bounds.2
  · simp [nonemptyCell, h]
  · simp [nonemptyCell, h]
    exact fun hx _ => h (Int.le_trans hx.1 hx.2)

private def splitCell (r : Response) (cell : ScoreCell) : List ScoreCell :=
  nonemptyCell (restrict cell.1 r) cell.2 ++
    nonemptyCell (restrictViolation cell.1 r) (cell.2 + 1)

/-- Split at each observed cost. Each nonempty interval carries its exact error count.
    Counts are retained so the two blocks can share a single budget. -/
def scoreCells (prior : Interval) : List Response → List ScoreCell
  | [] => nonemptyCell prior 0
  | r :: rs => (scoreCells prior rs).flatMap (splitCell r)

private theorem splitCell_exact (r : Response) (cell : ScoreCell) (x : Int) (n : Nat) :
    (∃ part ∈ splitCell r cell, Within part.1 x ∧ part.2 = n) ↔
      Within cell.1 x ∧ (cell.2 + if r.compatible x then 0 else 1) = n := by
  simp only [splitCell, List.mem_append, or_and_right, exists_or, in_cell, within_restrict,
    within_restrictViolation]
  by_cases h : r.compatible x <;> simp [h]

/-- CF04. The cells agree exactly with the integer scores and their required flips. -/
theorem scoreCells_exact (prior : Interval) (records : List Response) (x : Int) (n : Nat) :
    (∃ cell ∈ scoreCells prior records, Within cell.1 x ∧ cell.2 = n) ↔
      Within prior x ∧ violations x records = n := by
  induction records generalizing n with
  | nil => exact in_cell prior 0 x n
  | cons r rs ih =>
    constructor
    · rintro ⟨part, member, inside, count⟩
      obtain ⟨cell, oldMember, newMember⟩ := List.mem_flatMap.mp member
      obtain ⟨oldInside, newCount⟩ := (splitCell_exact r cell x n).mp
        ⟨part, newMember, inside, count⟩
      obtain ⟨priorInside, oldCount⟩ := (ih cell.2).mp ⟨cell, oldMember, oldInside, rfl⟩
      exact ⟨priorInside, by simpa only [violations, oldCount] using newCount⟩
    · rintro ⟨priorInside, newCount⟩
      obtain ⟨cell, oldMember, inside, oldCount⟩ := (ih (violations x rs)).mpr
        ⟨priorInside, rfl⟩
      obtain ⟨part, member, partInside, count⟩ := (splitCell_exact r cell x n).mpr
        ⟨inside, by simpa only [violations, oldCount] using newCount⟩
      exact ⟨part, List.mem_flatMap.mpr ⟨cell, oldMember, member⟩, partInside, count⟩

private def pairCells (a b : ScoreCell) (budget drift : Nat) : Option Interval :=
  if a.2 + b.2 ≤ budget then responseBounds a.1 b.1 drift else none

/-- A union of intervals, possibly overlapping or disconnected. -/
def responsesWithErrors (prior : Interval) (before after : List Response)
    (budget drift : Nat) : List Interval :=
  let afterCells := scoreCells prior after
  (scoreCells prior before).flatMap fun a =>
    afterCells.filterMap fun b => pairCells a b budget drift

def feasibleWithErrors (prior : Interval) (before after : List Response)
    (budget drift : Nat) (response : Int) : Prop :=
  ∃ x y : Int, Within prior x ∧ Within prior y ∧ violations x before + violations y after ≤ budget ∧
    Within (-(drift : Int), drift) (y - x - response)

private theorem pairCells_some (a b : ScoreCell) (budget drift : Nat) (i : Interval) :
    pairCells a b budget drift = some i ↔
      a.2 + b.2 ≤ budget ∧ responseBounds a.1 b.1 drift = some i := by
  by_cases h : a.2 + b.2 ≤ budget <;> simp [pairCells, h]

/-- CF05. The union represents the sharp set under a single pooled flip budget. -/
theorem responsesWithErrors_exact (prior : Interval) (before after : List Response)
    (budget drift : Nat) (response : Int) :
    (∃ bounds ∈ responsesWithErrors prior before after budget drift, Within bounds response) ↔
      feasibleWithErrors prior before after budget drift response := by
  constructor
  · rintro ⟨i, member, inside⟩
    obtain ⟨a, inBefore, afterMember⟩ := List.mem_flatMap.mp member
    obtain ⟨b, inAfter, pairing⟩ := List.mem_filterMap.mp afterMember
    obtain ⟨fits, interval⟩ := (pairCells_some a b budget drift i).mp pairing
    obtain ⟨x, y, insideX, insideY, bounded⟩ :=
      (within_responseBounds a.1 b.1 drift response).mp ⟨i, interval, inside⟩
    obtain ⟨priorX, countX⟩ := (scoreCells_exact prior before x a.2).mp ⟨a, inBefore, insideX, rfl⟩
    obtain ⟨priorY, countY⟩ := (scoreCells_exact prior after y b.2).mp ⟨b, inAfter, insideY, rfl⟩
    exact ⟨x, y, priorX, priorY, by simpa only [countX, countY], bounded⟩
  · rintro ⟨x, y, priorX, priorY, fits, bounded⟩
    obtain ⟨a, inBefore, insideX, countX⟩ :=
      (scoreCells_exact prior before x (violations x before)).mpr ⟨priorX, rfl⟩
    obtain ⟨b, inAfter, insideY, countY⟩ :=
      (scoreCells_exact prior after y (violations y after)).mpr ⟨priorY, rfl⟩
    obtain ⟨i, answer, inside⟩ :=
      (within_responseBounds a.1 b.1 drift response).mpr ⟨x, y, insideX, insideY, bounded⟩
    have pair := (pairCells_some a b budget drift i).mpr ⟨by simpa only [countX, countY], answer⟩
    exact ⟨i, List.mem_flatMap.mpr ⟨a, inBefore, List.mem_filterMap.mpr ⟨b, inAfter, pair⟩⟩, inside⟩

private theorem violations_zero_iff (records : List Response) (x : Int) :
    violations x records = 0 ↔ ∀ r ∈ records, r.compatible x := by
  induction records with
  | nil => simp [violations]
  | cons r rs ih =>
    by_cases h : r.compatible x <;> simp [violations, h, ih]

/-- Zero allowed flips recovers the original feasible set even when it is empty. -/
theorem feasibleWithErrors_zero_iff (prior : Interval) (before after : List Response)
    (drift : Nat) (response : Int) :
    feasibleWithErrors prior before after 0 drift response ↔ feasible prior before after drift response := by
  simp [feasibleWithErrors, feasible, violations_zero_iff, and_assoc, and_left_comm, and_comm]

end FRT.Continuation.Concern
