import FRT
open FRT.Continuation FRT.Continuation.Lifecycle FRT.Continuation.Lifecycle.Material

namespace SR5Audit

def bit (n i : Nat) : Bool := n / 2^i % 2 == 1

def catalog : Lifecycle.Catalog :=
  ⟨fun k => if k == 0 then ⟨0,1⟩ else ⟨1,2⟩,[0,1],fun _ => false⟩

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
  access := fun _ => bit flags 5
  outside := fun _ => bit flags 6
  effort := fun _ => bit flags 7

def start (stock grants : Nat) (live : Bool) : Material.State :=
  ⟨⟨⟨fun slot => if slot == 0 then
      (if live then ⟨0,some true,false,false⟩ else ⟨1,none,false,false⟩)
      else RelationshipEpisodes.initial,
      ⟨fun _ _ _ => false,fun _ => []⟩,fun _ => true,
      ResourceAllocation.initial (fun k => if k == 0 then stock else 0),fun _ => 0⟩,
    ⟨fun _ => true,fun i k => k == (0,1) && bit grants i⟩⟩,
   fun i _ => bit grants i,fun _ => false,[]⟩

def action (kind : Nat) : Act :=
  match kind with
  | 0 => .contact 0 1
  | 1 => .duty 0
  | 2 => .support 0
  | 3 => .project 1
  | 4 => .contact 2 1
  | 5 => .duty 2
  | 6 => .support 2
  | _ => .contact 0 2

def request (kind variant : Nat) : Material.Request :=
  let a := action kind
  let parties := participants catalog a
  let who := if kind == 3 || kind == 4 || kind == 5 || kind == 6 then 1 else 0
  ⟨if variant == 3 then none else if variant == 5 then some 3 else some who,
   a,if variant == 4 then .inr (9,9) else scope a,
   if variant == 1 then [] else if variant == 2 then 3 :: parties else parties⟩

def code : Option Material.AuditDenial → Nat
  | none => 0
  | some .unknownOrStale => 1
  | some (.contract .malformed) => 2
  | some (.contract .initiator) => 3
  | some (.contract .unavailable) => 4
  | some (.contract .controller) => 5
  | some (.contract .institution) => 6
  | some (.contract .personal) => 7
  | some (.contract .unwilling) => 8
  | some (.contract .inconsistent) => 9
  | some .unoffered => 10
  | some .inaccessible => 11
  | some .capacity => 12
  | some .controllerFootprint => 13
  | some .keyDenied => 14
  | some .inconsistent => 15

def main : IO Unit := do
  for stock in List.range 2 do
    for grants in List.range 4 do
      for flags in List.range 256 do
        for live in [false,true] do
          for kind in List.range 8 do
            for variant in List.range 6 do
              let c := cfg flags
              let s := start stock grants live
              let q := request kind variant
              let t := Material.attempt c s q
              let reason := code (Material.diagnostic c s q)
              IO.println s!"{stock},{grants},{flags},{live.toNat},{kind},{variant},{reason},{(Material.allowed c s q).toNat},{t.life.core.book.remaining 0},{t.receipts.length},{(t.delivered 1).toNat},{t.life.core.projects 1}"

end SR5Audit

def main := SR5Audit.main
