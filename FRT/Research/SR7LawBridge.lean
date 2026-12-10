import FRT.Research.SR7Probability
import FRT.Research.SR7Integrated

namespace FRT.Continuation.SR7

/-- Cross-product version of finite expectation transport. The same
conditional law may be encoded with different positive integer totals. -/
theorem push_cross_expect {X Y : Type} [DecidableEq Y]
    (xs : FiniteIndex X) (ys : FiniteIndex Y) (p : X → Y)
    (w : X → Nat) (v g : Y → Nat) (a b : Nat)
    (cross : ∀ y, pushWeight xs p w y * a = v y * b) :
    xs.sum (fun x => w x * g (p x)) * a = ys.sum (fun y => v y * g y) * b := by
  calc
    _ = ys.sum (fun y => pushWeight xs p w y * g y) * a :=
      congrArg (fun n => n*a) (push_expect xs ys p w g).symm
    _ = ys.sum (fun y => (pushWeight xs p w y * g y) * a) :=
      (ys.sum_mul_right a _).symm
    _ = ys.sum (fun y => (v y * g y) * b) := by
      apply congrArg ys.sum
      funext y
      calc
        _ = (pushWeight xs p w y * a) * g y := by ac_rfl
        _ = (v y * b) * g y := by rw [cross]
        _ = _ := by ac_rfl
    _ = _ := ys.sum_mul_right b _

theorem sum_product_scale {X : Type} (xs : FiniteIndex X)
    (f g : X → Nat) (a b : Nat) :
    xs.sum (fun x => (f x * a) * (g x * b)) =
      xs.sum (fun x => f x * g x) * a * b := by
  calc
    _ = xs.sum (fun x => (f x * g x) * (a*b)) := by
      apply congrArg xs.sum
      funext x
      ac_rfl
    _ = _ := by rw [xs.sum_mul_right]; ac_rfl

theorem joint_eval_cross {X Y : Type} [DecidableEq Y] {i j d e : Nat}
    (H : JointKernel X i d) (K : JointKernel Y j e) (p : X → Y)
    (stepCross : ∀ t x y, pushWeight H.states p (H.step t x) y * e =
      K.step t (p x) y * d)
    (g : Y → Nat) (n t : Nat) (x : X) :
    H.eval (fun z => g (p z)) n t x * e^n =
      K.eval g n t (p x) * d^n := by
  induction n generalizing t x with
  | zero => simp [JointKernel.eval]
  | succ n ih =>
    simp only [JointKernel.eval, Nat.pow_succ]
    calc
      _ = H.states.sum (fun y => H.step t x y *
            H.eval (fun z => g (p z)) n (t+1) y) * e * e^n := by ac_rfl
      _ = H.states.sum (fun y => (H.step t x y * e) *
            (H.eval (fun z => g (p z)) n (t+1) y * e^n)) :=
        (sum_product_scale H.states _ _ e (e^n)).symm
      _ = H.states.sum (fun y => (H.step t x y * e) *
            (K.eval g n (t+1) (p y) * d^n)) := by simp only [ih]
      _ = H.states.sum (fun y => H.step t x y *
            K.eval g n (t+1) (p y)) * e * d^n :=
        sum_product_scale H.states _ _ e (d^n)
      _ = K.states.sum (fun y => K.step t (p x) y *
            K.eval g n (t+1) y) * d * d^n :=
        congrArg (fun z => z*d^n)
          (push_cross_expect H.states K.states p (H.step t x) (K.step t (p x))
            (K.eval g n (t+1)) e d (stepCross t x))
      _ = _ := by ac_rfl

