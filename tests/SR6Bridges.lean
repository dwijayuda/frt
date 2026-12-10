import FRT
open FRT.Continuation FRT.Continuation.SR6

namespace SR6BridgeFixture

def bit (n i : Nat) : Bool := n / 2^i % 2 == 1
def yn (b : Bool) : Nat := if b then 1 else 0
def mask (xs : List Nat) : Nat := (List.range 4).foldl
  (fun a i => a + if i ∈ xs then 2^i else 0) 0

def intervals : List (Int × Int) := [(-1,1),(0,0),(1,-1),(1,2),(-2,-1)]
def windows : List Motive.Window :=
  [-1,0,1].flatMap fun cost => [false,true].flatMap fun label =>
    intervals.map fun w => ⟨⟨[1],cost,label⟩,w.1,w.2⟩

def weights : List (List Int) := [[-2],[-1],[0],[1],[2]]
def weightMask (xs : List (List Int)) : Nat :=
  weights.zipIdx.foldl (fun a p => a + if p.1 ∈ xs then 2^p.2 else 0) 0

def rectangles : IO Unit := do
  for (w,i) in windows.zipIdx do
    for (v,j) in windows.zipIdx do
      for k in List.range 3 do
        let ws := [w,v]
        let exactSet := Motive.identified weights (ws.map Motive.Window.row)
          (Motive.rectangularDomain ws) k
        let shortcut := weights.filter fun theta =>
          ws.all (fun z => decide (z.lo ≤ z.hi)) &&
          decide (Motive.rectangularLoss theta ws ≤ k)
        IO.println s!"rect,{i},{j},{k},{weightMask exactSet},{weightMask shortcut}"

def blocks : List (List Concern.Response) :=
  [[]] ++ ([-1,0,1].flatMap fun cost => [false,true].map fun b => [⟨cost,b⟩]) ++
    [[⟨1,true⟩,⟨-1,false⟩],[⟨0,true⟩,⟨0,false⟩]]

def scalars : IO Unit := do
  for (before,i) in blocks.zipIdx do
    for (after,j) in blocks.zipIdx do
      for drift in List.range 3 do
        let x := Concern.scoreBounds (-2,2) before
        let y := Concern.scoreBounds (-2,2) after
        let b := Concern.responseBounds x y drift
        let vals : List Int := [-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6]
        let m := vals.zipIdx.foldl (fun n (p : Int × Nat) =>
          n + if b.any (fun (z : Concern.Interval) => decide (z.1 ≤ p.1 ∧ p.1 ≤ z.2)) then 2^p.2 else 0) 0
        IO.println s!"scalar,{i},{j},{drift},{m}"

def cfg (willing flags : Nat) : Lifecycle.Material.Config where
  catalog := ⟨fun _ => ⟨0,1⟩,[0],fun _ => false⟩
  resources := ⟨fun _ => 3,fun k => k+3⟩
  demand := fun a => match a with
    | .project _ => [1]
    | _ => [0,0]
  institutions := fun _ => [5]
  willing := fun i _ => bit willing i
  controllerPermit := fun _ _ => bit flags 0
  institutionPermit := fun _ _ => bit flags 1
  keyPermit := fun _ _ => bit flags 2
  offered := fun _ => bit flags 3
  access := fun _ => bit flags 4
  outside := fun _ => true
  effort := fun _ => true

def state (stock other active grants : Nat) (own delivered : Bool) : Lifecycle.Material.State :=
  ⟨⟨⟨fun slot => if slot == 0 then ⟨0,some true,false,false⟩
          else RelationshipEpisodes.initial,
      ⟨fun _ _ _ => false,fun _ => []⟩,fun _ => true,
      ResourceAllocation.initial (fun k => if k == 0 then stock else if k == 1 then other else 0),
      fun _ => 0⟩,
    ⟨bit active,fun _ _ => false⟩⟩,
   fun i k => if k.1 == 1 then bit grants i else if k.1 == 2 then own else true,
   fun i => i == 1 && delivered,
   [⟨.duty 0,[2]⟩]⟩

def actor (a : Nat) : Option Nat :=
  if a == 0 then none else some (a-1)

def claim (n : Nat) : List Nat := (List.range 3).filter (bit n)

def projection (s : Lifecycle.Material.State) : String :=
  let b := s.life.core.book
  let obs := fun i => (s.receipts.filterMap (fun r => r.visible i)).length
  s!"{b.remaining 0},{b.used 0},{b.remaining 1},{b.used 1},{yn (s.delivered 1)},{s.life.core.projects 1},{s.receipts.length},{obs 0},{obs 1},{obs 2},{yn (s.independent 1 (1,0))}"

def pairRow (slot a claimed active grants willing flags stock : Nat) : IO Unit := do
  let c := cfg willing flags
  let s := state stock 1 (active+4) grants true false
  let q := Material.oldRequest slot (actor a) (claim claimed)
  let p := Material.pairRequest slot (actor a) (claim claimed)
  let c2 := Material.pairConfig c slot
  let s2 := Material.liftPair s slot
  let t := Lifecycle.Material.attempt c s q
  let u := Material.projectPair (Material.attempt c2 s2 p) slot
  IO.println s!"pair,{slot},{a},{claimed},{active},{grants},{willing},{flags},{stock},{yn (Lifecycle.Material.allowed c s q)},{yn (Material.allowed c2 s2 p)},{projection t},{projection u}"

def pairs : IO Unit := do
  for slot in List.range 2 do
    for a in List.range 4 do
      for claimed in List.range 4 do
        for active in List.range 4 do
          for grants in List.range 4 do
            for willing in List.range 4 do
              for stock in List.range 3 do
                pairRow slot a claimed active grants willing 31 stock
  for flags in List.range 32 do
    for claimed in [3,7] do
      pairRow 0 1 claimed 3 3 3 flags 2

