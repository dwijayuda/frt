import FRT.Epistemic.Knowledge

namespace FRT.Information

variable {A : Type u} {H : Type v} {O : Type w}

def Refines (M : Information A H O) (i : A) (earlier later : Time) : Prop :=
  ∀ h k, M.admissible h → M.admissible k →
    M.SameRecord i later h k → M.SameRecord i earlier h k

theorem knowledge_persists {M : Information A H O} {i : A} {earlier later : Time}
    {h : H} {p : H → Prop} (valid : M.admissible h)
    (refinement : M.Refines i earlier later) (known : M.Knows i earlier p h) :
    M.Knows i later p h :=
  fun k hk same => known k hk (refinement h k valid hk same)

/-- An observation appends a delivered signal to the base record. The old record is retained. -/
def appendSignal (M : Information A H O) {S : Type z} (signal : A → Time → H → S) :
    Information A H (O × S) :=
  ⟨M.admissible, fun i t h => (M.observe i t h, signal i t h)⟩

theorem appendSignal_preserves_knowledge {M : Information A H O} {S : Type z}
    {signal : A → Time → H → S} {i : A} {t : Time} {h : H} {p : H → Prop}
    (known : M.Knows i t p h) : (M.appendSignal signal).Knows i t p h :=
  fun k hk same => known k hk (congrArg Prod.fst same)

theorem knowledge_from_truthful_delivery {M : Information A H O} {S : Type z}
    {signal : A → Time → H → Option S} {i : A} {t : Time} {h : H} {s : S} {p : H → Prop}
    (heard : signal i t h = some s)
    (truthful : ∀ k, M.admissible k → signal i t k = some s → p k) :
    (M.appendSignal signal).Knows i t p h :=
  fun k hk same => truthful k hk ((congrArg Prod.snd same).symm.trans heard)

/-- Doxastic accessibility is supplied independently. Seriality and factivity are optional. -/
def Believes (M : Information A H O) (possible : A → Time → H → H → Prop)
    (i : A) (t : Time) (p : H → Prop) (h : H) : Prop :=
  ∀ k, M.admissible k → possible i t h k → p k

end FRT.Information
