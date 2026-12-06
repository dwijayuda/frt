import FRT.Research.Horizon

namespace FRT.Continuation.HorizonExample

/-- A cooperative abstract task: first obtain a permitted observation, then
    select a matching action. The hidden bit is a task fact, not a person's feelings. -/
structure World where
  bit : Bool
  revealed : Bool
  done : Bool

set_option genCtorIdx false in
inductive Action where
  | ask
  | left
  | right
instance : DecidableEq Action := fun x y => by
  cases x <;> cases y <;> first | exact isTrue rfl | exact isFalse (fun h => Action.noConfusion h)

def kernel (informative : Bool) : RelationalKernel World Bool Unit Action Nat where
  required _ := [false, true]
  scope _ := ()
  feasible w a :=
    match a with
    | .ask => !w.revealed && !w.done
    | .left => w.revealed && !w.bit && !w.done
    | .right => w.revealed && w.bit && !w.done
  willing _ _ _ := true
  transition a w :=
    match a with
    | .ask => { w with revealed := true }
    | _ => { w with done := true }
  observe _ w := if w.revealed && informative then (if w.bit then 2 else 1) else 0

def start (b : Bool) : Session World Bool Unit :=
  ⟨⟨b, false, false⟩, ⟨fun _ => true, fun _ _ => true⟩⟩

def worlds : List (Session World Bool Unit) := [start false, start true]
def actions : List Action := [.ask, .left, .right]
def goal (w : World) : Bool := w.done

theorem complete_actions (a : Action) : a ∈ actions := by
  cases a <;> decide

theorem two_step_success :
    (kernel true).canHorizon false worlds actions goal 2 = true := by decide

theorem no_one_step :
    (kernel true).canHorizon false worlds actions goal 1 = false := by decide

theorem uninformative_fails :
    (kernel false).canHorizon false worlds actions goal 2 = false := by decide

theorem adaptive_success :
    (kernel true).RobustPolicy false (fun s => s ∈ worlds) (fun w => goal w = true) 2 :=
  ((kernel true).canHorizon_iff_robustPolicy false worlds actions goal 2 complete_actions).mp two_step_success

theorem no_blind_policy :
    ¬ (kernel false).RobustPolicy false (fun s => s ∈ worlds) (fun w => goal w = true) 2 := by
  intro robust
  have good := ((kernel false).canHorizon_iff_robustPolicy false worlds actions goal 2 complete_actions).mpr robust
  exact Bool.noConfusion (uninformative_fails.symm.trans good)

end FRT.Continuation.HorizonExample
