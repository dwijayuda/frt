import FRT

open FRT FRT.Continuation FRT.Continuation.SR6 FRT.Continuation.SR7

namespace SR7Fixture

def bit (n i : Nat) : Bool := n / 2^i % 2 == 1
def yn (b : Bool) : Nat := if b then 1 else 0
def bval (a b : Bool) : Nat := 2 * yn a + yn b
def get (xs : List Nat) (i : Nat) : Nat := (xs[i]?).getD 0

-- -1/no step is encoded by zero; successor x by x+1.
def project (x : Nat) : Nat := if x == 0 then 0 else (x-1)/2+1
def fullStep (code x : Nat) : Nat := if x == 0 then 0 else code / 5^(x-1) % 5
def reducedStep (code x : Nat) : Nat := if x == 0 then 0 else code / 3^(x-1) % 3
def traceMatch (f k : Nat) (x y : Nat) : Nat → Bool
  | 0 => project x == y
  | n+1 => (project x == y) && traceMatch f k (fullStep f x) (reducedStep k y) n

def deterministic : IO Unit := do
  for f in List.range 625 do
    for k in List.range 9 do
      let ok := (List.range 4).all fun x => project (fullStep f (x+1)) == reducedStep k (x/2+1)
      let runs := (List.range 4).all fun x => traceMatch f k (x+1) (x/2+1) 4
      IO.println s!"trace,{f},{k},{yn ok},{yn runs}"

def fullWorlds : List (Bool × Bool) := LawWitness.four.entries
def reducedWorlds : List Bool := FiniteIndex.bool.entries
def fullInfo (a b : Nat) : Information Bool (Bool × Bool) Bool :=
  ⟨fun _ => True,fun i _ x => bit (if i then b else a) (bval x.1 x.2)⟩
def reducedInfo (a b : Bool) : Information Bool Bool Bool :=
  ⟨fun _ => True,fun i _ x => (if i then b else a) && x⟩
def fullMask (M : Information Bool (Bool × Bool) Bool) (i : Bool) (x : Bool × Bool) : Nat :=
  (reducedWorlds.map fun k =>
    if fullWorlds.any (fun z => z.1 == k && M.observe i 0 z == M.observe i 0 x)
    then 2^(yn k) else 0).sum
def reducedMask (M : Information Bool Bool Bool) (i x : Bool) : Nat :=
  (reducedWorlds.map fun k =>
    if M.observe i 0 k == M.observe i 0 x then 2^(yn k) else 0).sum
def fullReach (M : Information Bool (Bool × Bool) Bool) (xs : List (Bool × Bool)) :
    Nat → List (Bool × Bool)
  | 0 => xs
  | n+1 => fullReach M (fullWorlds.filter fun z => xs.any fun x =>
      reducedWorlds.any fun i => M.observe i 0 z == M.observe i 0 x) n
def reducedReach (M : Information Bool Bool Bool) (xs : List Bool) : Nat → List Bool
  | 0 => xs
  | n+1 => reducedReach M (reducedWorlds.filter fun z => xs.any fun x =>
      reducedWorlds.any fun i => M.observe i 0 z == M.observe i 0 x) n

def epistemic : IO Unit := do
  for a in List.range 16 do
    for b in List.range 16 do
      for c in [false,true] do
        for d in [false,true] do
          let M := fullInfo a b
          let N := reducedInfo c d
          letI : DecidablePred M.admissible := fun _ => isTrue trivial
          letI : DecidablePred N.admissible := fun _ => isTrue trivial
          let formula : Formula Bool Bool := .knows false (.knows true (.atom true))
          let fits := fullWorlds.all fun x => reducedWorlds.all fun i =>
            fullMask M i x == reducedMask N i x.1
          for x in fullWorlds do
            let left := Formula.evaluate M LawWitness.four.toEnumeration FiniteIndex.bool.toEnumeration
              (fun v z => v == z.1) 0 formula x
            let right := Formula.evaluate N FiniteIndex.bool.toEnumeration FiniteIndex.bool.toEnumeration
              (fun v z => v == z) 0 formula x.1
            let reachF := fullReach M [x] 4
            let reachK := reducedReach N [x.1] 4
            let maskF := (reducedWorlds.map fun k => if reachF.any (fun z => z.1 == k) then 2^(yn k) else 0).sum
            let maskK := (reducedWorlds.map fun k => if reachK.contains k then 2^(yn k) else 0).sum
            IO.println s!"knowledge,{a},{b},{yn c},{yn d},{bval x.1 x.2},{yn fits},{fullMask M false x},{fullMask M true x},{reducedMask N false x.1},{reducedMask N true x.1},{yn left},{yn right},{maskF},{maskK}"

