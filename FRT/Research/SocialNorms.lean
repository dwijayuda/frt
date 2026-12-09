import FRT.Research.CommunicationProvenance
import FRT.Research.AutonomousTown
import FRT.Research.AvailabilityHistory

namespace FRT.Continuation.SocialNorms

open Communication

/-- Group, domain, subject, dimension. No scalar ordering of cultures.
Dimensions: 0 approval, 1 empirical expectation, 2 normative expectation,
3 reputation. The question addressed by each bit is supplied by the domain. -/
abbrev Topic := Nat × Nat × Nat × Fin 4

/-- Origin identifies a verified lineage of claims about this topic, not a
statistically independent person. None means unresolved provenance. -/
structure Payload where
  topic : Topic
  origin : Option Nat
  revision : Nat
  bit : Bool

structure Delivery where
  payload : Payload
  relay : Nat
  audience : List Nat

/-- No audience list, relay metadata or hidden event count in this projection.
Filtering is before truncation. Private endorsements are not in the log. -/
def visible (i : Nat) (d : Delivery) : Bool := decide (i ∈ d.audience)

def view (i : Nat) (log : List Delivery) : List Payload :=
  (log.filter (visible i)).map Delivery.payload

theorem hidden_delivery (i : Nat) (d : Delivery) (log : List Delivery)
    (h : i ∉ d.audience) : view i (d :: log) = view i log := by
  simp [view, visible, h]

def limitedView (i limit : Nat) (log : List Delivery) : List Payload :=
  (FRT.AutonomousTown.audienceView limit (visible i) log).map Delivery.payload

theorem hidden_limited (i limit : Nat) (d : Delivery) (log : List Delivery)
    (h : i ∉ d.audience) : limitedView i limit (d :: log) = limitedView i limit log := by
  simp [limitedView, FRT.AutonomousTown.audienceView, visible, h]

def matchesLineage (topic : Topic) (origin : Nat) (p : Payload) : Bool :=
  decide (p.topic = topic ∧ p.origin = some origin)

def level (topic : Topic) (origin : Nat) (p : Payload) : Nat :=
  if matchesLineage topic origin p then p.revision else 0

def latest (topic : Topic) (origin : Nat) : List Payload → Nat
  | [] => 0
  | p :: ps => max (level topic origin p) (latest topic origin ps)

theorem level_le_latest (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p ∈ ps) :
    level topic origin p ≤ latest topic origin ps := by
  induction ps with
  | nil => simp at h
  | cons x xs ih =>
    rcases List.mem_cons.mp h with eq | member
    · subst x
      exact Nat.le_max_left _ _
    · exact Nat.le_trans (ih member) (Nat.le_max_right _ _)

theorem latest_duplicate (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p ∈ ps) :
    latest topic origin (p :: ps) = latest topic origin ps := by
  change max (level topic origin p) (latest topic origin ps) = _
  exact Nat.max_eq_right (level_le_latest topic origin p ps h)

def atRevision (topic : Topic) (origin revision : Nat) (p : Payload) : Bool :=
  matchesLineage topic origin p && decide (p.revision = revision)

/-- Project to the existing CI copy interface. The channel tag is deliberately
constant: this projection forgets transport details, it does not assert text
was the actual transport. All selected copies have the same lineage ID. -/
def copies (topic : Topic) (origin revision : Nat) (ps : List Payload) :
    List Provenance.Copy :=
  (ps.filter (atRevision topic origin revision)).map
    (fun p => Provenance.report origin .text p.bit)

def flags (topic : Topic) (origin : Nat) (ps : List Payload) : Bool × Bool :=
  Provenance.flags origin (copies topic origin (latest topic origin ps) ps)

def reconciled (topic : Topic) (origin : Nat) (ps : List Payload) : Option Bool :=
  Provenance.reconciled (flags topic origin ps)

theorem flags_duplicate (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p ∈ ps) :
    flags topic origin (p :: ps) = flags topic origin ps := by
  unfold flags
  rw [latest_duplicate topic origin p ps h]
  let v := latest topic origin ps
  change Provenance.flags origin (copies topic origin v (p :: ps)) =
    Provenance.flags origin (copies topic origin v ps)
  cases hp : atRevision topic origin v p with
  | false => simp [copies, hp]
  | true =>
    have present : Provenance.report origin .text p.bit ∈ copies topic origin v ps :=
      List.mem_map.mpr ⟨p, List.mem_filter.mpr ⟨h, hp⟩, rfl⟩
    have eq : copies topic origin v (p :: ps) =
        Provenance.report origin .text p.bit :: copies topic origin v ps := by
      simp [copies, hp]
    rw [eq]
    simp [Provenance.flags, Provenance.marked_add_copy _ _ _ _ rfl rfl present]

