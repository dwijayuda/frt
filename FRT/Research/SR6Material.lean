import FRT.Research.LifecycleMaterial

namespace FRT.Continuation.SR6.Material

open FRT.Continuation
abbrev Old := Lifecycle.Material.State
abbrev Key := Nat × Nat
abbrev Network := SocialRoles.Network Nat Nat Nat
abbrev Request := SocialRoles.Request Nat Key Key

/-- A versioned, trusted bundle template. Direct recipients and additional
    rights-holders are distinct from stakeholders, observers and beneficiaries.
    A changed contract needs a new incarnation; this adapter keeps its catalog
    fixed across a trace. Unknown keys and inconsistent templates fail closed. -/
structure Template where
  version : Nat
  actor : Nat
  recipients : List Nat
  rights : List Nat
  stakeholders : List Nat
  beneficiaries : List Nat
  institutions : List Nat
  observers : List Nat
  demand : List Nat
  deriving Inhabited

def Template.principals (t : Template) : List Nat :=
  t.actor :: (t.recipients ++ t.rights)

set_option genCtorIdx false in
/-- Commitments are declared inputs to deliberation, not authority. -/
inductive CommitmentStatus where
  | openClaim | performed | released | contested | unknown

structure Commitment where
  holder : Nat
  claimants : List Nat
  scope : Key
  content : Nat
  fromTime : Nat
  untilTime : Nat
  condition : Bool
  status : CommitmentStatus

def Commitment.liveAt (c : Commitment) (time : Nat) : Bool :=
  c.condition && decide (c.fromTime ≤ time ∧ time ≤ c.untilTime) &&
    (match c.status with | .openClaim => true | _ => false)

structure State where
  old : Old
  grants : Nat → Key → Bool
  receipts : List (SocialRoles.Receipt Nat Key)
  commitments : List Commitment

structure Config where
  old : Lifecycle.Material.Config
  lookup : Nat → Option Template
  knownAgent : Nat → Bool
  knownResource : Nat → Bool
  /-- Current network and actual book/state are checked at every execution;
      the pinned version and rights template cannot be changed by a request. -/
  structural : Old → Key → Bool
  willing : Network → Nat → Key → Bool
  controllerPermit : Network → Key → Nat → Bool
  institutionPermit : Network → Key → Nat → Bool
  keyPermit : Network → Key → Nat → Bool
  offered : Network → Key → Bool
  access : Network → Key → Bool
  /-- Separate current institutional/controller supply authority; defaults to denial. -/
  flowPermit : Old → Nat → Nat → Bool → Nat → Bool := fun _ _ _ _ _ => false

def template (c : Config) (k : Key) : Template :=
  (c.lookup k.1).getD default

def known (c : Config) (k : Key) : Bool :=
  match c.lookup k.1 with
  | none => false
  | some t =>
    (t.version == k.2) && !t.recipients.isEmpty &&
      decide (t.recipients.Nodup) &&
      !(t.recipients.contains t.actor) &&
      (t.principals ++ t.stakeholders ++ t.beneficiaries ++ t.institutions ++
        t.observers ++ t.demand.map c.old.resources.controller).all c.knownAgent &&
      t.demand.all c.knownResource

def footprint (c : Config) (k : Key) : SocialRoles.Footprint Nat :=
  let t := template c k
  ⟨t.stakeholders,t.principals,t.demand.map c.old.resources.controller,
    t.institutions,[t.actor],t.observers⟩

def auth (s : State) : Authorization Nat Key :=
  ⟨s.old.life.auth.active,s.grants⟩

def view (s : State) : ResourceAllocation.State Nat Nat Nat Key Key Nat :=
  ⟨⟨⟨s.old.life.core.network,s.receipts⟩,auth s⟩,s.old.life.core.book⟩

def rules (c : Config) (s : State) : ResourceAllocation.Rules Nat Nat Nat Key Key Nat where
  contract := {
    derive := fun _ k => footprint c k
    scopeFor := fun _ k => k
    feasible := fun _ k => known c k && c.structural s.old k
    willing := c.willing
    controllerPermit := c.controllerPermit
    institutionPermit := c.institutionPermit }
  catalog := c.old.resources
  demand := fun k => (template c k).demand
  offered := c.offered
  access := c.access
  perceived := fun _ _ => false
  keyPermit := c.keyPermit

