# Full declaration extracts — 09

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Research/Reciprocal.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean) · blob `cea55b61391dffbbcfec02e411c1b27b25531906`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L7) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L13) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L14) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L16) · [L19](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L19) · [L24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L24) · [L43](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L43) · [L62](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L62) · [L66](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L66) · [L108](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L108)

### `FRT.Continuation.Probabilistic.reciprocal_total`

Questions P14 · Lean log verified · [L30–33](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L30-L33)

```lean
theorem reciprocal_total (a b c d : Nat) (w : PairMass) :
    (reciprocalStep a b c d w).total = w.total*roundTotal a b c d := by
  simp only [reciprocalStep, PairMass.total, roundTotal, Nat.mul_add, Nat.add_mul]
  ac_rfl
```

### `FRT.Continuation.Probabilistic.refusal_A`

Questions P14 · Lean log verified · [L46–48](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L46-L48)

```lean
theorem refusal_A (a b c d : Nat) (w : PairMass) (yesB : Bool) :
    acceptedStep a b c d w false yesB = w.scale (roundTotal a b c d) := by
  cases yesB <;> rfl
```

### `FRT.Continuation.Probabilistic.refusal_B`

Questions P14 · Lean log verified · [L50–52](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L50-L52)

```lean
theorem refusal_B (a b c d : Nat) (w : PairMass) (yesA : Bool) :
    acceptedStep a b c d w yesA false = w.scale (roundTotal a b c d) := by
  cases yesA <;> rfl
```

### `FRT.Continuation.Probabilistic.full_copy_two_cycle`

Questions P14 · Lean log verified · [L88–90](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L88-L90)

```lean
theorem full_copy_two_cycle (w : PairMass) :
    reciprocalStep 1 0 1 0 (reciprocalStep 1 0 1 0 w) = w := by
  rw [full_copy_swaps, full_copy_swaps]
```

### `FRT.Continuation.Probabilistic.strict_disagreement_contraction`

Questions P14 · Lean log verified · [L95–106](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L95-L106)

```lean
theorem strict_disagreement_contraction (a b c d : Nat) (w : PairMass)
    (discord : 0 < w.disagree) (mixed : 0 < a*d+b*c) :
    (reciprocalStep a b c d w).disagree < w.disagree*roundTotal a b c d := by
  rw [reciprocal_disagreement]
  have eq : roundTotal a b c d = (b*d+a*c)+(a*d+b*c) := by
    simp only [roundTotal, Nat.add_mul, Nat.mul_add]
    ac_rfl
  rw [eq]
  calc
    w.disagree * (b*d+a*c) < w.disagree * (b*d+a*c) + w.disagree * (a*d+b*c) :=
      Nat.lt_add_of_pos_right (Nat.mul_pos discord mixed)
    _ = w.disagree * ((b*d+a*c)+(a*d+b*c)) := (Nat.mul_add _ _ _).symm
```

## Research/ReciprocalSelection.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean) · blob `2662b0715ad2cb8a8255c1b93b9b546a0bda2473`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L7) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L13) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L14) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L15) · [L71](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L71) · [L89](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L89)

### `FRT.Continuation.ReciprocalSelection.right_count_iff`

Questions S11 · Lean log verified · [L19–35](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L19-L35)

```lean
theorem right_count_iff (n a j b : Nat) :
    (∃ t : Table, t.total = n ∧ t.left = a ∧ t.both = j ∧ t.right = b) ↔
      j ≤ a ∧ a ≤ n ∧ j ≤ b ∧ b ≤ j + (n - a) := by
  constructor
  · rintro ⟨t, ht, ha, hj, hb⟩
    unfold Table.total at ht
    unfold Table.left at ha
    unfold Table.right at hb
    omega
  · rintro ⟨hja, han, hjb, hbn⟩
    refine ⟨⟨j, a - j, b - j, n - a - (b - j)⟩, ?_, ?_, rfl, ?_⟩
    · change j + (a - j) + (b - j) + (n - a - (b - j)) = n
      omega
    · change j + (a - j) = a
      omega
    · change j + (b - j) = b
      omega
```

### `FRT.Continuation.ReciprocalSelection.censored_right_count_iff`

Questions S11 · Lean log verified · [L39–67](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L39-L67)

