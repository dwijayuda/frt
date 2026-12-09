import FRT

open FRT.Continuation FRT.Continuation.RelationshipEpisodes
open FRT.Continuation.Lifecycle

def bits := [false, true]

def ledgers (closed : Nat) : List Ledger :=
  [⟨closed, none, false, false⟩] ++
    bits.flatMap (fun l => bits.map (fun r => ⟨closed, some false, l, r⟩)) ++
    [⟨closed, some true, false, false⟩]

def events (id : Nat) : List Event :=
  [.propose id, .approve id true, .approve id false, .form id, .close id]

def boolCode (b : Bool) : Nat := b.toNat

def ledgerLine (s : Ledger) : String :=
  let phase : Nat := match s.phase with
    | none => 0
    | some false => 1
    | some true => 2
  s!"{s.closedThrough},{phase},{boolCode s.leftGrant},{boolCode s.rightGrant}"

def main : IO Unit := do
  for closed in List.range 3 do
    for state in ledgers closed do
      for activeLeft in bits do
        for activeRight in bits do
          for contactLeft in bits do
            for contactRight in bits do
              let catalog : Catalog := ⟨fun _ => ⟨0,1⟩,[0],fun _ => false⟩
              let core : Lifecycle.State :=
                ⟨fun slot => if slot == 0 then state else RelationshipEpisodes.initial,
                 ⟨fun _ _ _ => false,fun _ => []⟩,fun _ => false,
                 ResourceAllocation.initial (fun _ => 0),fun _ => 0⟩
              let auth : Authorization Nat EpisodeKey :=
                ⟨fun i => if i == 0 then activeLeft else activeRight,
                 fun i _ => if i == 0 then contactLeft else contactRight⟩
              let scopedState : ScopedState := ⟨core,auth⟩
              for id in List.range 5 do
                for event in events id do
                  let actor := match event with
                    | .approve _ false => 1
                    | _ => 0
                  IO.println (ledgerLine ((scopedStep catalog scopedState 0
                    ⟨some actor,[0,1],event⟩).core.episodes 0))
