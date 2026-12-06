import FRT.Finite.Knowledge

namespace FRT

-- The evaluator uses pattern matching directly and needs no runtime tag optimization.
set_option genCtorIdx false in
/-- Static formulas with Boolean connectives, individual knowledge and group mutual knowledge. -/
inductive Formula (Agent : Type u) (Atom : Type v) where
  | atom (name : Atom)
  | neg (body : Formula Agent Atom)
  | conj (left right : Formula Agent Atom)
  | knows (agent : Agent) (body : Formula Agent Atom)
  | everyone (group : Agent → Bool) (body : Formula Agent Atom)

namespace Formula

variable {A : Type u} {Atom : Type v} {H : Type w} {O : Type z}

/-- Interpret a formula over the original model, independently of enumeration. -/
def Holds (M : Information A H O) (valuation : Atom → H → Bool) (t : Time) :
    Formula A Atom → H → Prop
  | .atom name, h => valuation name h = true
  | .neg body, h => ¬ Holds M valuation t body h
  | .conj left right, h => Holds M valuation t left h ∧ Holds M valuation t right h
  | .knows agent body, h => M.Knows agent t (Holds M valuation t body) h
  | .everyone group body, h => M.Mutual (fun i => group i = true) t (Holds M valuation t body) h

/-- Evaluate a formula using complete world and agent enumerations. -/
def evaluate (M : Information A H O) (worlds : Enumeration H) (agents : Enumeration A)
    (valuation : Atom → H → Bool) (t : Time)
    [DecidablePred M.admissible] [DecidableEq O] : Formula A Atom → H → Bool
  | .atom name, h => valuation name h
  | .neg body, h => !evaluate M worlds agents valuation t body h
  | .conj left right, h =>
    evaluate M worlds agents valuation t left h && evaluate M worlds agents valuation t right h
  | .knows agent body, h =>
    M.checkKnowledge worlds agent t (fun k => evaluate M worlds agents valuation t body k = true) h
  | .everyone group body, h =>
    agents.entries.all fun i => !group i ||
      M.checkKnowledge worlds i t (fun k => evaluate M worlds agents valuation t body k = true) h

private theorem checkKnowledge_substitution (M : Information A H O) (worlds : Enumeration H)
    (i : A) (t : Time) (h : H) (test : H → Bool) (meaning : H → Prop)
    [DecidablePred M.admissible] [DecidableEq O]
    (correct : ∀ k, test k = true ↔ meaning k) :
    M.checkKnowledge worlds i t (fun k => test k = true) h = true ↔ M.Knows i t meaning h := by
  rw [M.checkKnowledge_iff]
  exact ⟨fun found k valid same => (correct k).mp (found k valid same),
    fun known k valid same => (correct k).mpr (known k valid same)⟩

theorem evaluate_iff (M : Information A H O) (worlds : Enumeration H) (agents : Enumeration A)
    (valuation : Atom → H → Bool) (t : Time) (formula : Formula A Atom) (h : H)
    [DecidablePred M.admissible] [DecidableEq O] :
    evaluate M worlds agents valuation t formula h = true ↔ Holds M valuation t formula h := by
  induction formula generalizing h with
  | atom name => rfl
  | neg body ih =>
    simp only [evaluate, Holds]
    constructor
    · intro no yes
      rw [(ih h).mpr yes] at no
      exact Bool.noConfusion no
    · intro no
      cases result : evaluate M worlds agents valuation t body h with
      | false => rfl
      | true => exact False.elim (no ((ih h).mp result))
  | conj left right ihLeft ihRight =>
    simp only [evaluate, Holds, Bool.and_eq_true, ihLeft h, ihRight h]
  | knows agent body ih =>
    exact checkKnowledge_substitution M worlds agent t h _ _ ih
  | everyone group body ih =>
    simp only [evaluate, Holds, List.all_eq_true, Bool.or_eq_true, Information.Mutual]
    constructor
    · intro successful i member
      rcases successful i (agents.complete i) with outside | known
      · rw [member] at outside
        exact Bool.noConfusion outside
      · exact (checkKnowledge_substitution M worlds i t h _ _ ih).mp known
    · intro known i _
      cases member : group i with
      | false => exact Or.inl rfl
      | true => exact Or.inr ((checkKnowledge_substitution M worlds i t h _ _ ih).mpr
          (known i member))

end Formula
end FRT
