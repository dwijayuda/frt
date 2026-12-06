import FRT.Research.Preference

namespace FRT.Continuation.Attributes

/-- A nominal consequence vector in a menu. Coordinates have fixed task units. -/
abbrev Bundle (dimensions : Type u) := dimensions → Nat

/-- Separable beliefs about delivered amounts and evaluative weights. Gains are
    expected amounts per nominal unit on a common integer scale. -/
structure Evaluation (dimensions : Type u) where
  weight : Bundle dimensions
  gain : Bundle dimensions

def coefficient (e : Evaluation d) (i : d) : Nat := e.weight i * e.gain i

def score (axes : List d) (e : Evaluation d) (x : Bundle d) : Nat :=
  (axes.map (fun i => coefficient e i * x i)).sum

def relation (axes : List d) (e : Evaluation d) (x y : Bundle d) : Prop :=
  score axes e y ≤ score axes e x

theorem score_eq_of_coefficients (axes : List d) (e f : Evaluation d)
    (same : ∀ i, coefficient e i = coefficient f i) (x : Bundle d) :
    score axes e x = score axes f x := by
  simp [score, same]

/-- All menus give the same weak best sets, including ties and empty menus. -/
theorem best_iff_of_coefficients (axes : List d) (e f : Evaluation d)
    (same : ∀ i, coefficient e i = coefficient f i)
    (menu : Bundle d → Prop) (x : Bundle d) :
    Best (relation axes e) menu x ↔ Best (relation axes f) menu x := by
  simp [Best, relation, score_eq_of_coefficients axes e f same]

def known (w : Bundle d) : Evaluation d := ⟨w, fun _ => 1⟩

theorem anchored_coefficients_iff (w v : Bundle d) :
    (∀ i, coefficient (known w) i = coefficient (known v) i) ↔ w = v := by
  simp [coefficient, known, funext_iff]

/-- A common positive scale still preserves menu observations after anchoring. -/
theorem anchored_scale_best (axes : List d) (w : Bundle d) {k : Nat} (positive : 0 < k)
    (menu : Bundle d → Prop) (x : Bundle d) :
    Best (relation axes (known (fun i => k * w i))) menu x ↔
      Best (relation axes (known w)) menu x := by
  have scale (x : Bundle d) :
      score axes (known (fun i => k * w i)) x = k * score axes (known w) x := by
    induction axes with
    | nil => simp [score]
    | cons i rest ih =>
      simpa [score, known, coefficient, Nat.mul_assoc, Nat.mul_add] using
        congrArg (fun n => k * (w i * x i) + n) ih
  simp [Best, relation, scale, Nat.mul_le_mul_left_iff positive]

/-- Componentwise preference permits genuine incomparability. -/
def pareto (d : Type u) : Preference (Bundle d) :=
  ⟨fun x y => ∀ i, y i ≤ x i, fun _ _ => Nat.le_refl _,
    fun h j i => Nat.le_trans (j i) (h i)⟩

def two (x y : Nat) : Bundle Bool := fun i => if i then y else x

theorem opposing_bundles_incomparable :
    ¬ (pareto Bool).weak (two 1 0) (two 0 1) ∧
    ¬ (pareto Bool).weak (two 0 1) (two 1 0) := by
  constructor
  · intro h
    have bad := h true
    simp [two] at bad
  · intro h
    have bad := h false
    simp [two] at bad

/-- Axis false has priority over all variation on axis true. -/
def lex (x y : Bundle Bool) : Prop :=
  y false < x false ∨ (x false = y false ∧ y true ≤ x true)

def lexPreference : Preference (Bundle Bool) where
  weak := lex
  reflexive _ := Or.inr ⟨rfl, Nat.le_refl _⟩
  transitive := by
    intro x y z h j
    rcases h with h | ⟨h, h'⟩ <;> rcases j with j | ⟨j, j'⟩
    · exact Or.inl (Nat.lt_trans j h)
    · exact Or.inl (by omega)
    · exact Or.inl (by omega)
    · exact Or.inr ⟨h.trans j, Nat.le_trans j' h'⟩

theorem lex_total (x y : Bundle Bool) : lex x y ∨ lex y x := by
  rcases Nat.lt_trichotomy (x false) (y false) with less | equal | greater
  · exact Or.inr (Or.inl less)
  · rcases Nat.le_total (y true) (x true) with first | second
    · exact Or.inl (Or.inr ⟨equal, first⟩)
    · exact Or.inr (Or.inr ⟨equal.symm, second⟩)
  · exact Or.inl (Or.inl greater)

theorem lex_secondary_cannot_compensate (n : Nat) :
    lex (two 1 0) (two 0 n) ∧ ¬ lex (two 0 n) (two 1 0) := by
  simp [lex, two]