-- Exact finite transcript rows, shared accessible device and environment
-- can be correlated. Store both initial observations and all 5-bit outcomes.
def distributions : List (List Nat) :=
  (List.range 3).flatMap fun a => (List.range (3-a)).flatMap fun b =>
    (List.range (3-a-b)).map fun c => [a,b,c,2-a-b-c]

structure DrawState where
  visible : Bool
  hidden : Bool
  reportA : Bool
  reportB : Bool

def drawPaths (r0 r1 : List Nat) (adaptive : Bool) : Nat → DrawState → Nat → List (Nat × Nat)
  | 0, _, code => [(code,1)]
  | n+1,s,code =>
    (List.range 4).flatMap fun j =>
      let w := get (if s.visible then r1 else r0) j
      let device := j / 2 == 1
      let noise := j % 2 == 1
      let a := if adaptive then device != s.reportA else device
      let b := if adaptive then device != s.reportB else device
      let v := ((s.visible != a) != b) != noise
      let e := a && b
      let rb := b != noise
      let next : DrawState := ⟨v,(s.hidden != noise) != device,v,rb⟩
      let key := code * 32 + 16*yn a + 8*yn b + 4*yn e + 2*yn v + yn rb
      if w == 0 then [] else (drawPaths r0 r1 adaptive n next key).map fun row => (row.1,w*row.2)

def laws : IO Unit := do
  for (r0,i) in distributions.zipIdx do
    for (r1,j) in distributions.zipIdx do
      for adaptive in [false,true] do
        let full := drawPaths r0 r1 adaptive 3 ⟨false,false,false,false⟩ 0 ++
          drawPaths r0 r1 adaptive 3 ⟨false,true,false,false⟩ 0 ++
          (drawPaths r0 r1 adaptive 3 ⟨true,false,true,true⟩ 3).map (fun row => (row.1,2*row.2))
        let reduced := (drawPaths r0 r1 adaptive 3 ⟨false,false,false,false⟩ 0 ++
          drawPaths r0 r1 adaptive 3 ⟨true,false,true,true⟩ 3).map (fun row => (row.1,2*row.2))
        for code in ((full ++ reduced).map Prod.fst).eraseDups do
          let mass := fun (paths : List (Nat × Nat)) =>
            ((paths.filter fun row => row.1 == code).map Prod.snd).sum
          IO.println s!"law,{i},{j},{yn adaptive},{code},{mass full},{mass reduced},32"
  for n in List.range 5 do
    for target in [false,true] do
      let f := LawWitness.full.weight (fun z => yn (z.1 == target)) n
      let r := LawWitness.reduced.weight (fun z => yn (z == target)) n
      IO.println s!"kernel,{n},{yn target},{f},{r},{4*2^n}"

def oldConfig (willing : Nat) : Lifecycle.Material.Config where
  catalog := ⟨fun _ => ⟨0,1⟩,[0],fun _ => false⟩
  resources := ⟨fun _ => 3,fun _ => 3⟩
  demand := fun _ => [0]
  institutions := fun _ => [4]
  willing := fun i _ => bit willing i
  controllerPermit := fun _ _ => true
  institutionPermit := fun _ _ => true
  keyPermit := fun _ _ => true
  offered := fun _ => true
  access := fun _ => true
  outside := fun _ => true
  effort := fun _ => true

def bundleTemplate (n : Nat) : Material.Template :=
  ⟨1,0,[n+1],[],[0,1,2],[n+1],[4],[0,n+1],[0]⟩

def config (willing flags : Nat) : Integrated.Config where
  material := {
    old := oldConfig willing
    lookup := fun n => if n < 2 then some (bundleTemplate n) else none
    knownAgent := fun i => i < 5
    knownResource := fun k => k == 0
    structural := fun _ _ => true
    willing := fun _ i _ => bit willing i
    controllerPermit := fun _ _ _ => bit flags 0
    institutionPermit := fun _ _ _ => bit flags 1
    keyPermit := fun _ _ _ => true
    offered := fun _ _ => true
    access := fun _ _ => true
    flowPermit := fun _ _ _ _ n => n ≤ 2 }
  rolePermit := fun _ _ => true
  knownOrigin := fun n => n == 7
  reportPermit := fun _ d => d.payload.revision == 1

