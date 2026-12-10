import FTSJM.SJ7.Fixture
import Lean.Data.Json

/-! SJ8b typed AST correspondence. The public byte boundary is the strict
bounded transport in tools/ftsjm_sj8b/transport.py, not Lean.Json.parse.
Lean's JSON parser alone does not preserve duplicate members or reject every
invalid surrogate escape. This module does not claim canonical byte parsing. -/
namespace FTSJM.SJ8
open FTSJM.SJ7 Lean

structure Source where
  commit : String
  schema : String
  label : String
  provenanceKind : String
  producerRevision : String
  deriving DecidableEq, Repr

structure Envelope where
  format : String
  version : String
  source : Source
  profile : Profile
  arrangement : Arrangement
  deriving DecidableEq, Repr

def schemaCommit : String := "bd60ff777f7da3525cf5405d03c7b4bbb0e05825"
def schemaName : String := "FTSJM.SJ7.Profile+Arrangement/v1"

def allowedScalar (c : Char) : Bool :=
  let n := c.toNat
  !(decide (0xFDD0 ≤ n ∧ n ≤ 0xFDEF) ||
    decide (n % 65536 = 65534 ∨ n % 65536 = 65535))

def validString (s : String) : Bool :=
  s.foldl (fun ok c => ok && allowedScalar c) true

def encString : String → Json := Json.str
def decString (j : Json) : Except String String := do
  let s ← j.getStr?
  unless validString s do throw "character-domain"
  return s

def encNat (n : Nat) : Json := .str (toString n)
def decNat (j : Json) : Except String Nat := do
  let s ← decString j
  let some n := s.toNat? | throw "nat lexical"
  unless toString n == s do throw "nat canonical"
  return n

def encInt (n : Int) : Json := .str (toString n)
def decInt (j : Json) : Except String Int := do
  let s ← decString j
  let some n := s.toInt? | throw "int lexical"
  unless toString n == s do throw "int canonical"
  return n

def encBool : Bool → Json := Json.bool
def decBool : Json → Except String Bool := Json.getBool?

def encFin {n : Nat} (x : Fin n) : Json := encNat x.val
def decFin (n : Nat) (j : Json) : Except String (Fin n) := do
  let v ← decNat j
  if h : v < n then return ⟨v,h⟩
  else throw "finite range"

def encRole : Role → Json := encFin
def decRole : Json → Except String Role := decFin 7
def encPitch : Pitch → Json := encFin
def decPitch : Json → Except String Pitch := decFin 5
def encEvidence : Evidence → Json := encFin
def decEvidence : Json → Except String Evidence := decFin 4

def encList {α : Type} (enc : α → Json) (xs : List α) : Json :=
  .arr (xs.map enc).toArray
def decList {α : Type} (dec : Json → Except String α) (j : Json) : Except String (List α) := do
  let xs ← j.getArr?
  xs.toList.mapM dec

def encOption {α : Type} (enc : α → Json) : Option α → Json
  | none => .null
  | some x => enc x
def decOption {α : Type} (dec : Json → Except String α) (j : Json) : Except String (Option α) :=
  if j.isNull then .ok none else some <$> dec j

def encPair {α β : Type} (ea : α → Json) (eb : β → Json) (x : α × β) : Json :=
  .arr #[ea x.1, eb x.2]
def decPair {α β : Type} (da : Json → Except String α) (db : Json → Except String β)
    (j : Json) : Except String (α × β) := do
  let a ← j.getArr?
  unless a.size == 2 do throw "pair length"
  return (← da (← j.getArrVal? 0), ← db (← j.getArrVal? 1))

def requireObject (j : Json) (size : Nat) : Except String Unit := do
  let o ← j.getObj?
  unless o.toList.length == size do throw "object field count"

def field {α : Type} (j : Json) (name : String) (dec : Json → Except String α) :
    Except String α := do
  dec (← j.getObjVal? name)

def encEventId (x : EventId) : Json := Json.mkObj [
  ("role", encRole x.role),
  ("serial", encNat x.serial)]

def decEventId (j : Json) : Except String EventId := do
  requireObject j 2
  let f_role ← field j "role" decRole
  let f_serial ← field j "serial" decNat
  return { role := f_role,
    serial := f_serial }

def encEvent (x : Event) : Json := Json.mkObj [
  ("key", encEventId x.key),
  ("start", encNat x.start),
  ("stop", encNat x.stop),
  ("pitch", (encOption encPitch) x.pitch),
  ("attack", encBool x.attack),
  ("origin", (encOption encEventId) x.origin),
  ("carrier", (encOption encNat) x.carrier)]

