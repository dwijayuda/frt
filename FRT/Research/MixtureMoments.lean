import FRT.Research.Heterogeneous

namespace FRT.Continuation.Probabilistic.Mixtures

/-- An amplitude numerator and a retention numerator. Denominators are common
    across components. Zero amplitude contributes no contrast. -/
abbrev Component := Nat × Nat

def moment (xs : List Component) (k : Nat) : Nat :=
  (xs.map fun (a, r) => a * r^k).sum

def separation (x y : Nat) : Nat := (x - y) + (y - x)

private theorem separation_square (x y : Nat) :
    x*x + y*y = x*y + x*y + separation x y * separation x y := by
  rcases Nat.le_total x y with h | h
  · obtain ⟨d, rfl⟩ := Nat.exists_eq_add_of_le h
    rw [separation, Nat.sub_eq_zero_of_le (Nat.le_add_right _ _),
      Nat.add_sub_cancel_left, Nat.zero_add]
    simp only [Nat.mul_add, Nat.add_mul]
    ac_rfl
  · obtain ⟨d, rfl⟩ := Nat.exists_eq_add_of_le h
    rw [separation, Nat.sub_eq_zero_of_le (Nat.le_add_right _ _),
      Nat.add_sub_cancel_left, Nat.add_zero]
    simp only [Nat.mul_add, Nat.add_mul]
    ac_rfl

def against (r : Nat) : List Component → Nat
  | [] => 0
  | (a, s) :: xs => a * (separation r s * separation r s) + against r xs

def dispersion : List Component → Nat
  | [] => 0
  | (a, r) :: xs => a * against r xs + dispersion xs

private theorem moment_cons (a r k : Nat) (xs : List Component) :
    moment ((a, r) :: xs) k = a * r^k + moment xs k := rfl

private theorem cross_identity (r : Nat) (xs : List Component) :
    r*r * moment xs 0 + moment xs 2 =
      r * moment xs 1 + r * moment xs 1 + against r xs := by
  induction xs with
  | nil => simp [moment, against]
  | cons x xs ih =>
    obtain ⟨a, s⟩ := x
    simp only [moment_cons, against, Nat.pow_zero, Nat.pow_succ, Nat.one_mul, Nat.mul_one]
    calc
      _ = a * (r*r + s*s) + (r*r * moment xs 0 + moment xs 2) := by
        simp only [Nat.mul_add]
        ac_rfl
      _ = _ := by
        rw [ih, separation_square r s]
        simp only [Nat.mul_add]
        ac_rfl

/-- General finite positive-mixture identity. Each unordered pair contributes
    the product of its amplitudes times the squared retention separation. -/
theorem determinant_eq_dispersion (xs : List Component) :
    moment xs 0 * moment xs 2 = moment xs 1 * moment xs 1 + dispersion xs := by
  induction xs with
  | nil => simp [moment, dispersion]
  | cons x xs ih =>
    obtain ⟨a, r⟩ := x
    simp only [moment_cons, dispersion, Nat.pow_zero, Nat.pow_succ, Nat.one_mul, Nat.mul_one]
    calc
      _ = (a*r)*(a*r) + moment xs 0 * moment xs 2 +
          a * (r*r * moment xs 0 + moment xs 2) := by
        simp only [Nat.mul_add, Nat.add_mul]
        ac_rfl
      _ = _ := by
        rw [ih, cross_identity]
        simp only [Nat.mul_add, Nat.add_mul]
        ac_rfl

/-- The same inequality applies at any lag after reweighting amplitudes. -/
def attenuate (xs : List Component) (k : Nat) : List Component :=
  xs.map fun (a, r) => (a*r^k, r)

theorem moment_shift (xs : List Component) (k j : Nat) :
    moment xs (k+j) = moment (attenuate xs k) j := by
  induction xs with
  | nil => rfl
  | cons x xs ih =>
    obtain ⟨a, r⟩ := x
    change a*r^(k+j) + moment xs (k+j) = (a*r^k)*r^j + moment (attenuate xs k) j
    rw [ih, Nat.pow_add, Nat.mul_assoc]

theorem log_convex (xs : List Component) (k : Nat) :
    moment xs (k+1) * moment xs (k+1) ≤ moment xs k * moment xs (k+2) := by
  conv => rhs; lhs; rw [← Nat.add_zero k, moment_shift]
  rw [moment_shift xs k 1, moment_shift xs k 2, determinant_eq_dispersion]
  omega

