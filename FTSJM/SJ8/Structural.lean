import FTSJM.SJ8.Interchange
import Std.Data.String.ToNat
import Std.Data.String.ToInt
import Init.Data.List.Monadic

/-! Structural proof over the actual typed AST codec. No external parser or
    native execution is trusted as a theorem. The syntactic resource bounds
    are additional restrictions at the byte/execution boundary. -/
namespace FTSJM.SJ8
open FTSJM.SJ7 Lean

set_option maxRecDepth 16384
set_option maxHeartbeats 8000000

def goodNat (_ : Nat) : Prop := True
def goodInt (_ : Int) : Prop := True
def goodBool (_ : Bool) : Prop := True
def goodRole (_ : Role) : Prop := True
def goodPitch (_ : Pitch) : Prop := True
def goodEvidence (_ : Evidence) : Prop := True
def goodString (s : String) : Prop := validString s = true

def goodList {α : Type} (g : α → Prop) (xs : List α) : Prop :=
  ∀ x ∈ xs, g x
def goodOption {α : Type} (g : α → Prop) : Option α → Prop
  | none => True
  | some x => g x
def goodPair {α β : Type} (g : α → Prop) (h : β → Prop) (p : α × β) : Prop :=
  g p.1 ∧ h p.2

theorem rtNat (n : Nat) (_h : goodNat n) : decNat (encNat n) = .ok n := by
  simp [decNat, encNat, Json.getStr?, Nat.toString_eq_repr, Nat.toNat?_repr]

theorem rtInt (n : Int) (_h : goodInt n) : decInt (encInt n) = .ok n := by
  simp [decInt, encInt, Json.getStr?, Int.toString_eq_repr, Int.toInt?_repr]

theorem rtString (s : String) (h : goodString s) :
    decString (encString s) = .ok s := by
  change validString s = true at h
  simp [decString, encString, Json.getStr?, h]

theorem rtBool (b : Bool) (_h : goodBool b) : decBool (encBool b) = .ok b := rfl

theorem rtFin {n : Nat} (x : Fin n) : decFin n (encFin x) = .ok x := by
  rcases x with ⟨v,hv⟩
  simp [decFin, encFin, rtNat v trivial, hv]

theorem rtRole (x : Role) (_h : goodRole x) : decRole (encRole x) = .ok x :=
  rtFin x

theorem rtPitch (x : Pitch) (_h : goodPitch x) : decPitch (encPitch x) = .ok x :=
  rtFin x

theorem rtEvidence (x : Evidence) (_h : goodEvidence x) :
    decEvidence (encEvidence x) = .ok x := rtFin x

theorem rtList {α : Type} (g : α → Prop) (e : α → Json) (d : Json → Except String α)
    (rt : ∀ x, g x → d (e x) = .ok x) (xs : List α) (h : goodList g xs) :
    decList d (encList e xs) = .ok xs := by
  have inner : (xs.map e).mapM d = .ok xs := by
    induction xs with
    | nil => rfl
    | cons a xs ih =>
      have ha := rt a (h a (by simp))
      have ht := ih (fun x hx => h x (by simp [hx]))
      simp [List.mapM_cons, ha, ht]
  simpa [decList, encList, Json.getArr?, Array.toList_toArray] using inner

theorem rtOption {α : Type} (g : α → Prop) (e : α → Json) (d : Json → Except String α)
    (rt : ∀ x, g x → d (e x) = .ok x) (nonnull : ∀ x, (e x).isNull = false)
    (x : Option α) (h : goodOption g x) :
    decOption d (encOption e x) = .ok x := by
  cases x with
  | none => rfl
  | some a => simp [decOption, encOption, nonnull, rt a h]

theorem rtPair {α β : Type} (g : α → Prop) (h : β → Prop)
    (ea : α → Json) (eb : β → Json)
    (da : Json → Except String α) (db : Json → Except String β)
    (ra : ∀ x, g x → da (ea x) = .ok x)
    (rb : ∀ x, h x → db (eb x) = .ok x)
    (x : α × β) (hx : goodPair g h x) :
    decPair da db (encPair ea eb x) = .ok x := by
  rcases x with ⟨a,b⟩
  have ha := ra a hx.1
  have hb := rb b hx.2
  simp [decPair, encPair, Json.getArr?, Json.getArrVal?, ha, hb]

def goodEventId (x : EventId) : Prop :=
  goodRole x.role ∧
  goodNat x.serial

theorem rtEventId (x : EventId) (h : goodEventId x) :
    decEventId (encEventId x) = .ok x := by
  rcases x with ⟨v0, v1⟩
  unfold goodEventId at h
  rcases h with ⟨h0, h1⟩
  have count : requireObject (encEventId (⟨v0, v1⟩ : EventId)) 2 = .ok () := rfl
  have lookup0 : (encEventId (⟨v0, v1⟩ : EventId)).getObjVal? "role" = .ok (encRole v0) := rfl
  have field0 : field (encEventId (⟨v0, v1⟩ : EventId)) "role" decRole = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtRole v0 h0
  have lookup1 : (encEventId (⟨v0, v1⟩ : EventId)).getObjVal? "serial" = .ok (encNat v1) := rfl
  have field1 : field (encEventId (⟨v0, v1⟩ : EventId)) "serial" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  simp [decEventId, count, field0, field1]

