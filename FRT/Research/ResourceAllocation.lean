import FRT.Research.SocialRoles
import FRT.Research.ProjectCapabilities
import FRT.Research.ReciprocalSelection
import FRT.Research.PersistenceExit

namespace FRT.Continuation.ResourceAllocation

/-- Resource keys can include a time window, pool or other identity.
Repeated keys are repeated unit demands, not distinct resources. -/
def need [DecidableEq Key] (k : Key) : List Key → Nat
  | [] => 0
  | x :: xs => (if k = x then 1 else 0) + need k xs

theorem need_append [DecidableEq Key] (k : Key) (xs ys : List Key) :
    need k (xs ++ ys) = need k xs + need k ys := by
  induction xs with
  | nil => simp [need]
  | cons x xs ih => simp [need, ih, Nat.add_assoc]

theorem need_absent [DecidableEq Key] (k : Key) (xs : List Key)
    (absent : k ∉ xs) : need k xs = 0 := by
  induction xs with
  | nil => rfl
  | cons x xs ih =>
    have hx : k ≠ x := fun eq => absent (by simp [eq])
    have ht : k ∉ xs := fun h => absent (List.mem_cons_of_mem x h)
    simp [need, hx, ih ht]

/-- Cumulative accounting for each resource/window. External inflows and
outflows are explicitly distinguished from consumption. -/
structure Book (Key : Type u) where
  remaining : Key → Nat
  used : Key → Nat
  inflow : Key → Nat
  outflow : Key → Nat

def initial (supply : Key → Nat) : Book Key :=
  ⟨supply, fun _ => 0, fun _ => 0, fun _ => 0⟩

def Book.Balanced (b : Book Key) (supply : Key → Nat) : Prop :=
  ∀ k, b.remaining k + b.used k + b.outflow k = supply k + b.inflow k

theorem initial_balanced (supply : Key → Nat) :
    (initial supply).Balanced supply := by
  intro k
  simp [initial]

def fits [DecidableEq Key] (b : Book Key) (xs : List Key) : Bool :=
  xs.all fun k => decide (need k xs ≤ b.remaining k)

theorem fits_iff [DecidableEq Key] (b : Book Key) (xs : List Key) :
    fits b xs = true ↔ ∀ k, need k xs ≤ b.remaining k := by
  unfold fits
  rw [List.all_eq_true]
  constructor
  · intro h k
    by_cases m : k ∈ xs
    · exact of_decide_eq_true (h k m)
    · rw [need_absent k xs m]
      exact Nat.zero_le _
  · intro h k _
    exact decide_eq_true (h k)

def debit [DecidableEq Key] (b : Book Key) (xs : List Key) : Book Key :=
  ⟨fun k => b.remaining k - need k xs, fun k => b.used k + need k xs,
    b.inflow, b.outflow⟩

theorem debit_balanced [DecidableEq Key] (b : Book Key) (xs : List Key)
    (supply : Key → Nat) (balance : b.Balanced supply) (ready : fits b xs = true) :
    (debit b xs).Balanced supply := by
  intro k
  have h := balance k
  have le := (fits_iff b xs).mp ready k
  change b.remaining k - need k xs + (b.used k + need k xs) + b.outflow k =
    supply k + b.inflow k
  omega

theorem fits_mono [DecidableEq Key] (b c : Book Key) (xs : List Key)
    (more : ∀ k, b.remaining k ≤ c.remaining k) (ready : fits b xs = true) :
    fits c xs = true :=
  (fits_iff c xs).mpr fun k => Nat.le_trans ((fits_iff b xs).mp ready k) (more k)

theorem joint_fits_each [DecidableEq Key] (b : Book Key) (xs ys : List Key)
    (ready : fits b (xs ++ ys) = true) :
    fits b xs = true ∧ fits b ys = true := by
  constructor
  · apply (fits_iff b xs).mpr
    intro k
    have h := (fits_iff b (xs ++ ys)).mp ready k
    rw [need_append] at h
    omega
  · apply (fits_iff b ys).mpr
    intro k
    have h := (fits_iff b (xs ++ ys)).mp ready k
    rw [need_append] at h
    omega

