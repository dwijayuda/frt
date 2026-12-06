import FRT.Research.EvaluatorDynamics

namespace FRT.Continuation.Probabilistic

/-- Exact unnormalized binary masses. Probability interpretations require
    a positive total. The same representation serves distinct state variables. -/
structure Mass where
  yes : Nat
  no : Nat

def Mass.total (w : Mass) : Nat := w.yes + w.no

/-- A fixed hidden binary task fact generates conditionally independent
    symmetric signals. m and f are nonnegative likelihood weights, with
    denominator m+f. No private interpersonal state is inferred. -/
def evidenceStep (m f : Nat) (w : Mass) (signal : Bool) : Mass :=
  if signal then ⟨w.yes*m, w.no*f⟩ else ⟨w.yes*f, w.no*m⟩

def evidenceRun (m f : Nat) (w : Mass) : List Bool → Mass
  | [] => w
  | s :: rest => evidenceRun m f (evidenceStep m f w s) rest

theorem evidence_mass_conservation (m f : Nat) (w : Mass) :
    (evidenceStep m f w true).total + (evidenceStep m f w false).total =
      w.total * (m+f) := by
  simp only [evidenceStep, ite_true, Bool.false_eq_true, ite_false, Mass.total,
    Nat.add_mul, Nat.mul_add]
  ac_rfl

/-- Unnormalized Bayes-plausibility identity. With positive normalization,
    summing joint masses recovers the preceding prior mass. -/
theorem evidence_true_mass_conservation (m f : Nat) (w : Mass) :
    (evidenceStep m f w true).yes + (evidenceStep m f w false).yes =
      w.yes * (m+f) := by
  simp [evidenceStep, Nat.mul_add]

theorem evidence_false_mass_conservation (m f : Nat) (w : Mass) :
    (evidenceStep m f w true).no + (evidenceStep m f w false).no =
      w.no * (m+f) := by
  simp [evidenceStep, Nat.mul_add, Nat.add_comm]

theorem evidence_positive (m f : Nat) (w : Mass) (signal : Bool)
    (hm : 0 < m) (hf : 0 < f) (hy : 0 < w.yes) (hn : 0 < w.no) :
    0 < (evidenceStep m f w signal).yes ∧ 0 < (evidenceStep m f w signal).no := by
  cases signal
  · exact ⟨Nat.mul_pos hy hf, Nat.mul_pos hn hm⟩
  · exact ⟨Nat.mul_pos hy hm, Nat.mul_pos hn hf⟩

theorem evidence_steps_commute (m f : Nat) (w : Mass) (a b : Bool) :
    evidenceStep m f (evidenceStep m f w a) b =
      evidenceStep m f (evidenceStep m f w b) a := by
  cases w
  cases a <;> cases b <;> simp [evidenceStep, Nat.mul_left_comm, Nat.mul_comm]

theorem evidence_adjacent_swap (m f : Nat) (w : Mass) (a b : Bool) (rest : List Bool) :
    evidenceRun m f w (a :: b :: rest) = evidenceRun m f w (b :: a :: rest) := by
  change evidenceRun m f (evidenceStep m f (evidenceStep m f w a) b) rest =
    evidenceRun m f (evidenceStep m f (evidenceStep m f w b) a) rest
  rw [evidence_steps_commute]

theorem evidence_permutation (m f : Nat) (w : Mass) {xs ys : List Bool}
    (perm : xs.Perm ys) :
    evidenceRun m f w xs = evidenceRun m f w ys := by
  induction perm generalizing w with
  | nil => rfl
  | cons a h ih => exact ih (evidenceStep m f w a)
  | swap a b rest => exact evidence_adjacent_swap m f w _ _ rest
  | trans h₁ h₂ ih₁ ih₂ => exact (ih₁ w).trans (ih₂ w)

/-- Independent evaluator transition: with copy weight c the evaluator
    adopts the current signal; with retain weight r it retains its value.
    The signal is a stipulated task input, not a prescription for influencing people. -/
def formationStep (c r : Nat) (w : Mass) (signal : Bool) : Mass :=
  ⟨w.yes*r + (if signal then w.total*c else 0),
   w.no*r + (if signal then 0 else w.total*c)⟩

