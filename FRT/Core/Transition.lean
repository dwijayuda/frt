import FRT.Epistemic.Knowledge

namespace FRT

abbrev Profile (Agent : Type u) (Action : Type v) := Agent → Action

/-- A finite past through state `t`, immediately before action `t`. -/
structure Prefix (State : Type u) (JointAction : Type v) (Event : Type w) (t : Time) where
  state : Fin (t + 1) → State
  actions : Fin t → JointAction
  events : Fin t → Event

structure Trajectory (State : Type u) (JointAction : Type v) (Event : Type w) where
  state : Time → State
  actions : Time → JointAction
  events : Time → Event

def Trajectory.prefix {X : Type u} {J : Type v} {E : Type w} (h : Trajectory X J E) (t : Time) : Prefix X J E t :=
  ⟨fun i => h.state i.val, fun i => h.actions i.val, fun i => h.events i.val⟩

structure Dynamics (State : Type u) (JointAction : Type v) (Event : Type w) where
  initial : State → Prop
  feasible : ∀ {t}, Prefix State JointAction Event t → JointAction → Prop
  step : ∀ {t}, Prefix State JointAction Event t → JointAction → Event → State → Prop

def Dynamics.Admissible {X : Type u} {J : Type v} {E : Type w} (D : Dynamics X J E) (h : Trajectory X J E) : Prop :=
  D.initial (h.state 0) ∧ ∀ t,
    D.feasible (h.prefix t) (h.actions t) ∧
    D.step (h.prefix t) (h.actions t) (h.events t) (h.state (t + 1))

/-- Components may be jointly updated by a dynamics relation. -/
structure Snapshot (Agent : Type u) (Individual : Type v) (Alternative : Type w)
    (Directed : Type d) (Shared : Type s) (Context : Type c) where
  individual : Agent → Individual
  preference : Agent → Alternative → Alternative → Prop
  directed : Agent → Agent → Directed
  shared : Shared
  context : Context

def Strict {X : Type u} (weak : X → X → Prop) (x y : X) : Prop :=
  weak x y ∧ ¬ weak y x

theorem strict_invariant {X : Type u} {p q : X → X → Prop}
    (stable : ∀ x y, p x y ↔ q x y) (x y : X) :
    Strict p x y ↔ Strict q x y := by
  unfold Strict
  rw [stable x y, stable y x]

end FRT
