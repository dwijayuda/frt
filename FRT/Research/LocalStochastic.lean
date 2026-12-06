import FRT.Research.Reciprocal
import FRT.Examples.Adaptive

namespace FRT.Continuation.Probabilistic

abbrev BitPair := Bool × Bool

def PairMass.at (w : PairMass) : BitPair → Nat
  | (false,false) => w.ff
  | (false,true) => w.ft
  | (true,false) => w.tf
  | (true,true) => w.tt

theorem sum_pair_mass (w : PairMass) :
    FRT.Examples.pairBits.sum w.at = w.total := by
  change w.ff + (w.ft + (w.tf + (w.tt + 0))) = w.total
  unfold PairMass.total
  omega

def pointMass : BitPair → PairMass
  | (false,false) => ⟨1,0,0,0⟩
  | (false,true) => ⟨0,1,0,0⟩
  | (true,false) => ⟨0,0,1,0⟩
  | (true,true) => ⟨0,0,0,1⟩

theorem point_total (x : BitPair) : (pointMass x).total = 1 := by
  rcases x with ⟨u,v⟩
  cases u <;> cases v <;> rfl

/-- The offer is not an acceptance. Each participant has a separate
    local policy on its own task bit; neither sees the other's bit. -/
def localChoices (chooseA chooseB : Bool → Bool) (x offer : BitPair) : BitPair :=
  (offer.1 && chooseA x.1, offer.2 && chooseB x.2)

def joined (chooseA chooseB : Bool → Bool) (x offer : BitPair) : Bool :=
  (localChoices chooseA chooseB x offer).1 && (localChoices chooseA chooseB x offer).2

theorem no_offer_A (chooseA chooseB : Bool → Bool) (x : BitPair) (b : Bool) :
    joined chooseA chooseB x (false,b) = false := rfl

theorem no_offer_B (chooseA chooseB : Bool → Bool) (x : BitPair) (a : Bool) :
    joined chooseA chooseB x (a,false) = false := by
  simp [joined, localChoices]

def localMove (a b c d : Nat) (chooseA chooseB : Bool → Bool)
    (x offer y : BitPair) : Nat :=
  let votes := localChoices chooseA chooseB x offer
  (acceptedStep a b c d (pointMass x) votes.1 votes.2).at y

theorem localMove_norm (a b c d : Nat) (chooseA chooseB : Bool → Bool)
    (x offer : BitPair) :
    FRT.Examples.pairBits.sum (localMove a b c d chooseA chooseB x offer) = roundTotal a b c d := by
  let votes := localChoices chooseA chooseB x offer
  change FRT.Examples.pairBits.sum
    (acceptedStep a b c d (pointMass x) votes.1 votes.2).at = _
  rw [sum_pair_mass, accepted_total, point_total, Nat.one_mul]

/-- Embed local participation and reciprocal transition into the existing
    controlled stochastic transcript semantics. The public action labels
    are offers; the only report is whether both locally accepted.
    The report is assumed truthful in this small model. -/
def localProcess (a b c d : Nat) (w : PairMass)
    (positive : 0 < w.total) (stepPositive : 0 < roundTotal a b c d)
    (chooseA chooseB : Bool → Bool) :
    FRT.Controlled BitPair BitPair Bool FRT.FiniteIndex.bool w.total (roundTotal a b c d * 1) :=
  FRT.Controlled.ofFactors FRT.Examples.pairBits w.at (sum_pair_mass w) positive
    (localMove a b c d chooseA chooseB) (localMove_norm a b c d chooseA chooseB) stepPositive
    (fun x offer _ report => if report = joined chooseA chooseB x offer then 1 else 0)
    (fun x offer _ => FRT.FiniteIndex.bool.sum_indicator (joined chooseA chooseB x offer))
    (by decide)

/-- Unnormalized next-state mass jointly with a public report, preserving
    selection information rather than treating participants as all dyads. -/
def nextObserved {i d : Nat} (M : FRT.Controlled BitPair BitPair Bool FRT.FiniteIndex.bool i d)
    (offer : BitPair) (report : Bool) (y : BitPair) : Nat :=
  M.states.sum fun x => M.initial x * M.step x offer y report

def selectionExample :=
  localProcess 0 1 0 1 ⟨0,0,1,1⟩ (by decide) (by decide) id id

/-- In the selection example nobody changes. Half the initial mass is
    discordant, but only the already-agreeing state accepts the offer. -/
theorem selection_accepts_only_agreement :
    nextObserved selectionExample (true,true) true (true,true) = 1 ∧
    nextObserved selectionExample (true,true) true (true,false) = 0 ∧
    nextObserved selectionExample (true,true) false (true,false) = 1 := by decide

theorem selection_transcript_masses :
    selectionExample.forced [((true,true),true)] = 1 ∧
    selectionExample.forced [((true,true),false)] = 1 := by decide

end FRT.Continuation.Probabilistic
