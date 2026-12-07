import FRT.Research.VoluntaryScheduling

namespace FRT.Continuation.Capabilities

variable {Agent : Type u} {Outcome : Agent → Type v}
abbrev Profile (Outcome : Agent → Type v) := (i : Agent) → Outcome i

/-- A projection of admissible histories. Witnesses may include resources, consent,
    knowledge and the processes by which each outcome was reached. -/
def attainable (admissible : H → Prop) (project : H → Profile Outcome)
    (profile : Profile Outcome) : Prop :=
  ∃ h, admissible h ∧ project h = profile

def CanAchieve (reached : Profile Outcome → Prop)
    (agent : Agent) (goal : Outcome agent → Prop) : Prop :=
  ∃ profile, reached profile ∧ goal (profile agent)

def replaceAt [DecidableEq Agent] (base donor : Profile Outcome) (agent : Agent) :
    Profile Outcome :=
  fun i => if i = agent then donor i else base i

def ClosedUnderReplacement [DecidableEq Agent] (reached : Profile Outcome → Prop) : Prop :=
  ∀ base donor, reached base → reached donor → ∀ i, reached (replaceAt base donor i)

/-- Individually attainable targets on a finite list can be attained together
    when one person's outcome can be replaced without conflicting with the others. -/
theorem bundle_on [DecidableEq Agent] {reached : Profile Outcome → Prop}
    (closed : ClosedUnderReplacement reached) (base : Profile Outcome) (initial : reached base)
    (agents : List Agent) (goal : (i : Agent) → Outcome i → Prop)
    (individual : ∀ i ∈ agents, CanAchieve reached i (goal i)) :
    ∃ profile, reached profile ∧ ∀ i ∈ agents, goal i (profile i) := by
  induction agents with
  | nil => exact ⟨base, initial, by simp⟩
  | cons i rest ih =>
    obtain ⟨tailProfile, tailReached, tailGoals⟩ := ih
      (fun j member => individual j (List.mem_cons_of_mem i member))
    obtain ⟨donor, donorReached, ownGoal⟩ := individual i List.mem_cons_self
    refine ⟨replaceAt tailProfile donor i, closed _ _ tailReached donorReached i, ?_⟩
    intro j member
    by_cases same : j = i
    · subst j
      simpa [replaceAt] using ownGoal
    · have inTail : j ∈ rest := (List.mem_cons.mp member).resolve_left same
      simpa [replaceAt, same] using tailGoals j inTail

/-- FC01. For a nonempty system with complete finite agent coverage, every
    combination of individually attainable goals is jointly attainable exactly
    when individual outcomes can be replaced between attainable profiles. -/
theorem all_goals_joint_iff [DecidableEq Agent] (reached : Profile Outcome → Prop)
    (agents : List Agent) (complete : ∀ i, i ∈ agents)
    (nonempty : ∃ p, reached p) :
    (∀ goal : (i : Agent) → Outcome i → Prop,
      (∀ i, CanAchieve reached i (goal i)) →
      ∃ profile, reached profile ∧ ∀ i, goal i (profile i)) ↔
    ClosedUnderReplacement reached := by
  constructor
  · intro all base donor baseReached donorReached i
    let desired := replaceAt base donor i
    obtain ⟨profile, profileReached, agrees⟩ := all (fun j x => x = desired j) (by
      intro j
      by_cases same : j = i
      · exact ⟨donor, donorReached, by simp [desired, replaceAt, same]⟩
      · exact ⟨base, baseReached, by simp [desired, replaceAt, same]⟩)
    have eq : profile = desired := funext agrees
    change reached desired
    rw [← eq]
    exact profileReached
  · intro closed goal individual
    obtain ⟨base, initial⟩ := nonempty
    obtain ⟨profile, profileReached, goals⟩ :=
      bundle_on closed base initial agents goal (fun i _ => individual i)
    exact ⟨profile, profileReached, fun i => goals i (complete i)⟩

end FRT.Continuation.Capabilities

namespace FRT.Continuation.Scheduling

/-- FC02. Two different accepted tasks involving the same participant require
    at least two units from that participant in the declared window. -/
theorem two_tasks_require_two_credits (ledger : Ledger) (offers : List Offer)
    (credits : Credits) {agent : Nat} {x y : Offer} (different : x ≠ y)
    (xParty : parties x agent) (yParty : parties y agent)
    (xDone : x ∈ (run ledger credits offers).1)
    (yDone : y ∈ (run ledger credits offers).1) : 2 ≤ credits agent := by
  have bound := run_uses_at_most ledger offers credits agent
  rw [uses, List.countP_eq_length_filter] at bound
  have hx : x ∈ (run ledger credits offers).1.filter (fun task => includes task agent) :=
    List.mem_filter.mpr ⟨xDone, xParty⟩
  have hy : y ∈ (run ledger credits offers).1.filter (fun task => includes task agent) :=
    List.mem_filter.mpr ⟨yDone, yParty⟩
  generalize (run ledger credits offers).1.filter (fun task => includes task agent) = matched
    at hx hy bound
  cases matched with
  | nil => simp at hx
  | cons first rest =>
    cases rest with
    | nil =>
      simp at hx hy
      exact False.elim (different (hx.trans hy.symm))
    | cons second rest =>
      simp at bound
      omega

end FRT.Continuation.Scheduling
