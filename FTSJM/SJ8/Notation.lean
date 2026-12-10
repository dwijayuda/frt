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


/-! Generic interval and chain lemmas for the existing restricted notation
    model. These do not enlarge admitted, assume a successful external XML
    parser, or replace the original finite source/token correspondence. -/

/-- Contiguous, positive interval partition, with no assumption about
    the reader's return value. -/
def Covers : Nat → List Fragment → Nat → Prop
  | lo, [], hi => lo = hi
  | lo, f::fs, hi => f.start = lo ∧ lo < f.stop ∧ Covers f.stop fs hi

theorem covers_order {lo hi : Nat} {fs : List Fragment}
    (h : Covers lo fs hi) : lo ≤ hi := by
  induction fs generalizing lo with
  | nil => exact Nat.le_of_eq h
  | cons f fs ih =>
    exact Nat.le_trans (Nat.le_of_lt h.2.1) (ih h.2.2)

theorem covers_append {lo mid hi : Nat} {xs ys : List Fragment}
    (hx : Covers lo xs mid) (hy : Covers mid ys hi) :
    Covers lo (xs ++ ys) hi := by
  induction xs generalizing lo with
  | nil =>
    change lo = mid at hx
    subst lo
    exact hy
  | cons f fs ih =>
    exact ⟨hx.1, hx.2.1, ih hx.2.2⟩

/-- An arbitrary finite partition has the original duration. -/
theorem int04_partition_duration {lo hi : Nat} {fs : List Fragment}
    (h : Covers lo fs hi) : (fs.map (fun f => f.stop - f.start)).sum = hi-lo := by
  induction fs generalizing lo with
  | nil =>
    change lo = hi at h
    subst lo
    simp
  | cons f fs ih =>
    obtain ⟨hstart,hpos,htail⟩ := h
    have ht := covers_order htail
    have he := ih htail
    simp only [List.map_cons, List.sum_cons, he, hstart]
    omega

/-- Count actual token intervals covering an integer cell. -/
def occupied (k : Nat) : List Fragment → Nat
  | [] => 0
  | f::fs => (if f.start ≤ k ∧ k < f.stop then 1 else 0) + occupied k fs

/-- Each inside cell has exactly one owner and every outside cell none.
    The sum-of-lengths result alone would not establish this. -/
theorem int07_partition_cells {lo hi : Nat} {fs : List Fragment}
    (h : Covers lo fs hi) (k : Nat) :
    occupied k fs = if lo ≤ k ∧ k < hi then 1 else 0 := by
  induction fs generalizing lo with
  | nil =>
    change lo = hi at h
    subst lo
    simp [occupied]
  | cons f fs ih =>
    obtain ⟨hstart,hpos,htail⟩ := h
    have ht := covers_order htail
    have he := ih htail
    simp only [occupied, he, hstart]
    by_cases h1 : lo ≤ k ∧ k < f.stop <;>
      by_cases h2 : f.stop ≤ k ∧ k < hi <;>
      by_cases h3 : lo ≤ k ∧ k < hi <;>
      simp [h1,h2,h3] <;> omega

theorem gapSize_bounds (n : Nat) (h : 0 < n) :
    0 < gapSize n ∧ gapSize n ≤ n := by
  unfold gapSize
  split
  · omega
  · split
    · omega
    · split
      · omega
      · split <;> omega

/-- The actual greedy gap emitter terminates with an exact partition when
    the fuel is at least the uncovered length. No fixed P6 enumeration. -/
theorem int07_gap_partition (role : Role) (measure stop fuel cursor pad : Nat)
    (hle : cursor ≤ stop) (hf : stop-cursor ≤ fuel) :
    Covers cursor (gapTokens role measure stop fuel cursor pad) stop := by
  induction fuel generalizing cursor pad with
  | zero =>
    have he : cursor = stop := by omega
    simpa [gapTokens, Covers] using he
  | succ fuel ih =>
    by_cases h : cursor < stop
    · have hb := gapSize_bounds (stop-cursor) (by omega)
      have hnext : cursor + gapSize (stop-cursor) ≤ stop := by omega
      have hrem : stop-(cursor+gapSize (stop-cursor)) ≤ fuel := by omega
      have tail := ih (cursor := cursor+gapSize (stop-cursor)) (pad := pad+1) hnext hrem
      rw [gapTokens, ite_eq_left h]
      exact ⟨rfl, by omega, tail⟩
    · have he : cursor = stop := by omega
      simpa [gapTokens, h, Covers] using he

/-- Independent chronological condition on clipped source intervals:
    each nonempty intersection starts at or after the current cursor. -/
def clippedOrder (left right : Nat) : List Event → Nat → Bool
  | [], cursor => decide (cursor ≤ right)
  | e::es, cursor =>
    let lo := max left e.start
    let hi := min right e.stop
    if lo < hi then decide (cursor ≤ lo) && clippedOrder left right es hi
    else clippedOrder left right es cursor

