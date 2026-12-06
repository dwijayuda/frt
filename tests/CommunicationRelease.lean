import FRT
import Lean.Data.Json

open Lean FRT.Continuation
open FRT.Continuation.Communication
open FRT.Continuation.Communication.Provenance
open FRT.Continuation.Scheduling

def edgeJson (edge : Link) : Json :=
  Json.mkObj [("parent", toJson edge.parent), ("child", toJson edge.child)]

def links : List Link :=
  (List.range 4).flatMap fun parent => (List.range 4).map fun child =>
    ⟨parent, child, .reply⟩

def graphRows : List Json :=
  [[0, 1, 2, 3], [0, 2], [1, 3], [], [0], [3], [1, 2, 3], [0, 1]].map fun ids =>
    Json.mkObj [("visible", toJson ids),
      ("links", toJson ((observedLinks (fun i => ids.contains i) links).map edgeJson))]

def sequences : List (List Copy) :=
  [[report 0 .text true, report 0 .inPerson true],
   [report 0 .text true, report 1 .inPerson true],
   [report 0 .text true, report 0 .inPerson false],
   [report 0 .text false, report 1 .inPerson true],
   [],
   [report 9 .text true]]
def evidenceRows : List Json :=
  sequences.map fun rows =>
    let result := posterior 3 1 ⟨1, 1⟩ [0, 1] rows
    Json.mkObj [("copies", toJson (rows.map (fun x => (x.source, x.bit)))),
      ("flags", toJson ([0,1].map fun i => flags i rows)),
      ("mass", toJson (result.yes, result.no))]

def offers : List Offer := [first, second, third]
def scenario (order : List Nat) (leave withdraw : Bool) : Json :=
  let state := if leave then consenting.exit 0
    else if withdraw then consenting.revoke 2 second.scope else consenting
  let (chosen, remaining) := Scheduling.run state oneCredit (order.map fun i => offers[i]?.getD first)
  Json.mkObj [("order", toJson order), ("leave", toJson leave), ("withdraw", toJson withdraw),
    ("accepted", toJson (chosen.map fun a => (a.left, a.right))),
    ("remaining", toJson ((List.range 4).map remaining))]
def schedulerRows : List Json :=
  ([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]).flatMap fun order =>
    [scenario order false false, scenario order true false, scenario order false true]

def main : IO Unit :=
  IO.println (Json.mkObj [("graphs", toJson graphRows), ("provenance", toJson evidenceRows),
    ("scheduling", toJson schedulerRows)]).compress
