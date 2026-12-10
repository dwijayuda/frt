import Std

/-! SJ7 finite symbolic certificate. All score coordinates are nonnegative
    integers divided by the positive, declared common grid. Physical times
    in this slice are integer milliseconds. No empirical validity is implied. -/
namespace FTSJM.SJ7

-- Use distinct standard finite types, rather than new enum inductives:
-- Lean 4.36 generates unsafe ctorIdx._impl declarations for custom enums.
-- Keeping the strict audit intact is preferable to allowlisting those names.
abbrev Role := Fin 7
abbrev Pitch := Fin 5
abbrev Evidence := Fin 4

namespace Role
def vocal : Role := 0
def drone : Role := 1
def reference : Role := 2
def interlock0 : Role := 3
def interlock1 : Role := 4
def internal : Role := 5
def closing : Role := 6
def code (r : Role) : Nat := r.val
end Role

namespace Pitch
def a : Pitch := 0
def b : Pitch := 1
def c : Pitch := 2
def d : Pitch := 3
def e : Pitch := 4
def cents (p : Pitch) : Nat :=
  match p.val with
  | 0 => 0 | 1 => 170 | 2 => 430 | 3 => 690 | _ => 930
end Pitch

namespace Evidence
def supported : Evidence := 0
def unknown : Evidence := 1
def conflict : Evidence := 2
def refuted : Evidence := 3
end Evidence

structure EventId where
  role : Role
  serial : Nat
  deriving DecidableEq, Repr

structure Event where
  key : EventId
  start : Nat
  stop : Nat
  pitch : Option Pitch
  attack : Bool
  origin : Option EventId
  carrier : Option Nat
  deriving DecidableEq, Repr

structure Plan where
  role : Role
  choice : Nat
  events : List Event
  deriving DecidableEq, Repr

structure Marker where
  key : EventId
  atTick : Nat
  ownerCycle : Nat
  closing : Bool
  deriving DecidableEq, Repr

structure PhoneWindow where
  syllable : Nat
  phase : String
  startMs : Nat
  stopMs : Nat
  voiced : Bool
  deriving DecidableEq, Repr

structure ContourPiece where
  startMs : Nat
  stopMs : Nat
  fromCents : Int
  toCents : Int
  deriving DecidableEq, Repr

structure VocalPayload where
  horizon : Nat
  sourceVersion : String
  evidenceVersion : String
  contextVersion : String
  syllables : List String
  carriers : List (List EventId)
  alignment : List Nat
  phones : List PhoneWindow
  contour : List ContourPiece
  dynamics : Nat × Nat
  pitchAllowance : Int × Int
  occupancyBand : Int × Int
  occupancyFraction : Nat × Nat
  resourceCapacity : Nat
  resourceInitial : Nat
  resourceDeltas : List Int
  resourceTrace : List Nat
  deriving DecidableEq, Repr

structure VocalProjection where
  events : List Event
  clock : List (Nat × Nat)
  payload : VocalPayload
  deriving DecidableEq, Repr

structure Demand where
  key : EventId
  amount : Nat
  deriving DecidableEq, Repr

structure Resource where
  id : Nat
  capacities : List Nat
  demands : List Demand
  -- Explicit simultaneous point demand, added to occupancy at the point.
  batches : List (Nat × Nat)
  deriving DecidableEq, Repr

structure Arrangement where
  grid : Nat
  horizon : Nat
  context : Nat
  plans : List Plan
  markers : List Marker
  clock : List (Nat × Nat)
  vocal : VocalPayload
  deriving DecidableEq, Repr

structure Profile where
  grid : Nat
  horizon : Nat
  context : Nat
  evidence : Evidence
  roles : List Role
  domains : List Plan
  cycleStart : Nat
  period : Nat
  slots0 : List Nat
  slots1 : List Nat
  slots : List Nat
  pulses : List (Nat × Nat)
  resources : List Resource
  allowedPairs : List (Nat × Nat)
  markers : List Marker
  clock : List (Nat × Nat)
  vocal : VocalProjection
  closeMs : Nat
  arrivalPitch : Int
  lagLow : Int
  lagHigh : Int
  deriving DecidableEq, Repr