theorem sequential_fits_iff [DecidableEq Key] (b : Book Key) (xs ys : List Key) :
    fits b (xs ++ ys) = true ↔ fits b xs = true ∧ fits (debit b xs) ys = true := by
  constructor
  · intro h
    refine ⟨(joint_fits_each b xs ys h).1, (fits_iff _ _).mpr ?_⟩
    intro k
    have bound := (fits_iff b (xs ++ ys)).mp h k
    rw [need_append] at bound
    change need k ys ≤ b.remaining k - need k xs
    omega
  · rintro ⟨hx, hy⟩
    apply (fits_iff _ _).mpr
    intro k
    have bx := (fits_iff _ _).mp hx k
    have bys := (fits_iff _ _).mp hy k
    change need k ys ≤ b.remaining k - need k xs at bys
    rw [need_append]
    omega

def credit [DecidableEq Key] (b : Book Key) (k : Key) (n : Nat) : Book Key :=
  ⟨fun j => b.remaining j + (if j = k then n else 0), b.used,
    fun j => b.inflow j + (if j = k then n else 0), b.outflow⟩

def withdraw [DecidableEq Key] (b : Book Key) (k : Key) (n : Nat) : Book Key :=
  ⟨fun j => b.remaining j - (if j = k then n else 0), b.used,
    b.inflow, fun j => b.outflow j + (if j = k then n else 0)⟩

theorem credit_balanced [DecidableEq Key] (b : Book Key) (supply : Key → Nat)
    (k : Key) (n : Nat) (balance : b.Balanced supply) :
    (credit b k n).Balanced supply := by
  intro j
  by_cases same : j = k
  · subst j
    have h := balance k
    simp [credit]
    omega
  · simpa [credit, same] using balance j

theorem withdraw_balanced [DecidableEq Key] (b : Book Key) (supply : Key → Nat)
    (k : Key) (n : Nat) (balance : b.Balanced supply) (enough : n ≤ b.remaining k) :
    (withdraw b k n).Balanced supply := by
  intro j
  by_cases same : j = k
  · subst j
    have h := balance k
    simp [withdraw]
    omega
  · simpa [withdraw, same] using balance j

/-- Ownership is a recorded attribute, not a substitute for delegated
control or personal consent. A fixed catalog identifies a controller per key. -/
structure Catalog (Key : Type u) (Agent : Type v) where
  owner : Key → Agent
  controller : Key → Agent

/-- Explicit externally authorized supply changes, separate from joint acts.
No implicit refill; an external input records its direction and magnitude. -/
def flow [DecidableEq Key] [DecidableEq Agent] (cat : Catalog Key Agent)
    (permit : Agent → Key → Bool → Nat → Bool) (b : Book Key)
    (actor : Option Agent) (k : Key) (incoming : Bool) (n : Nat) : Book Key :=
  match actor with
  | none => b
  | some i =>
    if i = cat.controller k ∧ permit i k incoming n = true then
      if incoming then credit b k n
      else if n ≤ b.remaining k then withdraw b k n else b
    else b

theorem flow_balanced [DecidableEq Key] [DecidableEq Agent] (cat : Catalog Key Agent)
    (permit : Agent → Key → Bool → Nat → Bool) (b : Book Key)
    (actor : Option Agent) (k : Key) (incoming : Bool) (n : Nat)
    (supply : Key → Nat) (balance : b.Balanced supply) :
    (flow cat permit b actor k incoming n).Balanced supply := by
  cases actor with
  | none => exact balance
  | some i =>
    by_cases owner : i = cat.controller k
    · subst i
      cases incoming with
      | true =>
        by_cases permitted : permit (cat.controller k) k true n = true
        · simpa [flow, permitted] using credit_balanced b supply k n balance
        · simpa [flow, permitted] using balance
      | false =>
        by_cases permitted : permit (cat.controller k) k false n = true
        · by_cases enough : n ≤ b.remaining k
          · simpa [flow, permitted, enough] using withdraw_balanced b supply k n balance enough
          · simpa [flow, permitted, enough] using balance
        · simpa [flow, permitted] using balance
    · simpa [flow, owner] using balance

