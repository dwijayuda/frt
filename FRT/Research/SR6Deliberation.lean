import FRT.Research.PluralAgency
import FRT.Research.Policy
import FRT.Research.SR6Material

namespace FRT.Continuation.SR6.Deliberation

open FRT.Continuation
abbrev Relation := Nat → Nat → Bool

/-- The account list and judgments are supplied by the declared context.
    Commitment status, affiliation or descriptive utility never implies an edge. -/
def cited (views : List Nat) (judges : Nat → Relation) : Relation :=
  fun a b => views.any (fun v => judges v a b)

theorem cited_exact (views : List Nat) (judges : Nat → Relation) (a b : Nat) :
    cited views judges a b = true ↔
      PluralAgency.cited (fun v => v ∈ views) (fun v x y => judges v x y = true) a b := by
  simp [cited,PluralAgency.cited,List.any_eq_true]

def induced (menu : List Nat) (r : Relation) : Relation :=
  fun a b => decide (a ∈ menu ∧ b ∈ menu) && r a b

theorem induced_exact (menu : List Nat) (r : Relation) (a b : Nat) :
    induced menu r a b = true ↔
      PluralAgency.onMenu (fun v => v ∈ menu) (fun x y => r x y = true) a b := by
  simp [induced,PluralAgency.onMenu,and_assoc]

/-- Floyd-style extension by a pivot. Start with actual nonempty edges,
    never reflexive reachability. Restrict the menu before closure. -/
def extend (k : Nat) (r : Relation) : Relation :=
  fun a b => r a b || (r a k && r k b)

def close : List Nat → Relation → Relation
  | [], r => r
  | k::ks, r => close ks (extend k r)

theorem close_includes (ps : List Nat) (r : Relation) (a b : Nat)
    (h : r a b = true) : close ps r a b = true := by
  induction ps generalizing r with
  | nil => exact h
  | cons k ks ih =>
    exact ih (extend k r) (by simp [extend,h])

theorem close_sound (ps : List Nat) (r : Relation) (p : Nat → Nat → Prop)
    (sound : ∀ a b, r a b = true → PluralAgency.Chain p a b) (a b : Nat)
    (h : close ps r a b = true) : PluralAgency.Chain p a b := by
  induction ps generalizing r with
  | nil => exact sound a b h
  | cons k ks ih =>
    apply ih (extend k r) _ h
    intro x y yes
    rcases Bool.or_eq_true_iff.mp yes with direct | via
    · exact sound x y direct
    · obtain ⟨first,second⟩ := Bool.and_eq_true_iff.mp via
      exact (sound x k first).append (sound k y second)

def reachable (menu : List Nat) (r : Relation) : Relation :=
  close menu (induced menu r)

def closed (menu : List Nat) (r : Relation) : Bool :=
  menu.all (fun a => menu.all (fun b => menu.all (fun c =>
    !(r a b && r b c) || r a c)))

theorem closed_step (menu : List Nat) (r : Relation) (cert : closed menu r = true)
    (a b c : Nat) (ha : a ∈ menu) (hb : b ∈ menu) (hc : c ∈ menu)
    (ab : r a b = true) (bc : r b c = true) : r a c = true := by
  have x := List.all_eq_true.mp cert a ha
  have y := List.all_eq_true.mp x b hb
  have z := List.all_eq_true.mp y c hc
  simpa [ab,bc] using z

theorem reachable_sound (menu : List Nat) (r : Relation) (a b : Nat)
    (h : reachable menu r a b = true) :
    PluralAgency.Chain (PluralAgency.onMenu (fun v => v ∈ menu)
      (fun x y => r x y = true)) a b :=
  close_sound menu (induced menu r) _ (fun x y yes => .edge ((induced_exact menu r x y).mp yes)) a b h

/-- Fail-closed certificate: the finite boolean closure agrees exactly with
    arbitrary-length chains whenever the explicit transitivity check succeeds.
    No unproved general completeness of a graph algorithm is used. -/
theorem reachable_exact (menu : List Nat) (r : Relation)
    (cert : closed menu (reachable menu r) = true) (a b : Nat) :
    reachable menu r a b = true ↔
    PluralAgency.Chain (PluralAgency.onMenu (fun v => v ∈ menu)
      (fun x y => r x y = true)) a b := by
  refine ⟨reachable_sound menu r a b,?_⟩
  intro path
  induction path with
  | edge e => exact close_includes menu (induced menu r) _ _ ((induced_exact menu r _ _).mpr e)
  | tail chain e ih =>
    exact closed_step menu (reachable menu r) cert _ _ _ chain.endpoints.1
      chain.endpoints.2 e.2.1 ih
      (close_includes menu (induced menu r) _ _ ((induced_exact menu r _ _).mpr e))

def retained (menu : List Nat) (r : Relation) : List Nat :=
  menu.filter (fun a => menu.all (fun b => !(r b a && !r a b)))

