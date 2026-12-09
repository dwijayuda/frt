import FRT

open FRT.Continuation FRT.Continuation.RelationshipEpisodes
open FRT.Continuation.Lifecycle

def bits := [false,true]
def ledgers (n : Nat) : List Ledger :=
  [⟨n,none,false,false⟩] ++
  bits.flatMap (fun l => bits.map (fun r => ⟨n,some false,l,r⟩)) ++
  [⟨n,some true,false,false⟩]

def events (id : Nat) : List Event :=
  [.propose id,.approve id true,.approve id false,.form id,.close id]

def actors : List (Option Nat) := [none,some 0,some 1,some 2]

def claims : List (List Nat) := [[],[0],[1],[0,1],[0,1,2],[1,0,1]]

def line (s : Ledger) : String :=
  let phase : Nat := match s.phase with
    | none => 0
    | some false => 1
    | some true => 2
  s!"{s.closedThrough},{phase},{s.leftGrant.toNat},{s.rightGrant.toNat}"

def main : IO Unit := do
  for closed in List.range 2 do
    for state in ledgers closed do
      for left in bits do
        for right in bits do
          let auth : Authorization Bool Unit := ⟨fun _ => true, fun side _ => if side then left else right⟩
          for policy in bits do
            for actor in actors do
              for claimed in claims do
                for id in List.range 4 do
                  for e in events id do
                    IO.println (line (localStep ⟨0,1⟩ auth policy state ⟨actor,claimed,e⟩))