def goodEvent (x : Event) : Prop :=
  goodEventId x.key ∧
  goodNat x.start ∧
  goodNat x.stop ∧
  (goodOption goodPitch) x.pitch ∧
  goodBool x.attack ∧
  (goodOption goodEventId) x.origin ∧
  (goodOption goodNat) x.carrier

theorem rtEvent (x : Event) (h : goodEvent x) :
    decEvent (encEvent x) = .ok x := by
  rcases x with ⟨v0, v1, v2, v3, v4, v5, v6⟩
  unfold goodEvent at h
  rcases h with ⟨h0, h1, h2, h3, h4, h5, h6⟩
  have count : requireObject (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)) 7 = .ok () := rfl
  have lookup0 : (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)).getObjVal? "key" = .ok (encEventId v0) := rfl
  have field0 : field (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)) "key" decEventId = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtEventId v0 h0
  have lookup1 : (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)).getObjVal? "start" = .ok (encNat v1) := rfl
  have field1 : field (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)) "start" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)).getObjVal? "stop" = .ok (encNat v2) := rfl
  have field2 : field (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)) "stop" decNat = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtNat v2 h2
  have lookup3 : (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)).getObjVal? "pitch" = .ok ((encOption encPitch) v3) := rfl
  have field3 : field (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)) "pitch" (decOption decPitch) = .ok v3 := by
    unfold field
    rw [lookup3]
    exact (rtOption goodPitch encPitch decPitch rtPitch (fun _ => rfl)) v3 h3
  have lookup4 : (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)).getObjVal? "attack" = .ok (encBool v4) := rfl
  have field4 : field (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)) "attack" decBool = .ok v4 := by
    unfold field
    rw [lookup4]
    exact rtBool v4 h4
  have lookup5 : (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)).getObjVal? "origin" = .ok ((encOption encEventId) v5) := rfl
  have field5 : field (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)) "origin" (decOption decEventId) = .ok v5 := by
    unfold field
    rw [lookup5]
    exact (rtOption goodEventId encEventId decEventId rtEventId (fun _ => rfl)) v5 h5
  have lookup6 : (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)).getObjVal? "carrier" = .ok ((encOption encNat) v6) := rfl
  have field6 : field (encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event)) "carrier" (decOption decNat) = .ok v6 := by
    unfold field
    rw [lookup6]
    exact (rtOption goodNat encNat decNat rtNat (fun _ => rfl)) v6 h6
  simp [decEvent, count, field0, field1, field2, field3, field4, field5, field6]

def goodPlan (x : Plan) : Prop :=
  goodRole x.role ∧
  goodNat x.choice ∧
  (goodList goodEvent) x.events

theorem rtPlan (x : Plan) (h : goodPlan x) :
    decPlan (encPlan x) = .ok x := by
  rcases x with ⟨v0, v1, v2⟩
  unfold goodPlan at h
  rcases h with ⟨h0, h1, h2⟩
  have count : requireObject (encPlan (⟨v0, v1, v2⟩ : Plan)) 3 = .ok () := rfl
  have lookup0 : (encPlan (⟨v0, v1, v2⟩ : Plan)).getObjVal? "role" = .ok (encRole v0) := rfl
  have field0 : field (encPlan (⟨v0, v1, v2⟩ : Plan)) "role" decRole = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtRole v0 h0
  have lookup1 : (encPlan (⟨v0, v1, v2⟩ : Plan)).getObjVal? "choice" = .ok (encNat v1) := rfl
  have field1 : field (encPlan (⟨v0, v1, v2⟩ : Plan)) "choice" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (encPlan (⟨v0, v1, v2⟩ : Plan)).getObjVal? "events" = .ok ((encList encEvent) v2) := rfl
  have field2 : field (encPlan (⟨v0, v1, v2⟩ : Plan)) "events" (decList decEvent) = .ok v2 := by
    unfold field
    rw [lookup2]
    exact (rtList goodEvent encEvent decEvent rtEvent) v2 h2
  simp [decPlan, count, field0, field1, field2]

def goodMarker (x : Marker) : Prop :=
  goodEventId x.key ∧
  goodNat x.atTick ∧
  goodNat x.ownerCycle ∧
  goodBool x.closing