/-- Full normalized initial and conditional joint law induction, with
unequal encoding scales. The state must retain all claimed transcript
and accessible device information. Positive normalizers are proved, not
assumed by a division operation. -/
theorem normalized_joint_project {X Y : Type} [DecidableEq Y] {i j d e : Nat}
    (H : JointKernel X i d) (K : JointKernel Y j e) (p : X → Y)
    (initialCross : ∀ y, pushWeight H.states p H.initial y * j = K.initial y * i)
    (stepCross : ∀ t x y, pushWeight H.states p (H.step t x) y * e =
      K.step t (p x) y * d)
    (g : Y → Nat) (n : Nat) :
    SameMass (H.weight (fun z => g (p z)) n) (i*d^n)
      (K.weight g n) (j*e^n) := by
  refine ⟨joint_weight_positive H n,joint_weight_positive K n,?_⟩
  unfold JointKernel.weight
  calc
    _ = H.states.sum (fun x => (H.initial x*j) *
          (H.eval (fun z => g (p z)) n 0 x * e^n)) := by
      rw [sum_product_scale]
      ac_rfl
    _ = H.states.sum (fun x => (H.initial x*j) *
          (K.eval g n 0 (p x)*d^n)) := by
      simp only [joint_eval_cross H K p stepCross]
    _ = H.states.sum (fun x => H.initial x * K.eval g n 0 (p x))*j*d^n :=
      sum_product_scale H.states _ _ j (d^n)
    _ = K.states.sum (fun y => K.initial y * K.eval g n 0 y)*i*d^n :=
      congrArg (fun z => z*d^n)
        (push_cross_expect H.states K.states p H.initial K.initial
          (K.eval g n 0) j i initialCross)
    _ = _ := by ac_rfl

theorem push_compose {X Y Z : Type} [DecidableEq Y] [DecidableEq Z]
    (xs : FiniteIndex X) (ys : FiniteIndex Y) (p : X → Y) (q : Y → Z)
    (w : X → Nat) (z : Z) :
    pushWeight ys q (pushWeight xs p w) z = pushWeight xs (fun x => q (p x)) w z := by
  calc
    _ = ys.sum (fun y => pushWeight xs p w y * (if q y = z then 1 else 0)) := by
      apply congrArg ys.sum
      funext y
      by_cases h : q y = z <;> simp [h]
    _ = xs.sum (fun x => w x * (if q (p x) = z then 1 else 0)) :=
      push_expect xs ys p w (fun y => if q y = z then 1 else 0)
    _ = _ := by
      apply congrArg xs.sum
      funext x
      by_cases h : q (p x) = z <;> simp [h]

/-- Two local policies share only the explicitly projected device fields.
A device may correlate actors and environment; the law is supplied jointly. -/
structure LocalDevicePolicy (X D OA OB DA DB AA AB : Type) where
  recordA : X → OA
  recordB : X → OB
  deviceA : D → DA
  deviceB : D → DB
  chooseA : OA → DA → AA
  chooseB : OB → DB → AB

def LocalDevicePolicy.actions {X D OA OB DA DB AA AB : Type}
    (P : LocalDevicePolicy X D OA OB DA DB AA AB) (x : X) (d : D) : AA × AB :=
  (P.chooseA (P.recordA x) (P.deviceA d),P.chooseB (P.recordB x) (P.deviceB d))

theorem local_device_A {X D OA OB DA DB AA AB : Type}
    (P : LocalDevicePolicy X D OA OB DA DB AA AB) {x y : X} {a b : D}
    (record : P.recordA x = P.recordA y) (device : P.deviceA a = P.deviceA b) :
    (P.actions x a).1 = (P.actions y b).1 := by simp [LocalDevicePolicy.actions,record,device]

theorem local_device_B {X D OA OB DA DB AA AB : Type}
    (P : LocalDevicePolicy X D OA OB DA DB AA AB) {x y : X} {a b : D}
    (record : P.recordB x = P.recordB y) (device : P.deviceB a = P.deviceB b) :
    (P.actions x a).2 = (P.actions y b).2 := by simp [LocalDevicePolicy.actions,record,device]

/-- Build a normalized state/outcome kernel from a joint device/environment
draw. The transition retains whatever action/event/record/device tuple the
claimed complete prefix requires. The row may depend on the full prefix. -/
def JointKernel.ofDraws {X D : Type} [DecidableEq X] {i d : Nat}
    (states : FiniteIndex X) (draws : FiniteIndex D)
    (initial : X → Nat) (initNorm : states.sum initial = i) (initPos : 0 < i)
    (weight : Nat → X → D → Nat) (norm : ∀ t x, draws.sum (weight t x) = d)
    (positive : 0 < d) (advance : Nat → X → D → X) : JointKernel X i d where
  states := states
  initial := initial
  initial_norm := initNorm
  initial_pos := initPos
  step t x := pushWeight draws (advance t x) (weight t x)
  step_norm t x := (push_total draws states (advance t x) (weight t x)).trans (norm t x)
  step_pos := positive

