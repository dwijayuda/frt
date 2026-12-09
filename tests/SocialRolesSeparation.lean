import FRT

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.SocialRoles

namespace SR1RoleSeparation

def bit (mask i : Nat) : Bool := mask / (2 ^ i) % 2 == 1

/-- A=0, B=1, C=2, D=3. C may belong to each of the six role sets
independently. D is a separate controller and institutional authority.
The footprint is derived from group incidence at execution, not the request. -/
def world (roles : Nat) : World Nat Nat Nat Unit :=
  ⟨⟨fun _ _ _ => false, fun g =>
    let base := if g == 0 || g == 1 then [0,1]
      else if g == 2 || g == 3 then [3] else if g == 4 || g == 5 then [0] else []
    if g < 6 && bit roles g then base ++ [2] else base⟩, []⟩

def contract (flags : Nat) : Contract Nat Nat Nat Nat Unit where
  derive := fun net _ => ⟨net.members 0, net.members 1, net.members 2,
    net.members 3, net.members 4, net.members 5⟩
  scopeFor := fun _ _ => 1
  feasible := fun _ _ => bit flags 4
  willing := fun _ i _ => i != 2 || bit flags 1
  controllerPermit := fun _ _ i => i != 2 || bit flags 2
  institutionPermit := fun _ _ i => i != 2 || bit flags 3

def session (roles flags : Nat) : Session (World Nat Nat Nat Unit) Nat Nat :=
  ⟨world roles, ⟨fun _ => true, fun i _ => i != 2 || bit flags 0⟩⟩

def request (roles actor variant scope : Nat) : Request Nat Nat Unit :=
  let required := (world roles).network.members 1
  let claimed := match variant with
    | 1 => required.filter (fun i => i != 1)
    | 2 => if bit roles 1 then required.filter (fun i => i != 2) else required ++ [2]
    | 3 => required ++ [3]
    | _ => required
  ⟨if actor == 4 then none else some actor, (), scope, claimed⟩

def code : Option Contract.Denial → Nat
  | none => 0
  | some .malformed => 1
  | some .initiator => 2
  | some .unavailable => 3
  | some .controller => 4
  | some .institution => 5
  | some .personal => 6
  | some .unwilling => 7
  | some .inconsistent => 8

def admitted (roles flags actor variant scope : Nat) : Bool :=
  (contract flags).kernel.allowed (session roles flags) (request roles actor variant scope)

-- C is only an indirect stakeholder; all C's decision-related bits are false.
-- D independently permits institutional and resource access.
example : admitted 1 16 0 0 1 = true := by decide
example : admitted 1 31 0 0 1 = true := by decide
example : admitted 1 16 0 2 1 = false := by decide
-- C actually participates, controls access, or has institutional jurisdiction.
example : admitted 2 16 0 0 1 = false := by decide
example : admitted 2 19 0 0 1 = true := by decide
example : admitted 4 16 0 0 1 = false := by decide
example : admitted 4 20 0 0 1 = true := by decide
example : admitted 8 16 0 0 1 = false := by decide
example : admitted 8 24 0 0 1 = true := by decide
-- Initiation authority and observer visibility are not personal grants.
example : admitted 16 16 2 0 1 = true := by decide
example : admitted 1 16 2 0 1 = false := by decide
example : admitted 32 16 0 0 1 = true := by decide
example : ((contract 16).kernel.observe 2
    ((contract 16).kernel.attempt (session 32 16) (request 32 0 0 1)).world).length = 1 := by decide
example : ((contract 16).kernel.observe 1
    ((contract 16).kernel.attempt (session 32 16) (request 32 0 0 1)).world).length = 0 := by decide
example : code ((contract 0).diagnostic (session 1 0) (request 1 0 0 1)) = 3 := by decide

end SR1RoleSeparation

open SR1RoleSeparation

def main : IO Unit := do
  IO.println "roles,flags,actor,variant,scope,allowed,diagnostic,receipts,seenA,seenB,seenC,seenD"
  for roles in List.range 64 do
    for flags in List.range 32 do
      for actor in [0,2,3,4] do
        for variant in List.range 4 do
          for scope in [0,1] do
            let c := contract flags
            let s := session roles flags
            let r := request roles actor variant scope
            let ok := c.kernel.allowed s r
            let next := c.kernel.attempt s r
            let seen := fun i => !(c.kernel.observe i next.world).isEmpty
            IO.println s!"{roles},{flags},{actor},{variant},{scope},{ok},{code (c.diagnostic s r)},{next.world.receipts.length},{seen 0},{seen 1},{seen 2},{seen 3}"