theorem rtMarker (x : Marker) (h : goodMarker x) :
    decMarker (encMarker x) = .ok x := by
  rcases x with ⟨v0, v1, v2, v3⟩
  unfold goodMarker at h
  rcases h with ⟨h0, h1, h2, h3⟩
  have count : requireObject (encMarker (⟨v0, v1, v2, v3⟩ : Marker)) 4 = .ok () := rfl
  have lookup0 : (encMarker (⟨v0, v1, v2, v3⟩ : Marker)).getObjVal? "key" = .ok (encEventId v0) := rfl
  have field0 : field (encMarker (⟨v0, v1, v2, v3⟩ : Marker)) "key" decEventId = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtEventId v0 h0
  have lookup1 : (encMarker (⟨v0, v1, v2, v3⟩ : Marker)).getObjVal? "atTick" = .ok (encNat v1) := rfl
  have field1 : field (encMarker (⟨v0, v1, v2, v3⟩ : Marker)) "atTick" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (encMarker (⟨v0, v1, v2, v3⟩ : Marker)).getObjVal? "ownerCycle" = .ok (encNat v2) := rfl
  have field2 : field (encMarker (⟨v0, v1, v2, v3⟩ : Marker)) "ownerCycle" decNat = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtNat v2 h2
  have lookup3 : (encMarker (⟨v0, v1, v2, v3⟩ : Marker)).getObjVal? "closing" = .ok (encBool v3) := rfl
  have field3 : field (encMarker (⟨v0, v1, v2, v3⟩ : Marker)) "closing" decBool = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtBool v3 h3
  simp [decMarker, count, field0, field1, field2, field3]

def goodPhoneWindow (x : PhoneWindow) : Prop :=
  goodNat x.syllable ∧
  goodString x.phase ∧
  goodNat x.startMs ∧
  goodNat x.stopMs ∧
  goodBool x.voiced

theorem rtPhoneWindow (x : PhoneWindow) (h : goodPhoneWindow x) :
    decPhoneWindow (encPhoneWindow x) = .ok x := by
  rcases x with ⟨v0, v1, v2, v3, v4⟩
  unfold goodPhoneWindow at h
  rcases h with ⟨h0, h1, h2, h3, h4⟩
  have count : requireObject (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)) 5 = .ok () := rfl
  have lookup0 : (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)).getObjVal? "syllable" = .ok (encNat v0) := rfl
  have field0 : field (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)) "syllable" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)).getObjVal? "phase" = .ok (encString v1) := rfl
  have field1 : field (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)) "phase" decString = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtString v1 h1
  have lookup2 : (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)).getObjVal? "startMs" = .ok (encNat v2) := rfl
  have field2 : field (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)) "startMs" decNat = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtNat v2 h2
  have lookup3 : (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)).getObjVal? "stopMs" = .ok (encNat v3) := rfl
  have field3 : field (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)) "stopMs" decNat = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtNat v3 h3
  have lookup4 : (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)).getObjVal? "voiced" = .ok (encBool v4) := rfl
  have field4 : field (encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow)) "voiced" decBool = .ok v4 := by
    unfold field
    rw [lookup4]
    exact rtBool v4 h4
  simp [decPhoneWindow, count, field0, field1, field2, field3, field4]

def goodContourPiece (x : ContourPiece) : Prop :=
  goodNat x.startMs ∧
  goodNat x.stopMs ∧
  goodInt x.fromCents ∧
  goodInt x.toCents

theorem rtContourPiece (x : ContourPiece) (h : goodContourPiece x) :
    decContourPiece (encContourPiece x) = .ok x := by
  rcases x with ⟨v0, v1, v2, v3⟩
  unfold goodContourPiece at h
  rcases h with ⟨h0, h1, h2, h3⟩
  have count : requireObject (encContourPiece (⟨v0, v1, v2, v3⟩ : ContourPiece)) 4 = .ok () := rfl
  have lookup0 : (encContourPiece (⟨v0, v1, v2, v3⟩ : ContourPiece)).getObjVal? "startMs" = .ok (encNat v0) := rfl
  have field0 : field (encContourPiece (⟨v0, v1, v2, v3⟩ : ContourPiece)) "startMs" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (encContourPiece (⟨v0, v1, v2, v3⟩ : ContourPiece)).getObjVal? "stopMs" = .ok (encNat v1) := rfl
  have field1 : field (encContourPiece (⟨v0, v1, v2, v3⟩ : ContourPiece)) "stopMs" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (encContourPiece (⟨v0, v1, v2, v3⟩ : ContourPiece)).getObjVal? "fromCents" = .ok (encInt v2) := rfl
  have field2 : field (encContourPiece (⟨v0, v1, v2, v3⟩ : ContourPiece)) "fromCents" decInt = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtInt v2 h2
  have lookup3 : (encContourPiece (⟨v0, v1, v2, v3⟩ : ContourPiece)).getObjVal? "toCents" = .ok (encInt v3) := rfl
  have field3 : field (encContourPiece (⟨v0, v1, v2, v3⟩ : ContourPiece)) "toCents" decInt = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtInt v3 h3
  simp [decContourPiece, count, field0, field1, field2, field3]

def goodVocalPayload (x : VocalPayload) : Prop :=
  goodNat x.horizon ∧
  goodString x.sourceVersion ∧
  goodString x.evidenceVersion ∧
  goodString x.contextVersion ∧
  (goodList goodString) x.syllables ∧
  (goodList (goodList goodEventId)) x.carriers ∧
  (goodList goodNat) x.alignment ∧
  (goodList goodPhoneWindow) x.phones ∧
  (goodList goodContourPiece) x.contour ∧
  (goodPair goodNat goodNat) x.dynamics ∧
  (goodPair goodInt goodInt) x.pitchAllowance ∧
  (goodPair goodInt goodInt) x.occupancyBand ∧
  (goodPair goodNat goodNat) x.occupancyFraction ∧
  goodNat x.resourceCapacity ∧
  goodNat x.resourceInitial ∧
  (goodList goodInt) x.resourceDeltas ∧
  (goodList goodNat) x.resourceTrace

