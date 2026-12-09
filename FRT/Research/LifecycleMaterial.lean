import FRT.Research.Lifecycle
import FRT.Research.PortableCapability

namespace FRT.Continuation.Lifecycle.Material

/-- Different event kinds have disjoint scopes. An episode key includes
its slot and incarnation. Independent duty/support scopes do not inherit
romantic permission, nor does a delivery itself execute a project. -/
set_option genCtorIdx false in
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
def controlIndependent (c : Config) (s : State) (actor : Option Nat)
    (a : Act) (grant : Bool) : State :=
  match actor, scope a with
  | some i, .inr k =>
    if i ∈ participants c.catalog a then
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

end FRT.Continuation.Lifecycle.Material
