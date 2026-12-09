import FRT
set_option warningAsError true
open FRT.Continuation
open FRT.Continuation.SocialNorms

namespace SR3Fixture

def topic (g k : Nat) : Topic := (g,0,0,⟨k % 4, Nat.mod_lt _ (by decide)⟩)
def bit (mask i : Nat) : Bool := mask / (2^i) % 2 == 1
def row (g kind origin revision : Nat) (value : Bool) : Payload :=
  ⟨topic g kind, if origin == 2 then none else some origin, revision,value⟩
def message (p : Payload) (aud relay : Nat) : Delivery :=
  ⟨p, relay, (List.range 2).filter (bit aud)⟩

def history (scenario aud : Nat) (b : Bool) : List Delivery :=
  let p := row 0 0 0 0 b
  let d := message p aud 2
  match scenario with
  | 0 => []
  | 1 => [d]
  | 2 => [message p aud 3,d]
  | 3 => [message (row 0 0 0 0 (!b)) aud 3,d]
  | 4 => [message (row 0 0 0 1 (!b)) aud 2,d]
  | 5 => [d,message (row 0 0 0 1 (!b)) aud 2]
  | 6 => [message (row 0 0 1 0 (!b)) aud 3,d]
  | 7 => [message (row 0 0 2 9 (!b)) aud 3,d]
  | 8 => [message (row 1 0 0 1 (!b)) aud 3,d]
  | 9 => [message (row 0 1 0 1 (!b)) aud 3,d]
  | 10 => [message (row 0 2 0 1 (!b)) aud 3,d]
  | 11 => [message (row 0 3 0 1 (!b)) aud 3,d]
  | 12 => [message (row 0 0 0 1 (!b)) 1 3,d]
  | 13 => [message (row 0 0 0 1 (!b)) 2 3,d]
  | 14 => [message (row 0 0 0 1 (!b)) 0 3,d]
  | _ => [message (row 0 0 0 1 b) aud 3,
    message (row 0 0 0 1 (!b)) aud 2,d]

def flagCode (f : Bool × Bool) : Nat := (if f.1 then 1 else 0) + (if f.2 then 2 else 0)

example : flags (topic 0 0) 0 (view 0 (history 2 3 true)) = (true,false) := by decide
example : flags (topic 0 0) 0 (view 0 (history 3 3 true)) = (true,true) := by decide
example : flags (topic 0 0) 0 (view 0 (history 4 3 true)) = (false,true) := by decide
example : flags (topic 0 0) 0 (view 1 (history 12 3 true)) = (true,false) := by decide
example : flags (topic 0 0) 0 (view 0 (history 7 3 true)) = (true,false) := by decide

end SR3Fixture
open SR3Fixture

def main : IO Unit := do
  IO.println "scenario,audience,bit,observer,group,kind,origin,visible,limited,revision,flags"
  for scenario in List.range 16 do
    for aud in List.range 4 do
      for b in [false,true] do
        for observer in List.range 2 do
          for g in List.range 2 do
            for kind in List.range 4 do
              for origin in List.range 2 do
                let log := history scenario aud b
                let seen := view observer log
                let t := topic g kind
                IO.println s!"{scenario},{aud},{b},{observer},{g},{kind},{origin},{seen.length},{(limitedView observer 1 log).length},{latest t origin seen},{flagCode (flags t origin seen)}"