theorem rtVocalPayload (x : VocalPayload) (h : goodVocalPayload x) :
    decVocalPayload (encVocalPayload x) = .ok x := by
  rcases x with ⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩
  unfold goodVocalPayload at h
  rcases h with ⟨h0, h1, h2, h3, h4, h5, h6, h7, h8, h9, h10, h11, h12, h13, h14, h15, h16⟩
  have count : requireObject (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) 17 = .ok () := rfl
  have lookup0 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "horizon" = .ok (encNat v0) := rfl
  have field0 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "horizon" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "sourceVersion" = .ok (encString v1) := rfl
  have field1 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "sourceVersion" decString = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtString v1 h1
  have lookup2 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "evidenceVersion" = .ok (encString v2) := rfl
  have field2 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "evidenceVersion" decString = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtString v2 h2
  have lookup3 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "contextVersion" = .ok (encString v3) := rfl
  have field3 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "contextVersion" decString = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtString v3 h3
  have lookup4 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "syllables" = .ok ((encList encString) v4) := rfl
  have field4 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "syllables" (decList decString) = .ok v4 := by
    unfold field
    rw [lookup4]
    exact (rtList goodString encString decString rtString) v4 h4
  have lookup5 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "carriers" = .ok ((encList (encList encEventId)) v5) := rfl
  have field5 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "carriers" (decList (decList decEventId)) = .ok v5 := by
    unfold field
    rw [lookup5]
    exact (rtList (goodList goodEventId) (encList encEventId) (decList decEventId) (rtList goodEventId encEventId decEventId rtEventId)) v5 h5
  have lookup6 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "alignment" = .ok ((encList encNat) v6) := rfl
  have field6 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "alignment" (decList decNat) = .ok v6 := by
    unfold field
    rw [lookup6]
    exact (rtList goodNat encNat decNat rtNat) v6 h6
  have lookup7 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "phones" = .ok ((encList encPhoneWindow) v7) := rfl
  have field7 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "phones" (decList decPhoneWindow) = .ok v7 := by
    unfold field
    rw [lookup7]
    exact (rtList goodPhoneWindow encPhoneWindow decPhoneWindow rtPhoneWindow) v7 h7
  have lookup8 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "contour" = .ok ((encList encContourPiece) v8) := rfl
  have field8 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "contour" (decList decContourPiece) = .ok v8 := by
    unfold field
    rw [lookup8]
    exact (rtList goodContourPiece encContourPiece decContourPiece rtContourPiece) v8 h8
  have lookup9 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "dynamics" = .ok ((encPair encNat encNat) v9) := rfl
  have field9 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "dynamics" (decPair decNat decNat) = .ok v9 := by
    unfold field
    rw [lookup9]
    exact (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat) v9 h9
  have lookup10 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "pitchAllowance" = .ok ((encPair encInt encInt) v10) := rfl
  have field10 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "pitchAllowance" (decPair decInt decInt) = .ok v10 := by
    unfold field
    rw [lookup10]
    exact (rtPair goodInt goodInt encInt encInt decInt decInt rtInt rtInt) v10 h10
  have lookup11 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "occupancyBand" = .ok ((encPair encInt encInt) v11) := rfl
  have field11 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "occupancyBand" (decPair decInt decInt) = .ok v11 := by
    unfold field
    rw [lookup11]
    exact (rtPair goodInt goodInt encInt encInt decInt decInt rtInt rtInt) v11 h11
  have lookup12 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "occupancyFraction" = .ok ((encPair encNat encNat) v12) := rfl
  have field12 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "occupancyFraction" (decPair decNat decNat) = .ok v12 := by
    unfold field
    rw [lookup12]
    exact (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat) v12 h12
  have lookup13 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "resourceCapacity" = .ok (encNat v13) := rfl
  have field13 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "resourceCapacity" decNat = .ok v13 := by
    unfold field
    rw [lookup13]
    exact rtNat v13 h13
  have lookup14 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "resourceInitial" = .ok (encNat v14) := rfl
  have field14 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "resourceInitial" decNat = .ok v14 := by
    unfold field
    rw [lookup14]
    exact rtNat v14 h14
  have lookup15 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "resourceDeltas" = .ok ((encList encInt) v15) := rfl
  have field15 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "resourceDeltas" (decList decInt) = .ok v15 := by
    unfold field
    rw [lookup15]
    exact (rtList goodInt encInt decInt rtInt) v15 h15
  have lookup16 : (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)).getObjVal? "resourceTrace" = .ok ((encList encNat) v16) := rfl
  have field16 : field (encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload)) "resourceTrace" (decList decNat) = .ok v16 := by
    unfold field
    rw [lookup16]
    exact (rtList goodNat encNat decNat rtNat) v16 h16
  simp [decVocalPayload, count, field0, field1, field2, field3, field4, field5, field6, field7, field8, field9, field10, field11, field12, field13, field14, field15, field16]