```lean
theorem censored_right_count_iff (n a f k b : Nat) :
    (∃ t : Table, t.total = n ∧ t.left = a ∧ t.right = b ∧
      f ≤ t.both ∧ t.both ≤ f + k) ↔
      f ≤ a ∧ a ≤ n ∧ f ≤ b ∧ b ≤ n ∧ b ≤ f + k + (n - a) := by
  constructor
  · rintro ⟨t, ht, ha, hb, hf, hk⟩
    obtain ⟨hja, han, hjb, hbound⟩ :=
      (right_count_iff n a t.both b).mp ⟨t, ht, ha, rfl, hb⟩
    omega
  · rintro ⟨hfa, han, hfb, hbn, hbound⟩
    let j := f + (b - (f + (n - a)))
    have hja : j ≤ a := by
      dsimp [j]
      omega
    have hjb : j ≤ b := by
      dsimp [j]
      omega
    have hjbound : b ≤ j + (n - a) := by
      dsimp [j]
      omega
    obtain ⟨t, ht, ha, hj, hb⟩ :=
      (right_count_iff n a j b).mpr ⟨hja, han, hjb, hjbound⟩
    refine ⟨t, ht, ha, hb, ?_, ?_⟩
    · rw [hj]
      dsimp [j]
      omega
    · rw [hj]
      dsimp [j]
      omega
```

### `FRT.Continuation.ReciprocalSelection.opportunity_preference_edge_equivalence`

Questions S11, O06 · Lean log verified · [L74–78](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L74-L78)

```lean
theorem opportunity_preference_edge_equivalence {A B : Type}
    (sameType : A → B → Bool) (a : A) (b : B) :
    feasible sameType (fun _ _ => true) a b =
      feasible (fun _ _ => true) sameType a b := by
  simp [feasible]
```

## Research/RelationalMeasurement.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean) · blob `69e65e5f0eb744b2ae689e5379dd11c3171e792e`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L5) · [L44](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L44) · [L118](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L118)

### `FRT.Continuation.RelationalMeasurement.interval_right_count_iff`

Questions S12 · Lean log verified · [L9–40](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L9-L40)

```lean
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
```

### `FRT.Continuation.RelationalMeasurement.overlap_count_iff`

Questions S12 · Lean log verified · [L48–59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L48-L59)

```lean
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
```

### `FRT.Continuation.RelationalMeasurement.net_and_total_injective`

Questions S12 · Lean log verified · [L63–65](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L63-L65)

```lean
theorem net_and_total_injective (p q r s : Int)
    (net : p - q = r - s) (total : p + q = r + s) :
    p = r ∧ q = s := by omega
```

### `FRT.Continuation.RelationalMeasurement.additive_iff_rectangles`

Questions S12 · Lean log verified · [L75–89](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L75-L89)

```lean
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
```

### `FRT.Continuation.RelationalMeasurement.actor_gauge`

Questions S12 · Lean log verified · [L93–96](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L93-L96)

```lean
theorem actor_gauge {A B : Type} (actor : A → Int) (partner : B → Int)
    (relation : A → B → Int) (shift : A → Int) (a : A) (b : B) :
    actor a + partner b + relation a b =
      (actor a + shift a) + partner b + (relation a b - shift a) := by omega
```

### `FRT.Continuation.RelationalMeasurement.rectangle_error_bound`

Questions S12 · Lean log verified · [L101–105](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L101-L105)

```lean
theorem rectangle_error_bound (e11 e12 e21 e22 k : Int)
    (h11 : -k ≤ e11 ∧ e11 ≤ k) (h12 : -k ≤ e12 ∧ e12 ≤ k)
    (h21 : -k ≤ e21 ∧ e21 ≤ k) (h22 : -k ≤ e22 ∧ e22 ≤ k) :
    -(4*k) ≤ e11 + e22 - e12 - e21 ∧ e11 + e22 - e12 - e21 ≤ 4*k := by
  omega
```

### `FRT.Continuation.RelationalMeasurement.partial_assignment_equivalence`

Questions S11 · Lean log verified · [L109–116](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L109-L116)

