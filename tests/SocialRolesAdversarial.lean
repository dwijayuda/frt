import FRT

set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.SocialRoles

namespace SR1Adversarial

def bit (mask i : Nat) : Bool := mask / (2 ^ i) % 2 == 1
def person (n : Nat) (rename : Bool) (i : Nat) : Nat :=
  if rename then 10 + (n - 1 - i) else i
def roleTag (rename : Bool) (i : Nat) : Nat := if rename then 30 + (1-i) else i
def groupTag (rename : Bool) (i : Nat) : Nat := if rename then 50+i else i
def scopeTag (rename : Bool) (i : Nat) : Nat := if rename then 70+i else i
def membersOf (n : Nat) (rename : Bool) (mask : Nat) : List Nat :=
  ((List.range n).filter (bit mask)).map (person n rename)

def network (n : Nat) (rename : Bool) (roles members : Nat) : Network Nat Nat Nat :=
  let a := person n rename 0
  let b := person n rename 1
  let c := person n rename 2
  let inst := person n rename (n-1)
  let r0 := roleTag rename 0
  let r1 := roleTag rename 1
  ⟨fun r i j =>
      if r == r0 && i == a && j == b then bit roles 0
      else if r == r1 && i == a && j == b then bit roles 1
      else if r == r0 && i == inst && j == a then bit roles 2
      else if r == r1 && i == c && j == b then bit roles 3
      else false,
    fun g => if g == groupTag rename 0 then membersOf n rename members
      else if g == groupTag rename 1 then [b, c] else []⟩

def contract (n : Nat) (rename : Bool) (willing : Nat) : Contract Nat Nat Nat Nat Bool where
  derive := fun net action =>
    let required := if action then net.members (groupTag rename 0)
      else [person n rename 0, person n rename 1]
    ⟨membersOf n rename (2^n-1), required, [person n rename 2], [person n rename (n-1)],
      required, required⟩
  scopeFor := fun net _ =>
    scopeTag rename (if net.ties (roleTag rename 0) (person n rename 0) (person n rename 1)
      then 1 else 0)
  feasible := fun _ _ => true
  willing := fun _ i _ => decide (i ∈ membersOf n rename willing)
  controllerPermit := fun net _ i => net.ties (roleTag rename 1) i (person n rename 1)
  institutionPermit := fun net _ i => net.ties (roleTag rename 0) i (person n rename 0)

def permit (n : Nat) (rename : Bool) (net : Network Nat Nat Nat) (actor : Nat)
    (_ : Edit Nat Nat Nat) : Bool :=
  actor == person n rename (n-1) && net.ties (roleTag rename 0) actor (person n rename 0)

def initial (n : Nat) (rename : Bool) (roles members grants active : Nat) :
    Session (World Nat Nat Nat Bool) Nat Nat :=
  ⟨⟨network n rename roles members, []⟩,
    ⟨fun i => decide (i ∈ membersOf n rename active),
     fun i _ => decide (i ∈ membersOf n rename grants)⟩⟩

def altered (n : Nat) (rename : Bool) (roles members scenario : Nat)
    (s : Session (World Nat Nat Nat Bool) Nat Nat) (scope : Nat) :
    Session (World Nat Nat Nat Bool) Nat Nat :=
  let a := person n rename 0
  let b := person n rename 1
  let c := person n rename 2
  let inst := person n rename (n-1)
  let admin := some inst
  let r0 := roleTag rename 0
  let r1 := roleTag rename 1
  let g0 := groupTag rename 0
  let g1 := groupTag rename 1
  let flip := if bit members 1 then members-2 else members+2
  match scenario with
  | 1 => roleUpdate (permit n rename) s admin (.tie r0 a b (!(bit roles 0)))
  | 2 => roleUpdate (permit n rename) s (some a) (.tie r0 a b (!(bit roles 0)))
  | 3 => roleUpdate (permit n rename) s admin (.membership g0 (membersOf n rename flip))
  | 4 => roleUpdate (permit n rename) (control s (some a) (.revoke a scope))
      admin (.membership g0 (membersOf n rename members))
  | 5 => control s (some b) (.revoke a scope)
  | 6 => roleUpdate (permit n rename)
      (roleUpdate (permit n rename) s admin (.tie r1 a b (!(bit roles 1))))
      admin (.membership g1 [c])
  | 7 => control (roleUpdate (permit n rename) s admin (.tie r0 inst a false))
      (some a) (.revoke a scope)
  | 13 => roleUpdate (permit n rename) s admin (.tie r1 c b false)
  | 14 =>
      let lost := roleUpdate (permit n rename) s admin
        (.membership g0 (membersOf n rename (if bit members 1 then members-2 else members)))
      roleUpdate (permit n rename) (control lost (some b) (.revoke b scope))
        admin (.membership g0 (membersOf n rename members))
  | _ => s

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

