import FRT.Research.Evaluators

namespace FRT.Continuation

/-- A binary evaluator and an extreme belief orientation are distinct state
    components. The signal is an abstract task input; updates are stipulated,
    not Bayesian or empirically estimated learning rules. -/
structure EvalState where
  desired : Bool
  likely : Bool

def selectedAct (s : EvalState) : Bool := if s.likely then s.desired else !s.desired

theorem selected_strict (s : EvalState) :
    StrictChoice s.desired (selectedAct s) 1 (if s.likely then 1 else 0) := by
  cases s with
  | mk d b => cases d <;> cases b <;> decide

def learn (s : EvalState) (signal : Bool) : EvalState :=
  { s with likely := signal == s.desired }

def transform (s : EvalState) (signal : Bool) : EvalState :=
  { s with desired := signal }

def evalTrace {O : Type u} (step : EvalState → Bool → EvalState)
    (observe : EvalState → O) (s : EvalState) : List Bool → List O
  | [] => []
  | a :: rest => observe (step s a) :: evalTrace step observe (step s a) rest

theorem learned_choice (s : EvalState) (a : Bool) :
    selectedAct (learn s a) = a := by
  cases s with
  | mk d b => cases d <;> cases b <;> cases a <;> rfl

theorem transformed_choice (s : EvalState) (a : Bool) (known : s.likely = true) :
    selectedAct (transform s a) = a := by simp [selectedAct, transform, known]

theorem learning_choice_trace (s : EvalState) (signals : List Bool) :
    evalTrace learn selectedAct s signals = signals := by
  induction signals generalizing s with
  | nil => rfl
  | cons a rest ih =>
    change selectedAct (learn s a) :: evalTrace learn selectedAct (learn s a) rest = a :: rest
    rw [learned_choice, ih]

theorem transformation_choice_trace (s : EvalState) (signals : List Bool)
    (known : s.likely = true) :
    evalTrace transform selectedAct s signals = signals := by
  induction signals generalizing s with
  | nil => rfl
  | cons a rest ih =>
    change selectedAct (transform s a) :: evalTrace transform selectedAct (transform s a) rest = a :: rest
    have next : (transform s a).likely = true := known
    rw [transformed_choice s a known, ih (transform s a) next]

/-- Same post-input selected-act trace under EVERY finite input sequence.
    The choice model is fixed; the internal update mechanism differs. -/
theorem mechanisms_choice_equivalent (d : Bool) (signals : List Bool) :
    evalTrace learn selectedAct ⟨d, true⟩ signals =
      evalTrace transform selectedAct ⟨d, true⟩ signals := by
  rw [learning_choice_trace, transformation_choice_trace _ _ rfl]

/-- Known-consequence evaluation measures the stipulated desired outcome
    directly in this model. It is not a mind-reading device or validated scale. -/
theorem learning_anchor_constant (s : EvalState) (signals : List Bool) :
    evalTrace learn EvalState.desired s signals = List.replicate signals.length s.desired := by
  induction signals generalizing s with
  | nil => rfl
  | cons a rest ih =>
    change (learn s a).desired :: evalTrace learn EvalState.desired (learn s a) rest = _
    rw [ih]
    rfl

theorem transformation_anchor_trace (s : EvalState) (signals : List Bool) :
    evalTrace transform EvalState.desired s signals = signals := by
  induction signals generalizing s with
  | nil => rfl
  | cons a rest ih =>
    change a :: evalTrace transform EvalState.desired (transform s a) rest = a :: rest
    rw [ih]

theorem anchor_distinguishes (d : Bool) :
    evalTrace learn EvalState.desired ⟨d, true⟩ [!d] ≠
      evalTrace transform EvalState.desired ⟨d, true⟩ [!d] := by
  cases d <;> decide

end FRT.Continuation
