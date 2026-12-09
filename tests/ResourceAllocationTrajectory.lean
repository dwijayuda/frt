import FRT

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.SocialRoles
open FRT.Continuation.ResourceAllocation

namespace SR2Trajectory
abbrev Key := Nat × Nat
abbrev E := ResourceAllocation.Event Nat Nat Nat Nat Nat Key
def k0 : Key := (0,0)
def k1 : Key := (1,0)
def k2 : Key := (0,1)
def bit (m i : Nat) : Bool := m / 2^i % 2 == 1

def cat : Catalog Key Nat :=
  ⟨fun k => if k == k1 then 2 else 3, fun k => if k == k1 then 3 else 2⟩

def demand : Nat → List Key
  | 0 => [k0,k1]
  | 1 => [k0,k0]
  | 2 => [k2]
  | 3 => []
  | 4 => [k0]
  | _ => [k1]

def required : Nat → List Nat
  | 0 => [0,1]
  | 2 => [1]
  | 4 => [1]
  | _ => [0]

def net : Network Nat Nat Nat :=
  ⟨fun role a b => role == 0 && a == 0 && b == 1,
   fun g => if g == 0 then [0,1] else []⟩

def rules (flags : Nat) : Rules Nat Nat Nat Nat Nat Key where
  contract := {
    derive := fun _ a => ⟨[0,1,2,3,4], required a, (demand a).map cat.controller,
      [3], required a, required a⟩
    scopeFor := fun _ a => a
    feasible := fun _ _ => true
    willing := fun _ _ _ => true
    controllerPermit := fun _ _ _ => true
    institutionPermit := fun _ _ _ => bit flags 2 }
  catalog := cat
  demand := demand
  offered := fun n a => (required a).all (fun i => decide (i ∈ n.members 0))
  access := fun n a => a != 0 || n.ties 0 0 1
  perceived := fun _ a => a != 3
  keyPermit := fun _ _ k => if k == k1 then bit flags 1 else bit flags 0

def state (b0 b1 b2 grants : Nat) : State Nat Nat Nat Nat Nat Key :=
  ⟨⟨⟨net,[]⟩, ⟨fun _ => true, fun i _ => bit grants i⟩⟩,
    initial (fun k => if k == k0 then b0 else if k == k1 then b1 else if k == k2 then b2 else 0)⟩

def req (a : Nat) : Request Nat Nat Nat :=
  ⟨some (if a == 2 || a == 4 then 1 else 0), a, a, required a⟩

def q (a : Nat) : E := .proposal (req a)
def permitAdmin (_ : Network Nat Nat Nat) (actor : Nat) (_ : Edit Nat Nat Nat) : Bool := actor == 3
def permitSupply (flags : Nat) (_ : Network Nat Nat Nat) (_ : Nat)
    (_ : Key) (_ : Bool) (_ : Nat) : Bool := bit flags 3

def scenarios : Nat → List E
  | 0 => [q 0,q 0]
  | 1 => [q 0,q 4]
  | 2 => [q 4,q 0]
  | 3 => [q 1,q 4]
  | 4 => [q 0,.supply (some 2) k0 true 1,q 4]
  | 5 => [q 4,.supply (some 3) k0 true 1,q 4]
  | 6 => [q 0,.supply (some 3) k1 true 1,q 5]
  | 7 => [.supply (some 2) k0 false 2,q 1]
  | 8 => [.supply (some 2) k1 false 1,q 0]
  | 9 => [.consent (some 1) (.revoke 1 0),q 0]
  | 10 => [q 0,.consent (some 1) (.revoke 1 0),.supply (some 2) k0 true 1,q 0]
  | 11 => [.admin (some 3) (.membership 0 [0]),q 0,q 4,q 3]
  | 12 => [.admin (some 3) (.tie 0 0 1 false),q 0,q 3]
  | 13 => [.admin (some 4) (.tie 0 0 1 false),q 0]
  | 14 => [.abstain]
  | 15 => [q 2,q 0]
  | 16 => [.supply none k0 true 2,q 0]
  | 17 => [.supply (some 3) k1 false 1,q 0]
  | 18 => [.proposal ⟨some 0,0,0,[0]⟩,q 0]
  | 19 => [q 0,.consent (some 0) (.revoke 0 3),q 3,q 4]
  | 20 => [.supply (some 2) k2 true 1,q 2,q 4]
  | 21 => [q 1,q 1,q 4]
  | 22 => [q 4,.consent (some 0) (.revoke 1 4),q 4]
  | _ => [.admin (some 3) (.membership 0 [1]),.consent (some 0) (.revoke 0 0),
          .admin (some 3) (.membership 0 [0,1]),q 0]