/-- Strictness at the first three lags exactly when at least two positive
    amplitude components have distinct retentions. Repeated rates are allowed. -/
private theorem against_eq_zero_iff (r : Nat) (xs : List Component) :
    against r xs = 0 ↔ ∀ y ∈ xs, 0 < y.1 → r = y.2 := by
  induction xs with
  | nil => simp [against]
  | cons y xs ih =>
    obtain ⟨a, s⟩ := y
    have sep : separation r s = 0 ↔ r = s := by
      unfold separation
      omega
    rw [against, Nat.add_eq_zero_iff, Nat.mul_eq_zero, Nat.mul_eq_zero, or_self, sep, ih]
    constructor
    · intro ⟨head, tail⟩ x hx positive
      rcases List.mem_cons.mp hx with rfl | hx
      · exact head.resolve_left (by omega)
      · exact tail x hx positive
    · intro all
      refine ⟨?_, fun x hx => all x (List.mem_cons_of_mem _ hx)⟩
      by_cases zero : a = 0
      · exact Or.inl zero
      · exact Or.inr (all (a,s) List.mem_cons_self (Nat.pos_of_ne_zero zero))

theorem dispersion_eq_zero_iff (xs : List Component) :
    dispersion xs = 0 ↔
      ∀ x ∈ xs, ∀ y ∈ xs, 0 < x.1 → 0 < y.1 → x.2 = y.2 := by
  induction xs with
  | nil => simp [dispersion]
  | cons x xs ih =>
    obtain ⟨a, r⟩ := x
    simp only [dispersion, Nat.add_eq_zero_iff, Nat.mul_eq_zero, against_eq_zero_iff, ih]
    constructor
    · intro ⟨head, tail⟩ x hx y hy px py
      rcases List.mem_cons.mp hx with rfl | hx <;> rcases List.mem_cons.mp hy with rfl | hy
      · rfl
      · exact head.resolve_left (by omega) y hy py
      · exact (head.resolve_left (by omega) x hx px).symm
      · exact tail x hx y hy px py
    · intro all
      refine ⟨?_, fun x hx y hy => all x (List.mem_cons_of_mem _ hx) y
        (List.mem_cons_of_mem _ hy)⟩
      by_cases zero : a = 0
      · exact Or.inl zero
      · exact Or.inr (fun y hy py => all (a,r) List.mem_cons_self y
          (List.mem_cons_of_mem _ hy) (Nat.pos_of_ne_zero zero) py)

theorem strict_iff_heterogeneous (xs : List Component) :
    moment xs 1 * moment xs 1 < moment xs 0 * moment xs 2 ↔
      ∃ x ∈ xs, ∃ y ∈ xs, 0 < x.1 ∧ 0 < y.1 ∧ x.2 ≠ y.2 := by
  classical
  rw [determinant_eq_dispersion]
  rw [Nat.lt_add_right_iff_pos, Nat.pos_iff_ne_zero, Ne, dispersion_eq_zero_iff]
  constructor
  · intro different
    apply Classical.byContradiction
    intro absent
    apply different
    intro x hx y hy px py
    apply Classical.byContradiction
    intro unequal
    exact absent ⟨x, hx, y, hy, px, py, unequal⟩
  · intro witness same
    obtain ⟨x, hx, y, hy, px, py, unequal⟩ := witness
    exact unequal (same x hx y hy px py)

theorem zero_amplitude_invisible (xs : List Component) (rate k : Nat) :
    moment ((0, rate) :: xs) k = moment xs k := by simp [moment_cons]

theorem later_zero_rate_invisible (xs : List Component) (amplitude k : Nat) :
    moment ((amplitude, 0) :: xs) (k+1) = moment xs (k+1) := by
  simp [moment_cons, Nat.pow_succ]

theorem three_component_witness :
    moment [(2, 0), (3, 1), (4, 2)] 0 = 9 ∧
    moment [(2, 0), (3, 1), (4, 2)] 1 = 11 ∧
    moment [(2, 0), (3, 1), (4, 2)] 2 = 19 ∧
    dispersion [(2, 0), (3, 1), (4, 2)] = 50 := by decide

end FRT.Continuation.Probabilistic.Mixtures
