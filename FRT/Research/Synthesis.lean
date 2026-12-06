import FRT.Research.Policy

namespace FRT.Continuation

/-- Deterministic finite search, preserving the declared candidate order. -/
def selectFirst {A : Type u} (test : A → Bool) : List A → Option A
  | [] => none
  | a :: tail => if test a then some a else selectFirst test tail

theorem selectFirst_sound {A : Type u} (test : A → Bool) (xs : List A) (a : A)
    (selected : selectFirst test xs = some a) : a ∈ xs ∧ test a = true := by
  induction xs with
  | nil => simp [selectFirst] at selected
  | cons x xs ih =>
    by_cases hx : test x = true
    · have eq : x = a := Option.some.inj (by simpa [selectFirst, hx] using selected)
      subst a
      exact ⟨by simp, hx⟩
    · have tail : selectFirst test xs = some a := by
        simpa [selectFirst, hx] using selected
      obtain ⟨mem, good⟩ := ih tail
      exact ⟨List.mem_cons_of_mem _ mem, good⟩

theorem selectFirst_complete {A : Type u} (test : A → Bool) (xs : List A)
    (witness : ∃ a ∈ xs, test a = true) : ∃ a, selectFirst test xs = some a := by
  induction xs with
  | nil =>
    obtain ⟨a, mem, _⟩ := witness
    simp at mem
  | cons x xs ih =>
    by_cases hx : test x = true
    · exact ⟨x, by simp [selectFirst, hx]⟩
    · obtain ⟨a, mem, good⟩ := witness
      have tail : a ∈ xs := by
        rcases List.mem_cons.mp mem with eq | rest
        · subst a
          exact False.elim (hx good)
        · exact rest
      obtain ⟨b, found⟩ := ih ⟨a, tail, good⟩
      exact ⟨b, by simpa [selectFirst, hx] using found⟩

namespace RelationalKernel

variable {World : Type u} {Agent : Type v} {Scope : Type w} {Action : Type a}
    {Observation : Type o} [DecidableEq Observation]

/-- Test every listed possible world in the given observation cell. The goal
    is executable and the authorization guard is checked in each world. -/
def worksForCell (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (goal : World → Bool)
    (o : Observation) (a : Action) : Bool :=
  worlds.all fun s =>
    if K.observe observer s.world = o then
      K.allowed s a && goal (K.attempt s a).world
    else true

theorem worksForCell_iff (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (goal : World → Bool)
    (o : Observation) (a : Action) :
    K.worksForCell observer worlds goal o a = true ↔
      ∀ s ∈ worlds, K.observe observer s.world = o →
        K.OneStep (fun x => goal x = true) s a := by
  unfold worksForCell
  rw [List.all_eq_true]
  constructor
  · intro checked s mem same
    have h := checked s mem
    simpa [same, Bool.and_eq_true_iff, OneStep] using h
  · intro valid s mem
    by_cases same : K.observe observer s.world = o
    · have h := valid s mem same
      simpa [same, Bool.and_eq_true_iff, OneStep] using h
    · simp [same]

def synthesizeCell (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (o : Observation) : Option Action :=
  selectFirst (K.worksForCell observer worlds goal o) actions

theorem synthesizeCell_sound (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (o : Observation) (a : Action)
    (selected : K.synthesizeCell observer worlds actions goal o = some a) :
    a ∈ actions ∧ ∀ s ∈ worlds, K.observe observer s.world = o →
      K.OneStep (fun x => goal x = true) s a := by
  obtain ⟨mem, correct⟩ := selectFirst_sound (K.worksForCell observer worlds goal o)
    actions a selected
  exact ⟨mem, (K.worksForCell_iff observer worlds goal o a).mp correct⟩

theorem synthesizeCell_complete (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (o : Observation)
    (witness : ∃ a ∈ actions, ∀ s ∈ worlds, K.observe observer s.world = o →
      K.OneStep (fun x => goal x = true) s a) :
    ∃ a, K.synthesizeCell observer worlds actions goal o = some a := by
  obtain ⟨a, mem, good⟩ := witness
  exact selectFirst_complete (K.worksForCell observer worlds goal o) actions
    ⟨a, mem, (K.worksForCell_iff observer worlds goal o a).mpr good⟩

/-- Check inhabited observation cells only. Duplicates are harmless; an empty
    model class is not declared feasible. The output policy can be evaluated
    using synthesizeCell for the currently available observation. -/
def canSynthesize (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) : Bool :=
  !worlds.isEmpty && worlds.all fun s =>
    (K.synthesizeCell observer worlds actions goal (K.observe observer s.world)).isSome

/-- Exact soundness and completeness for the stated finite model class and a
    complete action enumeration. No general multi-step synthesis is claimed. -/
theorem canSynthesize_iff_uniform
    (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (worlds : List (Session World Agent Scope)) (actions : List Action)
    (goal : World → Bool) (complete : ∀ a, a ∈ actions) :
    K.canSynthesize observer worlds actions goal = true ↔
      K.UniformOneStep observer (fun s => s ∈ worlds) (fun x => goal x = true) := by
  unfold canSynthesize
  rw [Bool.and_eq_true_iff, List.all_eq_true]
  constructor
  · rintro ⟨nonempty, every⟩
    have inhabited : ∃ s, s ∈ worlds := by
      cases worlds with
      | nil => simp at nonempty
      | cons s tail => exact ⟨s, by simp⟩
    refine ⟨inhabited, K.synthesizeCell observer worlds actions goal, ?_⟩
    intro s hs
    have check := every s hs
    cases h : K.synthesizeCell observer worlds actions goal (K.observe observer s.world) with
    | none => simp [h] at check
    | some a =>
      exact ⟨a, rfl, (K.synthesizeCell_sound observer worlds actions goal _ a h).2 s hs rfl⟩
  · intro uniform
    have cells := (K.uniform_iff_cellwise observer (fun s => s ∈ worlds)
      (fun x => goal x = true)).mp uniform
    constructor
    · obtain ⟨s, hs⟩ := cells.1
      cases worlds with
      | nil => simp at hs
      | cons head tail => rfl
    · intro s hs
      obtain ⟨a, good⟩ := cells.2 _ ⟨s, hs, rfl⟩
      obtain ⟨b, found⟩ := K.synthesizeCell_complete observer worlds actions goal _
        ⟨a, complete a, good⟩
      simp [found]

end RelationalKernel
end FRT.Continuation