def menuState (n : Nat) : Material.State :=
  let s := state (if bit n 0 then 2 else 0) (if bit n 1 then 1 else 0)
    (if bit n 4 then 7 else 3) (if bit n 2 then 3 else 1) (bit n 3) (bit n 2)
  Material.liftPair s 0

def lookup : Nat → Option Deliberation.Choice
  | 0 => some (.inr (Material.pairRequest 0 (some 0) [0,1]))
  | 1 => some (.inl ⟨some 1,.project 1,.inr (2,1),[1]⟩)
  | 2 => some (.inl ⟨some 0,.duty 0,.inr (0,0),[0,1]⟩)
  | _ => none

def priority (a b : Nat) : Bool :=
  (a == 0 && b == 1) || (a == 1 && b == 2) || (a == 2 && b == 0)

def menus : IO Unit := do
  let c := Material.pairConfig (cfg 3 31) 0
  let offered := [0,1,2,3]
  for n in List.range 32 do
    for m in List.range 32 do
      for mode in List.range 2 do
        for o in List.range 2 do
          let s := menuState n
          let t := menuState m
          let record := fun s : Material.State =>
            if mode == 0 then 0 else yn (s.old.delivered 1)
          let admitted := fun s : Material.State => s.old.life.auth.active 2
          let h := [s,t]
          let x := Deliberation.commonActual c h admitted record o offered lookup
          let y := Deliberation.commonReport c h admitted record o offered lookup priority
          let code := (y.map (fun r => mask r.options)).getD 0
          IO.println s!"menu,{n},{m},{mode},{o},{mask (Deliberation.actualMenu c s offered lookup)},{mask (Deliberation.actualMenu c t offered lookup)},{yn x.isSome},{mask (x.getD [])},{yn y.isSome},{code},{yn ((y.map (fun r => r.cycle)).getD false)}"

def commitments : IO Unit := do
  for time in List.range 5 do
    for cond in [false,true] do
      for status in [false,true] do
        let cs : List Material.Commitment :=
          [⟨0,[1],(0,1),1,1,3,cond,if status then .openClaim else .contested⟩]
        let r := Deliberation.contextualReasons time cs [0,1]
          (fun v _ live => v == 1 || !live.isEmpty)
          (fun v a b => if v == 0 then a == 0 && b == 1 else a == 1 && b == 0)
        let rep := (Deliberation.report [0,1] r).getD ⟨[],false⟩
        IO.println s!"commit,{time},{yn cond},{yn status},{yn (r 0 1)},{yn (r 1 0)},{mask rep.options},{yn rep.cycle}"

def auditRow (slot a claimed active grants willing flags stock variant : Nat) : IO Unit := do
  let c := Material.pairConfig (cfg willing flags) slot
  let s := Material.liftPair (state stock 1 (active+4) grants true false) slot
  let base := Material.pairRequest slot (actor a) (claim claimed)
  let q := if variant == 1 then {base with scope := (slot,0)}
    else if variant == 2 then {base with action := (slot,0), scope := (slot,0)}
    else base
  let fs := Material.failures c s q
  let bad := (Material.guardChecks c s q).zipIdx.foldl (fun a p =>
    a + if p.1.1 ∈ fs then 2^p.2 else 0) 0
  IO.println s!"audit,{slot},{a},{claimed},{active},{grants},{willing},{flags},{stock},{variant},{yn (Material.allowed c s q)},{bad},{yn fs.isEmpty}"

def audits : IO Unit := do
  for flags in List.range 32 do
    for variant in List.range 3 do
      for slot in List.range 2 do
        auditRow slot 1 3 3 3 3 flags 2 variant
  for a in List.range 4 do
    for claimed in [0,1,2,3,7] do
      for active in [0,3] do
        for grants in [0,3] do
          for willing in [0,3] do
            for stock in [0,2] do
              auditRow 0 a claimed active grants willing 31 stock 0

def binaries : IO Unit := do
  let c := Material.pairConfig (cfg 3 31) 0
  for n in List.range 16 do
    for offer in List.range 4 do
      for selection in List.range 4 do
        for i in List.range 2 do
          for complete in [false,true] do
            for voluntary in [false,true] do
              let offered := match offer with
                | 0 => [0,2]
                | 1 => [0]
                | 2 => [0,1,2]
                | _ => [2,0,2]
              let selected := match selection with
                | 0 => none
                | 1 => some 0
                | 2 => some 2
                | _ => some 3
              let obs := Deliberation.binaryObservation c (menuState n) i offered lookup 0 2
                selected complete voluntary [1] 1
              let label := match obs.validated with
                | none => 0
                | some r => if r.helped then 1 else 2
              let tags := ["unexposed","incomplete","ineligible","involuntary","missing-label"]
              let failure := tags.zipIdx.foldl (fun a p =>
                a + if p.1 ∈ obs.exclusionTags then 2^p.2 else 0) 0
              IO.println s!"binary,{n},{offer},{selection},{i},{yn complete},{yn voluntary},{label},{failure}"

def viewCases : IO Unit := do
  for hm in List.range 4 do
    for vm in List.range 4 do
      for h in List.range 2 do
        for v in List.range 2 do
          let hs := (List.range 2).filter (bit hm)
          let vs := (List.range 2).filter (bit vm)
          let yes := Deliberation.warranted (Deliberation.viewProduct hs vs) (h,v) (fun a b => a == b)
          IO.println s!"views,{hm},{vm},{h},{v},{yn yes}"

def main : IO Unit := do
  IO.println "sr6-bridges-v1"
  rectangles
  scalars
  pairs
  menus
  commitments
  audits
  binaries
  viewCases

end SR6BridgeFixture
def main := SR6BridgeFixture.main