def allowed (c : Config) (s : State) (q : Request) : Bool :=
  (rules c s).allowed (view s) q

/-- SR2 is the sole debit authority, SR1 the sole joint receipt authority.
    No implicit splitting or retry: one bundle either delivers all declared
    preparation to direct recipients or stutters. Preparation is not achievement. -/
def attempt (c : Config) (s : State) (q : Request) : State :=
  if allowed c s q then
    let next := (rules c s).attempt (view s) q
    let core := {s.old.life.core with book := next.book}
    let nextOld : Old := {s.old with
      life := {s.old.life with core := core}
      delivered := fun i => decide (i ∈ (template c q.action).recipients) || s.old.delivered i}
    {s with old := nextOld, receipts := next.session.world.receipts}
  else s

theorem denied_stutters (c : Config) (s : State) (q : Request)
    (h : allowed c s q = false) : attempt c s q = s := by simp [attempt,h]

theorem allowed_kernel (c : Config) (s : State) (q : Request)
    (h : allowed c s q = true) :
    (rules c s).contract.kernel.allowed (view s).session q = true :=
  (rules c s).allowed_kernel (view s) q h

theorem allowed_footprint (c : Config) (s : State) (q : Request)
    (h : allowed c s q = true) :
    ((∀ i ∈ q.claimed, i ∈ (footprint c q.action).required) ∧
      (∀ i ∈ (footprint c q.action).required, i ∈ q.claimed)) ∧
      q.scope = q.action :=
  (rules c s).contract.allowed_exact (view s).session q (allowed_kernel c s q h)

theorem allowed_current (c : Config) (s : State) (q : Request)
    (h : allowed c s q = true) :
    known c q.action = true ∧ c.structural s.old q.action = true := by
  have k := ((rules c s).contract.kernel.allowed_iff (view s).session q).mp
    (allowed_kernel c s q h)
  have g : (rules c s).contract.gate (view s).session.world q = true := k.2.1
  have tail := (Bool.and_eq_true_iff.mp g).2
  have rest := (Bool.and_eq_true_iff.mp tail).2
  exact Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp rest).1

theorem allowed_capacity (c : Config) (s : State) (q : Request)
    (h : allowed c s q = true) (k : Nat) :
    ResourceAllocation.need k (template c q.action).demand ≤ s.old.life.core.book.remaining k :=
  (ResourceAllocation.fits_iff _ _).mp ((rules c s).allowed_fits (view s) q h) k

theorem missing_blocks (c : Config) (s : State) (q : Request) (i : Nat)
    (needed : i ∈ (footprint c q.action).required) (missing : i ∉ q.claimed) :
    attempt c s q = s := by
  cases h : allowed c s q with
  | false => exact denied_stutters c s q h
  | true => exact False.elim (missing ((allowed_footprint c s q h).1.2 i needed))

theorem excess_blocks (c : Config) (s : State) (q : Request) (i : Nat)
    (extra : i ∈ q.claimed) (unneeded : i ∉ (footprint c q.action).required) :
    attempt c s q = s := by
  cases h : allowed c s q with
  | false => exact denied_stutters c s q h
  | true => exact False.elim (unneeded ((allowed_footprint c s q h).1.1 i extra))

theorem unknown_blocks (c : Config) (s : State) (q : Request)
    (bad : known c q.action = false) : attempt c s q = s := by
  cases h : allowed c s q with
  | false => exact denied_stutters c s q h
  | true => exact False.elim (Bool.noConfusion (bad.symm.trans (allowed_current c s q h).1))

theorem stale_scope_blocks (c : Config) (s : State) (q : Request)
    (bad : q.scope ≠ q.action) : attempt c s q = s := by
  cases h : allowed c s q with
  | false => exact denied_stutters c s q h
  | true => exact False.elim (bad (allowed_footprint c s q h).2)

theorem unauthenticated_blocks (c : Config) (s : State) (q : Request)
    (bad : q.actor = none) : attempt c s q = s := by
  cases h : allowed c s q with
  | false => exact denied_stutters c s q h
  | true =>
    have no := (rules c s).contract.unauthenticated_blocks (view s).session q bad
    exact False.elim (Bool.noConfusion (no.symm.trans (allowed_kernel c s q h)))

