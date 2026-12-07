import FRT.Research.Unified

namespace FRT.Continuation.PortableCapability

variable {Skill : Type u}

/-- Skills are counted once when the catalog has no duplicates. Prices are
    declared practice costs. Possessed skills survive the modeled withdrawal. -/
structure PracticeMenu (Skill : Type u) where
  catalog : List Skill
  possessed : Skill → Bool
  offered : Skill → Bool
  price : Skill → Nat

def practiceCost (menu : PracticeMenu Skill) (plan : Skill → Bool) : Nat :=
  ((menu.catalog.filter plan).map menu.price).sum

def Missing (possessed : Skill → Bool) (requirements : List (Skill → Bool)) (skill : Skill) : Prop :=
  possessed skill = false ∧ ∃ needs ∈ requirements, needs skill = true

def trainRequired (possessed : Skill → Bool) (requirements : List (Skill → Bool))
    (skill : Skill) : Bool :=
  !possessed skill && requirements.any (fun needs => needs skill)

theorem trainRequired_iff (possessed : Skill → Bool) (requirements : List (Skill → Bool))
    (skill : Skill) :
    trainRequired possessed requirements skill = true ↔ Missing possessed requirements skill := by
  simp [trainRequired, Missing, List.any_eq_true]

/-- Every listed policy requirement can be met from skills the recipient already
    possesses or practices now. The later project itself need not be preselected. -/
def Covers (possessed plan : Skill → Bool) (requirements : List (Skill → Bool)) : Prop :=
  ∀ needs ∈ requirements, ∀ skill, needs skill = true → possessed skill = true ∨ plan skill = true

theorem covers_iff_includes_required (possessed plan : Skill → Bool)
    (requirements : List (Skill → Bool)) :
    Covers possessed plan requirements ↔
      ∀ skill, Missing possessed requirements skill → plan skill = true := by
  constructor
  · rintro covers skill ⟨missing, needs, member, required⟩
    exact (covers needs member skill required).resolve_left (by simp [missing])
  · intro includes needs member skill required
    cases held : possessed skill with
    | false => exact Or.inr (includes skill ⟨held, needs, member, required⟩)
    | true => exact Or.inl rfl

theorem practiceCost_mono (menu : PracticeMenu Skill) (less more : Skill → Bool)
    (included : ∀ skill, less skill = true → more skill = true) :
    practiceCost menu less ≤ practiceCost menu more := by
  unfold practiceCost
  induction menu.catalog with
  | nil => simp
  | cons head tail ih =>
    cases left : less head with
    | false =>
      cases right : more head <;> simp [left, right] at ⊢ <;> omega
    | true =>
      simp [left, included head left, ih]

