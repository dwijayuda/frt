import FRT
set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.SocialRoles
open FRT.Continuation.ResourceAllocation
open FRT.Continuation.SocialNorms

namespace SR3Trace
abbrev S := NormState Nat Nat Nat Nat Nat
abbrev E := SocialNorms.Event Nat Nat Nat Nat Nat
def t : Topic := (0,0,0,0)
def other : Topic := (1,0,0,0)
def bit (m i : Nat) : Bool := m / 2^i % 2 == 1
def demand (a : Nat) : List Nat := if a == 0 then [0] else []
def cat : Catalog Nat Nat := ⟨fun _ => 3, fun _ => 2⟩
def req (a : Nat) : Request Nat Nat Nat :=
  ⟨some 0,a,a,if a == 0 then [0,1] else [0]⟩

-- A/B share one stock. C=2 is controller. D=3 is an institution only
-- if the current footprint names D. E=4 is merely a stakeholder.
def config (f : Nat) : SocialNorms.Config Nat Nat Nat Nat Nat where
  rules := {
    contract := {
      derive := fun net a => ⟨[0,1,2,3,4], (req a).claimed, (demand a).map cat.controller,
        if a == 0 && net.ties 0 3 0 then [3] else [], [0], [0,1]⟩
      scopeFor := fun _ a => a
      feasible := fun _ _ => true
      willing := fun _ _ _ => true
      controllerPermit := fun _ _ _ => true
      institutionPermit := fun _ _ _ => true }
    catalog := cat
    demand := demand
    offered := fun _ _ => true
    access := fun _ _ => true
    perceived := fun _ _ => false
    keyPermit := fun _ _ _ => bit f 0 }
  adminPermit := fun _ i _ => i == 3
  supplyPermit := fun _ _ _ _ _ => true
  reportPermit := fun _ d => (d.relay == 2 || d.relay == 3) &&
    bit f 1 && d.audience.all (fun i => i < 2)
  sanctionPermit := fun _ _ i => i != 3 || bit f 2

def state (stock grants f : Nat) : S :=
  SocialNorms.start ⟨⟨⟨⟨fun r a b => r == 0 && a == 3 && b == 0 && bit f 3,
    fun _ => [0,1]⟩,[]⟩,⟨fun _ => true,fun i _ => bit grants i⟩⟩,
    initial (fun k => if k == 0 then stock else 0)⟩

def msg (topic : Topic) (origin : Option Nat) (rev : Nat) (value : Bool) (aud : List Nat)
    (relay : Nat := 2) (actor : Option Nat := some 2) : E :=
  .report actor ⟨⟨topic,origin,rev,value⟩,relay,aud⟩
def yes : E := msg t (some 0) 0 true [0,1]
def no : E := msg t (some 0) 0 false [0,1]
def q (a : Nat) : E := .material (.proposal (req a))
def revoke : E := .material (.consent (some 1) (.revoke 1 0))
def privateChoice (actor : Option Nat) (owner : Nat) (value : Bool) : E :=
  .privateUpdate actor owner t (some value)
def setInstitution (b : Bool) : E := .material (.admin (some 3) (.tie 0 3 0 b))

def history : Nat → List E
  | 0 => [yes,q 0,q 0]
  | 1 => [no,q 0]
  | 2 => [privateChoice (some 4) 4 false, q 0]
  | 3 => [privateChoice (some 4) 4 true, q 0]
  | 4 => [yes,revoke,q 0]
  | 5 => [setInstitution true,yes,revoke,q 0]
  | 6 => [setInstitution false,no,q 0]
  | 7 => [msg t (some 0) 0 true [0],msg t (some 0) 1 false [1],q 0]
  | 8 => [yes,msg t (some 0) 1 false [0],yes,q 0]
  | 9 => [yes,msg t (some 0) 0 false [0],q 0]
  | 10 => [msg t none 9 true [0,1],q 0]
  | 11 => [msg t (some 0) 1 true [0,1] 3 (some 2),q 0]
  | 12 => [msg t (some 0) 1 true [2],q 0]
  | 13 => [msg other (some 0) 1 true [0,1],q 0]
  | 14 => [privateChoice (some 4) 0 true, q 0]
  | 15 => [privateChoice (some 0) 0 false,yes,q 0]
  | 16 => [q 0,.material (.supply (some 2) 0 true 1),q 0]
  | 17 => [setInstitution true,q 1,.material .abstain]
  | 18 => [msg t (some 0) 0 true [0],msg t (some 0) 0 true [0] 3 (some 3)]
  | _ => [yes,msg t (some 1) 0 false [0],revoke,q 0]

