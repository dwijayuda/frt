import FRT.Finite.Formula
import FRT.Examples.Epistemic

namespace FRT.Examples

private def both : Enumeration Bool := ⟨[false, true], by decide⟩

private def fact : Formula Bool Unit := .atom ()

private def everyone (body : Formula Bool Unit) : Formula Bool Unit :=
  .everyone (fun _ => true) body

private def valuation (_ : Unit) (h : Fin 3) : Bool := decide (beforeLast h)

def modalChecks : Bool × Bool :=
  ((everyone fact).evaluate commonModel worlds both valuation 0 0,
   (everyone (everyone fact)).evaluate commonModel worlds both valuation 0 0)

theorem mutual_knowledge_can_fail_at_second_level :
    (everyone fact).Holds commonModel valuation 0 0 ∧
      ¬ (everyone (everyone fact)).Holds commonModel valuation 0 0 := by
  refine ⟨((everyone fact).evaluate_iff commonModel worlds both valuation 0 0).mp (by decide), ?_⟩
  intro knownTwice
  have accepted := ((everyone (everyone fact)).evaluate_iff commonModel worlds both valuation 0 0).mpr
    knownTwice
  exact Bool.noConfusion ((by decide : modalChecks.2 = false).symm.trans accepted)

end FRT.Examples
