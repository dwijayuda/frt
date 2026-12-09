import FRT.Research.Unified
import FRT.Research.NetworkOpportunity

namespace FRT.Continuation.SocialRoles

/-- Directed ties within a named role layer, and independently maintained
group incidence. The member list is a finite representation of a set;
order and repetition are not social attributes. -/
structure Network (Agent : Type u) (Role : Type v) (Group : Type w) where
  ties : Role → Agent → Agent → Bool
  members : Group → List Agent

def Network.layer (n : Network Agent Role Group) (r : Role) : NetworkOpportunity.Rel Agent :=
  fun a b => n.ties r a b = true

def Network.coMember (n : Network Agent Role Group) (a b : Agent) : Prop :=
  ∃ g, a ∈ n.members g ∧ b ∈ n.members g

def Network.opportunity (n : Network Agent Role Group) (r : Role)
    (context : NetworkOpportunity.Rel Agent) : NetworkOpportunity.Rel Agent :=
  NetworkOpportunity.Opportunity context (n.layer r)

def embedSingle {Agent : Type u} (ties : NetworkOpportunity.Rel Agent)
    [DecidableRel ties] : Network Agent Unit Unit :=
  ⟨fun _ a b => decide (ties a b), fun _ => []⟩

theorem embed_layer {Agent : Type u} (ties : NetworkOpportunity.Rel Agent)
    [DecidableRel ties] : (embedSingle ties).layer () = ties := by
  funext a b
  apply propext
  simp [embedSingle, Network.layer]

theorem embed_opportunity {Agent : Type u} (ties context : NetworkOpportunity.Rel Agent)
    [DecidableRel ties] :
    (embedSingle ties).opportunity () context = NetworkOpportunity.Opportunity context ties := by
  unfold Network.opportunity
  rw [embed_layer]

theorem embed_admissible {Agent : Type u} (ties next context approvals : NetworkOpportunity.Rel Agent)
    [DecidableRel ties] [DecidableRel next] :
    NetworkOpportunity.Admissible context ((embedSingle ties).layer ()) approvals
      ((embedSingle next).layer ()) ↔ NetworkOpportunity.Admissible context ties approvals next := by
  rw [embed_layer, embed_layer]

/-- The inherited partition is a restriction on one selected layer and
its contexts; other layers and membership lists need not obey it. -/
theorem layer_partition_history {Agent : Type u} {Role : Type v} {Group : Type w}
    {Partition : Type x} (partition : Agent → Partition) (r : Role)
    (nets : Nat → Network Agent Role Group) (context approvals : Nat → NetworkOpportunity.Rel Agent)
    (initial : NetworkOpportunity.WithinPartition partition ((nets 0).layer r))
    (contexts : ∀ t, NetworkOpportunity.WithinPartition partition (context t))
    (steps : ∀ t, NetworkOpportunity.Admissible (context t) ((nets t).layer r)
      (approvals t) ((nets (t+1)).layer r)) :
    ∀ t, NetworkOpportunity.WithinPartition partition ((nets t).layer r) :=
  NetworkOpportunity.no_cross_partition_history partition context
    (fun t => (nets t).layer r) approvals initial contexts steps

set_option genCtorIdx false in
inductive Edit (Agent : Type u) (Role : Type v) (Group : Type w) where
  | tie (role : Role) (source target : Agent) (present : Bool)
  | membership (group : Group) (members : List Agent)

