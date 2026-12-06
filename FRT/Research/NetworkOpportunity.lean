import FRT.Research.PopularityDynamics

namespace FRT.Continuation.NetworkOpportunity

abbrev Rel (A : Type u) := A → A → Prop

/-- An external focus or a two-step tie path supplies structural
opportunity, not permission, willingness or a guaranteed encounter. -/
def Opportunity {A : Type u} (context ties : Rel A) (a b : A) : Prop :=
  context a b ∨ ∃ c, ties a c ∧ ties c b

def WithinPartition {A : Type u} {G : Type v} (group : A → G)
    (rel : Rel A) : Prop :=
  ∀ a b, rel a b → group a = group b

theorem opportunity_within {A : Type u} {G : Type v} (group : A → G)
    (context ties : Rel A) (hc : WithinPartition group context)
    (ht : WithinPartition group ties) :
    WithinPartition group (Opportunity context ties) := by
  intro a b h
  rcases h with direct | ⟨c, ac, cb⟩
  · exact hc a b direct
  · exact (ht a c ac).trans (ht c b cb)

/-- A new tie requires opportunity and both directed approvals. Old ties
may disappear arbitrarily. This condition is a restriction on permitted
transitions, not a claim of human behavior. -/
def Admissible {A : Type u} (context ties approvals next : Rel A) : Prop :=
  ∀ a b, next a b → ties a b ∨
    (Opportunity context ties a b ∧ approvals a b ∧ approvals b a)

theorem no_cross_partition_step {A : Type u} {G : Type v} (group : A → G)
    (context ties approvals next : Rel A)
    (hc : WithinPartition group context) (ht : WithinPartition group ties)
    (hs : Admissible context ties approvals next) :
    WithinPartition group next := by
  intro a b h
  rcases hs a b h with old | ⟨opp, _, _⟩
  · exact ht a b old
  · exact opportunity_within group context ties hc ht a b opp

/-- All histories, with arbitrary changing contexts and approvals and
arbitrary deletion. No synchrony, stationarity or preference model beyond
the per-step opportunity restriction is needed. -/
theorem no_cross_partition_history {A : Type u} {G : Type v} (group : A → G)
    (context ties approvals : Nat → Rel A)
    (initial : WithinPartition group (ties 0))
    (contexts : ∀ t, WithinPartition group (context t))
    (steps : ∀ t, Admissible (context t) (ties t) (approvals t) (ties (t+1))) :
    ∀ t, WithinPartition group (ties t) := by
  intro t
  induction t with
  | zero => exact initial
  | succ t ih =>
    exact no_cross_partition_step group (context t) (ties t) (approvals t)
      (ties (t+1)) (contexts t) ih (steps t)

theorem no_cross_opportunity_history {A : Type u} {G : Type v} (group : A → G)
    (context ties approvals : Nat → Rel A)
    (initial : WithinPartition group (ties 0))
    (contexts : ∀ t, WithinPartition group (context t))
    (steps : ∀ t, Admissible (context t) (ties t) (approvals t) (ties (t+1))) :
    ∀ t, WithinPartition group (Opportunity (context t) (ties t)) := by
  intro t
  exact opportunity_within group _ _ (contexts t)
    (no_cross_partition_history group context ties approvals initial contexts steps t)

end FRT.Continuation.NetworkOpportunity
