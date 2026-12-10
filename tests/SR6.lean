import FRT

open FRT.Continuation
open FRT.Continuation.SR6

namespace SR6Fixture

set_option maxRecDepth 4096

def bit (mask i : Nat) : Bool := mask / 2^i % 2 == 1
def members (mask : Nat) : List Nat := (List.range 10).filter (bit mask)
def maskOf (xs : List Nat) : Nat :=
  (List.range 10).foldl (fun n i => n + if i ∈ xs then 2^i else 0) 0
def bools (f : Nat → Bool) (n : Nat) : Nat :=
  (List.range n).foldl (fun a i => a + if f i then 2^i else 0) 0
def yn (b : Bool) : Nat := if b then 1 else 0

def weights : List (List Int) :=
  [-1,0,1,2].flatMap fun a => [-1,0,1,2].map fun b => [a,b]

def rows : List Motive.Row :=
  [-1,0,1].flatMap fun a => [-1,0,1].flatMap fun b =>
    [0,1,2].flatMap fun cost => [false,true].map fun helped => ⟨[a,b],cost,helped⟩

def domains (mode : Nat) : List (List Int) :=
  if mode == 0 then Motive.product [[-1,0,1],[-1,0,1]]
  else [[-1,-1],[0,0],[1,1]]

def identifiedMask (rs : List Motive.Row) (d : List (List Int)) (k : Nat) : Nat :=
  let found := Motive.identified weights rs d k
  ((weights.zipIdx).foldl (fun n p => n + if p.1 ∈ found then 2^p.2 else 0) 0)

def motives : IO Unit := do
  for (r,i) in rows.zipIdx do
    for (s,j) in rows.zipIdx do
      for mode in List.range 2 do
        for budget in List.range 2 do
          IO.println s!"motive,{i},{j},{mode},{budget},{identifiedMask [r,s] (domains mode) budget}"

def graphs : IO Unit := do
  for edges in List.range 512 do
    for menu in List.range 8 do
      let ns := (List.range 3).filter (bit menu)
      let r : Deliberation.Relation := fun a b => bit edges (a*3+b)
      match Deliberation.report ns r with
      | none => IO.println s!"graph,{edges},{menu},0,0,0"
      | some p => IO.println s!"graph,{edges},{menu},1,{maskOf p.options},{yn p.cycle}"
  for left in List.range 8 do
    for right in List.range 8 do
      let out := Deliberation.commonMenu [left,right] (List.range 3) (fun w a => bit w a)
      IO.println s!"cell,{left},{right},{maskOf (out.getD [])}"

def oldConfig (outside effort : Bool) : Lifecycle.Material.Config where
  catalog := ⟨fun _ => ⟨0,1⟩,[0],fun _ => false⟩
  resources := ⟨fun _ => 5,fun k => 5+k⟩
  demand := fun a => match a with
    | .project _ => [1]
    | _ => [0]
  institutions := fun _ => [7]
  willing := fun _ _ => true
  controllerPermit := fun _ _ => true
  institutionPermit := fun _ _ => true
  keyPermit := fun _ _ => true
  offered := fun _ => true
  access := fun _ => true
  outside := fun _ => outside
  effort := fun _ => effort

def recipients : Nat → List Nat
  | 0 => [1]
  | 1 => [2]
  | 2 => [1,2]
  | _ => [1,2,3]

def demands : Nat → List Nat
  | 0 => [0]
  | 1 => [1]
  | 2 => [0,0,1]
  | _ => [0,1,1]

def spec (kind : Nat) : Material.Template :=
  ⟨1,0,recipients kind,if kind == 3 then [4] else [],[0,1,2,3,4,8,9],
    [1,2,9],[7],[0,8],demands kind⟩

def config (willing flags : Nat) (outside effort : Bool) : Material.Config where
  old := oldConfig outside effort
  lookup := fun n => if n < 4 then some (spec n) else none
  knownAgent := fun i => i < 10
  knownResource := fun k => k < 2
  structural := fun _ _ => bit flags 0
  willing := fun _ i _ => bit willing i
  controllerPermit := fun _ _ i => bit flags (if i == 5 then 3 else 4)
  institutionPermit := fun _ _ _ => bit flags 5
  keyPermit := fun _ _ k => bit flags (if k == 0 then 6 else 7)
  offered := fun _ _ => bit flags 1
  access := fun _ _ => bit flags 2