def goodVocalProjection (x : VocalProjection) : Prop :=
  (goodList goodEvent) x.events ∧
  (goodList (goodPair goodNat goodNat)) x.clock ∧
  goodVocalPayload x.payload

theorem rtVocalProjection (x : VocalProjection) (h : goodVocalProjection x) :
    decVocalProjection (encVocalProjection x) = .ok x := by
  rcases x with ⟨v0, v1, v2⟩
  unfold goodVocalProjection at h
  rcases h with ⟨h0, h1, h2⟩
  have count : requireObject (encVocalProjection (⟨v0, v1, v2⟩ : VocalProjection)) 3 = .ok () := rfl
  have lookup0 : (encVocalProjection (⟨v0, v1, v2⟩ : VocalProjection)).getObjVal? "events" = .ok ((encList encEvent) v0) := rfl
  have field0 : field (encVocalProjection (⟨v0, v1, v2⟩ : VocalProjection)) "events" (decList decEvent) = .ok v0 := by
    unfold field
    rw [lookup0]
    exact (rtList goodEvent encEvent decEvent rtEvent) v0 h0
  have lookup1 : (encVocalProjection (⟨v0, v1, v2⟩ : VocalProjection)).getObjVal? "clock" = .ok ((encList (encPair encNat encNat)) v1) := rfl
  have field1 : field (encVocalProjection (⟨v0, v1, v2⟩ : VocalProjection)) "clock" (decList (decPair decNat decNat)) = .ok v1 := by
    unfold field
    rw [lookup1]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v1 h1
  have lookup2 : (encVocalProjection (⟨v0, v1, v2⟩ : VocalProjection)).getObjVal? "payload" = .ok (encVocalPayload v2) := rfl
  have field2 : field (encVocalProjection (⟨v0, v1, v2⟩ : VocalProjection)) "payload" decVocalPayload = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtVocalPayload v2 h2
  simp [decVocalProjection, count, field0, field1, field2]

def goodDemand (x : Demand) : Prop :=
  goodEventId x.key ∧
  goodNat x.amount

theorem rtDemand (x : Demand) (h : goodDemand x) :
    decDemand (encDemand x) = .ok x := by
  rcases x with ⟨v0, v1⟩
  unfold goodDemand at h
  rcases h with ⟨h0, h1⟩
  have count : requireObject (encDemand (⟨v0, v1⟩ : Demand)) 2 = .ok () := rfl
  have lookup0 : (encDemand (⟨v0, v1⟩ : Demand)).getObjVal? "key" = .ok (encEventId v0) := rfl
  have field0 : field (encDemand (⟨v0, v1⟩ : Demand)) "key" decEventId = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtEventId v0 h0
  have lookup1 : (encDemand (⟨v0, v1⟩ : Demand)).getObjVal? "amount" = .ok (encNat v1) := rfl
  have field1 : field (encDemand (⟨v0, v1⟩ : Demand)) "amount" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  simp [decDemand, count, field0, field1]

def goodResource (x : Resource) : Prop :=
  goodNat x.id ∧
  (goodList goodNat) x.capacities ∧
  (goodList goodDemand) x.demands ∧
  (goodList (goodPair goodNat goodNat)) x.batches

theorem rtResource (x : Resource) (h : goodResource x) :
    decResource (encResource x) = .ok x := by
  rcases x with ⟨v0, v1, v2, v3⟩
  unfold goodResource at h
  rcases h with ⟨h0, h1, h2, h3⟩
  have count : requireObject (encResource (⟨v0, v1, v2, v3⟩ : Resource)) 4 = .ok () := rfl
  have lookup0 : (encResource (⟨v0, v1, v2, v3⟩ : Resource)).getObjVal? "id" = .ok (encNat v0) := rfl
  have field0 : field (encResource (⟨v0, v1, v2, v3⟩ : Resource)) "id" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (encResource (⟨v0, v1, v2, v3⟩ : Resource)).getObjVal? "capacities" = .ok ((encList encNat) v1) := rfl
  have field1 : field (encResource (⟨v0, v1, v2, v3⟩ : Resource)) "capacities" (decList decNat) = .ok v1 := by
    unfold field
    rw [lookup1]
    exact (rtList goodNat encNat decNat rtNat) v1 h1
  have lookup2 : (encResource (⟨v0, v1, v2, v3⟩ : Resource)).getObjVal? "demands" = .ok ((encList encDemand) v2) := rfl
  have field2 : field (encResource (⟨v0, v1, v2, v3⟩ : Resource)) "demands" (decList decDemand) = .ok v2 := by
    unfold field
    rw [lookup2]
    exact (rtList goodDemand encDemand decDemand rtDemand) v2 h2
  have lookup3 : (encResource (⟨v0, v1, v2, v3⟩ : Resource)).getObjVal? "batches" = .ok ((encList (encPair encNat encNat)) v3) := rfl
  have field3 : field (encResource (⟨v0, v1, v2, v3⟩ : Resource)) "batches" (decList (decPair decNat decNat)) = .ok v3 := by
    unfold field
    rw [lookup3]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v3 h3
  simp [decResource, count, field0, field1, field2, field3]

