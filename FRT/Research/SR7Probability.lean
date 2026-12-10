import FRT.Stochastic.Controlled

namespace FRT.Continuation.SR7

/-- Exact finite joint mass projection. X and Y represent complete prefixes,
including initial reports, action/event transcript and accessible device memory.
No division by a zero-mass history is used. -/
def pushWeight {X Y : Type} [DecidableEq Y] (xs : FiniteIndex X)
    (p : X → Y) (w : X → Nat) (y : Y) : Nat :=
  xs.sum fun x => if p x = y then w x else 0

theorem push_expect {X Y : Type} [DecidableEq Y] (xs : FiniteIndex X)
    (ys : FiniteIndex Y) (p : X → Y) (w : X → Nat) (g : Y → Nat) :
    ys.sum (fun y => pushWeight xs p w y * g y) =
      xs.sum (fun x => w x * g (p x)) := by
  calc
    _ = ys.sum (fun y => xs.sum (fun x => (if p x = y then w x else 0) * g y)) := by
      apply congrArg ys.sum
      funext y
      exact (xs.sum_mul_right (g y) (fun x => if p x = y then w x else 0)).symm
    _ = xs.sum (fun x => ys.sum (fun y => (if p x = y then w x else 0) * g y)) :=
      ys.sum_swap xs _
    _ = _ := by
      apply congrArg xs.sum
      funext x
      have eq : (fun y => (if p x = y then w x else 0) * g y) =
          (fun y => (w x * g (p x)) * (if y = p x then 1 else 0)) := by
        funext y
        by_cases h : y = p x
        · subst y
          simp
        · simp [h, Ne.symm h]
      rw [eq, ys.sum_mul, ys.sum_indicator, Nat.mul_one]

theorem push_total {X Y : Type} [DecidableEq Y] (xs : FiniteIndex X)
    (ys : FiniteIndex Y) (p : X → Y) (w : X → Nat) :
    ys.sum (pushWeight xs p w) = xs.sum w := by
  simpa only [Nat.mul_one] using push_expect xs ys p w (fun _ => 1)

/-- A fixed compatible policy has already been included in this joint kernel.
Rows are joint outcomes, not products of action and environment marginals.
Time-varying rows can represent adaptive local policies on complete prefixes.
Admissible zero-mass rows have declared kernels, never estimated conditionals. -/
structure JointKernel (X : Type) (i d : Nat) where
  states : FiniteIndex X
  initial : X → Nat
  initial_norm : states.sum initial = i
  initial_pos : 0 < i
  step : Nat → X → X → Nat
  step_norm : ∀ t x, states.sum (step t x) = d
  step_pos : 0 < d

def JointKernel.eval {X : Type} {i d : Nat} (M : JointKernel X i d)
    (g : X → Nat) : Nat → Nat → X → Nat
  | 0, _, x => g x
  | n+1, t, x => M.states.sum fun y => M.step t x y * M.eval g n (t+1) y

def JointKernel.weight {X : Type} {i d : Nat} (M : JointKernel X i d)
    (g : X → Nat) (n : Nat) : Nat :=
  M.states.sum fun x => M.initial x * M.eval g n 0 x

theorem joint_eval_total {X : Type} {i d : Nat} (M : JointKernel X i d)
    (n t : Nat) (x : X) : M.eval (fun _ => 1) n t x = d ^ n := by
  induction n generalizing t x with
  | zero => rfl
  | succ n ih =>
    simp only [JointKernel.eval, ih]
    rw [M.states.sum_mul_right, M.step_norm, Nat.pow_succ, Nat.mul_comm d (d^n)]

theorem joint_weight_total {X : Type} {i d : Nat} (M : JointKernel X i d)
    (n : Nat) : M.weight (fun _ => 1) n = i * d ^ n := by
  simp only [JointKernel.weight, joint_eval_total]
  rw [M.states.sum_mul_right, M.initial_norm]

theorem joint_weight_positive {X : Type} {i d : Nat} (M : JointKernel X i d)
    (n : Nat) : 0 < i * d ^ n :=
  Nat.mul_pos M.initial_pos (Nat.pow_pos M.step_pos)

theorem joint_eval_project {X Y : Type} [DecidableEq Y] {i d : Nat}
    (H : JointKernel X i d) (K : JointKernel Y i d) (p : X → Y)
    (stepPush : ∀ t x y, pushWeight H.states p (H.step t x) y = K.step t (p x) y)
    (g : Y → Nat) (n t : Nat) (x : X) :
    H.eval (fun z => g (p z)) n t x = K.eval g n t (p x) := by
  induction n generalizing t x with
  | zero => rfl
  | succ n ih =>
    simp only [JointKernel.eval, ih]
    rw [← push_expect H.states K.states p (H.step t x) (K.eval g n (t+1))]
    simp only [stepPush]