def run (flags scenario b0 b1 b2 grants : Nat) : State Nat Nat Nat Nat Nat Key :=
  (rules flags).runEvents permitAdmin (permitSupply flags) (state b0 b1 b2 grants) (scenarios scenario)

def mask (r : Rules Nat Nat Nat Nat Nat Key) (s : State Nat Nat Nat Nat Nat Key) : Nat :=
  (List.range 6).foldl (fun acc a => acc + if r.actual s a then 2^a else 0) 0

example : (run 15 0 1 1 0 3).session.world.receipts.length = 1 := by decide
example : (run 15 1 1 1 0 3).session.world.receipts.length = 1 := by decide
example : (run 15 2 1 1 0 3).session.world.receipts.length = 1 := by decide
example : (run 13 0 1 1 0 3).book.used k0 = 0 := by decide
example : (run 15 7 1 1 0 3).book.outflow k0 = 0 := by decide
example : (run 15 23 2 2 1 3).session.world.receipts.length = 0 := by decide
example : (run 0 14 0 0 0 0).session.world.receipts.length = 0 := by decide
example : choose ((rules 15).actual (state 0 0 0 3)) [0,1,2,3] = some 3 := by decide
example : choose ((rules 15).perceived 0) [0,1,2,3] = some 0 := by decide

-- Distinct requests, both authorized initially, compete for one unit of k0.
-- The shared-capacity result depends on the serial order, not on a change in consent.
example : (rules 15).allowed (state 1 1 0 3) (req 0) = true := by decide
example : (rules 15).allowed (state 1 1 0 3) (req 4) = true := by decide
example : ((run 15 1 1 1 0 3).session.world.receipts.map (fun x => x.action)) = [0] := by decide
example : ((run 15 2 1 1 0 3).session.world.receipts.map (fun x => x.action)) = [4] := by decide

end SR2Trajectory
open SR2Trajectory

def main : IO Unit := do
  IO.println "b0,b1,b2,grants,flags,scenario,initialMenu,finalMenu,remaining0,remaining1,remaining2,used0,used1,used2,in0,in1,in2,out0,out1,out2,grantA0,grantB0,grantA3,grantB4,receipts"
  for b0 in List.range 3 do
    for b1 in List.range 3 do
      for b2 in List.range 2 do
        for grants in List.range 4 do
          for flags in List.range 16 do
            for scenario in List.range 24 do
              let r := rules flags
              let s := state b0 b1 b2 grants
              let t := run flags scenario b0 b1 b2 grants
              let b := t.book
              let auth := t.session.auth
              let receipts := String.intercalate ":" (t.session.world.receipts.map (fun x => toString x.action))
              IO.println s!"{b0},{b1},{b2},{grants},{flags},{scenario},{mask r s},{mask r t},{b.remaining k0},{b.remaining k1},{b.remaining k2},{b.used k0},{b.used k1},{b.used k2},{b.inflow k0},{b.inflow k1},{b.inflow k2},{b.outflow k0},{b.outflow k1},{b.outflow k2},{auth.granted 0 0},{auth.granted 1 0},{auth.granted 0 3},{auth.granted 1 4},{receipts}"
