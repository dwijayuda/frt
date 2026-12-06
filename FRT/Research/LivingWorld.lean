import FRT.Research.VoluntaryScheduling

namespace FRT.Continuation.LivingWorld

/-- A single discrete budget debit. An unaffordable cost has no transition. -/
def spend (budget cost : Nat) : Option Nat :=
  if cost ≤ budget then some (budget - cost) else none

theorem spend_conserves {budget cost remaining : Nat}
    (h : spend budget cost = some remaining) : remaining + cost = budget := by
  by_cases hc : cost ≤ budget
  · simp [spend, hc] at h
    rw [← h]
    exact Nat.sub_add_cancel hc
  · simp [spend, hc] at h

theorem spend_impossible {budget cost : Nat} (h : budget < cost) :
    spend budget cost = none := by
  simp [spend, Nat.not_le_of_lt h]

/-- Minimal lifecycle of a specific pair. End is unilateral; no re-formation
    of the same closed pair in this restricted model. -/
inductive Phase where
  | pre | together | post

def form (phase : Phase) (left right : Bool) : Phase :=
  match phase, left, right with
  | .pre, true, true => .together
  | _, _, _ => phase

def finish (phase : Phase) : Phase :=
  match phase with
  | .together => .post
  | _ => phase

theorem refusal_blocks_formation (left right : Bool)
    (h : left = false ∨ right = false) : form .pre left right = .pre := by
  rcases h with h | h
  · subst left
    cases right <;> rfl
  · subst right
    cases left <;> rfl

theorem closed_pair_stays_closed (left right : Bool) :
    form .post left right = .post := by simp [form]

theorem end_is_unilateral : finish .together = .post := by simp [finish]

/-- An unchanged observed profile cannot reveal a direct change to actual
    properties if the evaluator reads only the observation. -/
theorem stale_observation_invariant {Actual Observed Result : Type}
    (evaluate : Observed → Result) (actualBefore actualAfter : Actual)
    (observed : Observed) :
    (fun (_ : Actual) => evaluate observed) actualBefore =
      (fun (_ : Actual) => evaluate observed) actualAfter := rfl

end FRT.Continuation.LivingWorld