def CanPrepare (menu : PracticeMenu Skill) (budget : Nat) (requirements : List (Skill → Bool)) :
    Prop :=
  ∃ plan : Skill → Bool, practiceCost menu plan ≤ budget ∧
    (∀ skill, plan skill = true → skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
    Covers menu.possessed plan requirements

/-- PC01. One preparation for all specified projects exists exactly when each
    missing required skill can be practiced and their combined cost fits. -/
theorem canPrepare_iff (menu : PracticeMenu Skill) (budget : Nat)
    (requirements : List (Skill → Bool)) :
    CanPrepare menu budget requirements ↔
      (∀ skill, Missing menu.possessed requirements skill →
        skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
      practiceCost menu (trainRequired menu.possessed requirements) ≤ budget := by
  constructor
  · rintro ⟨plan, affordable, valid, covers⟩
    have includes := (covers_iff_includes_required _ _ _).mp covers
    refine ⟨fun skill missing => valid skill (includes skill missing), ?_⟩
    exact Nat.le_trans (practiceCost_mono menu _ _ (fun skill selected =>
      includes skill ((trainRequired_iff _ _ _).mp selected))) affordable
  · rintro ⟨valid, affordable⟩
    exact ⟨_, affordable, fun skill selected => valid skill ((trainRequired_iff _ _ _).mp selected),
      (covers_iff_includes_required _ _ _).mpr (fun skill missing =>
        (trainRequired_iff _ _ _).mpr missing)⟩

/-- Each inner list contains alternative methods for one possible later project. -/
def methodSelections : List (List (Skill → Bool)) → List (List (Skill → Bool))
  | [] => [[]]
  | methods :: projects =>
    methods.flatMap fun needs => (methodSelections projects).map (needs :: ·)

theorem covers_some_selection_iff (possessed plan : Skill → Bool)
    (projects : List (List (Skill → Bool))) :
    (∃ selected ∈ methodSelections projects, Covers possessed plan selected) ↔
      ∀ methods ∈ projects, ∃ needs ∈ methods, Covers possessed plan [needs] := by
  have split : ∀ needs rest, Covers possessed plan (needs :: rest) ↔
      Covers possessed plan [needs] ∧ Covers possessed plan rest := by
    simp [Covers]
  induction projects with
  | nil => simp [methodSelections, Covers]
  | cons methods projects ih =>
    constructor
    · rintro ⟨selected, found, covers⟩
      obtain ⟨first, available, mapped⟩ := List.mem_flatMap.mp found
      obtain ⟨rest, remaining, rfl⟩ := List.mem_map.mp mapped
      obtain ⟨firstCovered, restCovered⟩ := (split _ _).mp covers
      intro project member
      rcases List.mem_cons.mp member with rfl | later
      · exact ⟨first, available, firstCovered⟩
      · exact (ih.mp ⟨rest, remaining, restCovered⟩) project later
    · intro each
      obtain ⟨first, available, firstCovered⟩ := each methods List.mem_cons_self
      obtain ⟨rest, remaining, restCovered⟩ := ih.mpr
        (fun project member => each project (List.mem_cons_of_mem _ member))
      exact ⟨first :: rest, List.mem_flatMap.mpr
        ⟨first, available, List.mem_map.mpr ⟨rest, remaining, rfl⟩⟩,
        (split _ _).mpr ⟨firstCovered, restCovered⟩⟩

/-- PC02. The single-method cost bound applies to a selection of one method per
    project. The recipient may decide which feasible project to realize later. -/
theorem canPrepare_alternative_methods (menu : PracticeMenu Skill) (budget : Nat)
    (projects : List (List (Skill → Bool))) :
    (∃ plan : Skill → Bool, practiceCost menu plan ≤ budget ∧
      (∀ skill, plan skill = true → skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
      (∀ methods ∈ projects, ∃ needs ∈ methods, Covers menu.possessed plan [needs])) ↔
      ∃ selected ∈ methodSelections projects,
        (∀ skill, Missing menu.possessed selected skill →
          skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
        practiceCost menu (trainRequired menu.possessed selected) ≤ budget := by
  constructor
  · rintro ⟨plan, affordable, valid, each⟩
    obtain ⟨selected, member, covers⟩ := (covers_some_selection_iff _ _ _).mpr each
    exact ⟨selected, member, (canPrepare_iff _ _ _).mp ⟨plan, affordable, valid, covers⟩⟩
  · rintro ⟨selected, member, conditions⟩
    obtain ⟨plan, affordable, valid, covers⟩ := (canPrepare_iff _ _ _).mpr conditions
    exact ⟨plan, affordable, valid, (covers_some_selection_iff _ _ _).mp ⟨selected, member, covers⟩⟩

def fits (menu : PracticeMenu Skill) (budget : Nat) (requirements : List (Skill → Bool)) : Bool :=
  let plan := trainRequired menu.possessed requirements
  menu.catalog.all (fun skill => !plan skill || menu.offered skill) &&
    decide (practiceCost menu plan ≤ budget)

/-- PC05. Catalog checking is complete when the catalog contains every missing
    required skill. The formal existence theorem also handles incomplete catalogs. -/
theorem fits_iff (menu : PracticeMenu Skill) (budget : Nat) (requirements : List (Skill → Bool))
    (complete : ∀ skill, Missing menu.possessed requirements skill → skill ∈ menu.catalog) :
    fits menu budget requirements = true ↔ CanPrepare menu budget requirements := by
  rw [canPrepare_iff]
  simp only [fits, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, decide_eq_true_eq]
  constructor
  · rintro ⟨offered, affordable⟩
    refine ⟨fun skill missing => ⟨complete skill missing, ?_⟩, affordable⟩
    have selected := (trainRequired_iff _ _ _).mpr missing
    exact (offered skill (complete skill missing)).resolve_left (by simp [selected])
  · rintro ⟨valid, affordable⟩
    refine ⟨fun skill _ => ?_, affordable⟩
    cases h : trainRequired menu.possessed requirements skill with
    | false => exact Or.inl rfl
    | true => exact Or.inr (valid skill ((trainRequired_iff _ _ _).mp h)).2

variable {Agent : Type v} {Scope : Type w}

/-- A route names the participants still needed for execution. An individually
    controlled route can require only the recipient. -/
structure Route (Agent : Type v) (Scope : Type w) (Skill : Type u) where
  participants : List Agent
  scope : Scope
  skills : List Skill

def runnable (auth : Authorization Agent Scope) (possessed : Skill → Bool)
    (route : Route Agent Scope Skill) : Bool :=
  authorized auth route.participants route.scope && route.skills.all possessed

/-- PC03. With other states held fixed, losing access to one participant removes
    exactly the currently runnable routes requiring them. -/
theorem runnable_after_exit_iff [DecidableEq Agent]
    (auth : Authorization Agent Scope) (possessed : Skill → Bool)
    (route : Route Agent Scope Skill) (former : Agent) :
    runnable (auth.exit former) possessed route = true ↔
      runnable auth possessed route = true ∧ former ∉ route.participants := by
  simp only [runnable, Bool.and_eq_true, authorized_iff]
  constructor
  · rintro ⟨permit, skills⟩
    have absent : former ∉ route.participants := fun member =>
      Authorization.exit_blocks auth member route.scope permit
    refine ⟨⟨⟨permit.1, ?_⟩, skills⟩, absent⟩
    intro agent member
    have different : agent ≠ former := fun same => absent (same ▸ member)
    simpa [Authorization.exit, different] using permit.2 agent member
  · rintro ⟨⟨permit, skills⟩, absent⟩
    refine ⟨⟨permit.1, ?_⟩, skills⟩
    intro agent member
    have different : agent ≠ former := fun same => absent (same ▸ member)
    simpa [Authorization.exit, different] using permit.2 agent member

/-- PC03. A scoped withdrawal removes exactly the currently runnable routes
    whose permissions depend on that participant and scope. -/
theorem runnable_after_revoke_iff [DecidableEq Agent] [DecidableEq Scope]
    (auth : Authorization Agent Scope) (possessed : Skill → Bool)
    (route : Route Agent Scope Skill) (former : Agent) (scope : Scope) :
    runnable (auth.revoke former scope) possessed route = true ↔
      runnable auth possessed route = true ∧
        ¬ (former ∈ route.participants ∧ route.scope = scope) := by
  simp only [runnable, Bool.and_eq_true, authorized_iff]
  constructor
  · rintro ⟨permit, skills⟩
    have unaffected : ¬ (former ∈ route.participants ∧ route.scope = scope) := by
      rintro ⟨member, sameScope⟩
      exact Authorization.revoke_blocks auth member route.scope (sameScope ▸ permit)
    refine ⟨⟨⟨permit.1, ?_⟩, skills⟩, unaffected⟩
    intro agent member
    have different : ¬ (agent = former ∧ route.scope = scope) := by
      rintro ⟨rfl, same⟩
      exact unaffected ⟨member, same⟩
    simpa only [Authorization.revoke, ite_eq_right different] using permit.2 agent member
  · rintro ⟨⟨permit, skills⟩, unaffected⟩
    refine ⟨⟨permit.1, ?_⟩, skills⟩
    intro agent member
    have different : ¬ (agent = former ∧ route.scope = scope) := by
      rintro ⟨rfl, same⟩
      exact unaffected ⟨member, same⟩
    simpa only [Authorization.revoke, ite_eq_right different] using permit.2 agent member

/-- PC04. Additional possessed skills preserve previously runnable routes
    whenever current permission is held fixed. -/
theorem runnable_of_more_skills (auth : Authorization Agent Scope)
    (old new : Skill → Bool) (includes : ∀ skill, old skill = true → new skill = true)
    (route : Route Agent Scope Skill) (before : runnable auth old route = true) :
    runnable auth new route = true := by
  simp only [runnable, Bool.and_eq_true, List.all_eq_true] at before ⊢
  exact ⟨before.1, fun skill member => includes skill (before.2 skill member)⟩

/-- A scenario pairs the permission record at execution with one project's routes.
    Different later projects and permission records can be considered together. -/
abbrev Scenario (Agent : Type v) (Scope : Type w) (Skill : Type u) :=
  Authorization Agent Scope × List (Route Agent Scope Skill)

def permittedMethods [DecidableEq Skill] (scenario : Scenario Agent Scope Skill) :
    List (Skill → Bool) :=
  (scenario.2.filter (fun route => authorized scenario.1 route.participants route.scope)).map
    fun route skill => decide (skill ∈ route.skills)

theorem runnable_iff_covers_permitted [DecidableEq Skill] (scenario : Scenario Agent Scope Skill)
    (possessed plan : Skill → Bool) :
    (∃ route ∈ scenario.2, runnable scenario.1 (fun skill => possessed skill || plan skill)
      route = true) ↔
      ∃ needs ∈ permittedMethods scenario, Covers possessed plan [needs] := by
  have covers (route : Route Agent Scope Skill) :
      Covers possessed plan [fun skill => decide (skill ∈ route.skills)] ↔
      ∀ skill ∈ route.skills, (possessed skill || plan skill) = true := by
    simp [Covers, Bool.or_eq_true]
  constructor
  · rintro ⟨route, member, runs⟩
    simp only [runnable, Bool.and_eq_true, List.all_eq_true] at runs
    exact ⟨_, List.mem_map.mpr ⟨route, List.mem_filter.mpr ⟨member, runs.1⟩, rfl⟩,
      (covers route).mpr runs.2⟩
  · rintro ⟨_, member, covered⟩
    obtain ⟨route, filtered, rfl⟩ := List.mem_map.mp member
    obtain ⟨listed, permitted⟩ := List.mem_filter.mp filtered
    exact ⟨route, listed, by
      simp only [runnable, Bool.and_eq_true, List.all_eq_true]
      exact ⟨permitted, (covers route).mp covered⟩⟩

/-- PC06. One affordable, permitted preparation supports every separately
    specified later scenario exactly when a combination of their permitted
    methods has an offered union of missing skills within budget. -/
theorem canPrepare_permitted_routes [DecidableEq Skill] (menu : PracticeMenu Skill)
    (budget : Nat) (scenarios : List (Scenario Agent Scope Skill)) :
    (∃ plan : Skill → Bool, practiceCost menu plan ≤ budget ∧
      (∀ skill, plan skill = true → skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
      (∀ scenario ∈ scenarios, ∃ route ∈ scenario.2,
        runnable scenario.1 (fun skill => menu.possessed skill || plan skill) route = true)) ↔
      ∃ selected ∈ methodSelections (scenarios.map permittedMethods),
        (∀ skill, Missing menu.possessed selected skill →
          skill ∈ menu.catalog ∧ menu.offered skill = true) ∧
        practiceCost menu (trainRequired menu.possessed selected) ≤ budget := by
  rw [← canPrepare_alternative_methods]
  constructor
  · rintro ⟨plan, affordable, valid, routes⟩
    refine ⟨plan, affordable, valid, ?_⟩
    intro methods member
    obtain ⟨scenario, listed, rfl⟩ := List.mem_map.mp member
    exact (runnable_iff_covers_permitted _ _ _).mp (routes scenario listed)
  · rintro ⟨plan, affordable, valid, methods⟩
    exact ⟨plan, affordable, valid, fun scenario listed =>
      (runnable_iff_covers_permitted _ _ _).mpr
        (methods _ (List.mem_map.mpr ⟨scenario, listed, rfl⟩))⟩

end FRT.Continuation.PortableCapability
