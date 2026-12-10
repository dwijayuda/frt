import FRT
open FRT FRT.Continuation FRT.Continuation.SR6 FRT.Continuation.SR7
open FRT.Continuation.SR7.Integrated

namespace SR7IntegratedFixture

def bit (n i : Nat) : Bool := n / 2^i % 2 == 1
def yn (b : Bool) : Nat := if b then 1 else 0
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
     ⟨fun i => i < 5,fun _ k => k.2 == 1⟩⟩,
     fun _ _ => true,fun _ => false,[]⟩
  Integrated.start ⟨old,fun i _ => bit grants i,[],[]⟩

def request (n : Nat) : Material.Request := ⟨some 0,(n,1),(n,1),[0,n+1]⟩
def delivery (origin : Option Nat) (audience : List Nat) : SocialNorms.Delivery :=
  ⟨⟨(0,0,0,⟨0,by decide⟩),origin,1,true⟩,2,audience⟩


def cfg (flags : Nat) : Integrated.Config :=
  {config 7 flags with reportPermit := fun _ d => d.payload.revision ≤ 3}

def payload (revision : Nat) (value : Bool) : SocialNorms.Payload :=
  ⟨(0,0,0,⟨0,by decide⟩),some 7,revision,value⟩

def initFull (stock grants : Nat) (seed : Bool × Bool) : Run State Bool :=
  let s := initial stock grants
  let s := Integrated.deliver (cfg 3) s (some 2) ⟨payload 1 seed.1,2,[0]⟩
  let s := Integrated.deliver (cfg 3) s (some 2) ⟨payload 1 false,2,[2]⟩
  let s := Integrated.endorse (cfg 3) s (some 1) 1 (0,0,0,⟨0,by decide⟩) (some seed.2)
  Run.start s seed.1

def initReduced (stock grants : Nat) (seed : Bool × Bool) : Run Reduced Bool :=
  Run.start ⟨(initial stock grants).material,fun i =>
    if i == 0 then [payload 1 seed.1] else if i == 2 then [payload 1 false] else []⟩ seed.1

theorem initial_exact (stock grants : Nat) (seed : Bool × Bool) :
    projectRun (initFull stock grants seed) = initReduced stock grants seed := by
  rcases seed with ⟨a,b⟩
  cases a <;> cases b <;>
    simp only [projectRun,initFull,initReduced,Run.start,projectPrefix,Prefix.map,
      Prefix.start,List.map_nil,reduce,Integrated.endorse,Integrated.deliver,cfg,config,
      reportReady,payload,initial,Integrated.start]
  all_goals congr <;> funext i <;>
    by_cases h0 : i = 0 <;> by_cases h2 : i = 2 <;>
      simp_all [SocialNorms.view,SocialNorms.visible]

def currentBit (rs : List Record) : Bool :=
  match rs.getLast? with
  | none => false
  | some r => (SocialNorms.reconciled (0,0,0,⟨0,by decide⟩) 7 r.1).getD false

def policy : DevicePolicy Bool (Bool × Bool) Bool Bool where
  actorA := 0
  actorB := 2
  distinct := by decide
  accessA := id
  accessB := id
  freshA := Prod.fst
  freshB := Prod.fst
  chooseA := fun rs _ fresh =>
    let k := if currentBit rs != fresh then 1 else 0
    .bundle (k,1) (k,1) [0,k+1]
  chooseB := fun rs ds fresh =>
    if fresh && (currentBit rs || ds.getLast?.getD false) then .revoke (1,1) else .abstain
  environment := fun t _ z =>
    [.report (some 2) ⟨payload (t+2) z.2,2,if z.1 then [0,2] else [2]⟩] ++
    (if t == 0 && z.1 && z.2 then [.material (.flow (some 3) 0 true 1)] else [])
  update := fun _ d _ => d

def weights (_ : Nat) (r : Run Reduced Bool) (z : Bool × Bool) : Nat :=
  if (z.1 == z.2) == r.device then 1 else 0

theorem normalized (t : Nat) (r : Run Reduced Bool) :
    LawWitness.four.sum (weights t r) = 2 := by
  cases h : r.device <;> simp [FiniteIndex.sum,LawWitness.four,weights,h]

def model (stock grants flags : Nat) : DrawModel (Run Reduced Bool) (Bool × Bool) (Bool × Bool) 4 2 where
  seeds := LawWitness.four
  draws := LawWitness.four
  init := initReduced stock grants
  initial := fun _ => 1
  initNorm := by decide
  initPositive := by decide
  advance := reducedAdvance (cfg flags) policy
  weights := weights
  rowNorm := normalized
  rowPositive := by decide

theorem actual_law (stock grants flags n : Nat) (g : Run Reduced Bool → Nat) :
    (integratedFullLaw (cfg flags) policy (model stock grants flags)
      (initFull stock grants)).weight (fun r => g (projectRun r)) n =
      (model stock grants flags).weight g n :=
  integrated_joint_law (cfg flags) policy (model stock grants flags) (initFull stock grants)
    (initial_exact stock grants) rfl g n