theorem grant_blocks (c : Config) (s : State) (q : Request) (i : Nat)
    (needed : i ∈ (footprint c q.action).required)
    (denied : s.grants i q.action = false) : attempt c s q = s := by
  cases h : allowed c s q with
  | false => exact denied_stutters c s q h
  | true =>
    have no := (rules c s).contract.actual_denial_blocks (view s).session q i needed denied
    exact False.elim (Bool.noConfusion (no.symm.trans (allowed_kernel c s q h)))

theorem refusal_blocks (c : Config) (s : State) (q : Request) (i : Nat)
    (needed : i ∈ (footprint c q.action).required)
    (denied : c.willing s.old.life.core.network i q.action = false) : attempt c s q = s := by
  cases h : allowed c s q with
  | false => exact denied_stutters c s q h
  | true =>
    have member := (allowed_footprint c s q h).1.2 i needed
    have no := (rules c s).contract.kernel.refusal_blocks (view s).session q member denied
    exact False.elim (Bool.noConfusion (no.symm.trans (allowed_kernel c s q h)))

theorem key_denial_blocks (c : Config) (s : State) (q : Request) (k : Nat)
    (needed : k ∈ (template c q.action).demand)
    (denied : c.keyPermit s.old.life.core.network q.action k = false) : attempt c s q = s :=
  denied_stutters c s q ((rules c s).key_denial_blocks (view s) q k needed denied)

theorem capacity_blocks (c : Config) (s : State) (q : Request) (k : Nat)
    (bad : s.old.life.core.book.remaining k < ResourceAllocation.need k (template c q.action).demand) :
    attempt c s q = s := by
  cases h : allowed c s q with
  | false => exact denied_stutters c s q h
  | true => exact False.elim (Nat.not_le_of_lt bad (allowed_capacity c s q h k))

theorem attempt_balanced (c : Config) (s : State) (q : Request)
    (supply : Nat → Nat) (h : s.old.life.core.book.Balanced supply) :
    (attempt c s q).old.life.core.book.Balanced supply := by
  by_cases yes : allowed c s q = true
  · simpa [attempt,yes] using (rules c s).attempt_balanced (view s) q supply h
  · simpa [attempt,yes] using h

theorem support_not_achievement (c : Config) (s : State) (q : Request) :
    (attempt c s q).old.life.core.projects = s.old.life.core.projects := by
  by_cases h : allowed c s q = true <;> simp [attempt,h]

theorem episode_frame (c : Config) (s : State) (q : Request) :
    (attempt c s q).old.life.core.episodes = s.old.life.core.episodes := by
  by_cases h : allowed c s q = true <;> simp [attempt,h]

theorem attempt_frame (c : Config) (s : State) (q : Request) :
    (attempt c s q).old.life.auth = s.old.life.auth ∧
    (attempt c s q).old.independent = s.old.independent ∧
    (attempt c s q).old.life.core.network = s.old.life.core.network ∧
    (attempt c s q).old.life.core.duties = s.old.life.core.duties ∧
    (attempt c s q).old.receipts = s.old.receipts ∧
    (attempt c s q).grants = s.grants ∧
    (attempt c s q).commitments = s.commitments := by
  by_cases h : allowed c s q = true <;> simp [attempt,h]

theorem delivers_all (c : Config) (s : State) (q : Request) (i : Nat)
    (admitted : allowed c s q = true)
    (recipient : i ∈ (template c q.action).recipients) :
    (attempt c s q).old.delivered i = true := by
  simp [attempt,admitted,recipient]

theorem delivery_other (c : Config) (s : State) (q : Request) (i : Nat)
    (other : i ∉ (template c q.action).recipients) :
    (attempt c s q).old.delivered i = s.old.delivered i := by
  by_cases h : allowed c s q = true
  · simp [attempt,h,other]
  · simp [attempt,h]

def observe (s : State) (i : Nat) : List Key :=
  s.receipts.filterMap (fun r => r.visible i)

theorem receipt_hidden (r : SocialRoles.Receipt Nat Key) (i : Nat)
    (denied : i ∉ r.audience) : r.visible i = none :=
  SocialRoles.receipt_hidden r i denied

/-- Explicit owner control, scoped to a known version and a derived principal.
    It deliberately does not consult material, institution or willingness guards.
    Revocation is unconditional on active status; grant uses inherited active check. -/
