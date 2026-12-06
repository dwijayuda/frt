import FRT.Finite.Knowledge

namespace FRT

/-- A complete enumeration with each alternative counted once. -/
structure FiniteIndex (X : Type) extends Enumeration X where
  nodup : entries.Nodup

namespace FiniteIndex

protected def bool : FiniteIndex Bool := ⟨⟨[false, true], by decide⟩, by decide⟩

def sum {X : Type} (index : FiniteIndex X) (f : X → Nat) : Nat :=
  (index.entries.map f).sum

private theorem list_sum_mul {X : Type} (xs : List X) (c : Nat) (f : X → Nat) :
    (xs.map (fun x => c * f x)).sum = c * (xs.map f).sum := by
  induction xs with
  | nil => simp
  | cons x xs ih => simp [ih, Nat.mul_add]

private theorem list_sum_add {X : Type} (xs : List X) (f g : X → Nat) :
    (xs.map (fun x => f x + g x)).sum = (xs.map f).sum + (xs.map g).sum := by
  induction xs with
  | nil => rfl
  | cons x xs ih =>
    simp only [List.map_cons, List.sum_cons, ih]
    omega

theorem sum_mul {X : Type} (index : FiniteIndex X) (c : Nat) (f : X → Nat) :
    index.sum (fun x => c * f x) = c * index.sum f :=
  list_sum_mul index.entries c f

private theorem list_sum_swap {X Y : Type} (xs : List X) (ys : List Y) (f : X → Y → Nat) :
    (xs.map (fun x => (ys.map (f x)).sum)).sum =
      (ys.map (fun y => (xs.map (fun x => f x y)).sum)).sum := by
  induction xs with
  | nil =>
    induction ys with
    | nil => rfl
    | cons y ys ih => simpa using ih
  | cons x xs ih =>
    simp only [List.map_cons, List.sum_cons, list_sum_add, ih]

theorem sum_swap {X Y : Type} (xs : FiniteIndex X) (ys : FiniteIndex Y) (f : X → Y → Nat) :
    xs.sum (fun x => ys.sum (f x)) = ys.sum (fun y => xs.sum (fun x => f x y)) :=
  list_sum_swap xs.entries ys.entries f

theorem sum_mul_right {X : Type} (index : FiniteIndex X) (c : Nat) (f : X → Nat) :
    index.sum (fun x => f x * c) = index.sum f * c := by
  simpa only [Nat.mul_comm _ c] using index.sum_mul c f

theorem sum_indicator {X : Type} [DecidableEq X] (index : FiniteIndex X) (target : X) :
    index.sum (fun x => if x = target then 1 else 0) = 1 := by
  have listIndicator (xs : List X) (distinct : xs.Nodup) :
      (xs.map (fun x => if x = target then 1 else 0)).sum =
        if target ∈ xs then 1 else 0 := by
    induction xs with
    | nil => simp
    | cons x xs ih =>
      obtain ⟨outside, rest⟩ := List.nodup_cons.mp distinct
      by_cases same : x = target
      · subst x
        simp [ih rest, outside]
      · simp [ih rest, same, Ne.symm same]
  exact (listIndicator index.entries index.nodup).trans (ite_eq_left (index.complete target))

end FiniteIndex

abbrev Transcript (A O : Type) := List (A × O)

/-- Given a declared pre-action state and action, weights on next-state/report pairs. -/
structure Controlled (X A O : Type) (records : FiniteIndex O) (initialTotal stepTotal : Nat) where
  states : FiniteIndex X
  initial : X → Nat
  initial_norm : states.sum initial = initialTotal
  initial_pos : 0 < initialTotal
  step : X → A → X → O → Nat
  step_norm : ∀ x a, states.sum (fun y => records.sum (step x a y)) = stepTotal
  step_pos : 0 < stepTotal

