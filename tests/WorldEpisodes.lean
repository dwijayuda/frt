import FRT

open FRT.Continuation FRT.Continuation.RelationshipEpisodes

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
              let auth : Authorization Bool Unit :=
                ⟨fun side => if side then activeLeft else activeRight,
                 fun side _ => if side then contactLeft else contactRight⟩
              for id in List.range 5 do
                for event in events id do
                  IO.println (ledgerLine (guardedStep auth state event))
