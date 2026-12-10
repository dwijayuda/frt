import FRT.Research.SR7Integrated

namespace FRT.Continuation.SR7.Integrated

open FRT.Continuation
open FRT.Continuation.SR6

def materialBatch (c : Config) (s : Material.State) (es : List Event) : Material.State :=
  (es.filter (fun e => !withdrawal e)).foldl (materialStep c)
    ((es.filter withdrawal).foldl (materialStep c) s)

theorem batch_projection_exact (c : Config) (s : State) (es : List Event) :
    (batch c s es).material = materialBatch c s.material es :=
  batch_material_exact c s es

/-- Distinguish the actual current admission check of material effects
from receipt of a proposal. None means not classified by this audit,
not permission, failure or success of a different typed port. -/
def materialAdmission (c : Config) (s : Material.State) : Event → Option Bool
  | .material (.bundle q) => some (Material.allowed c.material s q)
  | .material (.old (.material q)) => some (Lifecycle.Material.allowed c.material.old s.old q)
  | .material (.flow a k inc n) => some (Material.flowReady c.material s a k inc n)
  | _ => none

def auditSteps (c : Config) (s : Material.State) : List Event → List (Option Bool)
  | [] => []
  | e :: es => materialAdmission c s e :: auditSteps c (materialStep c s e) es

def batchAudit (c : Config) (s : Material.State) (es : List Event) : List (Option Bool) :=
  auditSteps c s ((es.filter withdrawal) ++ es.filter (fun e => !withdrawal e))

def receiptView (s : Material.State) (i : Nat) :
    List Material.Key × List Lifecycle.Material.Act :=
  (s.receipts.filterMap (fun r => r.visible i),
    s.old.receipts.filterMap (fun r => r.visible i))

/-- Analyst label, not an actor-visible transcript. Inputs may contain
private fields; the only designated observer component is receiptView.
Time is retained by chronological complete batches, not stutter erasure.
Report knowledge cannot in general be projected to material alone. -/
structure MaterialLabel where
  events : List Event
  audit : List (Option Bool)
  receipts : List Material.Key × List Lifecycle.Material.Act

def materialLabel (c : Config) (s : Material.State) (i : Nat) (es : List Event) :
    MaterialLabel :=
  ⟨es,batchAudit c s es,receiptView (materialBatch c s es) i⟩

theorem material_batch_invariant (c : Config) (s : Material.State)
    (es : List Event) (supply : Nat → Nat) (good : Invariant c (start s) supply) :
    Invariant c (start (materialBatch c s es)) supply := by
  have eq : (batch c (start s) es).material = materialBatch c s es :=
    batch_projection_exact c (start s) es
  rw [← eq]
  exact batch_invariant c (start s) es supply good

/-- The concrete typed integrated batch relation. State invariants remain
admissibility conditions, not assumed for unrelated arbitrary histories. -/
def fullSystem (c : Config) (s0 : State) (supply : Nat → Nat) (i : Nat)
    (initialValid : Invariant c s0 supply) : System State MaterialLabel where
  admitted s := Invariant c s supply
  initial s := s = s0
  initial_admitted s eq := by rw [eq]; exact initialValid
  step s l t := Invariant c s supply ∧ t = batch c s l.events ∧
    l.audit = batchAudit c s.material l.events ∧ l.receipts = receiptView t.material i
  step_admitted s l t h := by
    refine ⟨h.1,?_⟩
    rw [h.2.1]
    exact batch_invariant c s l.events supply h.1

def reducedSystem (c : Config) (s0 : Material.State) (supply : Nat → Nat) (i : Nat)
    (initialValid : Invariant c (start s0) supply) : System Material.State MaterialLabel where
  admitted s := Invariant c (start s) supply
  initial s := s = s0
  initial_admitted s eq := by rw [eq]; exact initialValid
  step s l t := Invariant c (start s) supply ∧ t = materialBatch c s l.events ∧
    l.audit = batchAudit c s l.events ∧ l.receipts = receiptView t i
  step_admitted s l t h := by
    refine ⟨h.1,?_⟩
    rw [h.2.1]
    exact material_batch_invariant c s l.events supply h.1

theorem concrete_batch_projection (c : Config) (s0 : State) (supply : Nat → Nat)
    (i : Nat) (initialValid : Invariant c s0 supply) :
    Projection (fullSystem c s0 supply i initialValid)
      (reducedSystem c s0.material supply i initialValid) State.material := by
  refine ⟨⟨s0,rfl⟩,?_,?_,?_,?_,?_⟩
  · intro s eq
    exact congrArg State.material eq
  · intro t eq
    exact ⟨s0,rfl,eq.symm⟩
  · intro _ good
    exact good
  · intro s l t step
    change Invariant c s supply ∧ t = batch c s l.events ∧
      l.audit = batchAudit c s.material l.events ∧ l.receipts = receiptView t.material i at step
    obtain ⟨valid,eq,audit,view⟩ := step
    refine ⟨valid,?_,audit,view⟩
    rw [eq,batch_projection_exact]
  · intro s l t good step
    change Invariant c (start s.material) supply ∧ t = materialBatch c s.material l.events ∧
      l.audit = batchAudit c s.material l.events ∧ l.receipts = receiptView t i at step
    obtain ⟨_,eq,audit,view⟩ := step
    refine ⟨batch c s l.events,⟨good,rfl,audit,?_⟩,?_⟩
    · rw [batch_projection_exact,← eq]
      exact view
    · rw [batch_projection_exact,← eq]

theorem concrete_batch_trace_equivalence (c : Config) (s0 : State) (supply : Nat → Nat)
    (i : Nat) (initialValid : Invariant c s0 supply) (labels : List MaterialLabel) :
    Trace (fullSystem c s0 supply i initialValid) labels ↔
    Trace (reducedSystem c s0.material supply i initialValid) labels :=
  trace_equivalence (concrete_batch_projection c s0 supply i initialValid) labels

theorem concrete_batch_trace_exists (c : Config) (s0 : State) (supply : Nat → Nat)
    (i : Nat) (initialValid : Invariant c s0 supply) (es : List Event) :
    Trace (fullSystem c s0 supply i initialValid) [materialLabel c s0.material i es] := by
  refine ⟨s0,batch c s0 es,rfl,batch c s0 es,⟨initialValid,rfl,rfl,?_⟩,rfl⟩
  change receiptView (materialBatch c s0.material es) i =
    receiptView (batch c s0 es).material i
  rw [batch_projection_exact]

/-- A permitted report changes the observer's actual record but not the
material projection. Therefore the material projection cannot be silently
reused as a general epistemic or policy projection. -/
theorem visible_report_grows (c : Config) (s : State) (actor : Option Nat)
    (d : SocialNorms.Delivery) (i : Nat) (yes : reportReady c s actor d = true)
    (member : i ∈ d.audience) :
    (observe (deliver c s actor d) i).1.length = (observe s i).1.length + 1 := by
  simp [observe,deliver,yes,SocialNorms.view,SocialNorms.visible,member]

theorem material_projection_loses_record (c : Config) (s : State) (actor : Option Nat)
    (d : SocialNorms.Delivery) (i : Nat) (yes : reportReady c s actor d = true)
    (member : i ∈ d.audience) :
    (deliver c s actor d).material = s.material ∧
      (observe (deliver c s actor d) i).1 ≠ (observe s i).1 := by
  refine ⟨rfl,?_⟩
  intro same
  have grow := visible_report_grows c s actor d i yes member
  rw [same] at grow
  omega

end FRT.Continuation.SR7.Integrated
