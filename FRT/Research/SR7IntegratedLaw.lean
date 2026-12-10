import FRT.Research.SR7AuthorizedPrefix

namespace FRT.Continuation.SR7.Integrated

open FRT.Continuation
open FRT.Continuation.SR6

set_option genCtorIdx false in
/-- Local proposals carry no caller-supplied authenticated actor. The trusted
actor slot supplies identity; the actual interpreter still checks willingness,
required principals, exact scope, controller and institutional permissions,
and capacity. Submission is not successful material execution. -/
inductive Command where
  | bundle (key scope : Material.Key) (claimed : List Nat)
  | grant (key : Material.Key)
  | revoke (key : Material.Key)
  | abstain

def Command.event (i : Nat) : Command → Event
  | .bundle k scope xs => .material (.bundle ⟨some i,k,scope,xs⟩)
  | .grant k => .grant (some i) k
  | .revoke k => .material (.revoke (some i) k)
  | .abstain => .material .abstain

structure Run (X D : Type) where
  history : Prefix X
  device : D
  deviceHistory : List D

def Run.start {X D : Type} (s : X) (d : D) : Run X D :=
  ⟨Prefix.start s,d,[d]⟩

def projectRun {D : Type} (r : Run State D) : Run Reduced D :=
  ⟨projectPrefix r.history,r.device,r.deviceHistory⟩

/-- Each local map has only the actor's own timestamped record and its
explicitly accessible device history. The device may be persistent; the
joint draw may correlate both actors' device signals and environment.
Trusted environment events are separate from local actor commands. -/
structure DevicePolicy (D Z DA DB : Type) where
  actorA : Nat
  actorB : Nat
  distinct : actorA ≠ actorB
  accessA : D → DA
  accessB : D → DB
  freshA : Z → DA
  freshB : Z → DB
  chooseA : List Record → List DA → DA → Command
  chooseB : List Record → List DB → DB → Command
  environment : Nat → D → Z → List Event
  update : Nat → D → Z → D

def DevicePolicy.localA {X D Z DA DB : Type} (P : DevicePolicy D Z DA DB)
    (obs : X → Nat → Record) (r : Run X D) (z : Z) : Command :=
  P.chooseA (r.history.record obs P.actorA r.history.rounds.length)
    (r.deviceHistory.map P.accessA) (P.freshA z)

def DevicePolicy.localB {X D Z DA DB : Type} (P : DevicePolicy D Z DA DB)
    (obs : X → Nat → Record) (r : Run X D) (z : Z) : Command :=
  P.chooseB (r.history.record obs P.actorB r.history.rounds.length)
    (r.deviceHistory.map P.accessB) (P.freshB z)

theorem localA_uniform {X D Z DA DB : Type} (P : DevicePolicy D Z DA DB)
    (obs : X → Nat → Record) (r s : Run X D) (z w : Z)
    (sameRecord : r.history.record obs P.actorA r.history.rounds.length =
      s.history.record obs P.actorA s.history.rounds.length)
    (sameDevice : r.deviceHistory.map P.accessA = s.deviceHistory.map P.accessA)
    (sameFresh : P.freshA z = P.freshA w) :
    P.localA obs r z = P.localA obs s w := by
  simp only [DevicePolicy.localA,sameRecord,sameDevice,sameFresh]

theorem localB_uniform {X D Z DA DB : Type} (P : DevicePolicy D Z DA DB)
    (obs : X → Nat → Record) (r s : Run X D) (z w : Z)
    (sameRecord : r.history.record obs P.actorB r.history.rounds.length =
      s.history.record obs P.actorB s.history.rounds.length)
    (sameDevice : r.deviceHistory.map P.accessB = s.deviceHistory.map P.accessB)
    (sameFresh : P.freshB z = P.freshB w) :
    P.localB obs r z = P.localB obs s w := by
  simp only [DevicePolicy.localB,sameRecord,sameDevice,sameFresh]

def DevicePolicy.requests {X D Z DA DB : Type} (P : DevicePolicy D Z DA DB)
    (obs : X → Nat → Record) (t : Nat) (r : Run X D) (z : Z) : List Event :=
  [(P.localA obs r z).event P.actorA,(P.localB obs r z).event P.actorB] ++
    P.environment t r.device z

