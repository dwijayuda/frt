import FRT

open FRT.Continuation FRT.Continuation.PortableCapability

inductive Skill where
  | editing | sound | layout | recorder
  deriving DecidableEq, BEq

open Skill

def allSkills : List Skill := [editing, sound, layout, recorder]
def audio : List Skill := [editing, sound]
def printSkills : List Skill := [editing, layout]
def recorderSkills : List Skill := [recorder]

def needs (skills : List Skill) (skill : Skill) : Bool := skills.contains skill

def menu : PracticeMenu Skill :=
  ⟨allSkills, fun _ => false, fun _ => true, fun
    | editing | recorder => 2
    | sound | layout => 1⟩

def projects : List (List (Skill → Bool)) :=
  [[needs audio, needs recorderSkills], [needs printSkills]]

def fitsProjects (practice : PracticeMenu Skill) (budget : Nat)
    (groups : List (List (Skill → Bool))) : Bool :=
  (methodSelections groups).any (fits practice budget)

example : fitsProjects menu 2 [[needs audio, needs recorderSkills]] = true ∧
    fitsProjects menu 3 [[needs printSkills]] = true ∧
    fitsProjects menu 3 projects = false ∧ fitsProjects menu 4 projects = true :=
  ⟨rfl, rfl, rfl, rfl⟩

example : fits menu 4 [needs recorderSkills, needs printSkills] = false ∧
    fits menu 4 [needs audio, needs printSkills] = true ∧
    fits menu 4 [needs recorderSkills, needs audio, needs printSkills] = false :=
  ⟨rfl, rfl, rfl⟩

example : CanPrepare menu 4 [needs audio, needs printSkills] := by
  apply (fits_iff _ _ _ (fun skill _ => ?_)).mp rfl
  cases skill <;> simp [menu, allSkills]

def incompleteMenu := {menu with catalog := []}

example : fits incompleteMenu 0 [needs audio] = true ∧
    ¬ CanPrepare incompleteMenu 0 [needs audio] := by
  refine ⟨rfl, fun preparation => ?_⟩
  have missing : Missing incompleteMenu.possessed [needs audio] editing :=
    ⟨rfl, needs audio, List.mem_cons_self, rfl⟩
  have impossible := ((canPrepare_iff _ _ _).mp preparation).1 editing missing
  exact List.not_mem_nil impossible.1

def grant : Authorization Bool Nat := ⟨fun _ => true, fun _ _ => true⟩

def jointAudio : Route Bool Nat Skill := ⟨[false, true], 0, []⟩
def soloAudio : Route Bool Nat Skill := ⟨[false], 2, audio⟩
def soloPrint : Route Bool Nat Skill := ⟨[false], 3, printSkills⟩
def jointPrint : Route Bool Nat Skill := ⟨[false, true], 1, []⟩

def routes := [jointAudio, soloAudio, soloPrint, jointPrint]

def routeProfile (auth : Authorization Bool Nat) (owned : List Skill) : List Bool :=
  routes.map (runnable auth (needs owned))

def learnerEndsCollaboration := (grant.revoke false 0).revoke false 1

def laterProjects (auth : Authorization Bool Nat) : List (Scenario Bool Nat Skill) :=
  [(auth, [jointAudio, soloAudio, {soloAudio with skills := recorderSkills}]),
    (auth, [jointPrint, soloPrint])]

def fitsLater (budget : Nat) (scenarios : List (Scenario Bool Nat Skill)) : Bool :=
  fitsProjects menu budget (scenarios.map permittedMethods)

example : routeProfile grant [] = [true, false, false, true] ∧
    routeProfile (grant.exit true) [] = [false, false, false, false] ∧
    routeProfile (grant.exit true) [editing, sound, layout] = [false, true, true, false] :=
  ⟨rfl, rfl, rfl⟩

example : routeProfile (grant.revoke true 0) [editing, sound, layout] =
    [false, true, true, true] := rfl

example : routeProfile learnerEndsCollaboration [editing, sound, layout] =
    [false, true, true, false] := rfl

example : fitsLater 0 (laterProjects grant) = true ∧
    fitsLater 3 (laterProjects learnerEndsCollaboration) = false ∧
    fitsLater 4 (laterProjects learnerEndsCollaboration) = true :=
  ⟨rfl, rfl, rfl⟩

def bits (values : List Bool) : String :=
  String.join (values.map fun value => if value then "1" else "0")

def budgetProfile (practice : PracticeMenu Skill) (groups : List (List (Skill → Bool))) : String :=
  bits ((List.range 7).map fun budget => fitsProjects practice budget groups)

def main : IO Unit := do
  IO.println ("audio," ++ budgetProfile menu [[needs audio, needs recorderSkills]])
  IO.println ("print," ++ budgetProfile menu [[needs printSkills]])
  IO.println ("both," ++ budgetProfile menu projects)
  IO.println ("cheapest-first," ++ budgetProfile menu [[needs recorderSkills], [needs printSkills]])
  IO.println ("already-editing," ++ budgetProfile {menu with possessed := needs [editing]} projects)
  IO.println ("layout-unoffered," ++
    budgetProfile {menu with offered := fun skill => skill != layout} projects)
  IO.println ("empty-method-menu," ++ budgetProfile menu [[]])
  IO.println ("empty-project-list," ++ budgetProfile menu [])
  IO.println ("delegated-before," ++ bits (routeProfile grant []))
  IO.println ("delegated-after," ++ bits (routeProfile (grant.exit true) []))
  IO.println ("practiced-after," ++ bits (routeProfile (grant.exit true) [editing, sound, layout]))
  IO.println ("scoped-withdrawal," ++ bits (routeProfile (grant.revoke true 0) [editing, sound, layout]))
  IO.println ("learner-ends-collaboration," ++
    bits (routeProfile learnerEndsCollaboration [editing, sound, layout]))
  IO.println ("cost-with-continuing-grants," ++
    budgetProfile menu ((laterProjects grant).map permittedMethods))
  IO.println ("cost-after-learner-closes," ++
    budgetProfile menu ((laterProjects learnerEndsCollaboration).map permittedMethods))