def goodArrangement (x : Arrangement) : Prop :=
  goodNat x.grid ∧
  goodNat x.horizon ∧
  goodNat x.context ∧
  (goodList goodPlan) x.plans ∧
  (goodList goodMarker) x.markers ∧
  (goodList (goodPair goodNat goodNat)) x.clock ∧
  goodVocalPayload x.vocal

theorem rtArrangement (x : Arrangement) (h : goodArrangement x) :
    decArrangement (encArrangement x) = .ok x := by
  rcases x with ⟨v0, v1, v2, v3, v4, v5, v6⟩
  unfold goodArrangement at h
  rcases h with ⟨h0, h1, h2, h3, h4, h5, h6⟩
  have count : requireObject (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)) 7 = .ok () := rfl
  have lookup0 : (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)).getObjVal? "grid" = .ok (encNat v0) := rfl
  have field0 : field (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)) "grid" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)).getObjVal? "horizon" = .ok (encNat v1) := rfl
  have field1 : field (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)) "horizon" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)).getObjVal? "context" = .ok (encNat v2) := rfl
  have field2 : field (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)) "context" decNat = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtNat v2 h2
  have lookup3 : (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)).getObjVal? "plans" = .ok ((encList encPlan) v3) := rfl
  have field3 : field (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)) "plans" (decList decPlan) = .ok v3 := by
    unfold field
    rw [lookup3]
    exact (rtList goodPlan encPlan decPlan rtPlan) v3 h3
  have lookup4 : (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)).getObjVal? "markers" = .ok ((encList encMarker) v4) := rfl
  have field4 : field (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)) "markers" (decList decMarker) = .ok v4 := by
    unfold field
    rw [lookup4]
    exact (rtList goodMarker encMarker decMarker rtMarker) v4 h4
  have lookup5 : (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)).getObjVal? "clock" = .ok ((encList (encPair encNat encNat)) v5) := rfl
  have field5 : field (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)) "clock" (decList (decPair decNat decNat)) = .ok v5 := by
    unfold field
    rw [lookup5]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v5 h5
  have lookup6 : (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)).getObjVal? "vocal" = .ok (encVocalPayload v6) := rfl
  have field6 : field (encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement)) "vocal" decVocalPayload = .ok v6 := by
    unfold field
    rw [lookup6]
    exact rtVocalPayload v6 h6
  simp [decArrangement, count, field0, field1, field2, field3, field4, field5, field6]

def goodProfile (x : Profile) : Prop :=
  goodNat x.grid ∧
  goodNat x.horizon ∧
  goodNat x.context ∧
  goodEvidence x.evidence ∧
  (goodList goodRole) x.roles ∧
  (goodList goodPlan) x.domains ∧
  goodNat x.cycleStart ∧
  goodNat x.period ∧
  (goodList goodNat) x.slots0 ∧
  (goodList goodNat) x.slots1 ∧
  (goodList goodNat) x.slots ∧
  (goodList (goodPair goodNat goodNat)) x.pulses ∧
  (goodList goodResource) x.resources ∧
  (goodList (goodPair goodNat goodNat)) x.allowedPairs ∧
  (goodList goodMarker) x.markers ∧
  (goodList (goodPair goodNat goodNat)) x.clock ∧
  goodVocalProjection x.vocal ∧
  goodNat x.closeMs ∧
  goodInt x.arrivalPitch ∧
  goodInt x.lagLow ∧
  goodInt x.lagHigh