theorem requests_project {D Z DA DB : Type} (P : DevicePolicy D Z DA DB)
    (r : Run State D) (t : Nat) (z : Z) :
    P.requests observe t r z = P.requests Reduced.observe t (projectRun r) z := by
  have length : (projectRun r).history.rounds.length = r.history.rounds.length := by
    simp [projectRun,projectPrefix,Prefix.map]
  have a : P.localA observe r z = P.localA Reduced.observe (projectRun r) z := by
    unfold DevicePolicy.localA
    rw [length]
    change P.chooseA (r.history.record observe P.actorA r.history.rounds.length) _ _ =
      P.chooseA ((projectPrefix r.history).record Reduced.observe P.actorA r.history.rounds.length) _ _
    rw [prefix_record_exact] <;> rfl
  have b : P.localB observe r z = P.localB Reduced.observe (projectRun r) z := by
    unfold DevicePolicy.localB
    rw [length]
    change P.chooseB (r.history.record observe P.actorB r.history.rounds.length) _ _ =
      P.chooseB ((projectPrefix r.history).record Reduced.observe P.actorB r.history.rounds.length) _ _
    rw [prefix_record_exact] <;> rfl
  simp only [DevicePolicy.requests,a,b,projectRun]

def fullAdvance {D Z DA DB : Type} (c : Config) (P : DevicePolicy D Z DA DB)
    (t : Nat) (r : Run State D) (z : Z) : Run State D :=
  let d := P.update t r.device z
  ⟨fullNext c r.history (P.requests observe t r z),d,r.deviceHistory ++ [d]⟩

def reducedAdvance {D Z DA DB : Type} (c : Config) (P : DevicePolicy D Z DA DB)
    (t : Nat) (r : Run Reduced D) (z : Z) : Run Reduced D :=
  let d := P.update t r.device z
  ⟨reducedNext c r.history (P.requests Reduced.observe t r z),d,r.deviceHistory ++ [d]⟩

theorem advance_project {D Z DA DB : Type} (c : Config) (P : DevicePolicy D Z DA DB)
    (t : Nat) (r : Run State D) (z : Z) :
    projectRun (fullAdvance c P t r z) = reducedAdvance c P t (projectRun r) z := by
  have eq := requests_project P r t z
  unfold fullAdvance reducedAdvance projectRun
  rw [prefix_next_exact,eq] <;> rfl

/-- Robust feasibility of submitted bundle commands is a separate
predicate, checked on actual serial admissions, not marginal choices.
Non-bundle ports are not classified as bundle successes. -/
def Effect.bundleOK {X : Type} (e : Effect X) : Bool :=
  match e.request with
  | .material (.bundle _) => e.admission == some true
  | _ => true

def Prefix.bundlesOK {X : Type} (h : Prefix X) : Bool :=
  h.rounds.all fun r => r.executed.all Effect.bundleOK

theorem mapped_bundleOK {X Y : Type} (p : X → Y) (es : List (Effect X)) :
    (es.map (Effect.map p)).all Effect.bundleOK = es.all Effect.bundleOK := by
  induction es with
  | nil => rfl
  | cons e es ih =>
    simp only [List.map_cons,List.all_cons,ih]
    rfl

theorem projected_bundleOK (h : Prefix State) :
    (projectPrefix h).bundlesOK = h.bundlesOK := by
  unfold projectPrefix Prefix.map Prefix.bundlesOK
  induction h.rounds with
  | nil => rfl
  | cons r rs ih =>
    simp only [List.map_cons,List.all_cons,Round.map,mapped_bundleOK,ih]

theorem policy_actual_compatibility {D Z DA DB : Type} (c : Config)
    (P : DevicePolicy D Z DA DB) (t : Nat) (r : Run State D) (z : Z) :
    (fullAdvance c P t r z).history.bundlesOK =
      (reducedAdvance c P t (projectRun r) z).history.bundlesOK := by
  rw [← advance_project]
  exact (projected_bundleOK _).symm

theorem advance_invariant {D Z DA DB : Type} (c : Config) (P : DevicePolicy D Z DA DB)
    (t : Nat) (r : Run State D) (z : Z) (supply : Nat → Nat)
    (good : Invariant c r.history.current supply) :
    Invariant c (fullAdvance c P t r z).history.current supply :=
  batch_invariant c r.history.current _ supply good

/-- Finite joint draw expectation on complete prefixes, whose material
component has functional fields and need not itself be a finite type.
Only the initial and conditional draw indices are finite. No normalization
by a zero-mass reached history is performed. -/
def drawEval {X Z : Type} (ds : FiniteIndex Z)
    (step : Nat → X → Z → X) (w : Nat → X → Z → Nat)
    (g : X → Nat) : Nat → Nat → X → Nat
  | 0, _, x => g x
  | n+1,t,x => ds.sum fun z => w t x z * drawEval ds step w g n (t+1) (step t x z)

theorem draw_eval_total {X Z : Type} (ds : FiniteIndex Z)
    (step : Nat → X → Z → X) (w : Nat → X → Z → Nat) (d : Nat)
    (norm : ∀ t x, ds.sum (w t x) = d) (n t : Nat) (x : X) :
    drawEval ds step w (fun _ => 1) n t x = d^n := by
  induction n generalizing t x with
  | zero => rfl
  | succ n ih =>
    simp only [drawEval,ih]
    rw [ds.sum_mul_right,norm,Nat.pow_succ,Nat.mul_comm d (d^n)]