/-- Observations are drawn after the transition. The report kernel may also use the previous state. -/
def Controlled.ofFactors {X A O : Type} {records : FiniteIndex O} {i d e : Nat}
    (states : FiniteIndex X) (initial : X → Nat) (initial_norm : states.sum initial = i)
    (initial_pos : 0 < i) (transition : X → A → X → Nat)
    (transition_norm : ∀ x a, states.sum (transition x a) = d) (transition_pos : 0 < d)
    (report : X → A → X → O → Nat)
    (report_norm : ∀ x a y, records.sum (report x a y) = e) (report_pos : 0 < e) :
    Controlled X A O records i (d * e) where
  states := states
  initial := initial
  initial_norm := initial_norm
  initial_pos := initial_pos
  step x a y o := transition x a y * report x a y o
  step_norm x a := by
    simp only [FiniteIndex.sum_mul, report_norm]
    calc
      states.sum (fun y => transition x a y * e) =
          states.sum (fun y => e * transition x a y) := by simp only [Nat.mul_comm _ e]
      _ = d * e := by rw [FiniteIndex.sum_mul, transition_norm, Nat.mul_comm]
  step_pos := Nat.mul_pos transition_pos report_pos

/-- Fresh action randomization only uses the supplied public prefix. -/
structure CausalPolicy (A O : Type) (actions : FiniteIndex A) (total : Nat) where
  weight : Transcript A O → A → Nat
  norm : ∀ h, actions.sum (weight h) = total
  positive : 0 < total

def CausalPolicy.deterministic {A O : Type} [DecidableEq A] (actions : FiniteIndex A)
    (select : Transcript A O → A) : CausalPolicy A O actions 1 :=
  ⟨fun h a => if a = select h then 1 else 0, fun h => actions.sum_indicator (select h),
    Nat.zero_lt_succ 0⟩

/-- A local or analyst-visible record is an explicit function of the public prefix. -/
def CausalPolicy.fromRecord {A O L : Type} {actions : FiniteIndex A} {p : Nat}
    (record : Transcript A O → L) (choose : L → A → Nat)
    (norm : ∀ l, actions.sum (choose l) = p) (positive : 0 < p) :
    CausalPolicy A O actions p :=
  ⟨fun h => choose (record h), fun h => norm (record h), positive⟩

def CausalPolicy.Respects {A O : Type} {as : FiniteIndex A} {p : Nat}
    (policy : CausalPolicy A O as p) (permitted : Transcript A O → A → Prop) : Prop :=
  ∀ h a, 0 < policy.weight h a → permitted h a

section
variable {X A O : Type} {records : FiniteIndex O} {i d : Nat}

/-- The action mechanism is replaced by the action labels in the transcript. -/
def Controlled.forcedFrom (M : Controlled X A O records i d) (x : X) :
    Transcript A O → Nat
  | [] => 1
  | (a, o) :: tail => M.states.sum (fun y => M.step x a y o * M.forcedFrom y tail)

def Controlled.forced (M : Controlled X A O records i d) (path : Transcript A O) : Nat :=
  M.states.sum fun x => M.initial x * M.forcedFrom x path

def Controlled.jointFrom (M : Controlled X A O records i d)
    (choose : Transcript A O → A → Nat) (past : Transcript A O) (x : X) :
    Transcript A O → Nat
  | [] => 1
  | (a, o) :: tail => choose past a *
      M.states.sum (fun y => M.step x a y o * M.jointFrom choose (past ++ [(a, o)]) y tail)

def Controlled.joint (M : Controlled X A O records i d)
    (choose : Transcript A O → A → Nat) (path : Transcript A O) : Nat :=
  M.states.sum fun x => M.initial x * M.jointFrom choose [] x path

def policyFactor (choose : Transcript A O → A → Nat) (past : Transcript A O) :
    Transcript A O → Nat
  | [] => 1
  | (a, o) :: tail => choose past a * policyFactor choose (past ++ [(a, o)]) tail