def start (s0 s1 active grant : Nat) (own : Bool) : Material.State :=
  ⟨⟨⟨⟨fun slot => if slot == 0 then ⟨0,some true,false,false⟩
          else RelationshipEpisodes.initial,
       ⟨fun _ _ _ => false,fun _ => []⟩,fun _ => true,
       ResourceAllocation.initial (fun k => if k == 0 then s0 else if k == 1 then s1 else 0),
       fun _ => 0⟩,
     ⟨bit active,fun i k => k == (0,1) && i < 2⟩⟩,
    fun _ k => if k == (2,1) then own else true,
    fun _ => false,[]⟩,
   fun i _ => bit grant i,[],
   [⟨0,[2],(8,1),17,0,3,true,.openClaim⟩]⟩

def request (kind claim variant : Nat) : Material.Request :=
  let k := (kind,if variant == 4 then 0 else 1)
  ⟨if variant == 1 then none else if variant == 2 then some 8 else if variant == 3 then some 1 else some 0,
   k,if variant == 5 then (kind,0) else k,
   if variant == 6 then (members claim).reverse
   else if variant == 7 then members claim ++ members claim else members claim⟩

def project (s : Material.State) : String :=
  let book := s.old.life.core.book
  let l := s.old.life.core.episodes 0
  let phase := match l.phase with
    | none => 0
    | some false => 1
    | some true => 2
  let recCode := s.receipts.foldl (fun v r => v*5+r.action.1+1) 0
  let oldCode := s.old.receipts.foldl (fun v r => v*5+(match r.action with
    | .contact _ _ => 1
    | .duty _ => 2
    | .support _ => 3
    | .project _ => 4)) 0
  s!"{book.remaining 0},{book.remaining 1},{book.used 0},{book.used 1},{bools s.old.delivered 4},{s.old.life.core.projects 1},{s.old.life.core.projects 2},{recCode},{oldCode},{(Material.observe s 8).length},{(Material.observe s 9).length},{yn (s.grants 1 (0,1))},{yn (s.grants 2 (1,1))},{phase},{l.closedThrough},{yn (s.old.independent 1 (2,1))},{s.commitments.length}"

def guardRow (kind claim variant active grant willing flags s0 s1 : Nat) : IO Unit := do
  let c := config willing flags false true
  let s := start s0 s1 active grant true
  let q := request kind claim variant
  let t := Material.attempt c s q
  IO.println s!"guard,{kind},{claim},{variant},{active},{grant},{willing},{flags},{s0},{s1},{yn (Material.allowed c s q)},{project t}"

def guards : IO Unit := do
  -- All three lower-agent masks with distinct active, grant and willingness
  -- conditions; all other catalog agents are active and granted.
  for kind in List.range 3 do
    for claim in List.range 8 do
      for active in List.range 8 do
        for grant in List.range 8 do
          for willing in List.range 8 do
            for stock in List.range 3 do
              guardRow kind claim 0 (1016+active) (1016+grant) (1016+willing) 255 stock 1
  -- All guard types and resource keys, including 3 direct recipients,
  -- extra rights-holder, observers, stale incarnation and unknown template.
  for kind in List.range 5 do
    let required := maskOf (spec kind).principals
    for variant in List.range 8 do
      for claim in [required,required-2,required+256,0] do
        guardRow kind claim variant 1023 1023 1023 255 3 3
    for flags in [255,0,254,253,251,247,239,223,191,127,231,63] do
      for s0 in List.range 4 do
        for s1 in List.range 3 do
          guardRow kind required 0 1023 1023 1023 flags s0 s1
    for i in List.range 10 do
      guardRow kind required 0 (1023-2^i) 1023 1023 255 3 3
      guardRow kind required 0 1023 (1023-2^i) 1023 255 3 3
      guardRow kind required 0 1023 1023 (1023-2^i) 255 3 3

def bundle (kind : Nat) : Material.Event :=
  .bundle (request kind (maskOf (spec kind).principals) 0)

