import FRT
open FRT.Continuation
open FRT.Continuation.Lifecycle
open FRT.Continuation.Lifecycle.Material

namespace SR5Material

def bit (n i : Nat) : Bool := n / 2^i % 2 == 1

def catalog : Lifecycle.Catalog :=
  ⟨fun slot => if slot == 0 then ⟨0,1⟩ else ⟨1,2⟩,[0,1],fun _ => false⟩

def cfg (flags : Nat) : Material.Config where
  catalog := catalog
  resources := ⟨fun _ => 4,fun _ => 3⟩
  demand := fun _ => [0]
  institutions := fun _ => [4]
  willing := fun _ _ => bit flags 0
  controllerPermit := fun _ _ => bit flags 1
  institutionPermit := fun _ _ => bit flags 2
  keyPermit := fun _ _ => bit flags 3
  offered := fun _ => bit flags 4
  access := fun _ => true
  outside := fun _ => bit flags 5
  effort := fun _ => bit flags 6

def start (stock grants : Nat) (active : Bool) : Material.State :=
  ⟨⟨⟨fun slot => if slot == 0 then
      (if active then ⟨0,some true,false,false⟩ else ⟨1,none,false,false⟩)
      else RelationshipEpisodes.initial,
      ⟨fun _ _ _ => false,fun _ => []⟩,fun _ => true,
      ResourceAllocation.initial (fun k => if k == 0 then stock else 0),
      fun _ => 0⟩,
    ⟨fun _ => true,fun i k => k == (0,1) && bit grants i⟩⟩,
   fun i _ => bit grants i,fun _ => false,[]⟩

def act (kind : Nat) : Act :=
  match kind with
  | 0 => .contact 0 1
  | 1 => .duty 0
  | 2 => .support 0
  | _ => .project 1

def request (kind variant : Nat) : Material.Request :=
  let a := act kind
  let parties := participants catalog a
  ⟨if variant == 2 then none else some (if kind == 3 then 1 else 0),
   a,if variant == 3 then .inr (9,9) else scope a,
   if variant == 1 then [] else parties⟩

def step (c : Material.Config) (s : Material.State) (kind variant : Nat) : Material.State :=
  Material.attempt c s (request kind variant)

def prepare (c : Material.Config) (s : Material.State) (history : Nat) : Material.State :=
  match history with
  | 0 => s
  | 1 => advanceEpisode c s 0 ⟨some 0,[],.close 1⟩
  | 2 => controlEpisode c s (some 1) (0,1) false
  | 3 => controlIndependent c s (some 1) (.support 0) false
  | 4 => step c s 2 0
  | _ => step c s 1 0

def main : IO Unit := do
  IO.println "stock,grants,flags,active,history,kind,variant,allowed,remaining,used,receipts,delivered,projects,phase,closed"
  for stock in List.range 3 do
    for grants in List.range 4 do
      for flags in List.range 128 do
        for active in [false,true] do
          for history in List.range 6 do
            for kind in List.range 4 do
              for variant in List.range 4 do
                let c := cfg flags
                let s := prepare c (start stock grants active) history
                let q := request kind variant
                let t := Material.attempt c s q
                let l := t.life.core.episodes 0
                let phase : Nat := match l.phase with
                  | none => 0
                  | some false => 1
                  | some true => 2
                IO.println s!"{stock},{grants},{flags},{active},{history},{kind},{variant},{Material.allowed c s q},{t.life.core.book.remaining 0},{t.life.core.book.used 0},{t.receipts.length},{t.delivered 1},{t.life.core.projects 1},{phase},{l.closedThrough}"

end SR5Material

def main := SR5Material.main
