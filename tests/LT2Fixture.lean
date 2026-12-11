import FRT.Research.EvaluatorDynamics
import FRT.Research.ReciprocalSelection
import FRT.Examples.Adaptive
import FRT.Research.ConversationGraph

set_option warningAsError true
open FRT.Continuation FRT.Examples
open FRT.Continuation.Communication

/-- Export existing finite source definitions, not a new theorem. -/
def main : IO Unit := do
  let s : EvalState := ⟨false, true⟩
  let signals := [true, false, true]
  let emit := fun (name : String) (step : EvalState → Bool → EvalState) =>
    IO.println (String.intercalate "," ["P07", name,
      String.intercalate "|" ((evalTrace step selectedAct s signals).map toString),
      String.intercalate "|" ((evalTrace step EvalState.desired s signals).map toString)])
  emit "learning" learn
  emit "formation" transform
  let mass1 := (anchored accurate (fun _ a => a)).forced [(true, (true, true))]
  let mass2 := (anchored accurate (fun x _ => x)).forced [(true, (true, true))]
  IO.println (String.intercalate "," ["P05", "anchor", toString mass1, toString mass2])
  for exposed in [false, true] do
    for willing in [false, true] do
      let edge := FRT.Continuation.ReciprocalSelection.feasible (fun (_ _ : Unit) => exposed) (fun (_ _ : Unit) => willing) () ()
      IO.println (String.intercalate "," ["S11", toString exposed, toString willing, toString edge])
  let visible := fun (i : Nat) => [0,1,2,4].contains i
  let annotations : List FRT.Continuation.Communication.Link := [⟨0,1,.reply⟩, ⟨1,2,.reply⟩, ⟨0,3,.reply⟩, ⟨1,4,.reply⟩, ⟨2,1,.reply⟩]
  let links := observedLinks (beforeCursor visible 4) annotations
  IO.println ("K11," ++ String.intercalate "|" (links.map fun e => toString e.parent ++ ">" ++ toString e.child))