```lean
theorem partial_assignment_equivalence {A B : Type}
    (sameType : A → B → Bool) (assignment : A → Option B)
    (capacity : Prop) :
    (capacity ∧ ∀ a b, assignment a = some b →
      feasible sameType (fun _ _ => true) a b = true) ↔
    (capacity ∧ ∀ a b, assignment a = some b →
      feasible (fun _ _ => true) sameType a b = true) := by
  simp [feasible]
```

## Research/RelationshipEpisodes.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean) · blob `963db37d0f0992a81fe5fce0c25407f2644be628`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L4) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L9) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L15) · [L17](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L17) · [L19](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L19) · [L24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L24) · [L29](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L29) · [L36](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L36) · [L41](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L41) · [L47](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L47) · [L53](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L53) · [L129](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L129) · [L132](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L132) · [L146](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L146) · [L158](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L158) · [L161](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L161) · [L203](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L203)

### `FRT.Continuation.RelationshipEpisodes.unilateral_close`

Questions A04, O04 · Lean log verified · [L73–75](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L73-L75)

```lean
theorem unilateral_close (s : Ledger) (live : s.phase ≠ none) :
    close s s.nextId = ⟨s.closedThrough+1, none, false, false⟩ := by
  simp [close, live]
```

### `FRT.Continuation.RelationshipEpisodes.history_closed_monotone`

Questions A04 · Lean log verified · [L110–115](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L110-L115)

```lean
theorem history_closed_monotone (s : Ledger) (events : List Event) :
    s.closedThrough ≤ (run s events).closedThrough := by
  induction events generalizing s with
  | nil => simp [run]
  | cons e es ih =>
    exact Nat.le_trans (step_closed_monotone s e) (ih (step s e))
```

### `FRT.Continuation.RelationshipEpisodes.old_id_stays_stale`

Questions A04 · Lean log verified · [L119–126](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L119-L126)

```lean
theorem old_id_stays_stale (s : Ledger) (id : Nat) (old : id ≤ s.closedThrough)
    (events : List Event) :
    propose (run s events) id = run s events ∧
    (∀ left, approve (run s events) id left = run s events) ∧
    form (run s events) id = run s events ∧
    close (run s events) id = run s events :=
  stale_events_inert (run s events) id
    (Nat.le_trans old (history_closed_monotone s events))
```

### `FRT.Continuation.RelationshipEpisodes.renewed_requires_fresh`

Questions A04 · Lean log verified · [L134–138](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L134-L138)

```lean
theorem renewed_requires_fresh :
    firstEpisode.phase = some true ∧
    secondProposal.phase = some false ∧
    (form secondProposal 2).phase = some false ∧
    (approve secondProposal 1 true).leftGrant = false := by decide
```

### `FRT.Continuation.RelationshipEpisodes.guarded_close_without_contact`

Questions O08 · Lean log verified · [L183–186](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L183-L186)

```lean
theorem guarded_close_without_contact (auth : Authorization Bool Unit) (s : Ledger)
    (live : s.phase ≠ none) :
    guardedStep auth s (.close s.nextId) = ⟨s.closedThrough + 1, none, false, false⟩ :=
  unilateral_close s live
```

### `FRT.Continuation.RelationshipEpisodes.stale_guarded_events`

Questions A04 · Lean log verified · [L195–201](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L195-L201)

```lean
theorem stale_guarded_events (auth : Authorization Bool Unit) (s : Ledger) (id : Nat)
    (old : id ≤ s.closedThrough) :
    guardedStep auth s (.propose id) = s ∧
    (∀ side, guardedStep auth s (.approve id side) = s) ∧
    guardedStep auth s (.form id) = s ∧ guardedStep auth s (.close id) = s := by
  obtain ⟨p, a, f, c⟩ := stale_events_inert s id old
  simp [guardedStep, p, a, f, c, cancelPending]
```

## Research/ResourceAllocation.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean) · blob `91b6b55f9744e3b2aa48c7683cb2a6edc68c4047`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L2) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L3) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L4) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L6) · [L10](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L10) · [L31](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L31) · [L37](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L37) · [L40](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L40) · [L48](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L48) · [L64](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L64) · [L117](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L117) · [L121](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L121) · [L149](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L149) · [L155](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L155) · [L195](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L195) · [L197](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L197) · [L206](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L206) · [L216](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L216) · [L218](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L218) · [L220](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L220) · [L223](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L223) · [L231](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L231) · [L236](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L236) · [L296](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L296) · [L324](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L324) · [L345](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L345) · [L349](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L349) · [L374](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L374) · [L378](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L378) · [L417](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L417) · [L433](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L433) · [L441](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L441) · [L442](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L442) · [L444](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L444) · [L447](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L447) · [L475](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L475) · [L508](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L508) · [L520](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L520)

