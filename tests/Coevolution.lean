import FRT
set_option warningAsError true
open FRT.Continuation.Coevolution

namespace SR4Fixture

def bit (n i : Nat) : Bool := n / 2^i % 2 == 1
def links (n : Nat) : Links := (bit n 0,bit n 1)
def code (p : Links) : Nat := (if p.1 then 1 else 0) + (if p.2 then 2 else 0)
def star (n : Nat) : Star := ⟨bit n 2,links n⟩
def mech (n : Nat) : Mechanism :=
  if n == 0 then .influence else if n == 1 then .selection else .common

-- Each draw has two peer bits and two measurement bits. Regimes 0–3
-- flip the record with probability 1/4, regime 4 with probability 1/2.
-- Uniform atoms are repeated intentionally. All ordinary permissions true.
def noiseFor (r z : Nat) : Bool := if r == 4 then bit z 2 else z / 4 == 3
def regime (r : Nat) (s : Star) (z : Nat) (prev : Bool) : Input :=
  let p := links z
  let base := ordinaryInput s p (noiseFor r z)
  if r == 0 then base
  else if r == 1 || r == 4 then ⟨p,base.context,base.permit,(true,true),base.noise⟩
  else if r == 2 then ⟨p,base.context,base.permit,(prev,prev),base.noise⟩
  else ⟨p,(false,false),base.permit,(true,true),base.noise⟩

def read (r : Nat) (s : Star) (z : Nat) : Nat := code s.links + (if (record s (noiseFor r z)).2 then 4 else 0)

def fullStep (x : Bool × Bool) (a : Bool) (e : Bool) : (Bool × Bool) × Bool :=
  let y := (x.1 != a) != e
  ((y,!x.2),y)
def reducedStep (x a e : Bool) : Bool × Bool :=
  let y := (x != a) != e
  (y,y)

theorem compatible : ∀ (x : Bool × Bool) (a e : Bool),
    (fullStep x a e).1.1 = (reducedStep x.1 a e).1 ∧
    (fullStep x a e).2 = (reducedStep x.1 a e).2 := by intro x a e; exact ⟨rfl,rfl⟩

def seeds : List ((Bool × Bool) × List (Draw Bool Bool)) :=
  [((false,false),[(false,false),(true,true)]),
   ((false,true),[(false,false),(true,true)]),
   ((true,false),[(true,false),(false,true)]),
   ((true,true),[(true,false),(false,true)])]
def reducedSeeds : List (Bool × List (Draw Bool Bool)) :=
  [(false,[(false,false),(true,true)]),(false,[(false,false),(true,true)]),
   (true,[(true,false),(false,true)]),(true,[(true,false),(false,true)])]

def openPolicy (_ : List Bool) (device : Bool) := device
def adaptivePolicy (past : List Bool) (device : Bool) := (past.getLast?.getD false) != device

example : seeds.map (fun z => (z.1.1,z.2)) = reducedSeeds := rfl
example : seeds.map (fun z => trace fullStep openPolicy [] z.1 z.2) =
    reducedSeeds.map (fun z => trace reducedStep openPolicy [] z.1 z.2) :=
  seed_law_projection Prod.fst fullStep reducedStep compatible openPolicy seeds reducedSeeds rfl
example : seeds.map (fun z => trace fullStep adaptivePolicy [] z.1 z.2) =
    reducedSeeds.map (fun z => trace reducedStep adaptivePolicy [] z.1 z.2) :=
  seed_law_projection Prod.fst fullStep reducedStep compatible adaptivePolicy seeds reducedSeeds rfl

example : conditionalCount (fun x : Bool => x) id true [false,false] = none := by decide
example : conditionalCount (fun x : Bool => x) id false [false,false] = some (0,2) := by decide
example : effectNumerator (fun _ : Bool => true) (fun _ => false) [false,true] = 2 := by decide

end SR4Fixture
open SR4Fixture

def main : IO Unit := do
  IO.println "regime,mechanism,initial,draw0,draw1,record0,record1,latent0,latent1"
  for r in List.range 5 do
    for m in List.range 3 do
      for initial in List.range 8 do
        for z0 in List.range 16 do
          for z1 in List.range 16 do
            let s := star initial
            let t := step (mech m) s (regime r s z0 false)
            let u := step (mech m) t (regime r t z1 (record t (noiseFor r z0)).2)
            IO.println s!"{r},{m},{initial},{z0},{z1},{read r t z0},{read r u z1},{t.focal},{u.focal}"
