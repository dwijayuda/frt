import FRT

open FRT.Continuation
open FRT.Continuation.PracticeTransfer

def unfamiliar : Encounter := ⟨2, 1, 4, false⟩
def changedRequest : Encounter := {unfamiliar with request := 3}
def differentCue : Encounter := {changedRequest with recipient := 1, cue := 2}
def oldPrint : Encounter := ⟨1, 1, 4, true⟩
def oldAudio : Encounter := {oldPrint with request := 3}

def coached : List Lesson := [⟨oldAudio, some false⟩, ⟨oldPrint, some true⟩]

def allGrants : Authorization Nat (Nat × Bool) :=
  ⟨fun _ => true, fun _ _ => true⟩

def audioWithdrawn := allGrants.revoke 2 (2, false)

def allow (grants : Authorization Nat (Nat × Bool)) (e : Encounter) (project : Bool) : Bool :=
  authorized grants [0, e.recipient] (e.recipient, project)

def outcome (rule : Rule) (lessons : List Lesson) (e : Encounter)
    (grants : Authorization Nat (Nat × Bool)) : Option Bool :=
  respond rule (train rule (fun _ => none) lessons) e (allow grants e)

example : outcome .cue coached unfamiliar allGrants = outcome .request coached unfamiliar allGrants := rfl

example : outcome .cue coached changedRequest allGrants = some true ∧
    outcome .request coached changedRequest allGrants = some false := ⟨rfl, rfl⟩

example : outcome .request coached changedRequest audioWithdrawn = none ∧
    allow audioWithdrawn changedRequest true = true := ⟨rfl, rfl⟩

def pooled := coached ++ [⟨changedRequest, some true⟩]

example : outcome .request coached oldAudio allGrants = some false ∧
    outcome .request pooled oldAudio allGrants = some true := ⟨rfl, rfl⟩

def name : Option Bool → String
  | none => "none"
  | some false => "audio"
  | some true => "print"

def row (label : String) (lessons : List Lesson) (e : Encounter)
    (grants : Authorization Nat (Nat × Bool)) : String :=
  let rules := [Rule.recipient, .cue, .credit, .request]
  label ++ "," ++ String.intercalate "|" (rules.map fun rule => name (outcome rule lessons e grants))

def main : IO Unit := do
  IO.println (row "rehearsal" coached oldPrint allGrants)
  IO.println (row "unfamiliar" coached unfamiliar allGrants)
  IO.println (row "revised-request" coached changedRequest allGrants)
  IO.println (row "familiar-new-cue" coached differentCue allGrants)
  IO.println (row "scoped-withdrawal" coached changedRequest audioWithdrawn)
  IO.println (row "missing-clarification" (coached ++ [⟨changedRequest, none⟩]) changedRequest allGrants)
  IO.println (row "conflicting-clarification" pooled changedRequest allGrants)
  IO.println (row "old-convention-after-pooling" pooled oldAudio allGrants)
