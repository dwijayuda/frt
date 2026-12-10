import FTSJM.SJ8.Interchange

/-! Abstract restricted notation tokens. No XML parser, manifest or Python
    output is a premise of these finite theorems. The runtime crosswalk checks
    actual independently parsed XML against the model for every admitted P6 pair.
    The token representation is not an implementation of general MusicXML. -/
namespace FTSJM.SJ8.Notation
open FTSJM.SJ7 Lean FTSJM.SJ8

structure LyricToken where
  text : Option String
  extend : Option String
  deriving DecidableEq, Repr

structure Fragment where
  id : String
  role : Role
  measure : Nat
  start : Nat
  stop : Nat
  pitch : Option Pitch
  source : Option EventId
  origin : Option EventId
  carrier : Option Nat
  attack : Bool
  tieStart : Bool
  tieStop : Bool
  lyric : Option LyricToken
  deriving DecidableEq, Repr

structure Sound where
  start : Nat
  stop : Nat
  pitch : Pitch
  deriving DecidableEq, Repr

structure LyricSpan where
  text : String
  start : Nat
  stop : Nat
  deriving DecidableEq, Repr

structure PartProjection where
  role : Role
  attacks : List Sound
  silence : List (Nat × Nat)
  lyrics : List LyricSpan
  deriving DecidableEq, Repr

def memberKeys (v : VocalPayload) (i : Nat) : List EventId :=
  (v.carriers.zip v.alignment).flatMap fun (ks,j) => if i = j then ks else []

def lyricFor (v : VocalPayload) (e : Event) (lo hi : Nat) : Option LyricToken :=
  ((List.range v.syllables.length).filterMap fun i => do
    let word ← v.syllables[i]?
    let ks := memberKeys v i
    if !(ks.contains e.key) then none else
      let first := ks.head? == some e.key && lo == e.start
      let last := ks.getLast? == some e.key && hi == e.stop
      some ⟨if first then some word else none,
        if first && last then none else if first then some "start"
        else if last then some "stop" else some "continue"⟩).head?

def gapSize (n : Nat) : Nat :=
  if 16 ≤ n then 16 else if 8 ≤ n then 8 else if 4 ≤ n then 4
  else if 2 ≤ n then 2 else 1

def gapTokens (role : Role) (measure stop : Nat) :
    Nat → Nat → Nat → List Fragment
  | 0, _, _ => []
  | fuel+1, cursor, pad =>
    if cursor < stop then
      let hi := cursor + gapSize (stop-cursor)
      ⟨s!"gap-{role.val}-{measure}-{pad}",role,measure,cursor,hi,none,none,
        none,none,false,false,false,none⟩ ::
        gapTokens role measure stop fuel hi (pad+1)
    else []

def sourceToken (a : Arrangement) (pl : Plan) (measure lo hi : Nat)
    (e : Event) : Fragment :=
  let future := pl.events.any fun q =>
    q.key != e.key && q.pitch == e.pitch && q.origin == e.origin &&
      q.start == e.stop && !q.attack
  ⟨s!"e-{pl.role.val}-{e.key.serial}-{if lo == e.start then 0 else 1}",
    pl.role,measure,lo,hi,e.pitch,some e.key,e.origin,e.carrier,
    e.attack && lo == e.start,
    e.pitch.isSome && (hi != e.stop || future),
    e.pitch.isSome && (!e.attack || lo != e.start),
    lyricFor a.vocal e lo hi⟩

def measureTokens (a : Arrangement) (pl : Plan) (m left right : Nat) :
    List Event → Nat → Nat → List Fragment
  | [], cursor, pad => gapTokens pl.role m right 17 cursor pad
  | e::es, cursor, pad =>
    let lo := max left e.start
    let hi := min right e.stop
    if lo < hi then
      let gaps := gapTokens pl.role m lo 17 cursor pad
      gaps ++ [sourceToken a pl m lo hi e] ++
        measureTokens a pl m left right es hi (pad + gaps.length)
    else measureTokens a pl m left right es cursor pad

def emitPart (a : Arrangement) (pl : Plan) : List Fragment :=
  measureTokens a pl 1 0 16 pl.events 0 0 ++
  measureTokens a pl 2 16 17 pl.events 16 0

def emit (a : Arrangement) : List Fragment :=
  a.plans.flatMap (emitPart a)

def appendSilence (xs : List (Nat × Nat)) (lo hi : Nat) : List (Nat × Nat) :=
  match xs.reverse with
  | (a,b)::rest => if b = lo then rest.reverse ++ [(a,hi)] else xs ++ [(lo,hi)]
  | [] => [(lo,hi)]

