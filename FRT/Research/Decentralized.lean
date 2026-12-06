import FRT.Research.EvaluatorDynamics

namespace FRT.Continuation

/-- A pair of separately chosen actions, each based on its own observation.
    This is one simultaneous deterministic round with a specified joint goal,
    not a claim that the participants share that goal or must cooperate. -/
def LocalRealizable {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    (possible : W → Prop) (seeA : W → OA) (seeB : W → OB)
    (valid : W → AA → AB → Prop) : Prop :=
  (∃ w, possible w) ∧ ∃ f : OA → AA, ∃ g : OB → AB,
    ∀ w, possible w → valid w (f (seeA w)) (g (seeB w))

/-- Centralized worldwise feasibility is necessary but not sufficient for
    independent observation-based choice. -/
theorem local_implies_worldwise {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop}
    (localPlan : LocalRealizable possible seeA seeB valid) (w : W) (hw : possible w) :
    ∃ a b, valid w a b := by
  obtain ⟨_, f, g, good⟩ := localPlan
  exact ⟨f (seeA w), g (seeB w), good w hw⟩

theorem local_conflict_A {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop} (x y : W)
    (hx : possible x) (hy : possible y) (same : seeA x = seeA y)
    (conflict : ∀ a b c, ¬ (valid x a b ∧ valid y a c)) :
    ¬ LocalRealizable possible seeA seeB valid := by
  rintro ⟨_, f, g, good⟩
  have gx := good x hx
  have gy := good y hy
  rw [← same] at gy
  exact conflict _ _ _ ⟨gx, gy⟩

theorem local_conflict_B {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop} (x y : W)
    (hx : possible x) (hy : possible y) (same : seeB x = seeB y)
    (conflict : ∀ a b c, ¬ (valid x a c ∧ valid y b c)) :
    ¬ LocalRealizable possible seeA seeB valid := by
  rintro ⟨_, f, g, good⟩
  have gx := good x hx
  have gy := good y hy
  rw [← same] at gy
  exact conflict _ _ _ ⟨gx, gy⟩

namespace LocalExample

/-- Each participant independently responds to the other's private task
    bit. The goal is deliberately narrow and all task bits are possible. -/
def valid (w : Bool × Bool) (a b : Bool) : Prop := a = w.2 ∧ b = w.1

theorem worldwise (w : Bool × Bool) : ∃ a b, valid w a b :=
  ⟨w.2, w.1, rfl, rfl⟩

theorem private_only_impossible :
    ¬ LocalRealizable (fun _ : Bool × Bool => True) Prod.fst Prod.snd valid := by
  apply local_conflict_A (false, false) (false, true) trivial trivial rfl
  intro a b c both
  exact Bool.noConfusion (both.1.1.symm.trans both.2.1)

theorem only_A_informed_impossible :
    ¬ LocalRealizable (fun _ : Bool × Bool => True) id Prod.snd valid := by
  apply local_conflict_B (false, false) (true, false) trivial trivial rfl
  intro a b c both
  exact Bool.noConfusion (both.1.2.symm.trans both.2.2)

theorem only_B_informed_impossible :
    ¬ LocalRealizable (fun _ : Bool × Bool => True) Prod.fst id valid := by
  apply local_conflict_A (false, false) (false, true) trivial trivial rfl
  intro a b c both
  exact Bool.noConfusion (both.1.1.symm.trans both.2.1)

theorem both_informed_possible :
    LocalRealizable (fun _ : Bool × Bool => True) id id valid :=
  ⟨⟨(false,false), trivial⟩, Prod.snd, Prod.fst, fun _ _ => ⟨rfl,rfl⟩⟩

end LocalExample
end FRT.Continuation