def decEvent (j : Json) : Except String Event := do
  requireObject j 7
  let f_key ← field j "key" decEventId
  let f_start ← field j "start" decNat
  let f_stop ← field j "stop" decNat
  let f_pitch ← field j "pitch" (decOption decPitch)
  let f_attack ← field j "attack" decBool
  let f_origin ← field j "origin" (decOption decEventId)
  let f_carrier ← field j "carrier" (decOption decNat)
  return { key := f_key,
    start := f_start,
    stop := f_stop,
    pitch := f_pitch,
    attack := f_attack,
    origin := f_origin,
    carrier := f_carrier }

def encPlan (x : Plan) : Json := Json.mkObj [
  ("role", encRole x.role),
  ("choice", encNat x.choice),
  ("events", (encList encEvent) x.events)]

def decPlan (j : Json) : Except String Plan := do
  requireObject j 3
  let f_role ← field j "role" decRole
  let f_choice ← field j "choice" decNat
  let f_events ← field j "events" (decList decEvent)
  return { role := f_role,
    choice := f_choice,
    events := f_events }

def encMarker (x : Marker) : Json := Json.mkObj [
  ("key", encEventId x.key),
  ("atTick", encNat x.atTick),
  ("ownerCycle", encNat x.ownerCycle),
  ("closing", encBool x.closing)]

def decMarker (j : Json) : Except String Marker := do
  requireObject j 4
  let f_key ← field j "key" decEventId
  let f_atTick ← field j "atTick" decNat
  let f_ownerCycle ← field j "ownerCycle" decNat
  let f_closing ← field j "closing" decBool
  return { key := f_key,
    atTick := f_atTick,
    ownerCycle := f_ownerCycle,
    closing := f_closing }

def encPhoneWindow (x : PhoneWindow) : Json := Json.mkObj [
  ("syllable", encNat x.syllable),
  ("phase", encString x.phase),
  ("startMs", encNat x.startMs),
  ("stopMs", encNat x.stopMs),
  ("voiced", encBool x.voiced)]

def decPhoneWindow (j : Json) : Except String PhoneWindow := do
  requireObject j 5
  let f_syllable ← field j "syllable" decNat
  let f_phase ← field j "phase" decString
  let f_startMs ← field j "startMs" decNat
  let f_stopMs ← field j "stopMs" decNat
  let f_voiced ← field j "voiced" decBool
  return { syllable := f_syllable,
    phase := f_phase,
    startMs := f_startMs,
    stopMs := f_stopMs,
    voiced := f_voiced }

def encContourPiece (x : ContourPiece) : Json := Json.mkObj [
  ("startMs", encNat x.startMs),
  ("stopMs", encNat x.stopMs),
  ("fromCents", encInt x.fromCents),
  ("toCents", encInt x.toCents)]

def decContourPiece (j : Json) : Except String ContourPiece := do
  requireObject j 4
  let f_startMs ← field j "startMs" decNat
  let f_stopMs ← field j "stopMs" decNat
  let f_fromCents ← field j "fromCents" decInt
  let f_toCents ← field j "toCents" decInt
  return { startMs := f_startMs,
    stopMs := f_stopMs,
    fromCents := f_fromCents,
    toCents := f_toCents }

def encVocalPayload (x : VocalPayload) : Json := Json.mkObj [
  ("horizon", encNat x.horizon),
  ("sourceVersion", encString x.sourceVersion),
  ("evidenceVersion", encString x.evidenceVersion),
  ("contextVersion", encString x.contextVersion),
  ("syllables", (encList encString) x.syllables),
  ("carriers", (encList (encList encEventId)) x.carriers),
  ("alignment", (encList encNat) x.alignment),
  ("phones", (encList encPhoneWindow) x.phones),
  ("contour", (encList encContourPiece) x.contour),
  ("dynamics", (encPair encNat encNat) x.dynamics),
  ("pitchAllowance", (encPair encInt encInt) x.pitchAllowance),
  ("occupancyBand", (encPair encInt encInt) x.occupancyBand),
  ("occupancyFraction", (encPair encNat encNat) x.occupancyFraction),
  ("resourceCapacity", encNat x.resourceCapacity),
  ("resourceInitial", encNat x.resourceInitial),
  ("resourceDeltas", (encList encInt) x.resourceDeltas),
  ("resourceTrace", (encList encNat) x.resourceTrace)]

