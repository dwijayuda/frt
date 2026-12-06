import FRT.Stochastic.Controlled

namespace FRT

/-- AH01: An invariant relation on paired backward probability-weight
    functions certifies equality of every forced trace. This is the
    abstract closure obligation, not a verified rational elimination algorithm.
    Shared positive initial and step totals are inherited from Controlled. -/
theorem forced_eq_of_closed {X Y A O : Type} {records : FiniteIndex O}
    {i d : Nat} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d)
    (good : (X → Nat) → (Y → Nat) → Prop)
    (base : good (fun _ => 1) (fun _ => 1))
    (closed : ∀ a o f g, good f g →
      good (fun x => M.states.sum (fun y => M.step x a y o * f y))
           (fun x => N.states.sum (fun y => N.step x a y o * g y)))
    (output : ∀ f g, good f g →
      M.states.sum (fun x => M.initial x * f x) =
      N.states.sum (fun x => N.initial x * g x))
    (path : Transcript A O) : M.forced path = N.forced path := by
  have invariant : good (fun x => M.forcedFrom x path)
      (fun x => N.forcedFrom x path) := by
    induction path with
    | nil => exact base
    | cons round tail ih =>
      rcases round with ⟨a, o⟩
      exact closed a o _ _ ih
  exact output _ _ invariant

end FRT
