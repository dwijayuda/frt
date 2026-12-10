import FTSJM.SJ7.Core

namespace FTSJM.SJ7

def key (r : Role) (n : Nat) : EventId := ⟨r,n⟩

def note (r : Role) (id t e : Nat) (p : Pitch) (c : Option Nat := none) : Event :=
  ⟨key r id,t,e,some p,true,some (key r id),c⟩

def continuation (r : Role) (id source t e : Nat) (p : Pitch) (c : Nat) : Event :=
  ⟨key r id,t,e,some p,false,some (key r source),some c⟩

def rest (r : Role) (id t e : Nat) : Event :=
  ⟨key r id,t,e,none,false,none,none⟩

-- Grid denominator 4. V ids 0..7 stand for e0,e1a,e1b,e2,r0,e3,e4,e5.
def vocalPlan : Plan := ⟨Role.vocal,0,[
  note Role.vocal 0 0 2 Pitch.a (some 0),
  note Role.vocal 1 2 4 Pitch.b (some 1),
  continuation Role.vocal 2 1 4 6 Pitch.b 1,
  note Role.vocal 3 6 8 Pitch.c (some 2),
  rest Role.vocal 4 8 10,
  note Role.vocal 5 10 12 Pitch.b (some 3),
  note Role.vocal 6 12 14 Pitch.c (some 4),
  note Role.vocal 7 14 16 Pitch.d (some 5)]⟩

def dronePlan : Plan := ⟨Role.drone,0,[note Role.drone 0 0 16 Pitch.e]⟩
def referencePlan : Plan := ⟨Role.reference,0,[
  note Role.reference 0 0 1 Pitch.a, note Role.reference 1 4 5 Pitch.b,
  note Role.reference 2 8 9 Pitch.c, note Role.reference 3 12 13 Pitch.b,
  note Role.reference 4 16 17 Pitch.d]⟩

def interlock0 (choice : Nat) : Plan :=
  ⟨Role.interlock0,choice,[
    note Role.interlock0 0 0 3 Pitch.a,
    note Role.interlock0 1 4 7 (if choice = 0 then Pitch.b else Pitch.c),
    note Role.interlock0 2 8 11 (if choice = 0 then Pitch.c else Pitch.b),
    note Role.interlock0 3 12 15 Pitch.c]⟩

def interlock1 (choice : Nat) : Plan :=
  ⟨Role.interlock1,choice,[
    note Role.interlock1 0 2 5 (if choice = 0 then Pitch.b else Pitch.c),
    note Role.interlock1 1 6 9 (if choice = 0 then Pitch.c else Pitch.b),
    note Role.interlock1 2 10 13 (if choice = 0 then Pitch.b else Pitch.c),
    note Role.interlock1 3 14 17 Pitch.d]⟩

def internalPlan : Plan := ⟨Role.internal,0,[note Role.internal 2 8 9 Pitch.c]⟩
def closingPlan : Plan := ⟨Role.closing,0,[note Role.closing 4 16 17 Pitch.d]⟩

def inheritedClock : List (Nat × Nat) :=
  [(0,0),(2,250),(4,500),(6,750),(8,1050),(10,1400),(12,1700),(14,1950),(16,2300)]

def ensembleClock : List (Nat × Nat) := inheritedClock ++ [(17,2475)]