theorem rtProfile (x : Profile) (h : goodProfile x) :
    decProfile (encProfile x) = .ok x := by
  rcases x with ⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩
  unfold goodProfile at h
  rcases h with ⟨h0, h1, h2, h3, h4, h5, h6, h7, h8, h9, h10, h11, h12, h13, h14, h15, h16, h17, h18, h19, h20⟩
  have count : requireObject (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) 21 = .ok () := rfl
  have lookup0 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "grid" = .ok (encNat v0) := rfl
  have field0 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "grid" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "horizon" = .ok (encNat v1) := rfl
  have field1 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "horizon" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "context" = .ok (encNat v2) := rfl
  have field2 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "context" decNat = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtNat v2 h2
  have lookup3 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "evidence" = .ok (encEvidence v3) := rfl
  have field3 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "evidence" decEvidence = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtEvidence v3 h3
  have lookup4 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "roles" = .ok ((encList encRole) v4) := rfl
  have field4 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "roles" (decList decRole) = .ok v4 := by
    unfold field
    rw [lookup4]
    exact (rtList goodRole encRole decRole rtRole) v4 h4
  have lookup5 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "domains" = .ok ((encList encPlan) v5) := rfl
  have field5 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "domains" (decList decPlan) = .ok v5 := by
    unfold field
    rw [lookup5]
    exact (rtList goodPlan encPlan decPlan rtPlan) v5 h5
  have lookup6 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "cycleStart" = .ok (encNat v6) := rfl
  have field6 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "cycleStart" decNat = .ok v6 := by
    unfold field
    rw [lookup6]
    exact rtNat v6 h6
  have lookup7 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "period" = .ok (encNat v7) := rfl
  have field7 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "period" decNat = .ok v7 := by
    unfold field
    rw [lookup7]
    exact rtNat v7 h7
  have lookup8 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "slots0" = .ok ((encList encNat) v8) := rfl
  have field8 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "slots0" (decList decNat) = .ok v8 := by
    unfold field
    rw [lookup8]
    exact (rtList goodNat encNat decNat rtNat) v8 h8
  have lookup9 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "slots1" = .ok ((encList encNat) v9) := rfl
  have field9 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "slots1" (decList decNat) = .ok v9 := by
    unfold field
    rw [lookup9]
    exact (rtList goodNat encNat decNat rtNat) v9 h9
  have lookup10 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "slots" = .ok ((encList encNat) v10) := rfl
  have field10 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "slots" (decList decNat) = .ok v10 := by
    unfold field
    rw [lookup10]
    exact (rtList goodNat encNat decNat rtNat) v10 h10
  have lookup11 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "pulses" = .ok ((encList (encPair encNat encNat)) v11) := rfl
  have field11 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "pulses" (decList (decPair decNat decNat)) = .ok v11 := by
    unfold field
    rw [lookup11]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v11 h11
  have lookup12 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "resources" = .ok ((encList encResource) v12) := rfl
  have field12 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "resources" (decList decResource) = .ok v12 := by
    unfold field
    rw [lookup12]
    exact (rtList goodResource encResource decResource rtResource) v12 h12
  have lookup13 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "allowedPairs" = .ok ((encList (encPair encNat encNat)) v13) := rfl
  have field13 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "allowedPairs" (decList (decPair decNat decNat)) = .ok v13 := by
    unfold field
    rw [lookup13]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v13 h13
  have lookup14 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "markers" = .ok ((encList encMarker) v14) := rfl
  have field14 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "markers" (decList decMarker) = .ok v14 := by
    unfold field
    rw [lookup14]
    exact (rtList goodMarker encMarker decMarker rtMarker) v14 h14
  have lookup15 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "clock" = .ok ((encList (encPair encNat encNat)) v15) := rfl
  have field15 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "clock" (decList (decPair decNat decNat)) = .ok v15 := by
    unfold field
    rw [lookup15]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v15 h15
  have lookup16 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "vocal" = .ok (encVocalProjection v16) := rfl
  have field16 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "vocal" decVocalProjection = .ok v16 := by
    unfold field
    rw [lookup16]
    exact rtVocalProjection v16 h16
  have lookup17 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "closeMs" = .ok (encNat v17) := rfl
  have field17 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "closeMs" decNat = .ok v17 := by
    unfold field
    rw [lookup17]
    exact rtNat v17 h17
  have lookup18 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "arrivalPitch" = .ok (encInt v18) := rfl
  have field18 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "arrivalPitch" decInt = .ok v18 := by
    unfold field
    rw [lookup18]
    exact rtInt v18 h18
  have lookup19 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "lagLow" = .ok (encInt v19) := rfl
  have field19 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "lagLow" decInt = .ok v19 := by
    unfold field
    rw [lookup19]
    exact rtInt v19 h19
  have lookup20 : (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)).getObjVal? "lagHigh" = .ok (encInt v20) := rfl
  have field20 : field (encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile)) "lagHigh" decInt = .ok v20 := by
    unfold field
    rw [lookup20]
    exact rtInt v20 h20
  simp [decProfile, count, field0, field1, field2, field3, field4, field5, field6, field7, field8, field9, field10, field11, field12, field13, field14, field15, field16, field17, field18, field19, field20]

def goodSource (x : Source) : Prop :=
  goodString x.commit ∧
  goodString x.schema ∧
  goodString x.label ∧
  goodString x.provenanceKind ∧
  goodString x.producerRevision ∧
  (x.commit == schemaCommit && x.schema == schemaName &&
      !x.label.isEmpty && !x.producerRevision.isEmpty &&
      ["synthetic","declared-unverified","unknown"].contains x.provenanceKind) = true

theorem rtSource (x : Source) (h : goodSource x) :
    decSource (encSource x) = .ok x := by
  rcases x with ⟨v0, v1, v2, v3, v4⟩
  unfold goodSource at h
  rcases h with ⟨h0, h1, h2, h3, h4, hgrammar⟩
  have count : requireObject (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)) 5 = .ok () := rfl
  have lookup0 : (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)).getObjVal? "commit" = .ok (encString v0) := rfl
  have field0 : field (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)) "commit" decString = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtString v0 h0
  have lookup1 : (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)).getObjVal? "schema" = .ok (encString v1) := rfl
  have field1 : field (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)) "schema" decString = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtString v1 h1
  have lookup2 : (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)).getObjVal? "label" = .ok (encString v2) := rfl
  have field2 : field (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)) "label" decString = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtString v2 h2
  have lookup3 : (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)).getObjVal? "provenanceKind" = .ok (encString v3) := rfl
  have field3 : field (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)) "provenanceKind" decString = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtString v3 h3
  have lookup4 : (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)).getObjVal? "producerRevision" = .ok (encString v4) := rfl
  have field4 : field (encSource (⟨v0, v1, v2, v3, v4⟩ : Source)) "producerRevision" decString = .ok v4 := by
    unfold field
    rw [lookup4]
    exact rtString v4 h4
  simp [decSource, count, field0, field1, field2, field3, field4, hgrammar]

