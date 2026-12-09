import FRT.Research.Lifecycle
import FRT.Research.PortableCapability

namespace FRT.Continuation.Lifecycle.Material

set_option genCtorIdx false in
/-- Different event kinds have disjoint scopes. An episode key includes
its slot and incarnation. Independent duty/support scopes do not inherit
romantic permission, nor does a delivery itself execute a project. -/
inductive Act where
  | contact (slot id : Nat)
  | duty (slot : Nat)
  | support (slot : Nat)
  | project (agent : Nat)

abbrev IndependentKey := Nat × Nat
abbrev Scope := Sum EpisodeKey IndependentKey

def scope : Act → Scope
  | .contact slot id => .inl (slot,id)
  | .duty slot => .inr (0,slot)
  | .support slot => .inr (1,slot)
  | .project agent => .inr (2,agent)

def participants (c : Catalog) : Act → List Nat
  | .contact slot _ => (c.pair slot).members
  | .duty slot => (c.pair slot).members
  | .support slot => (c.pair slot).members
  | .project agent => [agent]

/-- The same fixed pair configuration supplies the independently scoped
duty and support routes in this restricted model. Actual duties and
recipient consent are not inferred from a romantic relationship. -/
def initiators (c : Catalog) : Act → List Nat
  | .support slot => [(c.pair slot).left]
  | a => participants c a

structure State where
  life : ScopedState
  independent : Nat → IndependentKey → Bool
  delivered : Nat → Bool
  receipts : List (SocialRoles.Receipt Nat Act)

/-- A delivery bit represents availability of a declared reusable
preparation resource, not a psychological state, learned skill, or
actual project outcome. External alternative routes and effort are
supplied independently. A stock demand can be shared across routes. -/
structure Config where
  catalog : Catalog
  resources : ResourceAllocation.Catalog Nat Nat
  demand : Act → List Nat
  institutions : Act → List Nat
  willing : Nat → Act → Bool
  controllerPermit : Act → Nat → Bool
  institutionPermit : Act → Nat → Bool
  keyPermit : Act → Nat → Bool
  offered : Act → Bool
  access : Act → Bool
  outside : Nat → Bool
  effort : Nat → Bool

def auth (s : State) : Authorization Nat Scope :=
  ⟨s.life.auth.active, fun i k => match k with
    | .inl key => s.life.auth.granted i key
    | .inr key => s.independent i key⟩

def structural (c : Config) (s : State) : Act → Bool
  | .contact slot id =>
    decide (slot ∈ c.catalog.slots) &&
    ((s.life.core.episodes slot).phase == some true &&
      id == (s.life.core.episodes slot).nextId)
  | .duty slot => decide (slot ∈ c.catalog.slots) && s.life.core.duties slot
  | .support slot => decide (slot ∈ c.catalog.slots)
  | .project i => (c.outside i || s.delivered i) && c.effort i

def rules (c : Config) (s : State) : ResourceAllocation.Rules Nat Nat Nat Scope Act Nat where
  contract := {
    derive := fun _ a =>
      ⟨participants c.catalog a, participants c.catalog a,
        (c.demand a).map c.resources.controller, c.institutions a,
        initiators c.catalog a, participants c.catalog a⟩
    scopeFor := fun _ a => scope a
    feasible := fun _ a => structural c s a
    willing := fun _ i a => c.willing i a
    controllerPermit := fun _ a i => c.controllerPermit a i
    institutionPermit := fun _ a i => c.institutionPermit a i }
  catalog := c.resources
  demand := c.demand
  offered := fun _ a => c.offered a
  access := fun _ a => c.access a
  perceived := fun _ _ => false
  keyPermit := fun _ a k => c.keyPermit a k

def materialView (s : State) : ResourceAllocation.State Nat Nat Nat Scope Act Nat :=
  ⟨⟨⟨s.life.core.network,s.receipts⟩,auth s⟩,s.life.core.book⟩

abbrev Request := SocialRoles.Request Nat Scope Act

def allowed (c : Config) (s : State) (q : Request) : Bool :=
  (rules c s).allowed (materialView s) q

def projectEffect (s : State) (a : Act) (i : Nat) : Nat :=
  match a with
  | .project j => if i = j then s.life.core.projects i + 1 else s.life.core.projects i
  | _ => s.life.core.projects i

def deliveryEffect (c : Config) (s : State) (a : Act) (i : Nat) : Bool :=
  match a with
  | .support slot => if i = (c.catalog.pair slot).right then true else s.delivered i
  | _ => s.delivered i

