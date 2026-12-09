import FRT

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.SocialRoles
open FRT.Continuation.ResourceAllocation
open FRT.Continuation.AvailabilityHistory

namespace SR2RecordFixture
abbrev E := AvailabilityHistory.Event Nat Nat Nat Nat Nat Nat
abbrev V := ViewState Nat Nat Nat Nat Nat Nat

def bit (m i : Nat) : Bool := m / 2^i % 2 == 1
def req (a : Nat) : Request Nat Nat Nat := ⟨some 0,a,a,if a == 0 then [0,1] else [0]⟩
def demand (a : Nat) : List Nat := if a == 0 then [0] else []
def cat : Catalog Nat Nat := ⟨fun _ => 3, fun _ => 2⟩
def config (flags : Nat) : Config Nat Nat Nat Nat Nat Nat where
  rules := {
    contract := {
      derive := fun _ a => ⟨[0,1,2,3], (req a).claimed, (demand a).map cat.controller,
        [], [0], [0,1]⟩
      scopeFor := fun _ a => a
      feasible := fun _ _ => true
      willing := fun _ _ _ => true
      controllerPermit := fun _ _ _ => true
      institutionPermit := fun _ _ _ => true }
    catalog := cat
    demand := demand
    offered := fun n a => a != 0 || n.ties 0 0 1
    access := fun _ _ => true
    perceived := fun _ _ => false
    keyPermit := fun _ _ _ => bit flags 0 }
  adminPermit := fun _ i _ => i == 3
  supplyPermit := fun _ _ _ _ _ => true
  reportPermit := fun _ source recipient _ =>
    (source == 2 || (source == 3 && bit flags 3)) &&
    ((recipient == 0 && bit flags 1) || (recipient == 1 && bit flags 2))

def state (stock grants : Nat) : V :=
  start ⟨⟨⟨⟨fun r a b => r == 0 && a == 0 && b == 1, fun _ => []⟩, []⟩,
    ⟨fun _ => true, fun i _ => bit grants i⟩⟩, initial (fun k => if k == 0 then stock else 0)⟩

def q (a : Nat) : E := .material (.proposal (req a))
def note (actor : Option Nat) (source recipient action t : Nat) (value : Bool) : E :=
  .report actor ⟨source,recipient,action,t,value⟩
def say (recipient action t : Nat) (value : Bool) : E := note (some 2) 2 recipient action t value
def rest : E := .material .abstain
def refill : E := .material (.supply (some 2) 0 true 1)
def revoke : E := .material (.consent (some 1) (.revoke 1 0))
def hide : E := .material (.admin (some 3) (.tie 0 0 1 false))

def scenarios : Nat → List E
  | 0 => [say 0 0 0 true,q 0,q 0]
  | 1 => [say 0 0 0 false,refill,q 0]
  | 2 => [say 0 0 0 true,hide,q 0]
  | 3 => [say 0 0 0 true,revoke,q 0]
  | 4 => [say 0 0 0 true,say 1 0 1 false,q 0]
  | 5 => [say 0 0 0 true,say 0 1 1 true,q 1]
  | 6 => [say 0 0 0 true,say 0 0 1 false,say 0 0 0 true]
  | 7 => [say 0 0 0 true,say 0 0 0 false]
  | 8 => [say 0 0 1 true]
  | 9 => [note (some 3) 2 0 0 0 true]
  | 10 => [note none 2 0 0 0 true]
  | 11 => [note (some 3) 3 0 0 0 true,q 0]
  | 12 => [say 0 0 0 true,refill,say 0 0 2 false,q 0]
  | 13 => [q 0,say 0 0 1 true,q 0]
  | 14 => [rest,say 0 0 1 true,rest,say 0 0 3 false]
  | 15 => [rest]
  | 16 => [say 1 0 0 true,say 0 0 1 false,q 0]
  | 17 => [say 0 0 0 true,say 0 1 1 false,q 0,q 1]
  | 18 => [say 0 1 0 true,say 0 0 1 true,q 0]
  | 19 => [say 2 0 0 true,q 0]
  | 20 => [say 0 0 0 true,.material (.supply (some 3) 0 false 1),q 0]
  | 21 => [say 0 0 0 true,note (some 3) 3 0 0 1 false,q 0]
  | 22 => [say 0 0 0 true,say 0 0 1 true,say 0 0 2 true]
  | _ => [q 0,refill,revoke,say 0 0 3 true,q 0]

def encode : Option (Entry Nat) → String
  | none => "-"
  | some e => s!"{e.source}:{e.asOf}:{e.receivedAt}:{e.value}"

def selected (s : V) (i : Nat) : Nat :=
  (chooseFrom s i true [0,1]).getD 2

def done (flags stock grants scenario : Nat) : V :=
  (config flags).run (state stock grants) (scenarios scenario)

example : (done 15 1 3 0).core.book.remaining 0 = 0 := by decide
example : perceived (done 15 1 3 0) 0 0 = true := by decide
example : (config 15).rules.actual (done 15 1 3 0).core 0 = false := by decide
example : perceived (done 15 0 3 1) 0 0 = false := by decide
example : (done 15 0 3 1).core.session.world.receipts.length = 1 := by decide
example : encode ((done 15 1 3 6).records 0 0) = "2:1:2:false" := by decide
example : encode ((done 15 1 3 7).records 0 0) = "2:0:2:false" := by decide
example : encode ((done 15 1 3 8).records 0 0) = "-" := by decide
example : encode ((done 15 1 3 9).records 0 0) = "-" := by decide
example : selected (done 15 0 3 5) 0 = 0 := by decide
example : (done 15 1 3 3).core.session.world.receipts.length = 0 := by decide

end SR2RecordFixture
open SR2RecordFixture

def main : IO Unit := do
  IO.println "stock,grants,flags,scenario,prefix,tick,actual0,actual1,remaining,used,inflow,grantB0,recordA0,recordA1,recordB0,recordB1,choiceA,choiceB,receipts"
  for stock in List.range 3 do
    for grants in List.range 4 do
      for flags in List.range 16 do
        for scenario in List.range 24 do
          let es := scenarios scenario
          let c := config flags
          for prefix in List.range (es.length+1) do
            let s := c.atPrefix (state stock grants) es prefix
            let b := s.core.book
            IO.println s!"{stock},{grants},{flags},{scenario},{prefix},{s.tick},{c.rules.actual s.core 0},{c.rules.actual s.core 1},{b.remaining 0},{b.used 0},{b.inflow 0},{s.core.session.auth.granted 1 0},{encode (s.records 0 0)},{encode (s.records 0 1)},{encode (s.records 1 0)},{encode (s.records 1 1)},{selected s 0},{selected s 1},{s.core.session.world.receipts.length}"