def decVocalPayload (j : Json) : Except String VocalPayload := do
  requireObject j 17
  let f_horizon ← field j "horizon" decNat
  let f_sourceVersion ← field j "sourceVersion" decString
  let f_evidenceVersion ← field j "evidenceVersion" decString
  let f_contextVersion ← field j "contextVersion" decString
  let f_syllables ← field j "syllables" (decList decString)
  let f_carriers ← field j "carriers" (decList (decList decEventId))
  let f_alignment ← field j "alignment" (decList decNat)
  let f_phones ← field j "phones" (decList decPhoneWindow)
  let f_contour ← field j "contour" (decList decContourPiece)
  let f_dynamics ← field j "dynamics" (decPair decNat decNat)
  let f_pitchAllowance ← field j "pitchAllowance" (decPair decInt decInt)
  let f_occupancyBand ← field j "occupancyBand" (decPair decInt decInt)
  let f_occupancyFraction ← field j "occupancyFraction" (decPair decNat decNat)
  let f_resourceCapacity ← field j "resourceCapacity" decNat
  let f_resourceInitial ← field j "resourceInitial" decNat
  let f_resourceDeltas ← field j "resourceDeltas" (decList decInt)
  let f_resourceTrace ← field j "resourceTrace" (decList decNat)
  return { horizon := f_horizon,
    sourceVersion := f_sourceVersion,
    evidenceVersion := f_evidenceVersion,
    contextVersion := f_contextVersion,
    syllables := f_syllables,
    carriers := f_carriers,
    alignment := f_alignment,
    phones := f_phones,
    contour := f_contour,
    dynamics := f_dynamics,
    pitchAllowance := f_pitchAllowance,
    occupancyBand := f_occupancyBand,
    occupancyFraction := f_occupancyFraction,
    resourceCapacity := f_resourceCapacity,
    resourceInitial := f_resourceInitial,
    resourceDeltas := f_resourceDeltas,
    resourceTrace := f_resourceTrace }

def encVocalProjection (x : VocalProjection) : Json := Json.mkObj [
  ("events", (encList encEvent) x.events),
  ("clock", (encList (encPair encNat encNat)) x.clock),
  ("payload", encVocalPayload x.payload)]

def decVocalProjection (j : Json) : Except String VocalProjection := do
  requireObject j 3
  let f_events ← field j "events" (decList decEvent)
  let f_clock ← field j "clock" (decList (decPair decNat decNat))
  let f_payload ← field j "payload" decVocalPayload
  return { events := f_events,
    clock := f_clock,
    payload := f_payload }

def encDemand (x : Demand) : Json := Json.mkObj [
  ("key", encEventId x.key),
  ("amount", encNat x.amount)]

def decDemand (j : Json) : Except String Demand := do
  requireObject j 2
  let f_key ← field j "key" decEventId
  let f_amount ← field j "amount" decNat
  return { key := f_key,
    amount := f_amount }

def encResource (x : Resource) : Json := Json.mkObj [
  ("id", encNat x.id),
  ("capacities", (encList encNat) x.capacities),
  ("demands", (encList encDemand) x.demands),
  ("batches", (encList (encPair encNat encNat)) x.batches)]

def decResource (j : Json) : Except String Resource := do
  requireObject j 4
  let f_id ← field j "id" decNat
  let f_capacities ← field j "capacities" (decList decNat)
  let f_demands ← field j "demands" (decList decDemand)
  let f_batches ← field j "batches" (decList (decPair decNat decNat))
  return { id := f_id,
    capacities := f_capacities,
    demands := f_demands,
    batches := f_batches }

def encArrangement (x : Arrangement) : Json := Json.mkObj [
  ("grid", encNat x.grid),
  ("horizon", encNat x.horizon),
  ("context", encNat x.context),
  ("plans", (encList encPlan) x.plans),
  ("markers", (encList encMarker) x.markers),
  ("clock", (encList (encPair encNat encNat)) x.clock),
  ("vocal", encVocalPayload x.vocal)]