### `FRT.Continuation.ResourceAllocation.joint_fits_each`

Questions S02 · Lean log verified · [L83–96](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L83-L96)

```lean
theorem joint_fits_each [DecidableEq Key] (b : Book Key) (xs ys : List Key)
    (ready : fits b (xs ++ ys) = true) :
    fits b xs = true ∧ fits b ys = true := by
  constructor
  · apply (fits_iff b xs).mpr
    intro k
    have h := (fits_iff b (xs ++ ys)).mp ready k
    rw [need_append] at h
    omega
  · apply (fits_iff b ys).mpr
    intro k
    have h := (fits_iff b (xs ++ ys)).mp ready k
    rw [need_append] at h
    omega
```

### `FRT.Continuation.ResourceAllocation.Rules.allowed_kernel`

Questions S04 · Lean log verified · [L253–256](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L253-L256)

```lean
theorem allowed_kernel (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (h : r.allowed s q = true) : r.contract.kernel.allowed s.session q = true :=
  (Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp h).2).2).2
```

### `FRT.Continuation.ResourceAllocation.Rules.blocked_stutters`

Questions S04 · Lean log verified · [L302–304](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L302-L304)

```lean
theorem blocked_stutters (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (h : r.allowed s q = false) : r.attempt s q = s := by simp [attempt, h]
```

### `FRT.Continuation.ResourceAllocation.Rules.attempt_balanced`

Questions S04 · Lean log verified · [L306–313](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L306-L313)

```lean
theorem attempt_balanced (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (supply : Key → Nat) (balance : s.book.Balanced supply) :
    (r.attempt s q).book.Balanced supply := by
  by_cases h : r.allowed s q = true
  · simpa [attempt, h] using debit_balanced s.book (r.demand q.action) supply balance
      (r.allowed_fits s q h)
  · simp [attempt, h, balance]
```

### `FRT.Continuation.ResourceAllocation.Rules.attempt_auth_unchanged`

Questions S04 · Lean log verified · [L315–320](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L315-L320)

```lean
theorem attempt_auth_unchanged (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act) :
    (r.attempt s q).session.auth = s.session.auth := by
  by_cases h : r.allowed s q = true
  · simp [attempt, h, RelationalKernel.attempt_auth_unchanged]
  · simp [attempt, h]
```

### `FRT.Continuation.ResourceAllocation.one_credit_not_two`

Questions S02 · Lean log verified · [L403–405](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L403-L405)

```lean
theorem one_credit_not_two :
    fits (initial (fun _ : Unit => 1)) [()] = true ∧
      fits (initial (fun _ : Unit => 1)) [(), ()] = false := by decide
```

### `FRT.Continuation.ResourceAllocation.same_edges_different_order`

Questions S03 · Lean log verified · [L411–413](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L411-L413)

```lean
theorem same_edges_different_order :
    choose (fun _ : Bool => true) [true, false] = some true ∧
      choose (fun _ : Bool => true) [false, true] = some false := by decide
```

### `FRT.Continuation.ResourceAllocation.credit_individual_not_joint`

Questions S02 · Lean log verified · [L419–428](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L419-L428)

```lean
theorem credit_individual_not_joint :
    (∀ i : Bool, Capabilities.CanAchieve creditProfile i (fun x => x = true)) ∧
    ¬ (∃ p, creditProfile p ∧ ∀ i, p i = true) := by
  constructor
  · intro i
    cases i with
    | false => exact ⟨fun j => !j, by simp [creditProfile], rfl⟩
    | true => exact ⟨fun j => j, by simp [creditProfile], rfl⟩
  · rintro ⟨p, feasible, goals⟩
    exact feasible ⟨goals false, goals true⟩
```

### `FRT.Continuation.ResourceAllocation.Rules.runEvents_balanced`

Questions S03, S04 · Lean log verified · [L483–492](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L483-L492)

