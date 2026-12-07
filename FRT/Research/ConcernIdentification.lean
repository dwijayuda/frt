import FRT.Research.Multidimensional

namespace FRT.Continuation.Concern

/-- A choice from a menu where help and decline were both feasible.
    An abstention, unauthorized offer, or missing record is outside this type's interpretation. -/
structure Response where
  cost : Int
  helped : Bool

abbrev Interval := Int × Int

def Within (bounds : Interval) (value : Int) : Prop :=
  bounds.1 ≤ value ∧ value ≤ bounds.2

/-- Both choices are compatible with indifference at the threshold. -/
def Response.compatible (response : Response) (value : Int) : Prop :=
  if response.helped then response.cost ≤ value else value ≤ response.cost

def restrict (bounds : Interval) (response : Response) : Interval :=
  if response.helped then (max bounds.1 response.cost, bounds.2)
  else (bounds.1, min bounds.2 response.cost)

def scoreBounds (initial : Interval) (records : List Response) : Interval :=
  records.foldl restrict initial

private theorem within_restrict (bounds : Interval) (response : Response) (value : Int) :
    Within (restrict bounds response) value ↔ Within bounds value ∧ response.compatible value := by
  cases response with
  | mk cost helped =>
    cases helped <;>
      simp [restrict, Within, Response.compatible, Int.max_le, Int.le_min, and_assoc,
        and_left_comm, and_comm]

/-- CF01. The fold describes the exact feasible score set, including an empty set. -/
theorem within_scoreBounds (initial : Interval) (records : List Response) (value : Int) :
    Within (scoreBounds initial records) value ↔
      Within initial value ∧ ∀ response ∈ records, response.compatible value := by
  induction records generalizing initial with
  | nil => simp [scoreBounds]
  | cons response rest ih =>
    change Within (scoreBounds (restrict initial response) rest) value ↔ _
    rw [ih, within_restrict]
    simp [List.mem_cons, or_imp, forall_and, and_assoc]

def responseBounds (before after : Interval) (drift : Nat) : Option Interval :=
  if before.1 ≤ before.2 ∧ after.1 ≤ after.2 then
    some (after.1 - before.2 - drift, after.2 - before.1 + drift)
  else none

def feasible (prior : Interval) (before after : List Response) (drift : Nat)
    (responsiveness : Int) : Prop :=
  ∃ x y : Int,
    (Within prior x ∧ ∀ r ∈ before, r.compatible x) ∧
    (Within prior y ∧ ∀ r ∈ after, r.compatible y) ∧
    Within (-(drift : Int), drift) (y - x - responsiveness)

/-- CF02. A one-unit gain contrast identifies a sharp responsiveness set under only
    the stated score constraints and the symmetric bound on private payoff drift. -/
theorem responseBounds_exact (prior : Interval) (before after : List Response)
    (drift : Nat) (responsiveness : Int) :
    (match responseBounds (scoreBounds prior before) (scoreBounds prior after) drift with
     | some bounds => Within bounds responsiveness
     | none => False) ↔ feasible prior before after drift responsiveness := by
  simp only [feasible, ← within_scoreBounds]
  let x := scoreBounds prior before
  let y := scoreBounds prior after
  change (match responseBounds x y drift with
    | some bounds => Within bounds responsiveness
    | none => False) ↔
      ∃ u v, Within x u ∧ Within y v ∧
        Within (-(drift : Int), drift) (v - u - responsiveness)
  by_cases h : x.1 ≤ x.2 ∧ y.1 ≤ y.2
  · simp only [responseBounds, ite_eq_left h]
    simpa [Within, and_assoc] using
      (Attributes.bounded_drift_iff (delta := responsiveness)
        h.1 h.2 (Int.natCast_nonneg drift)).symm
  · simp only [responseBounds, ite_eq_right h]
    refine ⟨False.elim, ?_⟩
    rintro ⟨u, v, ⟨u₁, u₂⟩, ⟨v₁, v₂⟩, _⟩
    exact h ⟨Int.le_trans u₁ u₂, Int.le_trans v₁ v₂⟩

/-- Direct valuation and private returns enter the same observed threshold. -/
structure Motive where
  direct : Int
  privateReturn : Bool → Int

def Motive.score (m : Motive) (gain : Bool) : Int :=
  (if gain then m.direct else 0) + m.privateReturn gain

def gainOnly : Motive := ⟨2, fun _ => 0⟩
def matchingPrivateReturn : Motive := ⟨0, fun gain => if gain then 2 else 0⟩

/-- CF03. Every ordinary menu has the same compatible responses in these two rivals. -/
theorem same_ordinary_responses (gain : Bool) (response : Response) :
    gainOnly.direct ≠ matchingPrivateReturn.direct ∧
    (response.compatible (gainOnly.score gain) ↔
      response.compatible (matchingPrivateReturn.score gain)) := by
  cases gain <;> simp [gainOnly, matchingPrivateReturn, Motive.score]

/-- CF03. With private return removed and a positive gain at unit cost, the first
    rival requires help and the second requires decline. -/
theorem zero_private_return_separates (helped : Bool) :
    ((Response.mk 1 helped).compatible
      ({gainOnly with privateReturn := fun _ => 0}.score true) ↔ helped = true) ∧
    ((Response.mk 1 helped).compatible
      ({matchingPrivateReturn with privateReturn := fun _ => 0}.score true) ↔ helped = false) := by
  cases helped <;> simp [Response.compatible, gainOnly, matchingPrivateReturn, Motive.score]

end FRT.Continuation.Concern
