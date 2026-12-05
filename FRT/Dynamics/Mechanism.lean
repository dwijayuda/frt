import FRT.Epistemic.Knowledge

namespace FRT

/-- A deterministic one-action experiment with a persistent post-action observation. -/
structure Experiment (Seed : Type u) (Action : Type v) (State : Type w) (Record : Type z) where
  initial : Seed → State
  step : Action → State → State
  before : State → Record
  after : Action → State → Record

def Experiment.trace {U : Type u} {A : Type v} {X : Type w} {O : Type z}
    (M : Experiment U A X O) (policy : U → A) (seed : U) : Time → O
  | 0 => M.before (M.initial seed)
  | _ + 1 => M.after (policy seed) (M.step (policy seed) (M.initial seed))

section
variable {U : Type u} {A : Type v} {X : Type w} {Y : Type y} {O : Type z}

def ObservationallyEquivalent (M : Experiment U A X O) (N : Experiment U A Y O)
    (policy : U → A) : Prop :=
  ∀ seed t, M.trace policy seed t = N.trace policy seed t

def InterventionallyEquivalent (M : Experiment U A X O) (N : Experiment U A Y O)
    (policies : (U → A) → Prop) : Prop :=
  ∀ policy, policies policy → ObservationallyEquivalent M N policy

def PreservesCompatibility (M : Experiment U A X O) {C : Type c} (compatibility : X → C) : Prop :=
  ∀ seed action, compatibility (M.step action (M.initial seed)) = compatibility (M.initial seed)

end
end FRT
