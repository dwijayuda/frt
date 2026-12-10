import FTSJM
open FTSJM.SJ7

def require (b : Bool) (msg : String) : IO Unit := do
  unless b do throw (IO.userError msg)

def optionNat (x : Option Nat) : String := x.map toString |>.getD "-1"
def eventRow (i j : Nat) (e : Event) : String :=
  s!"event,{i},{j},{Role.code e.key.role},{e.key.serial},{e.start},{e.stop},{optionNat (e.pitch.map Pitch.cents)},{e.attack},{optionNat (e.origin.map (·.serial))},{optionNat e.carrier}"

def mutationCases : List (String × Profile × Arrangement × String) :=
  let a := p6 0 0
  let p := p6Profile
  let badOrigin : Plan := {vocalPlan with events := vocalPlan.events.map
    (fun e => if e.key.serial = 2 then {e with origin := some (key Role.vocal 99)} else e)}
  let duplicate : Plan := {vocalPlan with events := vocalPlan.events ++ vocalPlan.events.take 1}
  let zeroSpan : Plan := {vocalPlan with events := vocalPlan.events.map
    (fun e => if e.key.serial = 0 then {e with stop := e.start} else e)}
  let gapTie : Plan := {splitContinuationPlan with events := splitContinuationPlan.events.map
    (fun e => if e.key.serial = 8 then {e with start := 6, stop := 7} else e)}
  [("bad-origin-admitted-domain",allowVocal p badOrigin,replaceVocal a badOrigin,"reference"),
   ("duplicate-id-admitted-domain",allowVocal p duplicate,replaceVocal a duplicate,"reference"),
   ("zero-span-admitted-domain",allowVocal p zeroSpan,replaceVocal a zeroSpan,"reference"),
   ("broken-tie-admitted-domain",allowVocal p gapTie,replaceVocal a gapTie,"reference"),
   ("mixed01",p,p6 0 1,"joint"),("mixed10",p,p6 1 0,"joint"),
   ("short-horizon",p,{a with horizon := 16},"reference"),
   ("capacity-one",{p with resources := p.resources.map
     (fun r => if r.id = 7 then {r with capacities := List.replicate 17 1} else r)},a,"resources"),
   ("zero-grid",{p with grid := 0},{a with grid := 0},"reference"),
   ("missing-plan",p,{a with plans := a.plans.drop 1},"reference"),
   ("duplicated-plan",p,{a with plans := vocalPlan :: a.plans},"reference"),
   ("closing-marker-lost",p,{a with markers := a.markers.take 3},"reference"),
   ("wrong-cycle-owner",p,{a with markers := a.markers.map
     (fun m => if m.closing then {m with ownerCycle := 16} else m)},"reference"),
   ("unknown",{p with evidence := Evidence.unknown},a,"evidence"),
   ("conflict",{p with evidence := Evidence.conflict},a,"evidence"),
   ("refuted",{p with evidence := Evidence.refuted},a,"evidence"),
   ("phonetic-loss",p,{a with vocal := {a.vocal with phones := []}},"vocal-projection"),
   ("alignment-loss",p,{a with vocal := {a.vocal with alignment := [0,1,2,3]}},"vocal-projection"),
   ("carrier-loss",p,{a with vocal := {a.vocal with carriers := []}},"vocal-projection"),
   ("resource-history-loss",p,{a with vocal := {a.vocal with resourceTrace := [1]}},"vocal-projection"),
   ("wrong-evidence-snapshot",p,{a with vocal := {a.vocal with evidenceVersion := "other"}},"vocal-projection"),
   ("clock-change",p,{a with clock := a.clock.take 9},"clock"),
   ("lag-too-tight",{p with lagLow := -100},a,"arrival"),
   ("wrong-plateau",p,{a with vocal := {a.vocal with contour := a.vocal.contour.take 11}},"arrival"),
   ("missing-slot",{p with slots := p.slots.drop 1},a,"slots"),
   ("atomic-overload",{p with resources := p.resources.map
     (fun r => if r.id = 7 then {r with batches := [(2,1)]} else r)},a,"resources"),
   ("dangling-demand",{p with resources := p.resources.map
     (fun r => if r.id = 7 then {r with demands := ⟨key Role.vocal 99,1⟩ :: r.demands} else r)},a,"resources"),
   ("duplicate-demand",{p with resources := p.resources.map
     (fun r => if r.id = 7 then {r with demands := r.demands ++ r.demands} else r)},a,"resources")]

-- Logical clause-deletion mutants: deliberately omit exactly one atom.
-- These use the actual checker primitives, rather than treating a rejection
-- label alone as evidence that the mutant would accept.
def checkSkipping (skip : String) (p : Profile) (a : Arrangement) : Bool :=
  (skip == "evidence" || decide (p.evidence = Evidence.supported)) &&
  (skip == "reference" || checkReference p a) &&
  (skip == "slots" || checkSlots p a) &&
  (skip == "resources" || checkResources p a) &&
  (skip == "joint" || checkJoint p a) &&
  (skip == "vocal-projection" || decide (projection a = p.vocal)) &&
  (skip == "clock" || decide (Spec.Clock p a)) &&
  (skip == "arrival" || decide (Spec.Arrival p a))