/-- Group incidence can differ even when finite clique projections agree. -/
def triple : Network Nat Nat Nat :=
  ⟨fun _ _ _ => false, fun g => if g == 0 then [0,1,2] else []⟩
def pairs : Network Nat Nat Nat :=
  ⟨fun _ _ _ => false, fun g => if g == 0 then [0,1] else if g == 1 then [1,2] else [0,2]⟩
def clique (net : Network Nat Nat Nat) (a b : Nat) : Bool :=
  (List.range 3).any fun g => decide (a ∈ net.members g ∧ b ∈ net.members g)

example : (List.range 3).all (fun a =>
    (List.range 3).all (fun b => clique triple a b == clique pairs a b)) = true := by decide
example : sameMembers (triple.members 0) (pairs.members 0) = false := by decide

end SR1Adversarial

open SR1Adversarial

def main : IO Unit := do
  IO.println "n,rename,roles,members,grants,scenario,allowed,diagnostic,receipt,seen,grantA,grantB,otherGrantA,otherGrantB,scopeChanged,hasB,role0,role1,institution,controller,otherGroupSize"
  for n in [3,4] do
    for rename in [false,true] do
      for roles in List.range 16 do
        for members in (if n == 3 then [0,3,7] else [0,3,7,11]) do
          for grants in List.range (2^n) do
            for scenario in List.range 16 do
              let full := 2^n-1
              let active := if scenario == 8 then full-2 else full
              let willing := if scenario == 9 then full-2 else full
              let c := contract n rename willing
              let s := initial n rename roles members grants active
              let originalScope := c.scopeFor s.world.network true
              let otherScope := scopeTag rename (if bit roles 0 then 0 else 1)
              let now := altered n rename roles members scenario s originalScope
              let a := person n rename 0
              let b := person n rename 1
              let p := person n rename 2
              let inst := person n rename (n-1)
              let g0 := groupTag rename 0
              let g1 := groupTag rename 1
              let r0 := roleTag rename 0
              let r1 := roleTag rename 1
              let claimed := if scenario == 10 then (s.world.network.members g0).reverse
                else s.world.network.members g0
              let req : Request Nat Nat Bool :=
                ⟨if scenario == 11 then none else if scenario == 12 then some p else some a,
                  true, if scenario == 15 then otherScope else originalScope, claimed⟩
              let allowed := c.kernel.allowed now req
              let diagnostic := code (c.diagnostic now req)
              let after := c.kernel.attempt now req
              let net := after.world.network
              let seen := !(c.kernel.observe p after.world).isEmpty
              let hasB := decide (b ∈ net.members g0)
              let changed := originalScope != c.scopeFor net true
              IO.println s!"{n},{rename},{roles},{members},{grants},{scenario},{allowed},{diagnostic},{after.world.receipts.length},{seen},{after.auth.granted a originalScope},{after.auth.granted b originalScope},{after.auth.granted a otherScope},{after.auth.granted b otherScope},{changed},{hasB},{net.ties r0 a b},{net.ties r1 a b},{net.ties r0 inst a},{net.ties r1 p b},{(net.members g1).length}"