def formationRun (c r : Nat) (w : Mass) : List Bool → Mass
  | [] => w
  | s :: rest => formationRun c r (formationStep c r w s) rest

theorem formation_total (c r : Nat) (w : Mass) (signal : Bool) :
    (formationStep c r w signal).total = w.total * (c+r) := by
  cases signal <;> simp [formationStep, Mass.total, Nat.add_mul, Nat.mul_add] <;> ac_rfl

theorem formation_run_total (c r : Nat) (w : Mass) (signals : List Bool) :
    (formationRun c r w signals).total = w.total * (c+r)^signals.length := by
  induction signals generalizing w with
  | nil => simp [formationRun]
  | cons s rest ih =>
    change (formationRun c r (formationStep c r w s) rest).total = _
    rw [ih, formation_total]
    simp only [List.length_cons, Nat.pow_succ]
    ac_rfl

theorem formation_no_copy (r : Nat) (w : Mass) (s : Bool) :
    formationStep 0 r w s = ⟨w.yes*r,w.no*r⟩ := by
  cases s <;> simp [formationStep]

theorem formation_full_copy (c : Nat) (w : Mass) (s : Bool) :
    formationStep c 0 w s = (if s then ⟨w.total*c,0⟩ else ⟨0,w.total*c⟩) := by
  cases s <;> simp [formationStep]

/-- With identical starting evaluator distribution, putting the positive
    input last increases the positive mass by exactly total*c*c. -/
theorem formation_swap_gain (c r : Nat) (w : Mass) :
    (formationStep c r (formationStep c r w false) true).yes =
      (formationStep c r (formationStep c r w true) false).yes + w.total*c*c := by
  have a : (formationStep c r (formationStep c r w false) true).yes =
      w.yes*r*r + w.total*(c+r)*c := by
    change (formationStep c r w false).yes*r + (formationStep c r w false).total*c = _
    rw [formation_total]
    simp [formationStep]
  have b : (formationStep c r (formationStep c r w true) false).yes =
      (w.yes*r+w.total*c)*r := by simp [formationStep]
  rw [a,b]
  simp only [Nat.add_mul, Nat.mul_add]
  ac_rfl

/-- The difference created by a swap decays by the retain weight at
    every common later input, independent of those input values. -/
theorem formation_gap_suffix (c r : Nat) (x y : Mass) (gap : Nat)
    (same : x.total = y.total) (diff : x.yes = y.yes+gap) (suffix : List Bool) :
    (formationRun c r x suffix).yes =
      (formationRun c r y suffix).yes + gap*r^suffix.length := by
  induction suffix generalizing x y gap with
  | nil => simpa [formationRun] using diff
  | cons s rest ih =>
    have nextTotal : (formationStep c r x s).total = (formationStep c r y s).total := by
      rw [formation_total, formation_total, same]
    have nextGap : (formationStep c r x s).yes =
        (formationStep c r y s).yes + gap*r := by
      cases s <;> simp [formationStep, diff, same, Nat.add_mul] <;> ac_rfl
    change (formationRun c r (formationStep c r x s) rest).yes =
      (formationRun c r (formationStep c r y s) rest).yes + _
    rw [ih _ _ (gap*r) nextTotal nextGap]
    simp only [List.length_cons, Nat.pow_succ]
    ac_rfl

theorem formation_swap_suffix_gain (c r : Nat) (w : Mass) (suffix : List Bool) :
    (formationRun c r w (false :: true :: suffix)).yes =
      (formationRun c r w (true :: false :: suffix)).yes + w.total*c*c*r^suffix.length := by
  change (formationRun c r (formationStep c r (formationStep c r w false) true) suffix).yes =
    (formationRun c r (formationStep c r (formationStep c r w true) false) suffix).yes + _
  apply formation_gap_suffix
  · simp only [formation_total]
  · exact formation_swap_gain c r w

/-- Strict choice in the earlier binary consequence model. A tie returns
    none (not a forced arbitrary selection). -/
def choice (belief : Mass) (desired : Bool) : Option Bool :=
  if belief.no < belief.yes then some desired
  else if belief.yes < belief.no then some (!desired) else none

