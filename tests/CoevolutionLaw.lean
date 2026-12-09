import FRT
set_option warningAsError true
open FRT.Continuation.Coevolution

namespace SR4Law
abbrev JointRecord := Links × Links
abbrev Full := Links × Bool
def bit (n i : Nat) : Bool := n / 2^i % 2 == 1
def links (n : Nat) : Links := (bit n 0,bit n 1)
def code (p : Links) : Nat := (if p.1 then 1 else 0) + (if p.2 then 2 else 0)
def flip (x y : Links) : Links := (x.1 != y.1,x.2 != y.2)
def smallStep (x a env : Links) : Links × JointRecord :=
  let y := flip (flip x a) env
  (y,(a,y))
def fullStep (x : Full) (a env : Links) : Full × JointRecord :=
  let y := smallStep x.1 a env
  ((y.1,!x.2),y.2)

def policy (mode : Nat) (past : List JointRecord) (device : Links) : Links :=
  if mode == 0 then device else flip ((past.getLast?).map Prod.snd |>.getD (false,false)) device

theorem compatible : ∀ (x : Full) (a e : Links),
    (fullStep x a e).1.1 = (smallStep x.1 a e).1 ∧
    (fullStep x a e).2 = (smallStep x.1 a e).2 := by
  intro x a e
  exact ⟨rfl,rfl⟩

theorem compatible_trace (mode : Nat) (x : Full) (zs : List (Draw Links Links)) :
    trace fullStep (policy mode) [] x zs =
      trace smallStep (policy mode) [] x.1 zs :=
  trace_projection Prod.fst fullStep smallStep compatible (policy mode) [] x zs

def encode (rs : List JointRecord) : String :=
  String.intercalate ":" (rs.map fun r => toString (code r.1 + 4*code r.2))

def assignments : List (Bool × Bool × Bool × Bool) :=
  (List.range 16).map fun n => (bit n 0,bit n 1,bit n 2,bit n 3)

def design (mode : Nat) : List (Bool × Bool × Bool × Bool) :=
  assignments.filter fun a =>
    match mode with
    | 0 => true
    | 1 => a.1
    | 2 => !exposure4 a
    | 3 => exposure4 a
    | 4 => a.1 == a.2.1
    | 5 => a.2.1 == a.2.2.1
    | 6 => a.2.2.1 == a.2.2.2
    | _ => false

def mapping (mode : Nat) (a : Bool × Bool × Bool × Bool) : Bool :=
  if mode == 0 then a.1 else exposure4 a

def outcome (mode : Nat) (a : Bool × Bool × Bool × Bool) : Bool :=
  if mode == 0 then exposure4 a else if mode == 1 then a.1
  else if mode == 2 then a.1 && exposure4 a else a.1 || exposure4 a

def encodeCount : Option (Nat × Nat) → String
  | none => "-"
  | some (n,d) => s!"{n}:{d}"

example : conditionalCount (mapping 0) (outcome 0) false (design 0) = some (7,8) := by decide
example : conditionalCount (mapping 1) (outcome 0) false (design 0) = some (0,2) := by decide
example : conditionalCount (mapping 1) (outcome 0) true (design 2) = none := by decide

end SR4Law
open SR4Law

def main : IO Unit := do
  IO.println "kind,mode,initial,hidden,device0,env0,device1,env1,full,reduced"
  for mode in List.range 2 do
    for x in List.range 4 do
      for h in [false,true] do
        for d in List.range 4 do
          for e in List.range 4 do
            for d1 in List.range 4 do
              for e1 in List.range 4 do
                let zs := [(links d,links e),(links d1,links e1)]
                IO.println s!"law,{mode},{x},{h},{d},{e},{d1},{e1},{encode (trace fullStep (policy mode) [] (links x,h) zs)},{encode (trace smallStep (policy mode) [] (links x) zs)}"
  for ds in List.range 8 do
    for mp in List.range 2 do
      for out in List.range 4 do
        for wanted in [false,true] do
          let population := design ds
          IO.println s!"exposure,{ds},{mp},{wanted},{out},0,0,0,{encodeCount (conditionalCount (mapping mp) (outcome out) wanted population)},{population.length}"
