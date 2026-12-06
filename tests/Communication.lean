import FRT
import Lean.Data.Json

open Lean FRT.Continuation.Communication

def channelName : Channel → String
  | .text => "text"
  | .inPerson => "inPerson"

def evidenceJson : Evidence → Json
  | .noMessage => Json.null
  | .replied topic parent channel delayed disclosed => Json.mkObj
      [("topic", toJson topic), ("parent", toJson parent), ("channel", toJson (channelName channel)),
       ("delayed", toJson delayed), ("disclosed", toJson disclosed)]

def booleans := [false, true]
def states : List PrivateState :=
  booleans.flatMap fun a => booleans.flatMap fun f =>
    booleans.flatMap fun v => booleans.map fun c => ⟨a, f, v, c⟩

def inputs : List Turn :=
  [.text, .inPerson].flatMap fun ch => booleans.flatMap fun sent =>
    booleans.flatMap fun reply => booleans.flatMap fun share => booleans.map fun scope =>
      ⟨7, some 3, ch, sent, reply, share, scope⟩

def publicHistory (move : PrivateState → Turn → PrivateState) (state : PrivateState) : List Evidence :=
  run move (fun history => fictionalTurns[history.length]?) 3 state []

def main : IO Unit := do
  let rows := states.map fun s => Json.mkObj
    [("bits", toJson [s.attraction, s.friendliness, s.available, s.comfortable]),
     ("observations", toJson (inputs.map fun turn => evidenceJson (evidenceOf s turn)))]
  let runs := [(changingAttraction, attracted), (changingContext, friendly)].map fun (move, s) =>
    (publicHistory move s).map evidenceJson
  IO.println (Json.mkObj [("rows", toJson rows), ("runs", toJson runs)]).compress