abbrev left : Bundle Bool := two 2 0
abbrev right : Bundle Bool := two 0 3
abbrev axes₂ : List Bool := [false, true]
abbrev baseline : Evaluation Bool := known (two 1 1)
abbrev changedWeight : Evaluation Bool := known (two 2 1)
abbrev changedGain : Evaluation Bool := ⟨two 1 1, two 2 1⟩

theorem mechanism_coefficients (i : Bool) :
    coefficient changedWeight i = coefficient changedGain i := by cases i <;> decide

theorem strict_reversal_with_anchor_split :
    score axes₂ baseline left < score axes₂ baseline right ∧
    score axes₂ changedWeight right < score axes₂ changedWeight left ∧
    score axes₂ changedGain right < score axes₂ changedGain left ∧
    score axes₂ (known changedGain.weight) left < score axes₂ (known changedGain.weight) right := by
  decide

/-- A weak comparison of bundles (u,0) and (0,v) at known consequences.
    A tie can support either report. Refusals should be omitted. -/
structure Tradeoff where
  u : Nat
  v : Nat
  leftChosen : Bool

def Compatible (total w : Nat) (q : Tradeoff) : Prop :=
  if q.leftChosen then q.v * total ≤ (q.u + q.v) * w
  else (q.u + q.v) * w ≤ q.v * total

instance (total w : Nat) (q : Tradeoff) : Decidable (Compatible total w q) :=
  inferInstanceAs (Decidable (if q.leftChosen then q.v * total ≤ (q.u + q.v) * w
    else (q.u + q.v) * w ≤ q.v * total))

theorem compatible_iff_anchored_scores {total w : Nat} (valid : w ≤ total) (q : Tradeoff) :
    Compatible total w q ↔
      if q.leftChosen then score axes₂ (known (two w (total - w))) (two 0 q.v) ≤
        score axes₂ (known (two w (total - w))) (two q.u 0)
      else score axes₂ (known (two w (total - w))) (two q.u 0) ≤
        score axes₂ (known (two w (total - w))) (two 0 q.v) := by
  have split : q.v * (total - w) + q.v * w = q.v * total := by
    rw [← Nat.mul_add, Nat.sub_add_cancel valid]
  cases side : q.leftChosen <;>
    simp [Compatible, side, score, known, two, coefficient, Nat.add_mul] <;>
    rw [Nat.mul_comm w q.u, Nat.mul_comm (total - w) q.v] <;> omega

def candidates (total : Nat) (qs : List Tradeoff) : List Nat :=
  (List.range (total + 1)).filter (fun w => qs.all (fun q => decide (Compatible total w q)))

theorem mem_candidates_iff (total w : Nat) (qs : List Tradeoff) :
    w ∈ candidates total qs ↔ w ≤ total ∧ ∀ q ∈ qs, Compatible total w q := by
  simp [candidates, Nat.lt_succ_iff]

/-- Convexity on the integer grid gives a sharp contiguous set, possibly empty. -/
theorem candidates_no_gaps {total lo mid hi : Nat} {qs : List Tradeoff}
    (hlo : lo ∈ candidates total qs) (hhi : hi ∈ candidates total qs)
    (lower : lo ≤ mid) (upper : mid ≤ hi) : mid ∈ candidates total qs := by
  rw [mem_candidates_iff] at hlo hhi ⊢
  refine ⟨Nat.le_trans upper hhi.1, ?_⟩
  intro q hq
  have l := hlo.2 q hq
  have h := hhi.2 q hq
  cases side : q.leftChosen
  · simp [Compatible, side] at h ⊢
    exact Nat.le_trans (Nat.mul_le_mul_left _ upper) h
  · simp [Compatible, side] at l ⊢
    exact Nat.le_trans l (Nat.mul_le_mul_left _ lower)

theorem candidates_refine {total : Nat} {qs : List Tradeoff} {w : Nat} (q : Tradeoff)
    (h : w ∈ candidates total (q :: qs)) : w ∈ candidates total qs := by
  rw [mem_candidates_iff] at h ⊢
  exact ⟨h.1, fun obs seen => h.2 obs (List.mem_cons_of_mem q seen)⟩

def exampleMenus : List Tradeoff := [⟨1, 1, true⟩, ⟨1, 2, false⟩]

theorem menus_partial : candidates 12 exampleMenus = [6, 7, 8] := by decide
theorem menus_point : candidates 12 (⟨1, 2, true⟩ :: exampleMenus) = [8] := by decide
theorem menus_empty : candidates 12 (⟨1, 3, true⟩ :: exampleMenus) = [] := by decide

end FRT.Continuation.Attributes