def Arrangement.events (a : Arrangement) : List Event :=
  a.plans.flatMap (·.events)

def vocalOnly (e : Event) : Bool :=
  decide (e.key.role = Role.vocal ∨ e.key.role = Role.drone)

def projectVocal (es : List Event) (clock : List (Nat × Nat))
    (v : VocalPayload) : VocalProjection :=
  ⟨es.filter vocalOnly, clock.filter (fun k => decide (k.1 ≤ v.horizon)), v⟩

def projection (a : Arrangement) : VocalProjection :=
  projectVocal a.events a.clock a.vocal

def attackProjection (es : List Event) : List (EventId × Nat × Option Nat) :=
  es.filterMap fun e => if e.attack then some (e.key, e.start, e.carrier) else none

def attackOnsets (a : Arrangement) (role : Role) : List Nat :=
  (a.events.filter fun e => e.attack && decide (e.key.role = role)).map (·.start)

def selected (a : Arrangement) (role : Role) : Option Nat :=
  (a.plans.find? (fun p => decide (p.role = role))).map (·.choice)

def capacityAt (r : Resource) (t : Nat) : Nat :=
  (r.capacities[t]?).getD 0

def load (a : Arrangement) (r : Resource) (t : Nat) : Nat :=
  (r.demands.map fun d =>
    if a.events.any (fun e => decide (e.key = d.key ∧ e.pitch ≠ none ∧
        e.start ≤ t ∧ t < e.stop)) then d.amount else 0).sum

-- Independent rational-time membership: n/d measured in grid units.
-- Direct cross-multiplication, without first rounding to a cell.
def rationalLoad (a : Arrangement) (r : Resource) (n d : Nat) : Nat :=
  (r.demands.map fun demand =>
    if a.events.any (fun e => decide (e.key = demand.key ∧ e.pitch ≠ none ∧
        e.start * d ≤ n ∧ n < e.stop * d)) then demand.amount else 0).sum

def pointLoad (a : Arrangement) (r : Resource) (t : Nat) : Nat :=
  load a r t + ((r.batches.filter fun b => decide (b.1 = t)).map Prod.snd).sum

def lastArrival (v : VocalPayload) : Option (Nat × Int) :=
  match v.contour.getLast? with
  | none => none
  | some x => if x.fromCents = x.toCents then some (x.startMs, x.fromCents) else none

-- Declarative predicates are stated over the supplied mathematical objects,
-- not over the return value of the checker.
namespace Spec

abbrev LocalEvent (a : Arrangement) (plan : Plan) (e : Event) : Prop :=
  e.key.role = plan.role ∧ e.start < e.stop ∧ e.stop ≤ a.horizon ∧
  (e.pitch = none → e.attack = false ∧ e.origin = none ∧ e.carrier = none) ∧
  (e.pitch ≠ none → e.origin ≠ none)

abbrev OriginMatch (e q : Event) : Prop :=
  e.origin = some q.key ∧ q.key.role = e.key.role ∧ q.pitch = e.pitch ∧
  q.attack = true ∧ q.carrier = e.carrier ∧
  ((e.attack = true ∧ e.key = q.key) ∨
   (e.attack = false ∧ e.key ≠ q.key ∧ q.stop ≤ e.start))

abbrev PredecessorMatch (e q : Event) : Prop :=
  q.key ≠ e.key ∧ q.key.role = e.key.role ∧ q.origin = e.origin ∧
  q.pitch = e.pitch ∧ q.carrier = e.carrier ∧ q.stop = e.start

def Origin (a : Arrangement) (e : Event) : Prop :=
  if e.pitch.isSome then
    (∃ q ∈ a.events, OriginMatch e q) ∧
    (if e.attack then True else ∃ q ∈ a.events, PredecessorMatch e q)
  else True