def join (xs : List String) : String := String.intercalate "." xs
def nums (xs : List Nat) : String := join (xs.map toString)
def recordCode (r : Record) : String :=
  let reports := r.1.map fun p => nums [p.topic.1,p.topic.2.1,p.topic.2.2.1,p.topic.2.2.2.val,
    p.origin.getD 0,p.revision,yn p.bit]
  let receipts := r.2.1.map fun k => nums [k.1,k.2]
  let old := r.2.2.map fun a => match a with
    | .contact k id => nums [0,k,id]
    | .duty k => nums [1,k]
    | .support k => nums [2,k]
    | .project i => nums [3,i]
  String.intercalate ":" [String.intercalate "~" reports,String.intercalate "~" receipts,
    String.intercalate "~" old]

def materialCode (s : Material.State) : String :=
  let b := s.old.life.core.book
  nums [b.remaining 0,b.used 0,b.inflow 0,b.outflow 0,
    yn (s.grants 1 (0,1)),yn (s.grants 2 (1,1)),yn (s.old.delivered 1),
    yn (s.old.delivered 2),s.receipts.length,s.old.life.core.projects 2]

def stateCode (s : Reduced) : String :=
  String.intercalate "/" (materialCode s.material ::
    ([0,1,2,3,4].map fun i => recordCode (s.observe i)))

def eventCode : Integrated.Event → String
  | .material (.bundle q) => "B" ++ toString q.action.1
  | .material (.revoke _ k) => "R" ++ toString k.1
  | .material .abstain => "A"
  | .report _ d => "P" ++ nums [d.payload.revision,yn d.payload.bit,yn (d.audience.contains 0)]
  | .material (.flow _ _ _ _) => "F"
  | _ => "X"

def roundCode (r : Round Reduced) : String :=
  String.intercalate "|" [join (r.submitted.map eventCode),
    String.intercalate ";" (r.executed.map fun e =>
      eventCode e.request ++ ":" ++ toString (match e.admission with
        | none => 0 | some false => 1 | some true => 2) ++ ":" ++ stateCode e.after),
    stateCode r.after]

def runCode (r : Run Reduced Bool) : String :=
  String.intercalate "#" [nums (r.deviceHistory.map yn),stateCode r.history.initial,
    String.intercalate "!" (r.history.rounds.map roundCode),stateCode r.history.current]

def paths {X : Type} (M : DrawModel X (Bool × Bool) (Bool × Bool) 4 2)
    (n t : Nat) (x : X) : List X :=
  match n with
  | 0 => [x]
  | n+1 => M.draws.entries.flatMap fun z =>
    if M.weights t x z == 0 then [] else paths M n (t+1) (M.advance t x z)

def lawRows : IO Unit := do
  for stock in List.range 3 do
    for grants in [1,7] do
      for flags in [0,3] do
        let K := model stock grants flags
        let H := integratedFullLaw (cfg flags) policy K (initFull stock grants)
        for n in List.range 3 do
          let fs := H.seeds.entries.flatMap (fun a => paths H n 0 (H.init a))
          let ks := K.seeds.entries.flatMap (fun a => paths K n 0 (K.init a))
          let keys := ((fs.map (runCode ∘ projectRun)) ++ ks.map runCode).eraseDups
          for key in keys do
            let f := H.weight (fun x => yn (runCode (projectRun x) == key)) n
            let r := K.weight (fun x => yn (runCode x == key)) n
            IO.println s!"joint,{stock},{grants},{flags},{n},{key},{f},{r},{4*2^n}"

-- Evaluate actual multi-time actor records for every seed and draw,
-- including zero-weight rows. A hidden private seed must not split cells.
def cellRows : IO Unit := do
  let c := cfg 3
  for z in LawWitness.four.entries do
    let full := fun a => fullAdvance c policy 0 (initFull 1 7 a) z
    let red := fun a => reducedAdvance c policy 0 (initReduced 1 7 a) z
    for i in [0,1,2,3,4] do
      for t in [0,1] do
        for a in LawWitness.four.entries do
          let recF := fun b => String.intercalate "|" ((full b).history.record observe i t |>.map recordCode)
          let recK := fun b => String.intercalate "|" ((red b).history.record Reduced.observe i t |>.map recordCode)
          let f := LawWitness.four.entries.filter (fun b => recF a == recF b)
          let k := LawWitness.four.entries.filter (fun b => recK a == recK b)
          let mask := fun xs : List (Bool × Bool) => (xs.map fun b => 2^(2*yn b.1+yn b.2)).sum
          IO.println s!"cell,{yn z.1},{yn z.2},{i},{t},{2*yn a.1+yn a.2},{mask f},{mask k},{recF a},{recK a}"

end SR7IntegratedFixture

def main : IO Unit := do
  SR7IntegratedFixture.lawRows
  SR7IntegratedFixture.cellRows
