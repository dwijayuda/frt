import FRT.Research.Heterogeneous

namespace FRT.Continuation.Probabilistic

/-- Joint masses, not independent marginals. State bits describe abstract
    task evaluations, not relationship quality. -/
structure PairMass where
  ff : Nat
  ft : Nat
  tf : Nat
  tt : Nat

def PairMass.total (w : PairMass) : Nat := w.ff+w.ft+w.tf+w.tt
def PairMass.disagree (w : PairMass) : Nat := w.ft+w.tf

def PairMass.scale (w : PairMass) (n : Nat) : PairMass :=
  ⟨w.ff*n,w.ft*n,w.tf*n,w.tt*n⟩

def roundTotal (a b c d : Nat) : Nat := (a+b)*(c+d)

/-- Conditional on a jointly accepted task, A independently copies B's
    previous bit with weight a or retains with b; B copies A with c or
    retains with d. Both use the preceding state (synchronous update). -/
def reciprocalStep (a b c d : Nat) (w : PairMass) : PairMass :=
  ⟨w.ff*roundTotal a b c d+w.ft*b*c+w.tf*a*d,
   w.ft*b*d+w.tf*a*c,
   w.tf*b*d+w.ft*a*c,
   w.tt*roundTotal a b c d+w.ft*a*d+w.tf*b*c⟩

theorem reciprocal_total (a b c d : Nat) (w : PairMass) :
    (reciprocalStep a b c d w).total = w.total*roundTotal a b c d := by
  simp only [reciprocalStep, PairMass.total, roundTotal, Nat.mul_add, Nat.add_mul]
  ac_rfl

theorem reciprocal_disagreement (a b c d : Nat) (w : PairMass) :
    (reciprocalStep a b c d w).disagree = w.disagree*(b*d+a*c) := by
  simp only [reciprocalStep, PairMass.disagree, Nat.mul_add, Nat.add_mul]
  ac_rfl

/-- Each local acceptance is a separate input. A refusal leaves this task
    state unchanged on the normalized scale. Real refusals may have other
    effects; this abstraction does not assert they are psychologically inert. -/
def acceptedStep (a b c d : Nat) (w : PairMass) (yesA yesB : Bool) : PairMass :=
  if yesA && yesB then reciprocalStep a b c d w else w.scale (roundTotal a b c d)

theorem refusal_A (a b c d : Nat) (w : PairMass) (yesB : Bool) :
    acceptedStep a b c d w false yesB = w.scale (roundTotal a b c d) := by
  cases yesB <;> rfl

theorem refusal_B (a b c d : Nat) (w : PairMass) (yesA : Bool) :
    acceptedStep a b c d w yesA false = w.scale (roundTotal a b c d) := by
  cases yesA <;> rfl

theorem accepted_total (a b c d : Nat) (w : PairMass) (yesA yesB : Bool) :
    (acceptedStep a b c d w yesA yesB).total = w.total*roundTotal a b c d := by
  cases yesA <;> cases yesB
  · simp [acceptedStep, PairMass.scale, PairMass.total, Nat.add_mul]
  · simp [acceptedStep, PairMass.scale, PairMass.total, Nat.add_mul]
  · simp [acceptedStep, PairMass.scale, PairMass.total, Nat.add_mul]
  · exact reciprocal_total a b c d w

def reciprocalRun (a b c d : Nat) (w : PairMass) : List (Bool × Bool) → PairMass
  | [] => w
  | (yesA,yesB) :: rest => reciprocalRun a b c d (acceptedStep a b c d w yesA yesB) rest

def jointlyAccepted : List (Bool × Bool) → Nat
  | [] => 0
  | (x,y) :: rest => (if x && y then 1 else 0) + jointlyAccepted rest

theorem run_total (a b c d : Nat) (w : PairMass) (schedule : List (Bool × Bool)) :
    (reciprocalRun a b c d w schedule).total = w.total*(roundTotal a b c d)^schedule.length := by
  induction schedule generalizing w with
  | nil => simp [reciprocalRun]
  | cons pair rest ih =>
    rcases pair with ⟨x,y⟩
    change (reciprocalRun a b c d (acceptedStep a b c d w x y) rest).total = _
    rw [ih, accepted_total]
    simp only [List.length_cons, Nat.pow_succ]
    ac_rfl

/-- Perfect synchronous copying swaps discordant states. It does not
    entail convergence, even with maximal modeled copying on both sides. -/
theorem full_copy_swaps (w : PairMass) :
    reciprocalStep 1 0 1 0 w = ⟨w.ff,w.tf,w.ft,w.tt⟩ := by
  cases w
  simp [reciprocalStep, roundTotal]

theorem full_copy_two_cycle (w : PairMass) :
    reciprocalStep 1 0 1 0 (reciprocalStep 1 0 1 0 w) = w := by
  rw [full_copy_swaps, full_copy_swaps]

/-- Conditional disagreement decreases strictly whenever there is positive
    disagreement mass and one-copy/one-retain has positive weight. Compare
    unnormalized masses on the common next-round scale. -/
theorem strict_disagreement_contraction (a b c d : Nat) (w : PairMass)
    (discord : 0 < w.disagree) (mixed : 0 < a*d+b*c) :
    (reciprocalStep a b c d w).disagree < w.disagree*roundTotal a b c d := by
  rw [reciprocal_disagreement]
  have eq : roundTotal a b c d = (b*d+a*c)+(a*d+b*c) := by
    simp only [roundTotal, Nat.add_mul, Nat.mul_add]
    ac_rfl
  rw [eq]
  calc
    w.disagree * (b*d+a*c) < w.disagree * (b*d+a*c) + w.disagree * (a*d+b*c) :=
      Nat.lt_add_of_pos_right (Nat.mul_pos discord mixed)
    _ = w.disagree * ((b*d+a*c)+(a*d+b*c)) := (Nat.mul_add _ _ _).symm

end FRT.Continuation.Probabilistic