abbrev MarkerMatch (p : Profile) (m : Marker) (e : Event) : Prop :=
  m.key = e.key ∧ m.atTick = e.start ∧ e.attack = true ∧ e.pitch ≠ none ∧
  m.ownerCycle = p.cycleStart ∧
  (if m.closing then m.atTick = p.cycleStart + p.period
   else p.cycleStart ≤ m.atTick ∧ m.atTick < p.cycleStart + p.period)

def Reference (p : Profile) (a : Arrangement) : Prop :=
  p.grid > 0 ∧ p.period > 0 ∧ a.grid = p.grid ∧ a.horizon = p.horizon ∧
  a.plans.map (·.role) = p.roles ∧ p.roles.Nodup ∧
  (a.events.map (·.key)).Nodup ∧
  (∀ plan ∈ a.plans, plan ∈ p.domains ∧
    ∀ e ∈ plan.events, LocalEvent a plan e ∧ Origin a e) ∧
  a.markers = p.markers ∧
  (∀ m ∈ a.markers, ∃ e ∈ a.events, MarkerMatch p m e)

abbrev Pulse (a : Arrangement) (cell : Nat × Nat) : Prop :=
  cell.1 < cell.2 ∧
  ((attackOnsets a Role.interlock0).filter
    (fun t => decide (cell.1 ≤ t ∧ t < cell.2))).length = 1 ∧
  ((attackOnsets a Role.interlock1).filter
    (fun t => decide (cell.1 ≤ t ∧ t < cell.2))).length = 1

def Slots (p : Profile) (a : Arrangement) : Prop :=
  attackOnsets a Role.interlock0 = p.slots0 ∧
  attackOnsets a Role.interlock1 = p.slots1 ∧
  p.slots = p.slots0 ++ p.slots1 ∧ p.slots.Nodup ∧
  (∀ cell ∈ p.pulses, Pulse a cell)

abbrev DemandMatch (d : Demand) (e : Event) : Prop :=
  d.key = e.key ∧ e.pitch ≠ none

def ResourceSafe (a : Arrangement) (r : Resource) : Prop :=
  (∀ t : Nat, t < a.horizon → load a r t ≤ capacityAt r t) ∧
  (∀ b ∈ r.batches, b.1 < a.horizon ∧ pointLoad a r b.1 ≤ capacityAt r b.1)

def ResourceValid (a : Arrangement) (r : Resource) : Prop :=
  r.capacities.length = a.horizon ∧ (r.demands.map (·.key)).Nodup ∧
  (∀ d ∈ r.demands, ∃ e ∈ a.events, DemandMatch d e) ∧ ResourceSafe a r

def Resources (p : Profile) (a : Arrangement) : Prop :=
  (p.resources.map (·.id)).Nodup ∧ ∀ r ∈ p.resources, ResourceValid a r

abbrev PairMatch (a : Arrangement) (pair : Nat × Nat) : Prop :=
  selected a Role.interlock0 = some pair.1 ∧ selected a Role.interlock1 = some pair.2

def Joint (p : Profile) (a : Arrangement) : Prop :=
  a.context = p.context ∧ ∃ pair ∈ p.allowedPairs, PairMatch a pair

abbrev Clock (p : Profile) (a : Arrangement) : Prop :=
  a.clock = p.clock ∧ (p.cycleStart + p.period, p.closeMs) ∈ a.clock

abbrev Arrival (p : Profile) (a : Arrangement) : Prop :=
  match lastArrival a.vocal with
  | none => False
  | some (ms, pitch) =>
    pitch = p.arrivalPitch ∧ p.lagLow ≤ (Int.ofNat ms - Int.ofNat p.closeMs) ∧
    (Int.ofNat ms - Int.ofNat p.closeMs) ≤ p.lagHigh

instance (p : Profile) (a : Arrangement) : Decidable (Arrival p a) := by
  unfold Arrival
  split <;> infer_instance