```lean
theorem runEvents_balanced (r : Rules Agent Role Group Scope Act Key)
    (adminPermit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (supplyPermit : Network Agent Role Group → Agent → Key → Bool → Nat → Bool)
    (s : State Agent Role Group Scope Act Key) (es : List (Event Agent Role Group Scope Act Key))
    (supply : Key → Nat) (balance : s.book.Balanced supply) :
    (r.runEvents adminPermit supplyPermit s es).book.Balanced supply := by
  induction es generalizing s with
  | nil => exact balance
  | cons e es ih =>
    exact ih _ (r.advance_balanced adminPermit supplyPermit s e supply balance)
```

### `FRT.Continuation.ResourceAllocation.used_bound`

Questions S04 · Lean log verified · [L510–513](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L510-L513)

```lean
theorem used_bound (b : Book Key) (supply : Key → Nat) (h : b.Balanced supply) (k : Key) :
    b.used k ≤ supply k + b.inflow k := by
  have eq := h k
  omega
```

## Research/SocialNorms.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean) · blob `405f95be49e0a768cdf862fa0572307d5eda485d`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L2) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L3) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L5) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L7) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L12) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L16) · [L22](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L22) · [L29](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L29) · [L31](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L31) · [L38](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L38) · [L45](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L45) · [L48](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L48) · [L51](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L51) · [L72](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L72) · [L78](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L78) · [L83](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L83) · [L86](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L86) · [L129](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L129) · [L130](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L130) · [L151](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L151) · [L158](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L158) · [L164](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L164) · [L165](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L165) · [L171](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L171) · [L173](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L173) · [L179](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L179) · [L183](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L183) · [L188](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L188) · [L208](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L208) · [L221](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L221) · [L222](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L222) · [L224](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L224) · [L257](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L257) · [L267](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L267) · [L269](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L269) · [L295](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L295) · [L299](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L299) · [L349](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L349) · [L352](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L352) · [L358](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L358) · [L359](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L359) · [L360](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L360) · [L362](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L362) · [L368](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L368) · [L373](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L373) · [L397](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L397) · [L412](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L412)

### `FRT.Continuation.SocialNorms.reconciled_duplicate`

Questions S08 · Lean log verified · [L108–111](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L108-L111)

```lean
theorem reconciled_duplicate (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p ∈ ps) :
    reconciled topic origin (p :: ps) = reconciled topic origin ps := by
  simp [reconciled, flags_duplicate topic origin p ps h]
```

### `FRT.Continuation.SocialNorms.unrelated_topic_ignored`

Questions S08 · Lean log verified · [L113–117](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L113-L117)

```lean
theorem unrelated_topic_ignored (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p.topic ≠ topic) :
    flags topic origin (p :: ps) = flags topic origin ps := by
  have m : matchesLineage topic origin p = false := by simp [matchesLineage, h]
  simp [flags, latest, level, m, copies, atRevision]
```

### `FRT.Continuation.SocialNorms.distinct_not_independent`

Questions S08 · Lean log verified · [L133–134](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L133-L134)

```lean
theorem distinct_not_independent :
    (false,true) ∉ correlatedBits ∧ (false,true) ∈ productBits := by decide
```

### `FRT.Continuation.SocialNorms.equal_marginals_different_joint`

Questions S08 · Lean log verified · [L140–146](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L140-L146)

```lean
theorem equal_marginals_different_joint :
    (correlatedBits.filter (fun p => p.1)).length * productBits.length =
      (productBits.filter (fun p => p.1)).length * correlatedBits.length ∧
    (correlatedBits.filter (fun p => p.2)).length * productBits.length =
      (productBits.filter (fun p => p.2)).length * correlatedBits.length ∧
    (correlatedBits.filter (fun p => !p.1 && p.2)).length * productBits.length ≠
      (productBits.filter (fun p => !p.1 && p.2)).length * correlatedBits.length := by decide
```

### `FRT.Continuation.SocialNorms.same_compliance_opposite_endorsement`

Questions S06, O05 · Lean log verified · [L167–169](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L167-L169)

```lean
theorem same_compliance_opposite_endorsement :
    complies sincere = complies pressured ∧ sincere.endorsement ≠ pressured.endorsement := by
  decide
```

### `FRT.Continuation.SocialNorms.endorse_hidden`

