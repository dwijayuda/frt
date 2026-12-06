import Std

namespace FRT.Continuation

set_option genCtorIdx false in
inductive ClaimVerdict where
  | inconsistent | ambiguous | supported | excluded
  deriving Repr

/-- A verdict is relative to the supplied model list. Empty input is
    distinguished explicitly so universal quantification cannot authorize a claim. -/
def claimVerdict (worlds : List W) (claim : W → Bool) : ClaimVerdict :=
  if worlds.isEmpty then .inconsistent
  else if worlds.all claim then .supported
  else if worlds.all (fun w => !claim w) then .excluded
  else .ambiguous

def ClaimVerdict.Supported : ClaimVerdict → Prop
  | .supported => True
  | _ => False

def ClaimVerdict.Ambiguous : ClaimVerdict → Prop
  | .ambiguous => True
  | _ => False

/-- A supported verdict requires at least one compatible candidate and unanimous support. -/
theorem supported_iff_nonempty_unanimous (worlds : List W) (claim : W → Bool) :
    (claimVerdict worlds claim).Supported ↔ worlds ≠ [] ∧ ∀ w ∈ worlds, claim w = true := by
  cases worlds with
  | nil => simp [claimVerdict, ClaimVerdict.Supported]
  | cons w ws =>
    by_cases yes : (w :: ws).all claim = true
    · constructor
      · intro _
        exact ⟨by simp, List.all_eq_true.mp yes⟩
      · intro _
        simp [claimVerdict, ClaimVerdict.Supported, yes]
    · constructor
      · intro support
        by_cases no : (w :: ws).all (fun x => !claim x) = true <;>
          simp [claimVerdict, ClaimVerdict.Supported, yes, no] at support
      · intro ⟨_, all⟩
        exact False.elim (yes (List.all_eq_true.mpr all))

theorem opposed_candidates_force_ambiguity {worlds : List W} {claim : W → Bool}
    {yes no : W} (memYes : yes ∈ worlds) (memNo : no ∈ worlds)
    (supports : claim yes = true) (opposes : claim no = false) :
    (claimVerdict worlds claim).Ambiguous := by
  cases worlds with
  | nil => simp at memYes
  | cons w ws =>
    have notAllYes : (w :: ws).all claim ≠ true := by
      intro all
      have h := List.all_eq_true.mp all no memNo
      simp [opposes] at h
    have notAllNo : (w :: ws).all (fun x => !claim x) ≠ true := by
      intro all
      have h := List.all_eq_true.mp all yes memYes
      simp [supports] at h
    simp [claimVerdict, ClaimVerdict.Ambiguous, notAllYes, notAllNo]

end FRT.Continuation
