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

-- The standard Except simp set does not reduce these particular
-- overloaded operations. Explicit kernel-checked reduction lemmas.
@[local simp] theorem sj8Pure {ε α : Type} (x : α) :
    (pure x : Except ε α) = .ok x := rfl
@[local simp] theorem sj8BindOk {ε α β : Type} (x : α) (f : α → Except ε β) :
    (Except.ok x >>= f) = f x := rfl
@[local simp] theorem sj8BindError {ε α β : Type} (err : ε) (f : α → Except ε β) :
    (Except.error err >>= f) = Except.error err := rfl
@[local simp] theorem sj8MapOk {ε α β : Type} (x : α) (f : α → β) :
    (f <$> (Except.ok x : Except ε α)) = .ok (f x) := rfl
@[local simp] theorem sj8SeqRight {ε α β : Type} (x : α) (y : Except ε β) :
    ((Except.ok x : Except ε α) *> y) = y := rfl
@[local simp] theorem sj8Throw {ε α : Type} (err : ε) :
    (throw err : Except ε α) = .error err := rfl

-- Use abstract well-formed map facts, not symbolic reduction of the
-- complete nested JSON tree. Distinctness depends only on fixed keys.
theorem objectCount (xs : List (String × Json))
    (hd : xs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq)) :
    requireObject (Json.mkObj xs) xs.length = .ok () := by
  have hw : (Std.TreeMap.Raw.ofList xs compare).WF := Std.TreeMap.Raw.WF.ofList
  have hn : (Std.TreeMap.Raw.ofList xs compare).toList.length = xs.length :=
    (Std.TreeMap.Raw.length_toList hw).trans (Std.TreeMap.Raw.size_ofList hd)
  simp [requireObject, Json.mkObj, Json.getObj?, hn]

theorem objectLookup (xs : List (String × Json)) (k : String) (v : Json)
    (hd : xs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq)) (hm : (k,v) ∈ xs) :
    (Json.mkObj xs).getObjVal? k = .ok v := by
  have hk : compare k k = .eq := by
    simp only [Std.ReflCmp.compare_self]
  have hg := Std.TreeMap.Raw.getElem?_ofList_of_mem hk hd hm
  simp [Json.mkObj, Json.getObjVal?, Std.TreeMap.Raw.get?_eq_getElem?, hg]