Questions S06 · Lean log verified · [L194–196](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L194-L196)

```lean
theorem endorse_hidden (s : NormState Role Group Scope Act Key) (actor : Option Nat)
    (owner : Nat) (topic : Topic) (value : Option Bool) (i : Nat) :
    observe (endorse s actor owner topic value) i = observe s i := rfl
```

### `FRT.Continuation.SocialNorms.Config.approval_cannot_grant`

Questions S07 · Lean log verified · [L278–282](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L278-L282)

```lean
theorem approval_cannot_grant (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (actor : Option Nat) (d : Delivery) (denied : c.rules.allowed s.core q = false) :
    c.allowed (c.deliver s actor d) q = false := by
  simp [allowed, deliver_core, denied]
```

### `FRT.Continuation.SocialNorms.Config.report_allowed_unchanged`

Questions S07 · Lean log verified · [L284–288](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L284-L288)

```lean
theorem report_allowed_unchanged (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (actor : Option Nat) (d : Delivery) :
    c.allowed (c.deliver s actor d) q = c.allowed s q := by
  simp [allowed, deliver_core]
```

### `FRT.Continuation.SocialNorms.Config.private_allowed_unchanged`

Questions S07 · Lean log verified · [L290–293](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L290-L293)

```lean
theorem private_allowed_unchanged (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (actor : Option Nat) (owner : Nat) (topic : Topic) (value : Option Bool) :
    c.allowed (endorse s actor owner topic value) q = c.allowed s q := rfl
```

### `FRT.Continuation.SocialNorms.Config.revoke_independent`

Questions S07 · Lean log verified · [L316–319](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L316-L319)

```lean
theorem revoke_independent (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (i : Nat) (k : Scope) :
    (c.material s (.consent (some i) (.revoke i k))).core.session.auth.granted i k = false :=
  SocialRoles.authenticated_revoke s.core.session i k
```

### `FRT.Continuation.SocialNorms.opposite_private_same_view`

Questions S06 · Lean log verified · [L401–410](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L401-L410)

```lean
theorem opposite_private_same_view (s : NormState Role Group Scope Act Key)
    (owner : Nat) (topic : Topic) :
    (endorse s (some owner) owner topic (some true)).endorsement owner topic ≠
      (endorse s (some owner) owner topic (some false)).endorsement owner topic ∧
    ∀ i, observe (endorse s (some owner) owner topic (some true)) i =
      observe (endorse s (some owner) owner topic (some false)) i := by
  constructor
  · simp [endorse]
  · intro i
    rfl
```

## Research/SocialRoles.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean) · blob `7fd40571e7ff1617bc854a36fe14a9bdd0cf7ae3`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L4) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L9) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L13) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L16) · [L19](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L19) · [L23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L23) · [L59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L59) · [L63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L63) · [L91](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L91) · [L99](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L99) · [L107](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L107) · [L114](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L114) · [L118](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L118) · [L125](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L125) · [L132](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L132) · [L140](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L140) · [L142](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L142) · [L143](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L143) · [L145](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L145) · [L150](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L150) · [L162](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L162) · [L245](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L245) · [L255](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L255) · [L269](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L269) · [L317](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L317) · [L322](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L322) · [L365](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L365) · [L414](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L414)

### `FRT.Continuation.SocialRoles.layer_partition_history`

Questions S01 · Lean log verified · [L47–56](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L47-L56)

```lean
theorem layer_partition_history {Agent : Type u} {Role : Type v} {Group : Type w}
    {Partition : Type x} (partition : Agent → Partition) (r : Role)
    (nets : Nat → Network Agent Role Group) (context approvals : Nat → NetworkOpportunity.Rel Agent)
    (initial : NetworkOpportunity.WithinPartition partition ((nets 0).layer r))
    (contexts : ∀ t, NetworkOpportunity.WithinPartition partition (context t))
    (steps : ∀ t, NetworkOpportunity.Admissible (context t) ((nets t).layer r)
      (approvals t) ((nets (t+1)).layer r)) :
    ∀ t, NetworkOpportunity.WithinPartition partition ((nets t).layer r) :=
  NetworkOpportunity.no_cross_partition_history partition context
    (fun t => (nets t).layer r) approvals initial contexts steps
```

