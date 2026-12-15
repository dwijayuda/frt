import Init

namespace FRT.Continuation.CommitmentInteraction

/-- One decision over a fixed window. An access change can retain or open the
    feasibility of acting. A separate option change can raise or lower intent. -/
structure World where
  accessBefore : Bool
  accessAfter : Bool
  intentBefore : Bool
  intentAfter : Bool

/-- Observation order is baseline, access only, option only, both. -/
structure Observation where
  baseline : Option Bool
  accessOnly : Option Bool
  optionOnly : Option Bool
  both : Option Bool

-- None represents zero. A present bit specifies the sign of a nonzero contrast.
abbrev Interaction := Option Bool

def Interaction.value : Interaction → Int
  | some false => -1
  | none => 0
  | some true => 1

private theorem Interaction.value_eq (left right : Interaction) :
    left.value = right.value ↔ left = right := by
  rcases left with _ | left <;> rcases right with _ | right
  · decide
  · cases right <;> decide
  · cases left <;> decide
  · cases left <;> cases right <;> decide

private def bit (b : Bool) : Int := if b then 1 else 0

def World.interaction (w : World) : Interaction :=
  if w.accessAfter && !w.accessBefore then
    if w.intentAfter && !w.intentBefore then some true
    else if w.intentBefore && !w.intentAfter then some false
    else none
  else none

/-- The signed factorial contrast is the product of the two changes under
    the separable decision rule. Retaining access is a substantive premise. -/
theorem difference_of_differences (w : World)
    (retains : w.accessBefore = true → w.accessAfter = true) :
    (bit (w.accessAfter && w.intentAfter) - bit (w.accessBefore && w.intentAfter)) -
      (bit (w.accessAfter && w.intentBefore) - bit (w.accessBefore && w.intentBefore)) =
      w.interaction.value ∧
    w.interaction.value =
      (bit w.accessAfter - bit w.accessBefore) * (bit w.intentAfter - bit w.intentBefore) := by
  obtain ⟨a, b, x, y⟩ := w
  cases a <;> cases b <;> cases x <;> cases y <;>
    simp_all [bit, World.interaction, Interaction.value]

private def bits : List Bool := [false, true]

def worlds : List World :=
  ([(false, false), (false, true), (true, true)] : List (Bool × Bool)).flatMap fun (a, b) =>
    bits.flatMap fun x => bits.map fun y => ⟨a, b, x, y⟩

theorem mem_worlds_iff (w : World) :
    w ∈ worlds ↔ (w.accessBefore = true → w.accessAfter = true) := by
  obtain ⟨a, b, x, y⟩ := w
  cases a <;> cases b <;> cases x <;> cases y <;> simp [worlds, bits]

private def agreesWith (observed : Option Bool) (predicted : Bool) : Bool :=
  observed.all (· == predicted)

def Observation.fits (o : Observation) (w : World) : Bool :=
  agreesWith o.baseline (w.accessBefore && w.intentBefore) &&
  agreesWith o.accessOnly (w.accessAfter && w.intentBefore) &&
  agreesWith o.optionOnly (w.accessBefore && w.intentAfter) &&
  agreesWith o.both (w.accessAfter && w.intentAfter)

def Observation.possible (o : Observation) (i : Interaction) : Bool :=
  worlds.any fun w => o.fits w && decide (w.interaction.value = i.value)

theorem possible_iff (o : Observation) (i : Interaction) :
    o.possible i = true ↔
      ∃ w : World, (w.accessBefore = true → w.accessAfter = true) ∧
        o.fits w = true ∧ w.interaction = i := by
  simp [Observation.possible, List.any_eq_true, mem_worlds_iff, Interaction.value_eq]

private def interactions : List Interaction := [some false, none, some true]

def Observation.bounds (o : Observation) : Option (Int × Int) :=
  match interactions.filter o.possible with
  | [] => none
  | first :: rest => some (first.value, (rest.getLastD first).value)

private def includes (b : Option (Int × Int)) (d : Int) : Bool :=
  match b with
  | none => false
  | some (lower, upper) => decide (lower ≤ d ∧ d ≤ upper)

private def ordered (b : Option (Int × Int)) : Bool :=
  match b with
  | none => true
  | some (lower, upper) => decide (-1 ≤ lower ∧ lower ≤ upper ∧ upper ≤ 1)

private def options : List (Option Bool) := [none, some false, some true]

def allObservations : List Observation :=
  options.flatMap fun a => options.flatMap fun b =>
    options.flatMap fun c => options.map fun d => ⟨a, b, c, d⟩

private theorem mem_options (x : Option Bool) : x ∈ options := by
  cases x with
  | none => simp [options]
  | some b => cases b <;> simp [options]

private theorem mem_allObservations (o : Observation) : o ∈ allObservations := by
  obtain ⟨a, b, c, d⟩ := o
  simp only [allObservations, List.mem_flatMap, List.mem_map]
  exact ⟨a, mem_options a, b, mem_options b, c, mem_options c, d, mem_options d, rfl⟩

private def checkObservation (o : Observation) : Bool :=
  ordered o.bounds &&
    interactions.all (fun i => o.possible i == includes o.bounds i.value)

private theorem observation_checked (o : Observation) : checkObservation o = true := by
  have checked : allObservations.all checkObservation = true := by decide
  exact List.all_eq_true.mp checked o (mem_allObservations o)

