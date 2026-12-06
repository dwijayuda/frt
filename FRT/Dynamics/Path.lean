import Std

namespace FRT

/-- Execute actions in chronological list order. -/
def runActions {X : Type u} {A : Type v} (step : A → X → X)
    (start : X) (actions : List A) : X :=
  actions.foldl (fun x a => step a x) start

theorem order_independent {X : Type u} {A : Type v} {step : A → X → X}
    (commute : ∀ a b x, step a (step b x) = step b (step a x))
    {left right : List A} (sameActions : left.Perm right) (start : X) :
    runActions step start left = runActions step start right := by
  induction sameActions generalizing start with
  | nil => rfl
  | cons a _ ih => exact ih (step a start)
  | swap a b tail =>
    change runActions step (step a (step b start)) tail =
      runActions step (step b (step a start)) tail
    rw [commute a b start]
  | trans _ _ ih₁ ih₂ => exact (ih₁ start).trans (ih₂ start)

end FRT