### `FRT.Continuation.SocialRoles.tie_edit_preserves_members`

Questions S01 · Lean log verified · [L70–72](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L70-L72)

```lean
theorem tie_edit_preserves_members [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (n : Network Agent Role Group) (r : Role) (a b : Agent) (value : Bool) :
    (applyEdit n (.tie r a b value)).members = n.members := rfl
```

### `FRT.Continuation.SocialRoles.membership_edit_preserves_ties`

Questions S01 · Lean log verified · [L74–76](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L74-L76)

```lean
theorem membership_edit_preserves_ties [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (n : Network Agent Role Group) (g : Group) (xs : List Agent) :
    (applyEdit n (.membership g xs)).ties = n.ties := rfl
```

### `FRT.Continuation.SocialRoles.Contract.allowed_exact`

Questions A07, O05 · Lean log verified · [L172–181](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L172-L181)

```lean
theorem allowed_exact (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (h : c.kernel.allowed s r = true) :
    ((∀ i ∈ r.claimed, i ∈ (c.derive s.world.network r.action).required) ∧
      (∀ i ∈ (c.derive s.world.network r.action).required, i ∈ r.claimed)) ∧
      r.scope = c.scopeFor s.world.network r.action := by
  have g : c.gate s.world r = true := ((c.kernel.allowed_iff s r).mp h).2.1
  have v : c.validate s.world r = true := (Bool.and_eq_true_iff.mp g).1
  exact ⟨(sameMembers_iff _ _).mp (Bool.and_eq_true_iff.mp v).1,
    of_decide_eq_true (Bool.and_eq_true_iff.mp v).2⟩
```

### `FRT.Continuation.SocialRoles.Contract.omitted_blocks`

Questions A07 · Lean log verified · [L183–189](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L183-L189)

```lean
theorem omitted_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (needed : i ∈ (c.derive s.world.network r.action).required)
    (missing : i ∉ r.claimed) : c.kernel.allowed s r = false := by
  cases h : c.kernel.allowed s r with
  | false => rfl
  | true => exact False.elim (missing ((c.allowed_exact s r h).1.2 i needed))
```

### `FRT.Continuation.SocialRoles.Contract.excess_blocks`

Questions A07 · Lean log verified · [L191–198](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L191-L198)

```lean
theorem excess_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (extra : i ∈ r.claimed)
    (unneeded : i ∉ (c.derive s.world.network r.action).required) :
    c.kernel.allowed s r = false := by
  cases h : c.kernel.allowed s r with
  | false => rfl
  | true => exact False.elim (unneeded ((c.allowed_exact s r h).1.1 i extra))
```

### `FRT.Continuation.SocialRoles.Contract.unauthenticated_blocks`

Questions O15 · Lean log verified · [L213–216](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L213-L216)

```lean
theorem unauthenticated_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (unknown : r.actor = none) : c.kernel.allowed s r = false := by
  simp [RelationalKernel.allowed, kernel, gate, unknown]
```

### `FRT.Continuation.SocialRoles.Contract.grant_irrelevant_outside_list`

Questions A07 · Lean log verified · [L220–239](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L220-L239)

```lean
theorem grant_irrelevant_outside_list (c : Contract Agent Role Group Scope Act)
    (w : World Agent Role Group Act) (a b : Authorization Agent Scope)
    (r : Request Agent Scope Act)
    (same : ∀ i ∈ r.claimed,
      a.active i = b.active i ∧ a.granted i r.scope = b.granted i r.scope) :
    c.kernel.allowed ⟨w, a⟩ r = true ↔ c.kernel.allowed ⟨w, b⟩ r = true := by
  rw [c.kernel.allowed_iff, c.kernel.allowed_iff]
  constructor
  · intro h
    refine ⟨⟨h.1.1, ?_⟩, h.2⟩
    intro i hi
    have before := h.1.2 i hi
    have eqs := same i hi
    exact ⟨eqs.1.symm ▸ before.1, eqs.2.symm ▸ before.2⟩
  · intro h
    refine ⟨⟨h.1.1, ?_⟩, h.2⟩
    intro i hi
    have after := h.1.2 i hi
    have eqs := same i hi
    exact ⟨eqs.1 ▸ after.1, eqs.2 ▸ after.2⟩
```

