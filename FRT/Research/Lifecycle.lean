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

theorem overlaps_iff (p q : Pair) : p.overlaps q = true ↔
    ∃ i, i ∈ p.members ∧ i ∈ q.members := by
  simp [Pair.overlaps, List.any_eq_true]

theorem overlaps_comm (p q : Pair) : p.overlaps q = q.overlaps p := by
  have swap (a b : Pair) (h : a.overlaps b = true) : b.overlaps a = true := by
    obtain ⟨i,ha,hb⟩ := (overlaps_iff a b).mp h
    exact (overlaps_iff b a).mpr ⟨i,hb,ha⟩
  cases hp : p.overlaps q <;> cases hq : q.overlaps p <;> try rfl
  · have bad := swap q p hq
    simp [hp] at bad
  · have bad := swap p q hp
    simp [hq] at bad

def conflict (c : Catalog) (i j : Nat) : Bool :=
  (c.pair i).overlaps (c.pair j) && (c.exclusive i || c.exclusive j)

theorem conflict_comm (c : Catalog) (i j : Nat) :
    conflict c i j = conflict c j i := by
  unfold conflict
  rw [overlaps_comm (c.pair i) (c.pair j), Bool.or_comm (c.exclusive i) (c.exclusive j)]

def policyOK (c : Catalog) (s : State) (slot : Nat) : Bool :=
  c.slots.all fun j =>
    j == slot || !((s.episodes j).phase == some true && conflict c slot j)

/-- Pairwise safety over the explicitly enumerated catalog, not a default
monogamy rule. A trusted catalog enumerates the entire relevant domain
and has distinct participants per pair. No assertion about omitted slots. -/
def ExclusiveOK (c : Catalog) (s : State) : Prop :=
  ∀ i j, i ∈ c.slots → j ∈ c.slots → i ≠ j →
    (s.episodes i).phase = some true → (s.episodes j).phase = some true →
    conflict c i j = false

theorem policy_no_conflict (c : Catalog) (s : State) (slot j : Nat)
    (member : j ∈ c.slots) (different : slot ≠ j)
    (active : (s.episodes j).phase = some true)
    (ok : policyOK c s slot = true) : conflict c slot j = false := by
  unfold policyOK at ok
  have row := (List.all_eq_true.mp ok) j member
  simpa [Ne.symm different,active] using row

def candidateLedger (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) : Ledger :=
  let policy := match r.event with
    | .form _ => policyOK c s slot
    | _ => true
  localStep (c.pair slot) auth policy (s.episodes slot) r

/-- The installation boundary checks every new activation, not just the
form event. This defensive check never gates a close, revoke, already
active ledger, or any other non-activation on unrelated policy. -/
def checkedLedger (c : Catalog) (s : State) (slot : Nat) (next : Ledger) : Ledger :=
  if next.phase = some true ∧ (s.episodes slot).phase ≠ some true ∧
      policyOK c s slot = false then s.episodes slot else next

theorem checkedLedger_monotone (c : Catalog) (s : State) (slot : Nat) (next : Ledger)
    (mono : (s.episodes slot).closedThrough ≤ next.closedThrough) :
    (s.episodes slot).closedThrough ≤ (checkedLedger c s slot next).closedThrough := by
  unfold checkedLedger
  split
  · exact Nat.le_refl _
  · exact mono

theorem checkedLedger_new_active (c : Catalog) (s : State) (slot : Nat) (next : Ledger)
    (old : (s.episodes slot).phase ≠ some true)
    (active : (checkedLedger c s slot next).phase = some true) :
    policyOK c s slot = true := by
  by_cases phase : next.phase = some true
  · cases p : policyOK c s slot
    · simp [checkedLedger,phase,old,p] at active
    · rfl
  · simp [checkedLedger,phase] at active

def stepAt (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) : State :=
  {s with episodes := fun j => if j = slot ∧ slot ∈ c.slots
    then checkedLedger c s slot (candidateLedger c auth s slot r) else s.episodes j}

theorem stepAt_known (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) (known : slot ∈ c.slots) :
    (stepAt c auth s slot r).episodes slot =
      checkedLedger c s slot (candidateLedger c auth s slot r) := by
  simp [stepAt,known]

theorem stepAt_unknown (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) (unknown : slot ∉ c.slots) :
    stepAt c auth s slot r = s := by
  simp [stepAt,unknown]

