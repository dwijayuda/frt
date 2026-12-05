import Std

namespace FRT

abbrev Time := Nat

/-- Candidate histories, with explicit admissibility and time-indexed agent records. -/
structure Information (Agent : Type u) (History : Type v) (Record : Type w) where
  admissible : History → Prop
  observe : Agent → Time → History → Record

namespace Information

variable {A : Type u} {H : Type v} {O : Type w} (M : Information A H O)

def SameRecord (i : A) (t : Time) (h k : H) : Prop :=
  M.observe i t h = M.observe i t k

theorem sameRecord_equivalence (i : A) (t : Time) : Equivalence (M.SameRecord i t) :=
  ⟨fun _ => rfl, Eq.symm, Eq.trans⟩

def Knows (i : A) (t : Time) (p : H → Prop) (h : H) : Prop :=
  ∀ k, M.admissible k → M.SameRecord i t h k → p k

variable {i : A} {t : Time} {p q : H → Prop} {h : H}

theorem knows_factive (ha : M.admissible h) (hk : M.Knows i t p h) : p h :=
  hk h ha rfl

theorem knows_mono (hpq : ∀ k, p k → q k) (hp : M.Knows i t p h) :
    M.Knows i t q h :=
  fun k ha he => hpq k (hp k ha he)

theorem knows_distribution (hpq : M.Knows i t (fun k => p k → q k) h)
    (hp : M.Knows i t p h) : M.Knows i t q h :=
  fun k ha he => hpq k ha he (hp k ha he)

theorem knows_positive (hp : M.Knows i t p h) :
    M.Knows i t (M.Knows i t p) h :=
  fun _ _ he k ha hke => hp k ha (he.trans hke)

theorem knows_negative (hp : ¬ M.Knows i t p h) :
    M.Knows i t (fun k => ¬ M.Knows i t p k) h :=
  fun _ _ he hk => hp (fun l ha hl => hk l ha (he.symm.trans hl))

def Mutual (group : A → Prop) (t : Time) (p : H → Prop) (h : H) : Prop :=
  ∀ i, group i → M.Knows i t p h

/-- Zero steps are allowed at admissible histories. Each step uses a group member's record. -/
inductive Reachable (group : A → Prop) (t : Time) : H → H → Prop where
  | refl {world : H} : M.admissible world → Reachable group t world world
  | step {start previous next : H} {agent : A} : Reachable group t start previous → group agent → M.admissible next →
      M.SameRecord agent t previous next → Reachable group t start next

def Common (group : A → Prop) (t : Time) (p : H → Prop) (h : H) : Prop :=
  ∀ k, M.Reachable group t h k → p k

theorem common_implies_mutual {group : A → Prop} (ha : M.admissible h)
    (hc : M.Common group t p h) : M.Mutual group t p h :=
  fun _ hg k hk he => hc k (.step (.refl ha) hg hk he)

end Information
end FRT
