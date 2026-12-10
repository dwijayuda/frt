import FTSJM.SJ8.Notation

open Lean FTSJM.SJ7 FTSJM.SJ8 FTSJM.SJ8.Notation

def output (name : String) (a : Arrangement) : IO Unit := do
  let fs := emit a
  unless sourceBinding a fs do throw (IO.userError "fragment binding")
  unless decide (FTSJM.SJ8.Notation.read fs = some (piM a)) do
    throw (IO.userError "abstract reader correspondence")
  IO.println (Json.mkObj [("name",encString name),
    ("fragments",encList encFragment fs),
    ("projection",encList encPartProjection (piM a))]).compress

def main : IO Unit := do
  output "p6-c0-00" (p6 0 0)
  output "p6-c0-11" (p6 1 1)
  output "p6-c1-11" {p6 1 1 with context := 1}