def initial (stock grants : Nat) : Integrated.State :=
  let old : Lifecycle.Material.State :=
    ⟨⟨⟨fun slot => if slot == 0 then ⟨0,some true,false,false⟩ else RelationshipEpisodes.initial,
       ⟨fun _ _ _ => false,fun _ => []⟩,fun _ => true,
       ResourceAllocation.initial (fun k => if k == 0 then stock else 0),fun _ => 0⟩,
     ⟨fun i => i < 5,fun _ _ => true⟩⟩,
     fun _ _ => true,fun _ => false,[]⟩
  Integrated.start ⟨old,fun i _ => bit grants i,[],[]⟩

def request (n : Nat) : Material.Request := ⟨some 0,(n,1),(n,1),[0,n+1]⟩
def delivery (origin : Option Nat) (audience : List Nat) : SocialNorms.Delivery :=
  ⟨⟨(0,0,0,⟨0,by decide⟩),origin,1,true⟩,2,audience⟩

def stateFields (s : Integrated.State) : String :=
  let book := s.material.old.life.core.book
  let report := fun i => (Integrated.observe s i).1.length
  let receipts := fun i => (Integrated.observe s i).2.1.length
  s!"{book.remaining 0},{book.used 0},{book.inflow 0},{book.outflow 0},{yn (s.material.grants 1 (0,1))},{yn (s.material.grants 2 (1,1))},{yn (s.material.old.delivered 1)},{yn (s.material.old.delivered 2)},{s.material.receipts.length},{report 0},{report 1},{report 2},{receipts 0},{receipts 1},{receipts 2},{s.material.old.life.core.projects 2},{s.material.old.receipts.length}"

def integrated : IO Unit := do
  for stock in List.range 3 do
    for grants in List.range 8 do
      for willing in List.range 8 do
        for revoke in [false,true] do
          for report in [false,true] do
            for reverse in [false,true] do
              let c := config willing 3
              let requests : List Integrated.Event :=
                if reverse then [.material (.bundle (request 1)),.material (.bundle (request 0))]
                else [.material (.bundle (request 0)),.material (.bundle (request 1))]
              let es := requests ++ [.report (if report then some 2 else none) (delivery (some 7) [0])] ++
                (if revoke then [.material (.revoke (some 1) (0,1))] else [])
              let s := Integrated.batch c (initial stock grants) es
              IO.println s!"mixed,{stock},{grants},{willing},{yn revoke},{yn report},{yn reverse},{stateFields s}"
  for stock in List.range 3 do
    for flags in List.range 4 do
      for variant in List.range 8 do
        let c := config 7 flags
        let q := request 0
        let bundle := Integrated.Event.material (.bundle q)
        let project : Integrated.Event := .material (.old (.material ⟨some 2,.project 2,.inr (2,2),[2]⟩))
        let flow := Integrated.Event.material (.flow (some 3) 0 true 1)
        let report := Integrated.Event.report (some 2) (delivery (if variant == 5 then none else some 7) [0])
        let es := match variant with
          | 0 => [bundle,project,report]
          | 1 => [project,bundle,report]
          | 2 => [flow,bundle,project,report]
          | 3 => [bundle,.material (.flow (some 3) 0 false 1),project,report]
          | 4 => [bundle,.material (.revoke (some 4) (0,1)),report]
          | 5 => [bundle,report]
          | 6 => [.material (.bundle {q with claimed := [0,1,2]}),report]
          | _ => [.material (.bundle {q with scope := (0,0)}),report]
        let s := Integrated.batch c (initial stock 7) es
        IO.println s!"ports,{stock},{flags},{variant},{stateFields s}"


def policyChecks : IO Unit := do
  for a in [1,2,3] do
    for b in [1,2,3] do
      let worldwise := reducedWorlds.any (fun k => bit a (yn k)) &&
        reducedWorlds.any (fun k => bit b (yn k))
      let uniform := reducedWorlds.any fun k => bit a (yn k) && bit b (yn k)
      IO.println s!"policy,{a},{b},{yn worldwise},{yn uniform}"

def bridgeLaws : IO Unit := do
  for n in List.range 4 do
    for target in fullWorlds do
      let f := CorrelatedWitness.H.weight (fun x => yn (x.1 == target)) n
      let r := CorrelatedWitness.K.weight (fun x => yn (x == target)) n
      let scaled := CorrelatedWitness.Kscaled.weight (fun x => yn (x == target)) n
      IO.println s!"scaled,{n},{bval target.1 target.2},{f},{r},{scaled},{4*2^n},{8*4^n}"
  for n in List.range 3 do
    for target in CorrelatedWitness.eight.entries do
      let f := PersistentWitness.H.weight (fun x => yn (x.1 == target)) n
      let r := PersistentWitness.K.weight (fun x => yn (x == target)) n
      IO.println s!"persistent,{n},{4*yn target.1.1+2*yn target.1.2+yn target.2},{f},{r},{4*2^n}"