def omissionFixtures : List (String × String) :=
  [("evidence","unknown"),("reference","closing-marker-lost"),
   ("slots","missing-slot"),("resources","capacity-one"),("joint","mixed01"),
   ("vocal-projection","phonetic-loss"),("clock","clock-change"),
   ("arrival","lag-too-tight")]

def main : IO Unit := do
  for i in [0,1] do
    for j in [0,1] do
      let a := p6 i j
      let ok := check p6Profile a
      require (ok == (i == j)) "P6 variant acceptance"
      require (decide (projection a = inheritedProjection)) "P6 inherited projection"
      IO.println s!"variant,{i},{j},{ok},{a.plans.length},{a.events.length},{(a.events.filter (·.pitch.isSome)).length},{(attackProjection a.events).length}"
      for e in a.events do IO.println (eventRow i j e)
      for r in p6Profile.resources do
        for t in List.range a.horizon do
          require (rationalLoad a r (2*t+1) 2 == load a r t) "rational midpoint equivalence"
          IO.println s!"load,{i},{j},{r.id},{t},{load a r t},{capacityAt r t}"
  let a := p6 0 0
  for i in [0,1] do
    for j in [0,1] do
      let ok := check p6Profile1 {p6 i j with context := 1}
      require (ok == (i == 1 && j == 1)) "P6 second context"
      IO.println s!"context1,{i},{j},{ok}"
  let splitA := replaceVocal a splitContinuationPlan
  require (checkReference (allowVocal p6Profile splitContinuationPlan) splitA) "split tie chain"
  require (decide (attackProjection splitA.events = attackProjection a.events)) "split attack identity"
  require (!check (allowVocal p6Profile splitContinuationPlan) splitA) "raw projection must not silently change"
  IO.println "split,reference-valid,attack-preserved,projection-rejected"
  for m in a.markers do
    IO.println s!"marker,{Role.code m.key.role},{m.key.serial},{m.atTick},{m.ownerCycle},{m.closing}"
  for k in a.clock do IO.println s!"clock,{k.1},{k.2}"
  for ph in a.vocal.phones do
    IO.println s!"phone,{ph.syllable},{ph.phase},{ph.startMs},{ph.stopMs},{ph.voiced}"
  for c in a.vocal.contour do
    IO.println s!"contour,{c.startMs},{c.stopMs},{c.fromCents},{c.toCents}"
  for (group, i) in a.vocal.carriers.zipIdx do
    for e in group do IO.println s!"carrier,{i},{Role.code e.role},{e.serial}"
  for (s, i) in a.vocal.syllables.zipIdx do IO.println s!"syllable,{i},{s}"
  for (s, i) in a.vocal.alignment.zipIdx do IO.println s!"alignment,{i},{s}"
  IO.println s!"vocal-resource,{a.vocal.resourceCapacity},{a.vocal.resourceInitial},{String.intercalate "," (a.vocal.resourceDeltas.map toString)},{String.intercalate "," (a.vocal.resourceTrace.map toString)}"
  IO.println s!"vocal-target,{a.vocal.horizon},{a.vocal.dynamics.1},{a.vocal.dynamics.2},{a.vocal.pitchAllowance.1},{a.vocal.pitchAllowance.2},{a.vocal.occupancyBand.1},{a.vocal.occupancyBand.2},{a.vocal.occupancyFraction.1},{a.vocal.occupancyFraction.2}"
  for (name,p,a,clause) in mutationCases do
    require (!check p a && (violations p a).any (fun x => decide (x = clause))) name
    IO.println s!"mutation,{name},{clause}"
  require (decide (certify {p6Profile with evidence := Evidence.unknown} a =
    Result.unresolved Evidence.unknown)) "unknown must remain unresolved"
  require (decide (certify {p6Profile with evidence := Evidence.conflict} a =
    Result.unresolved Evidence.conflict)) "conflict must remain unresolved"
  require (decide (choose (fun _ : Arrangement => 0) (feasible p6Profile p6Candidates) =
    some (p6 0 0))) "deterministic tie order"
  require (decide (choose (fun _ : Arrangement => 0) [] = none)) "empty optimum"
  IO.println "selection,earliest-tie,empty-none"
  for (skip, name) in omissionFixtures do
    let some (_,p,a,_) := mutationCases.find? (fun c => c.1 == name) |
      throw (IO.userError ("missing omission fixture: " ++ name))
    require (!check p a) ("original accepts omission fixture: " ++ name)
    require (checkSkipping skip p a) ("omission not isolated: " ++ skip)
    require (decide (violations p a = [skip])) ("extra failure in omission fixture: " ++ skip)
    IO.println s!"omission,{skip},{name},killed"
  require (decide (16 / p6Profile.period = 1 ∧ 16 % p6Profile.period = 0))
    "terminal phase differs from closing marker owner"
  IO.println "cycle,16,1,0,closing-owner-0"
