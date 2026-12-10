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
def vocalPlan : Plan := ⟨.vocal,0,[
  note .vocal 0 0 2 .a (some 0),
  note .vocal 1 2 4 .b (some 1),
  continuation .vocal 2 1 4 6 .b 1,
  note .vocal 3 6 8 .c (some 2),
  rest .vocal 4 8 10,
  note .vocal 5 10 12 .b (some 3),
  note .vocal 6 12 14 .c (some 4),
  note .vocal 7 14 16 .d (some 5)]⟩

def dronePlan : Plan := ⟨.drone,0,[note .drone 0 0 16 .e]⟩
def referencePlan : Plan := ⟨.reference,0,[
  note .reference 0 0 1 .a, note .reference 1 4 5 .b,
  note .reference 2 8 9 .c, note .reference 3 12 13 .b,
  note .reference 4 16 17 .d]⟩

def interlock0 (choice : Nat) : Plan :=
  ⟨.interlock0,choice,[
    note .interlock0 0 0 3 .a,
    note .interlock0 1 4 7 (if choice = 0 then .b else .c),
    note .interlock0 2 8 11 (if choice = 0 then .c else .b),
    note .interlock0 3 12 15 .c]⟩

def interlock1 (choice : Nat) : Plan :=
  ⟨.interlock1,choice,[
    note .interlock1 0 2 5 (if choice = 0 then .b else .c),
    note .interlock1 1 6 9 (if choice = 0 then .c else .b),
    note .interlock1 2 10 13 (if choice = 0 then .b else .c),
    note .interlock1 3 14 17 .d]⟩

def internalPlan : Plan := ⟨.internal,0,[note .internal 2 8 9 .c]⟩
def closingPlan : Plan := ⟨.closing,0,[note .closing 4 16 17 .d]⟩

def inheritedClock : List (Nat × Nat) :=
  [(0,0),(2,250),(4,500),(6,750),(8,1050),(10,1400),(12,1700),(14,1950),(16,2300)]

def ensembleClock : List (Nat × Nat) := inheritedClock ++ [(17,2475)]

def inheritedVocal : VocalPayload := {
  horizon := 16
  sourceVersion := "SJ4-P4:a9f294b7e0dde025eb5222db5cc2b78f626b81ab"
  evidenceVersion := "SJ5-P5:85ca65e15ef01e195e8b8c946f4b8f3390d4dec3:synthetic"
  contextVersion := "P4/P5:provisional-ratri-wening:N5"
  syllables := ["ra","tri","we","ning"]
  carriers := [[key .vocal 0],[key .vocal 1,key .vocal 2],[key .vocal 3],
    [key .vocal 5],[key .vocal 6],[key .vocal 7]]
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
  [⟨key .reference 2,8,0,false⟩,⟨key .internal 2,8,0,false⟩,
   ⟨key .reference 4,16,0,true⟩,⟨key .closing 4,16,0,true⟩]

def ownResource (r : Role) (ids : List Nat) : Resource :=
  ⟨r.code,List.replicate 17 1,ids.map (fun i => ⟨key r i,1⟩),[]⟩

def p6Resources : List Resource := [
  ownResource .vocal [0,1,2,3,5,6,7], ownResource .drone [0],
  ownResource .reference [0,1,2,3,4], ownResource .interlock0 [0,1,2,3],
  ownResource .interlock1 [0,1,2,3], ownResource .internal [2], ownResource .closing [4],
  ⟨7,List.replicate 17 2, (List.range 4).map (fun i => ⟨key .interlock0 i,1⟩) ++
    (List.range 4).map (fun i => ⟨key .interlock1 i,1⟩),[]⟩]

def p6Profile : Profile := {
  grid := 4
  horizon := 17
  context := 0
  evidence := .supported
  roles := [.vocal,.drone,.reference,.interlock0,.interlock1,.internal,.closing]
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
    a.events.filter (fun e => decide (e.key.role = .reference)) =
      b.events.filter (fun e => decide (e.key.role = .reference)) := by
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
def splitContinuationPlan : Plan := ⟨.vocal,0,[
  note .vocal 0 0 2 .a (some 0),
  note .vocal 1 2 4 .b (some 1),
  continuation .vocal 2 1 4 5 .b 1,
  continuation .vocal 8 1 5 6 .b 1,
  note .vocal 3 6 8 .c (some 2),
  rest .vocal 4 8 10,
  note .vocal 5 10 12 .b (some 3),
  note .vocal 6 12 14 .c (some 4),
  note .vocal 7 14 16 .d (some 5)]⟩

def replaceVocal (a : Arrangement) (v : Plan) : Arrangement :=
  {a with plans := a.plans.map (fun pl => if pl.role = .vocal then v else pl)}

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