def decArrangement (j : Json) : Except String Arrangement := do
  requireObject j 7
  let f_grid ← field j "grid" decNat
  let f_horizon ← field j "horizon" decNat
  let f_context ← field j "context" decNat
  let f_plans ← field j "plans" (decList decPlan)
  let f_markers ← field j "markers" (decList decMarker)
  let f_clock ← field j "clock" (decList (decPair decNat decNat))
  let f_vocal ← field j "vocal" decVocalPayload
  return { grid := f_grid,
    horizon := f_horizon,
    context := f_context,
    plans := f_plans,
    markers := f_markers,
    clock := f_clock,
    vocal := f_vocal }

def encProfile (x : Profile) : Json := Json.mkObj [
  ("grid", encNat x.grid),
  ("horizon", encNat x.horizon),
  ("context", encNat x.context),
  ("evidence", encEvidence x.evidence),
  ("roles", (encList encRole) x.roles),
  ("domains", (encList encPlan) x.domains),
  ("cycleStart", encNat x.cycleStart),
  ("period", encNat x.period),
  ("slots0", (encList encNat) x.slots0),
  ("slots1", (encList encNat) x.slots1),
  ("slots", (encList encNat) x.slots),
  ("pulses", (encList (encPair encNat encNat)) x.pulses),
  ("resources", (encList encResource) x.resources),
  ("allowedPairs", (encList (encPair encNat encNat)) x.allowedPairs),
  ("markers", (encList encMarker) x.markers),
  ("clock", (encList (encPair encNat encNat)) x.clock),
  ("vocal", encVocalProjection x.vocal),
  ("closeMs", encNat x.closeMs),
  ("arrivalPitch", encInt x.arrivalPitch),
  ("lagLow", encInt x.lagLow),
  ("lagHigh", encInt x.lagHigh)]

def decProfile (j : Json) : Except String Profile := do
  requireObject j 21
  let f_grid ← field j "grid" decNat
  let f_horizon ← field j "horizon" decNat
  let f_context ← field j "context" decNat
  let f_evidence ← field j "evidence" decEvidence
  let f_roles ← field j "roles" (decList decRole)
  let f_domains ← field j "domains" (decList decPlan)
  let f_cycleStart ← field j "cycleStart" decNat
  let f_period ← field j "period" decNat
  let f_slots0 ← field j "slots0" (decList decNat)
  let f_slots1 ← field j "slots1" (decList decNat)
  let f_slots ← field j "slots" (decList decNat)
  let f_pulses ← field j "pulses" (decList (decPair decNat decNat))
  let f_resources ← field j "resources" (decList decResource)
  let f_allowedPairs ← field j "allowedPairs" (decList (decPair decNat decNat))
  let f_markers ← field j "markers" (decList decMarker)
  let f_clock ← field j "clock" (decList (decPair decNat decNat))
  let f_vocal ← field j "vocal" decVocalProjection
  let f_closeMs ← field j "closeMs" decNat
  let f_arrivalPitch ← field j "arrivalPitch" decInt
  let f_lagLow ← field j "lagLow" decInt
  let f_lagHigh ← field j "lagHigh" decInt
  return { grid := f_grid,
    horizon := f_horizon,
    context := f_context,
    evidence := f_evidence,
    roles := f_roles,
    domains := f_domains,
    cycleStart := f_cycleStart,
    period := f_period,
    slots0 := f_slots0,
    slots1 := f_slots1,
    slots := f_slots,
    pulses := f_pulses,
    resources := f_resources,
    allowedPairs := f_allowedPairs,
    markers := f_markers,
    clock := f_clock,
    vocal := f_vocal,
    closeMs := f_closeMs,
    arrivalPitch := f_arrivalPitch,
    lagLow := f_lagLow,
    lagHigh := f_lagHigh }

def encSource (x : Source) : Json := Json.mkObj [
  ("commit", encString x.commit),
  ("schema", encString x.schema),
  ("label", encString x.label),
  ("provenanceKind", encString x.provenanceKind),
  ("producerRevision", encString x.producerRevision)]

def decSource (j : Json) : Except String Source := do
  requireObject j 5
  let f_commit ← field j "commit" decString
  let f_schema ← field j "schema" decString
  let f_label ← field j "label" decString
  let f_provenanceKind ← field j "provenanceKind" decString
  let f_producerRevision ← field j "producerRevision" decString
  unless f_commit == schemaCommit && f_schema == schemaName &&
      !f_label.isEmpty && !f_producerRevision.isEmpty &&
      ["synthetic","declared-unverified","unknown"].contains f_provenanceKind do
    throw "source grammar"
  return { commit := f_commit,
    schema := f_schema,
    label := f_label,
    provenanceKind := f_provenanceKind,
    producerRevision := f_producerRevision }