structure ReaderState where
  cursor : Nat := 0
  pending : Option Sound := none
  pendingLyric : Option LyricSpan := none
  attacks : List Sound := []
  silence : List (Nat × Nat) := []
  lyrics : List LyricSpan := []
  deriving DecidableEq, Repr

def readSound (s : ReaderState) (f : Fragment) : Option ReaderState := do
  match f.pitch with
  | none =>
    if f.tieStart || f.tieStop || s.pending.isSome || s.pendingLyric.isSome ||
        f.lyric.isSome then none
    else some {s with silence := appendSilence s.silence f.start f.stop}
  | some p =>
    let chain ← if f.tieStop then do
      let old ← s.pending
      if old.stop == f.start && old.pitch == p then
        some {old with stop := f.stop}
      else none
    else if s.pending.isNone then some ⟨f.start,f.stop,p⟩ else none
    if f.tieStart then some {s with pending := some chain}
    else some {s with pending := none, attacks := s.attacks ++ [chain]}

def readLyric (s : ReaderState) (f : Fragment) : Option ReaderState := do
  match f.lyric with
  | none => if s.pendingLyric.isNone then some s else none
  | some l =>
    if f.role != Role.vocal || f.pitch.isNone then none else
    match l.text with
    | some word =>
      if word.isEmpty || s.pendingLyric.isSome || f.tieStop then none
      else if l.extend == some "start" then
        some {s with pendingLyric := some ⟨word,f.start,f.stop⟩}
      else if l.extend.isNone then
        some {s with lyrics := s.lyrics ++ [⟨word,f.start,f.stop⟩]}
      else none
    | none =>
      let old ← s.pendingLyric
      if old.stop != f.start then none
      else if l.extend == some "continue" then
        some {s with pendingLyric := some {old with stop := f.stop}}
      else if l.extend == some "stop" then
        some {s with pendingLyric := none, lyrics := s.lyrics ++ [{old with stop := f.stop}]}
      else none

def step (role : Role) (s : ReaderState) (f : Fragment) : Option ReaderState := do
  if f.role != role || f.start != s.cursor || !(f.start < f.stop) ||
      !((f.measure == 1 && f.stop ≤ 16) ||
        (f.measure == 2 && 16 ≤ f.start && f.stop ≤ 17)) then none
  else
    let z ← readSound s f
    let z ← readLyric z f
    some {z with cursor := f.stop}

def readPart (role : Role) (fs : List Fragment) : Option PartProjection := do
  let s ← fs.foldlM (step role) ({} : ReaderState)
  if s.cursor == 17 && s.pending.isNone && s.pendingLyric.isNone then
    some ⟨role,s.attacks,s.silence,s.lyrics⟩
  else none

def roles : List Role := [0,1,2,3,4,5,6]

def read (fs : List Fragment) : Option (List PartProjection) :=
  roles.mapM fun role => readPart role (fs.filter (fun f => f.role == role))

-- Independent source-side semantics: group by attack origin, occupied cell
-- complement and exact carrier membership, not by emitted tokens or cursor.
def sourcePart (a : Arrangement) (pl : Plan) : PartProjection :=
  let sounds := pl.events.filterMap fun e => do
    let p ← e.pitch
    if !e.attack then none else
      let group := pl.events.filter (fun q => q.origin == some e.key)
      some ⟨e.start,group.foldl (fun n q => max n q.stop) e.stop,p⟩
  let silence := (List.range 17).foldl (fun xs k =>
    if pl.events.any (fun e => e.pitch.isSome && e.start ≤ k && k < e.stop)
    then xs else appendSilence xs k (k+1)) []
  let lyrics := if pl.role == Role.vocal then
    (List.range a.vocal.syllables.length).filterMap fun i => do
      let word ← a.vocal.syllables[i]?
      let group := pl.events.filter (fun e => (memberKeys a.vocal i).contains e.key)
      let first ← group.head?
      some ⟨word,group.foldl (fun n e => min n e.start) first.start,
        group.foldl (fun n e => max n e.stop) first.stop⟩
    else []
  ⟨pl.role,sounds,silence,lyrics⟩

def piM (a : Arrangement) : List PartProjection := a.plans.map (sourcePart a)