-- Apply already proved lookup and decoder equalities without unfolding a
-- large nested record decoder during the elaborator's definitional equality
-- search. This is a generic consequence of the actual field definition.
theorem fieldOfLookup {α : Type} (j : Json) (name : String)
    (dec : Json → Except String α) (v : Json) (x : α)
    (hl : j.getObjVal? name = .ok v) (hr : dec v = .ok x) :
    field j name dec = .ok x := by
  calc
    field j name dec = dec v := by simp only [field, hl, sj8BindOk]
    _ = .ok x := hr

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
  simpa [decList, encList, Json.getArr?, List.toList_toArray] using inner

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
  let fs : List (String × Json) := [("role", encRole v0),
    ("serial", encNat v1)]
  have obj : encEventId (⟨v0, v1⟩ : EventId) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["role", "serial"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 2 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "role" = .ok (encRole v0) :=
    objectLookup fs "role" (encRole v0) hd (List.Mem.head [("serial", encNat v1)])
  have field0 : field (Json.mkObj fs) "role" decRole = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtRole v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "serial" = .ok (encNat v1) :=
    objectLookup fs "serial" (encNat v1) hd (List.Mem.tail (("role", encRole v0)) (List.Mem.head []))
  have field1 : field (Json.mkObj fs) "serial" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  rw [obj]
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
  let fs : List (String × Json) := [("key", encEventId v0),
    ("start", encNat v1),
    ("stop", encNat v2),
    ("pitch", (encOption encPitch) v3),
    ("attack", encBool v4),
    ("origin", (encOption encEventId) v5),
    ("carrier", (encOption encNat) v6)]
  have obj : encEvent (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Event) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["key", "start", "stop", "pitch", "attack", "origin", "carrier"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 7 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "key" = .ok (encEventId v0) :=
    objectLookup fs "key" (encEventId v0) hd (List.Mem.head [("start", encNat v1), ("stop", encNat v2), ("pitch", (encOption encPitch) v3), ("attack", encBool v4), ("origin", (encOption encEventId) v5), ("carrier", (encOption encNat) v6)])
  have field0 : field (Json.mkObj fs) "key" decEventId = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtEventId v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "start" = .ok (encNat v1) :=
    objectLookup fs "start" (encNat v1) hd (List.Mem.tail (("key", encEventId v0)) (List.Mem.head [("stop", encNat v2), ("pitch", (encOption encPitch) v3), ("attack", encBool v4), ("origin", (encOption encEventId) v5), ("carrier", (encOption encNat) v6)]))
  have field1 : field (Json.mkObj fs) "start" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "stop" = .ok (encNat v2) :=
    objectLookup fs "stop" (encNat v2) hd (List.Mem.tail (("key", encEventId v0)) (List.Mem.tail (("start", encNat v1)) (List.Mem.head [("pitch", (encOption encPitch) v3), ("attack", encBool v4), ("origin", (encOption encEventId) v5), ("carrier", (encOption encNat) v6)])))
  have field2 : field (Json.mkObj fs) "stop" decNat = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtNat v2 h2
  have lookup3 : (Json.mkObj fs).getObjVal? "pitch" = .ok ((encOption encPitch) v3) :=
    objectLookup fs "pitch" ((encOption encPitch) v3) hd (List.Mem.tail (("key", encEventId v0)) (List.Mem.tail (("start", encNat v1)) (List.Mem.tail (("stop", encNat v2)) (List.Mem.head [("attack", encBool v4), ("origin", (encOption encEventId) v5), ("carrier", (encOption encNat) v6)]))))
  have field3 : field (Json.mkObj fs) "pitch" (decOption decPitch) = .ok v3 := by
    unfold field
    rw [lookup3]
    exact (rtOption goodPitch encPitch decPitch rtPitch (fun _ => rfl)) v3 h3
  have lookup4 : (Json.mkObj fs).getObjVal? "attack" = .ok (encBool v4) :=
    objectLookup fs "attack" (encBool v4) hd (List.Mem.tail (("key", encEventId v0)) (List.Mem.tail (("start", encNat v1)) (List.Mem.tail (("stop", encNat v2)) (List.Mem.tail (("pitch", (encOption encPitch) v3)) (List.Mem.head [("origin", (encOption encEventId) v5), ("carrier", (encOption encNat) v6)])))))
  have field4 : field (Json.mkObj fs) "attack" decBool = .ok v4 := by
    unfold field
    rw [lookup4]
    exact rtBool v4 h4
  have lookup5 : (Json.mkObj fs).getObjVal? "origin" = .ok ((encOption encEventId) v5) :=
    objectLookup fs "origin" ((encOption encEventId) v5) hd (List.Mem.tail (("key", encEventId v0)) (List.Mem.tail (("start", encNat v1)) (List.Mem.tail (("stop", encNat v2)) (List.Mem.tail (("pitch", (encOption encPitch) v3)) (List.Mem.tail (("attack", encBool v4)) (List.Mem.head [("carrier", (encOption encNat) v6)]))))))
  have field5 : field (Json.mkObj fs) "origin" (decOption decEventId) = .ok v5 := by
    unfold field
    rw [lookup5]
    exact (rtOption goodEventId encEventId decEventId rtEventId (fun _ => rfl)) v5 h5
  have lookup6 : (Json.mkObj fs).getObjVal? "carrier" = .ok ((encOption encNat) v6) :=
    objectLookup fs "carrier" ((encOption encNat) v6) hd (List.Mem.tail (("key", encEventId v0)) (List.Mem.tail (("start", encNat v1)) (List.Mem.tail (("stop", encNat v2)) (List.Mem.tail (("pitch", (encOption encPitch) v3)) (List.Mem.tail (("attack", encBool v4)) (List.Mem.tail (("origin", (encOption encEventId) v5)) (List.Mem.head [])))))))
  have field6 : field (Json.mkObj fs) "carrier" (decOption decNat) = .ok v6 := by
    unfold field
    rw [lookup6]
    exact (rtOption goodNat encNat decNat rtNat (fun _ => rfl)) v6 h6
  rw [obj]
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
  let fs : List (String × Json) := [("role", encRole v0),
    ("choice", encNat v1),
    ("events", (encList encEvent) v2)]
  have obj : encPlan (⟨v0, v1, v2⟩ : Plan) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["role", "choice", "events"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 3 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "role" = .ok (encRole v0) :=
    objectLookup fs "role" (encRole v0) hd (List.Mem.head [("choice", encNat v1), ("events", (encList encEvent) v2)])
  have field0 : field (Json.mkObj fs) "role" decRole = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtRole v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "choice" = .ok (encNat v1) :=
    objectLookup fs "choice" (encNat v1) hd (List.Mem.tail (("role", encRole v0)) (List.Mem.head [("events", (encList encEvent) v2)]))
  have field1 : field (Json.mkObj fs) "choice" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "events" = .ok ((encList encEvent) v2) :=
    objectLookup fs "events" ((encList encEvent) v2) hd (List.Mem.tail (("role", encRole v0)) (List.Mem.tail (("choice", encNat v1)) (List.Mem.head [])))
  have field2 : field (Json.mkObj fs) "events" (decList decEvent) = .ok v2 := by
    unfold field
    rw [lookup2]
    exact (rtList goodEvent encEvent decEvent rtEvent) v2 h2
  rw [obj]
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
  let fs : List (String × Json) := [("key", encEventId v0),
    ("atTick", encNat v1),
    ("ownerCycle", encNat v2),
    ("closing", encBool v3)]
  have obj : encMarker (⟨v0, v1, v2, v3⟩ : Marker) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["key", "atTick", "ownerCycle", "closing"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 4 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "key" = .ok (encEventId v0) :=
    objectLookup fs "key" (encEventId v0) hd (List.Mem.head [("atTick", encNat v1), ("ownerCycle", encNat v2), ("closing", encBool v3)])
  have field0 : field (Json.mkObj fs) "key" decEventId = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtEventId v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "atTick" = .ok (encNat v1) :=
    objectLookup fs "atTick" (encNat v1) hd (List.Mem.tail (("key", encEventId v0)) (List.Mem.head [("ownerCycle", encNat v2), ("closing", encBool v3)]))
  have field1 : field (Json.mkObj fs) "atTick" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "ownerCycle" = .ok (encNat v2) :=
    objectLookup fs "ownerCycle" (encNat v2) hd (List.Mem.tail (("key", encEventId v0)) (List.Mem.tail (("atTick", encNat v1)) (List.Mem.head [("closing", encBool v3)])))
  have field2 : field (Json.mkObj fs) "ownerCycle" decNat = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtNat v2 h2
  have lookup3 : (Json.mkObj fs).getObjVal? "closing" = .ok (encBool v3) :=
    objectLookup fs "closing" (encBool v3) hd (List.Mem.tail (("key", encEventId v0)) (List.Mem.tail (("atTick", encNat v1)) (List.Mem.tail (("ownerCycle", encNat v2)) (List.Mem.head []))))
  have field3 : field (Json.mkObj fs) "closing" decBool = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtBool v3 h3
  rw [obj]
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
  let fs : List (String × Json) := [("syllable", encNat v0),
    ("phase", encString v1),
    ("startMs", encNat v2),
    ("stopMs", encNat v3),
    ("voiced", encBool v4)]
  have obj : encPhoneWindow (⟨v0, v1, v2, v3, v4⟩ : PhoneWindow) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["syllable", "phase", "startMs", "stopMs", "voiced"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 5 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "syllable" = .ok (encNat v0) :=
    objectLookup fs "syllable" (encNat v0) hd (List.Mem.head [("phase", encString v1), ("startMs", encNat v2), ("stopMs", encNat v3), ("voiced", encBool v4)])
  have field0 : field (Json.mkObj fs) "syllable" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "phase" = .ok (encString v1) :=
    objectLookup fs "phase" (encString v1) hd (List.Mem.tail (("syllable", encNat v0)) (List.Mem.head [("startMs", encNat v2), ("stopMs", encNat v3), ("voiced", encBool v4)]))
  have field1 : field (Json.mkObj fs) "phase" decString = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtString v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "startMs" = .ok (encNat v2) :=
    objectLookup fs "startMs" (encNat v2) hd (List.Mem.tail (("syllable", encNat v0)) (List.Mem.tail (("phase", encString v1)) (List.Mem.head [("stopMs", encNat v3), ("voiced", encBool v4)])))
  have field2 : field (Json.mkObj fs) "startMs" decNat = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtNat v2 h2
  have lookup3 : (Json.mkObj fs).getObjVal? "stopMs" = .ok (encNat v3) :=
    objectLookup fs "stopMs" (encNat v3) hd (List.Mem.tail (("syllable", encNat v0)) (List.Mem.tail (("phase", encString v1)) (List.Mem.tail (("startMs", encNat v2)) (List.Mem.head [("voiced", encBool v4)]))))
  have field3 : field (Json.mkObj fs) "stopMs" decNat = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtNat v3 h3
  have lookup4 : (Json.mkObj fs).getObjVal? "voiced" = .ok (encBool v4) :=
    objectLookup fs "voiced" (encBool v4) hd (List.Mem.tail (("syllable", encNat v0)) (List.Mem.tail (("phase", encString v1)) (List.Mem.tail (("startMs", encNat v2)) (List.Mem.tail (("stopMs", encNat v3)) (List.Mem.head [])))))
  have field4 : field (Json.mkObj fs) "voiced" decBool = .ok v4 := by
    unfold field
    rw [lookup4]
    exact rtBool v4 h4
  rw [obj]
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
  let fs : List (String × Json) := [("startMs", encNat v0),
    ("stopMs", encNat v1),
    ("fromCents", encInt v2),
    ("toCents", encInt v3)]
  have obj : encContourPiece (⟨v0, v1, v2, v3⟩ : ContourPiece) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["startMs", "stopMs", "fromCents", "toCents"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 4 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "startMs" = .ok (encNat v0) :=
    objectLookup fs "startMs" (encNat v0) hd (List.Mem.head [("stopMs", encNat v1), ("fromCents", encInt v2), ("toCents", encInt v3)])
  have field0 : field (Json.mkObj fs) "startMs" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "stopMs" = .ok (encNat v1) :=
    objectLookup fs "stopMs" (encNat v1) hd (List.Mem.tail (("startMs", encNat v0)) (List.Mem.head [("fromCents", encInt v2), ("toCents", encInt v3)]))
  have field1 : field (Json.mkObj fs) "stopMs" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "fromCents" = .ok (encInt v2) :=
    objectLookup fs "fromCents" (encInt v2) hd (List.Mem.tail (("startMs", encNat v0)) (List.Mem.tail (("stopMs", encNat v1)) (List.Mem.head [("toCents", encInt v3)])))
  have field2 : field (Json.mkObj fs) "fromCents" decInt = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtInt v2 h2
  have lookup3 : (Json.mkObj fs).getObjVal? "toCents" = .ok (encInt v3) :=
    objectLookup fs "toCents" (encInt v3) hd (List.Mem.tail (("startMs", encNat v0)) (List.Mem.tail (("stopMs", encNat v1)) (List.Mem.tail (("fromCents", encInt v2)) (List.Mem.head []))))
  have field3 : field (Json.mkObj fs) "toCents" decInt = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtInt v3 h3
  rw [obj]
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
  let fs : List (String × Json) := [("horizon", encNat v0),
    ("sourceVersion", encString v1),
    ("evidenceVersion", encString v2),
    ("contextVersion", encString v3),
    ("syllables", (encList encString) v4),
    ("carriers", (encList (encList encEventId)) v5),
    ("alignment", (encList encNat) v6),
    ("phones", (encList encPhoneWindow) v7),
    ("contour", (encList encContourPiece) v8),
    ("dynamics", (encPair encNat encNat) v9),
    ("pitchAllowance", (encPair encInt encInt) v10),
    ("occupancyBand", (encPair encInt encInt) v11),
    ("occupancyFraction", (encPair encNat encNat) v12),
    ("resourceCapacity", encNat v13),
    ("resourceInitial", encNat v14),
    ("resourceDeltas", (encList encInt) v15),
    ("resourceTrace", (encList encNat) v16)]
  have obj : encVocalPayload (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16⟩ : VocalPayload) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["horizon", "sourceVersion", "evidenceVersion", "contextVersion", "syllables", "carriers", "alignment", "phones", "contour", "dynamics", "pitchAllowance", "occupancyBand", "occupancyFraction", "resourceCapacity", "resourceInitial", "resourceDeltas", "resourceTrace"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 17 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "horizon" = .ok (encNat v0) :=
    objectLookup fs "horizon" (encNat v0) hd (List.Mem.head [("sourceVersion", encString v1), ("evidenceVersion", encString v2), ("contextVersion", encString v3), ("syllables", (encList encString) v4), ("carriers", (encList (encList encEventId)) v5), ("alignment", (encList encNat) v6), ("phones", (encList encPhoneWindow) v7), ("contour", (encList encContourPiece) v8), ("dynamics", (encPair encNat encNat) v9), ("pitchAllowance", (encPair encInt encInt) v10), ("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)])
  have field0 : field (Json.mkObj fs) "horizon" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "sourceVersion" = .ok (encString v1) :=
    objectLookup fs "sourceVersion" (encString v1) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.head [("evidenceVersion", encString v2), ("contextVersion", encString v3), ("syllables", (encList encString) v4), ("carriers", (encList (encList encEventId)) v5), ("alignment", (encList encNat) v6), ("phones", (encList encPhoneWindow) v7), ("contour", (encList encContourPiece) v8), ("dynamics", (encPair encNat encNat) v9), ("pitchAllowance", (encPair encInt encInt) v10), ("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)]))
  have field1 : field (Json.mkObj fs) "sourceVersion" decString = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtString v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "evidenceVersion" = .ok (encString v2) :=
    objectLookup fs "evidenceVersion" (encString v2) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.head [("contextVersion", encString v3), ("syllables", (encList encString) v4), ("carriers", (encList (encList encEventId)) v5), ("alignment", (encList encNat) v6), ("phones", (encList encPhoneWindow) v7), ("contour", (encList encContourPiece) v8), ("dynamics", (encPair encNat encNat) v9), ("pitchAllowance", (encPair encInt encInt) v10), ("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)])))
  have field2 : field (Json.mkObj fs) "evidenceVersion" decString = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtString v2 h2
  have lookup3 : (Json.mkObj fs).getObjVal? "contextVersion" = .ok (encString v3) :=
    objectLookup fs "contextVersion" (encString v3) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.head [("syllables", (encList encString) v4), ("carriers", (encList (encList encEventId)) v5), ("alignment", (encList encNat) v6), ("phones", (encList encPhoneWindow) v7), ("contour", (encList encContourPiece) v8), ("dynamics", (encPair encNat encNat) v9), ("pitchAllowance", (encPair encInt encInt) v10), ("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)]))))
  have field3 : field (Json.mkObj fs) "contextVersion" decString = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtString v3 h3
  have lookup4 : (Json.mkObj fs).getObjVal? "syllables" = .ok ((encList encString) v4) :=
    objectLookup fs "syllables" ((encList encString) v4) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.head [("carriers", (encList (encList encEventId)) v5), ("alignment", (encList encNat) v6), ("phones", (encList encPhoneWindow) v7), ("contour", (encList encContourPiece) v8), ("dynamics", (encPair encNat encNat) v9), ("pitchAllowance", (encPair encInt encInt) v10), ("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)])))))
  have field4 : field (Json.mkObj fs) "syllables" (decList decString) = .ok v4 := by
    unfold field
    rw [lookup4]
    exact (rtList goodString encString decString rtString) v4 h4
  have lookup5 : (Json.mkObj fs).getObjVal? "carriers" = .ok ((encList (encList encEventId)) v5) :=
    objectLookup fs "carriers" ((encList (encList encEventId)) v5) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.head [("alignment", (encList encNat) v6), ("phones", (encList encPhoneWindow) v7), ("contour", (encList encContourPiece) v8), ("dynamics", (encPair encNat encNat) v9), ("pitchAllowance", (encPair encInt encInt) v10), ("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)]))))))
  have field5 : field (Json.mkObj fs) "carriers" (decList (decList decEventId)) = .ok v5 := by
    unfold field
    rw [lookup5]
    exact (rtList (goodList goodEventId) (encList encEventId) (decList decEventId) (rtList goodEventId encEventId decEventId rtEventId)) v5 h5
  have lookup6 : (Json.mkObj fs).getObjVal? "alignment" = .ok ((encList encNat) v6) :=
    objectLookup fs "alignment" ((encList encNat) v6) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.head [("phones", (encList encPhoneWindow) v7), ("contour", (encList encContourPiece) v8), ("dynamics", (encPair encNat encNat) v9), ("pitchAllowance", (encPair encInt encInt) v10), ("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)])))))))
  have field6 : field (Json.mkObj fs) "alignment" (decList decNat) = .ok v6 := by
    unfold field
    rw [lookup6]
    exact (rtList goodNat encNat decNat rtNat) v6 h6
  have lookup7 : (Json.mkObj fs).getObjVal? "phones" = .ok ((encList encPhoneWindow) v7) :=
    objectLookup fs "phones" ((encList encPhoneWindow) v7) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.tail (("alignment", (encList encNat) v6)) (List.Mem.head [("contour", (encList encContourPiece) v8), ("dynamics", (encPair encNat encNat) v9), ("pitchAllowance", (encPair encInt encInt) v10), ("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)]))))))))
  have field7 : field (Json.mkObj fs) "phones" (decList decPhoneWindow) = .ok v7 := by
    unfold field
    rw [lookup7]
    exact (rtList goodPhoneWindow encPhoneWindow decPhoneWindow rtPhoneWindow) v7 h7
  have lookup8 : (Json.mkObj fs).getObjVal? "contour" = .ok ((encList encContourPiece) v8) :=
    objectLookup fs "contour" ((encList encContourPiece) v8) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.tail (("alignment", (encList encNat) v6)) (List.Mem.tail (("phones", (encList encPhoneWindow) v7)) (List.Mem.head [("dynamics", (encPair encNat encNat) v9), ("pitchAllowance", (encPair encInt encInt) v10), ("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)])))))))))
  have field8 : field (Json.mkObj fs) "contour" (decList decContourPiece) = .ok v8 := by
    unfold field
    rw [lookup8]
    exact (rtList goodContourPiece encContourPiece decContourPiece rtContourPiece) v8 h8
  have lookup9 : (Json.mkObj fs).getObjVal? "dynamics" = .ok ((encPair encNat encNat) v9) :=
    objectLookup fs "dynamics" ((encPair encNat encNat) v9) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.tail (("alignment", (encList encNat) v6)) (List.Mem.tail (("phones", (encList encPhoneWindow) v7)) (List.Mem.tail (("contour", (encList encContourPiece) v8)) (List.Mem.head [("pitchAllowance", (encPair encInt encInt) v10), ("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)]))))))))))
  have field9 : field (Json.mkObj fs) "dynamics" (decPair decNat decNat) = .ok v9 := by
    unfold field
    rw [lookup9]
    exact (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat) v9 h9
  have lookup10 : (Json.mkObj fs).getObjVal? "pitchAllowance" = .ok ((encPair encInt encInt) v10) :=
    objectLookup fs "pitchAllowance" ((encPair encInt encInt) v10) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.tail (("alignment", (encList encNat) v6)) (List.Mem.tail (("phones", (encList encPhoneWindow) v7)) (List.Mem.tail (("contour", (encList encContourPiece) v8)) (List.Mem.tail (("dynamics", (encPair encNat encNat) v9)) (List.Mem.head [("occupancyBand", (encPair encInt encInt) v11), ("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)])))))))))))
  have field10 : field (Json.mkObj fs) "pitchAllowance" (decPair decInt decInt) = .ok v10 := by
    unfold field
    rw [lookup10]
    exact (rtPair goodInt goodInt encInt encInt decInt decInt rtInt rtInt) v10 h10
  have lookup11 : (Json.mkObj fs).getObjVal? "occupancyBand" = .ok ((encPair encInt encInt) v11) :=
    objectLookup fs "occupancyBand" ((encPair encInt encInt) v11) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.tail (("alignment", (encList encNat) v6)) (List.Mem.tail (("phones", (encList encPhoneWindow) v7)) (List.Mem.tail (("contour", (encList encContourPiece) v8)) (List.Mem.tail (("dynamics", (encPair encNat encNat) v9)) (List.Mem.tail (("pitchAllowance", (encPair encInt encInt) v10)) (List.Mem.head [("occupancyFraction", (encPair encNat encNat) v12), ("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)]))))))))))))
  have field11 : field (Json.mkObj fs) "occupancyBand" (decPair decInt decInt) = .ok v11 := by
    unfold field
    rw [lookup11]
    exact (rtPair goodInt goodInt encInt encInt decInt decInt rtInt rtInt) v11 h11
  have lookup12 : (Json.mkObj fs).getObjVal? "occupancyFraction" = .ok ((encPair encNat encNat) v12) :=
    objectLookup fs "occupancyFraction" ((encPair encNat encNat) v12) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.tail (("alignment", (encList encNat) v6)) (List.Mem.tail (("phones", (encList encPhoneWindow) v7)) (List.Mem.tail (("contour", (encList encContourPiece) v8)) (List.Mem.tail (("dynamics", (encPair encNat encNat) v9)) (List.Mem.tail (("pitchAllowance", (encPair encInt encInt) v10)) (List.Mem.tail (("occupancyBand", (encPair encInt encInt) v11)) (List.Mem.head [("resourceCapacity", encNat v13), ("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)])))))))))))))
  have field12 : field (Json.mkObj fs) "occupancyFraction" (decPair decNat decNat) = .ok v12 := by
    unfold field
    rw [lookup12]
    exact (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat) v12 h12
  have lookup13 : (Json.mkObj fs).getObjVal? "resourceCapacity" = .ok (encNat v13) :=
    objectLookup fs "resourceCapacity" (encNat v13) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.tail (("alignment", (encList encNat) v6)) (List.Mem.tail (("phones", (encList encPhoneWindow) v7)) (List.Mem.tail (("contour", (encList encContourPiece) v8)) (List.Mem.tail (("dynamics", (encPair encNat encNat) v9)) (List.Mem.tail (("pitchAllowance", (encPair encInt encInt) v10)) (List.Mem.tail (("occupancyBand", (encPair encInt encInt) v11)) (List.Mem.tail (("occupancyFraction", (encPair encNat encNat) v12)) (List.Mem.head [("resourceInitial", encNat v14), ("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)]))))))))))))))
  have field13 : field (Json.mkObj fs) "resourceCapacity" decNat = .ok v13 := by
    unfold field
    rw [lookup13]
    exact rtNat v13 h13
  have lookup14 : (Json.mkObj fs).getObjVal? "resourceInitial" = .ok (encNat v14) :=
    objectLookup fs "resourceInitial" (encNat v14) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.tail (("alignment", (encList encNat) v6)) (List.Mem.tail (("phones", (encList encPhoneWindow) v7)) (List.Mem.tail (("contour", (encList encContourPiece) v8)) (List.Mem.tail (("dynamics", (encPair encNat encNat) v9)) (List.Mem.tail (("pitchAllowance", (encPair encInt encInt) v10)) (List.Mem.tail (("occupancyBand", (encPair encInt encInt) v11)) (List.Mem.tail (("occupancyFraction", (encPair encNat encNat) v12)) (List.Mem.tail (("resourceCapacity", encNat v13)) (List.Mem.head [("resourceDeltas", (encList encInt) v15), ("resourceTrace", (encList encNat) v16)])))))))))))))))
  have field14 : field (Json.mkObj fs) "resourceInitial" decNat = .ok v14 := by
    unfold field
    rw [lookup14]
    exact rtNat v14 h14
  have lookup15 : (Json.mkObj fs).getObjVal? "resourceDeltas" = .ok ((encList encInt) v15) :=
    objectLookup fs "resourceDeltas" ((encList encInt) v15) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.tail (("alignment", (encList encNat) v6)) (List.Mem.tail (("phones", (encList encPhoneWindow) v7)) (List.Mem.tail (("contour", (encList encContourPiece) v8)) (List.Mem.tail (("dynamics", (encPair encNat encNat) v9)) (List.Mem.tail (("pitchAllowance", (encPair encInt encInt) v10)) (List.Mem.tail (("occupancyBand", (encPair encInt encInt) v11)) (List.Mem.tail (("occupancyFraction", (encPair encNat encNat) v12)) (List.Mem.tail (("resourceCapacity", encNat v13)) (List.Mem.tail (("resourceInitial", encNat v14)) (List.Mem.head [("resourceTrace", (encList encNat) v16)]))))))))))))))))
  have field15 : field (Json.mkObj fs) "resourceDeltas" (decList decInt) = .ok v15 := by
    unfold field
    rw [lookup15]
    exact (rtList goodInt encInt decInt rtInt) v15 h15
  have lookup16 : (Json.mkObj fs).getObjVal? "resourceTrace" = .ok ((encList encNat) v16) :=
    objectLookup fs "resourceTrace" ((encList encNat) v16) hd (List.Mem.tail (("horizon", encNat v0)) (List.Mem.tail (("sourceVersion", encString v1)) (List.Mem.tail (("evidenceVersion", encString v2)) (List.Mem.tail (("contextVersion", encString v3)) (List.Mem.tail (("syllables", (encList encString) v4)) (List.Mem.tail (("carriers", (encList (encList encEventId)) v5)) (List.Mem.tail (("alignment", (encList encNat) v6)) (List.Mem.tail (("phones", (encList encPhoneWindow) v7)) (List.Mem.tail (("contour", (encList encContourPiece) v8)) (List.Mem.tail (("dynamics", (encPair encNat encNat) v9)) (List.Mem.tail (("pitchAllowance", (encPair encInt encInt) v10)) (List.Mem.tail (("occupancyBand", (encPair encInt encInt) v11)) (List.Mem.tail (("occupancyFraction", (encPair encNat encNat) v12)) (List.Mem.tail (("resourceCapacity", encNat v13)) (List.Mem.tail (("resourceInitial", encNat v14)) (List.Mem.tail (("resourceDeltas", (encList encInt) v15)) (List.Mem.head [])))))))))))))))))
  have field16 : field (Json.mkObj fs) "resourceTrace" (decList decNat) = .ok v16 := by
    unfold field
    rw [lookup16]
    exact (rtList goodNat encNat decNat rtNat) v16 h16
  rw [obj]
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
  let fs : List (String × Json) := [("events", (encList encEvent) v0),
    ("clock", (encList (encPair encNat encNat)) v1),
    ("payload", encVocalPayload v2)]
  have obj : encVocalProjection (⟨v0, v1, v2⟩ : VocalProjection) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["events", "clock", "payload"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 3 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "events" = .ok ((encList encEvent) v0) :=
    objectLookup fs "events" ((encList encEvent) v0) hd (List.Mem.head [("clock", (encList (encPair encNat encNat)) v1), ("payload", encVocalPayload v2)])
  have field0 : field (Json.mkObj fs) "events" (decList decEvent) = .ok v0 := by
    unfold field
    rw [lookup0]
    exact (rtList goodEvent encEvent decEvent rtEvent) v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "clock" = .ok ((encList (encPair encNat encNat)) v1) :=
    objectLookup fs "clock" ((encList (encPair encNat encNat)) v1) hd (List.Mem.tail (("events", (encList encEvent) v0)) (List.Mem.head [("payload", encVocalPayload v2)]))
  have field1 : field (Json.mkObj fs) "clock" (decList (decPair decNat decNat)) = .ok v1 := by
    unfold field
    rw [lookup1]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "payload" = .ok (encVocalPayload v2) :=
    objectLookup fs "payload" (encVocalPayload v2) hd (List.Mem.tail (("events", (encList encEvent) v0)) (List.Mem.tail (("clock", (encList (encPair encNat encNat)) v1)) (List.Mem.head [])))
  have field2 : field (Json.mkObj fs) "payload" decVocalPayload = .ok v2 := by
    change goodVocalPayload v2 at h2
    exact fieldOfLookup (Json.mkObj fs) "payload" decVocalPayload
      (encVocalPayload v2) v2 lookup2 (rtVocalPayload v2 h2)
  rw [obj]
  simp [decVocalProjection, count, field0, field1, field2]

def goodDemand (x : Demand) : Prop :=
  goodEventId x.key ∧
  goodNat x.amount

theorem rtDemand (x : Demand) (h : goodDemand x) :
    decDemand (encDemand x) = .ok x := by
  rcases x with ⟨v0, v1⟩
  unfold goodDemand at h
  rcases h with ⟨h0, h1⟩
  let fs : List (String × Json) := [("key", encEventId v0),
    ("amount", encNat v1)]
  have obj : encDemand (⟨v0, v1⟩ : Demand) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["key", "amount"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 2 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "key" = .ok (encEventId v0) :=
    objectLookup fs "key" (encEventId v0) hd (List.Mem.head [("amount", encNat v1)])
  have field0 : field (Json.mkObj fs) "key" decEventId = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtEventId v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "amount" = .ok (encNat v1) :=
    objectLookup fs "amount" (encNat v1) hd (List.Mem.tail (("key", encEventId v0)) (List.Mem.head []))
  have field1 : field (Json.mkObj fs) "amount" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  rw [obj]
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
  let fs : List (String × Json) := [("id", encNat v0),
    ("capacities", (encList encNat) v1),
    ("demands", (encList encDemand) v2),
    ("batches", (encList (encPair encNat encNat)) v3)]
  have obj : encResource (⟨v0, v1, v2, v3⟩ : Resource) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["id", "capacities", "demands", "batches"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 4 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "id" = .ok (encNat v0) :=
    objectLookup fs "id" (encNat v0) hd (List.Mem.head [("capacities", (encList encNat) v1), ("demands", (encList encDemand) v2), ("batches", (encList (encPair encNat encNat)) v3)])
  have field0 : field (Json.mkObj fs) "id" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "capacities" = .ok ((encList encNat) v1) :=
    objectLookup fs "capacities" ((encList encNat) v1) hd (List.Mem.tail (("id", encNat v0)) (List.Mem.head [("demands", (encList encDemand) v2), ("batches", (encList (encPair encNat encNat)) v3)]))
  have field1 : field (Json.mkObj fs) "capacities" (decList decNat) = .ok v1 := by
    unfold field
    rw [lookup1]
    exact (rtList goodNat encNat decNat rtNat) v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "demands" = .ok ((encList encDemand) v2) :=
    objectLookup fs "demands" ((encList encDemand) v2) hd (List.Mem.tail (("id", encNat v0)) (List.Mem.tail (("capacities", (encList encNat) v1)) (List.Mem.head [("batches", (encList (encPair encNat encNat)) v3)])))
  have field2 : field (Json.mkObj fs) "demands" (decList decDemand) = .ok v2 := by
    unfold field
    rw [lookup2]
    exact (rtList goodDemand encDemand decDemand rtDemand) v2 h2
  have lookup3 : (Json.mkObj fs).getObjVal? "batches" = .ok ((encList (encPair encNat encNat)) v3) :=
    objectLookup fs "batches" ((encList (encPair encNat encNat)) v3) hd (List.Mem.tail (("id", encNat v0)) (List.Mem.tail (("capacities", (encList encNat) v1)) (List.Mem.tail (("demands", (encList encDemand) v2)) (List.Mem.head []))))
  have field3 : field (Json.mkObj fs) "batches" (decList (decPair decNat decNat)) = .ok v3 := by
    unfold field
    rw [lookup3]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v3 h3
  rw [obj]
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
  let fs : List (String × Json) := [("grid", encNat v0),
    ("horizon", encNat v1),
    ("context", encNat v2),
    ("plans", (encList encPlan) v3),
    ("markers", (encList encMarker) v4),
    ("clock", (encList (encPair encNat encNat)) v5),
    ("vocal", encVocalPayload v6)]
  have obj : encArrangement (⟨v0, v1, v2, v3, v4, v5, v6⟩ : Arrangement) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["grid", "horizon", "context", "plans", "markers", "clock", "vocal"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 7 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "grid" = .ok (encNat v0) :=
    objectLookup fs "grid" (encNat v0) hd (List.Mem.head [("horizon", encNat v1), ("context", encNat v2), ("plans", (encList encPlan) v3), ("markers", (encList encMarker) v4), ("clock", (encList (encPair encNat encNat)) v5), ("vocal", encVocalPayload v6)])
  have field0 : field (Json.mkObj fs) "grid" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "horizon" = .ok (encNat v1) :=
    objectLookup fs "horizon" (encNat v1) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.head [("context", encNat v2), ("plans", (encList encPlan) v3), ("markers", (encList encMarker) v4), ("clock", (encList (encPair encNat encNat)) v5), ("vocal", encVocalPayload v6)]))
  have field1 : field (Json.mkObj fs) "horizon" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "context" = .ok (encNat v2) :=
    objectLookup fs "context" (encNat v2) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.head [("plans", (encList encPlan) v3), ("markers", (encList encMarker) v4), ("clock", (encList (encPair encNat encNat)) v5), ("vocal", encVocalPayload v6)])))
  have field2 : field (Json.mkObj fs) "context" decNat = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtNat v2 h2
  have lookup3 : (Json.mkObj fs).getObjVal? "plans" = .ok ((encList encPlan) v3) :=
    objectLookup fs "plans" ((encList encPlan) v3) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.head [("markers", (encList encMarker) v4), ("clock", (encList (encPair encNat encNat)) v5), ("vocal", encVocalPayload v6)]))))
  have field3 : field (Json.mkObj fs) "plans" (decList decPlan) = .ok v3 := by
    unfold field
    rw [lookup3]
    exact (rtList goodPlan encPlan decPlan rtPlan) v3 h3
  have lookup4 : (Json.mkObj fs).getObjVal? "markers" = .ok ((encList encMarker) v4) :=
    objectLookup fs "markers" ((encList encMarker) v4) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("plans", (encList encPlan) v3)) (List.Mem.head [("clock", (encList (encPair encNat encNat)) v5), ("vocal", encVocalPayload v6)])))))
  have field4 : field (Json.mkObj fs) "markers" (decList decMarker) = .ok v4 := by
    unfold field
    rw [lookup4]
    exact (rtList goodMarker encMarker decMarker rtMarker) v4 h4
  have lookup5 : (Json.mkObj fs).getObjVal? "clock" = .ok ((encList (encPair encNat encNat)) v5) :=
    objectLookup fs "clock" ((encList (encPair encNat encNat)) v5) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("plans", (encList encPlan) v3)) (List.Mem.tail (("markers", (encList encMarker) v4)) (List.Mem.head [("vocal", encVocalPayload v6)]))))))
  have field5 : field (Json.mkObj fs) "clock" (decList (decPair decNat decNat)) = .ok v5 := by
    unfold field
    rw [lookup5]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v5 h5
  have lookup6 : (Json.mkObj fs).getObjVal? "vocal" = .ok (encVocalPayload v6) :=
    objectLookup fs "vocal" (encVocalPayload v6) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("plans", (encList encPlan) v3)) (List.Mem.tail (("markers", (encList encMarker) v4)) (List.Mem.tail (("clock", (encList (encPair encNat encNat)) v5)) (List.Mem.head [])))))))
  have field6 : field (Json.mkObj fs) "vocal" decVocalPayload = .ok v6 := by
    change goodVocalPayload v6 at h6
    exact fieldOfLookup (Json.mkObj fs) "vocal" decVocalPayload
      (encVocalPayload v6) v6 lookup6 (rtVocalPayload v6 h6)
  rw [obj]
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
  let fs : List (String × Json) := [("grid", encNat v0),
    ("horizon", encNat v1),
    ("context", encNat v2),
    ("evidence", encEvidence v3),
    ("roles", (encList encRole) v4),
    ("domains", (encList encPlan) v5),
    ("cycleStart", encNat v6),
    ("period", encNat v7),
    ("slots0", (encList encNat) v8),
    ("slots1", (encList encNat) v9),
    ("slots", (encList encNat) v10),
    ("pulses", (encList (encPair encNat encNat)) v11),
    ("resources", (encList encResource) v12),
    ("allowedPairs", (encList (encPair encNat encNat)) v13),
    ("markers", (encList encMarker) v14),
    ("clock", (encList (encPair encNat encNat)) v15),
    ("vocal", encVocalProjection v16),
    ("closeMs", encNat v17),
    ("arrivalPitch", encInt v18),
    ("lagLow", encInt v19),
    ("lagHigh", encInt v20)]
  have obj : encProfile (⟨v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15, v16, v17, v18, v19, v20⟩ : Profile) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["grid", "horizon", "context", "evidence", "roles", "domains", "cycleStart", "period", "slots0", "slots1", "slots", "pulses", "resources", "allowedPairs", "markers", "clock", "vocal", "closeMs", "arrivalPitch", "lagLow", "lagHigh"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 21 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "grid" = .ok (encNat v0) :=
    objectLookup fs "grid" (encNat v0) hd (List.Mem.head [("horizon", encNat v1), ("context", encNat v2), ("evidence", encEvidence v3), ("roles", (encList encRole) v4), ("domains", (encList encPlan) v5), ("cycleStart", encNat v6), ("period", encNat v7), ("slots0", (encList encNat) v8), ("slots1", (encList encNat) v9), ("slots", (encList encNat) v10), ("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)])
  have field0 : field (Json.mkObj fs) "grid" decNat = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtNat v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "horizon" = .ok (encNat v1) :=
    objectLookup fs "horizon" (encNat v1) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.head [("context", encNat v2), ("evidence", encEvidence v3), ("roles", (encList encRole) v4), ("domains", (encList encPlan) v5), ("cycleStart", encNat v6), ("period", encNat v7), ("slots0", (encList encNat) v8), ("slots1", (encList encNat) v9), ("slots", (encList encNat) v10), ("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)]))
  have field1 : field (Json.mkObj fs) "horizon" decNat = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtNat v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "context" = .ok (encNat v2) :=
    objectLookup fs "context" (encNat v2) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.head [("evidence", encEvidence v3), ("roles", (encList encRole) v4), ("domains", (encList encPlan) v5), ("cycleStart", encNat v6), ("period", encNat v7), ("slots0", (encList encNat) v8), ("slots1", (encList encNat) v9), ("slots", (encList encNat) v10), ("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)])))
  have field2 : field (Json.mkObj fs) "context" decNat = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtNat v2 h2
  have lookup3 : (Json.mkObj fs).getObjVal? "evidence" = .ok (encEvidence v3) :=
    objectLookup fs "evidence" (encEvidence v3) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.head [("roles", (encList encRole) v4), ("domains", (encList encPlan) v5), ("cycleStart", encNat v6), ("period", encNat v7), ("slots0", (encList encNat) v8), ("slots1", (encList encNat) v9), ("slots", (encList encNat) v10), ("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)]))))
  have field3 : field (Json.mkObj fs) "evidence" decEvidence = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtEvidence v3 h3
  have lookup4 : (Json.mkObj fs).getObjVal? "roles" = .ok ((encList encRole) v4) :=
    objectLookup fs "roles" ((encList encRole) v4) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.head [("domains", (encList encPlan) v5), ("cycleStart", encNat v6), ("period", encNat v7), ("slots0", (encList encNat) v8), ("slots1", (encList encNat) v9), ("slots", (encList encNat) v10), ("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)])))))
  have field4 : field (Json.mkObj fs) "roles" (decList decRole) = .ok v4 := by
    unfold field
    rw [lookup4]
    exact (rtList goodRole encRole decRole rtRole) v4 h4
  have lookup5 : (Json.mkObj fs).getObjVal? "domains" = .ok ((encList encPlan) v5) :=
    objectLookup fs "domains" ((encList encPlan) v5) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.head [("cycleStart", encNat v6), ("period", encNat v7), ("slots0", (encList encNat) v8), ("slots1", (encList encNat) v9), ("slots", (encList encNat) v10), ("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)]))))))
  have field5 : field (Json.mkObj fs) "domains" (decList decPlan) = .ok v5 := by
    unfold field
    rw [lookup5]
    exact (rtList goodPlan encPlan decPlan rtPlan) v5 h5
  have lookup6 : (Json.mkObj fs).getObjVal? "cycleStart" = .ok (encNat v6) :=
    objectLookup fs "cycleStart" (encNat v6) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.head [("period", encNat v7), ("slots0", (encList encNat) v8), ("slots1", (encList encNat) v9), ("slots", (encList encNat) v10), ("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)])))))))
  have field6 : field (Json.mkObj fs) "cycleStart" decNat = .ok v6 := by
    unfold field
    rw [lookup6]
    exact rtNat v6 h6
  have lookup7 : (Json.mkObj fs).getObjVal? "period" = .ok (encNat v7) :=
    objectLookup fs "period" (encNat v7) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.head [("slots0", (encList encNat) v8), ("slots1", (encList encNat) v9), ("slots", (encList encNat) v10), ("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)]))))))))
  have field7 : field (Json.mkObj fs) "period" decNat = .ok v7 := by
    unfold field
    rw [lookup7]
    exact rtNat v7 h7
  have lookup8 : (Json.mkObj fs).getObjVal? "slots0" = .ok ((encList encNat) v8) :=
    objectLookup fs "slots0" ((encList encNat) v8) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.head [("slots1", (encList encNat) v9), ("slots", (encList encNat) v10), ("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)])))))))))
  have field8 : field (Json.mkObj fs) "slots0" (decList decNat) = .ok v8 := by
    unfold field
    rw [lookup8]
    exact (rtList goodNat encNat decNat rtNat) v8 h8
  have lookup9 : (Json.mkObj fs).getObjVal? "slots1" = .ok ((encList encNat) v9) :=
    objectLookup fs "slots1" ((encList encNat) v9) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.head [("slots", (encList encNat) v10), ("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)]))))))))))
  have field9 : field (Json.mkObj fs) "slots1" (decList decNat) = .ok v9 := by
    unfold field
    rw [lookup9]
    exact (rtList goodNat encNat decNat rtNat) v9 h9
  have lookup10 : (Json.mkObj fs).getObjVal? "slots" = .ok ((encList encNat) v10) :=
    objectLookup fs "slots" ((encList encNat) v10) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.head [("pulses", (encList (encPair encNat encNat)) v11), ("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)])))))))))))
  have field10 : field (Json.mkObj fs) "slots" (decList decNat) = .ok v10 := by
    unfold field
    rw [lookup10]
    exact (rtList goodNat encNat decNat rtNat) v10 h10
  have lookup11 : (Json.mkObj fs).getObjVal? "pulses" = .ok ((encList (encPair encNat encNat)) v11) :=
    objectLookup fs "pulses" ((encList (encPair encNat encNat)) v11) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.tail (("slots", (encList encNat) v10)) (List.Mem.head [("resources", (encList encResource) v12), ("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)]))))))))))))
  have field11 : field (Json.mkObj fs) "pulses" (decList (decPair decNat decNat)) = .ok v11 := by
    unfold field
    rw [lookup11]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v11 h11
  have lookup12 : (Json.mkObj fs).getObjVal? "resources" = .ok ((encList encResource) v12) :=
    objectLookup fs "resources" ((encList encResource) v12) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.tail (("slots", (encList encNat) v10)) (List.Mem.tail (("pulses", (encList (encPair encNat encNat)) v11)) (List.Mem.head [("allowedPairs", (encList (encPair encNat encNat)) v13), ("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)])))))))))))))
  have field12 : field (Json.mkObj fs) "resources" (decList decResource) = .ok v12 := by
    unfold field
    rw [lookup12]
    exact (rtList goodResource encResource decResource rtResource) v12 h12
  have lookup13 : (Json.mkObj fs).getObjVal? "allowedPairs" = .ok ((encList (encPair encNat encNat)) v13) :=
    objectLookup fs "allowedPairs" ((encList (encPair encNat encNat)) v13) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.tail (("slots", (encList encNat) v10)) (List.Mem.tail (("pulses", (encList (encPair encNat encNat)) v11)) (List.Mem.tail (("resources", (encList encResource) v12)) (List.Mem.head [("markers", (encList encMarker) v14), ("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)]))))))))))))))
  have field13 : field (Json.mkObj fs) "allowedPairs" (decList (decPair decNat decNat)) = .ok v13 := by
    unfold field
    rw [lookup13]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v13 h13
  have lookup14 : (Json.mkObj fs).getObjVal? "markers" = .ok ((encList encMarker) v14) :=
    objectLookup fs "markers" ((encList encMarker) v14) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.tail (("slots", (encList encNat) v10)) (List.Mem.tail (("pulses", (encList (encPair encNat encNat)) v11)) (List.Mem.tail (("resources", (encList encResource) v12)) (List.Mem.tail (("allowedPairs", (encList (encPair encNat encNat)) v13)) (List.Mem.head [("clock", (encList (encPair encNat encNat)) v15), ("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)])))))))))))))))
  have field14 : field (Json.mkObj fs) "markers" (decList decMarker) = .ok v14 := by
    unfold field
    rw [lookup14]
    exact (rtList goodMarker encMarker decMarker rtMarker) v14 h14
  have lookup15 : (Json.mkObj fs).getObjVal? "clock" = .ok ((encList (encPair encNat encNat)) v15) :=
    objectLookup fs "clock" ((encList (encPair encNat encNat)) v15) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.tail (("slots", (encList encNat) v10)) (List.Mem.tail (("pulses", (encList (encPair encNat encNat)) v11)) (List.Mem.tail (("resources", (encList encResource) v12)) (List.Mem.tail (("allowedPairs", (encList (encPair encNat encNat)) v13)) (List.Mem.tail (("markers", (encList encMarker) v14)) (List.Mem.head [("vocal", encVocalProjection v16), ("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)]))))))))))))))))
  have field15 : field (Json.mkObj fs) "clock" (decList (decPair decNat decNat)) = .ok v15 := by
    unfold field
    rw [lookup15]
    exact (rtList (goodPair goodNat goodNat) (encPair encNat encNat) (decPair decNat decNat) (rtPair goodNat goodNat encNat encNat decNat decNat rtNat rtNat)) v15 h15
  have lookup16 : (Json.mkObj fs).getObjVal? "vocal" = .ok (encVocalProjection v16) :=
    objectLookup fs "vocal" (encVocalProjection v16) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.tail (("slots", (encList encNat) v10)) (List.Mem.tail (("pulses", (encList (encPair encNat encNat)) v11)) (List.Mem.tail (("resources", (encList encResource) v12)) (List.Mem.tail (("allowedPairs", (encList (encPair encNat encNat)) v13)) (List.Mem.tail (("markers", (encList encMarker) v14)) (List.Mem.tail (("clock", (encList (encPair encNat encNat)) v15)) (List.Mem.head [("closeMs", encNat v17), ("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)])))))))))))))))))
  have field16 : field (Json.mkObj fs) "vocal" decVocalProjection = .ok v16 := by
    change goodVocalProjection v16 at h16
    exact fieldOfLookup (Json.mkObj fs) "vocal" decVocalProjection
      (encVocalProjection v16) v16 lookup16 (rtVocalProjection v16 h16)
  have lookup17 : (Json.mkObj fs).getObjVal? "closeMs" = .ok (encNat v17) :=
    objectLookup fs "closeMs" (encNat v17) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.tail (("slots", (encList encNat) v10)) (List.Mem.tail (("pulses", (encList (encPair encNat encNat)) v11)) (List.Mem.tail (("resources", (encList encResource) v12)) (List.Mem.tail (("allowedPairs", (encList (encPair encNat encNat)) v13)) (List.Mem.tail (("markers", (encList encMarker) v14)) (List.Mem.tail (("clock", (encList (encPair encNat encNat)) v15)) (List.Mem.tail (("vocal", encVocalProjection v16)) (List.Mem.head [("arrivalPitch", encInt v18), ("lagLow", encInt v19), ("lagHigh", encInt v20)]))))))))))))))))))
  have field17 : field (Json.mkObj fs) "closeMs" decNat = .ok v17 := by
    unfold field
    rw [lookup17]
    exact rtNat v17 h17
  have lookup18 : (Json.mkObj fs).getObjVal? "arrivalPitch" = .ok (encInt v18) :=
    objectLookup fs "arrivalPitch" (encInt v18) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.tail (("slots", (encList encNat) v10)) (List.Mem.tail (("pulses", (encList (encPair encNat encNat)) v11)) (List.Mem.tail (("resources", (encList encResource) v12)) (List.Mem.tail (("allowedPairs", (encList (encPair encNat encNat)) v13)) (List.Mem.tail (("markers", (encList encMarker) v14)) (List.Mem.tail (("clock", (encList (encPair encNat encNat)) v15)) (List.Mem.tail (("vocal", encVocalProjection v16)) (List.Mem.tail (("closeMs", encNat v17)) (List.Mem.head [("lagLow", encInt v19), ("lagHigh", encInt v20)])))))))))))))))))))
  have field18 : field (Json.mkObj fs) "arrivalPitch" decInt = .ok v18 := by
    unfold field
    rw [lookup18]
    exact rtInt v18 h18
  have lookup19 : (Json.mkObj fs).getObjVal? "lagLow" = .ok (encInt v19) :=
    objectLookup fs "lagLow" (encInt v19) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.tail (("slots", (encList encNat) v10)) (List.Mem.tail (("pulses", (encList (encPair encNat encNat)) v11)) (List.Mem.tail (("resources", (encList encResource) v12)) (List.Mem.tail (("allowedPairs", (encList (encPair encNat encNat)) v13)) (List.Mem.tail (("markers", (encList encMarker) v14)) (List.Mem.tail (("clock", (encList (encPair encNat encNat)) v15)) (List.Mem.tail (("vocal", encVocalProjection v16)) (List.Mem.tail (("closeMs", encNat v17)) (List.Mem.tail (("arrivalPitch", encInt v18)) (List.Mem.head [("lagHigh", encInt v20)]))))))))))))))))))))
  have field19 : field (Json.mkObj fs) "lagLow" decInt = .ok v19 := by
    unfold field
    rw [lookup19]
    exact rtInt v19 h19
  have lookup20 : (Json.mkObj fs).getObjVal? "lagHigh" = .ok (encInt v20) :=
    objectLookup fs "lagHigh" (encInt v20) hd (List.Mem.tail (("grid", encNat v0)) (List.Mem.tail (("horizon", encNat v1)) (List.Mem.tail (("context", encNat v2)) (List.Mem.tail (("evidence", encEvidence v3)) (List.Mem.tail (("roles", (encList encRole) v4)) (List.Mem.tail (("domains", (encList encPlan) v5)) (List.Mem.tail (("cycleStart", encNat v6)) (List.Mem.tail (("period", encNat v7)) (List.Mem.tail (("slots0", (encList encNat) v8)) (List.Mem.tail (("slots1", (encList encNat) v9)) (List.Mem.tail (("slots", (encList encNat) v10)) (List.Mem.tail (("pulses", (encList (encPair encNat encNat)) v11)) (List.Mem.tail (("resources", (encList encResource) v12)) (List.Mem.tail (("allowedPairs", (encList (encPair encNat encNat)) v13)) (List.Mem.tail (("markers", (encList encMarker) v14)) (List.Mem.tail (("clock", (encList (encPair encNat encNat)) v15)) (List.Mem.tail (("vocal", encVocalProjection v16)) (List.Mem.tail (("closeMs", encNat v17)) (List.Mem.tail (("arrivalPitch", encInt v18)) (List.Mem.tail (("lagLow", encInt v19)) (List.Mem.head [])))))))))))))))))))))
  have field20 : field (Json.mkObj fs) "lagHigh" decInt = .ok v20 := by
    unfold field
    rw [lookup20]
    exact rtInt v20 h20
  rw [obj]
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
  let fs : List (String × Json) := [("commit", encString v0),
    ("schema", encString v1),
    ("label", encString v2),
    ("provenanceKind", encString v3),
    ("producerRevision", encString v4)]
  have obj : encSource (⟨v0, v1, v2, v3, v4⟩ : Source) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["commit", "schema", "label", "provenanceKind", "producerRevision"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 5 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "commit" = .ok (encString v0) :=
    objectLookup fs "commit" (encString v0) hd (List.Mem.head [("schema", encString v1), ("label", encString v2), ("provenanceKind", encString v3), ("producerRevision", encString v4)])
  have field0 : field (Json.mkObj fs) "commit" decString = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtString v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "schema" = .ok (encString v1) :=
    objectLookup fs "schema" (encString v1) hd (List.Mem.tail (("commit", encString v0)) (List.Mem.head [("label", encString v2), ("provenanceKind", encString v3), ("producerRevision", encString v4)]))
  have field1 : field (Json.mkObj fs) "schema" decString = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtString v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "label" = .ok (encString v2) :=
    objectLookup fs "label" (encString v2) hd (List.Mem.tail (("commit", encString v0)) (List.Mem.tail (("schema", encString v1)) (List.Mem.head [("provenanceKind", encString v3), ("producerRevision", encString v4)])))
  have field2 : field (Json.mkObj fs) "label" decString = .ok v2 := by
    unfold field
    rw [lookup2]
    exact rtString v2 h2
  have lookup3 : (Json.mkObj fs).getObjVal? "provenanceKind" = .ok (encString v3) :=
    objectLookup fs "provenanceKind" (encString v3) hd (List.Mem.tail (("commit", encString v0)) (List.Mem.tail (("schema", encString v1)) (List.Mem.tail (("label", encString v2)) (List.Mem.head [("producerRevision", encString v4)]))))
  have field3 : field (Json.mkObj fs) "provenanceKind" decString = .ok v3 := by
    unfold field
    rw [lookup3]
    exact rtString v3 h3
  have lookup4 : (Json.mkObj fs).getObjVal? "producerRevision" = .ok (encString v4) :=
    objectLookup fs "producerRevision" (encString v4) hd (List.Mem.tail (("commit", encString v0)) (List.Mem.tail (("schema", encString v1)) (List.Mem.tail (("label", encString v2)) (List.Mem.tail (("provenanceKind", encString v3)) (List.Mem.head [])))))
  have field4 : field (Json.mkObj fs) "producerRevision" decString = .ok v4 := by
    unfold field
    rw [lookup4]
    exact rtString v4 h4
  rw [obj]
  simp [decSource, count, field0, field1, field2, field3, field4]
  simp at hgrammar
  rcases hgrammar with ⟨⟨⟨⟨hc, hs⟩, hl⟩, hp⟩, hk⟩
  refine ⟨hc, hs, hl, hp, ?_⟩
  intro hsynt hdecl
  rcases hk with he | he | he
  · exact (hsynt he).elim
  · exact (hdecl he).elim
  · exact he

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
  let fs : List (String × Json) := [("format", encString v0),
    ("version", encString v1),
    ("source", encSource v2),
    ("profile", encProfile v3),
    ("arrangement", encArrangement v4)]
  have obj : encEnvelope (⟨v0, v1, v2, v3, v4⟩ : Envelope) = Json.mkObj fs := rfl
  have dk : (fs.map Prod.fst).Pairwise (fun a b => compare a b ≠ .eq) := by
    change ["format", "version", "source", "profile", "arrangement"].Pairwise (fun (a b : String) => compare a b ≠ .eq)
    decide
  have hd : fs.Pairwise (fun a b => compare a.1 b.1 ≠ .eq) :=
    List.pairwise_map.mp dk
  have count : requireObject (Json.mkObj fs) 5 = .ok () := objectCount fs hd
  have lookup0 : (Json.mkObj fs).getObjVal? "format" = .ok (encString v0) :=
    objectLookup fs "format" (encString v0) hd (List.Mem.head [("version", encString v1), ("source", encSource v2), ("profile", encProfile v3), ("arrangement", encArrangement v4)])
  have field0 : field (Json.mkObj fs) "format" decString = .ok v0 := by
    unfold field
    rw [lookup0]
    exact rtString v0 h0
  have lookup1 : (Json.mkObj fs).getObjVal? "version" = .ok (encString v1) :=
    objectLookup fs "version" (encString v1) hd (List.Mem.tail (("format", encString v0)) (List.Mem.head [("source", encSource v2), ("profile", encProfile v3), ("arrangement", encArrangement v4)]))
  have field1 : field (Json.mkObj fs) "version" decString = .ok v1 := by
    unfold field
    rw [lookup1]
    exact rtString v1 h1
  have lookup2 : (Json.mkObj fs).getObjVal? "source" = .ok (encSource v2) :=
    objectLookup fs "source" (encSource v2) hd (List.Mem.tail (("format", encString v0)) (List.Mem.tail (("version", encString v1)) (List.Mem.head [("profile", encProfile v3), ("arrangement", encArrangement v4)])))
  have field2 : field (Json.mkObj fs) "source" decSource = .ok v2 := by
    change goodSource v2 at h2
    exact fieldOfLookup (Json.mkObj fs) "source" decSource
      (encSource v2) v2 lookup2 (rtSource v2 h2)
  have lookup3 : (Json.mkObj fs).getObjVal? "profile" = .ok (encProfile v3) :=
    objectLookup fs "profile" (encProfile v3) hd (List.Mem.tail (("format", encString v0)) (List.Mem.tail (("version", encString v1)) (List.Mem.tail (("source", encSource v2)) (List.Mem.head [("arrangement", encArrangement v4)]))))
  have field3 : field (Json.mkObj fs) "profile" decProfile = .ok v3 := by
    change goodProfile v3 at h3
    exact fieldOfLookup (Json.mkObj fs) "profile" decProfile
      (encProfile v3) v3 lookup3 (rtProfile v3 h3)
  have lookup4 : (Json.mkObj fs).getObjVal? "arrangement" = .ok (encArrangement v4) :=
    objectLookup fs "arrangement" (encArrangement v4) hd (List.Mem.tail (("format", encString v0)) (List.Mem.tail (("version", encString v1)) (List.Mem.tail (("source", encSource v2)) (List.Mem.tail (("profile", encProfile v3)) (List.Mem.head [])))))
  have field4 : field (Json.mkObj fs) "arrangement" decArrangement = .ok v4 := by
    change goodArrangement v4 at h4
    exact fieldOfLookup (Json.mkObj fs) "arrangement" decArrangement
      (encArrangement v4) v4 lookup4 (rtArrangement v4 h4)
  rw [obj]
  simp [decEnvelope, count, field0, field1, field2, field3, field4] <;>
    simpa using hgrammar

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
  cases hd : d b with
  | error err => simp [strictDecode, hd] at h
  | ok y =>
    by_cases he : e y = b
    · have hy : y = x := by simpa [strictDecode, hd, he] using h
      cases hy
      exact he
    · simp [strictDecode, hd, he] at h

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