def control (c : Config) (s : State) (actor : Option Nat) (k : Key) (grant : Bool) : State :=
  match actor with
  | none => s
  | some i =>
    if known c k = true ∧ i ∈ (footprint c k).required then
      let next := if grant then (auth s).grant i k else (auth s).revoke i k
      {s with grants := next.granted}
    else s

theorem owner_revoke (c : Config) (s : State) (k : Key) (i : Nat)
    (current : known c k = true) (member : i ∈ (footprint c k).required) :
    (control c s (some i) k false).grants i k = false := by
  simp [control,current,member,auth,Authorization.revoke]

theorem control_old_frame (c : Config) (s : State) (a : Option Nat) (k : Key) (b : Bool) :
    (control c s a k b).old = s.old := by
  cases a with
  | none => rfl
  | some i => simp only [control]; split <;> rfl

theorem control_unknown (c : Config) (s : State) (a : Option Nat) (k : Key)
    (grant : Bool) (bad : known c k = false) : control c s a k grant = s := by
  cases a <;> simp [control,bad]

theorem control_outsider (c : Config) (s : State) (i : Nat) (k : Key)
    (grant : Bool) (bad : i ∉ (footprint c k).required) :
    control c s (some i) k grant = s := by simp [control,bad]

theorem revoke_other_scope (c : Config) (s : State) (i j : Nat) (k l : Key)
    (different : l ≠ k) :
    (control c s (some i) k false).grants j l = s.grants j l := by
  by_cases yes : known c k = true ∧ i ∈ (footprint c k).required
  · simp [control,yes,auth,Authorization.revoke,different]
  · simp [control,yes]

abbrev Permit := Nat → SocialRoles.Edit Nat Nat Nat → Bool

/-- Legacy effects are exactly the inherited interpreter, on the shared book,
    episodes and projects. Only a new bundle changes the new receipt/delivery port. -/
def legacy (c : Config) (permit : Permit) (s : State) (e : Lifecycle.Material.BatchEvent) : State :=
  {s with old := Lifecycle.Material.execute c.old permit s.old e}

theorem legacy_exact (c : Config) (p : Permit) (s : State) (e : Lifecycle.Material.BatchEvent) :
    (legacy c p s e).old = Lifecycle.Material.execute c.old p s.old e := rfl

theorem legacy_new_frame (c : Config) (p : Permit) (s : State) (e : Lifecycle.Material.BatchEvent) :
    (legacy c p s e).grants = s.grants ∧
    (legacy c p s e).receipts = s.receipts ∧
    (legacy c p s e).commitments = s.commitments := ⟨rfl,rfl,rfl⟩

/-- Independent external supply changes. The trusted config supplies current
    authority, not the requesting event, recipient or a reason account.
    Resource flow is a ledger event, not consent withdrawal or help delivery. -/
def flowReady (c : Config) (s : State) (actor : Option Nat) (k : Nat)
    (incoming : Bool) (n : Nat) : Bool :=
  match actor with
  | none => false
  | some i =>
    c.knownResource k && c.knownAgent i && s.old.life.auth.active i &&
      decide (i = c.old.resources.controller k) &&
      c.flowPermit s.old i k incoming n &&
      (incoming || decide (n ≤ s.old.life.core.book.remaining k))

def resourceFlow (c : Config) (s : State) (actor : Option Nat) (k : Nat)
    (incoming : Bool) (n : Nat) : State :=
  if flowReady c s actor k incoming n then
    let book := ResourceAllocation.flow c.old.resources (c.flowPermit s.old)
      s.old.life.core.book actor k incoming n
    let core := {s.old.life.core with book := book}
    {s with old := {s.old with life := {s.old.life with core := core}}}
  else s

theorem resourceFlow_denied (c : Config) (s : State) (actor : Option Nat) (k : Nat)
    (incoming : Bool) (n : Nat) (denied : flowReady c s actor k incoming n = false) :
    resourceFlow c s actor k incoming n = s := by
  simp [resourceFlow,denied]

theorem resourceFlow_unknown (c : Config) (s : State) (actor : Option Nat) (k : Nat)
    (incoming : Bool) (n : Nat) (bad : c.knownResource k = false) :
    resourceFlow c s actor k incoming n = s := by
  cases actor <;> simp [resourceFlow,flowReady,bad]

