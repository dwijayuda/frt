import FRT

set_option warningAsError true

open FRT.Continuation
open FRT.Continuation.SocialRoles

namespace SR1Fixture

def bit (mask i : Nat) : Bool := mask / (2 ^ i) % 2 == 1

def people (n mask : Nat) : List Nat := (List.range n).filter (bit mask)

def world (n mask : Nat) : World Nat Nat Nat Bool :=
  ⟨⟨fun r a b => (r == 0 && a == 0 && b == 1) || (r == 1 && a == 1 && b == 2),
    fun g => if g == 0 then people n mask else [1, 2]⟩, []⟩

def contract (n : Nat) (controller institution : Bool) : Contract Nat Nat Nat Nat Bool where
  derive := fun net action =>
    let required := if action then net.members 0 else [0, 1]
    ⟨List.range n, required, [2], [n-1], required, required⟩
  scopeFor := fun _ action => if action then 1 else 0
  feasible := fun _ _ => true
  willing := fun _ _ _ => true
  controllerPermit := fun _ _ _ => controller
  institutionPermit := fun _ _ _ => institution

def session (n members grants : Nat) : Session (World Nat Nat Nat Bool) Nat Nat :=
  ⟨world n members, ⟨fun _ => true, fun i _ => bit grants i⟩⟩

def request (n claimed actor scope : Nat) : Request Nat Nat Bool :=
  ⟨if actor < n then some actor else none, true, scope, people n claimed⟩

def permit (_ : Network Nat Nat Nat) (actor : Nat) (_ : Edit Nat Nat Nat) : Bool := actor == 2

def good := contract 3 true true
def base := session 3 3 3
def valid := request 3 3 0 1

example : good.kernel.allowed base valid = true := by decide
example : good.kernel.allowed base (request 3 1 0 1) = false := by decide
example : good.kernel.allowed base (request 3 7 0 1) = false := by decide
example : good.kernel.allowed base (request 3 3 3 1) = false := by decide
example : good.kernel.allowed base (request 3 3 0 0) = false := by decide
example : (contract 3 false true).kernel.allowed base valid = false := by decide
example : (contract 3 true false).kernel.allowed base valid = false := by decide
example : good.kernel.allowed (session 3 3 7) valid = true := by decide
example : good.kernel.allowed (session 3 3 1) valid = false := by decide
example : good.kernel.allowed (roleUpdate permit base (some 2) (.membership 0 [0, 1, 2])) valid = false := by decide
example : good.kernel.allowed (roleUpdate permit base (some 0) (.membership 0 [0, 1, 2])) valid = true := by decide
example : good.kernel.allowed (roleUpdate permit base none (.membership 0 [0, 1, 2])) valid = true := by decide
example : (roleUpdate permit base (some 2) (.membership 0 [])).world.network.members 1 = [1, 2] := by decide
example : (roleUpdate permit base (some 2) (.tie 0 0 1 false)).world.network.ties 1 1 2 = true := by decide
example : good.kernel.allowed (control base (some 1) (.revoke 1 1)) valid = false := by decide
example : good.kernel.allowed (control base (some 0) (.revoke 1 1)) valid = true := by decide
example : good.kernel.allowed (roleUpdate permit (control base (some 1) (.revoke 1 1))
    (some 2) (.membership 0 [0, 1])) valid = false := by decide
example : (control base (some 1) (.revoke 1 1)).auth.granted 1 0 = true := by decide
example : (good.kernel.observe 2 (good.kernel.attempt base valid).world) = [] := by decide
example : (good.kernel.observe 0 (good.kernel.attempt base valid).world) = [true] := by decide
example : sameMembers ([1, 0, 1] : List Nat) [0, 1] = true := by decide
example : good.kernel.allowed base ⟨some 0, true, 1, [1, 0]⟩ = true := by decide
example : (control base (some 1) (.revoke 1 1)).auth.granted 1 1 = false := by decide

end SR1Fixture

open SR1Fixture

def main : IO Unit := do
  -- All three-agent member sets and four selected four-agent member sets.
  -- Export admitted, number of receipts, and whether agent 2 sees that receipt.
  IO.println "n,members,claimed,grants,controller,institution,actor,scope,allowed,receipts,seen"
  for n in [3, 4] do
    let memberMasks := if n == 3 then List.range 8 else [0, 3, 7, 11]
    for members in memberMasks do
      for claimed in List.range (2 ^ n) do
        for grants in List.range (2 ^ n) do
          for controller in [false, true] do
            for institution in [false, true] do
              for actor in List.range (n+1) do
                for scope in [0, 1] do
                  let c := contract n controller institution
                  let s := session n members grants
                  let r := request n claimed actor scope
                  let allowed := c.kernel.allowed s r
                  let next := c.kernel.attempt s r
                  let seen := !(c.kernel.observe 2 next.world).isEmpty
                  IO.println s!"{n},{members},{claimed},{grants},{controller},{institution},{actor},{scope},{allowed},{next.world.receipts.length},{seen}"