theorem step_other (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot j : Nat) (r : Request) (different : j ≠ slot) :
    (stepAt c auth s slot r).episodes j = s.episodes j := by
  simp [stepAt,different]

theorem stepAt_exclusive (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) (good : ExclusiveOK c s) :
    ExclusiveOK c (stepAt c auth s slot r) := by
  intro i j hi hj different ai aj
  by_cases ei : i = slot
  · subst i
    rw [step_other c auth s slot j r (Ne.symm different)] at aj
    by_cases old : (s.episodes slot).phase = some true
    · exact good slot j hi hj different old aj
    · rw [stepAt_known c auth s slot r hi] at ai
      exact policy_no_conflict c s slot j hj different aj
        (checkedLedger_new_active c s slot _ old ai)
  · by_cases ej : j = slot
    · subst j
      rw [step_other c auth s slot i r ei] at ai
      by_cases old : (s.episodes slot).phase = some true
      · exact good i slot hi hj different ai old
      · rw [stepAt_known c auth s slot r hj] at aj
        rw [conflict_comm c i slot]
        exact policy_no_conflict c s slot i hi (Ne.symm different) ai
          (checkedLedger_new_active c s slot _ old aj)
    · rw [step_other c auth s slot i r ei] at ai
      rw [step_other c auth s slot j r ej] at aj
      exact good i j hi hj different ai aj

