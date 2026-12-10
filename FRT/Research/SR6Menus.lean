import FRT.Research.SR6Deliberation
import FRT.Research.SR6Motive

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
  cases lookup a <;> simp [Option.any]

/-- The externally authorized observation projection is trusted, not inferred
    from private state. The history catalog is the declared finite domain. -/
def fiber (histories : List Material.State) (admitted : Material.State → Bool)
    (record : Material.State → Nat) (o : Nat) : List Material.State :=
  histories.filter (fun s => admitted s && decide (record s = o))

theorem fiber_exact (histories : List Material.State) (admitted : Material.State → Bool)
    (record : Material.State → Nat) (o : Nat) (s : Material.State) :
    s ∈ fiber histories admitted record o ↔
      s ∈ histories ∧ admitted s = true ∧ record s = o := by
  simp [fiber,List.mem_filter]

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
    | some q => exact ⟨q,rfl,by simpa [hq] using yes⟩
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

def choiceActor : Choice → Option Nat
  | .inl q => q.actor
  | .inr q => q.actor

def actorEligible (c : Material.Config) (s : Material.State) (i : Nat)
    (lookup : Nat → Option Choice) (a : Nat) : Bool :=
  (lookup a).any (fun q => decide (choiceActor q = some i) && actualEligible c s q)

/-- Normalized action identity, with disjoint old and bundle namespaces.
    Distinct display/menu identifiers alone cannot establish distinct actions.
    Semantic equivalence between different typed actions remains a declared
    modeling condition, not decidable from arbitrary trusted callbacks. -/
def choiceKey : Choice → Nat × Nat × Nat
  | .inl q => match q.action with
    | .contact slot id => (0,slot,id)
    | .duty slot => (1,slot,0)
    | .support slot => (2,slot,0)
    | .project i => (3,i,0)
  | .inr q => (4,q.action.1,q.action.2)

def distinctChoices (lookup : Nat → Option Choice) (a b : Nat) : Bool :=
  match lookup a, lookup b with
  | some x, some y => decide (choiceKey x ≠ choiceKey y)
  | _, _ => false

/-- A restricted binary comparison: trusted record owner i and complete
    offered menu are explicit, both choices must be current, actually
    authorized and belong to the same actor. A missing or foreign label
    is not a decline. The recorded voluntary flag remains an assumption. -/
def binaryObservation (c : Material.Config) (s : Material.State) (i : Nat)
    (offered : List Nat) (lookup : Nat → Option Choice) (help other : Nat)
    (selected : Option Nat) (complete voluntary : Bool) (delta : List Int) (cost : Int) :
    Motive.Observation :=
  ⟨delta,cost,
    (if selected = some help then some true else if selected = some other then some false else none),
    decide (help ∈ offered ∧ other ∈ offered),
    complete && SocialRoles.sameMembers offered [help,other] && decide (help ≠ other) &&
      distinctChoices lookup help other,
    actorEligible c s i lookup help && actorEligible c s i lookup other,
    voluntary⟩

theorem aliased_comparison_not_label (c : Material.Config) (s : Material.State)
    (i : Nat) (offered : List Nat) (lookup : Nat → Option Choice) (help other : Nat)
    (selected : Option Nat) (complete voluntary : Bool) (delta : List Int) (cost : Int)
    (x y : Choice) (hx : lookup help = some x) (hy : lookup other = some y)
    (same : choiceKey x = choiceKey y) :
    (binaryObservation c s i offered lookup help other selected complete voluntary delta cost).validated = none := by
  have bad : distinctChoices lookup help other = false := by
    simp [distinctChoices,hx,hy,same]
  simp [binaryObservation,Motive.Observation.validated,bad]

theorem blocked_comparison_not_label (c : Material.Config) (s : Material.State)
    (i : Nat) (offered : List Nat) (lookup : Nat → Option Choice) (help other : Nat)
    (selected : Option Nat) (complete voluntary : Bool) (delta : List Int) (cost : Int)
    (blocked : actorEligible c s i lookup help = false ∨
      actorEligible c s i lookup other = false) :
    (binaryObservation c s i offered lookup help other selected complete voluntary delta cost).validated = none := by
  apply Motive.unavailable_not_label
  rcases blocked with h | h <;> simp [binaryObservation,h]

theorem validated_comparison_actual (c : Material.Config) (s : Material.State)
    (i : Nat) (offered : List Nat) (lookup : Nat → Option Choice) (help other : Nat)
    (selected : Option Nat) (complete voluntary : Bool) (delta : List Int) (cost : Int)
    (h : (binaryObservation c s i offered lookup help other selected complete voluntary delta cost).validated.isSome = true) :
    actorEligible c s i lookup help = true ∧ actorEligible c s i lookup other = true := by
  cases a : actorEligible c s i lookup help with
  | false =>
    rw [blocked_comparison_not_label c s i offered lookup help other selected complete voluntary delta cost (Or.inl a)] at h
    contradiction
  | true =>
    cases b : actorEligible c s i lookup other with
    | false =>
      rw [blocked_comparison_not_label c s i offered lookup help other selected complete voluntary delta cost (Or.inr b)] at h
      contradiction
    | true => exact ⟨rfl,rfl⟩

/-- The finite product case of the admitted-pair interpretation model.
    Factorization is allowed only for a declared independent live-view set. -/
def viewProduct {H V : Type} (hs : List H) (vs : List V) : List (H × V) :=
  hs.flatMap (fun h => vs.map (fun v => (h,v)))

theorem view_product_member {H V : Type} (hs : List H) (vs : List V) (p : H × V) :
    p ∈ viewProduct hs vs ↔ p.1 ∈ hs ∧ p.2 ∈ vs := by
  obtain ⟨h,v⟩ := p
  simp [viewProduct,List.mem_flatMap,List.mem_map]

theorem warranted_product {H V : Type} [DecidableEq H] [DecidableEq V]
    (hs : List H) (vs : List V) (actual : H × V) (claim : H → V → Bool) :
    warranted (viewProduct hs vs) actual claim = true ↔
      actual.1 ∈ hs ∧ actual.2 ∈ vs ∧ ∀ h ∈ hs, ∀ v ∈ vs, claim h v = true := by
  rw [warranted_exact,view_product_member]
  constructor
  · rintro ⟨⟨ha,va⟩,all⟩
    exact ⟨ha,va,fun h hm v vm => all (h,v) ((view_product_member hs vs (h,v)).mpr ⟨hm,vm⟩)⟩
  · rintro ⟨ha,va,all⟩
    refine ⟨⟨ha,va⟩,?_⟩
    intro p hp
    obtain ⟨hm,vm⟩ := (view_product_member hs vs p).mp hp
    exact all p.1 hm p.2 vm

end FRT.Continuation.SR6.Deliberation
