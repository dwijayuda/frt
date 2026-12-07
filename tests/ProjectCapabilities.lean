import FRT

open FRT.Continuation.Capabilities
open FRT.Continuation.Scheduling

deriving instance DecidableEq for Offer

def practice (resident : Bool) (window : Nat) : Offer :=
  ⟨if resident then 1 else 0, 2, window⟩

def practiceCredits (mentorCredit : Nat) : Credits :=
  fun participant => if participant = 2 then mentorCredit else 1

def completedBy (credit : Nat) (offers : List Offer) (resident : Bool) : Bool :=
  decide (practice resident 0 ∈ (run consenting (practiceCredits credit) offers).1)

def Reached (mentorCredit : Nat) : (Bool → Bool) → Prop :=
  attainable (fun _ : List Offer => True) (completedBy mentorCredit)

theorem each_can_practice (resident : Bool) :
    CanAchieve (Reached 1) resident (· = true) := by
  let offers := [practice resident 0]
  refine ⟨completedBy 1 offers, ⟨offers, trivial, rfl⟩, ?_⟩
  cases resident <;> rfl

theorem cannot_both_practice :
    ¬ ∃ completed, Reached 1 completed ∧ ∀ resident, completed resident = true := by
  rintro ⟨_, ⟨offers, _, reached⟩, goals⟩
  have distinct : practice false 0 ≠ practice true 0 := by
    intro equal
    have endpoints := congrArg Offer.left equal
    simp [practice] at endpoints
  have required := two_tasks_require_two_credits _ offers (practiceCredits 1)
    distinct (agent := 2) rfl rfl
    (of_decide_eq_true ((congrFun reached false).trans (goals false)))
    (of_decide_eq_true ((congrFun reached true).trans (goals true)))
  simp [practiceCredits] at required

example : ∃ completed, Reached 2 completed ∧ ∀ resident, completed resident = true := by
  let offers := [practice false 0, practice true 0]
  refine ⟨completedBy 2 offers, ⟨offers, trivial, rfl⟩, ?_⟩
  intro resident
  cases resident <;> rfl

def FinitelyManyProjects (profile : Nat → Bool) : Prop :=
  ∃ cutoff, ∀ n, cutoff ≤ n → profile n = false

example : ClosedUnderReplacement FinitelyManyProjects := by
  intro base donor ⟨cutoff, ends⟩ _ i
  refine ⟨max cutoff (i + 1), fun n later => ?_⟩
  have afterCutoff : cutoff ≤ n := Nat.le_trans (Nat.le_max_left ..) later
  have afterUpdate : i + 1 ≤ n := Nat.le_trans (Nat.le_max_right ..) later
  have different : n ≠ i := by omega
  simpa [replaceAt, different] using ends n afterCutoff

example : (∀ i, CanAchieve FinitelyManyProjects i (· = true)) ∧
    ¬ ∃ p, FinitelyManyProjects p ∧ ∀ i, p i = true := by
  constructor
  · intro i
    refine ⟨fun n => decide (n = i), ⟨i + 1, fun n later => ?_⟩, by simp⟩
    simp [show n ≠ i by omega]
  · rintro ⟨_, ⟨cutoff, ends⟩, completes⟩
    exact Bool.noConfusion ((completes cutoff).symm.trans (ends cutoff (Nat.le_refl _)))

def windowProfiles (window credit : Nat) (audioAuthorized : Bool) : List (Bool × Bool) :=
  let audio := practice false window
  let print := practice true window
  let ledger := if audioAuthorized then consenting else consenting.revoke 2 audio.scope
  [[], [audio], [print], [audio, print]].map fun requests =>
    let done := (run ledger (practiceCredits credit) requests).1
    (done.any (fun offer => offer.left == 0), done.any (fun offer => offer.left == 1))

def profiles (windows : List (Nat × Bool)) (index : Nat := 0) : List (Bool × Bool) :=
  match windows with
  | [] => [(false, false)]
  | (credit, permitted) :: rest =>
    let later := profiles rest (index + 1)
    (windowProfiles index credit permitted).flatMap fun this =>
      later.map fun other => (this.1 || other.1, this.2 || other.2)

def report (label : String) (windows : List (Nat × Bool)) : String :=
  let attainable := profiles windows
  let all := [(false, false), (true, false), (false, true), (true, true)]
  let encode (p : Bool × Bool) := (if p.1 then "1" else "0") ++ (if p.2 then "1" else "0")
  label ++ "," ++ String.intercalate "|" ((all.filter (fun p => attainable.contains p)).map encode)

def main : IO Unit := do
  IO.println (report "one-window" [(1, true)])
  IO.println (report "two-credits" [(2, true)])
  IO.println (report "later-window" [(1, true), (1, true)])
  IO.println (report "scope-withdrawn" [(2, false)])
