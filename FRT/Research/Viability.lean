import FRT.Research.Unified

namespace FRT.Continuation

namespace RelationalKernel

variable {World : Type u} {Agent : Type v} {Scope : Type w} {Action : Type a}
    {Observation : Type o}

/-- A finite plan is executable only if every action is currently authorized,
    feasible, and accepted, including after preceding transformations.
    Unlike replay, blocked proposals are not silently counted as success. -/
def Viable (K : RelationalKernel World Agent Scope Action Observation)
    (goal : World → Prop) (s : Session World Agent Scope) : List Action → Prop
  | [] => goal s.world
  | a :: tail => K.allowed s a = true ∧ K.Viable goal (K.attempt s a) tail

/-- The same open-loop plan must work in every admissible session.
    A nonempty model class prevents vacuous conclusions. -/
def RobustPlan (K : RelationalKernel World Agent Scope Action Observation)
    (admissible : Session World Agent Scope → Prop) (goal : World → Prop)
    (plan : List Action) : Prop :=
  (∃ s, admissible s) ∧ ∀ s, admissible s → K.Viable goal s plan

theorem viable_cons_requires_permission (K : RelationalKernel World Agent Scope Action Observation)
    (goal : World → Prop) (s : Session World Agent Scope) (a : Action) (tail : List Action)
    (viable : K.Viable goal s (a :: tail)) :
    s.auth.Permits (fun i => i ∈ K.required a) (K.scope a) :=
  ((K.allowed_iff s a).mp viable.1).1

theorem robust_plan_refines (K : RelationalKernel World Agent Scope Action Observation)
    {strong weak : Session World Agent Scope → Prop} {goal : World → Prop} {plan : List Action}
    (refines : ∀ s, strong s → weak s) (nonempty : ∃ s, strong s)
    (robust : K.RobustPlan weak goal plan) : K.RobustPlan strong goal plan :=
  ⟨nonempty, fun s hs => robust.2 s (refines s hs)⟩

/-- A goal need not be acceptable at the final state unless the goal explicitly encodes
    that fact. Stability, welfare and acceptance are not interchangeable. -/
theorem no_robust_plan_with_blocked_first (K : RelationalKernel World Agent Scope Action Observation)
    {admissible : Session World Agent Scope → Prop} {goal : World → Prop}
    {a : Action} {tail : List Action} {s : Session World Agent Scope}
    (possible : admissible s) (blocked : K.allowed s a = false) :
    ¬ K.RobustPlan admissible goal (a :: tail) := by
  intro robust
  exact Bool.noConfusion (blocked.symm.trans (robust.2 s possible).1)

/-- Prefix observations can be used by policies but cannot alter the authorization guard. -/
def policyAttempt (K : RelationalKernel World Agent Scope Action Observation)
    (policy : Observation → Action) (observer : Agent) (s : Session World Agent Scope) :
    Session World Agent Scope :=
  K.attempt s (policy (K.observe observer s.world))

theorem policy_respects_denial (K : RelationalKernel World Agent Scope Action Observation)
    (policy : Observation → Action) (observer : Agent) (s : Session World Agent Scope)
    (who : Agent)
    (member : who ∈ K.required (policy (K.observe observer s.world)))
    (denied : s.auth.granted who (K.scope (policy (K.observe observer s.world))) = false) :
    K.policyAttempt policy observer s = s :=
  K.attempt_blocked _ _ (K.denied_blocks _ _ member denied)

/-- If one possible state blocks an action and the other permits it, no single Boolean
    decoder of an identical observation can determine actual permission. -/
theorem permission_not_identified (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (a : Action) (s t : Session World Agent Scope)
    (same : K.observe observer s.world = K.observe observer t.world)
    (different : K.allowed s a ≠ K.allowed t a) :
    ¬ ∃ decoder : Observation → Bool, ∀ x : Session World Agent Scope,
      decoder (K.observe observer x.world) = K.allowed x a := by
  rintro ⟨decoder, correct⟩
  apply different
  exact (correct s).symm.trans ((congrArg decoder same).trans (correct t))

end RelationalKernel

namespace UnifiedExample

/-- Each agent's current preferred option and prior declared plan are distinct.
    A successful interaction changes both preferences and the shared count. -/
structure World where
  preferenceA : Bool
  preferenceB : Bool
  committedA : Bool
  committedB : Bool
  count : Nat

def kernel : RelationalKernel World Bool Bool Bool Nat where
  required _ := [false, true]
  scope := id
  feasible _ _ := true
  willing _ _ _ := true
  transition a x := { x with preferenceA := a, preferenceB := a, count := x.count + 1 }
  observe _ x := x.count

def initial : Session World Bool Bool :=
  ⟨⟨false, false, false, false, 0⟩, ⟨fun _ => true, fun _ _ => false⟩⟩

def bothGranted : Session World Bool Bool :=
  submit (submit initial false (.grant false true)) true (.grant true true)

def changed : Session World Bool Bool := kernel.attempt bothGranted true

def withdrawn : Session World Bool Bool := submit changed true (.revoke true true)

def forged : Session World Bool Bool := submit withdrawn false (.grant true true)

def rejoined : Session World Bool Bool :=
  submit (submit forged true (.exit true)) true (.rejoin true)

def restored : Session World Bool Bool := submit rejoined true (.grant true true)

theorem commitment_does_not_follow_preference :
    changed.world.preferenceA = true ∧ changed.world.committedA = false := by decide

theorem changed_preference_does_not_restore_grant :
    withdrawn.world.preferenceB = true ∧ kernel.allowed withdrawn true = false := by decide

theorem same_world_different_permission :
    kernel.observe false changed.world = kernel.observe false withdrawn.world ∧
      kernel.allowed changed true ≠ kernel.allowed withdrawn true := by decide

theorem stable_blocked_state_not_goal :
    (kernel.attempt initial true).world.count = 0 ∧
    ¬ kernel.Viable (fun w => w.count = 1) initial [true] := by
  refine ⟨by decide, ?_⟩
  intro viable
  have denied : kernel.allowed initial true = false := by decide
  exact Bool.noConfusion (denied.symm.trans viable.1)

theorem refreshed_grant_enables_new_interaction :
    (kernel.attempt restored true).world.count = 2 := by decide

end UnifiedExample
end FRT.Continuation