theorem reconciled_duplicate (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p ∈ ps) :
    reconciled topic origin (p :: ps) = reconciled topic origin ps := by
  simp [reconciled, flags_duplicate topic origin p ps h]

theorem unrelated_topic_ignored (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p.topic ≠ topic) :
    flags topic origin (p :: ps) = flags topic origin ps := by
  have m : matchesLineage topic origin p = false := by simp [matchesLineage, h]
  simp [flags, latest, level, m, copies, atRevision]

/-- Missing origins never silently become independent evidence. -/
theorem unknown_origin_ignored (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p.origin = none) :
    flags topic origin (p :: ps) = flags topic origin ps := by
  have m : matchesLineage topic origin p = false := by simp [matchesLineage, h]
  simp [flags, latest, level, m, copies, atRevision]

/-- Distinct origin IDs do not imply independent random variables.
A separate common latent bit can generate both reports. This finite
support witness has equal marginals, not the independent joint support. -/
def correlatedBits : List (Bool × Bool) := [(false,false),(true,true)]
def productBits : List (Bool × Bool) :=
  [(false,false),(false,true),(true,false),(true,true)]

theorem distinct_not_independent :
    (false,true) ∉ correlatedBits ∧ (false,true) ∈ productBits := by decide

/-- Under uniform weighting of the listed rows, both coordinates have
probability 1/2 of true in both distributions; the correlated joint event
(false,true) has probability zero instead of 1/4. Counts avoid importing
any independence premise into the reconciliation rule. -/
theorem equal_marginals_different_joint :
    (correlatedBits.filter (fun p => p.1)).length * productBits.length =
      (productBits.filter (fun p => p.1)).length * correlatedBits.length ∧
    (correlatedBits.filter (fun p => p.2)).length * productBits.length =
      (productBits.filter (fun p => p.2)).length * correlatedBits.length ∧
    (correlatedBits.filter (fun p => !p.1 && p.2)).length * productBits.length ≠
      (productBits.filter (fun p => !p.1 && p.2)).length * correlatedBits.length := by decide

/-- Private endorsement and perceived expectation remain independent.
The public compliance witness is only one supplied rival rule, not a
psychological law: refusal is always an explicit choice. -/
structure Motive where
  endorsement : Bool
  empirical : Bool
  normative : Bool
  avoidsSanction : Bool
  willing : Bool

def complies (m : Motive) : Bool :=
  m.willing && (m.endorsement || m.avoidsSanction)

theorem refusal (m : Motive) (h : m.willing = false) : complies m = false := by
  simp [complies, h]

def sincere : Motive := ⟨true,true,true,false,true⟩
def pressured : Motive := ⟨false,true,true,true,true⟩

theorem same_compliance_opposite_endorsement :
    complies sincere = complies pressured ∧ sincere.endorsement ≠ pressured.endorsement := by
  decide

open SocialRoles ResourceAllocation

structure NormState (Role : Type v) (Group : Type w) (Scope : Type s)
    (Act : Type a) (Key : Type k) where
  core : ResourceAllocation.State Nat Role Group Scope Act Key
  endorsement : Nat → Topic → Option Bool
  log : List Delivery

def start (s : ResourceAllocation.State Nat Role Group Scope Act Key) :
    NormState Role Group Scope Act Key :=
  ⟨s, fun _ _ => none, []⟩

def observe (s : NormState Role Group Scope Act Key) (i : Nat) : List Payload :=
  view i s.log

/-- A private owner update is not a disclosure and never grants permission.
Own-attitude self-knowledge is not assumed by this observer interface. -/
def endorse (s : NormState Role Group Scope Act Key) (actor : Option Nat)
    (owner : Nat) (topic : Topic) (value : Option Bool) :
    NormState Role Group Scope Act Key :=
  ⟨s.core, fun i t => if actor = some owner ∧ i = owner ∧ t = topic
    then value else s.endorsement i t, s.log⟩

theorem endorse_hidden (s : NormState Role Group Scope Act Key) (actor : Option Nat)
    (owner : Nat) (topic : Topic) (value : Option Bool) (i : Nat) :
    observe (endorse s actor owner topic value) i = observe s i := rfl

theorem endorse_core (s : NormState Role Group Scope Act Key) (actor : Option Nat)
    (owner : Nat) (topic : Topic) (value : Option Bool) :
    (endorse s actor owner topic value).core = s.core := rfl

theorem endorse_wrong_owner (s : NormState Role Group Scope Act Key) (actor : Option Nat)
    (owner : Nat) (topic : Topic) (value : Option Bool) (h : actor ≠ some owner) :
    (endorse s actor owner topic value).endorsement = s.endorsement := by
  funext i t
  simp [endorse, h]