### `FRT.Continuation.SocialRoles.Contract.controller_denial_blocks`

Questions A07 · Lean log verified · [L285–299](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L285-L299)

```lean
theorem controller_denial_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (member : i ∈ (c.derive s.world.network r.action).controllers)
    (denied : c.controllerPermit s.world.network r.action i = false) :
    c.kernel.allowed s r = false := by
  cases h : c.kernel.allowed s r with
  | false => rfl
  | true =>
    have g : c.gate s.world r = true := ((c.kernel.allowed_iff s r).mp h).2.1
    have rest := (Bool.and_eq_true_iff.mp g).2
    have checks := (Bool.and_eq_true_iff.mp rest).2
    have permits := (Bool.and_eq_true_iff.mp checks).2
    have all := (Bool.and_eq_true_iff.mp permits).1
    have yes := List.all_eq_true.mp all i member
    exact False.elim (Bool.noConfusion (denied.symm.trans yes))
```

### `FRT.Continuation.SocialRoles.Contract.institution_denial_blocks`

Questions A07 · Lean log verified · [L301–315](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L301-L315)

```lean
theorem institution_denial_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (member : i ∈ (c.derive s.world.network r.action).institutions)
    (denied : c.institutionPermit s.world.network r.action i = false) :
    c.kernel.allowed s r = false := by
  cases h : c.kernel.allowed s r with
  | false => rfl
  | true =>
    have g : c.gate s.world r = true := ((c.kernel.allowed_iff s r).mp h).2.1
    have rest := (Bool.and_eq_true_iff.mp g).2
    have checks := (Bool.and_eq_true_iff.mp rest).2
    have permits := (Bool.and_eq_true_iff.mp checks).2
    have all := (Bool.and_eq_true_iff.mp permits).2
    have yes := List.all_eq_true.mp all i member
    exact False.elim (Bool.noConfusion (denied.symm.trans yes))
```

### `FRT.Continuation.SocialRoles.authenticated_revoke`

Questions A08 · Lean log verified · [L372–375](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L372-L375)

```lean
theorem authenticated_revoke [DecidableEq Agent] [DecidableEq Scope]
    (s : Session WorldType Agent Scope) (i : Agent) (k : Scope) :
    (control s (some i) (.revoke i k)).auth.granted i k = false := by
  simp [control, submit, eventOwner, Authorization.applyEvent, Authorization.revoke]
```

### `FRT.Continuation.SocialRoles.wrong_owner_control`

Questions A08 · Lean log verified · [L377–380](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L377-L380)

```lean
theorem wrong_owner_control [DecidableEq Agent] [DecidableEq Scope]
    (s : Session WorldType Agent Scope) (i : Agent) (e : ConsentEvent Agent Scope)
    (wrong : i ≠ eventOwner e) : control s (some i) e = s :=
  submit_wrong_owner s i e wrong
```

### `FRT.Continuation.SocialRoles.revoke_then_roleUpdate`

Questions A08 · Lean log verified · [L390–397](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L390-L397)

```lean
theorem revoke_then_roleUpdate [DecidableEq Agent] [DecidableEq Role]
    [DecidableEq Group] [DecidableEq Scope]
    (permit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (s : Session (World Agent Role Group Act) Agent Scope) (i : Agent) (k : Scope)
    (actor : Option Agent) (e : Edit Agent Role Group) :
    (roleUpdate permit (control s (some i) (.revoke i k)) actor e).auth.granted i k = false := by
  rw [roleUpdate_auth_unchanged]
  exact authenticated_revoke s i k
```

### `FRT.Continuation.SocialRoles.revoke_blocks_current`

Questions A08 · Lean log verified · [L402–412](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L402-L412)

```lean
theorem revoke_blocks_current [DecidableEq Agent] [DecidableEq Scope]
    (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (needed : i ∈ (c.derive s.world.network r.action).required) :
    c.kernel.allowed (control s (some i) (.revoke i (c.scopeFor s.world.network r.action))) r = false := by
  have unchanged := control_world_unchanged s (some i) (.revoke i (c.scopeFor s.world.network r.action))
  apply c.actual_denial_blocks
  · rw [unchanged]
    exact needed
  · rw [unchanged]
    exact authenticated_revoke s i (c.scopeFor s.world.network r.action)
```
