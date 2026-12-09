import FRT
set_option warningAsError true
open FRT.Continuation.Coevolution

namespace SR4Identify
def bit (n i : Nat) : Bool := n / 2^i % 2 == 1
def links (n : Nat) : ThreeLinks := (bit n 0,bit n 1,bit n 2)
def code (l : ThreeLinks) : Nat :=
  (if l.1 then 1 else 0) + (if l.2.1 then 2 else 0) + (if l.2.2 then 4 else 0)
def initial (n : Nat) : Star4 := ⟨bit n 3,links n⟩
def mech (m : Nat) : Mechanism :=
  if m == 0 then .influence else if m == 1 then .selection else .common

-- r=0 ordinary; 1 informative withholding; 2 independent fair errors;
-- 3 same fair error; 4 opposite fair errors; 5 shared first-peer error;
-- 6 context-off with perfect measurement. Error atoms are joint.
def noise (r p n : Nat) : Bool × Bool :=
  if r == 2 then (bit n 0,bit n 1)
  else if r == 3 then (bit n 0,bit n 0)
  else if r == 4 then (bit n 0,!bit n 0)
  else if r == 5 then (bit p 0,bit p 0)
  else (false,false)

def advance (r m : Nat) (s : Star4) (p : Nat) : Star4 :=
  step4 (mech m) s (links p)
    (if r == 6 then (false,false,false) else ready4 s (links p)) (r != 0)

def read (s : Star4) (err : Bool) : Nat := code s.links + (if s.focal != err then 8 else 0)
abbrev Sample := Nat × Nat × Bool × Bool

def sample (r m s p q n : Nat) : Sample :=
  let x := advance r m (initial s) p
  let y := advance r m x q
  let errors := noise r p n
  (read x errors.1,read y errors.2,x.focal,y.focal)

def starts : List Nat := [0,7,8,15]
def rows (r m : Nat) : List Sample :=
  starts.flatMap fun s => (List.range 8).flatMap fun p =>
    (List.range 8).flatMap fun q => (List.range 4).map fun n => sample r m s p q n

def signature (xs : List Sample) : List Nat :=
  let codes := xs.map (fun x => 16*x.1+x.2.1)
  (List.range 256).map fun c => codes.count c

def terminal (xs : List Sample) : Nat := (xs.filter fun x => x.2.2.2).length
def target (m : Nat) : Int := Int.ofNat (terminal (rows 0 m)) - Int.ofNat (terminal (rows 1 m))
def candidates : List Nat := [0,1,2]

def mask (xs : List Nat) : Nat := (xs.map fun m => 2^m).sum

example : compatibleCandidates (fun m : Nat => m % 2) 0 [0,1,2] = [0,2] := by decide
example : identifiedTargets (fun m : Nat => m % 2) (fun m => m+1) 0 [0,1,2] = [1,3] := by decide
example : compatibleCandidates (fun m : Nat => m) 3 [0,1,2] = [] := by decide
example : noise 3 0 1 = (true,true) := by decide
example : noise 4 0 1 = (true,false) := by decide

end SR4Identify
open SR4Identify

def main : IO Unit := do
  IO.println "kind,regime,mechanism,initial,draw0,draw1,noise,record0,record1,latent0,latent1"
  for r in List.range 7 do
    for m in candidates do
      for s in starts do
        for p in List.range 8 do
          for q in List.range 8 do
            for n in List.range 4 do
              let x := sample r m s p q n
              IO.println s!"history,{r},{m},{s},{p},{q},{n},{x.1},{x.2.1},{x.2.2.1},{x.2.2.2}"
  for r in List.range 7 do
    let signatures := candidates.map fun m => signature (rows r m)
    let law := fun m : Nat => signatures[m]?.getD []
    for m in candidates do
      let chosen := compatibleCandidates law (law m) candidates
      let values := identifiedTargets law target (law m) candidates
      IO.println s!"identified,{r},{m},0,0,0,0,{mask chosen},{String.intercalate ":" (values.map toString)},{target m},1024"