def code (b : Bool × Bool) : Nat := (if b.1 then 1 else 0) + (if b.2 then 2 else 0)
def opt : Option Bool → Nat
  | none => 0
  | some false => 1
  | some true => 2
def done (stock grants f scenario : Nat) : S :=
  (config f).run (state stock grants f) (history scenario)

example : (done 1 3 3 2).core.session.world.receipts.length = 1 := by decide
example : (done 1 3 3 3).core.session.world.receipts.length = 1 := by decide
example : (done 1 3 11 0).core.session.world.receipts.length = 0 := by decide
example : (done 1 3 11 5).core.session.auth.granted 1 0 = false := by decide
example : (done 1 1 15 0).core.session.world.receipts.length = 0 := by decide
example : (done 1 3 3 14).endorsement 0 t = none := by decide
example : (done 1 3 3 7).log.length = 2 := by decide
example : code (flags t 0 (observe (done 1 3 3 7) 0)) = 1 := by decide
example : code (flags t 0 (observe (done 1 3 3 7) 1)) = 2 := by decide

-- Explicit declared lineage/revision authority, separate from authenticated relay.
-- A and B are members of both reference groups in this fixture.
def guardedConfig : SocialNorms.Config Nat Nat Nat Nat Nat :=
  { config 15 with reportPermit := fun core d =>
      d.audience.all (fun i => decide (i ∈ core.session.world.network.members d.payload.topic.1)) &&
      (match d.payload.origin with
        | none => d.payload.revision == 0
        | some 0 => (d.relay == 2 && d.payload.revision == 0) ||
          (d.relay == 3 && d.payload.revision ≤ 1)
        | some 1 => d.relay == 3 && d.payload.revision ≤ 1
        | some _ => false) }

def guardedRun (es : List E) : S :=
  guardedConfig.run (state 1 3 15) es

example : (guardedRun [yes,msg t (some 0) 1 false [0] 2 (some 2)]).log.length = 1 := by decide
example : (guardedRun [yes,msg t (some 1) 0 false [0] 2 (some 2)]).log.length = 1 := by decide
example : (guardedRun [yes,msg t (some 0) 1 false [0] 3 (some 3)]).log.length = 2 := by decide
example : code (flags t 0 (observe (guardedRun [yes,msg t (some 0) 1 false [0] 3 (some 3)]) 0)) = 2 := by decide
example : code (flags t 0 (observe (guardedRun [yes,msg t (some 0) 1 false [0] 3 (some 3)]) 1)) = 1 := by decide
example : (guardedRun [msg other (some 1) 0 true [0,1] 3 (some 3)]).log.length = 1 := by decide
example : (guardedRun [msg t none 1 true [0]]).log.length = 0 := by decide

end SR3Trace
open SR3Trace

def main : IO Unit := do
  IO.println "stock,grants,config,scenario,index,remaining,used,inflow,grantB,receipts,endorsementA,endorsementE,viewA,viewB,flagsA,flagsB,origin1A,otherA,allowed0,allowed1"
  for stock in List.range 3 do
    for grants in List.range 4 do
      for f in List.range 16 do
        for scenario in List.range 20 do
          let c := config f
          let events := history scenario
          for idx in List.range (events.length+1) do
            let s := c.atPrefix (state stock grants f) events idx
            let a := observe s 0
            let b := observe s 1
            IO.println s!"{stock},{grants},{f},{scenario},{idx},{s.core.book.remaining 0},{s.core.book.used 0},{s.core.book.inflow 0},{s.core.session.auth.granted 1 0},{s.core.session.world.receipts.length},{opt (s.endorsement 0 t)},{opt (s.endorsement 4 t)},{a.length},{b.length},{code (flags t 0 a)},{code (flags t 0 b)},{code (flags t 1 a)},{code (flags other 0 a)},{c.allowed s (req 0)},{c.allowed s (req 1)}"