theorem resourceFlow_wrong_controller (c : Config) (s : State) (i k : Nat)
    (incoming : Bool) (n : Nat) (bad : i ≠ c.old.resources.controller k) :
    resourceFlow c s (some i) k incoming n = s := by
  simp [resourceFlow,flowReady,bad]

theorem resourceFlow_inactive (c : Config) (s : State) (i k : Nat)
    (incoming : Bool) (n : Nat) (bad : s.old.life.auth.active i = false) :
    resourceFlow c s (some i) k incoming n = s := by
  simp [resourceFlow,flowReady,bad]

theorem resourceFlow_unpermitted (c : Config) (s : State) (i k : Nat)
    (incoming : Bool) (n : Nat) (bad : c.flowPermit s.old i k incoming n = false) :
    resourceFlow c s (some i) k incoming n = s := by
  simp [resourceFlow,flowReady,bad]

theorem resourceFlow_excess (c : Config) (s : State) (i k n : Nat)
    (bad : s.old.life.core.book.remaining k < n) :
    resourceFlow c s (some i) k false n = s := by
  have no : ¬ n ≤ s.old.life.core.book.remaining k := Nat.not_le_of_lt bad
  simp [resourceFlow,flowReady,no]

theorem resourceFlow_book (c : Config) (s : State) (actor : Option Nat) (k : Nat)
    (incoming : Bool) (n : Nat) (yes : flowReady c s actor k incoming n = true) :
    (resourceFlow c s actor k incoming n).old.life.core.book =
      ResourceAllocation.flow c.old.resources (c.flowPermit s.old)
        s.old.life.core.book actor k incoming n := by
  simp [resourceFlow,yes]

theorem resourceFlow_balanced (c : Config) (s : State) (actor : Option Nat) (k : Nat)
    (incoming : Bool) (n : Nat) (supply : Nat → Nat)
    (good : s.old.life.core.book.Balanced supply) :
    (resourceFlow c s actor k incoming n).old.life.core.book.Balanced supply := by
  by_cases yes : flowReady c s actor k incoming n = true
  · rw [resourceFlow_book c s actor k incoming n yes]
    exact ResourceAllocation.flow_balanced c.old.resources (c.flowPermit s.old)
      s.old.life.core.book actor k incoming n supply good
  · simpa [resourceFlow,yes] using good

theorem resourceFlow_episode_frame (c : Config) (s : State) (actor : Option Nat)
    (k : Nat) (incoming : Bool) (n : Nat) :
    (resourceFlow c s actor k incoming n).old.life.core.episodes = s.old.life.core.episodes := by
  by_cases h : flowReady c s actor k incoming n = true <;> simp [resourceFlow,h]

/-- No permission, relation, commitment, achievement or receipt effect. -/
theorem resourceFlow_frame (c : Config) (s : State) (actor : Option Nat) (k : Nat)
    (incoming : Bool) (n : Nat) :
    let t := resourceFlow c s actor k incoming n
    t.old.life.auth = s.old.life.auth ∧ t.old.independent = s.old.independent ∧
      t.old.life.core.network = s.old.life.core.network ∧ t.old.life.core.duties = s.old.life.core.duties ∧
      t.old.life.core.projects = s.old.life.core.projects ∧ t.old.delivered = s.old.delivered ∧
      t.old.receipts = s.old.receipts ∧ t.receipts = s.receipts ∧
      t.grants = s.grants ∧ t.commitments = s.commitments := by
  by_cases h : flowReady c s actor k incoming n = true <;> simp [resourceFlow,h]

set_option genCtorIdx false in
inductive Event where
  | old (e : Lifecycle.Material.BatchEvent)
  | bundle (request : Request)
  | revoke (actor : Option Nat) (k : Key)
  | offer (request : Request)
  | flow (actor : Option Nat) (k : Nat) (incoming : Bool) (amount : Nat)
  | abstain

def withdrawal : Event → Bool
  | .old e => Lifecycle.Material.withdrawal e
  | .revoke _ _ => true
  | _ => false

def execute (c : Config) (p : Permit) (s : State) : Event → State
  | .old e => legacy c p s e
  | .bundle q => attempt c s q
  | .revoke i k => control c s i k false
  | .offer _ => s
  | .flow actor k incoming n => resourceFlow c s actor k incoming n
  | .abstain => s

def batch (c : Config) (p : Permit) (s : State) (es : List Event) : State :=
  (es.filter (fun e => !withdrawal e)).foldl (execute c p)
    ((es.filter withdrawal).foldl (execute c p) s)

