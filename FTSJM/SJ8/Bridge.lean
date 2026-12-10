import FTSJM.SJ8.Interchange

open Lean FTSJM.SJ7 FTSJM.SJ8

def checkRoundtrip (x : Envelope) : IO Unit := do
  match decEnvelope (encEnvelope x) with
  | .error e => throw (IO.userError ("typed roundtrip: " ++ e))
  | .ok y => unless decide (y = x) do throw (IO.userError "typed field mismatch")

def emitFixture (name : String) (p : Profile) (a : Arrangement) : IO Unit := do
  let x := makeEnvelope p a name
  checkRoundtrip x
  IO.println (Json.mkObj [("name",.str name),("envelope",encEnvelope x),
    ("certificate",encResult (certify p a)),("vocalProjection",encVocalProjection (projection a))]).compress

def emitFixtures : IO Unit := do
  for i in [0,1] do
    for j in [0,1] do
      emitFixture s!"p6-c0-{i}{j}" p6Profile (p6 i j)
      emitFixture s!"p6-c1-{i}{j}" p6Profile1 {p6 i j with context := 1}
  emitFixture "unknown" {p6Profile with evidence := Evidence.unknown} (p6 0 0)
  emitFixture "conflict" {p6Profile with evidence := Evidence.conflict} (p6 0 0)
  emitFixture "refuted" {p6Profile with evidence := Evidence.refuted} (p6 0 0)
  emitFixture "zero-grid" {p6Profile with grid := 0} {p6 0 0 with grid := 0}
  emitFixture "raw-split" (allowVocal p6Profile splitContinuationPlan)
    (replaceVocal (p6 0 0) splitContinuationPlan)
  emitFixture "large-adjacent" {p6Profile with context := 9007199254740992}
    {p6 0 0 with context := 9007199254740993}
  emitFixture "signed" {p6Profile with lagLow := -9007199254740993} (p6 0 0)
  emitFixture "unicode" {p6Profile with vocal := {p6Profile.vocal with payload :=
    {inheritedVocal with syllables := ["é","é","𐀀","a&b","line\nend"]}}} (p6 0 0)

def readTyped (path : String) : IO Envelope := do
  let contents ← IO.FS.readFile path
  let j ← match Json.parse contents with
    | .ok j => pure j
    | .error e => throw (IO.userError e)
  match decEnvelope j with
  | .ok x => pure x
  | .error e => throw (IO.userError e)

def main (args : List String) : IO Unit := do
  match args with
  | ["fixtures"] => emitFixtures
  | ["roundtrip", path] =>
    let x ← readTyped path
    checkRoundtrip x
    IO.println (encEnvelope x).compress
  | ["certify", path] =>
    let x ← readTyped path
    checkRoundtrip x
    IO.println (encResult (certify x.profile x.arrangement)).compress
  | _ => throw (IO.userError "internal bridge: fixtures | roundtrip FILE | certify FILE")