theorem wrong_controller_flow [DecidableEq Key] [DecidableEq Agent] (cat : Catalog Key Agent)
    (permit : Agent → Key → Bool → Nat → Bool) (b : Book Key)
    (i : Agent) (k : Key) (incoming : Bool) (n : Nat)
    (wrong : i ≠ cat.controller k) :
    flow cat permit b (some i) k incoming n = b := by simp [flow, wrong]

open SocialRoles

structure State (Agent : Type u) (Role : Type v) (Group : Type w)
    (Scope : Type s) (Act : Type a) (Key : Type k) where
  session : Session (World Agent Role Group Act) Agent Scope
  book : Book Key

/-- Offered and contextual access are actual conditions, while perceived
availability is a separately declared record, possibly stale or wrong.
Demand and controller permission are resource-key specific. A single
resource-free action can represent an independent goal; no match required. -/
structure Rules (Agent : Type u) (Role : Type v) (Group : Type w)
    (Scope : Type s) (Act : Type a) (Key : Type k) where
  contract : Contract Agent Role Group Scope Act
  catalog : Catalog Key Agent
  demand : Act → List Key
  offered : Network Agent Role Group → Act → Bool
  access : Network Agent Role Group → Act → Bool
  perceived : Agent → Act → Bool
  keyPermit : Network Agent Role Group → Act → Key → Bool

namespace Rules

variable {Agent : Type u} {Role : Type v} {Group : Type w} {Scope : Type s}
    {Act : Type a} {Key : Type k}
variable [DecidableEq Agent] [DecidableEq Scope] [DecidableEq Key]