theorem revoke_recheck (c : Config) (p : Permit) (s : State) (q : Request) (i : Nat)
    (current : known c q.action = true) (member : i ∈ (footprint c q.action).required) :
    batch c p s [.bundle q,.revoke (some i) q.action] =
      control c s (some i) q.action false := by
  change attempt c (control c s (some i) q.action false) q = _
  exact grant_blocks c _ q i member (owner_revoke c s q.action i current member)

theorem execute_balanced (c : Config) (p : Permit) (s : State) (e : Event)
    (supply : Nat → Nat) (good : s.old.life.core.book.Balanced supply) :
    (execute c p s e).old.life.core.book.Balanced supply := by
  cases e with
  | old e => exact Lifecycle.Material.execute_balanced c.old p s.old e supply good
  | bundle q => exact attempt_balanced c s q supply good
  | revoke i k =>
    change (control c s i k false).old.life.core.book.Balanced supply
    rw [control_old_frame]
    exact good
  | offer _ => exact good
  | flow actor k incoming n => exact resourceFlow_balanced c s actor k incoming n supply good
  | abstain => exact good

theorem list_balanced (c : Config) (p : Permit) (s : State) (es : List Event)
    (supply : Nat → Nat) (good : s.old.life.core.book.Balanced supply) :
    (es.foldl (execute c p) s).old.life.core.book.Balanced supply := by
  induction es generalizing s with
  | nil => exact good
  | cons e es ih => exact ih (execute c p s e) (execute_balanced c p s e supply good)

theorem batch_balanced (c : Config) (p : Permit) (s : State) (es : List Event)
    (supply : Nat → Nat) (good : s.old.life.core.book.Balanced supply) :
    (batch c p s es).old.life.core.book.Balanced supply :=
  list_balanced c p _ _ supply (list_balanced c p s _ supply good)

theorem execute_exclusive (c : Config) (p : Permit) (s : State) (e : Event)
    (good : Lifecycle.ExclusiveOK c.old.catalog s.old.life.core) :
    Lifecycle.ExclusiveOK c.old.catalog (execute c p s e).old.life.core := by
  cases e with
  | old e => exact Lifecycle.Material.execute_exclusive c.old p s.old e good
  | bundle q =>
    change Lifecycle.ExclusiveOK c.old.catalog (attempt c s q).old.life.core
    simpa only [Lifecycle.ExclusiveOK,episode_frame] using good
  | revoke i k =>
    change Lifecycle.ExclusiveOK c.old.catalog (control c s i k false).old.life.core
    rw [control_old_frame]
    exact good
  | offer _ => exact good
  | flow actor k incoming n =>
    change Lifecycle.ExclusiveOK c.old.catalog (resourceFlow c s actor k incoming n).old.life.core
    simpa only [Lifecycle.ExclusiveOK,resourceFlow_episode_frame] using good
  | abstain => exact good

theorem list_exclusive (c : Config) (p : Permit) (s : State) (es : List Event)
    (good : Lifecycle.ExclusiveOK c.old.catalog s.old.life.core) :
    Lifecycle.ExclusiveOK c.old.catalog (es.foldl (execute c p) s).old.life.core := by
  induction es generalizing s with
  | nil => exact good
  | cons e es ih => exact ih (execute c p s e) (execute_exclusive c p s e good)

theorem batch_exclusive (c : Config) (p : Permit) (s : State) (es : List Event)
    (good : Lifecycle.ExclusiveOK c.old.catalog s.old.life.core) :
    Lifecycle.ExclusiveOK c.old.catalog (batch c p s es).old.life.core :=
  list_exclusive c p _ _ (list_exclusive c p s _ good)

theorem legacy_fold (c : Config) (p : Permit) (s : State)
    (es : List Lifecycle.Material.BatchEvent) :
    ((es.map Event.old).foldl (execute c p) s).old =
      es.foldl (Lifecycle.Material.execute c.old p) s.old := by
  induction es generalizing s with
  | nil => rfl
  | cons e es ih => exact ih (legacy c p s e)

theorem legacy_filter (es : List Lifecycle.Material.BatchEvent)
    (f : Event → Bool) :
    (es.map Event.old).filter f =
      (es.filter (fun e => f (.old e))).map Event.old := by
  induction es with
  | nil => rfl
  | cons e es ih =>
    simp only [List.map_cons,List.filter_cons]
    split <;> simp_all

