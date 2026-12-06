import FRT.Research.ReciprocalSelection

namespace FRT.Continuation.RelationalMeasurement

open ReciprocalSelection

/-- Independently bounded marginal and joint counts on the same N exposures.
The intervals are simultaneous deterministic restrictions, not confidence intervals. -/
theorem interval_right_count_iff (n al au jl ju b : Nat)
    (ha : al ≤ au) (han : au ≤ n) (hj : jl ≤ ju) :
    (∃ t : Table, t.total = n ∧ al ≤ t.left ∧ t.left ≤ au ∧
      jl ≤ t.both ∧ t.both ≤ ju ∧ t.right = b) ↔
    jl ≤ au ∧ jl ≤ b ∧ b ≤ n ∧ al + b ≤ n + ju := by
  constructor
  · rintro ⟨t, hn, hal, hau, hjl, hju, hb⟩
    have bounds := (right_count_iff n t.left t.both b).mp
      ⟨t, hn, rfl, rfl, hb⟩
    obtain ⟨h₁, h₂, h₃, h₄⟩ := bounds
    omega
  · rintro ⟨hja, hjb, hbn, hsum⟩
    let j := max jl (al + b - n)
    have jleu : j ≤ ju := Nat.max_le.mpr ⟨hj, by omega⟩
    have jlea : j ≤ au := Nat.max_le.mpr ⟨hja, by omega⟩
    have jleb : j ≤ b := Nat.max_le.mpr ⟨hjb, by omega⟩
    have jlo : jl ≤ j := Nat.le_max_left _ _
    have jneed : al + b - n ≤ j := Nat.le_max_right _ _
    let a := max al j
    have alo : al ≤ a := Nat.le_max_left _ _
    have aup : a ≤ au := Nat.max_le.mpr ⟨ha, jlea⟩
    have ja : j ≤ a := Nat.le_max_right _ _
    have an : a ≤ n := Nat.le_trans aup han
    have jbnd : b ≤ j + (n - a) := by
      by_cases h : al ≤ j
      · have ae : a = j := Nat.max_eq_right h
        omega
      · have ae : a = al := Nat.max_eq_left (by omega)
        omega
    obtain ⟨t, ht, hta, htj, htb⟩ :=
      (right_count_iff n a j b).mpr ⟨ja, an, jleb, jbnd⟩
    exact ⟨t, ht, by omega, by omega, by omega, by omega, htb⟩

/-- Bounded integer positive and negative evaluations are not willingness,
consent, clinical constructs or calibrated human measurements. -/
def overlap (p q : Int) : Int := if q ≤ p then q else p

/-- Exact fiber of the net score, expressed using a nonnegative
net magnitude. The negative orientation is obtained by swapping axes. -/
theorem overlap_count_iff (m d k : Int) (hd : 0 ≤ d) :
    (∃ p q : Int, 0 ≤ p ∧ p ≤ m ∧ 0 ≤ q ∧ q ≤ m ∧
      p - q = d ∧ overlap p q = k) ↔ 0 ≤ k ∧ k + d ≤ m := by
  constructor
  · rintro ⟨p, q, hp, hpm, hq, hqm, hn, hk⟩
    have hqp : q ≤ p := by omega
    have eq : overlap p q = q := by simp [overlap, hqp]
    omega
  · rintro ⟨hk, hm⟩
    refine ⟨k + d, k, by omega, hm, hk, by omega, by omega, ?_⟩
    have h : k ≤ k + d := by omega
    simp [overlap, h]

/-- A separately calibrated sum and difference identify the two dimensions.
Parity and scale feasibility are separate existence conditions. -/
theorem net_and_total_injective (p q r s : Int)
    (net : p - q = r - s) (total : p + q = r + s) :
    p = r ∧ q = s := by omega

/-- A pure actor-plus-partner additive model has zero rectangle contrast. -/
theorem additive_rectangle {A B : Type} (actor : A → Int) (partner : B → Int)
    (a a' : A) (b b' : B) :
    (actor a + partner b) + (actor a' + partner b') =
      (actor a + partner b') + (actor a' + partner b) := by omega

/-- On a full rectangle, zero contrasts are also sufficient for additive
representation. No causal or statistical interpretation follows. -/
theorem additive_iff_rectangles {A B : Type} (y : A → B → Int)
    (a0 : A) (b0 : B) :
    (∃ actor : A → Int, ∃ partner : B → Int,
      ∀ a b, y a b = actor a + partner b) ↔
    (∀ a a' b b', y a b + y a' b' = y a b' + y a' b) := by
  constructor
  · rintro ⟨actor, partner, h⟩ a a' b b'
    simp only [h]
    exact additive_rectangle actor partner a a' b b'
  · intro h
    refine ⟨fun a => y a b0, fun b => y a0 b - y a0 b0, ?_⟩
    intro a b
    have rect := h a a0 b b0
    change y a b = y a b0 + (y a0 b - y a0 b0)
    omega

/-- Unrestricted relationship effects have a gauge ambiguity even with
perfect observations. Shift any actor component into the relationship term. -/
theorem actor_gauge {A B : Type} (actor : A → Int) (partner : B → Int)
    (relation : A → B → Int) (shift : A → Int) (a : A) (b : B) :
    actor a + partner b + relation a b =
      (actor a + shift a) + partner b + (relation a b - shift a) := by omega

/-- Four additive observations with bounded error cannot produce a rectangle
contrast outside four times that bound. The converse for a single rectangle
depends on the numeric scale and is not claimed. -/
theorem rectangle_error_bound (e11 e12 e21 e22 k : Int)
    (h11 : -k ≤ e11 ∧ e11 ≤ k) (h12 : -k ≤ e12 ∧ e12 ≤ k)
    (h21 : -k ≤ e21 ∧ e21 ≤ k) (h22 : -k ≤ e22 ∧ e22 ≤ k) :
    -(4*k) ≤ e11 + e22 - e12 - e21 ∧ e11 + e22 - e12 - e21 ≤ 4*k := by
  omega

/-- Abstention is permitted: the common assignment restriction can encode
unit capacity, unequal populations, or other mechanism-independent rules. -/
theorem partial_assignment_equivalence {A B : Type}
    (sameType : A → B → Bool) (assignment : A → Option B)
    (capacity : Prop) :
    (capacity ∧ ∀ a b, assignment a = some b →
      feasible sameType (fun _ _ => true) a b = true) ↔
    (capacity ∧ ∀ a b, assignment a = some b →
      feasible (fun _ _ => true) sameType a b = true) := by
  simp [feasible]

end FRT.Continuation.RelationalMeasurement
