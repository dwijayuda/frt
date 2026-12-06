import FRT.Research.Consent

namespace FRT.Continuation.Scheduling

/-- Ordered endpoints and a task window form an authorization scope.
    Every accepted task consumes one unit from each endpoint. -/
structure Offer where
  left : Nat
  right : Nat
  window : Nat

abbrev Scope := Nat × Nat × Nat
abbrev Ledger := Authorization Nat Scope
abbrev Credits := Nat → Nat

def Offer.scope (x : Offer) : Scope := (x.left, x.right, x.window)

def includes (x : Offer) (agent : Nat) : Bool :=
  (agent == x.left) || (agent == x.right)

def parties (x : Offer) (agent : Nat) : Prop :=
  includes x agent = true

def eligible (ledger : Ledger) (credits : Credits) (x : Offer) : Bool :=
  decide (x.left ≠ x.right) && ledger.active x.left && ledger.active x.right &&
  ledger.granted x.left x.scope && ledger.granted x.right x.scope &&
  decide (0 < credits x.left) && decide (0 < credits x.right)

def debit (credits : Credits) (x : Offer) : Credits :=
  fun agent => if includes x agent then credits agent - 1 else credits agent

def run (ledger : Ledger) (credits : Credits) : List Offer → List Offer × Credits
  | [] => ([], credits)
  | x :: xs =>
    if eligible ledger credits x then
      let (done, remaining) := run ledger (debit credits x) xs
      (x :: done, remaining)
    else run ledger credits xs

theorem eligible_permitted {ledger : Ledger} {credits : Credits} {x : Offer}
    (ready : eligible ledger credits x = true) : ledger.Permits (parties x) x.scope := by
  simp [eligible, Bool.and_eq_true] at ready
  refine ⟨⟨x.left, by simp [parties, includes]⟩, ?_⟩
  intro agent participant
  have sides : agent = x.left ∨ agent = x.right := by
    simpa [parties, includes] using participant
  rcases sides with rfl | rfl
  · exact ⟨ready.1.1.1.1.1.2, ready.1.1.1.2⟩
  · exact ⟨ready.1.1.1.1.2, ready.1.1.2⟩

theorem eligible_positive_of_party {ledger : Ledger} {credits : Credits} {x : Offer}
    (ready : eligible ledger credits x = true) {agent : Nat}
    (member : includes x agent = true) : 0 < credits agent := by
  simp [eligible, Bool.and_eq_true] at ready
  have sides : agent = x.left ∨ agent = x.right := by simpa [includes] using member
  rcases sides with rfl | rfl
  · exact ready.1.2
  · exact ready.2

theorem run_only_permitted (ledger : Ledger) (offers : List Offer)
    (credits : Credits) (x : Offer) (chosen : x ∈ (run ledger credits offers).1) :
    x ∈ offers ∧ ledger.Permits (parties x) x.scope := by
  induction offers generalizing credits with
  | nil => simp [run] at chosen
  | cons candidate tail ih =>
    by_cases ready : eligible ledger credits candidate = true
    · have member : x ∈ candidate :: (run ledger (debit credits candidate) tail).1 := by
        simpa [run, ready] using chosen
      rcases List.mem_cons.mp member with rfl | member
      · exact ⟨List.mem_cons_self, eligible_permitted ready⟩
      · obtain ⟨listed, permitted⟩ := ih _ member
        exact ⟨List.mem_cons_of_mem _ listed, permitted⟩
    · simp [run, ready] at chosen
      obtain ⟨listed, permitted⟩ := ih _ chosen
      exact ⟨List.mem_cons_of_mem _ listed, permitted⟩

def uses (agent : Nat) (chosen : List Offer) : Nat :=
  chosen.countP (fun x => includes x agent)

/-- Exact remaining-plus-used accounting for every agent and every finite list. -/
theorem run_conserves_credits (ledger : Ledger) (offers : List Offer) (credits : Credits)
    (agent : Nat) :
    (run ledger credits offers).2 agent + uses agent (run ledger credits offers).1 = credits agent := by
  induction offers generalizing credits with
  | nil => simp [run, uses]
  | cons x xs ih =>
    by_cases ready : eligible ledger credits x = true
    · have later := ih (debit credits x)
      by_cases member : includes x agent = true
      · have positive := eligible_positive_of_party ready member
        simp [run, ready, uses, member] at ⊢
        simp [debit, member, uses] at later
        omega
      · simpa [run, ready, uses, member, debit] using later
    · simpa [run, ready] using ih credits

theorem run_uses_at_most (ledger : Ledger) (offers : List Offer) (credits : Credits)
    (agent : Nat) : uses agent (run ledger credits offers).1 ≤ credits agent := by
  have invariant := run_conserves_credits ledger offers credits agent
  omega

theorem exit_blocks_any_later_offer (ledger : Ledger) (offers : List Offer) (credits : Credits)
    (agent : Nat) (x : Offer) (member : parties x agent) :
    x ∉ (run (ledger.exit agent) credits offers).1 := by
  intro chosen
  exact Authorization.exit_blocks ledger member x.scope
    (run_only_permitted (ledger.exit agent) offers credits x chosen).2

theorem revocation_blocks_same_scope (ledger : Ledger) (offers : List Offer) (credits : Credits)
    (agent : Nat) (x : Offer) (member : parties x agent) :
    x ∉ (run (ledger.revoke agent x.scope) credits offers).1 := by
  intro chosen
  exact Authorization.revoke_blocks ledger member x.scope
    (run_only_permitted (ledger.revoke agent x.scope) offers credits x chosen).2

def first : Offer := ⟨0, 1, 0⟩
def second : Offer := ⟨0, 2, 0⟩
def third : Offer := ⟨1, 3, 0⟩
def consenting : Ledger := ⟨fun _ => true, fun _ _ => true⟩
def oneCredit : Credits := fun _ => 1

/-- Queue order affects feasible realized plans even with the same scopes and
    consent. The example is a counterexample to order-invariant throughput. -/
theorem order_can_change_throughput :
    (run consenting oneCredit [first, second, third]).1 = [first] ∧
      (run consenting oneCredit [second, third, first]).1 = [second, third] :=
  ⟨rfl, rfl⟩

theorem one_side_is_not_enough :
    (run (consenting.revoke 0 first.scope) oneCredit [first]).1 = [] := rfl

end FRT.Continuation.Scheduling
