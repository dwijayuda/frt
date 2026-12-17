import FRT.Theorems.Identifiability

/-!
A bounded vocal performance model. No assumptions about how a recording sounds
are inferred from the planned sources. See projects/ftvm for scope and proofs.
-/
namespace FRT.Vocal

/- A strand is a list of consecutive blocks, one block per intended syllable.
The stored natural number counts extra lyric carriers after the obligatory one. -/
def carriers : List Nat → Nat
  | [] => 0
  | x :: xs => 1 + x + carriers xs

theorem carrier_count (xs : List Nat) :
    carriers xs = xs.length + xs.sum := by
  induction xs with
  | nil => rfl
  | cons x xs ih =>
    simp only [carriers, List.length_cons, List.sum_cons, ih]
    omega

theorem coverage_bound (xs : List Nat) : xs.length ≤ carriers xs := by
  rw [carrier_count]
  omega

theorem syllabic_iff (xs : List Nat) :
    carriers xs = xs.length ↔ ∀ x ∈ xs, x = 0 := by
  induction xs with
  | nil => simp [carriers]
  | cons x xs ih =>
    have h := coverage_bound xs
    simp only [carriers, List.length_cons, List.forall_mem_cons, ← ih]
    omega

/- Intersection of integer transposition windows. Endpoints may be signed. -/
def Fits (lo hi lowNote highNote shift : Int) : Prop :=
  lo ≤ lowNote + shift ∧ highNote + shift ≤ hi

theorem transposition_iff (lo hi lowNote highNote : Int) :
    (∃ s, Fits lo hi lowNote highNote s) ↔ highNote - lowNote ≤ hi - lo := by
  unfold Fits
  constructor
  · rintro ⟨s, low, high⟩
    omega
  · intro h
    exact ⟨lo - lowNote, by omega, by omega⟩

/- Two simultaneous early jobs end at h,t with h ≤ t. The later pair starts
at t,u and also overlaps. Normalize singer identities by their early job.
Either the earlier-finishing singer takes the first entry or the second. -/
def Duet (h t u gap : Nat) : Prop :=
  (h + gap ≤ t ∧ t + gap ≤ u) ∨ (t + gap ≤ t ∧ h + gap ≤ u)

theorem duet_iff (h t u gap : Nat) (early : h ≤ t) (late : t ≤ u) :
    Duet h t u gap ↔ h + gap ≤ t ∧ t + gap ≤ u := by
  unfold Duet
  omega

theorem least_trim (h t u gap d : Nat) (early : h ≤ t) (late : t + gap ≤ u) :
    Duet (h - d) t u gap ↔ h + gap - t ≤ d ∧ gap ≤ t := by
  rw [duet_iff _ _ _ _ (by omega) (by omega)]
  omega

/-- Existence of a permissible release with an explicit lower bound on the end. -/
theorem repair_exists (lower h t u gap : Nat) (early : h ≤ t) (late : t ≤ u) :
    (∃ e, lower ≤ e ∧ e ≤ h ∧ Duet e t u gap) ↔
      lower ≤ h ∧ lower + gap ≤ t ∧ t + gap ≤ u := by
  constructor
  · rintro ⟨e, h₁, h₂, ok⟩
    rw [duet_iff _ _ _ _ (by omega) late] at ok
    omega
  · rintro ⟨h₁, h₂, h₃⟩
    exact ⟨lower, Nat.le_refl lower, h₁, Or.inl ⟨h₂, h₃⟩⟩

/- Four values, encoded by existence of compliant and violating histories.
The two false bits indicate inconsistent evidence. -/
variable {H O S : Type}

def Possible (e p : H → Prop) : Prop := ∃ h, e h ∧ p h

def Certain (e p : H → Prop) : Prop := (∃ h, e h) ∧ ∀ h, e h → p h

theorem certain_iff (e p : H → Prop) :
    Certain e p ↔ Possible e p ∧ ¬ Possible e (fun h => ¬ p h) := by
  constructor
  · rintro ⟨⟨h, he⟩, allP⟩
    exact ⟨⟨h, he, allP h he⟩, fun ⟨k, hk, no⟩ => no (allP k hk)⟩
  · rintro ⟨⟨h, he, _⟩, no⟩
    exact ⟨⟨h, he⟩, fun k hk => Classical.byContradiction fun hn => no ⟨k, hk, hn⟩⟩

theorem refine_certain {e f p : H → Prop} (sub : ∀ h, f h → e h)
    (live : ∃ h, f h) (ok : Certain e p) : Certain f p :=
  ⟨live, fun h hf => ok.2 h (sub h hf)⟩

theorem no_source_decoder {audio : H → O} {policy : H → Prop} {a b : H}
    (same : audio a = audio b) (yes : policy a) (no : ¬ policy b) :
    ¬ ∃ d : FRT.Image audio → Prop, ∀ h, d (FRT.toImage audio h) = policy h :=
  FRT.no_image_decoder same (fun eq => no (eq ▸ yes))

/-- A scoped authorization can be withdrawn without changing the work. -/
def Allowed (needed consent : S → Prop) : Prop := ∀ s, needed s → consent s

theorem joint_iff (a b p : S → Prop) :
    Allowed (fun s => a s ∨ b s) p ↔ Allowed a p ∧ Allowed b p := by
  constructor
  · intro h
    exact ⟨fun s ha => h s (.inl ha), fun s hb => h s (.inr hb)⟩
  · exact fun ⟨ha, hb⟩ s e => e.elim (ha s) (hb s)

theorem veto {needed consent : S → Prop} {s : S}
    (req : needed s) (withdrawn : ¬ consent s) : ¬ Allowed needed consent :=
  fun ok => withdrawn (ok s req)

/-- Uniform plans are required on indistinguishable histories. -/
theorem branch_conflict {obs : H → O} {works : H → S → Prop} {a b : H}
    (same : obs a = obs b) (disjoint : ∀ s, works a s → ¬ works b s) :
    ¬ ∃ choose : O → S, ∀ h, works h (choose (obs h)) := by
  rintro ⟨choose, ok⟩
  have ha := ok a
  rw [same] at ha
  exact disjoint _ ha (ok b)

example : carriers [0,0,0,0,0,0,0,0,0] = 9 := by decide
example : Duet 10 12 14 2 := by unfold Duet; decide
example : ¬ Duet 11 12 14 2 := by unfold Duet; decide

end FRT.Vocal