/-- SR2 is the sole material debit/receipt authority. Extra state effects
are conditional on the same current admission; refusal stutters.
Only a project event increments the submitting beneficiary's outcome. -/
def attempt (c : Config) (s : State) (q : Request) : State :=
  if allowed c s q then
    let next := (rules c s).attempt (materialView s) q
    let core : Lifecycle.State := {
      s.life.core with
      book := next.book
      projects := projectEffect s q.action }
    { s with
      life := {s.life with core := core}
      receipts := next.session.world.receipts
      delivered := deliveryEffect c s q.action }
  else s

def submit (c : Config) (s : State) (q : Option Request) : State :=
  match q with
  | none => s
  | some r => attempt c s r

theorem abstain (c : Config) (s : State) : submit c s none = s := rfl

theorem denied_stutters (c : Config) (s : State) (q : Request)
    (denied : allowed c s q = false) : attempt c s q = s := by
  simp [attempt,denied]

theorem attempt_balanced (c : Config) (s : State) (q : Request)
    (supply : Nat → Nat) (h : s.life.core.book.Balanced supply) :
    (attempt c s q).life.core.book.Balanced supply := by
  by_cases yes : allowed c s q = true
  · simpa [attempt,yes] using (rules c s).attempt_balanced (materialView s) q supply h
  · simpa [attempt,yes] using h

theorem episode_frame (c : Config) (s : State) (q : Request) :
    (attempt c s q).life.core.episodes = s.life.core.episodes := by
  by_cases yes : allowed c s q = true <;> simp [attempt,yes]

theorem independent_frame (c : Config) (s : State) (q : Request) :
    (attempt c s q).independent = s.independent := by
  by_cases yes : allowed c s q = true <;> simp [attempt,yes]

theorem support_not_achievement (c : Config) (s : State) (slot : Nat)
    (q : Request) (h : q.action = .support slot) :
    (attempt c s q).life.core.projects = s.life.core.projects := by
  by_cases yes : allowed c s q = true
  · simp only [attempt,yes,ite_true,h]
    rfl
  · simp [attempt,yes]

theorem duty_not_achievement (c : Config) (s : State) (slot : Nat)
    (q : Request) (h : q.action = .duty slot) :
    (attempt c s q).life.core.projects = s.life.core.projects := by
  by_cases yes : allowed c s q = true
  · simp only [attempt,yes,ite_true,h]
    rfl
  · simp [attempt,yes]

theorem project_other (c : Config) (s : State) (i j : Nat)
    (q : Request) (h : q.action = .project i) (other : j ≠ i) :
    (attempt c s q).life.core.projects j = s.life.core.projects j := by
  by_cases yes : allowed c s q = true
  · simp [attempt,yes,h,projectEffect,other]
  · simp [attempt,yes]

theorem structural_required (c : Config) (s : State) (q : Request)
    (h : allowed c s q = true) : structural c s q.action = true := by
  have yes := (rules c s).allowed_kernel (materialView s) q h
  have gate := ((rules c s).contract.kernel.allowed_iff (materialView s).session q).mp yes
  have g : (rules c s).contract.gate (materialView s).session.world q = true := gate.2.1
  have tail := (Bool.and_eq_true_iff.mp g).2
  have rest := (Bool.and_eq_true_iff.mp tail).2
  exact (Bool.and_eq_true_iff.mp rest).1

theorem no_closed_contact (c : Config) (s : State) (q : Request)
    (slot id : Nat) (action : q.action = .contact slot id)
    (closed : (s.life.core.episodes slot).phase ≠ some true) :
    attempt c s q = s := by
  cases yes : allowed c s q with
  | false => exact denied_stutters c s q yes
  | true =>
    have h := structural_required c s q yes
    simp [action,structural,closed] at h

theorem no_stale_contact (c : Config) (s : State) (q : Request)
    (slot id : Nat) (action : q.action = .contact slot id)
    (stale : id ≠ (s.life.core.episodes slot).nextId) :
    attempt c s q = s := by
  cases yes : allowed c s q with
  | false => exact denied_stutters c s q yes
  | true =>
    have h := structural_required c s q yes
    simp [action,structural,stale] at h

/-- The independent grant port is owner-authenticated, accepts only a
participant in the catalogued event kind, and cannot edit episode grants.
An independent duty is a modeled route, not a legal obligation. -/
def knownAct (c : Catalog) : Act → Bool
  | .contact slot _ => decide (slot ∈ c.slots)
  | .duty slot => decide (slot ∈ c.slots)
  | .support slot => decide (slot ∈ c.slots)
  | .project _ => true