theorem draw_eval_project {X Y Z : Type} (ds : FiniteIndex Z)
    (p : X → Y) (f : Nat → X → Z → X) (k : Nat → Y → Z → Y)
    (w : Nat → X → Z → Nat) (v : Nat → Y → Z → Nat)
    (commute : ∀ t x z, p (f t x z) = k t (p x) z)
    (law : ∀ t x z, w t x z = v t (p x) z)
    (g : Y → Nat) (n t : Nat) (x : X) :
    drawEval ds f w (fun a => g (p a)) n t x =
      drawEval ds k v g n t (p x) := by
  induction n generalizing t x with
  | zero => rfl
  | succ n ih =>
    simp only [drawEval,law,ih,commute]

structure DrawModel (X I Z : Type) (i d : Nat) where
  seeds : FiniteIndex I
  draws : FiniteIndex Z
  init : I → X
  initial : I → Nat
  initNorm : seeds.sum initial = i
  initPositive : 0 < i
  advance : Nat → X → Z → X
  weights : Nat → X → Z → Nat
  rowNorm : ∀ t x, draws.sum (weights t x) = d
  rowPositive : 0 < d

def DrawModel.weight {X I Z : Type} {i d : Nat} (M : DrawModel X I Z i d)
    (g : X → Nat) (n : Nat) : Nat :=
  M.seeds.sum fun a => M.initial a * drawEval M.draws M.advance M.weights g n 0 (M.init a)

theorem draw_model_total {X I Z : Type} {i d : Nat} (M : DrawModel X I Z i d) (n : Nat) :
    M.weight (fun _ => 1) n = i*d^n := by
  simp only [DrawModel.weight,draw_eval_total M.draws M.advance M.weights d M.rowNorm]
  rw [M.seeds.sum_mul_right,M.initNorm]

/-- Same latent initial index and same joint conditional draw law for each
projected prefix is a sufficient, explicitly restricted coupling contract.
The seed map may be noninjective, so initial report/device mass is summed
over all representatives. This is not an arbitrary scheduler theorem. -/
def integratedFullLaw {D Z DA DB I : Type} {i d : Nat}
    (c : Config) (P : DevicePolicy D Z DA DB)
    (M : DrawModel (Run Reduced D) I Z i d)
    (init : I → Run State D) : DrawModel (Run State D) I Z i d where
  seeds := M.seeds
  draws := M.draws
  init := init
  initial := M.initial
  initNorm := M.initNorm
  initPositive := M.initPositive
  advance := fullAdvance c P
  weights t x := M.weights t (projectRun x)
  rowNorm t x := M.rowNorm t (projectRun x)
  rowPositive := M.rowPositive

theorem integrated_joint_law {D Z DA DB I : Type} {i d : Nat}
    (c : Config) (P : DevicePolicy D Z DA DB)
    (M : DrawModel (Run Reduced D) I Z i d)
    (init : I → Run State D)
    (initial : ∀ a, projectRun (init a) = M.init a)
    (step : M.advance = reducedAdvance c P)
    (g : Run Reduced D → Nat) (n : Nat) :
    (integratedFullLaw c P M init).weight (fun x => g (projectRun x)) n =
      M.weight g n := by
  unfold DrawModel.weight
  change M.seeds.sum (fun a => M.initial a *
    drawEval M.draws (fullAdvance c P) (fun t x => M.weights t (projectRun x))
      (fun x => g (projectRun x)) n 0 (init a)) = _
  have commute : ∀ t x z, projectRun (fullAdvance c P t x z) =
      M.advance t (projectRun x) z := by
    intro t x z
    rw [step,advance_project]
  simp only [draw_eval_project M.draws projectRun (fullAdvance c P) M.advance
    (fun t x => M.weights t (projectRun x)) M.weights commute (fun _ _ _ => rfl),initial]

theorem integrated_normalized_law {D Z DA DB I : Type} {i d : Nat}
    (c : Config) (P : DevicePolicy D Z DA DB)
    (M : DrawModel (Run Reduced D) I Z i d) (init : I → Run State D)
    (initial : ∀ a, projectRun (init a) = M.init a)
    (step : M.advance = reducedAdvance c P)
    (g : Run Reduced D → Nat) (n : Nat) :
    SameMass ((integratedFullLaw c P M init).weight (fun x => g (projectRun x)) n)
      (i*d^n) (M.weight g n) (i*d^n) := by
  have pos : 0 < i*d^n := Nat.mul_pos M.initPositive (Nat.pow_pos M.rowPositive)
  exact ⟨pos,pos,congrArg (fun a => a*(i*d^n))
    (integrated_joint_law c P M init initial step g n)⟩

end FRT.Continuation.SR7.Integrated