structure Config (Role : Type v) (Group : Type w) (Scope : Type s)
    (Act : Type a) (Key : Type k) where
  rules : Rules Nat Role Group Scope Act Key
  adminPermit : Network Nat Role Group → Nat → Edit Nat Role Group → Bool
  supplyPermit : Network Nat Role Group → Nat → Key → Bool → Nat → Bool
  /-- Trusted policy validates permitted audience, origin attribution and
  revision authority. An authenticated relay alone does not prove origin. -/
  reportPermit : ResourceAllocation.State Nat Role Group Scope Act Key → Delivery → Bool
  /-- A scoped external access/sanction policy, not private consent.
  Its jurisdiction and validity are explicit premises. It has no power
  to grant authorization or suppress a consent-control event. -/
  sanctionPermit : ResourceAllocation.State Nat Role Group Scope Act Key → Act → Nat → Bool

namespace Config
variable {Role : Type v} {Group : Type w} {Scope : Type s} {Act : Type a} {Key : Type k}

def deliver (c : Config Role Group Scope Act Key) (s : NormState Role Group Scope Act Key)
    (actor : Option Nat) (d : Delivery) : NormState Role Group Scope Act Key :=
  if actor = some d.relay ∧ c.reportPermit s.core d = true then
    ⟨s.core, s.endorsement, d :: s.log⟩
  else s