def controlIndependent (c : Config) (s : State) (actor : Option Nat)
    (a : Act) (grant : Bool) : State :=
  match actor, scope a with
  | some i, .inr k =>
    if i ∈ participants c.catalog a ∧ knownAct c.catalog a = true then
      let old : Authorization Nat IndependentKey := ⟨s.life.auth.active,s.independent⟩
      let next := if grant then old.grant i k else old.revoke i k
      {s with independent := next.granted}
    else s
  | _, _ => s

theorem independent_contact_inert (c : Config) (s : State) (actor : Option Nat)
    (slot id : Nat) (grant : Bool) :
    controlIndependent c s actor (.contact slot id) grant = s := by
  cases actor <;> rfl

def advanceEpisode (c : Config) (s : State) (slot : Nat)
    (q : Lifecycle.Request) : State :=
  {s with life := scopedStep c.catalog s.life slot q}

def controlEpisode (c : Config) (s : State) (actor : Option Nat)
    (key : EpisodeKey) (grant : Bool) : State :=
  {s with life := scopeControl c.catalog s.life actor key grant}

theorem episode_independent_frame (c : Config) (s : State) (slot : Nat)
    (q : Lifecycle.Request) :
    (advanceEpisode c s slot q).independent = s.independent ∧
    (advanceEpisode c s slot q).delivered = s.delivered ∧
    (advanceEpisode c s slot q).receipts = s.receipts := ⟨rfl,rfl,rfl⟩

theorem control_independent_frame (c : Config) (s : State) (actor : Option Nat)
    (key : EpisodeKey) (grant : Bool) :
    (controlEpisode c s actor key grant).independent = s.independent := rfl

theorem unknown_duty_control (c : Config) (s : State) (actor : Option Nat)
    (slot : Nat) (grant : Bool) (unknown : slot ∉ c.catalog.slots) :
    controlIndependent c s actor (.duty slot) grant = s := by
  cases actor <;> simp [controlIndependent,scope,knownAct,unknown]

theorem unknown_support_control (c : Config) (s : State) (actor : Option Nat)
    (slot : Nat) (grant : Bool) (unknown : slot ∉ c.catalog.slots) :
    controlIndependent c s actor (.support slot) grant = s := by
  cases actor <;> simp [controlIndependent,scope,knownAct,unknown]

/-- Use the inherited actual kernel and footprint validation, not a cached
admission decision. Any missing required scoped grant blocks material effect. -/
theorem missing_grant_blocks (c : Config) (s : State) (q : Request) (i : Nat)
    (member : i ∈ participants c.catalog q.action)
    (denied : (auth s).granted i (scope q.action) = false) : attempt c s q = s := by
  cases yes : allowed c s q with
  | false => exact denied_stutters c s q yes
  | true =>
    have kernel := (rules c s).allowed_kernel (materialView s) q yes
    have footprint := (rules c s).contract.allowed_exact (materialView s).session q kernel
    have claimed : i ∈ q.claimed := footprint.1.2 i member
    have permitted := (((rules c s).contract.kernel.allowed_iff (materialView s).session q).mp kernel).1.2 i claimed
    have granted := permitted.2
    have same : q.scope = scope q.action := footprint.2
    change (auth s).granted i q.scope = true at granted
    rw [same,denied] at granted
    contradiction

set_option genCtorIdx false in
/-- One completed equal-time batch; withdrawals (including unilateral close)
are processed in input order before other actions, whose input order is
also retained. Explicit new grants belong to a separately serialized
control call, not to this same-time batch. This models completed inputs,
not network delivery, authentication, liveness, or physical exit. -/
inductive BatchEvent where
  | episode (slot : Nat) (request : Lifecycle.Request)
  | episodeRevoke (actor : Option Nat) (key : EpisodeKey)
  | independentRevoke (actor : Option Nat) (action : Act)
  | material (request : Request)
  | role (actor : Option Nat) (edit : SocialRoles.Edit Nat Nat Nat)

def withdrawal : BatchEvent → Bool
  | .episode _ q => match q.event with
    | .close _ => true
    | _ => false
  | .episodeRevoke _ _ => true
  | .independentRevoke _ _ => true
  | _ => false