def Valid (p : Profile) (a : Arrangement) : Prop :=
  p.evidence = Evidence.supported ∧ Reference p a ∧ Slots p a ∧ Resources p a ∧
  Joint p a ∧ projection a = p.vocal ∧ Clock p a ∧ Arrival p a

end Spec

def checkOrigin (a : Arrangement) (e : Event) : Bool :=
  if e.pitch.isSome then
    a.events.any (fun q => decide (Spec.OriginMatch e q)) &&
    (if e.attack then true else a.events.any (fun q => decide (Spec.PredecessorMatch e q)))
  else true

theorem origin_iff (a : Arrangement) (e : Event) :
    checkOrigin a e = true ↔ Spec.Origin a e := by
  cases h : e.pitch.isSome <;> cases ha : e.attack <;>
    simp [checkOrigin, Spec.Origin, h, ha, List.any_eq_true, Bool.and_eq_true] <;>
    simp [Spec.OriginMatch, ha]

def checkPlan (p : Profile) (a : Arrangement) (plan : Plan) : Bool :=
  decide (plan ∈ p.domains) &&
  plan.events.all (fun e => decide (Spec.LocalEvent a plan e) && checkOrigin a e)

def checkReference (p : Profile) (a : Arrangement) : Bool :=
  decide (p.grid > 0) && decide (p.period > 0) &&
  decide (a.grid = p.grid) && decide (a.horizon = p.horizon) &&
  decide (a.plans.map (·.role) = p.roles) && decide p.roles.Nodup &&
  decide (a.events.map (·.key)).Nodup &&
  a.plans.all (checkPlan p a) && decide (a.markers = p.markers) &&
  a.markers.all (fun m => a.events.any (fun e => decide (Spec.MarkerMatch p m e)))

theorem checkPlan_iff (p : Profile) (a : Arrangement) (plan : Plan) :
    checkPlan p a plan = true ↔
      plan ∈ p.domains ∧ ∀ e ∈ plan.events, Spec.LocalEvent a plan e ∧ Spec.Origin a e := by
  simp only [checkPlan, Bool.and_eq_true_iff, List.all_eq_true, decide_eq_true_eq, origin_iff]

/-- KAR01: finite reference checks versus declarative membership/integrity. -/
theorem kar01 (p : Profile) (a : Arrangement) :
    checkReference p a = true ↔ Spec.Reference p a := by
  simp only [checkReference, Spec.Reference, Bool.and_eq_true_iff, decide_eq_true_eq,
    List.all_eq_true, List.any_eq_true, checkPlan_iff, and_assoc]

/-- KAR02: exact nonnegative grid-coordinate phase decomposition. -/
theorem kar02 (t period : Nat) (hp : 0 < period) :
    t = period * (t / period) + t % period ∧ t % period < period ∧
    ∀ q r : Nat, r < period → t = period * q + r →
      q = t / period ∧ r = t % period := by
  have hd : t = period * (t / period) + t % period := by
    have h := Nat.mod_add_div t period
    omega
  have hr := Nat.mod_lt t hp
  refine ⟨hd, hr, ?_⟩
  intro q r hrl he
  have hq : q = t / period := by
    by_cases hsame : q = t / period
    · exact hsame
    · by_cases hlt : q < t / period
      · have hm := Nat.mul_le_mul_left period (show q + 1 ≤ t / period by omega)
        rw [Nat.mul_add, Nat.mul_one] at hm
        omega
      · have hm := Nat.mul_le_mul_left period (show t / period + 1 ≤ q by omega)
        rw [Nat.mul_add, Nat.mul_one] at hm
        omega
  subst q
  exact ⟨rfl, by omega⟩

def sourceCarrier (e : Event) : Option EventId × Option Nat := (e.origin,e.carrier)

/-- KAR05: a positive adjacent split with the retained attack identity and
    inherited source-carrier relation preserves the attack trace and duration.
    This is not a claim of unchanged raw notation IDs or full profile validity. -/