def goodEnvelope (x : Envelope) : Prop :=
  goodString x.format ∧
  goodString x.version ∧
  goodSource x.source ∧
  goodProfile x.profile ∧
  goodArrangement x.arrangement ∧
  (x.format == "ftsjm-interchange" && x.version == "1") = true

theorem rtEnvelope (x : Envelope) (h : goodEnvelope x) :
    decEnvelope (encEnvelope x) = .ok x := by
  rcases x with ⟨v0, v1, v2, v3, v4⟩
  unfold goodEnvelope at h
  rcases h with ⟨h0, h1, h2, h3, h4, hgrammar⟩
  have count : requireObject (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)) 5 = .ok () := rfl
  have lookup0 : (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)).getObjVal? "format" = .ok (encString v0) := rfl
  have field0 : field (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)) "format" decString = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtString v0 h0
  have lookup1 : (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)).getObjVal? "version" = .ok (encString v1) := rfl
  have field1 : field (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)) "version" decString = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtString v1 h1
  have lookup2 : (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)).getObjVal? "source" = .ok (encSource v2) := rfl
  have field2 : field (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)) "source" decSource = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtSource v2 h2
  have lookup3 : (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)).getObjVal? "profile" = .ok (encProfile v3) := rfl
  have field3 : field (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)) "profile" decProfile = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtProfile v3 h3
  have lookup4 : (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)).getObjVal? "arrangement" = .ok (encArrangement v4) := rfl
  have field4 : field (encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope)) "arrangement" decArrangement = .ok v4 := by
    unfold field
    rw [lookup4]
    exact rtArrangement v4 h4
  simp [decEnvelope, count, field0, field1, field2, field3, field4, hgrammar]

/-- INT01: exact left inverse on the independent character/grammar domain.
The public byte domain further restricts this by finite transport limits. -/
theorem int01_roundtrip (x : Envelope) (h : goodEnvelope x) :
    decEnvelope (encEnvelope x) = .ok x := rtEnvelope x h

theorem int01_injective (x y : Envelope) (hx : goodEnvelope x) (hy : goodEnvelope y)
    (h : encEnvelope x = encEnvelope y) : x = y := by
  have z := congrArg decEnvelope h
  rw [int01_roundtrip x hx, int01_roundtrip y hy] at z
  exact Except.ok.inj z

/-- The exact-byte guard used by the external strict transport. This abstract
    law is not a verification of Python's concrete UTF-8 parser/serializer. -/
def strictDecode {α β : Type} [DecidableEq β] (e : α → β)
    (d : β → Except String α) (b : β) : Except String α := do
  let x ← d b
  if e x = b then return x else throw "noncanonical"

theorem int01_strict_reencode {α β : Type} [DecidableEq β] (e : α → β)
    (d : β → Except String α) (b : β) (x : α)
    (h : strictDecode e d b = .ok x) : e x = b := by
  unfold strictDecode at h
  cases hd : d b with
  | error err => simp [hd] at h
  | ok y =>
    by_cases he : e y = b
    · have hy : y = x := by simpa [hd,he] using h
      simpa [hy] using he
    · simp [hd,he] at h

/-- INT02 exact representability, using divisibility, not rounded division. -/
theorem int02_exact (g d k : Nat) (h : g ∣ k*d) :
    (k*d/g)*g = k*d := by
  rw [Nat.mul_comm (k*d/g) g, Nat.mul_div_cancel_left' h]

/-- INT05/06: the actual codec retains exact raw projection and original
    evidence-first certification for every admissible envelope. -/
theorem int05_after_codec (x : Envelope) (h : goodEnvelope x) :
    (decEnvelope (encEnvelope x)).map (fun y => projection y.arrangement) =
      .ok (projection x.arrangement) := by
  rw [int01_roundtrip x h]
  rfl

theorem int05_valid (p : Profile) (a : Arrangement) (h : Spec.Valid p a) :
    projection a = p.vocal := h.2.2.2.2.2.1

theorem int06_after_codec (x : Envelope) (h : goodEnvelope x) :
    (decEnvelope (encEnvelope x)).map (fun y => certify y.profile y.arrangement) =
      .ok (certify x.profile x.arrangement) := by
  rw [int01_roundtrip x h]
  rfl

/-- INT08: every notation map factoring through the selected plans and
    vocal payload is non-injective on the two admitted context witnesses.
    A concrete reader/serializer binding is a separate runtime obligation. -/
theorem int08_no_inverse {β : Type} (f : List Plan → VocalPayload → β)
    (g : β → Arrangement)
    (h0 : g (f (p6 1 1).plans (p6 1 1).vocal) = p6 1 1)
    (h1 : g (f ({p6 1 1 with context := 1} : Arrangement).plans
      ({p6 1 1 with context := 1} : Arrangement).vocal) =
        {p6 1 1 with context := 1}) : False := by
  have eq : p6 1 1 = ({p6 1 1 with context := 1} : Arrangement) :=
    h0.symm.trans h1
  exact int08_context_witness.2.2.1 eq

end FTSJM.SJ8
