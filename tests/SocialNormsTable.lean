import FRT
set_option warningAsError true
open FRT.Continuation.SocialNorms

namespace SR3Table
def bit (n i : Nat) : Bool := n / (2^i) % 2 == 1
def topic (g d s k : Nat) : Topic := (g,d,s,⟨k % 4,Nat.mod_lt _ (by decide)⟩)
def baseTopic : Topic := topic 0 0 0 0
def flagCode (f : Bool × Bool) : Nat := (if f.1 then 1 else 0) + (if f.2 then 2 else 0)
def audience (a : Nat) : List Nat := (List.range 2).filter (bit a)
def old (b : Bool) : Delivery := ⟨⟨baseTopic,some 0,0,b⟩,2,[0,1]⟩
def new (g d s k o v : Nat) (b : Bool) (aud : Nat) : Delivery :=
  ⟨⟨topic g d s k,if o == 2 then none else some o,v,b⟩,3,audience aud⟩
def motive (m : Nat) : Motive := ⟨bit m 0,bit m 1,bit m 2,bit m 3,bit m 4⟩
-- Exhaust all five Boolean motive coordinates, without implying that a
-- person's motive is observable. The output is a synthetic behavior only.
example : (List.range 16).all (fun m => !(complies (motive m))) = true := by decide
example : complies ⟨false,false,false,false,true⟩ = false := by decide
example : complies ⟨false,false,false,true,true⟩ = true := by decide
end SR3Table
open SR3Table

def main : IO Unit := do
  IO.println "group,domain,subject,kind,origin,revision,bit,audience,oldBit,observer,queryTopic,queryOrigin,visible,latest,flags,duplicateFlags,reverseFlags,capCount"
  for g in List.range 2 do
    for d in List.range 2 do
      for s in List.range 2 do
        for k in List.range 4 do
          for o in List.range 3 do
            for v in List.range 2 do
              for b in [false,true] do
                for aud in List.range 4 do
                  for oldBit in [false,true] do
                    let p := old oldBit
                    let q := new g d s k o v b aud
                    let log := [q,p]
                    for i in List.range 2 do
                      for qt in List.range 2 do
                        let t := if qt == 0 then baseTopic else topic g d s k
                        for qo in List.range 2 do
                          let seen := view i log
                          IO.println s!"{g},{d},{s},{k},{o},{v},{b},{aud},{oldBit},{i},{qt},{qo},{seen.length},{latest t qo seen},{flagCode (flags t qo seen)},{flagCode (flags t qo (view i (q :: log)))},{flagCode (flags t qo (view i log.reverse))},{(limitedView i 1 log).length}"
