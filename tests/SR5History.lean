import FRT
open FRT.Continuation FRT.Continuation.RelationshipEpisodes
open FRT.Continuation.Lifecycle
open FRT.Continuation.Lifecycle.Material

namespace SR5History

def bit (n i : Nat) : Bool := n / 2^i % 2 == 1

def catalog (mask : Nat) : Lifecycle.Catalog :=
  ⟨fun slot => if slot == 0 then ⟨0,1⟩ else ⟨1,2⟩,[0,1],fun i => bit mask i⟩

def cfg (mask flags : Nat) : Material.Config where
  catalog := catalog mask
  resources := ⟨fun _ => 4,fun _ => 3⟩
  demand := fun _ => [0]
  institutions := fun _ => [4]
  willing := fun _ _ => true
  controllerPermit := fun _ _ => true
  institutionPermit := fun _ _ => true
  keyPermit := fun _ _ => true
  offered := fun _ => true
  access := fun _ => true
  outside := fun _ => bit flags 0
  effort := fun _ => bit flags 1

def permit (i : Nat) (_ : SocialRoles.Edit Nat Nat Nat) : Bool := i == 0

def start (stock : Nat) : Material.State :=
  ⟨⟨⟨fun _ => RelationshipEpisodes.initial,
      ⟨fun role a b => role == 1 && a == 0 && b == 2,fun _ => []⟩,
      fun slot => slot == 0,
      ResourceAllocation.initial (fun k => if k == 0 then stock else 0),
      fun _ => 0⟩,freshAuth (fun _ => true)⟩,
    fun i k => if k.1 == 2 then i == k.2 else
      decide (k.2 < 2) && decide (i ∈ ((catalog 0).pair k.2).members),
    fun _ => false,[]⟩

def episode (c : Material.Config) (slot : Nat) (e : Event)
    (actor : Nat) : BatchEvent :=
  .episode slot ⟨some actor,(c.catalog.pair slot).members,e⟩

def request (c : Material.Config) (a : Act) (who : Nat) : Material.Request :=
  ⟨some who,a,scope a,participants c.catalog a⟩

def ready (c : Material.Config) (s : Material.State) (slot : Nat) : Material.State :=
  let p := c.catalog.pair slot
  let s := controlEpisode c s (some p.left) (slot,1) true
  let s := controlEpisode c s (some p.right) (slot,1) true
  let s := execute c permit s (episode c slot (.propose 1) p.left)
  let s := execute c permit s (episode c slot (.approve 1 true) p.left)
  execute c permit s (episode c slot (.approve 1 false) p.right)

def initialState (c : Material.Config) (stock order : Nat) : Material.State :=
  let s := ready c (ready c (start stock) 0) 1
  let first := order
  let second := 1-order
  let s := execute c permit s (episode c first (.form 1) (c.catalog.pair first).left)
  execute c permit s (episode c second (.form 1) (c.catalog.pair second).left)

def ops (c : Material.Config) : List BatchEvent :=
  [episode c 0 (.close 1) 0,
   episode c 1 (.close 1) 2,
   .episodeRevoke (some 1) (0,1),
   .episodeRevoke (some 1) (1,1),
   episode c 0 (.form 1) 0,
   episode c 1 (.form 1) 1,
   episode c 0 (.propose 2) 0,
   .material (request c (.contact 0 1) 0),
   .material (request c (.contact 1 1) 1),
   .material (request c (.duty 0) 0),
   .material (request c (.support 0) 0),
   .material (request c (.project 1) 1),
   .independentRevoke (some 1) (.support 0),
   .independentRevoke (some 1) (.project 1),
   .role (some 0) (.tie 2 0 2 true),
   .role (some 2) (.tie 1 0 2 false),
   episode c 2 (.propose 1) 1,
   .episodeRevoke (some 1) (2,1),
   .independentRevoke (some 1) (.duty 2),
   episode c 0 (.close 1) 2,
   .episodeRevoke (some 1) (0,2),
   .material ⟨some 0,.contact 0 1,.inl (0,1),[0,1,2]⟩,
   .material ⟨some 0,.contact 0 1,.inr (0,0),[0,1]⟩,
   .material (request c (.contact 2 1) 1)]

def ledgerFields (l : Ledger) : List Nat :=
  [l.closedThrough,(match l.phase with | none => 0 | some false => 1 | some true => 2),
    l.leftGrant.toNat,l.rightGrant.toNat]

