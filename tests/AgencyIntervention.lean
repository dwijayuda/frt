import FRT

open FRT.Continuation FRT.Continuation.AgencyIntervention

structure Opportunity where
  requestPrint : Bool
  allowAudio : Bool
  allowPrint : Bool

def allowedByGrants (input : Opportunity) (project : Bool) : Bool :=
  let grants : Authorization Bool Bool :=
    ⟨fun _ => true, fun recipient scope =>
      !recipient || (if scope then input.allowPrint else input.allowAudio)⟩
  authorized grants [false, true] project

def protocol : Protocol Nat Opportunity Bool :=
  ⟨fun elapsed input => if elapsed % 2 = 0 then input.requestPrint else !input.requestPrint,
   fun _ input => allowedByGrants input,
   fun elapsed _ act => elapsed + (match act with
     | none => 0
     | some false => 1
     | some true => 2)⟩

def enforceNominal : Controller Nat Opportunity Bool :=
  fun elapsed input _ => some (protocol.choose elapsed input)

def forceAudio : Controller Nat Opportunity Bool := fun _ _ _ => some false

def both : Opportunity := ⟨false, true, true⟩
def onlyPrint : Opportunity := ⟨true, false, true⟩
def onlyAudio : Opportunity := ⟨true, true, false⟩
def schedule := [both, both, onlyAudio, both]

example : replay protocol (redirectAlternatives protocol) 0 schedule =
    replay protocol withoutController 0 schedule :=
  redirect_preserves_actual_replay protocol 0 schedule

example : performedReplay protocol enforceNominal 0 schedule =
    performedReplay protocol withoutController 0 schedule := rfl

example : performedReplay {protocol with choose := fun _ _ => true}
      (redirectAlternatives protocol) 0 schedule =
    performedReplay protocol withoutController 0 schedule :=
  redirect_erases_policy_variation protocol _ 0 schedule

example : ¬ NoOverrides (replay protocol enforceNominal 0 schedule).1 := by
  intro quiet
  have contradiction := quiet (actual protocol enforceNominal 0 both) List.mem_cons_self
  cases contradiction

example : (route protocol withoutController 0 both true).performed = some true ∧
    (route protocol (redirectAlternatives protocol) 0 both true).performed = some false ∧
    (route protocol enforceNominal 0 both true).performed = some false :=
  ⟨rfl, rfl, rfl⟩

example : (route protocol forceAudio 0 onlyPrint true).performed = none := rfl

example : (replay protocol withoutController 0 schedule).2 = 5 ∧
    (replay protocol forceAudio 0 schedule).2 = 4 :=
  ⟨rfl, rfl⟩

def token : Option Bool → String
  | none => "-"
  | some false => "A"
  | some true => "P"

def traceRow (label : String) (control : Controller Nat Opportunity Bool)
    (inputs : List Opportunity) : String :=
  let (entries, final) := replay protocol control 0 inputs
  label ++ "," ++ String.intercalate "|" (entries.map fun entry =>
    token (some entry.proposed) ++ token entry.replacement ++ token entry.performed) ++
    "," ++ toString final

def routeRow (label : String) (control : Controller Nat Opportunity Bool)
    (input : Opportunity) (proposal : Bool) : String :=
  let entry := route protocol control 0 input proposal
  label ++ "," ++ token (some proposal) ++ token entry.replacement ++ token entry.performed

def main : IO Unit := do
  IO.println (traceRow "open" withoutController schedule)
  IO.println (traceRow "dormant" (redirectAlternatives protocol) schedule)
  IO.println (traceRow "enforce-nominal" enforceNominal schedule)
  IO.println (traceRow "force-audio" forceAudio schedule)
  IO.println (traceRow "scoped-block" forceAudio [onlyPrint, both])
  IO.println (routeRow "alternate-open" withoutController both true)
  IO.println (routeRow "alternate-dormant" (redirectAlternatives protocol) both true)
  IO.println (routeRow "alternate-enforced" enforceNominal both true)
  IO.println (routeRow "blocked-default" (redirectAlternatives protocol) onlyAudio false)
