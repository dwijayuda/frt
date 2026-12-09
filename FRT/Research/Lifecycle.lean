import FRT.Research.RelationshipEpisodes
import FRT.Research.ResourceAllocation
import FRT.Research.PracticeTransfer

namespace FRT.Continuation.Lifecycle
open RelationshipEpisodes

/-- A fixed catalog of episode slots. A full episode key is (slot, nextId).
A slot's two distinct participants are a trusted configuration, not a
caller-supplied list. Different slots may share participants. -/
structure Pair where
  left : Nat
  right : Nat

def Pair.members (p : Pair) : List Nat := [p.left,p.right]

def Pair.overlaps (p q : Pair) : Bool :=
  p.members.any (fun i => decide (i ∈ q.members))

structure Request where
  actor : Option Nat
  claimed : List Nat
  event : Event

def actorOK (p : Pair) (r : Request) : Bool :=
  match r.event with
  | .approve _ side => r.actor == some (if side then p.left else p.right)
  | _ => r.actor == some p.left || r.actor == some p.right

/-- Authenticated current participant closure bypasses all unrelated
guards. For non-control acts the claimed participant set must exactly
match the independent catalog; contact scope is read at execution.
The policy guard is separate from both participant consent and identity.
The inherited pending-cancellation behavior is preserved when that
guard holds. No material contact occurs in this ledger. -/
def localStep (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (r : Request) : Ledger :=
  if actorOK p r then
    match r.event with
    | .close id => close s id
    | e => if SocialRoles.sameMembers r.claimed p.members && policy
        then guardedStep auth s e else s
  else s

theorem unauthenticated_stutters (p : Pair) (auth : Authorization Bool Unit)
    (policy : Bool) (s : Ledger) (r : Request) (h : actorOK p r = false) :
    localStep p auth policy s r = s := by simp [localStep,h]

theorem left_closes (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (claimed : List Nat) (live : s.phase ≠ none) :
    localStep p auth policy s ⟨some p.left,claimed,.close s.nextId⟩ =
      ⟨s.closedThrough+1,none,false,false⟩ := by
  simpa [localStep,actorOK] using unilateral_close s live

theorem right_closes (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (claimed : List Nat) (live : s.phase ≠ none) :
    localStep p auth policy s ⟨some p.right,claimed,.close s.nextId⟩ =
      ⟨s.closedThrough+1,none,false,false⟩ := by
  simpa [localStep,actorOK] using unilateral_close s live

theorem wrong_approver (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (actor : Option Nat) (claimed : List Nat) (id : Nat) (side : Bool)
    (wrong : actor ≠ some (if side then p.left else p.right)) :
    localStep p auth policy s ⟨actor,claimed,.approve id side⟩ = s := by
  simp [localStep,actorOK,wrong]

theorem form_requires_footprint (p : Pair) (auth : Authorization Bool Unit)
    (policy : Bool) (s : Ledger) (actor : Option Nat) (claimed : List Nat) (id : Nat)
    (bad : SocialRoles.sameMembers claimed p.members = false) :
    localStep p auth policy s ⟨actor,claimed,.form id⟩ = s := by
  simp [localStep,bad]

theorem form_policy_denied (p : Pair) (auth : Authorization Bool Unit)
    (s : Ledger) (actor : Option Nat) (claimed : List Nat) (id : Nat) :
    localStep p auth false s ⟨actor,claimed,.form id⟩ = s := by
  simp [localStep]

def eventId : Event → Nat
  | .propose id => id
  | .approve id _ => id
  | .form id => id
  | .close id => id

theorem stale_inert (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (r : Request) (old : eventId r.event ≤ s.closedThrough) :
    localStep p auth policy s r = s := by
  obtain ⟨actor,claimed,e⟩ := r
  cases e with
  | propose id =>
    exact by
      have h := (stale_guarded_events auth s id old).1
      simp [localStep,h]
  | approve id side =>
    exact by
      have h := (stale_guarded_events auth s id old).2.1 side
      simp [localStep,h]
  | form id =>
    exact by
      have h := (stale_guarded_events auth s id old).2.2.1
      simp [localStep,h]
  | close id =>
    exact by
      have h := (stale_events_inert s id old).2.2.2
      simp [localStep,h]

theorem guarded_monotone (auth : Authorization Bool Unit) (s : Ledger) (e : Event) :
    s.closedThrough ≤ (guardedStep auth s e).closedThrough := by
  by_cases h : contactOpen auth = true
  · cases e with
    | propose id => simpa [guardedStep,h,step] using step_closed_monotone s (.propose id)
    | approve id side => simpa [guardedStep,h,step] using step_closed_monotone s (.approve id side)
    | form id => simpa [guardedStep,h,step] using step_closed_monotone s (.form id)
    | close id => exact step_closed_monotone s (.close id)
  · have no : contactOpen auth = false := by
      cases b : contactOpen auth <;> simp_all
    cases e with
    | close id => exact step_closed_monotone s (.close id)
    | propose id =>
      by_cases pending : s.phase = some false
      · simpa [guardedStep,no,cancelPending,pending,step] using step_closed_monotone s (.close id)
      · simp [guardedStep,no,cancelPending,pending]
    | approve id side =>
      by_cases pending : s.phase = some false
      · simpa [guardedStep,no,cancelPending,pending,step] using step_closed_monotone s (.close id)
      · simp [guardedStep,no,cancelPending,pending]
    | form id =>
      by_cases pending : s.phase = some false
      · simpa [guardedStep,no,cancelPending,pending,step] using step_closed_monotone s (.close id)
      · simp [guardedStep,no,cancelPending,pending]

/-- Separate ports: roles and independently authorized duty descriptors
are not episode grants. Resource accounting and project outcomes are
not silently updated by an episode event. -/
structure State where
  episodes : Nat → Ledger
  network : SocialRoles.Network Nat Nat Nat
  duties : Nat → Bool
  book : ResourceAllocation.Book Nat
  projects : Nat → Nat

/-- Exclusivity is an explicit symmetric conflict policy on overlapping
active slots. The finite catalog must enumerate all relevant slots to
interpret this as a global exclusivity constraint. No exclusive default. -/
structure Catalog where
  pair : Nat → Pair
  slots : List Nat
  exclusive : Nat → Bool

def policyOK (c : Catalog) (s : State) (slot : Nat) : Bool :=
  c.slots.all fun j =>
    j == slot || !((s.episodes j).phase == some true &&
      ((c.pair slot).overlaps (c.pair j) && (c.exclusive slot || c.exclusive j)))

def stepAt (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) : State :=
  let policy := match r.event with
    | .form _ => policyOK c s slot
    | _ => true
  {s with episodes := fun j => if j = slot
    then localStep (c.pair slot) auth policy (s.episodes slot) r else s.episodes j}

theorem step_other (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot j : Nat) (r : Request) (different : j ≠ slot) :
    (stepAt c auth s slot r).episodes j = s.episodes j := by
  obtain ⟨actor,claimed,e⟩ := r
  cases e <;> simp [stepAt,different]

theorem episode_frame (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) :
    (stepAt c auth s slot r).network = s.network ∧
    (stepAt c auth s slot r).duties = s.duties ∧
    (stepAt c auth s slot r).book = s.book ∧
    (stepAt c auth s slot r).projects = s.projects := ⟨rfl,rfl,rfl,rfl⟩

theorem close_current (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (claimed : List Nat) (live : (s.episodes slot).phase ≠ none) :
    (stepAt c auth s slot ⟨some (c.pair slot).left,claimed,.close (s.episodes slot).nextId⟩).episodes slot =
      ⟨(s.episodes slot).closedThrough+1,none,false,false⟩ := by
  simpa [stepAt] using left_closes (c.pair slot) auth true (s.episodes slot) claimed live

/-- Role edits use their own trusted jurisdiction. They do not restore
episode grants or close other roles. -/
def editRole (s : State) (actor : Option Nat)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (e : SocialRoles.Edit Nat Nat Nat) : State :=
  match actor with
  | none => s
  | some i => if permit i e then {s with network := SocialRoles.applyEdit s.network e} else s

theorem role_episode_frame (s : State) (actor : Option Nat)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (e : SocialRoles.Edit Nat Nat Nat) :
    (editRole s actor permit e).episodes = s.episodes := by
  cases actor with
  | none => rfl
  | some i =>
    cases h : permit i e <;> simp [editRole,h]


/-- Every local event preserves the closure watermark, including automatic
cancellation of a pending attempt following contact denial. -/
theorem local_monotone (p : Pair) (auth : Authorization Bool Unit) (policy : Bool)
    (s : Ledger) (r : Request) :
    s.closedThrough ≤ (localStep p auth policy s r).closedThrough := by
  obtain ⟨actor,claimed,e⟩ := r
  by_cases valid : actorOK p ⟨actor,claimed,e⟩ = true
  · cases e with
    | close id =>
      simpa [localStep,valid] using step_closed_monotone s (.close id)
    | propose id =>
      by_cases pass : SocialRoles.sameMembers claimed p.members && policy = true
      · simpa [localStep,valid,pass] using guarded_monotone auth s (.propose id)
      · simp [localStep,valid,pass]
    | approve id side =>
      by_cases pass : SocialRoles.sameMembers claimed p.members && policy = true
      · simpa [localStep,valid,pass] using guarded_monotone auth s (.approve id side)
      · simp [localStep,valid,pass]
    | form id =>
      by_cases pass : SocialRoles.sameMembers claimed p.members && policy = true
      · simpa [localStep,valid,pass] using guarded_monotone auth s (.form id)
      · simp [localStep,valid,pass]
  · simp [localStep,valid]

/-- Full scope key: grants for a different slot or a different attempt
cannot be read as current contact authorization. -/
abbrev EpisodeKey := Nat × Nat

def currentKey (s : State) (slot : Nat) : EpisodeKey :=
  (slot, (s.episodes slot).nextId)

def scopedAuth (c : Catalog) (auth : Authorization Nat EpisodeKey)
    (slot : Nat) (key : EpisodeKey) : Authorization Bool Unit :=
  ⟨fun side => auth.active (if side then (c.pair slot).left else (c.pair slot).right),
   fun side _ => auth.granted (if side then (c.pair slot).left else (c.pair slot).right) key⟩

structure ScopedState where
  core : State
  auth : Authorization Nat EpisodeKey

def scopedStep (c : Catalog) (s : ScopedState) (slot : Nat) (r : Request) : ScopedState :=
  {s with core := stepAt c (scopedAuth c s.auth slot (currentKey s.core slot)) s.core slot r}

/-- A control event can only target the current key, and only its
authenticated owner (one of the slot's actual participants). A grant for
a future key is not admitted by this interface. A revoke does not
automatically close an active episode; it removes contact permission.
A pending proposal is cancelled immediately, requiring a fresh attempt. -/
def scopeControl (c : Catalog) (s : ScopedState) (actor : Option Nat)
    (key : EpisodeKey) (grant : Bool) : ScopedState :=
  match actor with
  | none => s
  | some i =>
    if key = currentKey s.core key.1 ∧ i ∈ (c.pair key.1).members then
      if grant then {s with auth := s.auth.grant i key}
      else
        let core := if (s.core.episodes key.1).phase = some false then
          stepAt c (scopedAuth c s.auth key.1 key) s.core key.1
            ⟨some i, [], .close key.2⟩
          else s.core
        ⟨core, s.auth.revoke i key⟩
    else s

theorem scope_wrong_key (c : Catalog) (s : ScopedState) (actor : Option Nat)
    (key : EpisodeKey) (grant : Bool) (wrong : key ≠ currentKey s.core key.1) :
    scopeControl c s actor key grant = s := by
  cases actor <;> simp [scopeControl,wrong]

theorem scope_outsider (c : Catalog) (s : ScopedState) (i : Nat)
    (key : EpisodeKey) (grant : Bool) (outside : i ∉ (c.pair key.1).members) :
    scopeControl c s (some i) key grant = s := by
  simp [scopeControl,outside]

theorem revoke_current_grant (c : Catalog) (s : ScopedState) (i slot : Nat)
    (member : i ∈ (c.pair slot).members) :
    (scopeControl c s (some i) (currentKey s.core slot) false).auth.granted i
      (currentKey s.core slot) = false := by
  simp [scopeControl,currentKey,member,Authorization.revoke]

theorem scoped_step_other (c : Catalog) (s : ScopedState) (slot j : Nat)
    (r : Request) (different : j ≠ slot) :
    (scopedStep c s slot r).core.episodes j = s.core.episodes j :=
  step_other c _ s.core slot j r different

theorem scoped_step_monotone (c : Catalog) (s : ScopedState) (slot : Nat) (r : Request) :
    (s.core.episodes slot).closedThrough ≤
      ((scopedStep c s slot r).core.episodes slot).closedThrough := by
  obtain ⟨actor,claimed,e⟩ := r
  cases e <;> simp only [scopedStep,stepAt,if_pos rfl] <;> apply local_monotone

theorem scoped_old_inert (c : Catalog) (s : ScopedState) (slot : Nat) (r : Request)
    (old : eventId r.event ≤ (s.core.episodes slot).closedThrough) :
    (scopedStep c s slot r).core.episodes slot = s.core.episodes slot := by
  obtain ⟨actor,claimed,e⟩ := r
  cases e <;> simp only [scopedStep,stepAt,if_pos rfl] <;> apply stale_inert <;> exact old

/-- Fixed-catalog embedding of the original WorldEpisodes transition for
an authenticated event with a correct footprint and unrestricted policy.
No claim of equivalence for malformed or unauthenticated calls. -/
theorem original_embedding (p : Pair) (auth : Authorization Bool Unit)
    (s : Ledger) (r : Request) (valid : actorOK p r = true)
    (footprint : SocialRoles.sameMembers r.claimed p.members = true) :
    localStep p auth true s r = guardedStep auth s r.event := by
  obtain ⟨actor,claimed,e⟩ := r
  cases e <;> simp [localStep,valid,footprint,guardedStep]

end FRT.Continuation.Lifecycle
