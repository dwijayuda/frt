import FRT.Research.ResourceAllocation

namespace FRT.Continuation.AvailabilityHistory
open SocialRoles ResourceAllocation

/-- A received claim, not a proof of availability. asOf is the claimed
snapshot index; receivedAt is the local model's serialized event index. -/
structure Entry (Agent : Type u) where
  source : Agent
  asOf : Nat
  receivedAt : Nat
  value : Bool

structure Report (Agent : Type u) (Act : Type v) where
  source : Agent
  recipient : Agent
  action : Act
  asOf : Nat
  value : Bool

structure ViewState (Agent : Type u) (Role : Type v) (Group : Type w)
    (Scope : Type s) (Act : Type a) (Key : Type k) where
  core : ResourceAllocation.State Agent Role Group Scope Act Key
  tick : Nat
  records : Agent → Act → Option (Entry Agent)

def start (s : ResourceAllocation.State Agent Role Group Scope Act Key) :
    ViewState Agent Role Group Scope Act Key :=
  ⟨s, 0, fun _ _ => none⟩

/-- Unknown and explicit negative reports are distinct records. This one
declared selection rule treats both as not selected, not as facts. -/
def perceived (s : ViewState Agent Role Group Scope Act Key) (i : Agent) (a : Act) : Bool :=
  match s.records i a with
  | none => false
  | some e => e.value

def chooseFrom (s : ViewState Agent Role Group Scope Act Key)
    (i : Agent) (engage : Bool) (menu : List Act) : Option Act :=
  select engage (perceived s i) menu

theorem choice_record_equal (s t : ViewState Agent Role Group Scope Act Key)
    (i : Agent) (engage : Bool) (menu : List Act)
    (h : ∀ a ∈ menu, s.records i a = t.records i a) :
    chooseFrom s i engage menu = chooseFrom t i engage menu := by
  apply select_equal
  intro a member
  unfold perceived
  rw [h a member]

theorem choice_abstains (s : ViewState Agent Role Group Scope Act Key)
    (i : Agent) (menu : List Act) : chooseFrom s i false menu = none := rfl

theorem initial_unknown (s : ResourceAllocation.State Agent Role Group Scope Act Key)
    (i : Agent) (a : Act) : (start s).records i a = none := rfl

/-- Explicit message-delivery policy, not a guarantee of truthful content,
real-world authentication or communication reliability. This adapter accepts
equal asOf indices by latest receipt; strictly older claims are rejected. -/
structure Config (Agent : Type u) (Role : Type v) (Group : Type w)
    (Scope : Type s) (Act : Type a) (Key : Type k) where
  rules : Rules Agent Role Group Scope Act Key
  adminPermit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool
  supplyPermit : Network Agent Role Group → Agent → Key → Bool → Nat → Bool
  reportPermit : ResourceAllocation.State Agent Role Group Scope Act Key →
    Agent → Agent → Act → Bool

def fresh (old : Option (Entry Agent)) (asOf : Nat) : Bool :=
  match old with
  | none => true
  | some e => decide (e.asOf ≤ asOf)

namespace Config

variable {Agent : Type u} {Role : Type v} {Group : Type w}
    {Scope : Type s} {Act : Type a} {Key : Type k}
variable [DecidableEq Agent] [DecidableEq Act]

def reportGate (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) : Bool :=
  decide (actor = some m.source) &&
    (c.reportPermit s.core m.source m.recipient m.action &&
      (decide (m.asOf ≤ s.tick) && fresh (s.records m.recipient m.action) m.asOf))

def deliver (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) : ViewState Agent Role Group Scope Act Key :=
  ⟨s.core, s.tick + 1, fun i a =>
    if c.reportGate s actor m && decide (i = m.recipient ∧ a = m.action)
    then some ⟨m.source, m.asOf, s.tick + 1, m.value⟩ else s.records i a⟩

theorem deliver_core (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) : (c.deliver s actor m).core = s.core := rfl

theorem deliver_tick (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) : (c.deliver s actor m).tick = s.tick + 1 := rfl