def oldRequest (a : Lifecycle.Material.Act) (who : Nat) : Lifecycle.Material.Request :=
  ⟨some who,a,Lifecycle.Material.scope a,
    Lifecycle.Material.participants (oldConfig false true).catalog a⟩

def event : Nat → Material.Event
  | 0 => bundle 0
  | 1 => bundle 1
  | 2 => bundle 2
  | 3 => .revoke (some 1) (0,1)
  | 4 => .revoke (some 2) (1,1)
  | 5 => .revoke (some 8) (0,1)
  | 6 => .revoke (some 2) (1,0)
  | 7 => .old (.material (oldRequest (.project 1) 1))
  | 8 => .old (.episode 0 ⟨some 0,[],.close 1⟩)
  | 9 => .old (.material (oldRequest (.duty 0) 0))
  | 10 => .old (.material (oldRequest (.contact 0 1) 0))
  | 11 => .old (.material (oldRequest (.support 0) 0))
  | 12 => .offer (request 0 3 0)
  | 13 => .abstain
  | 14 => .old (.independentRevoke (some 1) (.project 1))
  | _ => bundle 3

def permit : Material.Permit := fun _ _ => true

def historyRow (s0 s1 grant : Nat) (own outside effort : Bool) (a b d : Nat) : IO Unit := do
  let c := config 1023 255 outside effort
  let s := start s0 s1 1023 grant own
  let t := Material.batch c permit s [event a,event b,event d]
  IO.println s!"batch,{s0},{s1},{grant},{yn own},{yn outside},{yn effort},{a},{b},{d},{project t}"

def histories : IO Unit := do
  for s0 in List.range 3 do
    for s1 in List.range 2 do
      for grant in [1023,1021,1019,1017] do
        for own in [false,true] do
          for a in List.range 8 do
            for b in List.range 8 do
              for d in List.range 8 do
                historyRow s0 s1 grant own false true a b d
  -- Mixed old/new events, close/revoke priorities, direct independent
  -- projects, offers and abstention. Exhaust triples over a reviewed alphabet
  -- at representative stocks; targeted outside/effort/own alternatives.
  for a in List.range 16 do
    for b in List.range 16 do
      for d in List.range 16 do
        historyRow 2 2 1023 true true true a b d
  for own in [false,true] do
    for outside in [false,true] do
      for effort in [false,true] do
        historyRow 2 2 1023 own outside effort 0 7 7
        historyRow 2 2 1023 own outside effort 12 7 13

def special : IO Unit := do
  let rs : List Motive.Row := [⟨[1,0,0],1,true⟩,⟨[0,1,1],0,false⟩]
  let grid : List (List Int) := [[2,0,0],[0,1,1],[0,0,0],[2,0]]
  let found := Motive.identified grid rs [[0,0],[1,-1]] 0
  IO.println s!"special,three,{found.length}"
  IO.println s!"special,empty-domain,{(Motive.identified grid [] [] 0).length}"
  IO.println s!"special,empty-records,{(Motive.identified grid [] [[]] 0).length}"
  IO.println s!"special,bad-nuisance,{(Motive.identified grid rs [[0]] 1).length}"
  let obs : Motive.Observation := ⟨[1,0],1,some false,true,true,false,true⟩
  IO.println s!"special,blocked-label,{yn obs.validated.isSome}"
  IO.println s!"special,missing-label,{yn ({obs with eligible := true, recorded := none}).validated.isSome}"
  IO.println s!"special,empty-cell,{yn (Deliberation.commonMenu ([] : List Nat) [0] (fun _ _ => true)).isSome}"
  IO.println s!"special,empty-views,{yn (Deliberation.warranted ([] : List (Nat × Nat)) (0,0) (fun _ _ => true))}"
  IO.println s!"special,disagree-views,{yn (Deliberation.warranted [(0,0),(0,1)] (0,0) (fun _ v => v == 0))}"
  IO.println s!"special,dependent-views,{yn (Deliberation.warranted [(0,0),(1,1)] (0,0) (fun h v => h == v))}"

def main : IO Unit := do
  IO.println "sr6-v1"
  motives
  graphs
  guards
  histories
  special

end SR6Fixture

def main := SR6Fixture.main
