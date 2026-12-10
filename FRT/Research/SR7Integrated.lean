import FRT.Research.SR6Menus
import FRT.Research.SocialNorms
import FRT.Research.SR7Composition

namespace FRT.Continuation.SR7.Integrated

open FRT.Continuation
open FRT.Continuation.SR6

/-- One authoritative material state. NormState is reconstructed as a view,
not stored as a second writable resource book. Provenance and private
endorsement have distinct write owners. -/
structure State where
  material : Material.State
  log : List SocialNorms.Delivery
  endorsement : Nat → SocialNorms.Topic → Option Bool

def start (s : Material.State) : State := ⟨s,[],fun _ _ => none⟩

structure Config where
  material : Material.Config
  rolePermit : Material.Permit
  knownOrigin : Nat → Bool
  /-- Trusted provenance, revision, topic and audience contract on current
  authoritative material state. It is not inferred from a request. -/
  reportPermit : Material.State → SocialNorms.Delivery → Bool

def normView (s : State) : SocialNorms.NormState Nat Nat Material.Key Material.Key Nat :=
  ⟨Material.view s.material,s.endorsement,s.log⟩

def observe (s : State) (i : Nat) :
    List SocialNorms.Payload × List Material.Key × List Lifecycle.Material.Act :=
  (SocialNorms.view i s.log,
    s.material.receipts.filterMap (fun r => r.visible i),
    s.material.old.receipts.filterMap (fun r => r.visible i))

def reportReady (c : Config) (s : State) (actor : Option Nat) (d : SocialNorms.Delivery) : Bool :=
  (actor == some d.relay) && c.material.knownAgent d.relay &&
  d.audience.all c.material.knownAgent && d.payload.origin.any c.knownOrigin &&
  c.reportPermit s.material d

def deliver (c : Config) (s : State) (actor : Option Nat) (d : SocialNorms.Delivery) : State :=
  {s with log := if reportReady c s actor d then d :: s.log else s.log}

def endorse (c : Config) (s : State) (actor : Option Nat) (owner : Nat)
    (topic : SocialNorms.Topic) (value : Option Bool) : State :=
  {s with endorsement := if c.material.knownAgent owner then
    (SocialNorms.endorse (normView s) actor owner topic value).endorsement else s.endorsement}

set_option genCtorIdx false in
inductive Event where
  | material (event : Material.Event)
  | grant (actor : Option Nat) (scope : Material.Key)
  | report (actor : Option Nat) (delivery : SocialNorms.Delivery)
  | endorse (actor : Option Nat) (owner : Nat) (topic : SocialNorms.Topic) (value : Option Bool)

/-- Ownership by typed event, never by a caller-provided write set.
All resource effects are serialized through the one inherited book. -/
def withdrawal : Event → Bool
  | .material e => Material.withdrawal e
  | _ => false

def materialStep (c : Config) (s : Material.State) : Event → Material.State
  | .material e => Material.execute c.material c.rolePermit s e
  | .grant actor scope => Material.control c.material s actor scope true
  | .report _ _ => s
  | .endorse _ _ _ _ => s

def execute (c : Config) (s : State) : Event → State
  | .material e => {s with material := Material.execute c.material c.rolePermit s.material e}
  | .grant actor scope => {s with material := Material.control c.material s.material actor scope true}
  | .report actor d => deliver c s actor d
  | .endorse actor owner topic value => endorse c s actor owner topic value

def batch (c : Config) (s : State) (es : List Event) : State :=
  (es.filter (fun e => !withdrawal e)).foldl (execute c)
    ((es.filter withdrawal).foldl (execute c) s)

theorem material_exact (c : Config) (s : State) (e : Event) :
    (execute c s e).material = materialStep c s.material e := by
  cases e <;> rfl

theorem fold_material_exact (c : Config) (s : State) (es : List Event) :
    (es.foldl (execute c) s).material = es.foldl (materialStep c) s.material := by
  induction es generalizing s with
  | nil => rfl
  | cons e es ih =>
    simp only [List.foldl_cons]
    rw [ih,material_exact]

theorem batch_material_exact (c : Config) (s : State) (es : List Event) :
    (batch c s es).material =
      (es.filter (fun e => !withdrawal e)).foldl (materialStep c)
        ((es.filter withdrawal).foldl (materialStep c) s.material) := by
  unfold batch
  rw [fold_material_exact,fold_material_exact]

theorem legacy_exact (c : Config) (s : State) (e : Lifecycle.Material.BatchEvent) :
    (execute c s (.material (.old e))).material.old =
      Lifecycle.Material.execute c.material.old c.rolePermit s.material.old e :=
  rfl

theorem report_denied (c : Config) (s : State) (actor : Option Nat) (d : SocialNorms.Delivery)
    (denied : reportReady c s actor d = false) : deliver c s actor d = s := by
  cases s
  simp [deliver,denied]