/-- Structural availability does not imply willingness or permission. -/
def actual (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (a : Act) : Bool :=
  r.offered s.session.world.network a &&
    (r.access s.session.world.network a && fits s.book (r.demand a))

/-- The resource controller set must be exactly the set of controllers
of demanded keys. This restricted adapter assumes every controller role
of this contract is a stock-resource role. Other institutions remain separate. -/
def controllerSet (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (a : Act) : Bool :=
  sameMembers (r.contract.derive s.session.world.network a).controllers
    ((r.demand a).map r.catalog.controller)

def allowed (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act) : Bool :=
  r.actual s q.action &&
    (r.controllerSet s q.action &&
      ((r.demand q.action).all (r.keyPermit s.session.world.network q.action) &&
        r.contract.kernel.allowed s.session q))

theorem allowed_actual (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (h : r.allowed s q = true) : r.actual s q.action = true :=
  (Bool.and_eq_true_iff.mp h).1

theorem allowed_fits (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (h : r.allowed s q = true) : fits s.book (r.demand q.action) = true :=
  (Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp (r.allowed_actual s q h)).2).2

theorem allowed_kernel (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (h : r.allowed s q = true) : r.contract.kernel.allowed s.session q = true :=
  (Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp h).2).2).2

theorem allowed_controller_set (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (h : r.allowed s q = true) :
    ((∀ i ∈ (r.contract.derive s.session.world.network q.action).controllers,
      i ∈ (r.demand q.action).map r.catalog.controller) ∧
    (∀ i ∈ (r.demand q.action).map r.catalog.controller,
      i ∈ (r.contract.derive s.session.world.network q.action).controllers)) :=
  (sameMembers_iff _ _).mp (Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp h).2).1

theorem key_denial_blocks (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (k : Key) (member : k ∈ r.demand q.action)
    (denied : r.keyPermit s.session.world.network q.action k = false) :
    r.allowed s q = false := by
  cases h : r.allowed s q with
  | false => rfl
  | true =>
    have all := (Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp h).2).2).1
    have yes := List.all_eq_true.mp all k member
    exact False.elim (Bool.noConfusion (denied.symm.trans yes))

omit [DecidableEq Agent] [DecidableEq Scope] in
/-- Same contextual conditions and a larger stock imply no loss of
structural availability, not a causal intervention or choice prediction. -/
theorem actual_more_stock (r : Rules Agent Role Group Scope Act Key)
    (s t : State Agent Role Group Scope Act Key) (a : Act)
    (same : s.session.world.network = t.session.world.network)
    (more : ∀ k, s.book.remaining k ≤ t.book.remaining k)
    (h : r.actual s a = true) : r.actual t a = true := by
  have parts := Bool.and_eq_true_iff.mp h
  have tail := Bool.and_eq_true_iff.mp parts.2
  unfold actual
  rw [← same]
  exact Bool.and_eq_true_iff.mpr ⟨parts.1, Bool.and_eq_true_iff.mpr
    ⟨tail.1, fits_mono s.book t.book _ more tail.2⟩⟩

/-- Guarded atomic debit and receipt. Revalidate at execution against
current stock and the existing SR1 authorization kernel. -/
def attempt (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act) :
    State Agent Role Group Scope Act Key :=
  if r.allowed s q then ⟨r.contract.kernel.attempt s.session q, debit s.book (r.demand q.action)⟩
  else s

theorem blocked_stutters (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (h : r.allowed s q = false) : r.attempt s q = s := by simp [attempt, h]

theorem attempt_balanced (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (supply : Key → Nat) (balance : s.book.Balanced supply) :
    (r.attempt s q).book.Balanced supply := by
  by_cases h : r.allowed s q = true
  · simpa [attempt, h] using debit_balanced s.book (r.demand q.action) supply balance
      (r.allowed_fits s q h)
  · simp [attempt, h, balance]

theorem attempt_auth_unchanged (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act) :
    (r.attempt s q).session.auth = s.session.auth := by
  by_cases h : r.allowed s q = true
  · simp [attempt, h, RelationalKernel.attempt_auth_unchanged]
  · simp [attempt, h]

/-- A queue is a list of submitted voluntary proposals or abstentions.
Order is a declared input, not a welfare or stability rule. -/
def run (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) : List (Option (Request Agent Scope Act)) →
      State Agent Role Group Scope Act Key
  | [] => s
  | none :: rest => r.run s rest
  | some q :: rest => r.run (r.attempt s q) rest

theorem run_balanced (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (qs : List (Option (Request Agent Scope Act)))
    (supply : Key → Nat) (balance : s.book.Balanced supply) :
    (r.run s qs).book.Balanced supply := by
  induction qs generalizing s with
  | nil => exact balance
  | cons q rest ih =>
    cases q with
    | none => exact ih s balance
    | some q => exact ih (r.attempt s q) (r.attempt_balanced s q supply balance)

theorem abstain_stutters (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) : r.run s [none] = s := rfl

end Rules

/-- Control is a separate event port: no capacity or institutional gate
can block a valid owner revocation. No promise of physical exit. -/
def control [DecidableEq Agent] [DecidableEq Scope]
    (s : State Agent Role Group Scope Act Key) (actor : Option Agent)
    (e : ConsentEvent Agent Scope) : State Agent Role Group Scope Act Key :=
  { s with session := SocialRoles.control s.session actor e }

theorem control_book_unchanged [DecidableEq Agent] [DecidableEq Scope]
    (s : State Agent Role Group Scope Act Key) (actor : Option Agent)
    (e : ConsentEvent Agent Scope) : (control s actor e).book = s.book := rfl

theorem revoke_blocks [DecidableEq Agent] [DecidableEq Scope] [DecidableEq Key]
    (r : Rules Agent Role Group Scope Act Key) (s : State Agent Role Group Scope Act Key)
    (q : Request Agent Scope Act) (i : Agent)
    (needed : i ∈ (r.contract.derive s.session.world.network q.action).required) :
    r.allowed (control s (some i) (.revoke i (r.contract.scopeFor s.session.world.network q.action))) q =
      false := by
  cases h : r.allowed (control s (some i)
      (.revoke i (r.contract.scopeFor s.session.world.network q.action))) q with
  | false => rfl
  | true =>
    have yes := r.allowed_kernel _ q h
    have no := SocialRoles.revoke_blocks_current r.contract s.session q i needed
    exact False.elim (Bool.noConfusion (no.symm.trans yes))

/-- One explicit deterministic choice rule, applied to a fixed ordered
menu. The outside choice is always allowed; no universal ranking assumed. -/
def choose (available : Act → Bool) : List Act → Option Act
  | [] => none
  | a :: rest => if available a then some a else choose available rest

def select (engage : Bool) (available : Act → Bool) (menu : List Act) : Option Act :=
  if engage then choose available menu else none

theorem choose_equal (a b : Act → Bool) (menu : List Act)
    (same : ∀ x ∈ menu, a x = b x) : choose a menu = choose b menu := by
  induction menu with
  | nil => rfl
  | cons x xs ih =>
    have head := same x List.mem_cons_self
    have tail := ih (fun y hy => same y (List.mem_cons_of_mem x hy))
    simp [choose, head, tail]

theorem select_equal (engage : Bool) (a b : Act → Bool) (menu : List Act)
    (same : ∀ x ∈ menu, a x = b x) :
    select engage a menu = select engage b menu := by
  cases engage <;> simp [select, choose_equal a b menu same]

theorem select_abstains (available : Act → Bool) (menu : List Act) :
    select false available menu = none := rfl

theorem select_empty (engage : Bool) (available : Act → Bool) :
    select engage available [] = none := by cases engage <;> rfl

/-- Individual feasibility need not imply joint feasibility. Repeated
demands on a shared credit must be counted, not deduplicated. -/
theorem one_credit_not_two :
    fits (initial (fun _ : Unit => 1)) [()] = true ∧
      fits (initial (fun _ : Unit => 1)) [(), ()] = false := by decide

theorem fixed_order_menu_changes :
    choose (fun _ : Bool => true) [true, false] = some true ∧
      choose (fun a : Bool => !a) [true, false] = some false := by decide

theorem same_edges_different_order :
    choose (fun _ : Bool => true) [true, false] = some true ∧
      choose (fun _ : Bool => true) [false, true] = some false := by decide

/-- Two goals can each be reached with one credit, but replacement closure
fails. This is a restricted counterexample to dropping FC01's hypothesis. -/
def creditProfile (p : Bool → Bool) : Prop := ¬ (p false = true ∧ p true = true)

theorem credit_individual_not_joint :
    (∀ i : Bool, Capabilities.CanAchieve creditProfile i (fun x => x = true)) ∧
    ¬ (∃ p, creditProfile p ∧ ∀ i, p i = true) := by
  constructor
  · intro i
    cases i with
    | false => exact ⟨fun j => !j, by simp [creditProfile], rfl⟩
    | true => exact ⟨fun j => j, by simp [creditProfile], rfl⟩
  · rintro ⟨p, feasible, goals⟩
    exact feasible ⟨goals false, goals true⟩

set_option genCtorIdx false in
/-- One serialized event stream. Supply is explicit, not inferred from
resource ownership; administrative updates cannot directly change stock. -/
inductive Event (Agent : Type u) (Role : Type v) (Group : Type w)
    (Scope : Type s) (Act : Type a) (Key : Type k) where
  | proposal (request : Request Agent Scope Act)
  | abstain
  | consent (actor : Option Agent) (event : ConsentEvent Agent Scope)
  | supply (actor : Option Agent) (key : Key) (incoming : Bool) (amount : Nat)
  | admin (actor : Option Agent) (edit : Edit Agent Role Group)

namespace Rules
variable {Agent : Type u} {Role : Type v} {Group : Type w} {Scope : Type s}
    {Act : Type a} {Key : Type k}
variable [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    [DecidableEq Scope] [DecidableEq Key]

def advance (r : Rules Agent Role Group Scope Act Key)
    (adminPermit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (supplyPermit : Network Agent Role Group → Agent → Key → Bool → Nat → Bool)
    (s : State Agent Role Group Scope Act Key) :
    Event Agent Role Group Scope Act Key → State Agent Role Group Scope Act Key
  | .proposal q => r.attempt s q
  | .abstain => s
  | .consent actor event => control s actor event
  | .supply actor key incoming amount =>
      { s with book := flow r.catalog (supplyPermit s.session.world.network)
        s.book actor key incoming amount }
  | .admin actor edit => { s with session := roleUpdate adminPermit s.session actor edit }

theorem advance_balanced (r : Rules Agent Role Group Scope Act Key)
    (adminPermit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (supplyPermit : Network Agent Role Group → Agent → Key → Bool → Nat → Bool)
    (s : State Agent Role Group Scope Act Key) (e : Event Agent Role Group Scope Act Key)
    (supply : Key → Nat) (balance : s.book.Balanced supply) :
    (r.advance adminPermit supplyPermit s e).book.Balanced supply := by
  cases e with
  | proposal q => exact r.attempt_balanced s q supply balance
  | abstain => exact balance
  | consent actor event => exact balance
  | supply actor key incoming amount =>
    exact flow_balanced r.catalog (supplyPermit s.session.world.network)
      s.book actor key incoming amount supply balance
  | admin actor edit => exact balance

def runEvents (r : Rules Agent Role Group Scope Act Key)
    (adminPermit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (supplyPermit : Network Agent Role Group → Agent → Key → Bool → Nat → Bool)
    (s : State Agent Role Group Scope Act Key) :
    List (Event Agent Role Group Scope Act Key) → State Agent Role Group Scope Act Key
  | [] => s
  | e :: es => r.runEvents adminPermit supplyPermit (r.advance adminPermit supplyPermit s e) es

theorem runEvents_balanced (r : Rules Agent Role Group Scope Act Key)
    (adminPermit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (supplyPermit : Network Agent Role Group → Agent → Key → Bool → Nat → Bool)
    (s : State Agent Role Group Scope Act Key) (es : List (Event Agent Role Group Scope Act Key))
    (supply : Key → Nat) (balance : s.book.Balanced supply) :
    (r.runEvents adminPermit supplyPermit s es).book.Balanced supply := by
  induction es generalizing s with
  | nil => exact balance
  | cons e es ih =>
    exact ih _ (r.advance_balanced adminPermit supplyPermit s e supply balance)

theorem supply_preserves_session (r : Rules Agent Role Group Scope Act Key)
    (adminPermit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (supplyPermit : Network Agent Role Group → Agent → Key → Bool → Nat → Bool)
    (s : State Agent Role Group Scope Act Key) (actor : Option Agent) (key : Key)
    (incoming : Bool) (amount : Nat) :
    (r.advance adminPermit supplyPermit s (.supply actor key incoming amount)).session =
      s.session := rfl

theorem admin_preserves_book (r : Rules Agent Role Group Scope Act Key)
    (adminPermit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (supplyPermit : Network Agent Role Group → Agent → Key → Bool → Nat → Bool)
    (s : State Agent Role Group Scope Act Key) (actor : Option Agent) (edit : Edit Agent Role Group) :
    (r.advance adminPermit supplyPermit s (.admin actor edit)).book = s.book := rfl

end Rules

theorem used_bound (b : Book Key) (supply : Key → Nat) (h : b.Balanced supply) (k : Key) :
    b.used k ≤ supply k + b.inflow k := by
  have eq := h k
  omega

theorem debit_other_key [DecidableEq Key] (b : Book Key) (xs : List Key) (k : Key)
    (absent : k ∉ xs) :
    (debit b xs).remaining k = b.remaining k ∧ (debit b xs).used k = b.used k := by
  simp [debit, need_absent k xs absent]

end FRT.Continuation.ResourceAllocation