theorem draw_step_project {X Y D E : Type} [DecidableEq X] [DecidableEq Y] [DecidableEq E]
    (xs : FiniteIndex X) (ds : FiniteIndex D) (es : FiniteIndex E)
    (p : X → Y) (q : D → E) (f : D → X) (g : E → Y)
    (w : D → Nat) (v : E → Nat)
    (commute : ∀ z, p (f z) = g (q z))
    (drawLaw : ∀ e, pushWeight ds q w e = v e) (y : Y) :
    pushWeight xs p (pushWeight ds f w) y = pushWeight es g v y := by
  rw [push_compose ds xs f p w y]
  have maps : (fun z => p (f z)) = (fun z => g (q z)) := funext commute
  rw [maps, ← push_compose ds es q g w y]
  have weights : pushWeight ds q w = v := funext drawLaw
  rw [weights]

/-- Local choice functions for two observers: each sees only their own
last report and the shared coin; environment noise is not accessible. -/
namespace CorrelatedWitness

abbrev Visible := Bool × Bool
abbrev Full := Visible × Bool
abbrev Draw := Bool × Bool

def eight : FiniteIndex Full :=
  ⟨⟨[((false,false),false),((false,false),true),((false,true),false),((false,true),true),
     ((true,false),false),((true,false),true),((true,true),false),((true,true),true)], by
    intro x
    rcases x with ⟨⟨a,b⟩,c⟩
    cases a <;> cases b <;> cases c <;> decide⟩,by decide⟩

def policy : LocalDevicePolicy Visible Draw Bool Bool Bool Bool Bool Bool :=
  ⟨Prod.fst,Prod.snd,Prod.fst,Prod.fst,fun r c => r != c,fun r c => r != c⟩

def reducedAdvance (_ : Nat) (x : Visible) (d : Draw) : Visible :=
  policy.actions x d

def fullAdvance (t : Nat) (x : Full) (d : Draw) : Full :=
  (reducedAdvance t x.1 d,x.2 != d.2)

def drawWeight (z : Draw) : Nat := if z.1 = z.2 then 1 else 0

theorem draw_norm : LawWitness.four.sum drawWeight = 2 := by decide

def initialFull (x : Full) : Nat := if x.1.1 = x.1.2 then 1 else 0
def initialReduced (x : Visible) : Nat := if x.1 = x.2 then 2 else 0

def H : JointKernel Full 4 2 :=
  JointKernel.ofDraws eight LawWitness.four initialFull (by decide) (by decide)
    (fun _ _ => drawWeight) (fun _ _ => draw_norm) (by decide) fullAdvance

def K : JointKernel Visible 4 2 :=
  JointKernel.ofDraws LawWitness.four LawWitness.four initialReduced (by decide) (by decide)
    (fun _ _ => drawWeight) (fun _ _ => draw_norm) (by decide) reducedAdvance

theorem initial_push (y : Visible) : pushWeight H.states Prod.fst H.initial y = K.initial y := by
  rcases y with ⟨a,b⟩
  cases a <;> cases b <;> decide

theorem step_push (t : Nat) (x : Full) (y : Visible) :
    pushWeight H.states Prod.fst (H.step t x) y = K.step t x.1 y := by
  apply draw_step_project eight LawWitness.four LawWitness.four Prod.fst id
    (fullAdvance t x) (reducedAdvance t x.1) drawWeight drawWeight
  · intro _; rfl
  · intro z
    rcases z with ⟨a,b⟩
    cases a <;> cases b <;> decide

theorem compatible_law (g : Visible → Nat) (n : Nat) :
    H.weight (fun x => g x.1) n = K.weight g n :=
  joint_weight_project H K Prod.fst initial_push step_push g n

/-- At aligned local records 00, the two actions share the same fair
coin: P(11)=1/2, not the product 1/4. Joint device/environment 00 and 11
have positive mass; the crossed pairs have zero mass. -/
theorem nonproduct_action :
    K.step 0 (false,false) (true,true) = 1 ∧
    K.step 0 (false,false) (false,false) = 1 ∧
    K.step 0 (false,false) (true,false) = 0 ∧
    K.step 0 (false,false) (false,true) = 0 := by decide

theorem persistent_vs_fresh :
    ([(false,false),(true,true)].filter (fun z => z.1 == z.2)).length *
      (LawWitness.four.entries.length) ≠
    (LawWitness.four.entries.filter (fun z => z.1 == z.2)).length * 2 := by decide


def Kscaled : JointKernel Visible 8 4 where
  states := K.states
  initial x := 2 * K.initial x
  initial_norm := by rw [K.states.sum_mul,K.initial_norm]
  initial_pos := by decide
  step t x y := 2 * K.step t x y
  step_norm := by intro t x; rw [K.states.sum_mul,K.step_norm]
  step_pos := by decide