def applyEdit [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (n : Network Agent Role Group) : Edit Agent Role Group → Network Agent Role Group
  | .tie r a b value =>
      { n with ties := fun k i j => if k = r ∧ i = a ∧ j = b then value else n.ties k i j }
  | .membership g xs =>
      { n with members := fun k => if k = g then xs else n.members k }

theorem tie_edit_preserves_members [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (n : Network Agent Role Group) (r : Role) (a b : Agent) (value : Bool) :
    (applyEdit n (.tie r a b value)).members = n.members := rfl

theorem membership_edit_preserves_ties [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (n : Network Agent Role Group) (g : Group) (xs : List Agent) :
    (applyEdit n (.membership g xs)).ties = n.ties := rfl

theorem tie_edit_other_layer [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (n : Network Agent Role Group) (r k : Role) (a b i j : Agent) (value : Bool)
    (different : k ≠ r) :
    (applyEdit n (.tie r a b value)).ties k i j = n.ties k i j := by
  simp [applyEdit, different]

theorem membership_edit_other_group [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (n : Network Agent Role Group) (g k : Group) (xs : List Agent) (different : k ≠ g) :
    (applyEdit n (.membership g xs)).members k = n.members k := by
  simp [applyEdit, different]

/-- The six roles are independent. Lists represent sets and may overlap.
This is a declared contract, not inference of authority from social status. -/
structure Footprint (Agent : Type u) where
  stakeholders : List Agent
  required : List Agent
  controllers : List Agent
  institutions : List Agent
  initiators : List Agent
  observers : List Agent

def sameMembers [DecidableEq Agent] (xs ys : List Agent) : Bool :=
  xs.all (fun i => decide (i ∈ ys)) && ys.all (fun i => decide (i ∈ xs))

theorem sameMembers_iff [DecidableEq Agent] (xs ys : List Agent) :
    sameMembers xs ys = true ↔
      (∀ i ∈ xs, i ∈ ys) ∧ (∀ i ∈ ys, i ∈ xs) := by
  simp [sameMembers, Bool.and_eq_true, List.all_eq_true]

structure Request (Agent : Type u) (Scope : Type v) (Act : Type w) where
  /-- Some identity is supplied by a trusted external boundary, none is unauthenticated. -/
  actor : Option Agent
  action : Act
  scope : Scope
  claimed : List Agent

structure Receipt (Agent : Type u) (Act : Type v) where
  action : Act
  audience : List Agent

def Receipt.visible [DecidableEq Agent] (receipt : Receipt Agent Act) (i : Agent) : Option Act :=
  if i ∈ receipt.audience then some receipt.action else none

theorem receipt_hidden [DecidableEq Agent] (receipt : Receipt Agent Act) (i : Agent)
    (denied : i ∉ receipt.audience) : receipt.visible i = none := by
  simp [Receipt.visible, denied]

structure World (Agent : Type u) (Role : Type v) (Group : Type w) (Act : Type a) where
  network : Network Agent Role Group
  receipts : List (Receipt Agent Act)

/-- A trusted event-kind contract, not a caller-controlled list or a legal or
psychological classifier. The role and group state is read again at execution.
The only joint effect in this minimal adapter is a scoped acceptance receipt. -/
structure Contract (Agent : Type u) (Role : Type v) (Group : Type w) (Scope : Type s) (Act : Type a) where
  derive : Network Agent Role Group → Act → Footprint Agent
  scopeFor : Network Agent Role Group → Act → Scope
  feasible : Network Agent Role Group → Act → Bool
  willing : Network Agent Role Group → Agent → Act → Bool
  controllerPermit : Network Agent Role Group → Act → Agent → Bool
  institutionPermit : Network Agent Role Group → Act → Agent → Bool

namespace Contract

variable {Agent : Type u} {Role : Type v} {Group : Type w} {Scope : Type s} {Act : Type a}
variable [DecidableEq Agent] [DecidableEq Scope]

def validate (c : Contract Agent Role Group Scope Act) (w : World Agent Role Group Act)
    (r : Request Agent Scope Act) : Bool :=
  sameMembers r.claimed (c.derive w.network r.action).required &&
    decide (r.scope = c.scopeFor w.network r.action)

def gate (c : Contract Agent Role Group Scope Act) (w : World Agent Role Group Act)
    (r : Request Agent Scope Act) : Bool :=
  c.validate w r &&
    ((match r.actor with
      | none => false
      | some i => decide (i ∈ (c.derive w.network r.action).initiators)) &&
      (c.feasible w.network r.action &&
        ((c.derive w.network r.action).controllers.all (c.controllerPermit w.network r.action) &&
          (c.derive w.network r.action).institutions.all (c.institutionPermit w.network r.action))))

/-- Reuse the existing nonempty personal-grant and willingness guard.
Scope and footprint are revalidated before each attempt. -/
def kernel (c : Contract Agent Role Group Scope Act) :
    RelationalKernel (World Agent Role Group Act) Agent Scope (Request Agent Scope Act) (List Act) where
  required := fun r => r.claimed
  scope := fun r => r.scope
  feasible := c.gate
  willing := fun w i r => c.willing w.network i r.action
  transition := fun r w =>
    { w with receipts := ⟨r.action, (c.derive w.network r.action).observers⟩ :: w.receipts }
  observe := fun i w => w.receipts.filterMap (fun receipt => receipt.visible i)

theorem allowed_exact (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (h : c.kernel.allowed s r = true) :
    ((∀ i ∈ r.claimed, i ∈ (c.derive s.world.network r.action).required) ∧
      (∀ i ∈ (c.derive s.world.network r.action).required, i ∈ r.claimed)) ∧
      r.scope = c.scopeFor s.world.network r.action := by
  have g : c.gate s.world r = true := ((c.kernel.allowed_iff s r).mp h).2.1
  have v : c.validate s.world r = true := (Bool.and_eq_true_iff.mp g).1
  exact ⟨(sameMembers_iff _ _).mp (Bool.and_eq_true_iff.mp v).1,
    of_decide_eq_true (Bool.and_eq_true_iff.mp v).2⟩

theorem omitted_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (needed : i ∈ (c.derive s.world.network r.action).required)
    (missing : i ∉ r.claimed) : c.kernel.allowed s r = false := by
  cases h : c.kernel.allowed s r with
  | false => rfl
  | true => exact False.elim (missing ((c.allowed_exact s r h).1.2 i needed))

theorem excess_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (extra : i ∈ r.claimed)
    (unneeded : i ∉ (c.derive s.world.network r.action).required) :
    c.kernel.allowed s r = false := by
  cases h : c.kernel.allowed s r with
  | false => rfl
  | true => exact False.elim (unneeded ((c.allowed_exact s r h).1.1 i extra))

theorem actual_denial_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (needed : i ∈ (c.derive s.world.network r.action).required)
    (denied : s.auth.granted i (c.scopeFor s.world.network r.action) = false) :
    c.kernel.allowed s r = false := by
  cases h : c.kernel.allowed s r with
  | false => rfl
  | true =>
    have exactness := c.allowed_exact s r h
    have d : s.auth.granted i r.scope = false := exactness.2.symm ▸ denied
    have blocked := c.kernel.denied_blocks s r (exactness.1.2 i needed) d
    exact False.elim (Bool.noConfusion (h.symm.trans blocked))

theorem unauthenticated_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (unknown : r.actor = none) : c.kernel.allowed s r = false := by
  simp [RelationalKernel.allowed, kernel, gate, unknown]

/-- Varying personal grants outside the declared validated list cannot by
itself change the decision. Controller and institutional checks still apply. -/
theorem grant_irrelevant_outside_list (c : Contract Agent Role Group Scope Act)
    (w : World Agent Role Group Act) (a b : Authorization Agent Scope)
    (r : Request Agent Scope Act)
    (same : ∀ i ∈ r.claimed,
      a.active i = b.active i ∧ a.granted i r.scope = b.granted i r.scope) :
    c.kernel.allowed ⟨w, a⟩ r = true ↔ c.kernel.allowed ⟨w, b⟩ r = true := by
  rw [c.kernel.allowed_iff, c.kernel.allowed_iff]
  constructor
  · intro h
    refine ⟨⟨h.1.1, ?_⟩, h.2⟩
    intro i hi
    have before := h.1.2 i hi
    have eqs := same i hi
    exact ⟨eqs.1.symm ▸ before.1, eqs.2.symm ▸ before.2⟩
  · intro h
    refine ⟨⟨h.1.1, ?_⟩, h.2⟩
    intro i hi
    have after := h.1.2 i hi
    have eqs := same i hi
    exact ⟨eqs.1 ▸ after.1, eqs.2 ▸ after.2⟩

/-- Diagnostic reasons are for an explicitly authorized analyst, not the
participant observation projection. A declined/unauthorized proposal still
has no joint effect. The diagnostic never overrides the kernel decision. -/
set_option genCtorIdx false in
inductive Denial where
  | malformed
  | initiator
  | unavailable
  | controller
  | institution
  | personal
  | unwilling
  | inconsistent
  deriving DecidableEq

def denialReason (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act) : Denial :=
  let f := c.derive s.world.network r.action
  if !c.validate s.world r || r.claimed.isEmpty then .malformed
  else if !(match r.actor with
      | none => false
      | some i => decide (i ∈ f.initiators)) then .initiator
  else if !c.feasible s.world.network r.action then .unavailable
  else if !(f.controllers.all (c.controllerPermit s.world.network r.action)) then .controller
  else if !(f.institutions.all (c.institutionPermit s.world.network r.action)) then .institution
  else if !authorized s.auth r.claimed r.scope then .personal
  else if !(r.claimed.all fun i => c.willing s.world.network i r.action) then .unwilling
  else .inconsistent

def diagnostic (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act) :
    Option Denial :=
  if c.kernel.allowed s r then none else some (c.denialReason s r)

theorem diagnostic_none_iff (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act) :
    c.diagnostic s r = none ↔ c.kernel.allowed s r = true := by
  cases h : c.kernel.allowed s r <;> simp [diagnostic, h]

theorem attempt_network_unchanged (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act) :
    (c.kernel.attempt s r).world.network = s.world.network := by
  unfold RelationalKernel.attempt
  split <;> rfl

theorem controller_denial_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (member : i ∈ (c.derive s.world.network r.action).controllers)
    (denied : c.controllerPermit s.world.network r.action i = false) :
    c.kernel.allowed s r = false := by
  cases h : c.kernel.allowed s r with
  | false => rfl
  | true =>
    have g : c.gate s.world r = true := ((c.kernel.allowed_iff s r).mp h).2.1
    have rest := (Bool.and_eq_true_iff.mp g).2
    have checks := (Bool.and_eq_true_iff.mp rest).2
    have permits := (Bool.and_eq_true_iff.mp checks).2
    have all := (Bool.and_eq_true_iff.mp permits).1
    have yes := List.all_eq_true.mp all i member
    exact False.elim (Bool.noConfusion (denied.symm.trans yes))

theorem institution_denial_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (member : i ∈ (c.derive s.world.network r.action).institutions)
    (denied : c.institutionPermit s.world.network r.action i = false) :
    c.kernel.allowed s r = false := by
  cases h : c.kernel.allowed s r with
  | false => rfl
  | true =>
    have g : c.gate s.world r = true := ((c.kernel.allowed_iff s r).mp h).2.1
    have rest := (Bool.and_eq_true_iff.mp g).2
    have checks := (Bool.and_eq_true_iff.mp rest).2
    have permits := (Bool.and_eq_true_iff.mp checks).2
    have all := (Bool.and_eq_true_iff.mp permits).2
    have yes := List.all_eq_true.mp all i member
    exact False.elim (Bool.noConfusion (denied.symm.trans yes))

end Contract

/-- Role administration is separately scoped. A permitted edit changes only
the network; it never silently grants or revokes interpersonal consent.
The permission function is a trusted jurisdiction policy. -/
def roleUpdate [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (permit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (s : Session (World Agent Role Group Act) Agent Scope) (actor : Option Agent)
    (e : Edit Agent Role Group) : Session (World Agent Role Group Act) Agent Scope :=
  match actor with
  | none => s
  | some i => if permit s.world.network i e then
      { s with world := { s.world with network := applyEdit s.world.network e } }
    else s

theorem roleUpdate_auth_unchanged [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (permit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (s : Session (World Agent Role Group Act) Agent Scope) (actor : Option Agent)
    (e : Edit Agent Role Group) : (roleUpdate permit s actor e).auth = s.auth := by
  cases actor with
  | none => rfl
  | some i =>
    by_cases h : permit s.world.network i e = true <;> simp [roleUpdate, h]

theorem roleUpdate_denied [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (permit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (s : Session (World Agent Role Group Act) Agent Scope) (i : Agent)
    (e : Edit Agent Role Group) (denied : permit s.world.network i e = false) :
    roleUpdate permit s (some i) e = s := by simp [roleUpdate, denied]

theorem roleUpdate_receipts_unchanged [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (permit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (s : Session (World Agent Role Group Act) Agent Scope) (actor : Option Agent)
    (e : Edit Agent Role Group) :
    (roleUpdate permit s actor e).world.receipts = s.world.receipts := by
  cases actor with
  | none => rfl
  | some i =>
    by_cases h : permit s.world.network i e = true <;> simp [roleUpdate, h]

theorem tie_edit_other_cell [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (n : Network Agent Role Group) (r k : Role) (a b i j : Agent) (value : Bool)
    (different : k ≠ r ∨ i ≠ a ∨ j ≠ b) :
    (applyEdit n (.tie r a b value)).ties k i j = n.ties k i j := by
  rcases different with h | h | h <;> simp [applyEdit, h]

/-- Consent control bypasses unrelated role and institution gates. Identity
verification itself is external; none is rejected, wrong owner is a stutter. -/
def control [DecidableEq Agent] [DecidableEq Scope]
    (s : Session WorldType Agent Scope) (actor : Option Agent)
    (e : ConsentEvent Agent Scope) : Session WorldType Agent Scope :=
  match actor with
  | none => s
  | some i => submit s i e

theorem authenticated_revoke [DecidableEq Agent] [DecidableEq Scope]
    (s : Session WorldType Agent Scope) (i : Agent) (k : Scope) :
    (control s (some i) (.revoke i k)).auth.granted i k = false := by
  simp [control, submit, eventOwner, Authorization.applyEvent, Authorization.revoke]

theorem wrong_owner_control [DecidableEq Agent] [DecidableEq Scope]
    (s : Session WorldType Agent Scope) (i : Agent) (e : ConsentEvent Agent Scope)
    (wrong : i ≠ eventOwner e) : control s (some i) e = s :=
  submit_wrong_owner s i e wrong

theorem control_world_unchanged [DecidableEq Agent] [DecidableEq Scope]
    (s : Session WorldType Agent Scope) (actor : Option Agent) (e : ConsentEvent Agent Scope) :
    (control s actor e).world = s.world := by
  cases actor with
  | none => rfl
  | some i => exact submit_world_unchanged s i e

/-- A later permitted administrative edit cannot restore a revoked grant. -/
theorem revoke_then_roleUpdate [DecidableEq Agent] [DecidableEq Role]
    [DecidableEq Group] [DecidableEq Scope]
    (permit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (s : Session (World Agent Role Group Act) Agent Scope) (i : Agent) (k : Scope)
    (actor : Option Agent) (e : Edit Agent Role Group) :
    (roleUpdate permit (control s (some i) (.revoke i k)) actor e).auth.granted i k = false := by
  rw [roleUpdate_auth_unchanged]
  exact authenticated_revoke s i k

/-- Withdrawal delivered before a proposal blocks that proposal if the
owner is still required for its current scope. No role/access gate can
restore the withdrawn grant. This is serialized execution, not a liveness claim. -/
theorem revoke_blocks_current [DecidableEq Agent] [DecidableEq Scope]
    (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (needed : i ∈ (c.derive s.world.network r.action).required) :
    c.kernel.allowed (control s (some i) (.revoke i (c.scopeFor s.world.network r.action))) r = false := by
  have unchanged := control_world_unchanged s (some i) (.revoke i (c.scopeFor s.world.network r.action))
  apply c.actual_denial_blocks
  · rw [unchanged]
    exact needed
  · rw [unchanged]
    exact authenticated_revoke s i (c.scopeFor s.world.network r.action)

end FRT.Continuation.SocialRoles
