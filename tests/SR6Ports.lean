import FRT

open FRT.Continuation FRT.Continuation.SR6

namespace SR6PortsFixture

def bit (mask i : Nat) : Bool := mask / 2^i % 2 == 1
def yn (b : Bool) : Nat := if b then 1 else 0

def oldConfig : Lifecycle.Material.Config where
  catalog := ⟨fun _ => ⟨0,1⟩,[0],fun _ => false⟩
  resources := ⟨fun _ => 2,fun k => k+3⟩
  demand := fun a => match a with
    | .project _ => [1]
    | _ => [0,0]
  institutions := fun _ => [5]
  willing := fun _ _ => true
  controllerPermit := fun _ _ => true
  institutionPermit := fun _ _ => true
  keyPermit := fun _ _ => true
  offered := fun _ => true
  access := fun _ => true
  outside := fun _ => true
  effort := fun _ => true

def config (flags : Nat) : Material.Config :=
  {Material.pairConfig oldConfig 0 with
    knownResource := fun k => k < 2
    knownAgent := fun i => i < 6
    flowPermit := fun _ _ _ incoming n =>
      bit flags (if incoming then 0 else 1) && decide (n ≤ 2)}

def initial (stock active : Nat) : Material.State :=
  let old : Lifecycle.Material.State :=
    ⟨⟨⟨fun slot => if slot == 0 then ⟨0,some true,false,false⟩ else RelationshipEpisodes.initial,
       ⟨fun _ _ _ => false,fun _ => []⟩,fun _ => true,
       ResourceAllocation.initial (fun k => if k == 0 then stock else if k == 1 then 1 else 0),
       fun _ => 0⟩,
     ⟨bit active,fun _ _ => false⟩⟩,
     fun _ _ => true,fun _ => false,[⟨.duty 0,[2]⟩]⟩
  Material.liftPair old 0

def actor (a : Nat) : Option Nat := if a == 0 then none else some (a-1)

def projection (s : Material.State) : String :=
  let b := s.old.life.core.book
  let keys := (List.range 3).map fun k =>
    s!"{b.remaining k},{b.used k},{b.inflow k},{b.outflow k}"
  String.intercalate "," keys ++ s!",{yn (s.old.delivered 1)},{s.receipts.length},{yn (s.grants 1 (0,1))},{s.old.life.core.projects 1},{s.old.receipts.length}"

def flows : IO Unit := do
  for k in List.range 3 do
    for a in List.range 7 do
      for active in [3,31] do
        for flags in List.range 4 do
          for stock in List.range 4 do
            for n in List.range 4 do
              for incoming in [false,true] do
                let c := config flags
                let s := initial stock active
                let t := Material.resourceFlow c s (actor a) k incoming n
                IO.println s!"flow,{k},{a},{active},{flags},{stock},{n},{yn incoming},{yn (Material.flowReady c s (actor a) k incoming n)},{projection t}"

def bundle : Material.Request := Material.pairRequest 0 (some 0) [0,1]

def event : Nat → Material.Event
  | 0 => .flow (some 3) 0 true 2
  | 1 => .flow (some 3) 0 false 1
  | 2 => .bundle bundle
  | 3 => .revoke (some 1) (0,1)
  | 4 => .flow (some 2) 0 true 2
  | 5 => .flow (some 4) 1 true 2
  | _ => .flow (some 4) 1 false 2

def batches : IO Unit := do
  for stock in List.range 4 do
    for flags in List.range 4 do
      for a in List.range 7 do
        for b in List.range 7 do
          let s := Material.batch (config flags) (fun _ _ => true)
            (initial stock 31) [event a,event b]
          IO.println s!"batch,{stock},{flags},{a},{b},{projection s}"

def lookup (mode a : Nat) : Option Deliberation.Choice :=
  if a == 0 then some (.inr bundle)
  else if a == 1 then
    match mode with
    | 0 => some (.inl ⟨some 0,.duty 0,.inr (0,0),[0,1]⟩)
    | 1 => some (.inr bundle)
    | 2 => none
    | _ => some (.inr (Material.pairRequest 0 (some 0) [1,0]))
  else none

def aliases : IO Unit := do
  for mode in List.range 4 do
    for selected in List.range 4 do
      let pick := match selected with
        | 0 => none
        | 1 => some 0
        | 2 => some 1
        | _ => some 2
      let o := Deliberation.binaryObservation (config 3) (initial 2 31) 0
        [0,1] (lookup mode) 0 1 pick true true [1] 1
      let label := match o.validated with
        | none => 0
        | some r => if r.helped then 1 else 2
      IO.println s!"alias,{mode},{selected},{label}"

def main : IO Unit := do
  IO.println "sr6-ports-v1"
  flows
  batches
  aliases

end SR6PortsFixture

def main := SR6PortsFixture.main