theorem deliver_other (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (i : Agent) (a : Act)
    (other : ¬ (i = m.recipient ∧ a = m.action)) :
    (c.deliver s actor m).records i a = s.records i a := by
  simp [deliver, other]

theorem deliver_denied (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (denied : c.reportGate s actor m = false) :
    (c.deliver s actor m).records = s.records := by
  funext i a
  simp [deliver, denied]

theorem deliver_accepted (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (ok : c.reportGate s actor m = true) :
    (c.deliver s actor m).records m.recipient m.action =
      some ⟨m.source, m.asOf, s.tick + 1, m.value⟩ := by
  simp [deliver, ok]

theorem forged_rejected (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (forged : actor ≠ some m.source) :
    (c.deliver s actor m).records = s.records := by
  apply c.deliver_denied
  simp [reportGate, forged]

theorem future_rejected (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (future : s.tick < m.asOf) :
    (c.deliver s actor m).records = s.records := by
  apply c.deliver_denied
  have no : ¬ m.asOf ≤ s.tick := Nat.not_le.mpr future
  simp [reportGate, no]

theorem older_rejected (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (e : Entry Agent)
    (old : s.records m.recipient m.action = some e) (older : m.asOf < e.asOf) :
    (c.deliver s actor m).records = s.records := by
  apply c.deliver_denied
  have no : ¬ e.asOf ≤ m.asOf := Nat.not_le.mpr older
  simp [reportGate, fresh, old, no]

variable [DecidableEq Role] [DecidableEq Group] [DecidableEq Scope] [DecidableEq Key]

def material (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key)
    (e : ResourceAllocation.Event Agent Role Group Scope Act Key) :
    ViewState Agent Role Group Scope Act Key :=
  ⟨c.rules.advance c.adminPermit c.supplyPermit s.core e, s.tick + 1, s.records⟩

omit [DecidableEq Act] in
theorem material_records (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key)
    (e : ResourceAllocation.Event Agent Role Group Scope Act Key) :
    (c.material s e).records = s.records := rfl

end Config

set_option genCtorIdx false in
inductive Event (Agent : Type u) (Role : Type v) (Group : Type w)
    (Scope : Type s) (Act : Type a) (Key : Type k) where
  | material (event : ResourceAllocation.Event Agent Role Group Scope Act Key)
  | report (actor : Option Agent) (message : Report Agent Act)

/-- Erase information-only events while preserving material event order. -/
def materialEvents : List (Event Agent Role Group Scope Act Key) →
    List (ResourceAllocation.Event Agent Role Group Scope Act Key)
  | [] => []
  | .material e :: es => e :: materialEvents es
  | .report _ _ :: es => materialEvents es

namespace Config
variable {Agent : Type u} {Role : Type v} {Group : Type w}
    {Scope : Type s} {Act : Type a} {Key : Type k}
variable [DecidableEq Agent] [DecidableEq Act] [DecidableEq Role] [DecidableEq Group]
    [DecidableEq Scope] [DecidableEq Key]

def advance (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) :
    Event Agent Role Group Scope Act Key → ViewState Agent Role Group Scope Act Key
  | .material e => c.material s e
  | .report actor m => c.deliver s actor m

def run (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) :
    List (Event Agent Role Group Scope Act Key) → ViewState Agent Role Group Scope Act Key
  | [] => s
  | e :: es => c.run (c.advance s e) es

theorem advance_tick (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key)
    (e : Event Agent Role Group Scope Act Key) :
    (c.advance s e).tick = s.tick + 1 := by
  cases e <;> rfl

theorem run_tick (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key)
    (es : List (Event Agent Role Group Scope Act Key)) :
    (c.run s es).tick = s.tick + es.length := by
  induction es generalizing s with
  | nil => simp [run]
  | cons e es ih =>
    change (c.run (c.advance s e) es).tick = s.tick + (e :: es).length
    rw [ih, advance_tick]
    simp
    omega

theorem advance_balanced (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (e : Event Agent Role Group Scope Act Key)
    (supply : Key → Nat) (h : s.core.book.Balanced supply) :
    (c.advance s e).core.book.Balanced supply := by
  cases e with
  | material e => exact c.rules.advance_balanced c.adminPermit c.supplyPermit s.core e supply h
  | report actor m => exact h

theorem run_balanced (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key)
    (es : List (Event Agent Role Group Scope Act Key))
    (supply : Key → Nat) (h : s.core.book.Balanced supply) :
    (c.run s es).core.book.Balanced supply := by
  induction es generalizing s with
  | nil => exact h
  | cons e es ih => exact ih _ (c.advance_balanced s e supply h)

/-- Information-only events cannot change the material history under
this fixed submitted material-event sequence. This does not claim that
agents' later choices are independent of their records. -/
theorem run_material_projection (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key)
    (es : List (Event Agent Role Group Scope Act Key)) :
    (c.run s es).core =
      c.rules.runEvents c.adminPermit c.supplyPermit s.core (materialEvents es) := by
  induction es generalizing s with
  | nil => rfl
  | cons e es ih =>
    cases e with
    | material event => exact ih (c.material s event)
    | report actor m => exact ih (c.deliver s actor m)

/-- Snapshot at a prefix of a submitted serial event history. If t exceeds
its length, this reads the final state (no fictitious extra events). -/
def atPrefix (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key)
    (es : List (Event Agent Role Group Scope Act Key)) (t : Nat) :
    ViewState Agent Role Group Scope Act Key := c.run s (es.take t)

end Config

end FRT.Continuation.AvailabilityHistory