def encEnvelope (x : Envelope) : Json := Json.mkObj [
  ("format", encString x.format),
  ("version", encString x.version),
  ("source", encSource x.source),
  ("profile", encProfile x.profile),
  ("arrangement", encArrangement x.arrangement)]

def decEnvelope (j : Json) : Except String Envelope := do
  requireObject j 5
  let f_format ← field j "format" decString
  let f_version ← field j "version" decString
  let f_source ← field j "source" decSource
  let f_profile ← field j "profile" decProfile
  let f_arrangement ← field j "arrangement" decArrangement
  unless f_format == "ftsjm-interchange" && f_version == "1" do
    throw "format/version"
  return { format := f_format,
    version := f_version,
    source := f_source,
    profile := f_profile,
    arrangement := f_arrangement }

def makeEnvelope (p : Profile) (a : Arrangement) (label : String) : Envelope :=
  ⟨"ftsjm-interchange","1",⟨schemaCommit,schemaName,label,"synthetic","sj8b-v1"⟩,p,a⟩

def encResult (r : Result) : Json :=
  match r with
  | .inl e => Json.mkObj [("status",.str "unresolved"),("evidence",encEvidence e)]
  | .inr none => Json.mkObj [("status",.str "accepted")]
  | .inr (some cs) => Json.mkObj [("status",.str "rejected"),("clauses",encList encString cs)]

/-- INT02: positive exact scaling reflects and preserves endpoint order. -/
theorem int02_order (g d a b ta tb : Nat) (hg : 0 < g) (hd : 0 < d)
    (ha : a*d = ta*g) (hb : b*d = tb*g) : a ≤ b ↔ ta ≤ tb := by
  constructor
  · intro h
    apply Nat.le_of_mul_le_mul_right _ hg
    rw [← ha, ← hb]
    exact Nat.mul_le_mul_right d h
  · intro h
    apply Nat.le_of_mul_le_mul_right _ hd
    rw [ha,hb]
    exact Nat.mul_le_mul_right g h

/-- INT02: exact endpoint correspondence implies exact duration correspondence. -/
theorem int02_duration (g d a b ta tb : Nat)
    (ha : a*d = ta*g) (hb : b*d = tb*g) :
    (b-a)*d = (tb-ta)*g := by
  rw [Nat.sub_mul, Nat.sub_mul, hb, ha]

/-- INT03: role/serial identity is composite, not serial alone. -/
theorem int03_key (r s : Role) (i j : Nat) :
    (⟨r,i⟩ : EventId) = ⟨s,j⟩ ↔ r = s ∧ i = j := by
  constructor
  · intro h
    exact ⟨congrArg EventId.role h, congrArg EventId.serial h⟩
  · rintro ⟨h,k⟩
    cases h
    cases k
    rfl

/-- INT04: one interior boundary partitions a positive interval exactly.
    This lemma is not a proof of the full XML tie-chain algorithm. -/
theorem int04_partition (a m b : Nat) (ha : a < m) (hb : m < b) :
    0 < m-a ∧ 0 < b-m ∧ (m-a)+(b-m) = b-a := by omega

/-- INT05 conditional exact raw equality; the antecedent must be established
    by codec correspondence, not assumed from notation equality. -/
theorem int05_projection (a b : Arrangement) (h : b = a) :
    projection b = projection a := by cases h; rfl

/-- INT06: exact inputs preserve the actual evidence-first result, not merely
    the acceptance Boolean. -/
theorem int06_certify (p q : Profile) (a b : Arrangement)
    (hp : q = p) (ha : b = a) : certify q b = certify p a := by
  cases hp
  cases ha
  rfl

/-- An independent witness for the notation-input collision underlying INT08.
    The executable XML projection collision is checked separately. -/
set_option maxHeartbeats 4000000 in
theorem int08_context_witness :
    Spec.Valid p6Profile (p6 1 1) ∧
    Spec.Valid p6Profile1 {p6 1 1 with context := 1} ∧
    (p6 1 1) ≠ {p6 1 1 with context := 1} ∧
    (p6 1 1).plans = ({p6 1 1 with context := 1} : Arrangement).plans ∧
    (p6 1 1).vocal = ({p6 1 1 with context := 1} : Arrangement).vocal := by
  exact ⟨p6_valid11,(kar23 _ _).1 (by decide),by decide,rfl,rfl⟩

end FTSJM.SJ8