/-- Projection for the entire old event vocabulary, with the same serialization.
    No claim that mixed new and old events commute. -/
theorem legacy_batch (c : Config) (p : Permit) (s : State)
    (es : List Lifecycle.Material.BatchEvent) :
    (batch c p s (es.map Event.old)).old = Lifecycle.Material.runBatch c.old p s.old es := by
  have pos : (es.map Event.old).filter withdrawal =
      (es.filter Lifecycle.Material.withdrawal).map Event.old := by
    exact legacy_filter es withdrawal
  have neg : (es.map Event.old).filter (fun e => !withdrawal e) =
      (es.filter (fun e => !Lifecycle.Material.withdrawal e)).map Event.old := by
    exact legacy_filter es (fun e => !withdrawal e)
  simp only [batch,Lifecycle.Material.runBatch,pos,neg,legacy_fold]

/-- Full inherited guard equivalence with the actual state, not a cached menu. -/
theorem allowed_ports (c : Config) (s : State) (q : Request) :
    allowed c s q = true ↔
      (rules c s).actual (view s) q.action = true ∧
      (rules c s).controllerSet (view s) q.action = true ∧
      (∀ k ∈ (rules c s).demand q.action,
        (rules c s).keyPermit (view s).session.world.network q.action k = true) ∧
      (auth s).Permits (fun i => i ∈ q.claimed) q.scope ∧
      (rules c s).contract.gate (view s).session.world q = true ∧
      (∀ i ∈ q.claimed, c.willing s.old.life.core.network i q.action = true) := by
  simp only [allowed,ResourceAllocation.Rules.allowed,Bool.and_eq_true_iff,
    List.all_eq_true,RelationalKernel.allowed_iff]
  rfl

theorem admitted_receipt (c : Config) (s : State) (q : Request)
    (yes : allowed c s q = true) :
    (attempt c s q).receipts =
      ⟨q.action,(footprint c q.action).observers⟩ :: s.receipts := by
  have kernel := allowed_kernel c s q yes
  have a : (rules c s).allowed (view s) q = true := yes
  simp only [attempt,yes,ite_true,ResourceAllocation.Rules.attempt,a]
  rw [RelationalKernel.attempt_permitted_world _ _ _ kernel] <;> rfl

/-- All checks are computed on the actual current state. The diagnostic
    port is deliberately not an observation/receipt field. -/
def guardChecks (c : Config) (s : State) (q : Request) : List (String × Bool) :=
  let t := template c q.action
  let n := s.old.life.core.network
  let f := footprint c q.action
  [("offered",c.offered n q.action),
   ("access",c.access n q.action),
   ("stock",ResourceAllocation.fits s.old.life.core.book t.demand),
   ("controller-set",(rules c s).controllerSet (view s) q.action),
   ("key-permit",t.demand.all (c.keyPermit n q.action)),
   ("personal",authorized (auth s) q.claimed q.scope),
   ("footprint",SocialRoles.sameMembers q.claimed f.required),
   ("scope",decide (q.scope = q.action)),
   ("initiator",match q.actor with | none => false | some i => decide (i ∈ f.initiators)),
   ("known",known c q.action),
   ("structural",c.structural s.old q.action),
   ("controller",f.controllers.all (c.controllerPermit n q.action)),
   ("institution",f.institutions.all (c.institutionPermit n q.action)),
   ("willing",q.claimed.all (fun i => c.willing n i q.action))]

theorem guard_checks_exact (c : Config) (s : State) (q : Request) :
    (guardChecks c s q).all Prod.snd = allowed c s q := by
  have equiv : (guardChecks c s q).all Prod.snd = true ↔ allowed c s q = true := by
    cases h : q.actor <;>
      simp [guardChecks,allowed,ResourceAllocation.Rules.allowed,
        ResourceAllocation.Rules.actual,RelationalKernel.allowed,SocialRoles.Contract.kernel,
        SocialRoles.Contract.gate,SocialRoles.Contract.validate,view,rules,h,and_assoc]
  cases a : (guardChecks c s q).all Prod.snd <;> cases b : allowed c s q <;> simp_all

def failures (c : Config) (s : State) (q : Request) : List String :=
  ((guardChecks c s q).filter (fun p => !p.2)).map Prod.fst