/-- Actual measureTokens produces an exact interval cover, including its
    generated padding, for ordered clipped source events. -/
theorem int07_measure_partition (a : Arrangement) (pl : Plan) (m left right : Nat)
    (es : List Event) (cursor pad : Nat) (hr : right ≤ 17)
    (h : clippedOrder left right es cursor = true) :
    Covers cursor (measureTokens a pl m left right es cursor pad) right := by
  induction es generalizing cursor pad with
  | nil =>
    have hc : cursor ≤ right := by simpa [clippedOrder] using h
    exact int07_gap_partition pl.role m right 17 cursor pad hc (by omega)
  | cons e es ih =>
    by_cases hv : max left e.start < min right e.stop
    · have hc : cursor ≤ max left e.start ∧
          clippedOrder left right es (min right e.stop) = true := by
        simpa [clippedOrder, hv] using h
      have hgap := int07_gap_partition pl.role m (max left e.start) 17 cursor pad
        hc.1 (by omega)
      have htail := ih (cursor := min right e.stop)
        (pad := pad+(gapTokens pl.role m (max left e.start) 17 cursor pad).length) hc.2
      have hsrc : Covers (max left e.start)
          (sourceToken a pl m (max left e.start) (min right e.stop) e ::
            measureTokens a pl m left right es (min right e.stop)
              (pad+(gapTokens pl.role m (max left e.start) 17 cursor pad).length)) right :=
        ⟨rfl, hv, htail⟩
      simpa only [measureTokens, ite_eq_left hv, List.append_assoc, List.singleton_append] using covers_append hgap hsrc
    · have hc : clippedOrder left right es cursor = true := by
        simpa [clippedOrder, hv] using h
      simpa only [measureTokens, ite_eq_right hv] using ih (cursor := cursor) (pad := pad) hc

theorem int07_emit_partition (a : Arrangement) (pl : Plan)
    (h1 : clippedOrder 0 16 pl.events 0 = true)
    (h2 : clippedOrder 16 17 pl.events 16 = true) :
    Covers 0 (emitPart a pl) 17 :=
  covers_append
    (int07_measure_partition a pl 1 0 16 pl.events 0 0 (by decide) h1)
    (int07_measure_partition a pl 2 16 17 pl.events 16 0 (by decide) h2)

/-- Check the source-order hypothesis against every plan in the declared M. -/
theorem int07_admitted_order (a : Arrangement) (h : admitted a) :
    a.plans.all (fun pl => clippedOrder 0 16 pl.events 0 &&
      clippedOrder 16 17 pl.events 16) = true := by
  rcases h with h|h|h <;> subst a <;> decide

/-- A successful actual reader step advances the absolute cursor, never
    the old cursor plus a duration after an unaccounted gap. -/
theorem int07_step_cursor (role : Role) (s t : ReaderState) (f : Fragment)
    (h : step role s f = some t) :
    f.start = s.cursor ∧ f.start < f.stop ∧ t.cursor = f.stop := by
  have hg : (f.role != role || f.start != s.cursor || !(f.start < f.stop) ||
      !((f.measure == 1 && f.stop ≤ 16) ||
        (f.measure == 2 && 16 ≤ f.start && f.stop ≤ 17))) = false := by
    cases hb : (f.role != role || f.start != s.cursor || !(f.start < f.stop) ||
        !((f.measure == 1 && f.stop ≤ 16) ||
          (f.measure == 2 && 16 ≤ f.start && f.stop ≤ 17))) with
    | false => rfl
    | true => simp [step, hb] at h
  have hstart : f.start = s.cursor := by
    by_cases hh : f.start = s.cursor
    · exact hh
    · simp [hh] at hg
  have hpos : f.start < f.stop := by
    by_cases hh : f.start < f.stop
    · exact hh
    · simp [hh] at hg
  cases hs : readSound s f with
  | none => simp [step, hg, hs] at h
  | some z =>
    cases hl : readLyric z f with
    | none => simp [step, hg, hs, hl] at h
    | some w =>
      have he : {w with cursor := f.stop} = t := by
        simpa [step, hg, hs, hl] using h
      exact ⟨hstart, hpos, congrArg ReaderState.cursor he.symm⟩

/-- Induction over the actual step function, with full sound and lyric
    checks still active; a successful scan is an exact contiguous cover. -/
theorem int07_reader_partition (role : Role) (fs : List Fragment) (s t : ReaderState)
    (h : fs.foldlM (step role) s = some t) : Covers s.cursor fs t.cursor := by
  induction fs generalizing s with
  | nil =>
    have he : s = t := by simpa using h
    subst t
    rfl
  | cons f fs ih =>
    cases hs : step role s f with
    | none => simp [List.foldlM_cons, hs] at h
    | some z =>
      have ht : fs.foldlM (step role) z = some t := by
        simpa [List.foldlM_cons, hs] using h
      obtain ⟨ha,hb,hc⟩ := int07_step_cursor role s z f hs
      have tail := ih z ht
      rw [hc] at tail
      exact ⟨ha, ha ▸ hb, tail⟩