theorem retained_exact (menu : List Nat) (r : Relation)
    (cert : closed menu (reachable menu r) = true) (a : Nat) :
    a ∈ retained menu (reachable menu r) ↔
    PluralAgency.Retained (fun x y => r x y = true) (fun v => v ∈ menu) a := by
  constructor
  · intro member
    obtain ⟨inside,all⟩ := List.mem_filter.mp member
    refine ⟨inside,?_⟩
    intro b h
    have yes := (reachable_exact menu r cert b a).mpr h.1
    have no : reachable menu r a b = false := by
      cases hb : reachable menu r a b with
      | false => rfl
      | true => exact False.elim (h.2 ((reachable_exact menu r cert a b).mp hb))
    have check := List.all_eq_true.mp all b h.1.endpoints.1
    simp [yes,no] at check
  · rintro ⟨inside,maximal⟩
    apply List.mem_filter.mpr
    refine ⟨inside,List.all_eq_true.mpr ?_⟩
    intro b _
    cases ab : reachable menu r b a with
    | false => rfl
    | true =>
      cases ba : reachable menu r a b with
      | true => rfl
      | false =>
        exact False.elim (maximal b ⟨(reachable_exact menu r cert b a).mp ab,
          fun back => Bool.noConfusion (ba.symm.trans ((reachable_exact menu r cert a b).mpr back))⟩)

structure Report where
  options : List Nat
  cycle : Bool
  deriving DecidableEq, Repr

def report (menu : List Nat) (r : Relation) : Option Report :=
  let reach := reachable menu r
  if closed menu reach then
    some ⟨retained menu reach, menu.any (fun a => reach a a)⟩
  else none

theorem report_exact (menu : List Nat) (r : Relation) (rep : Report)
    (h : report menu r = some rep) (a : Nat) :
    a ∈ rep.options ↔ PluralAgency.Retained (fun x y => r x y = true) (fun v => v ∈ menu) a := by
  by_cases cert : closed menu (reachable menu r) = true
  · have eq : (⟨retained menu (reachable menu r),
        menu.any (fun a => reachable menu r a a)⟩ : Report) = rep := by
      simpa [report,cert] using h
    rw [← eq]
    exact retained_exact menu r cert a
  · simp [report,cert] at h

theorem report_nonempty (menu : List Nat) (r : Relation) (rep : Report)
    (h : report menu r = some rep) (nonempty : menu ≠ []) : ∃ a, a ∈ rep.options := by
  obtain ⟨a,ha⟩ := PluralAgency.retained_exists (fun x y => r x y = true) menu nonempty
  exact ⟨a,(report_exact menu r rep h a).mpr ha⟩

theorem cycle_exact (menu : List Nat) (r : Relation)
    (cert : closed menu (reachable menu r) = true) :
    (menu.any (fun a => reachable menu r a a)) = false ↔
      PluralAgency.PreservesAll (PluralAgency.onMenu (fun v => v ∈ menu)
        (fun x y => r x y = true)) := by
  rw [PluralAgency.preservesAll_iff_no_cycle]
  constructor
  · intro no a chain
    have yes := (reachable_exact menu r cert a a).mpr chain
    have found : menu.any (fun v => reachable menu r v v) = true :=
      List.any_eq_true.mpr ⟨a,chain.endpoints.1,yes⟩
    exact Bool.noConfusion (no.symm.trans found)
  · intro no
    cases h : menu.any (fun a => reachable menu r a a) with
    | false => rfl
    | true =>
      obtain ⟨a,_,yes⟩ := List.any_eq_true.mp h
      exact False.elim (no a ((reachable_exact menu r cert a a).mp yes))

/-- Only nonempty admitted information cells support a common menu. The
    fiber and the actor's offered alternatives are explicit external inputs;
    the result is not an omniscient action policy or a permission grant. -/
def commonMenu {H A : Type} (fiber : List H) (offered : List A)
    (eligible : H → A → Bool) : Option (List A) :=
  match fiber with
  | [] => none
  | h::hs => some (offered.filter (fun a => (h::hs).all (fun w => eligible w a)))

theorem common_exact {H A : Type} (fiber : List H) (offered : List A)
    (eligible : H → A → Bool) (menu : List A)
    (h : commonMenu fiber offered eligible = some menu) (a : A) :
    fiber ≠ [] ∧ (a ∈ menu ↔ a ∈ offered ∧ ∀ w ∈ fiber, eligible w a = true) := by
  cases fiber with
  | nil => simp [commonMenu] at h
  | cons f fs =>
    have eq := Option.some.inj h
    rw [← eq]
    simp [List.mem_filter,List.all_eq_true]

/-- Warranted claims over a finite admitted factual/view domain. For
    history-dependent views, supply actual pairs rather than a product.
    Empty domains and absent actual pairs are explicitly unwarranted. -/
def warranted {H V : Type} [DecidableEq H] [DecidableEq V]
    (pairs : List (H × V)) (actual : H × V) (claim : H → V → Bool) : Bool :=
  decide (actual ∈ pairs) && pairs.all (fun p => claim p.1 p.2)

theorem warranted_exact {H V : Type} [DecidableEq H] [DecidableEq V]
    (pairs : List (H × V)) (actual : H × V) (claim : H → V → Bool) :
    warranted pairs actual claim = true ↔ actual ∈ pairs ∧
      ∀ p ∈ pairs, claim p.1 p.2 = true := by
  simp [warranted,List.all_eq_true]

theorem warranted_factive {H V : Type} [DecidableEq H] [DecidableEq V]
    (pairs : List (H × V)) (actual : H × V) (claim : H → V → Bool)
    (h : warranted pairs actual claim = true) : claim actual.1 actual.2 = true :=
  let facts := (warranted_exact pairs actual claim).mp h
  facts.2 actual facts.1

end FRT.Continuation.SR6.Deliberation