def fields (c : Material.Config) (s : Material.State) : List Nat :=
  ((List.range 3).flatMap fun k => ledgerFields (s.life.core.episodes k)) ++
  ((List.range 3).flatMap fun i => (List.range 3).flatMap fun slot =>
    [1,2,3].map fun id => (s.life.auth.granted i (slot,id)).toNat) ++
  ((List.range 3).flatMap fun i => (List.range 3).flatMap fun kind =>
    (List.range 3).map fun slot => (s.independent i (kind,slot)).toNat) ++
  [s.life.core.book.remaining 0,s.life.core.book.used 0,s.receipts.length,
   (s.delivered 1).toNat,s.life.core.projects 1,
   (s.life.core.network.ties 1 0 2).toNat,(s.life.core.network.ties 2 0 2).toNat,
   (s.life.core.duties 0).toNat,(portableReady c s 1).toNat]

def output (prefixFields : List Nat) (c : Material.Config) (s : Material.State) : IO Unit :=
  IO.println (String.intercalate "," ((prefixFields ++ fields c s).map toString))

def main : IO Unit := do
  for mask in List.range 4 do
    for stock in List.range 3 do
      for flags in List.range 4 do
        for order in List.range 2 do
          let c := cfg mask flags
          let s := initialState c stock order
          let events := ops c
          for i in List.range events.length do
            let x := events[i]?.getD (.episodeRevoke none (0,0))
            let t := execute c permit s x
            output [mask,stock,flags,order,0,i,0] c t
            for j in List.range events.length do
              let y := events[j]?.getD (.episodeRevoke none (0,0))
              output [mask,stock,flags,order,1,i,j] c (execute c permit t y)
              output [mask,stock,flags,order,2,i,j] c (runBatch c permit s [x,y])
          -- Explicit fresh/unknown grants and stale grant after closure.
          let u := controlEpisode c s (some 1) (2,1) true
          output [mask,stock,flags,order,3,0,0] c
            (controlIndependent c u (some 1) (.support 2) true)
          let closed := execute c permit s (episode c 0 (.close 1) 0)
          let stale := controlEpisode c closed (some 0) (0,1) true
          let fresh := controlEpisode c stale (some 0) (0,2) true
          let renewed := controlEpisode c fresh (some 1) (0,2) true
          let proposed := execute c permit renewed (episode c 0 (.propose 2) 0)
          let one := execute c permit proposed (episode c 0 (.approve 2 true) 0)
          let two := execute c permit one (episode c 0 (.approve 2 false) 1)
          let reopened := execute c permit two (episode c 0 (.form 2) 0)
          output [mask,stock,flags,order,3,1,0] c reopened
          output [mask,stock,flags,order,3,2,0] c u
          output [mask,stock,flags,order,3,3,0] c stale
          output [mask,stock,flags,order,3,4,0] c
            (execute c permit fresh (episode c 0 (.propose 2) 0))
          output [mask,stock,flags,order,3,5,0] c
            (controlEpisode c s (some 2) (0,1) false)
          let idle := controlEpisode c
            (controlEpisode c (start stock) (some 0) (0,1) true) (some 1) (0,1) true
          let propEvent := episode c 0 (.propose 1) 0
          let revEvent := BatchEvent.episodeRevoke (some 1) (0,1)
          let justProposed := execute c permit idle propEvent
          output [mask,stock,flags,order,3,6,0] c (execute c permit justProposed revEvent)
          output [mask,stock,flags,order,3,7,0] c (runBatch c permit idle [propEvent,revEvent])
          let pending := ready c (start stock) 0
          output [mask,stock,flags,order,3,8,0] c
            (runBatch c permit pending [episode c 0 (.form 1) 0,revEvent])
          output [mask,stock,flags,order,3,9,0] c (submit c s none)
          output [mask,stock,flags,order,3,10,0] c
            (attempt c reopened (request c (.contact 0 1) 0))
          let supportEvent := BatchEvent.material (request c (.support 0) 0)
          let projectEvent := BatchEvent.material (request c (.project 1) 1)
          let closeEvent := episode c 0 (.close 1) 0
          output [mask,stock,flags,order,3,11,0] c
            (runBatch c permit s [supportEvent,projectEvent,closeEvent])
          output [mask,stock,flags,order,3,12,0] c
            (runBatch c permit s [supportEvent,projectEvent,.independentRevoke (some 1) (.support 0),closeEvent])
          output [mask,stock,flags,order,3,13,0] c
            (execute c permit s (episode c 2 (.close 1) 1))
          output [mask,stock,flags,order,3,14,0] c
            (execute c permit justProposed (episode c 0 (.approve 1 true) 1))

end SR5History

def main := SR5History.main
