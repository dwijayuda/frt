import FRT
set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.SocialRoles
open FRT.Continuation.ResourceAllocation
open FRT.Continuation.SocialNorms

namespace SR4Guard
abbrev S := NormState Nat Nat Nat Nat Nat

def bit (n i : Nat) : Bool := n / 2^i % 2 == 1
def req (variant : Nat) : Request Nat Nat Nat :=
  ⟨if variant == 2 then none else some 0,0,if variant == 3 then 1 else 0,
    if variant == 1 then [0] else [0,1]⟩

def config (flags : Nat) : SocialNorms.Config Nat Nat Nat Nat Nat where
  rules := {
    contract := {
      derive := fun _ _ => ⟨[0,1,2,3,4],[0,1],[2],[3],[0],[0,1]⟩
      scopeFor := fun _ _ => 0
      feasible := fun _ _ => bit flags 0
      willing := fun _ i _ => i != 1 || bit flags 1
      controllerPermit := fun _ _ _ => bit flags 2
      institutionPermit := fun _ _ _ => bit flags 3 }
    catalog := ⟨fun _ => 4,fun _ => 2⟩
    demand := fun _ => [0]
    offered := fun _ _ => bit flags 4
    access := fun _ _ => true
    perceived := fun _ _ => true
    keyPermit := fun _ _ _ => bit flags 5 }
  adminPermit := fun _ _ _ => false
  supplyPermit := fun _ _ _ _ _ => false
  reportPermit := fun _ _ => false
  sanctionPermit := fun _ _ _ => bit flags 6

def state (stock grants : Nat) : S :=
  SocialNorms.start ⟨⟨⟨⟨fun _ _ _ => false,fun _ => []⟩,[]⟩,
    ⟨fun _ => true,fun i _ => bit grants i⟩⟩,initial (fun k => if k == 0 then stock else 0)⟩

def prepare (c : SocialNorms.Config Nat Nat Nat Nat Nat) (s : S) (withdrawal : Nat) : S :=
  if withdrawal == 0 then s
  else c.material s (.consent (if withdrawal == 1 then some 1 else some 4) (.revoke 1 0))

def submit (c : SocialNorms.Config Nat Nat Nat Nat Nat) (s : S) (q : Request Nat Nat Nat)
    (w : Bool) : S := Coevolution.Guarded.submit c s q w

example : (submit (config 127) (prepare (config 127) (state 1 3) 1) (req 0) false).core.session.world.receipts.length = 0 := by decide
example : (submit (config 127) (state 1 3) (req 0) true).core.book.remaining 0 = 1 := by decide
example : (submit (config 127) (state 1 3) (req 0) false).core.book.remaining 0 = 0 := by decide
example : (prepare (config 0) (state 0 3) 1).core.session.auth.granted 1 0 = false := by decide
example : (prepare (config 0) (state 0 3) 2).core.session.auth.granted 1 0 = true := by decide

end SR4Guard
open SR4Guard

def main : IO Unit := do
  IO.println "stock,grants,flags,variant,withdrawal,withhold,allowed,grantB,remaining,used,receipts"
  for stock in List.range 3 do
    for grants in List.range 4 do
      for flags in List.range 128 do
        for variant in List.range 4 do
          for withdrawal in List.range 3 do
            for w in [false,true] do
              let c := config flags
              let s := prepare c (state stock grants) withdrawal
              let q := req variant
              let t := submit c s q w
              IO.println s!"{stock},{grants},{flags},{variant},{withdrawal},{w},{c.allowed s q},{t.core.session.auth.granted 1 0},{t.core.book.remaining 0},{t.core.book.used 0},{t.core.session.world.receipts.length}"