def inheritedVocal : VocalPayload := {
  horizon := 16
  sourceVersion := "SJ4-P4:a9f294b7e0dde025eb5222db5cc2b78f626b81ab"
  evidenceVersion := "SJ5-P5:85ca65e15ef01e195e8b8c946f4b8f3390d4dec3:synthetic"
  contextVersion := "P4/P5:provisional-ratri-wening:N5"
  syllables := ["ra","tri","we","ning"]
  carriers := [[key Role.vocal 0],[key Role.vocal 1,key Role.vocal 2],[key Role.vocal 3],
    [key Role.vocal 5],[key Role.vocal 6],[key Role.vocal 7]]
  alignment := [0,1,1,2,3,3]
  phones := [
    ⟨0,"onset",0,50,false⟩,⟨0,"nucleus",50,250,true⟩,
    ⟨1,"onset",250,300,false⟩,⟨1,"nucleus",300,1050,true⟩,
    ⟨2,"onset",1400,1450,false⟩,⟨2,"nucleus",1450,1700,true⟩,
    ⟨3,"onset",1700,1750,false⟩,⟨3,"nucleus",1750,2200,true⟩,
    ⟨3,"coda",2200,2300,true⟩]
  contour := [
    ⟨50,250,0,0⟩,⟨300,400,170,190⟩,⟨400,500,190,170⟩,
    ⟨500,600,170,150⟩,⟨600,700,150,170⟩,⟨700,750,170,170⟩,
    ⟨750,850,170,430⟩,⟨850,1050,430,430⟩,
    ⟨1450,1700,170,170⟩,⟨1750,1950,430,430⟩,
    ⟨1950,2100,430,690⟩,⟨2100,2300,690,690⟩]
  dynamics := (1,2)
  pitchAllowance := (-20,710)
  occupancyBand := (100,500)
  occupancyFraction := (129,182)
  resourceCapacity := 6
  resourceInitial := 5
  resourceDeltas := [-3,2,-3]
  resourceTrace := [2,4,1]
}

def inheritedProjection : VocalProjection :=
  ⟨vocalPlan.events ++ dronePlan.events, inheritedClock, inheritedVocal⟩

def p6Markers : List Marker :=
  [⟨key Role.reference 2,8,0,false⟩,⟨key Role.internal 2,8,0,false⟩,
   ⟨key Role.reference 4,16,0,true⟩,⟨key Role.closing 4,16,0,true⟩]

def ownResource (r : Role) (ids : List Nat) : Resource :=
  ⟨Role.code r,List.replicate 17 1,ids.map (fun i => ⟨key r i,1⟩),[]⟩

def p6Resources : List Resource := [
  ownResource Role.vocal [0,1,2,3,5,6,7], ownResource Role.drone [0],
  ownResource Role.reference [0,1,2,3,4], ownResource Role.interlock0 [0,1,2,3],
  ownResource Role.interlock1 [0,1,2,3], ownResource Role.internal [2], ownResource Role.closing [4],
  ⟨7,List.replicate 17 2, (List.range 4).map (fun i => ⟨key Role.interlock0 i,1⟩) ++
    (List.range 4).map (fun i => ⟨key Role.interlock1 i,1⟩),[]⟩]

def p6Profile : Profile := {
  grid := 4
  horizon := 17
  context := 0
  evidence := Evidence.supported
  roles := [Role.vocal,Role.drone,Role.reference,Role.interlock0,Role.interlock1,Role.internal,Role.closing]
  domains := [vocalPlan,dronePlan,referencePlan,interlock0 0,interlock0 1,
    interlock1 0,interlock1 1,internalPlan,closingPlan]
  cycleStart := 0
  period := 16
  slots0 := [0,4,8,12]
  slots1 := [2,6,10,14]
  slots := [0,4,8,12,2,6,10,14]
  pulses := [(0,4),(4,8),(8,12),(12,16)]
  resources := p6Resources
  allowedPairs := [(0,0),(1,1)]
  markers := p6Markers
  clock := ensembleClock
  vocal := inheritedProjection
  closeMs := 2300
  arrivalPitch := 690
  lagLow := -250
  lagHigh := 100
}

def p6 (i j : Nat) : Arrangement :=
  ⟨4,17,0,[vocalPlan,dronePlan,referencePlan,interlock0 i,interlock1 j,
    internalPlan,closingPlan],p6Markers,ensembleClock,inheritedVocal⟩

def p6Candidates : List Arrangement :=
  [p6 0 0,p6 0 1,p6 1 0,p6 1 1]