theorem scaled_initial (y : Visible) :
    pushWeight H.states Prod.fst H.initial y * 8 = Kscaled.initial y * 4 := by
  rw [initial_push]
  change K.initial y * 8 = (2*K.initial y)*4
  omega

theorem scaled_step (t : Nat) (x : Full) (y : Visible) :
    pushWeight H.states Prod.fst (H.step t x) y * 4 = Kscaled.step t x.1 y * 2 := by
  rw [step_push]
  change K.step t x.1 y * 4 = (2*K.step t x.1 y)*2
  omega

theorem scaled_law (g : Visible → Nat) (n : Nat) :
    SameMass (H.weight (fun x => g x.1) n) (4*2^n)
      (Kscaled.weight g n) (8*4^n) :=
  normalized_joint_project H Kscaled Prod.fst scaled_initial scaled_step g n

end CorrelatedWitness

/-- Positive two-round complete-prefix witness. The first bit is the
initial shared report/device; the next two bits retain the two executed
joint action records. Both actors may read the device; independent
environment draws update only an unobserved color in the full state.
This is not an arbitrary memoryless replacement of a persistent coin. -/
namespace PersistentWitness

abbrev Visible := (Bool × Bool) × Bool
abbrev Full := Visible × Bool

def sixteen : FiniteIndex Full :=
  ⟨⟨[(((false,false),false),false),
     (((false,false),false),true),
     (((false,false),true),false),
     (((false,false),true),true),
     (((false,true),false),false),
     (((false,true),false),true),
     (((false,true),true),false),
     (((false,true),true),true),
     (((true,false),false),false),
     (((true,false),false),true),
     (((true,false),true),false),
     (((true,false),true),true),
     (((true,true),false),false),
     (((true,true),false),true),
     (((true,true),true),false),
     (((true,true),true),true)], by
    intro x
    rcases x with ⟨⟨⟨a,b⟩,c⟩,d⟩
    cases a <;> cases b <;> cases c <;> cases d <;> decide⟩,by decide⟩

def advanceK (t : Nat) (x : Visible) (_ : Bool) : Visible :=
  if t = 0 then ((x.1.1,x.1.1),x.2)
  else if t = 1 then (x.1,x.1.1)
  else x

def advanceH (t : Nat) (x : Full) (d : Bool) : Full :=
  (advanceK t x.1 d,x.2 != d)

def initH (x : Full) : Nat := if x.1.1.2 = false ∧ x.1.2 = false then 1 else 0
def initK (x : Visible) : Nat := if x.1.2 = false ∧ x.2 = false then 2 else 0

theorem coin_norm : FiniteIndex.bool.sum (fun _ => 1) = 2 := by decide

def H : JointKernel Full 4 2 :=
  JointKernel.ofDraws sixteen FiniteIndex.bool initH (by decide) (by decide)
    (fun _ _ _ => 1) (fun _ _ => coin_norm) (by decide) advanceH

def K : JointKernel Visible 4 2 :=
  JointKernel.ofDraws CorrelatedWitness.eight FiniteIndex.bool initK (by decide) (by decide)
    (fun _ _ _ => 1) (fun _ _ => coin_norm) (by decide) advanceK

theorem initial_push (y : Visible) : pushWeight H.states Prod.fst H.initial y = K.initial y := by
  rcases y with ⟨⟨a,b⟩,c⟩
  cases a <;> cases b <;> cases c <;> decide

theorem step_push (t : Nat) (x : Full) (y : Visible) :
    pushWeight H.states Prod.fst (H.step t x) y = K.step t x.1 y := by
  apply draw_step_project sixteen FiniteIndex.bool FiniteIndex.bool Prod.fst id
    (advanceH t x) (advanceK t x.1) (fun _ => 1) (fun _ => 1)
  · intro _; rfl
  · intro z
    cases z <;> decide

theorem prefix_law (g : Visible → Nat) (n : Nat) :
    H.weight (fun x => g x.1) n = K.weight g n :=
  joint_weight_project H K Prod.fst initial_push step_push g n

theorem persistent_positive :
    K.weight (fun x => if x = ((true,true),true) then 1 else 0) 2 = 8 := by decide

theorem persistent_no_mixed :
    K.weight (fun x => if x.1.2 != x.2 then 1 else 0) 2 = 0 := by decide

end PersistentWitness
end FRT.Continuation.SR7