theorem report_hidden (c : Config) (s : State) (actor : Option Nat) (d : SocialNorms.Delivery)
    (outside : i ∉ d.audience) : observe (deliver c s actor d) i = observe s i := by
  by_cases ok : reportReady c s actor d = true
  · simp [observe,deliver,ok,SocialNorms.hidden_delivery i d s.log outside]
  · simp [observe,deliver,ok]

theorem report_no_authority (c : Config) (s : State) (actor : Option Nat)
    (d : SocialNorms.Delivery) : (deliver c s actor d).material = s.material := rfl

theorem endorsement_private (c : Config) (s : State) (actor : Option Nat) (owner : Nat)
    (topic : SocialNorms.Topic) (value : Option Bool) (i : Nat) :
    observe (endorse c s actor owner topic value) i = observe s i := rfl

theorem endorsement_no_authority (c : Config) (s : State) (actor : Option Nat) (owner : Nat)
    (topic : SocialNorms.Topic) (value : Option Bool) :
    (endorse c s actor owner topic value).material = s.material := rfl

theorem denied_bundle_after_report (c : Config) (s : State) (actor : Option Nat)
    (d : SocialNorms.Delivery) (q : Material.Request)
    (denied : Material.allowed c.material s.material q = false) :
    execute c (deliver c s actor d) (.material (.bundle q)) = deliver c s actor d := by
  simp [execute,Material.execute,Material.denied_stutters c.material s.material q denied,deliver]

theorem revoke_independent_of_report (c : Config) (s : State) (actor : Option Nat)
    (d : SocialNorms.Delivery) (k : Material.Key) (i : Nat)
    (known : Material.known c.material k = true)
    (member : i ∈ (Material.footprint c.material k).required) :
    (execute c (deliver c s actor d) (.material (.revoke (some i) k))).material.grants i k =
      false := Material.owner_revoke c.material s.material k i known member

theorem mixed_revoke_recheck (c : Config) (s : State) (q : Material.Request)
    (actor : Option Nat) (d : SocialNorms.Delivery) (i : Nat)
    (known : Material.known c.material q.action = true)
    (member : i ∈ (Material.footprint c.material q.action).required) :
    (batch c s [.material (.bundle q),.report actor d,.material (.revoke (some i) q.action)]).material =
      Material.control c.material s.material (some i) q.action false := by
  change Material.attempt c.material
    (Material.control c.material s.material (some i) q.action false) q = _
  -- In this order the bundle follows withdrawal, and the report frames material.
  exact Material.grant_blocks c.material _ q i member
    (Material.owner_revoke c.material s.material q.action i known member)

def Invariant (c : Config) (s : State) (supply : Nat → Nat) : Prop :=
  s.material.old.life.core.book.Balanced supply ∧
  Lifecycle.ExclusiveOK c.material.old.catalog s.material.old.life.core

theorem step_invariant (c : Config) (s : State) (e : Event) (supply : Nat → Nat)
    (good : Invariant c s supply) : Invariant c (execute c s e) supply := by
  cases e with
  | material e =>
    exact ⟨Material.execute_balanced c.material c.rolePermit s.material e supply good.1,
      Material.execute_exclusive c.material c.rolePermit s.material e good.2⟩
  | grant a k =>
    change (Material.control c.material s.material a k true).old.life.core.book.Balanced supply ∧
      Lifecycle.ExclusiveOK c.material.old.catalog
        (Material.control c.material s.material a k true).old.life.core
    rw [Material.control_old_frame]
    exact good
  | report _ _ => exact good
  | endorse _ _ _ _ => exact good

theorem fold_invariant (c : Config) (s : State) (es : List Event) (supply : Nat → Nat)
    (good : Invariant c s supply) : Invariant c (es.foldl (execute c) s) supply := by
  induction es generalizing s with
  | nil => exact good
  | cons e es ih => exact ih (execute c s e) (step_invariant c s e supply good)

theorem batch_invariant (c : Config) (s : State) (es : List Event) (supply : Nat → Nat)
    (good : Invariant c s supply) : Invariant c (batch c s es) supply :=
  fold_invariant c _ _ supply (fold_invariant c s _ supply good)

/-- Deliberation has read-only access to the actual currently checked menu.
A reported menu is not a grant, and this function performs no act. -/
def menu (c : Config) (s : State) (offered : List Nat)
    (lookup : Nat → Option Deliberation.Choice) : List Nat :=
  Deliberation.actualMenu c.material s.material offered lookup

theorem menu_exact (c : Config) (s : State) (offered : List Nat)
    (lookup : Nat → Option Deliberation.Choice) (a : Nat) :
    a ∈ menu c s offered lookup ↔
      a ∈ offered ∧ ∃ q, lookup a = some q ∧ Deliberation.actualEligible c.material s.material q = true :=
  Deliberation.actual_menu_exact c.material s.material offered lookup a

end FRT.Continuation.SR7.Integrated