-- Kernel reduction, not native_decide. The concrete fixtures use finite lists.
set_option maxHeartbeats 4000000 in
theorem p6_valid00 : Spec.Valid p6Profile (p6 0 0) :=
  (kar23 _ _).1 (by decide)

set_option maxHeartbeats 4000000 in
theorem p6_valid11 : Spec.Valid p6Profile (p6 1 1) :=
  (kar23 _ _).1 (by decide)

set_option maxHeartbeats 4000000 in
theorem p6_reject01 : ¬ Spec.Valid p6Profile (p6 0 1) := by
  intro h
  exact (by decide : check p6Profile (p6 0 1) ≠ true) ((kar23 _ _).2 h)

set_option maxHeartbeats 4000000 in
theorem p6_reject10 : ¬ Spec.Valid p6Profile (p6 1 0) := by
  intro h
  exact (by decide : check p6Profile (p6 1 0) ≠ true) ((kar23 _ _).2 h)

/-- KAR14: same fixed context and reference, two distinct valid realizations. -/
theorem kar14 :
    ∃ a b : Arrangement, a ≠ b ∧ Spec.Valid p6Profile a ∧ Spec.Valid p6Profile b ∧
    a.context = b.context ∧
    a.events.filter (fun e => decide (e.key.role = Role.reference)) =
      b.events.filter (fun e => decide (e.key.role = Role.reference)) := by
  exact ⟨p6 0 0,p6 1 1,by decide,p6_valid00,p6_valid11,by decide,by decide⟩

set_option maxHeartbeats 4000000 in
/-- KAR24: exact four-variant finite universe; both witnesses and both countermodels. -/
theorem kar24 :
    feasible p6Profile p6Candidates = [p6 0 0,p6 1 1] ∧
    (p6 0 0).plans.length = 7 ∧ (p6 0 0).events.length = 24 ∧
    ((p6 0 0).events.filter (fun e => e.pitch.isSome)).length = 23 ∧
    (attackProjection (p6 0 0).events).length = 22 ∧
    projection (p6 0 0) = inheritedProjection ∧
    projection (p6 1 1) = inheritedProjection := by decide

def p6Profile1 : Profile := {p6Profile with context := 1, allowedPairs := [(1,1)]}

def p6Context1 : List Arrangement := p6Candidates.map (fun a => {a with context := 1})

set_option maxHeartbeats 4000000 in
theorem p6_context1_only :
    feasible p6Profile1 p6Context1 = [{p6 1 1 with context := 1}] := by decide

-- Split the continuation e1b, retaining original attack and carrier provenance.
-- This changes raw segment inventory; the original P4 projection must not silently pass.
def splitContinuationPlan : Plan := ⟨Role.vocal,0,[
  note Role.vocal 0 0 2 Pitch.a (some 0),
  note Role.vocal 1 2 4 Pitch.b (some 1),
  continuation Role.vocal 2 1 4 5 Pitch.b 1,
  continuation Role.vocal 8 1 5 6 Pitch.b 1,
  note Role.vocal 3 6 8 Pitch.c (some 2),
  rest Role.vocal 4 8 10,
  note Role.vocal 5 10 12 Pitch.b (some 3),
  note Role.vocal 6 12 14 Pitch.c (some 4),
  note Role.vocal 7 14 16 Pitch.d (some 5)]⟩

def replaceVocal (a : Arrangement) (v : Plan) : Arrangement :=
  {a with plans := a.plans.map (fun pl => if pl.role = Role.vocal then v else pl)}

def allowVocal (p : Profile) (v : Plan) : Profile :=
  {p with domains := v :: p.domains}

set_option maxHeartbeats 4000000 in
theorem split_control :
    checkReference (allowVocal p6Profile splitContinuationPlan)
      (replaceVocal (p6 0 0) splitContinuationPlan) = true ∧
    attackProjection (replaceVocal (p6 0 0) splitContinuationPlan).events =
      attackProjection (p6 0 0).events ∧
    projection (replaceVocal (p6 0 0) splitContinuationPlan) ≠ inheritedProjection := by decide

end FTSJM.SJ7