theorem deliver_core (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (actor : Option Nat) (d : Delivery) :
    (c.deliver s actor d).core = s.core := by
  unfold deliver
  split <;> rfl

theorem deliver_endorsement (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (actor : Option Nat) (d : Delivery) :
    (c.deliver s actor d).endorsement = s.endorsement := by
  unfold deliver
  split <;> rfl

theorem deliver_hidden (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (actor : Option Nat) (d : Delivery)
    (i : Nat) (h : i ∉ d.audience) : observe (c.deliver s actor d) i = observe s i := by
  unfold deliver
  split
  · exact hidden_delivery i d s.log h
  · rfl

theorem forged_rejected (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (actor : Option Nat) (d : Delivery)
    (h : actor ≠ some d.relay) : c.deliver s actor d = s := by
  simp [deliver, h]

/-- Only institutions in the current trusted footprint have a sanction
gate in this adapter. With an empty list there is no external sanction veto. -/
def eligible (c : Config Role Group Scope Act Key)
    (s : ResourceAllocation.State Nat Role Group Scope Act Key) (a : Act) : Bool :=
  (c.rules.contract.derive s.session.world.network a).institutions.all
    (c.sanctionPermit s a)

theorem no_institution_eligible (c : Config Role Group Scope Act Key)
    (s : ResourceAllocation.State Nat Role Group Scope Act Key) (a : Act)
    (h : (c.rules.contract.derive s.session.world.network a).institutions = []) :
    c.eligible s a = true := by simp [eligible, h]

variable [DecidableEq Scope] [DecidableEq Key]

def allowed (c : Config Role Group Scope Act Key) (s : NormState Role Group Scope Act Key)
    (q : Request Nat Scope Act) : Bool :=
  c.eligible s.core q.action && c.rules.allowed s.core q

theorem allowed_inherited (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (h : c.allowed s q = true) : c.rules.allowed s.core q = true :=
  (Bool.and_eq_true_iff.mp h).2

theorem approval_cannot_grant (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (actor : Option Nat) (d : Delivery) (denied : c.rules.allowed s.core q = false) :
    c.allowed (c.deliver s actor d) q = false := by
  simp [allowed, deliver_core, denied]

theorem report_allowed_unchanged (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (actor : Option Nat) (d : Delivery) :
    c.allowed (c.deliver s actor d) q = c.allowed s q := by
  simp [allowed, deliver_core]

theorem private_allowed_unchanged (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (actor : Option Nat) (owner : Nat) (topic : Topic) (value : Option Bool) :
    c.allowed (endorse s actor owner topic value) q = c.allowed s q := rfl

variable [DecidableEq Role] [DecidableEq Group]

/-- Reuse SR2 execution. The extra eligibility restriction applies only
to proposals, never to owner revocation or abstention. -/
def material (c : Config Role Group Scope Act Key) (s : NormState Role Group Scope Act Key)
    (e : ResourceAllocation.Event Nat Role Group Scope Act Key) :
    NormState Role Group Scope Act Key :=
  match e with
  | .proposal q =>
    if c.eligible s.core q.action then
      ⟨c.rules.attempt s.core q, s.endorsement, s.log⟩
    else s
  | .abstain => s
  | .consent actor event => ⟨ResourceAllocation.control s.core actor event, s.endorsement, s.log⟩
  | .supply actor key incoming amount =>
    ⟨c.rules.advance c.adminPermit c.supplyPermit s.core (.supply actor key incoming amount),
      s.endorsement, s.log⟩
  | .admin actor edit =>
    ⟨c.rules.advance c.adminPermit c.supplyPermit s.core (.admin actor edit),
      s.endorsement, s.log⟩

theorem revoke_independent (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (i : Nat) (k : Scope) :
    (c.material s (.consent (some i) (.revoke i k))).core.session.auth.granted i k = false :=
  SocialRoles.authenticated_revoke s.core.session i k

theorem material_balanced (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key)
    (e : ResourceAllocation.Event Nat Role Group Scope Act Key)
    (supply : Key → Nat) (h : s.core.book.Balanced supply) :
    (c.material s e).core.book.Balanced supply := by
  cases e with
  | proposal q =>
    by_cases eligible : c.eligible s.core q.action = true
    · simpa [material, eligible] using c.rules.attempt_balanced s.core q supply h
    · simpa [material, eligible] using h
  | abstain => exact h
  | consent actor event => exact h
  | supply actor key incoming amount =>
    exact c.rules.advance_balanced c.adminPermit c.supplyPermit s.core
      (.supply actor key incoming amount) supply h
  | admin actor edit => exact h

theorem material_log (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key)
    (e : ResourceAllocation.Event Nat Role Group Scope Act Key) :
    (c.material s e).log = s.log := by
  cases e with
  | proposal q => by_cases h : c.eligible s.core q.action = true <;> simp [material, h]
  | abstain => rfl
  | consent actor e => rfl
  | supply actor key incoming amount => rfl
  | admin actor edit => rfl

end Config

set_option genCtorIdx false in
inductive Event (Role : Type v) (Group : Type w) (Scope : Type s)
    (Act : Type a) (Key : Type k) where
  | material (event : ResourceAllocation.Event Nat Role Group Scope Act Key)
  | report (actor : Option Nat) (delivery : Delivery)
  | privateUpdate (actor : Option Nat) (owner : Nat) (topic : Topic) (value : Option Bool)

namespace Config
variable {Role : Type v} {Group : Type w} {Scope : Type s} {Act : Type a} {Key : Type k}
variable [DecidableEq Role] [DecidableEq Group] [DecidableEq Scope] [DecidableEq Key]

def advance (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) : Event Role Group Scope Act Key → NormState Role Group Scope Act Key
  | .material e => c.material s e
  | .report actor d => c.deliver s actor d
  | .privateUpdate actor owner topic value => endorse s actor owner topic value

def run (c : Config Role Group Scope Act Key) (s : NormState Role Group Scope Act Key) :
    List (Event Role Group Scope Act Key) → NormState Role Group Scope Act Key
  | [] => s
  | e :: es => c.run (c.advance s e) es

def atPrefix (c : Config Role Group Scope Act Key) (s : NormState Role Group Scope Act Key)
    (es : List (Event Role Group Scope Act Key)) (t : Nat) :
    NormState Role Group Scope Act Key := c.run s (es.take t)

theorem advance_balanced (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (e : Event Role Group Scope Act Key)
    (supply : Key → Nat) (h : s.core.book.Balanced supply) :
    (c.advance s e).core.book.Balanced supply := by
  cases e with
  | material e => exact c.material_balanced s e supply h
  | report actor d =>
    change (c.deliver s actor d).core.book.Balanced supply
    rw [deliver_core]
    exact h
  | privateUpdate actor owner topic value => exact h

theorem run_balanced (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (es : List (Event Role Group Scope Act Key))
    (supply : Key → Nat) (h : s.core.book.Balanced supply) :
    (c.run s es).core.book.Balanced supply := by
  induction es generalizing s with
  | nil => exact h
  | cons e es ih => exact ih _ (c.advance_balanced s e supply h)

end Config

/-- A hidden private update can produce opposite actual endorsements while
both projected records are unchanged. This is not a self-knowledge claim. -/
theorem opposite_private_same_view (s : NormState Role Group Scope Act Key)
    (owner : Nat) (topic : Topic) :
    (endorse s (some owner) owner topic (some true)).endorsement owner topic ≠
      (endorse s (some owner) owner topic (some false)).endorsement owner topic ∧
    ∀ i, observe (endorse s (some owner) owner topic (some true)) i =
      observe (endorse s (some owner) owner topic (some false)) i := by
  constructor
  · simp [endorse]
  · intro i
    rfl

end FRT.Continuation.SocialNorms