theorem episode_frame (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (r : Request) :
    (stepAt c auth s slot r).network = s.network ∧
    (stepAt c auth s slot r).duties = s.duties ∧
    (stepAt c auth s slot r).book = s.book ∧
    (stepAt c auth s slot r).projects = s.projects := ⟨rfl,rfl,rfl,rfl⟩

theorem close_current (c : Catalog) (auth : Authorization Bool Unit) (s : State)
    (slot : Nat) (claimed : List Nat) (known : slot ∈ c.slots)
    (live : (s.episodes slot).phase ≠ none) :
    (stepAt c auth s slot ⟨some (c.pair slot).left,claimed,.close (s.episodes slot).nextId⟩).episodes slot =
      ⟨(s.episodes slot).closedThrough+1,none,false,false⟩ := by
  rw [stepAt_known c auth s slot _ known]
  have closed : candidateLedger c auth s slot
      ⟨some (c.pair slot).left,claimed,.close (s.episodes slot).nextId⟩ =
      ⟨(s.episodes slot).closedThrough+1,none,false,false⟩ :=
    left_closes (c.pair slot) auth true (s.episodes slot) claimed live
  rw [closed]
  simp [checkedLedger]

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
  cases e <;> unfold localStep <;> split
  · split
    · apply guarded_monotone
    · exact Nat.le_refl _
  · exact Nat.le_refl _
  · split
    · apply guarded_monotone
    · exact Nat.le_refl _
  · exact Nat.le_refl _
  · split
    · apply guarded_monotone
    · exact Nat.le_refl _
  · exact Nat.le_refl _
  · exact step_closed_monotone s (.close _)
  · exact Nat.le_refl _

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
    if key = currentKey s.core key.1 ∧ i ∈ (c.pair key.1).members ∧ key.1 ∈ c.slots then
      if grant then {s with auth := s.auth.grant i key}
      else
        let core := if (s.core.episodes key.1).phase = some false then
          stepAt c (scopedAuth c s.auth key.1 key) s.core key.1
            ⟨some i, [], .close key.2⟩
          else s.core
        ⟨core, s.auth.revoke i key⟩
    else s

theorem scoped_unknown (c : Catalog) (s : ScopedState) (slot : Nat)
    (r : Request) (unknown : slot ∉ c.slots) : scopedStep c s slot r = s := by
  simp [scopedStep,stepAt_unknown c _ s.core slot r unknown]

theorem scope_unknown (c : Catalog) (s : ScopedState) (actor : Option Nat)
    (key : EpisodeKey) (grant : Bool) (unknown : key.1 ∉ c.slots) :
    scopeControl c s actor key grant = s := by
  cases actor <;> simp [scopeControl,unknown]

theorem scope_wrong_key (c : Catalog) (s : ScopedState) (actor : Option Nat)
    (key : EpisodeKey) (grant : Bool) (wrong : key ≠ currentKey s.core key.1) :
    scopeControl c s actor key grant = s := by
  cases actor <;> simp [scopeControl,wrong]

theorem scope_outsider (c : Catalog) (s : ScopedState) (i : Nat)
    (key : EpisodeKey) (grant : Bool) (outside : i ∉ (c.pair key.1).members) :
    scopeControl c s (some i) key grant = s := by
  simp [scopeControl,outside]

theorem revoke_current_grant (c : Catalog) (s : ScopedState) (i slot : Nat)
    (member : i ∈ (c.pair slot).members) (known : slot ∈ c.slots) :
    (scopeControl c s (some i) (currentKey s.core slot) false).auth.granted i
      (currentKey s.core slot) = false := by
  simp [scopeControl,currentKey,member,known,Authorization.revoke]

theorem scoped_step_other (c : Catalog) (s : ScopedState) (slot j : Nat)
    (r : Request) (different : j ≠ slot) :
    (scopedStep c s slot r).core.episodes j = s.core.episodes j :=
  step_other c _ s.core slot j r different

theorem scoped_step_monotone (c : Catalog) (s : ScopedState) (slot : Nat) (r : Request) :
    (s.core.episodes slot).closedThrough ≤
      ((scopedStep c s slot r).core.episodes slot).closedThrough := by
  by_cases known : slot ∈ c.slots
  · change (s.core.episodes slot).closedThrough ≤
      ((stepAt c (scopedAuth c s.auth slot (currentKey s.core slot)) s.core slot r).episodes slot).closedThrough
    rw [stepAt_known c _ s.core slot r known]
    exact checkedLedger_monotone c s.core slot _ (local_monotone _ _ _ _ _)
  · rw [scoped_unknown c s slot r known]
    exact Nat.le_refl _

theorem scoped_old_inert (c : Catalog) (s : ScopedState) (slot : Nat) (r : Request)
    (old : eventId r.event ≤ (s.core.episodes slot).closedThrough) :
    (scopedStep c s slot r).core.episodes slot = s.core.episodes slot := by
  by_cases known : slot ∈ c.slots
  · change (stepAt c (scopedAuth c s.auth slot (currentKey s.core slot)) s.core slot r).episodes slot =
      s.core.episodes slot
    rw [stepAt_known c _ s.core slot r known]
    have stale : candidateLedger c (scopedAuth c s.auth slot (currentKey s.core slot)) s.core slot r =
        s.core.episodes slot := stale_inert _ _ _ _ _ old
    rw [stale]
    simp [checkedLedger]
  · rw [scoped_unknown c s slot r known]

/-- Fixed-catalog embedding of the original WorldEpisodes transition for
an authenticated event with a correct footprint and unrestricted policy.
No claim of equivalence for malformed or unauthenticated calls. -/
theorem original_embedding (p : Pair) (auth : Authorization Bool Unit)
    (s : Ledger) (r : Request) (valid : actorOK p r = true)
    (footprint : SocialRoles.sameMembers r.claimed p.members = true) :
    localStep p auth true s r = guardedStep auth s r.event := by
  obtain ⟨actor,claimed,e⟩ := r
  cases e <;> simp [localStep,valid,footprint,guardedStep]

/-- All grants beyond the next available incarnation are false. Current
key grants may be collected before proposal; past grants are retained as
historical data but cannot authorize a current or future episode. -/
def FutureClear (s : ScopedState) : Prop :=
  ∀ i slot id, (s.core.episodes slot).nextId < id →
    s.auth.granted i (slot,id) = false

def freshAuth (active : Nat → Bool) : Authorization Nat EpisodeKey :=
  ⟨active,fun _ _ => false⟩

theorem fresh_auth_clear (core : State) (active : Nat → Bool) :
    FutureClear ⟨core,freshAuth active⟩ := by
  intro i slot id h
  rfl

theorem scoped_all_monotone (c : Catalog) (s : ScopedState) (slot j : Nat)
    (r : Request) :
    (s.core.episodes j).closedThrough ≤
      ((scopedStep c s slot r).core.episodes j).closedThrough := by
  by_cases same : j = slot
  · subst j
    exact scoped_step_monotone c s slot r
  · rw [scoped_step_other c s slot j r same]
    exact Nat.le_refl _

theorem scoped_future_clear (c : Catalog) (s : ScopedState) (slot : Nat)
    (r : Request) (clear : FutureClear s) : FutureClear (scopedStep c s slot r) := by
  intro i j id future
  have mono := scoped_all_monotone c s slot j r
  have h : (s.core.episodes j).nextId < id := by
    unfold Ledger.nextId at future ⊢
    omega
  exact clear i j id h

theorem control_all_monotone (c : Catalog) (s : ScopedState) (actor : Option Nat)
    (key : EpisodeKey) (grant : Bool) (j : Nat) :
    (s.core.episodes j).closedThrough ≤
      ((scopeControl c s actor key grant).core.episodes j).closedThrough := by
  cases actor with
  | none => exact Nat.le_refl _
  | some i =>
    by_cases valid : key = currentKey s.core key.1 ∧ i ∈ (c.pair key.1).members ∧ key.1 ∈ c.slots
    · cases grant with
      | true =>
        simp only [scopeControl, ite_eq_left valid, ite_true]
        exact Nat.le_refl _
      | false =>
        by_cases pending : (s.core.episodes key.1).phase = some false
        · have mono := scoped_all_monotone c s key.1 j
              ⟨some i,[],.close key.2⟩
          have same := valid.1
          simp only [scopeControl, ite_eq_left valid, Bool.false_eq_true, ite_false, ite_eq_left pending]
          simpa only [scopedStep, ← same] using mono
        · simp only [scopeControl, ite_eq_left valid, Bool.false_eq_true, ite_false, ite_eq_right pending]
          exact Nat.le_refl _
    · simp only [scopeControl, ite_eq_right valid]
      exact Nat.le_refl _

theorem control_future_clear (c : Catalog) (s : ScopedState) (actor : Option Nat)
    (key : EpisodeKey) (grant : Bool) (clear : FutureClear s) :
    FutureClear (scopeControl c s actor key grant) := by
  intro i j id future
  have mono := control_all_monotone c s actor key grant j
  have h : (s.core.episodes j).nextId < id := by
    unfold Ledger.nextId at future ⊢
    omega
  have denied := clear i j id h
  cases actor with
  | none => exact denied
  | some who =>
    by_cases valid : key = currentKey s.core key.1 ∧ who ∈ (c.pair key.1).members ∧ key.1 ∈ c.slots
    · have different : (j,id) ≠ key := by
        intro eq
        subst key
        have old := congrArg Prod.snd valid.1
        change id = (s.core.episodes j).nextId at old
        omega
      cases grant <;> simp [scopeControl, ite_eq_left valid, Authorization.grant, Authorization.revoke,
        different, denied]
    · simpa only [scopeControl, ite_eq_right valid] using denied

/-- These are serialized input streams. A withdrawal supplied before an
act is processed first; no claim about transport or wall-clock arrival.
A scheduler resolving an equal-time conflict must place withdrawal first.
Role edits are independent trusted administrative events. -/
abbrev Input := Sum (Nat × Request) (Sum (Option Nat × EpisodeKey × Bool) (Sum (Option Nat × SocialRoles.Edit Nat Nat Nat) Unit))

def advance (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) : Input → ScopedState
  | .inl (slot,r) => scopedStep c s slot r
  | .inr (.inl (actor,key,grant)) => scopeControl c s actor key grant
  | .inr (.inr (.inl (actor,e))) => {s with core := editRole s.core actor permit e}
  | .inr (.inr (.inr _)) => s

def history (c : Catalog) (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) : List Input → ScopedState
  | [] => s
  | x :: xs => history c permit (advance c permit s x) xs

theorem advance_monotone (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (e : Input) (j : Nat) :
    (s.core.episodes j).closedThrough ≤ ((advance c permit s e).core.episodes j).closedThrough := by
  rcases e with ⟨slot,r⟩ | ⟨actor,key,grant⟩ | ⟨actor,edit⟩ | u
  · exact scoped_all_monotone c s slot j r
  · exact control_all_monotone c s actor key grant j
  ·
    change (s.core.episodes j).closedThrough ≤ ((editRole s.core actor permit edit).episodes j).closedThrough
    rw [role_episode_frame]
    exact Nat.le_refl _
  · exact Nat.le_refl _

theorem history_monotone (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (j : Nat) :
    (s.core.episodes j).closedThrough ≤ ((history c permit s xs).core.episodes j).closedThrough := by
  induction xs generalizing s with
  | nil => exact Nat.le_refl _
  | cons e es ih => exact Nat.le_trans (advance_monotone c permit s e j) (ih (advance c permit s e))

theorem advance_clear (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (e : Input) (clear : FutureClear s) :
    FutureClear (advance c permit s e) := by
  rcases e with ⟨slot,r⟩ | ⟨actor,key,grant⟩ | ⟨actor,edit⟩ | u
  · exact scoped_future_clear c s slot r clear
  · exact control_future_clear c s actor key grant clear
  ·
    intro i j id h
    apply clear i j id
    simpa [advance,role_episode_frame] using h
  · exact clear

theorem history_clear (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (clear : FutureClear s) :
    FutureClear (history c permit s xs) := by
  induction xs generalizing s with
  | nil => exact clear
  | cons e es ih => exact ih (advance c permit s e) (advance_clear c permit s e clear)

theorem history_old_episode_inert (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (slot : Nat) (r : Request)
    (old : eventId r.event ≤ (s.core.episodes slot).closedThrough) :
    (scopedStep c (history c permit s xs) slot r).core.episodes slot =
      (history c permit s xs).core.episodes slot :=
  scoped_old_inert c _ slot r (Nat.le_trans old (history_monotone c permit s xs slot))

theorem history_old_control_inert (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (slot id : Nat)
    (actor : Option Nat) (grant : Bool)
    (old : id ≤ (s.core.episodes slot).closedThrough) :
    scopeControl c (history c permit s xs) actor (slot,id) grant =
      history c permit s xs := by
  apply scope_wrong_key
  intro eq
  have h := congrArg Prod.snd eq
  change id = ((history c permit s xs).core.episodes slot).nextId at h
  have mono := history_monotone c permit s xs slot
  unfold Ledger.nextId at h
  omega

/-- An independent role edit commutes with a scoped episode event when
the role jurisdiction uses only the declared actor/edit, as here, and
the episode policy reads only the episode catalog/ledgers. -/
theorem role_step_commutes (c : Catalog) (s : ScopedState)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (actor : Option Nat) (edit : SocialRoles.Edit Nat Nat Nat)
    (slot : Nat) (r : Request) :
    scopedStep c {s with core := editRole s.core actor permit edit} slot r =
      {scopedStep c s slot r with core := editRole (scopedStep c s slot r).core actor permit edit} := by
  cases actor with
  | none => rfl
  | some i =>
    cases h : permit i edit <;>
      simp only [editRole,h,ite_true,ite_false,Bool.false_eq_true] <;> rfl

theorem scoped_exclusive (c : Catalog) (s : ScopedState) (slot : Nat)
    (r : Request) (good : ExclusiveOK c s.core) :
    ExclusiveOK c (scopedStep c s slot r).core :=
  stepAt_exclusive c _ s.core slot r good

theorem control_exclusive (c : Catalog) (s : ScopedState) (actor : Option Nat)
    (key : EpisodeKey) (grant : Bool) (good : ExclusiveOK c s.core) :
    ExclusiveOK c (scopeControl c s actor key grant).core := by
  cases actor with
  | none => exact good
  | some i =>
    by_cases valid : key = currentKey s.core key.1 ∧ i ∈ (c.pair key.1).members ∧ key.1 ∈ c.slots
    · cases grant with
      | true => simpa only [scopeControl, ite_eq_left valid, ite_true] using good
      | false =>
        by_cases pending : (s.core.episodes key.1).phase = some false
        · simpa only [scopeControl, ite_eq_left valid, Bool.false_eq_true, ite_false, ite_eq_left pending]
            using stepAt_exclusive c (scopedAuth c s.auth key.1 key) s.core key.1
              ⟨some i,[],.close key.2⟩ good
        · simpa only [scopeControl, ite_eq_left valid, Bool.false_eq_true, ite_false, ite_eq_right pending] using good
    · simpa only [scopeControl, ite_eq_right valid] using good

theorem advance_exclusive (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (e : Input) (good : ExclusiveOK c s.core) :
    ExclusiveOK c (advance c permit s e).core := by
  rcases e with ⟨slot,r⟩ | ⟨actor,key,grant⟩ | ⟨actor,edit⟩ | u
  · exact scoped_exclusive c s slot r good
  · exact control_exclusive c s actor key grant good
  · change ExclusiveOK c (editRole s.core actor permit edit)
    simpa only [ExclusiveOK, role_episode_frame] using good
  · exact good

theorem history_exclusive (c : Catalog)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : ScopedState) (xs : List Input) (good : ExclusiveOK c s.core) :
    ExclusiveOK c (history c permit s xs).core := by
  induction xs generalizing s with
  | nil => exact good
  | cons e es ih => exact ih (advance c permit s e) (advance_exclusive c permit s e good)

end FRT.Continuation.Lifecycle
