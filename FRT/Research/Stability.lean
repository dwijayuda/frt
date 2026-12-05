import Std

namespace FRT.Continuation

/-- Iteration of a deterministic transition, with explicit state at round zero. -/
def evolve {X : Type u} (step : X → X) (x : X) : Nat → X
  | 0 => x
  | n + 1 => evolve step (step x) n

theorem fixed_stays_fixed {X : Type u} (step : X → X) (x : X)
    (fixed : step x = x) (n : Nat) : evolve step x n = x := by
  induction n with
  | zero => rfl
  | succ n ih =>
    change evolve step (step x) n = x
    rw [fixed, ih]

/-- If every nonfixed step strictly decreases a natural-valued rank, a fixed point is
    reached within the starting rank. This is a sufficient, not necessary, condition. -/
theorem eventually_fixed_within {X : Type u} (step : X → X) (rank : X → Nat)
    (decreases : ∀ x, step x ≠ x → rank (step x) < rank x)
    (n : Nat) (x : X) (bound : rank x ≤ n) :
    ∃ k, k ≤ n ∧ step (evolve step x k) = evolve step x k := by
  induction n generalizing x with
  | zero =>
    refine ⟨0, Nat.le_refl _, ?_⟩
    change step x = x
    apply Classical.byContradiction
    intro hn
    have smaller := decreases x hn
    omega
  | succ n ih =>
    by_cases fixed : step x = x
    · exact ⟨0, Nat.zero_le _, fixed⟩
    · have smaller := decreases x fixed
      have nextBound : rank (step x) ≤ n := by omega
      obtain ⟨k, hk, fixedNext⟩ := ih (step x) nextBound
      exact ⟨k + 1, Nat.succ_le_succ hk, fixedNext⟩

/-- A deterministic process need not converge to a fixed point. -/
theorem toggle_has_no_fixed_point (x : Bool) : (!x) ≠ x := by
  cases x <;> decide

theorem toggle_returns_after_two (x : Bool) : evolve not x 2 = x := by
  cases x <;> rfl

/-- Directed copying: each agent reads one designated predecessor from the previous round.
    This synchronous rule is a toy information dynamic, not a social preference law. -/
def follow {Agent : Type u} (source : Agent → Agent) (i : Agent) : Nat → Agent
  | 0 => i
  | n + 1 => follow source (source i) n

def networkAt {Agent : Type u} {Signal : Type v}
    (source : Agent → Agent) (initial : Agent → Signal) : Nat → Agent → Signal
  | 0 => initial
  | n + 1 => fun i => networkAt source initial n (source i)

theorem networkAt_eq_follow {Agent : Type u} {Signal : Type v}
    (source : Agent → Agent) (initial : Agent → Signal) (n : Nat) (i : Agent) :
    networkAt source initial n i = initial (follow source i n) := by
  induction n generalizing i with
  | zero => rfl
  | succ n ih =>
    change networkAt source initial n (source i) = initial (follow source (source i) n)
    exact ih (source i)

/-- A common predecessor after n steps suffices for consensus at round n. -/
theorem common_source_consensus {Agent : Type u} {Signal : Type v}
    (source : Agent → Agent) (initial : Agent → Signal) (n : Nat) (root : Agent)
    (reaches : ∀ i, follow source i n = root) :
    ∀ i, networkAt source initial n i = initial root := by
  intro i
  rw [networkAt_eq_follow, reaches i]

/-- Unanimous signals do not imply the signal is true. -/
theorem consensus_can_be_wrong :
    (∀ i : Bool, networkAt id (fun _ => false) 3 i = false) ∧
    (true : Bool) ≠ false := by
  constructor
  · intro i
    rfl
  · decide

theorem isolated_network_disagrees (n : Nat) :
    networkAt (id : Bool → Bool) id n false ≠ networkAt id id n true := by
  have unchanged : ∀ i : Bool, networkAt id id n i = i := by
    induction n with
    | zero => intro i; rfl
    | succ n ih => intro i; exact ih i
  rw [unchanged false, unchanged true]
  decide

end FRT.Continuation