theorem possible_bounds (o : Observation) (i : Interaction) :
    o.possible i = true ↔
      ∃ lo hi, o.bounds = some (lo, hi) ∧ lo ≤ i.value ∧ i.value ≤ hi := by
  have h := observation_checked o
  rw [checkObservation, Bool.and_eq_true, List.all_eq_true] at h
  have mem : i ∈ interactions := by
    cases i with
    | none => simp [interactions]
    | some sign => cases sign <;> simp [interactions]
  have agrees := (beq_iff_eq.mp (h.2 i mem))
  rw [agrees]
  cases b : o.bounds with
  | none => simp [includes]
  | some p =>
    obtain ⟨lo, hi⟩ := p
    simp only [includes, decide_eq_true_eq, Option.some.injEq]
    constructor
    · intro h; exact ⟨lo, hi, rfl, h⟩
    · rintro ⟨_, _, eq, lower, upper⟩
      cases eq
      exact ⟨lower, upper⟩

private theorem bounds_ordered {o : Observation} {lo hi : Int}
    (h : o.bounds = some (lo, hi)) : -1 ≤ lo ∧ lo ≤ hi ∧ hi ≤ 1 := by
  have checked := observation_checked o
  simp [checkObservation, ordered, h] at checked
  exact checked.1

def cohortBounds : List Observation → Option (Int × Int)
  | [] => some (0, 0)
  | o :: os => do
    let (lo, hi) ← o.bounds
    let (lower, upper) ← cohortBounds os
    pure (lo + lower, hi + upper)

private theorem cohort_ordered (os : List Observation) (lo hi : Int)
    (h : cohortBounds os = some (lo, hi)) : lo ≤ hi := by
  induction os generalizing lo hi with
  | nil => simp [cohortBounds] at h; omega
  | cons o rest ih =>
    cases b : o.bounds with
    | none => simp [cohortBounds, b] at h
    | some ab =>
      obtain ⟨a, b'⟩ := ab
      cases c : cohortBounds rest with
      | none => simp [cohortBounds, b, c] at h
      | some cd =>
        obtain ⟨c', d⟩ := cd
        simp [cohortBounds, b, c] at h
        have head := (bounds_ordered b).2.1
        have tail := ih c' d c
        omega

inductive Compatible : List Observation → Int → Prop
  | empty : Compatible [] 0
  | cons {o os n i} : o.possible i = true → Compatible os n → Compatible (o :: os) (i.value + n)

private theorem value_in_interval (n : Int) (h : -1 ≤ n ∧ n ≤ 1) :
    ∃ i : Interaction, i.value = n := by
  by_cases neg : n = -1
  · exact ⟨some false, neg.symm⟩
  by_cases zero : n = 0
  · exact ⟨none, zero.symm⟩
  exact ⟨some true, by simp [Interaction.value]; omega⟩

/-- Each record's compatible signed contrasts form an interval. The sharp
    cohort interval allows an unrestricted joint choice of compatible records. -/
theorem sharp_cohort_bounds (os : List Observation) (d : Int) :
    Compatible os d ↔ ∃ lo hi, cohortBounds os = some (lo, hi) ∧ lo ≤ d ∧ d ≤ hi := by
  constructor
  · intro h
    induction h with
    | empty => exact ⟨0, 0, rfl, by decide, by decide⟩
    | @cons o os n i head _ ih =>
      obtain ⟨a, b, ab, lower, upper⟩ := (possible_bounds o i).mp head
      obtain ⟨c, e, ce, tailLower, tailUpper⟩ := ih
      exact ⟨a + c, b + e, by simp [cohortBounds, ab, ce], by omega, by omega⟩
  · induction os generalizing d with
    | nil =>
      rintro ⟨lo, hi, h, lower, upper⟩
      simp [cohortBounds] at h
      have zero : d = 0 := by omega
      subst d
      exact .empty
    | cons o rest ih =>
      rintro ⟨lo, hi, h, lower, upper⟩
      cases b : o.bounds with
      | none => simp [cohortBounds, b] at h
      | some ab =>
        obtain ⟨a, b'⟩ := ab
        cases c : cohortBounds rest with
        | none => simp [cohortBounds, b, c] at h
        | some ce =>
          obtain ⟨c', e⟩ := ce
          simp [cohortBounds, b, c] at h
          obtain ⟨floor, headOrdered, ceiling⟩ := bounds_ordered b
          have tailOrdered := cohort_ordered rest c' e c
          let x := if d - e ≤ a then a else d - e
          have splitFits : a ≤ x ∧ x ≤ b' ∧ c' ≤ d - x ∧ d - x ≤ e := by
            dsimp [x]
            split <;> omega
          obtain ⟨i, iv⟩ := value_in_interval x ⟨by omega, by omega⟩
          have head : o.possible i = true := (possible_bounds o i).mpr
            ⟨a, b', b, iv ▸ splitFits.1, iv ▸ splitFits.2.1⟩
          have tail := ih (d - x) ⟨c', e, c, splitFits.2.2.1, splitFits.2.2.2⟩
          have sum := Compatible.cons head tail
          rw [iv, show x + (d - x) = d by omega] at sum
          exact sum

end FRT.Continuation.CommitmentInteraction