theorem kar05 (e first tail : Event) (rest : List Event)
    (hkey : first.key = e.key) (hstart : first.start = e.start)
    (hattack : first.attack = e.attack) (htail : tail.attack = false)
    (hfirstSource : sourceCarrier first = sourceCarrier e)
    (htailSource : sourceCarrier tail = sourceCarrier e)
    (hpos : first.start < first.stop ∧ tail.start < tail.stop)
    (hadj : first.stop = tail.start) (hend : tail.stop = e.stop) :
    attackProjection (first :: tail :: rest) = attackProjection (e :: rest) ∧
    (attackProjection (first :: tail :: rest)).length = (attackProjection (e :: rest)).length ∧
    sourceCarrier first = sourceCarrier e ∧ sourceCarrier tail = sourceCarrier e ∧
    (first.stop - first.start) + (tail.stop - tail.start) = e.stop - e.start := by
  have hc : first.carrier = e.carrier := congrArg Prod.snd hfirstSource
  have hproj : attackProjection (first :: tail :: rest) = attackProjection (e :: rest) := by
    simp [attackProjection, List.filterMap_cons, hkey, hstart, hc, hattack, htail]
  refine ⟨hproj, congrArg List.length hproj, hfirstSource, htailSource, ?_⟩
  omega

def checkSlots (p : Profile) (a : Arrangement) : Bool :=
  decide (attackOnsets a Role.interlock0 = p.slots0) &&
  decide (attackOnsets a Role.interlock1 = p.slots1) &&
  decide (p.slots = p.slots0 ++ p.slots1) && decide p.slots.Nodup &&
  p.pulses.all (fun cell => decide (Spec.Pulse a cell))

theorem slots_iff (p : Profile) (a : Arrangement) :
    checkSlots p a = true ↔ Spec.Slots p a := by
  simp [checkSlots, Spec.Slots, Spec.Pulse, List.all_eq_true, Bool.and_eq_true, and_assoc]

/-- KAR06: one distinct attack per declared slot; count is cardinality because
    the target slot list is duplicate-free. Cross-role sound may still overlap. -/
theorem kar06 (p : Profile) (a : Arrangement) (h : Spec.Slots p a) :
    (attackOnsets a Role.interlock0 ++ attackOnsets a Role.interlock1) = p.slots ∧
    (attackOnsets a Role.interlock0 ++ attackOnsets a Role.interlock1).Nodup ∧
    (attackOnsets a Role.interlock0).length + (attackOnsets a Role.interlock1).length =
      p.slots.length := by
  obtain ⟨h0, h1, hs, hn, _⟩ := h
  rw [h0, h1, ← hs]
  refine ⟨rfl, hn, ?_⟩
  rw [hs, List.length_append]

def checkResource (a : Arrangement) (r : Resource) : Bool :=
  decide (r.capacities.length = a.horizon) && decide (r.demands.map (·.key)).Nodup &&
  r.demands.all (fun d => a.events.any (fun e => decide (Spec.DemandMatch d e))) &&
  (List.range a.horizon).all (fun t => decide (load a r t ≤ capacityAt r t)) &&
  r.batches.all (fun b =>
    decide (b.1 < a.horizon ∧ pointLoad a r b.1 ≤ capacityAt r b.1))

theorem resource_iff (a : Arrangement) (r : Resource) :
    checkResource a r = true ↔ Spec.ResourceValid a r := by
  simp [checkResource, Spec.ResourceValid, Spec.ResourceSafe, List.all_eq_true,
    List.any_eq_true, Bool.and_eq_true, List.mem_range, and_assoc]

def checkResources (p : Profile) (a : Arrangement) : Bool :=
  decide (p.resources.map (·.id)).Nodup && p.resources.all (checkResource a)

theorem resources_iff (p : Profile) (a : Arrangement) :
    checkResources p a = true ↔ Spec.Resources p a := by
  simp [checkResources, Spec.Resources, List.all_eq_true, resource_iff,
    Bool.and_eq_true]

