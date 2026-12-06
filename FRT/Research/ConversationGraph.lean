import FRT.Research.Communication

namespace FRT.Continuation.Communication

set_option genCtorIdx false in
/-- An explicit annotation, interpreted independently of the message text. -/
inductive LinkKind where
  | reply | clarification | repair
  deriving Repr

structure Link where
  parent : Nat
  child : Nat
  kind : LinkKind

/-- Indices use a common chronology. The endpoints must both be visible in
    the supplied audience projection. A missing annotation is a legal root. -/
def usable (visible : Nat → Bool) (e : Link) : Bool :=
  decide (e.parent < e.child) && visible e.parent && visible e.child

def observedLinks (visible : Nat → Bool) (annotated : List Link) : List Link :=
  annotated.filter (usable visible)

theorem mem_observedLinks_iff (visible : Nat → Bool) (annotated : List Link) (e : Link) :
    e ∈ observedLinks visible annotated ↔
      e ∈ annotated ∧ e.parent < e.child ∧ visible e.parent = true ∧ visible e.child = true := by
  simp [observedLinks, usable, Bool.and_eq_true, and_assoc]

/-- Narrowing the audience cannot add an edge. -/
theorem observedLinks_narrow {narrow broad : Nat → Bool}
    (contained : ∀ i, narrow i = true → broad i = true)
    {annotated : List Link} {e : Link}
    (seen : e ∈ observedLinks narrow annotated) : e ∈ observedLinks broad annotated := by
  have ⟨member, prior, parent, child⟩ := (mem_observedLinks_iff _ _ _).mp seen
  exact (mem_observedLinks_iff _ _ _).mpr ⟨member, prior, contained _ parent, contained _ child⟩

theorem hidden_parent_excludes {visible : Nat → Bool} {annotated : List Link} {e : Link}
    (hidden : visible e.parent = false) : e ∉ observedLinks visible annotated := by
  intro seen
  have h := ((mem_observedLinks_iff _ _ _).mp seen).2.2.1
  rw [hidden] at h
  contradiction

/-- Nonempty directed path, represented by its endpoints. -/
inductive Path (edges : List Link) : Nat → Nat → Prop where
  | one (e : Link) : e ∈ edges → Path edges e.parent e.child
  | extend {x y : Nat} (e : Link) : Path edges x y → e.parent = y → e ∈ edges → Path edges x e.child

theorem observedPath_moves_forward {visible : Nat → Bool} {annotated : List Link} {x y : Nat}
    (path : Path (observedLinks visible annotated) x y) : x < y := by
  induction path with
  | one e he => exact ((mem_observedLinks_iff _ _ _).mp he).2.1
  | extend e _ same he ih =>
    exact Nat.lt_trans (same.symm ▸ ih) ((mem_observedLinks_iff _ _ _).mp he).2.1

theorem no_observed_cycle (visible : Nat → Bool) (annotated : List Link) (x : Nat) :
    ¬ Path (observedLinks visible annotated) x x := by
  intro closed
  exact (Nat.lt_irrefl x) (observedPath_moves_forward closed)

/-- Prefix projection is the verified part of replay. It never invents
    a link to a future turn or exposes an already-hidden parent. -/
def beforeCursor (visible : Nat → Bool) (cursor : Nat) (id : Nat) : Bool :=
  visible id && decide (id < cursor)

theorem replay_edge_before_cursor {visible : Nat → Bool} {cursor : Nat}
    {annotated : List Link} {e : Link}
    (seen : e ∈ observedLinks (beforeCursor visible cursor) annotated) :
    e.parent < cursor ∧ e.child < cursor := by
  have facts := (mem_observedLinks_iff _ _ _).mp seen
  simp [beforeCursor, Bool.and_eq_true] at facts
  exact ⟨facts.2.2.1.2, facts.2.2.2.2⟩

end FRT.Continuation.Communication