theorem Controlled.jointFrom_factor (M : Controlled X A O records i d)
    (choose : Transcript A O → A → Nat) (past : Transcript A O) (x : X)
    (path : Transcript A O) :
    M.jointFrom choose past x path = policyFactor choose past path * M.forcedFrom x path := by
  induction path generalizing past x with
  | nil => simp [jointFrom, policyFactor, forcedFrom]
  | cons round tail ih =>
    rcases round with ⟨a, o⟩
    simp only [jointFrom, policyFactor, forcedFrom, ih]
    have move (y : X) :
        M.step x a y o * (policyFactor choose (past ++ [(a, o)]) tail * M.forcedFrom y tail) =
          policyFactor choose (past ++ [(a, o)]) tail * (M.step x a y o * M.forcedFrom y tail) := by
      ac_rfl
    simp only [move, FiniteIndex.sum_mul, Nat.mul_assoc]

theorem Controlled.joint_factor (M : Controlled X A O records i d)
    (choose : Transcript A O → A → Nat) (path : Transcript A O) :
    M.joint choose path = policyFactor choose [] path * M.forced path := by
  unfold joint forced
  simp only [M.jointFrom_factor]
  have move (x : X) :
      M.initial x * (policyFactor choose [] path * M.forcedFrom x path) =
        policyFactor choose [] path * (M.initial x * M.forcedFrom x path) := by ac_rfl
  simp only [move, FiniteIndex.sum_mul]

theorem adaptive_equivalence {Y : Type} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d)
    (fixed : ∀ path, M.forced path = N.forced path)
    (choose : Transcript A O → A → Nat) (path : Transcript A O) :
    M.joint choose path = N.joint choose path := by
  rw [M.joint_factor, N.joint_factor, fixed]

theorem fixed_equivalence_of_cover {Y : Type} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d) {allowed : (Transcript A O → A → Nat) → Prop}
    (cover : ∀ path, ∃ choose, allowed choose ∧ 0 < policyFactor choose [] path)
    (equal : ∀ choose, allowed choose → ∀ path, M.joint choose path = N.joint choose path) :
    ∀ path, M.forced path = N.forced path := by
  intro path
  obtain ⟨choose, permitted, positive⟩ := cover path
  have both := equal choose permitted path
  rw [M.joint_factor, N.joint_factor] at both
  exact Nat.eq_of_mul_eq_mul_left positive both

end

/-- Sum the weights of all length-n transcripts. -/
def sumPaths {A O : Type} (actions : FiniteIndex A) (records : FiniteIndex O) :
    Nat → (Transcript A O → Nat) → Nat
  | 0, f => f []
  | n + 1, f => actions.sum (fun a => records.sum (fun o =>
      sumPaths actions records n (fun tail => f ((a, o) :: tail))))

private theorem sumPaths_mul {A O : Type} (actions : FiniteIndex A) (records : FiniteIndex O)
    (n c : Nat) (f : Transcript A O → Nat) :
    sumPaths actions records n (fun path => c * f path) = c * sumPaths actions records n f := by
  induction n generalizing f with
  | zero => rfl
  | succ n ih => simp only [sumPaths, ih, FiniteIndex.sum_mul]

private theorem sumPaths_swap {A O X : Type} (actions : FiniteIndex A) (records : FiniteIndex O)
    (states : FiniteIndex X) (n : Nat) (f : Transcript A O → X → Nat) :
    sumPaths actions records n (fun path => states.sum (f path)) =
      states.sum (fun x => sumPaths actions records n (fun path => f path x)) := by
  induction n generalizing f with
  | zero => rfl
  | succ n ih =>
    simp only [sumPaths, ih, records.sum_swap states, actions.sum_swap states]

theorem Controlled.jointFrom_total {X A O : Type} {actions : FiniteIndex A} {records : FiniteIndex O}
    {i d p : Nat} (M : Controlled X A O records i d) (policy : CausalPolicy A O actions p)
    (past : Transcript A O) (x : X) (n : Nat) :
    sumPaths actions records n (M.jointFrom policy.weight past x) = (p * d) ^ n := by
  induction n generalizing past x with
  | zero => rfl
  | succ n ih =>
    simp only [sumPaths, jointFrom, sumPaths_mul, sumPaths_swap, ih, FiniteIndex.sum_mul]
    simp only [records.sum_swap M.states, FiniteIndex.sum_mul_right, M.step_norm]
    rw [policy.norm, Nat.pow_succ]
    ac_rfl