/-- A rational query n/d in grid units belongs to the half-open cell n/d floor.
    The equivalences explicitly connect the cell index to exact comparisons. -/
theorem rational_cell (n d lo hi : Nat) (hd : 0 < d) :
    (lo ≤ n / d ∧ n / d < hi) ↔ (lo * d ≤ n ∧ n < hi * d) := by
  rw [Nat.le_div_iff_mul_le hd, Nat.div_lt_iff_lt_mul hd]

theorem rational_load_eq (a : Arrangement) (r : Resource) (n d : Nat) (hd : 0 < d) :
    rationalLoad a r n d = load a r (n / d) := by
  simp only [rationalLoad, load, ← Nat.le_div_iff_mul_le hd, ← Nat.div_lt_iff_lt_mul hd]

/-- KAR07: occupancy on every rational time in the half-open grid horizon,
    plus separately checked atomic batches. Capacities are constant per grid
    cell and each event contributes once to a resource via its unique demand. -/
theorem kar07 (a : Arrangement) (r : Resource) :
    Spec.ResourceSafe a r ↔
      ((∀ n d : Nat, 0 < d → n < a.horizon * d →
          rationalLoad a r n d ≤ capacityAt r (n / d)) ∧
       (∀ b ∈ r.batches, b.1 < a.horizon ∧ pointLoad a r b.1 ≤ capacityAt r b.1)) := by
  constructor
  · rintro ⟨h, hb⟩
    refine ⟨?_, hb⟩
    intro n d hd hn
    rw [rational_load_eq a r n d hd]
    exact h (n / d) ((Nat.div_lt_iff_lt_mul hd).2 hn)
  · rintro ⟨h, hb⟩
    refine ⟨?_, hb⟩
    intro t ht
    have h1 := h t 1 (by decide) (by simpa using ht)
    rw [rational_load_eq a r t 1 (by decide)] at h1
    simpa using h1

def checkJoint (p : Profile) (a : Arrangement) : Bool :=
  decide (a.context = p.context) && p.allowedPairs.any (fun pair => decide (Spec.PairMatch a pair))

theorem joint_iff (p : Profile) (a : Arrangement) :
    checkJoint p a = true ↔ Spec.Joint p a := by
  simp [checkJoint, Spec.Joint, List.any_eq_true, Bool.and_eq_true]

def check (p : Profile) (a : Arrangement) : Bool :=
  decide (p.evidence = Evidence.supported) && checkReference p a && checkSlots p a &&
  checkResources p a && checkJoint p a && decide (projection a = p.vocal) &&
  decide (Spec.Clock p a) && decide (Spec.Arrival p a)

def violations (p : Profile) (a : Arrangement) : List String :=
  ([
    ("evidence", decide (p.evidence = Evidence.supported)),
    ("reference", checkReference p a),
    ("slots", checkSlots p a),
    ("resources", checkResources p a),
    ("joint", checkJoint p a),
    ("vocal-projection", decide (projection a = p.vocal)),
    ("clock", decide (Spec.Clock p a)),
    ("arrival", decide (Spec.Arrival p a))
  ].filter (fun x => !x.2)).map Prod.fst

abbrev Result := Sum Evidence (Option (List String))
namespace Result
def accepted : Result := Sum.inr none
def rejected (clauses : List String) : Result := Sum.inr (some clauses)
def unresolved (state : Evidence) : Result := Sum.inl state
end Result

def certify (p : Profile) (a : Arrangement) : Result :=
  if p.evidence = Evidence.supported then
    if check p a then Result.accepted else Result.rejected (violations p a)
  else Result.unresolved p.evidence

/-- KAR23: correspondence with independent declarative constraints. -/
theorem kar23 (p : Profile) (a : Arrangement) :
    check p a = true ↔ Spec.Valid p a := by
  simp [check, Spec.Valid, kar01, slots_iff, resources_iff, joint_iff,
    Bool.and_eq_true, and_assoc]