def sourceBinding (a : Arrangement) (fs : List Fragment) : Bool :=
  let es := a.events
  let unique := decide ((fs.map (·.id)).Nodup)
  let noOrphan := fs.all fun f =>
    f.start < f.stop && f.stop ≤ 17 &&
    match f.source with
    | none => f.pitch.isNone && f.origin.isNone && f.carrier.isNone &&
      !f.attack && !f.tieStart && !f.tieStop &&
      !(es.any fun e => e.key.role == f.role && e.start < f.stop && f.start < e.stop)
    | some k =>
      (es.filter (fun e => e.key == k)).length == 1 &&
      es.any (fun e => e.key == k && f.role == k.role &&
        f.start == max e.start (if f.measure == 1 then 0 else 16) &&
        f.stop == min e.stop (if f.measure == 1 then 16 else 17) &&
        f.pitch == e.pitch && f.origin == e.origin && f.carrier == e.carrier &&
        f.attack == (e.attack && f.start == e.start))
  let cover := es.all fun e => (List.range 17).all fun k =>
    (fs.filter (fun f => f.source == some e.key && f.start ≤ k && k < f.stop)).length ==
      (if e.start ≤ k && k < e.stop then 1 else 0)
  unique && noOrphan && cover

def admitted (a : Arrangement) : Prop :=
  a = p6 0 0 ∨ a = p6 1 1 ∨ a = {p6 1 1 with context := 1}

set_option maxHeartbeats 4000000 in
theorem int03_finite_binding (a : Arrangement) (h : admitted a) :
    sourceBinding a (emit a) = true := by
  rcases h with h|h|h <;> subst a <;> decide

set_option maxHeartbeats 4000000 in
theorem int07_finite_reader (a : Arrangement) (h : admitted a) :
    read (emit a) = some (piM a) := by
  rcases h with h|h|h <;> subst a <;> decide

set_option maxHeartbeats 4000000 in
theorem int04_finite_attacks (a : Arrangement) (h : admitted a) :
    (emit a).length = 50 ∧
    ((emit a).filter (fun f => f.pitch.isSome)).length = 24 ∧
    ((emit a).filter (fun f => f.attack)).length = 22 ∧
    ((piM a).flatMap (·.attacks)).length = 22 ∧
    (((emit a).filter (fun f => f.source.isNone)).map (fun f => f.stop-f.start)).sum = 56 := by
  rcases h with h|h|h <;> subst a <;> decide

/-- The independent reader distinguishes equal-pitch adjacent attacks
    from a tie, without referring to origin IDs or manifest fields. -/
def reattack : Fragment := ⟨"a",0,1,0,2,some 0,none,none,none,true,false,false,none⟩
def reattackNext : Fragment := {reattack with id := "b", start := 2, stop := 4}

theorem int04_reattack :
    (([reattack,reattackNext].foldlM (step 0) ({} : ReaderState)).map (·.attacks)) =
      some [⟨0,2,0⟩,⟨2,4,0⟩] := by decide

theorem int04_split :
    (([{reattack with tieStart := true},
       {reattackNext with tieStop := true,attack := false}].foldlM (step 0)
        ({} : ReaderState)).map (·.attacks)) = some [⟨0,4,0⟩] := by decide

theorem int08_finite_projection :
    piM (p6 1 1) = piM {p6 1 1 with context := 1} ∧
      p6 1 1 ≠ {p6 1 1 with context := 1} := by decide

def encLyricToken (l : LyricToken) : Json :=
  Json.mkObj [("text",encOption encString l.text),("extend",encOption encString l.extend)]

def encFragment (f : Fragment) : Json := Json.mkObj [
  ("id",encString f.id),("role",encRole f.role),("measure",encNat f.measure),
  ("start",encNat f.start),("stop",encNat f.stop),("pitch",encOption encPitch f.pitch),
  ("source",encOption encEventId f.source),("origin",encOption encEventId f.origin),
  ("carrier",encOption encNat f.carrier),("attack",encBool f.attack),
  ("tieStart",encBool f.tieStart),("tieStop",encBool f.tieStop),
  ("lyric",encOption encLyricToken f.lyric)]

def encPartProjection (p : PartProjection) : Json := Json.mkObj [
  ("role",encRole p.role),
  ("attacks",encList (fun s => Json.arr #[encNat s.start,encNat s.stop,encPitch s.pitch]) p.attacks),
  ("silence",encList (encPair encNat encNat) p.silence),
  ("lyrics",encList (fun s => Json.arr #[encString s.text,encNat s.start,encNat s.stop]) p.lyrics)]

end FTSJM.SJ8.Notation