theorem choice_strict (belief : Mass) (desired act : Bool)
    (selected : choice belief desired = some act) :
    StrictChoice desired act belief.total belief.yes := by
  have sub : belief.total - belief.yes = belief.no := by
    unfold Mass.total
    omega
  rw [strict_choice_iff, sub]
  unfold choice at selected
  by_cases positive : belief.no < belief.yes
  · simp [positive] at selected
    exact Or.inl ⟨selected.symm, positive⟩
  · by_cases negative : belief.yes < belief.no
    · simp [positive, negative] at selected
      right
      refine ⟨?_, negative⟩
      intro equal
      cases desired <;> cases act <;> simp_all
    · simp [positive, negative] at selected

theorem tie_abstains (w : Mass) (d : Bool) (tie : w.yes = w.no) :
    choice w d = none := by simp [choice, tie]

set_option genCtorIdx false in
/-- A hidden binary state can affect the real evaluator (transformation),
    only the report mapping (response shift), or neither (fixed evaluator).
    The task-state belief and its signal law are common to these comparators. -/
inductive Mechanism where
  | fixed
  | transformation
  | reportingShift

def actualEvaluator : Mechanism → Bool → Bool
  | .transformation, d => d
  | _, _ => true

def reportedEvaluator : Mechanism → Bool → Bool
  | .fixed, _ => true
  | _, d => d

def selectionMass (read : Bool → Bool) (belief hidden : Mass) (obs : Option Bool) : Nat :=
  (if choice belief (read true) = obs then hidden.yes else 0) +
  (if choice belief (read false) = obs then hidden.no else 0)

/-- Exact conditional mass of a reported trace for a supplied signal sequence.
    Filter the hidden state after each observed choice; do not renormalize.
    A trace of length t has denominator initialHidden.total*(c+r)^t.
    Impossible signal paths are excluded from probability interpretation.
    The same signal path has the same external law in the three comparators. -/
def filterSelection (read : Bool → Bool) (belief hidden : Mass) (obs : Option Bool) : Mass :=
  ⟨if choice belief (read true) = obs then hidden.yes else 0,
   if choice belief (read false) = obs then hidden.no else 0⟩

def selectionTraceMass (m f c r : Nat) (read : Bool → Bool)
    (belief hidden : Mass) : List (Bool × Option Bool) → Nat
  | [] => hidden.total
  | (s,obs) :: rest =>
    let updated := evidenceStep m f belief s
    let moved := formationStep c r hidden s
    selectionTraceMass m f c r read updated (filterSelection read updated moved obs) rest

/-- Observation equality is by construction of the two competing models:
    the same latent process is assigned to evaluation or to reporting.
    It holds for every finite conditional report trace, not just marginals. -/
theorem report_trace_equivalence (m f c r : Nat) (belief hidden : Mass)
    (path : List (Bool × Option Bool)) :
    selectionTraceMass m f c r (reportedEvaluator .transformation) belief hidden path =
      selectionTraceMass m f c r (reportedEvaluator .reportingShift) belief hidden path := rfl

/-- The two latent assignments differ in an independently observed
    known-consequence choice, modeled with belief mass (1,0). -/
theorem anchor_distinguishes_negative_state :
    selectionMass (actualEvaluator .transformation) ⟨1,0⟩ ⟨0,1⟩ (some false) = 1 ∧
    selectionMass (actualEvaluator .reportingShift) ⟨1,0⟩ ⟨0,1⟩ (some false) = 0 := by decide

def prior : Mass := ⟨1,1⟩
def initialEvaluator : Mass := ⟨1,0⟩
def orderA : List Bool := [true,true,false]
def orderB : List Bool := [false,true,true]

theorem order_same_belief :
    evidenceRun 3 1 prior orderA = evidenceRun 3 1 prior orderB := by rfl

theorem order_different_evaluator :
    (formationRun 1 1 initialEvaluator orderA).yes = 4 ∧
    (formationRun 1 1 initialEvaluator orderB).yes = 7 := by decide

theorem order_different_report :
    selectionMass (reportedEvaluator .transformation)
      (evidenceRun 3 1 prior orderA) (formationRun 1 1 initialEvaluator orderA) (some true) = 4 ∧
    selectionMass (reportedEvaluator .transformation)
      (evidenceRun 3 1 prior orderB) (formationRun 1 1 initialEvaluator orderB) (some true) = 7 := by decide

end FRT.Continuation.Probabilistic