private theorem no_failed_checks (xs : List (String × Bool)) :
    (((xs.filter (fun p => !p.2)).map Prod.fst).isEmpty) = xs.all Prod.snd := by
  induction xs with
  | nil => rfl
  | cons p ps ih =>
    obtain ⟨name,b⟩ := p
    cases b <;> simp [ih]

theorem failures_exact (c : Config) (s : State) (q : Request) :
    (failures c s q).isEmpty = allowed c s q := by
  unfold failures
  rw [no_failed_checks,guard_checks_exact]

theorem controller_blocks (c : Config) (s : State) (q : Request) (i : Nat)
    (member : i ∈ (footprint c q.action).controllers)
    (no : c.controllerPermit s.old.life.core.network q.action i = false) :
    attempt c s q = s := by
  cases h : allowed c s q with
  | false => exact denied_stutters c s q h
  | true =>
    have denied := (rules c s).contract.controller_denial_blocks (view s).session q i member no
    exact False.elim (Bool.noConfusion (denied.symm.trans (allowed_kernel c s q h)))

theorem institution_blocks (c : Config) (s : State) (q : Request) (i : Nat)
    (member : i ∈ (footprint c q.action).institutions)
    (no : c.institutionPermit s.old.life.core.network q.action i = false) :
    attempt c s q = s := by
  cases h : allowed c s q with
  | false => exact denied_stutters c s q h
  | true =>
    have denied := (rules c s).contract.institution_denial_blocks (view s).session q i member no
    exact False.elim (Bool.noConfusion (denied.symm.trans (allowed_kernel c s q h)))

/-- A personal grant outside the validated principal list is not an extra
    veto. Current structural/stock/controller/institution guards are held
    fixed. No claim about which rights ought to belong in the trusted list. -/
theorem outside_grants_irrelevant (c : Config) (s : State) (q : Request)
    (g : Nat → Key → Bool) (same : ∀ i ∈ q.claimed, g i q.scope = s.grants i q.scope) :
    allowed c {s with grants := g} q = allowed c s q := by
  let r := rules c s
  let w := (view s).session.world
  let a := auth {s with grants := g}
  let b := auth s
  have equivalent := r.contract.grant_irrelevant_outside_list w a b q
    (fun i hi => ⟨rfl,same i hi⟩)
  have eq : r.contract.kernel.allowed ⟨w,a⟩ q =
      r.contract.kernel.allowed ⟨w,b⟩ q := by
    cases h : r.contract.kernel.allowed ⟨w,a⟩ q <;>
      cases j : r.contract.kernel.allowed ⟨w,b⟩ q <;> simp_all
  exact congrArg (fun v =>
    r.actual (view s) q.action &&
      (r.controllerSet (view s) q.action &&
        ((r.demand q.action).all (r.keyPermit w.network q.action) && v))) eq

theorem admitted_debit (c : Config) (s : State) (q : Request)
    (yes : allowed c s q = true) :
    (attempt c s q).old.life.core.book =
      ResourceAllocation.debit s.old.life.core.book (template c q.action).demand := by
  have h : (rules c s).allowed (view s) q = true := yes
  simp only [attempt,yes,ite_true,ResourceAllocation.Rules.attempt,h]
  rfl

theorem offer_inert (c : Config) (p : Permit) (s : State) (q : Request) :
    execute c p s (.offer q) = s := rfl

theorem abstention_inert (c : Config) (p : Permit) (s : State) :
    execute c p s .abstain = s := rfl

theorem grant_other_scope (c : Config) (s : State) (i j : Nat) (k l : Key)
    (different : l ≠ k) :
    (control c s (some i) k true).grants j l = s.grants j l := by
  by_cases h : known c k = true ∧ i ∈ (footprint c k).required
  · simp [control,h,auth,Authorization.grant,different]
  · simp [control,h]

theorem control_other_principal (c : Config) (s : State) (i j : Nat) (k l : Key)
    (grant : Bool) (different : j ≠ i) :
    (control c s (some i) k grant).grants j l = s.grants j l := by
  by_cases h : known c k = true ∧ i ∈ (footprint c k).required
  · cases grant <;> simp [control,h,auth,Authorization.grant,Authorization.revoke,different]
  · simp [control,h]

end FRT.Continuation.SR6.Material