theorem Controlled.joint_total {X A O : Type} {actions : FiniteIndex A} {records : FiniteIndex O}
    {i d p : Nat} (M : Controlled X A O records i d) (policy : CausalPolicy A O actions p) (n : Nat) :
    sumPaths actions records n (M.joint policy.weight) = i * (p * d) ^ n := by
  unfold joint
  simp only [sumPaths_swap, sumPaths_mul, M.jointFrom_total, FiniteIndex.sum_mul_right, M.initial_norm]

theorem Controlled.joint_normalizer_positive {X A O : Type} {actions : FiniteIndex A}
    {records : FiniteIndex O} {i d p : Nat} (M : Controlled X A O records i d)
    (policy : CausalPolicy A O actions p) (n : Nat) : 0 < i * (p * d) ^ n :=
  Nat.mul_pos M.initial_pos (Nat.pow_pos (Nat.mul_pos policy.positive M.step_pos))

/-- Deterministically replay a list of actions, with an explicit continuation after its end. -/
def scheduleWeights {A O : Type} [DecidableEq A] (schedule : List A) (fallback : A)
    (past : Transcript A O) (action : A) : Nat :=
  if action = (schedule[past.length]?).getD fallback then 1 else 0

theorem schedule_factor {A O : Type} [DecidableEq A] (fallback : A)
    (past path : Transcript A O) :
    policyFactor (scheduleWeights ((past ++ path).map Prod.fst) fallback) past path = 1 := by
  induction path generalizing past with
  | nil => rfl
  | cons round tail ih =>
    rcases round with ⟨a, o⟩
    have align : past ++ (a, o) :: tail = (past ++ [(a, o)]) ++ tail := by simp
    simp only [policyFactor]
    rw [show scheduleWeights ((past ++ (a, o) :: tail).map Prod.fst) fallback past a = 1 by
      simp [scheduleWeights]]
    rw [Nat.one_mul, align]
    exact ih (past ++ [(a, o)])

theorem fixed_of_all_causal {X Y A O : Type} [DecidableEq A]
    {actions : FiniteIndex A} {records : FiniteIndex O} {i d : Nat}
    (M : Controlled X A O records i d) (N : Controlled Y A O records i d) (fallback : A)
    (all : ∀ p (policy : CausalPolicy A O actions p) path,
      M.joint policy.weight path = N.joint policy.weight path) (path : Transcript A O) :
    M.forced path = N.forced path := by
  let policy : CausalPolicy A O actions 1 := CausalPolicy.deterministic actions
    (fun history => ((path.map Prod.fst)[history.length]?).getD fallback)
  have one : policyFactor policy.weight [] path = 1 := by
    change policyFactor (scheduleWeights (path.map Prod.fst) fallback) [] path = 1
    simpa using schedule_factor fallback ([] : Transcript A O) path
  have both := all 1 policy path
  rw [M.joint_factor, N.joint_factor, one, Nat.one_mul, Nat.one_mul] at both
  exact both

/-- Every event of the public path, including a bounded stop rule, has the same weight. -/
theorem adaptive_event_equivalence {X Y A O : Type} (actions : FiniteIndex A)
    {records : FiniteIndex O} {i d : Nat} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d) (fixed : ∀ path, M.forced path = N.forced path)
    (choose : Transcript A O → A → Nat) (n : Nat) (event : Transcript A O → Bool) :
    sumPaths actions records n (fun path => if event path then M.joint choose path else 0) =
      sumPaths actions records n (fun path => if event path then N.joint choose path else 0) := by
  simp only [adaptive_equivalence M N fixed]

end FRT