/-- KAR11: conjoining a further constraint cannot add a feasible candidate. -/
theorem kar11 (p : Profile) (extra : Arrangement → Prop) (a : Arrangement) :
    (Spec.Valid p a ∧ extra a) → Spec.Valid p a := fun h => h.1

def feasible (p : Profile) (xs : List Arrangement) : List Arrangement :=
  xs.filter (check p)

theorem feasible_iff (p : Profile) (xs : List Arrangement) (a : Arrangement) :
    a ∈ feasible p xs ↔ a ∈ xs ∧ Spec.Valid p a := by
  simp [feasible, List.mem_filter, kar23]

theorem kar11_finite (p : Profile) (xs : List Arrangement)
    (extra : Arrangement → Bool) (a : Arrangement)
    (ha : a ∈ xs.filter (fun x => check p x && extra x)) :
    a ∈ feasible p xs := by
  have h := List.mem_filter.mp ha
  have hc := Bool.and_eq_true_iff.mp h.2
  exact List.mem_filter.mpr ⟨h.1,hc.1⟩

/-- A finite exact natural-number objective (a rational integer subdomain).
    Ties use the earliest member of the supplied candidate enumeration. -/
def minimumWith {α : Type} (cost : α → Nat) (x : α) : List α → α
  | [] => x
  | y :: ys =>
    let best := minimumWith cost y ys
    if cost x ≤ cost best then x else best

/-- KAR12: minimum attained in a nonempty finite enumeration. -/
theorem kar12 {α : Type} (cost : α → Nat) (x : α) (xs : List α) :
    minimumWith cost x xs ∈ x :: xs ∧
    ∀ y ∈ x :: xs, cost (minimumWith cost x xs) ≤ cost y := by
  induction xs generalizing x with
  | nil => simp [minimumWith]
  | cons y ys ih =>
    have hb := ih y
    by_cases hx : cost x ≤ cost (minimumWith cost y ys)
    · simp only [minimumWith, ite_eq_left hx]
      refine ⟨by simp, ?_⟩
      intro z hz
      rcases List.mem_cons.mp hz with he | ht
      · subst z
        exact Nat.le_refl _
      · exact Nat.le_trans hx (hb.2 z ht)
    · simp only [minimumWith, ite_eq_right hx]
      refine ⟨List.mem_cons_of_mem _ hb.1, ?_⟩
      intro z hz
      rcases List.mem_cons.mp hz with he | ht
      · subst z
        omega
      · exact hb.2 z ht

def choose {α : Type} (cost : α → Nat) : List α → Option α
  | [] => none
  | x :: xs => some (minimumWith cost x xs)

theorem filter_empty_of_false {α : Type} (xs : List α) (pred : α → Bool)
    (h : ∀ e ∈ xs, pred e = false) : xs.filter pred = [] := by
  induction xs with
  | nil => rfl
  | cons x rest ih =>
    have hx := h x (by simp)
    have hr := ih (fun e he => h e (List.mem_cons_of_mem _ he))
    simp [List.filter, hx, hr]

/-- KAR22: fresh nonvocal extension and additional clock knots strictly
    outside the scoped horizon reconstruct the unchanged vocal projection. -/
theorem kar22 (xs ys : List Event) (clock extra : List (Nat × Nat)) (v : VocalPayload)
    (h : ∀ e ∈ ys, vocalOnly e = false)
    (ht : ∀ k ∈ extra, v.horizon < k.1) :
    projectVocal (xs ++ ys) (clock ++ extra) v = projectVocal xs clock v := by
  have hc : extra.filter (fun k => decide (k.1 ≤ v.horizon)) = [] := by
    apply filter_empty_of_false
    intro k hk
    simp [Nat.not_le_of_gt (ht k hk)]
  simp [projectVocal, List.filter_append, filter_empty_of_false ys vocalOnly h, hc]

end FTSJM.SJ7