def execute (c : Config) (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) : BatchEvent → State
  | .episode slot q => advanceEpisode c s slot q
  | .episodeRevoke actor key => controlEpisode c s actor key false
  | .independentRevoke actor a => controlIndependent c s actor a false
  | .material q => attempt c s q
  | .role actor edit => {s with life := {s.life with core := editRole s.life.core actor permit edit}}

def runBatch (c : Config) (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (events : List BatchEvent) : State :=
  (events.filter (fun e => !withdrawal e)).foldl (execute c permit)
    ((events.filter withdrawal).foldl (execute c permit) s)

theorem revoke_before_material (c : Config) (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (q : Request) (actor : Option Nat) (key : EpisodeKey) :
    runBatch c permit s [.material q,.episodeRevoke actor key] =
      attempt c (controlEpisode c s actor key false) q := rfl

theorem revoke_contact_recheck (c : Config) (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (q : Request) (i slot : Nat)
    (member : i ∈ (c.catalog.pair slot).members) (known : slot ∈ c.catalog.slots)
    (action : q.action = .contact slot (s.life.core.episodes slot).nextId) :
    runBatch c permit s [.material q,.episodeRevoke (some i) (currentKey s.life.core slot)] =
      controlEpisode c s (some i) (currentKey s.life.core slot) false := by
  rw [revoke_before_material]
  apply missing_grant_blocks c _ q i
  · simpa [action,participants] using member
  · rw [action]
    exact revoke_current_grant c.catalog s.life i slot member known

/-- Independent grant edits do not change the lifecycle, roles, or book. -/
theorem controlIndependent_life (c : Config) (s : State) (actor : Option Nat)
    (a : Act) (grant : Bool) :
    (controlIndependent c s actor a grant).life = s.life := by
  cases actor with
  | none => rfl
  | some i =>
    cases a <;> simp only [controlIndependent,scope] <;> split <;> rfl

theorem controlEpisode_book (c : Config) (s : State) (actor : Option Nat)
    (key : EpisodeKey) (grant : Bool) :
    (controlEpisode c s actor key grant).life.core.book = s.life.core.book := by
  cases actor with
  | none => rfl
  | some i =>
    simp only [controlEpisode,scopeControl]
    split
    · split
      · rfl
      · split <;> rfl
    · rfl

theorem editRole_book (s : Lifecycle.State) (actor : Option Nat)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (edit : SocialRoles.Edit Nat Nat Nat) :
    (editRole s actor permit edit).book = s.book := by
  cases actor with
  | none => rfl
  | some i =>
    simp only [editRole]
    split <;> rfl

theorem execute_exclusive (c : Config)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (e : BatchEvent) (good : ExclusiveOK c.catalog s.life.core) :
    ExclusiveOK c.catalog (execute c permit s e).life.core := by
  cases e with
  | episode slot q => exact scoped_exclusive c.catalog s.life slot q good
  | episodeRevoke actor key => exact control_exclusive c.catalog s.life actor key false good
  | independentRevoke actor a =>
    change ExclusiveOK c.catalog (controlIndependent c s actor a false).life.core
    rw [controlIndependent_life]
    exact good
  | material q =>
    change ExclusiveOK c.catalog (attempt c s q).life.core
    simpa only [ExclusiveOK,episode_frame] using good
  | role actor edit =>
    change ExclusiveOK c.catalog (editRole s.life.core actor permit edit)
    simpa only [ExclusiveOK,role_episode_frame] using good

theorem execute_balanced (c : Config)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (e : BatchEvent) (supply : Nat → Nat)
    (good : s.life.core.book.Balanced supply) :
    (execute c permit s e).life.core.book.Balanced supply := by
  cases e with
  | episode slot q => exact good
  | episodeRevoke actor key =>
    change (controlEpisode c s actor key false).life.core.book.Balanced supply
    rw [controlEpisode_book]
    exact good
  | independentRevoke actor a =>
    change (controlIndependent c s actor a false).life.core.book.Balanced supply
    rw [controlIndependent_life]
    exact good
  | material q => exact attempt_balanced c s q supply good
  | role actor edit =>
    change (editRole s.life.core actor permit edit).book.Balanced supply
    rw [editRole_book]
    exact good

theorem execute_list_exclusive (c : Config)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (events : List BatchEvent) (good : ExclusiveOK c.catalog s.life.core) :
    ExclusiveOK c.catalog (events.foldl (execute c permit) s).life.core := by
  induction events generalizing s with
  | nil => exact good
  | cons e es ih => exact ih (execute c permit s e) (execute_exclusive c permit s e good)

theorem execute_list_balanced (c : Config)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (events : List BatchEvent) (supply : Nat → Nat)
    (good : s.life.core.book.Balanced supply) :
    (events.foldl (execute c permit) s).life.core.book.Balanced supply := by
  induction events generalizing s with
  | nil => exact good
  | cons e es ih => exact ih (execute c permit s e) (execute_balanced c permit s e supply good)

theorem batch_exclusive (c : Config)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (events : List BatchEvent) (good : ExclusiveOK c.catalog s.life.core) :
    ExclusiveOK c.catalog (runBatch c permit s events).life.core :=
  execute_list_exclusive c permit _ _ (execute_list_exclusive c permit s _ good)

theorem batch_balanced (c : Config)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (events : List BatchEvent) (supply : Nat → Nat)
    (good : s.life.core.book.Balanced supply) :
    (runBatch c permit s events).life.core.book.Balanced supply :=
  execute_list_balanced c permit _ _ supply (execute_list_balanced c permit s _ supply good)

/-- PC route readiness is a declared optional preparation capability, not a
guarantee of achievement. It still needs the beneficiary's own permission,
effort and the separately checked SR2 stock/access and willingness. -/
def projectRoute (i skill : Nat) : PortableCapability.Route Nat Scope Nat :=
  ⟨[i], scope (.project i), [skill]⟩

def projectPossessed (c : Config) (s : State) (i skill : Nat) : Bool :=
  if skill = 0 then c.outside i else s.delivered i

def portableReady (c : Config) (s : State) (i : Nat) : Bool :=
  (PortableCapability.runnable (auth s) (projectPossessed c s i) (projectRoute i 0) ||
   PortableCapability.runnable (auth s) (projectPossessed c s i) (projectRoute i 1)) && c.effort i

theorem portable_project_correspondence (c : Config) (s : State) (i : Nat) :
    portableReady c s i =
      (authorized (auth s) [i] (scope (.project i)) && structural c s (.project i)) := by
  cases h : authorized (auth s) [i] (scope (.project i)) <;>
    simp [portableReady,PortableCapability.runnable,projectRoute,projectPossessed,structural,h]

set_option genCtorIdx false in
/-- Audit-only reasons, not a participant-visible receipt or an extra gate.
Reuse the accepted SR1 contract diagnostic, then classify the separately
checked SR2 resource conditions. Precedence is explicit, not a causal
attribution when several guards fail. -/
inductive AuditDenial where
  | unknownOrStale
  | contract (reason : SocialRoles.Contract.Denial)
  | unoffered
  | inaccessible
  | capacity
  | controllerFootprint
  | keyDenied
  | inconsistent

def currentFootprint (c : Config) (s : State) (a : Act) : Bool :=
  knownAct c.catalog a && (match a with
    | .contact slot id => structural c s (.contact slot id)
    | _ => true)

def auditDenial (c : Config) (s : State) (q : Request) : AuditDenial :=
  let r := rules c s
  let v := materialView s
  if !currentFootprint c s q.action then .unknownOrStale
  else match r.contract.diagnostic v.session q with
    | some why => .contract why
    | none =>
      if !r.offered v.session.world.network q.action then .unoffered
      else if !r.access v.session.world.network q.action then .inaccessible
      else if !ResourceAllocation.fits v.book (r.demand q.action) then .capacity
      else if !r.controllerSet v q.action then .controllerFootprint
      else if !(r.demand q.action).all (r.keyPermit v.session.world.network q.action) then .keyDenied
      else .inconsistent

/-- Only an authorized audit interface may disclose this computation. It
does not create or modify an audience or a receipt. Admission still uses
the actual inherited kernel and allocation guard. -/
def diagnostic (c : Config) (s : State) (q : Request) : Option AuditDenial :=
  if allowed c s q then none else some (auditDenial c s q)

theorem diagnostic_none_iff (c : Config) (s : State) (q : Request) :
    diagnostic c s q = none ↔ allowed c s q = true := by
  cases h : allowed c s q <;> simp [diagnostic,h]

/-- none = abstention; some none = admitted request; some (some reason)
= rejected request. Social reactions are not generated by this adapter. -/
def auditSubmission (c : Config) (s : State) (q : Option Request) :
    Option (Option AuditDenial) :=
  q.map (diagnostic c s)

theorem audit_abstention (c : Config) (s : State) :
    auditSubmission c s none = none := rfl

end FRT.Continuation.Lifecycle.Material
