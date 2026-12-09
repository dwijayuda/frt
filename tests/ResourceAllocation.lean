import FRT

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.SocialRoles
open FRT.Continuation.ResourceAllocation

namespace SR2Fixture

def bit (m i : Nat) : Bool := m / 2^i % 2 == 1
-- Two resource/window keys: (resource 0, window 0) and (resource 0, window 1).
abbrev Key := Nat × Nat
def k0 : Key := (0,0)
def k1 : Key := (0,1)
def cat : Catalog Key Nat := ⟨fun _ => 3, fun _ => 2⟩

-- Action 0: AB, one unit; action 1: A, two repeated units;
-- action 2: B, later window; action 3: A, independent resource-free activity.
def demand : Nat → List Key
  | 0 => [k0]
  | 1 => [k0,k0]
  | 2 => [k1]
  | _ => []

def required : Nat → List Nat
  | 0 => [0,1]
  | 2 => [1]
  | _ => [0]

def net : Network Nat Nat Nat := ⟨fun _ _ _ => false, fun _ => []⟩

def rules (offered access perceived flags : Nat) : Rules Nat Nat Nat Nat Nat Key where
  contract := {
    derive := fun _ a => ⟨[0,1,2,3], required a,
      if a == 3 then [] else if bit flags 3 then [3] else [2],
      [3], required a, required a⟩
    scopeFor := fun _ a => a
    feasible := fun _ _ => true
    willing := fun _ _ _ => true
    controllerPermit := fun _ _ _ => bit flags 0
    institutionPermit := fun _ _ _ => bit flags 1 }
  catalog := cat
  demand := demand
  offered := fun _ a => bit offered a
  access := fun _ a => bit access a
  perceived := fun _ a => bit perceived a
  keyPermit := fun _ _ _ => bit flags 2

def state (b0 b1 grants : Nat) : State Nat Nat Nat Nat Nat Key :=
  ⟨⟨⟨net, []⟩, ⟨fun _ => true, fun i _ => bit grants i⟩⟩,
    initial (fun k => if k == k0 then b0 else if k == k1 then b1 else 0)⟩

def req (a : Nat) (variant : Nat := 0) : Request Nat Nat Nat :=
  ⟨if variant == 3 then none else some (if a == 2 then 1 else 0),
    a, if variant == 2 then a+1 else a,
    if variant == 1 then [0] else required a⟩

def good := rules 15 15 15 7
def base := state 1 1 3

example : good.actual base 0 = true := by decide
example : good.actual base 1 = false := by decide
example : good.perceived 0 1 = true := by decide
example : good.allowed base (req 0) = true := by decide
example : good.allowed (good.attempt base (req 0)) (req 0) = false := by decide
example : good.allowed (good.attempt base (req 0)) (req 2) = true := by decide
example : good.allowed (state 0 0 3) (req 3) = true := by decide
example : (rules 15 15 15 15).allowed base (req 0) = false := by decide
example : (rules 15 15 15 3).allowed base (req 0) = false := by decide
example : (rules 15 15 0 7).allowed base (req 0) = true := by decide
example : good.allowed (ResourceAllocation.control base (some 1) (.revoke 1 0)) (req 0) = false := by decide
example : (flow cat (fun _ _ _ _ => true) base.book (some 3) k0 true 2).remaining k0 = 1 := by decide
example : (flow cat (fun _ _ _ _ => true) base.book (some 2) k0 false 2).remaining k0 = 1 := by decide
example : (flow cat (fun _ _ _ _ => true) base.book (some 2) k0 true 2).remaining k0 = 3 := by decide
example : (good.run base [none, some (req 0), some (req 0), some (req 2)]).session.world.receipts.length = 2 := by decide
example : PersistenceExit.additionCap [⟨false,false,false⟩, ⟨false,false,false⟩] = 2 := by decide
-- Two fixed-intent move requests share one resource credit. This does not
-- contradict PE's independent compatible-additions theorem.
example : (good.run base [some (req 0), some (req 0)]).session.world.receipts.length = 1 := by decide

end SR2Fixture

open SR2Fixture

def main : IO Unit := do
  IO.println "b0,b1,grants,flags,menu,action,variant,actual,perceived,allowed,remaining0,remaining1,used0,used1,receipts"
  for b0 in List.range 3 do
    for b1 in List.range 2 do
      for grants in List.range 4 do
        for flags in List.range 16 do
          for menu in List.range 4 do
            let offered := if menu == 1 then 14 else 15
            let access := if menu == 2 then 13 else 15
            let perceived := if menu == 3 then 0 else 15
            let r := rules offered access perceived flags
            let s := state b0 b1 grants
            for action in List.range 4 do
              for variant in List.range 4 do
                let q := req action variant
                let t := r.attempt s q
                IO.println s!"{b0},{b1},{grants},{flags},{menu},{action},{variant},{r.actual s action},{r.perceived 0 action},{r.allowed s q},{t.book.remaining k0},{t.book.remaining k1},{t.book.used k0},{t.book.used k1},{t.session.world.receipts.length}"
