import FRT.Epistemic.Change
import FRT.Finite.Knowledge

namespace FRT.Examples

private def hidden : Information Bool Bool Unit := ⟨fun _ => True, fun _ _ _ => ()⟩
private def fact (h : Bool) : Prop := h = true

private def privateSignal (i : Bool) (_ : Time) (h : Bool) : Option Bool :=
  if i then none else some h

instance : DecidablePred (hidden.appendSignal privateSignal).admissible := fun _ => isTrue trivial
instance : DecidablePred fact := fun h => inferInstanceAs (Decidable (h = true))

def disclosureChecks : Bool × Bool :=
  let worlds : Enumeration Bool := ⟨[false, true], by decide⟩
  let model := hidden.appendSignal privateSignal
  (model.checkKnowledge worlds false 0 fact true, model.checkKnowledge worlds true 0 fact true)

theorem selective_disclosure :
    (hidden.appendSignal privateSignal).Knows false 0 fact true ∧
    ¬ (hidden.appendSignal privateSignal).Knows true 0 fact true := by
  refine ⟨?_, fun known => Bool.noConfusion (known false trivial rfl)⟩
  apply Information.knowledge_from_truthful_delivery (M := hidden)
    (signal := privateSignal) (s := true) (i := false) (t := 0) (h := true) (p := fact) rfl
  intro k _ heard
  exact (Option.some.inj heard)

private def assertion (_ : Bool) (_ : Time) (_ : Bool) : Option Bool := some true

theorem assertion_without_truth :
    assertion false 0 false = some true ∧ ¬ fact false ∧
    ¬ (hidden.appendSignal assertion).Knows false 0 fact false :=
  ⟨rfl, Bool.noConfusion, fun known => Bool.noConfusion (known false trivial rfl)⟩

private def forgetting : Information Unit Bool Bool :=
  ⟨fun _ => True, fun _ t h => if t = 0 then h else false⟩

theorem forgetting_loses_knowledge :
    forgetting.Knows () 0 fact true ∧ ¬ forgetting.Knows () 1 fact true := by
  refine ⟨?_, fun known => Bool.noConfusion (known false trivial rfl)⟩
  exact fun _ _ same => same.symm

private def timeFact (t : Time) (h : Bool) : Prop := t = 0 ∨ h = false

theorem changing_fact_loses_knowledge :
    hidden.Refines false 0 1 ∧
    hidden.Knows false 0 (timeFact 0) true ∧
    ¬ hidden.Knows false 1 (timeFact 1) true :=
  ⟨fun _ _ _ _ _ => rfl, fun _ _ _ => Or.inl rfl,
    fun known => (known true trivial rfl).elim Nat.noConfusion Bool.noConfusion⟩

private def narrower : Information Bool Bool Unit :=
  ⟨fact, hidden.observe⟩

theorem expanding_admissibility_loses_knowledge :
    narrower.admissible true ∧ hidden.admissible true ∧
    narrower.Knows false 0 fact true ∧ ¬ hidden.Knows false 0 fact true :=
  ⟨rfl, trivial, fun _ holds _ => holds, fun known => Bool.noConfusion (known false trivial rfl)⟩

theorem false_belief :
    hidden.Believes (fun _ _ _ alternative => fact alternative) false 0 fact false ∧
    ¬ fact false :=
  ⟨fun _ _ possible => possible, Bool.noConfusion⟩

end FRT.Examples