def auditCode (xs : List (Option Bool)) : Nat :=
  xs.foldl (fun n s => n*3 + match s with | none => 0 | some false => 1 | some true => 2) 0

def lifecycle : IO Unit := do
  for stock in List.range 4 do
    for variant in List.range 4 do
      for roleOK in [false,true] do
        let c : Integrated.Config := {config 7 3 with rolePermit := fun i _ => i == 0}
        let s0 := initial stock 7
        let contact : Integrated.Event := .material (.old (.material ⟨some 0,.contact 0 1,.inl (0,1),[0,1]⟩))
        let closeActor : Option Nat := if variant == 0 || variant == 2 then some 1
          else if variant == 1 then some 4 else none
        let close : Integrated.Event := .material (.old (.episode 0
          ⟨closeActor,[],.close (if variant == 2 then 0 else 1)⟩))
        let duty : Integrated.Event := .material (.old (.material ⟨some 0,.duty 0,.inr (0,0),[0,1]⟩))
        let project : Integrated.Event := .material (.old (.material ⟨some 2,.project 2,.inr (2,2),[2]⟩))
        let role : Integrated.Event := .material (.old (.role (some (if roleOK then 0 else 4)) (.tie 1 0 2 true)))
        let es : List Integrated.Event := [contact,.material (.bundle (request 0)),
          .report (some 2) (delivery (some 7) [0]),close,project,role,duty,
          .endorse (some (if roleOK then 2 else 4)) 2 (0,0,0,⟨0,by decide⟩) (some true)]
        let s := Integrated.batch c s0 es
        let ep := s.material.old.life.core.episodes 0
        IO.println s!"lifecycle,{stock},{variant},{yn roleOK},{stateFields s},{ep.closedThrough},{yn (ep.phase == some true)},{yn (s.material.old.life.core.duties 0)},{yn (s.material.old.life.core.network.ties 1 0 2)},{yn (s.material.old.independent 0 (0,0))},{yn (s.endorsement 2 (0,0,0,⟨0,by decide⟩) == some true)},{auditCode (Integrated.batchAudit c s0.material es)}"
  for stock in List.range 3 do
    for variant in List.range 4 do
      let c := config 7 3
      let s0 := initial stock 1
      let es : List Integrated.Event := [.report (some 2) (delivery (some 7) [0])] ++
        (match variant with
          | 1 => [.grant (some 1) (0,1)]
          | 2 => [.grant (some 4) (0,1)]
          | 3 => [.grant (some 1) (0,0)]
          | _ => []) ++ [.material (.bundle (request 0))]
      let s := Integrated.batch c s0 es
      IO.println s!"grant,{stock},{variant},{stateFields s},{auditCode (Integrated.batchAudit c s0.material es)}"

-- A concrete initialized material projection is nonvacuous; initial ledger
-- is balanced and the single slot makes exclusivity nonconflicting.
theorem witness_initial (stock : Nat) :
    Integrated.Invariant (config 7 3) (initial stock 7)
      (fun k => if k == 0 then stock else 0) := by
  constructor
  · exact ResourceAllocation.initial_balanced _
  · intro i j hi hj diff _ _
    have hi0 : i = 0 := by simpa [config,oldConfig] using hi
    have hj0 : j = 0 := by simpa [config,oldConfig] using hj
    exact False.elim (diff (hi0.trans hj0.symm))

theorem actual_mixed_trace (stock : Nat) :
    SR7.Trace (Integrated.fullSystem (config 7 3) (initial stock 7)
      (fun k => if k == 0 then stock else 0) 0 (witness_initial stock))
      [Integrated.materialLabel (config 7 3) (initial stock 7).material 0
        [.material (.bundle (request 0)),.report (some 2) (delivery (some 7) [0]),
         .material (.revoke (some 1) (0,1))]] :=
  Integrated.concrete_batch_trace_exists (config 7 3) (initial stock 7) _ 0 (witness_initial stock) _

end SR7Fixture

def main : IO Unit := do
  SR7Fixture.deterministic
  SR7Fixture.epistemic
  SR7Fixture.laws
  SR7Fixture.integrated
  SR7Fixture.policyChecks
  SR7Fixture.bridgeLaws
  SR7Fixture.lifecycle