/-- Induction on finite length, with actual initial and conditional joint
pushforward obligations. All Nat weights share positive declared totals;
for any terminal transcript predicate (encoded in g), the normalized law
agrees. No support-only or arbitrary strategic-equivalence assertion. -/
theorem joint_weight_project {X Y : Type} [DecidableEq Y] {i d : Nat}
    (H : JointKernel X i d) (K : JointKernel Y i d) (p : X → Y)
    (initialPush : ∀ y, pushWeight H.states p H.initial y = K.initial y)
    (stepPush : ∀ t x y, pushWeight H.states p (H.step t x) y = K.step t (p x) y)
    (g : Y → Nat) (n : Nat) :
    H.weight (fun z => g (p z)) n = K.weight g n := by
  simp only [JointKernel.weight, joint_eval_project H K p stepPush]
  rw [← push_expect H.states K.states p H.initial (K.eval g n 0)]
  simp only [initialPush]

theorem joint_event_project {X Y : Type} [DecidableEq Y] {i d : Nat}
    (H : JointKernel X i d) (K : JointKernel Y i d) (p : X → Y)
    (initialPush : ∀ y, pushWeight H.states p H.initial y = K.initial y)
    (stepPush : ∀ t x y, pushWeight H.states p (H.step t x) y = K.step t (p x) y)
    (target : Y) (n : Nat) :
    H.weight (fun z => if p z = target then 1 else 0) n =
      K.weight (fun y => if y = target then 1 else 0) n :=
  joint_weight_project H K p initialPush stepPush (fun y => if y = target then 1 else 0) n

/-- Nonnegative exact weights with distinct scales are compared by
cross-products, never by raw integer equality. -/
def SameMass (a totalA b totalB : Nat) : Prop :=
  0 < totalA ∧ 0 < totalB ∧ a * totalB = b * totalA

theorem sameMass_rescale (a total c : Nat) (hp : 0 < total) (hc : 0 < c) :
    SameMass a total (a*c) (total*c) := by
  refine ⟨hp,Nat.mul_pos hp hc,?_⟩
  ac_rfl

theorem equal_support_unequal_mass : ¬ SameMass 3 4 1 4 := by unfold SameMass; decide
theorem equal_scaled_mass : SameMass 1 2 2 4 := by unfold SameMass; decide
theorem zero_mass_invalid : ¬ SameMass 0 0 0 1 := by unfold SameMass; decide

namespace LawWitness

def four : FiniteIndex (Bool × Bool) :=
  ⟨⟨[(false,false),(false,true),(true,false),(true,true)], by
    intro x; rcases x with ⟨a,b⟩; cases a <;> cases b <;> decide⟩, by decide⟩

/-- Nontrivial initial split among hidden representatives, with biased
visible initial distribution. Each step toggles visible and splits hidden
color. Two-point draw is part of joint row, not inferred independence. -/
def full : JointKernel (Bool × Bool) 4 2 where
  states := four
  initial x := if x.1 then (if x.2 then 0 else 1) else (if x.2 then 2 else 1)
  initial_norm := by decide
  initial_pos := by decide
  step _ x y := if y.1 = !x.1 then 1 else 0
  step_norm := by
    intro _ x
    rcases x with ⟨a,b⟩
    cases a <;> cases b <;> decide
  step_pos := by decide

def reduced : JointKernel Bool 4 2 where
  states := FiniteIndex.bool
  initial := fun x => if x then 1 else 3
  initial_norm := by decide
  initial_pos := by decide
  step _ x y := if y = !x then 2 else 0
  step_norm := by intro _ x; cases x <;> decide
  step_pos := by decide

theorem initial_projection (y : Bool) :
    pushWeight full.states Prod.fst full.initial y = reduced.initial y := by
  cases y <;> decide

theorem step_projection (t : Nat) (x : Bool × Bool) (y : Bool) :
    pushWeight full.states Prod.fst (full.step t x) y = reduced.step t x.1 y := by
  change pushWeight full.states Prod.fst (full.step 0 x) y = reduced.step 0 x.1 y
  rcases x with ⟨a,b⟩
  cases a <;> cases b <;> cases y <;> decide

theorem projected_law (g : Bool → Nat) (n : Nat) :
    full.weight (fun z => g z.1) n = reduced.weight g n :=
  joint_weight_project full reduced Prod.fst initial_projection step_projection g n

theorem nonzero_event : full.weight (fun x => if x.1 then 1 else 0) 2 = 4 := by decide

end LawWitness
end FRT.Continuation.SR7