/-- Source conditions on a continuation, independently of reader output.
    Origin is provenance, not something the raw notation reader guesses. -/
structure ContinuationAt (role : Role) (pitch : Pitch) (origin : EventId)
    (lo : Nat) (f : Fragment) : Prop where
  roleEq : f.role = role
  pitchEq : f.pitch = some pitch
  originEq : f.origin = some origin
  startEq : f.start = lo
  positive : lo < f.stop
  notAttack : f.attack = false
  stopTie : f.tieStop = true

/-- A nonempty arbitrary-length continuation tail; only its last piece
    closes the tie, and each next piece starts at the prior endpoint. -/
def ChainTail (role : Role) (pitch : Pitch) (origin : EventId) :
    Nat → List Fragment → Nat → Prop
  | _, [], _ => False
  | lo, f::fs, hi => ContinuationAt role pitch origin lo f ∧
    match fs with
    | [] => f.tieStart = false ∧ f.stop = hi
    | _::_ => f.tieStart = true ∧ ChainTail role pitch origin f.stop fs hi

theorem chain_tail_cover {role : Role} {pitch : Pitch} {origin : EventId}
    {lo hi : Nat} {fs : List Fragment}
    (h : ChainTail role pitch origin lo fs hi) : Covers lo fs hi := by
  induction fs generalizing lo with
  | nil => exact False.elim h
  | cons f fs ih =>
    cases fs with
    | nil =>
      exact ⟨h.1.startEq,h.1.positive,h.2.2⟩
    | cons g gs =>
      exact ⟨h.1.startEq,h.1.positive,ih h.2.2⟩

/-- The actual sound-state reader consumes any such tail and appends one
    logical attack with the original anchor and exact final endpoint. -/
theorem int04_chain_tail (role : Role) (pitch : Pitch) (origin : EventId)
    (anchor lo hi : Nat) (fs : List Fragment) (s : ReaderState)
    (h : ChainTail role pitch origin lo fs hi)
    (hp : s.pending = some ⟨anchor,lo,pitch⟩) :
    fs.foldlM readSound s =
      some {s with pending := none, attacks := s.attacks ++ [⟨anchor,hi,pitch⟩]} := by
  induction fs generalizing lo s with
  | nil => exact False.elim h
  | cons f fs ih =>
    cases fs with
    | nil =>
      have hf := h.1
      have ht := h.2.1
      have he := h.2.2
      simp [List.foldlM_cons, readSound, hf.pitchEq, hf.stopTie, hp, hf.startEq, ht, he]
    | cons g gs =>
      have hf := h.1
      have ht := h.2.1
      have hs : readSound s f = some {s with pending := some ⟨anchor,f.stop,pitch⟩} := by
        simp [readSound, hf.pitchEq, hf.stopTie, hp, hf.startEq, ht]
      have tail := ih (lo := f.stop) (s := {s with pending := some ⟨anchor,f.stop,pitch⟩})
        h.2.2 rfl
      simpa [List.foldlM_cons, hs] using tail

/-- A genuine attack followed by an arbitrary continuation chain creates
    exactly one logical sound, even across notation boundaries. -/
theorem int04_chain (role : Role) (pitch : Pitch) (origin : EventId)
    (f : Fragment) (fs : List Fragment) (hi : Nat) (s : ReaderState)
    (_hr : f.role = role) (hpi : f.pitch = some pitch)
    (_ho : f.origin = some origin) (_hk : f.source = some origin)
    (_ha : f.attack = true) (_hpos : f.start < f.stop)
    (hstop : f.tieStop = false) (hstart : f.tieStart = true)
    (hp : s.pending = none) (ht : ChainTail role pitch origin f.stop fs hi) :
    (f::fs).foldlM readSound s =
      some {s with pending := none, attacks := s.attacks ++ [⟨f.start,hi,pitch⟩]} := by
  have hs : readSound s f = some {s with pending := some ⟨f.start,f.stop,pitch⟩} := by
    simp [readSound, hpi, hstop, hstart, hp]
  have tail := int04_chain_tail role pitch origin f.start f.stop hi fs
    {s with pending := some ⟨f.start,f.stop,pitch⟩} ht rfl
  simpa [List.foldlM_cons, hs] using tail

theorem int04_chain_duration (role : Role) (pitch : Pitch) (origin : EventId)
    (f : Fragment) (fs : List Fragment) (hi : Nat)
    (hpos : f.start < f.stop) (ht : ChainTail role pitch origin f.stop fs hi) :
    ((f::fs).map (fun q => q.stop-q.start)).sum = hi-f.start :=
  int04_partition_duration (show Covers f.start (f::fs) hi from
    ⟨rfl,hpos,chain_tail_cover ht⟩)

end FTSJM.SJ8.Notation
