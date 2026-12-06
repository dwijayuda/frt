import FRT.Research.Integration

namespace FRT.Continuation

/-- Two acts, two possible task states, two outcomes. In state true the act
    produces its own bit; in state false it produces the complement.
    A fixed evaluator values one outcome at one and the other at zero.
    The belief weight p out of n is distinct from the evaluator. -/
def outcome (act state : Bool) : Bool := if state then act else !act

def expectedWeight (desired act : Bool) (n p : Nat) : Nat :=
  if act = desired then p else n - p

def StrictChoice (desired act : Bool) (n p : Nat) : Prop :=
  expectedWeight desired (!act) n p < expectedWeight desired act n p

instance (desired act : Bool) (n p : Nat) : Decidable (StrictChoice desired act n p) :=
  inferInstanceAs (Decidable (expectedWeight desired (!act) n p < expectedWeight desired act n p))

/-- Explicit correspondence to weighted outcomes, before normalizing by n.
    A probability interpretation requires 0 < n and p ≤ n. -/
theorem expectedWeight_eq_outcome (desired act : Bool) (n p : Nat) :
    expectedWeight desired act n p =
      (if outcome act true = desired then p else 0) +
      (if outcome act false = desired then n - p else 0) := by
  cases desired <;> cases act <;> simp [expectedWeight, outcome]

/-- A non-tied choice is determined by the favored outcome and which state
    is believed more likely. This is expected utility for the stated acts,
    not a claim of universal human rationality. -/
theorem strict_choice_iff (desired act : Bool) (n p : Nat) :
    StrictChoice desired act n p ↔
      (act = desired ∧ n - p < p) ∨ (act ≠ desired ∧ p < n - p) := by
  cases desired <;> cases act <;> simp [StrictChoice, expectedWeight]

def decodeEvaluator (act : Bool) (n p : Nat) : Bool :=
  if n - p < p then act else !act

theorem strict_choice_identifies_evaluator (desired act : Bool) (n p : Nat)
    (chosen : StrictChoice desired act n p) :
    decodeEvaluator act n p = desired := by
  rcases (strict_choice_iff desired act n p).mp chosen with ⟨same, positive⟩ | ⟨different, negative⟩
  · simp [decodeEvaluator, positive, same]
  · have notPositive : ¬ n - p < p := by omega
    cases desired <;> cases act <;> simp_all [decodeEvaluator]

/-- With the same strict belief orientation and full menu, a switch of
    chosen acts excludes an unchanged binary evaluator. -/
theorem reversal_with_belief_anchor (d₀ d₁ a₀ a₁ : Bool) (n p₀ p₁ : Nat)
    (different : a₀ ≠ a₁)
    (first : StrictChoice d₀ a₀ n p₀) (second : StrictChoice d₁ a₁ n p₁)
    (anchor : (n - p₀ < p₀) ↔ (n - p₁ < p₁)) : d₀ ≠ d₁ := by
  intro same
  have h₀ := strict_choice_identifies_evaluator d₀ a₀ n p₀ first
  have h₁ := strict_choice_identifies_evaluator d₁ a₁ n p₁ second
  unfold decodeEvaluator at h₀ h₁
  by_cases pos : n - p₀ < p₀
  · have pos₁ := anchor.mp pos
    simp [pos] at h₀
    simp [pos₁] at h₁
    exact different (h₀.trans (same.trans h₁.symm))
  · have neg₁ : ¬ n - p₁ < p₁ := fun h => pos (anchor.mpr h)
    simp [pos] at h₀
    simp [neg₁] at h₁
    cases a₀ <;> cases a₁ <;> simp_all

/-- An interval anchor suffices: if the lower belief weight is already above
    half in both rounds, all admissible belief values have the same orientation. -/
theorem reversal_with_interval_anchor (d₀ d₁ a₀ a₁ : Bool) (n p₀ p₁ lo : Nat)
    (different : a₀ ≠ a₁)
    (first : StrictChoice d₀ a₀ n p₀) (second : StrictChoice d₁ a₁ n p₁)
    (lower₀ : lo ≤ p₀) (lower₁ : lo ≤ p₁) (above : n - lo < lo) :
    d₀ ≠ d₁ := by
  apply reversal_with_belief_anchor d₀ d₁ a₀ a₁ n p₀ p₁ different first second
  have h₀ : n - p₀ < p₀ := by omega
  have h₁ : n - p₁ < p₁ := by omega
  exact ⟨fun _ => h₁, fun _ => h₀⟩

/-- Full-menu choice histories alone do not separate changing beliefs
    and changing evaluations, even without ties or changing menus. -/
def beliefFor (desired act : Bool) : Nat := if act = desired then 1 else 0

theorem every_choice_has_fixed_evaluator (desired act : Bool) :
    StrictChoice desired act 1 (beliefFor desired act) := by
  cases desired <;> cases act <;> decide

theorem every_choice_has_fixed_belief (act : Bool) :
    StrictChoice act act 1 1 := by cases act <;> decide

theorem trace_ambiguity (desired : Bool) (choices : List Bool) :
    (∀ a ∈ choices, StrictChoice desired a 1 (beliefFor desired a)) ∧
    (∀ a ∈ choices, StrictChoice a a 1 1) :=
  ⟨fun a _ => every_choice_has_fixed_evaluator desired a,
   fun a _ => every_choice_has_fixed_belief a⟩

/-- A fair belief makes the two acts tied in this special model. -/
theorem fair_belief_no_strict_choice (desired act : Bool) (n p : Nat)
    (fair : p = n - p) : ¬ StrictChoice desired act n p := by
  rw [strict_choice_iff]
  omega

/-- An explicit model of reciprocal evaluative transformation: both agents
    adopt the other's previous evaluator. Synchronous update can oscillate
    even with constant opportunity and unchanged observation rules. -/
def swapEvaluators (d : Bool × Bool) : Bool × Bool := (d.2, d.1)

theorem reciprocal_two_cycle (d : Bool × Bool) :
    swapEvaluators (swapEvaluators d) = d := by cases d; rfl

theorem reciprocal_disagreement_not_fixed (d : Bool × Bool) (different : d.1 ≠ d.2) :
    swapEvaluators d ≠ d := by
  intro same
  exact different (congrArg Prod.snd same)

end FRT.Continuation
