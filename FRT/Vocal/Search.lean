import FRT.Vocal.Core

/-! Executable finite path search with a declarative witness relation.
A layer holds alternatives for one mandatory event. The state can include
modal context, budgets and pending releases. Costs are handled separately. -/
namespace FRT.Vocal

variable {State Action : Type}
variable (step : State → Action → Option State) (finish : State → Bool)

inductive Realizes : State → List (List Action) → List Action → Prop where
  | done {s} (ok : finish s = true) : Realizes s [] []
  | next {s t a options layers path} (member : a ∈ options)
      (legal : step s a = some t) (tail : Realizes t layers path) :
      Realizes s (options :: layers) (a :: path)

theorem path_length {s layers path} (r : Realizes step finish s layers path) :
    path.length = layers.length := by
  induction r with
  | done => rfl
  | next _ _ _ ih => exact congrArg Nat.succ ih

def feasible : List (List Action) → State → Bool
  | [], s => finish s
  | options :: layers, s => options.any fun a =>
    match step s a with
    | none => false
    | some t => feasible layers t

theorem feasible_iff (layers : List (List Action)) (s : State) :
    feasible step finish layers s = true ↔ ∃ path, Realizes step finish s layers path := by
  induction layers generalizing s with
  | nil =>
    rw [feasible]
    constructor
    · exact fun h => ⟨[], .done h⟩
    · rintro ⟨p, hp⟩
      cases hp with
      | done h => exact h
  | cons opts layers ih =>
    rw [feasible, List.any_eq_true]
    constructor
    · rintro ⟨a, ha, h⟩
      cases e : step s a with
      | none => simp [e] at h
      | some t =>
        have ok : feasible step finish layers t = true := by simpa [e] using h
        obtain ⟨p, hp⟩ := (ih t).mp ok
        exact ⟨a :: p, .next ha e hp⟩
    · rintro ⟨p, hp⟩
      cases hp with
      | next ha hs tail =>
        exact ⟨_, ha, by rw [hs]; exact (ih _).mpr ⟨_, tail⟩⟩

/-- Each action is a number of extra carriers. Consume the mandatory one too. -/
def spend (remaining extras : Nat) : Option Nat :=
  if extras < remaining then some (remaining - (extras + 1)) else none

def quota (layers : List (List Nat)) (budget : Nat) : Bool :=
  feasible spend (fun n => n == 0) layers budget

theorem exact_budget {n layers path}
    (r : Realizes spend (fun k => k == 0) n layers path) :
    carriers path = n := by
  induction r with
  | done h => exact (eq_of_beq h).symm
  | @next s t a opts layers path _ legal _ ih =>
    simp only [spend] at legal
    split at legal
    · have eq := Option.some.inj legal
      rw [carriers, ih]
      omega
    · contradiction

theorem enough_carriers {layers n} (accepted : quota layers n = true) :
    layers.length ≤ n := by
  obtain ⟨path, hp⟩ := (feasible_iff spend (fun k => k == 0) layers n).mp accepted
  rw [← exact_budget hp, ← path_length _ _ hp]
  exact coverage_bound path

example : quota (List.replicate 9 [0]) 9 = true := by decide
example : quota (List.replicate 9 [0]) 10 = false := by decide
example : quota [[0,1], [0], [0]] 4 = true := by decide
example : quota [[0], [], [0]] 2 = false := by decide

end FRT.Vocal
