import FRT.Research.SR6Deliberation

namespace FRT.Continuation.SR6.Deliberation

open FRT.Continuation
abbrev Choice := Sum Lifecycle.Material.Request Material.Request

def actualEligible (c : Material.Config) (s : Material.State) : Choice → Bool
  | .inl q => Lifecycle.Material.allowed c.old s.old q
  | .inr q => Material.allowed c s q

def actualMenu (c : Material.Config) (s : Material.State)
    (offered : List Nat) (lookup : Nat → Option Choice) : List Nat :=
  offered.filter (fun a => (lookup a).any (actualEligible c s))

theorem actual_menu_exact (c : Material.Config) (s : Material.State)
    (offered : List Nat) (lookup : Nat → Option Choice) (a : Nat) :
    a ∈ actualMenu c s offered lookup ↔
      a ∈ offered ∧ ∃ q, lookup a = some q ∧ actualEligible c s q = true := by
  unfold actualMenu
  rw [List.mem_filter]
  cases h : lookup a <;> simp [Option.any,h]

/-- The externally authorized observation projection is trusted, not inferred
    from private state. The history catalog is the declared finite domain. -/
def fiber (histories : List Material.State) (admitted : Material.State → Bool)
    (record : Material.State → Nat) (o : Nat) : List Material.State :=
  histories.filter (fun s => admitted s && decide (record s = o))

theorem fiber_exact (histories : List Material.State) (admitted : Material.State → Bool)
    (record : Material.State → Nat) (o : Nat) (s : Material.State) :
    s ∈ fiber histories admitted record o ↔
      s ∈ histories ∧ admitted s = true ∧ record s = o := by
  simp [fiber,List.mem_filter,Bool.and_eq_true_iff]

def commonActual (c : Material.Config) (histories : List Material.State)
    (admitted : Material.State → Bool) (record : Material.State → Nat) (o : Nat)
    (offered : List Nat) (lookup : Nat → Option Choice) : Option (List Nat) :=
  commonMenu (fiber histories admitted record o) offered
    (fun s a => (lookup a).any (actualEligible c s))

theorem common_actual_exact (c : Material.Config) (histories : List Material.State)
    (admitted : Material.State → Bool) (record : Material.State → Nat) (o : Nat)
    (offered : List Nat) (lookup : Nat → Option Choice) (menu : List Nat)
    (h : commonActual c histories admitted record o offered lookup = some menu)
    (a : Nat) :
    fiber histories admitted record o ≠ [] ∧
      (a ∈ menu ↔ a ∈ offered ∧ ∀ s ∈ histories,
        admitted s = true → record s = o →
        ∃ q, lookup a = some q ∧ actualEligible c s q = true) := by
  have p := common_exact _ _ _ _ h a
  refine ⟨p.1,?_⟩
  rw [p.2]
  constructor
  · rintro ⟨inside,all⟩
    refine ⟨inside,?_⟩
    intro s hs ha hr
    have yes := all s ((fiber_exact histories admitted record o s).mpr ⟨hs,ha,hr⟩)
    cases hq : lookup a with
    | none => simp [hq] at yes
    | some q => exact ⟨q,hq,by simpa [hq] using yes⟩
  · rintro ⟨inside,all⟩
    refine ⟨inside,?_⟩
    intro s hs
    obtain ⟨mem,ha,hr⟩ := (fiber_exact histories admitted record o s).mp hs
    obtain ⟨q,hq,yes⟩ := all s mem ha hr
    simp [hq,yes]

/-- Declared applicability controls which account-local judgments participate.
    Even a live commitment is not an automatically derived priority. -/
def contextualReasons (time : Nat) (commitments : List Material.Commitment)
    (views : List Nat) (applicable : Nat → Nat → List Material.Commitment → Bool)
    (judges : Nat → Relation) : Relation :=
  cited (views.filter (fun v => applicable v time
    (commitments.filter (fun c => c.liveAt time)))) judges

theorem contextual_exact (time : Nat) (commitments : List Material.Commitment)
    (views : List Nat) (applicable : Nat → Nat → List Material.Commitment → Bool)
    (judges : Nat → Relation) (a b : Nat) :
    contextualReasons time commitments views applicable judges a b = true ↔
      ∃ v ∈ views, applicable v time (commitments.filter (fun c => c.liveAt time)) = true ∧
        judges v a b = true := by
  simp only [contextualReasons,cited,List.any_eq_true,List.mem_filter]
  constructor
  · rintro ⟨v,⟨hv,ha⟩,hj⟩
    exact ⟨v,hv,ha,hj⟩
  · rintro ⟨v,hv,ha,hj⟩
    exact ⟨v,⟨hv,ha⟩,hj⟩

def commonReport (c : Material.Config) (histories : List Material.State)
    (admitted : Material.State → Bool) (record : Material.State → Nat) (o : Nat)
    (offered : List Nat) (lookup : Nat → Option Choice) (priority : Relation) : Option Report :=
  (commonActual c histories admitted record o offered lookup).bind
    (fun menu => report menu priority)

theorem common_report_safe (c : Material.Config) (histories : List Material.State)
    (admitted : Material.State → Bool) (record : Material.State → Nat) (o : Nat)
    (offered : List Nat) (lookup : Nat → Option Choice) (priority : Relation)
    (out : Report) (h : commonReport c histories admitted record o offered lookup priority = some out)
    (a : Nat) (ha : a ∈ out.options) (s : Material.State) (hs : s ∈ histories)
    (ok : admitted s = true) (same : record s = o) :
    ∃ q, lookup a = some q ∧ actualEligible c s q = true := by
  unfold commonReport at h
  cases hm : commonActual c histories admitted record o offered lookup with
  | none => simp [hm] at h
  | some menu =>
    have rep : report menu priority = some out := by simpa [hm] using h
    have keep := (report_exact menu priority out rep a).mp ha
    exact ((common_actual_exact c histories admitted record o offered lookup menu hm a).2.mp keep.1).2 s hs ok same

/-- Recommendations are not authority: execution always consults the current
    underlying interpreter, including after a new withdrawal. -/
def executeChoice (c : Material.Config) (p : Material.Permit)
    (s : Material.State) : Choice → Material.State
  | .inl q => Material.legacy c p s (.material q)
  | .inr q => Material.attempt c s q

theorem recheck_denied (c : Material.Config) (p : Material.Permit)
    (s : Material.State) (q : Choice) (h : actualEligible c s q = false) :
    executeChoice c p s q = s := by
  cases q with
  | inl q =>
    change Lifecycle.Material.allowed c.old s.old q = false at h
    simp [executeChoice,Material.legacy,Lifecycle.Material.execute,
      Lifecycle.Material.denied_stutters c.old s.old q h]
  | inr q => exact Material.denied_stutters c s q h

end FRT.Continuation.SR6.Deliberation
