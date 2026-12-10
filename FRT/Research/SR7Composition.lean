import FRT.Core.Transition
import FRT.Finite.Formula
import FRT.Theorems.Identifiability
import FRT.Research.Decentralized

namespace FRT.Continuation.SR7

/-- A finite labeled relation on declared prefixes. Labels retain the projected
request, executed outcome and authorized record, including time where relevant.
The caller supplies full prefix states, not a Markov assumption on physical state. -/
structure System (X L : Type) where
  admitted : X → Prop
  initial : X → Prop
  initial_admitted : ∀ x, initial x → admitted x
  step : X → L → X → Prop
  step_admitted : ∀ x l y, step x l y → admitted x ∧ admitted y

def Path {X L : Type} (S : System X L) (x : X) : List L → X → Prop
  | [], y => y = x
  | l :: ls, y => ∃ z, S.step x l z ∧ Path S z ls y

def Trace {X L : Type} (S : System X L) (ls : List L) : Prop :=
  ∃ x y, S.initial x ∧ Path S x ls y

/-- Both directions are prefix-local; reverse lifting must start at the
same representative, not some other member of its fiber. -/
structure Projection {X Y L : Type} (H : System X L) (K : System Y L)
    (p : X → Y) : Prop where
  inhabited : ∃ x, H.initial x
  initial_forward : ∀ x, H.initial x → K.initial (p x)
  initial_back : ∀ y, K.initial y → ∃ x, H.initial x ∧ p x = y
  admitted : ∀ x, H.admitted x → K.admitted (p x)
  forward : ∀ x l y, H.step x l y → K.step (p x) l (p y)
  back : ∀ x l y, H.admitted x → K.step (p x) l y →
    ∃ z, H.step x l z ∧ p z = y

theorem path_forward {X Y L : Type} {H : System X L} {K : System Y L}
    {p : X → Y} (forward : ∀ x l y, H.step x l y → K.step (p x) l (p y))
    (ls : List L) (x y : X) (run : Path H x ls y) :
    Path K (p x) ls (p y) := by
  induction ls generalizing x y with
  | nil =>
    change y = x at run
    subst y
    rfl
  | cons l ls ih =>
    obtain ⟨z, edge, rest⟩ := run
    exact ⟨p z, forward x l z edge, ih z y rest⟩

theorem path_back {X Y L : Type} {H : System X L} {K : System Y L}
    {p : X → Y} (bridge : Projection H K p) (ls : List L)
    (x : X) (y : Y) (valid : H.admitted x) (run : Path K (p x) ls y) :
    ∃ z, Path H x ls z ∧ p z = y := by
  induction ls generalizing x y with
  | nil =>
    change y = p x at run
    exact ⟨x, rfl, run.symm⟩
  | cons l ls ih =>
    obtain ⟨mid, edge, rest⟩ := run
    obtain ⟨z, lift, same⟩ := bridge.back x l mid valid edge
    have next : Path K (p z) ls y := by rw [same]; exact rest
    obtain ⟨finish, tail, final⟩ := ih z y (H.step_admitted x l z lift).2 next
    exact ⟨finish, ⟨z, lift, tail⟩, final⟩

theorem trace_equivalence {X Y L : Type} {H : System X L} {K : System Y L}
    {p : X → Y} (bridge : Projection H K p) (ls : List L) :
    Trace H ls ↔ Trace K ls := by
  constructor
  · rintro ⟨x,y,start,run⟩
    exact ⟨p x,p y,bridge.initial_forward x start,path_forward bridge.forward ls x y run⟩
  · rintro ⟨x,y,start,run⟩
    obtain ⟨z,init,same⟩ := bridge.initial_back x start
    have actual : Path K (p z) ls y := by rw [same]; exact run
    obtain ⟨finish,lift,_⟩ := path_back bridge ls z y (H.initial_admitted z init) actual
    exact ⟨z,finish,init,lift⟩

theorem trace_nonempty {X Y L : Type} {H : System X L} {K : System Y L}
    {p : X → Y} (bridge : Projection H K p) :
    Trace H [] ∧ Trace K [] := by
  obtain ⟨x,hx⟩ := bridge.inhabited
  exact ⟨⟨x,x,hx,rfl⟩,⟨p x,p x,bridge.initial_forward x hx,rfl⟩⟩

/-- Observer-indexed cell preservation at every admitted related prefix.
No analyst-visible pooling or relation between unrelated observers. -/
structure Cells {A H K O R : Type} (M : Information A H O) (N : Information A K R)
    (p : H → K) (t : Time) : Prop where
  admitted : ∀ h, M.admissible h → N.admissible (p h)
  forth : ∀ i h z, M.admissible h → M.admissible z →
    M.SameRecord i t h z → N.SameRecord i t (p h) (p z)
  back : ∀ i h k, M.admissible h → N.admissible k →
    N.SameRecord i t (p h) k →
      ∃ z, M.admissible z ∧ M.SameRecord i t h z ∧ p z = k

theorem knows_project {A H K O R : Type} {M : Information A H O} {N : Information A K R}
    {p : H → K} {t : Time} (cells : Cells M N p t)
    (P : H → Prop) (Q : K → Prop)
    (factor : ∀ z, M.admissible z → (P z ↔ Q (p z))) (i : A) (h : H)
    (valid : M.admissible h) : M.Knows i t P h ↔ N.Knows i t Q (p h) := by
  constructor
  · intro known k hk same
    obtain ⟨z,hz,record,eq⟩ := cells.back i h k valid hk same
    have q := (factor z hz).mp (known z hz record)
    rwa [eq] at q
  · intro known z hz same
    exact (factor z hz).mpr (known (p z) (cells.admitted z hz) (cells.forth i h z valid hz same))

theorem formula_project {A H K O R Atom : Type}
    {M : Information A H O} {N : Information A K R}
    {p : H → K} {t : Time} (cells : Cells M N p t)
    (v : Atom → H → Bool) (w : Atom → K → Bool)
    (atoms : ∀ a h, M.admissible h → v a h = w a (p h))
    (f : Formula A Atom) (h : H) (valid : M.admissible h) :
    Formula.Holds M v t f h ↔ Formula.Holds N w t f (p h) := by
  induction f generalizing h with
  | atom a => simp only [Formula.Holds, atoms a h valid]
  | neg body ih => exact not_congr (ih h valid)
  | conj left right ihL ihR => exact and_congr (ihL h valid) (ihR h valid)
  | knows i body ih =>
    exact knows_project cells _ _ (fun z hz => ih z hz) i h valid
  | everyone group body ih =>
    change M.Mutual (fun i => group i = true) t (Formula.Holds M v t body) h ↔
      N.Mutual (fun i => group i = true) t (Formula.Holds N w t body) (p h)
    constructor
    · intro know i member
      exact (knows_project cells _ _ (fun z hz => ih z hz) i h valid).mp (know i member)
    · intro know i member
      exact (knows_project cells _ _ (fun z hz => ih z hz) i h valid).mpr (know i member)

theorem reachable_valid {A H O : Type} {M : Information A H O}
    {g : A → Prop} {t : Time} {h z : H} (path : M.Reachable g t h z) :
    M.admissible z := by
  cases path with
  | refl valid => exact valid
  | step _ _ valid _ => exact valid

theorem reachable_forward {A H K O R : Type}
    {M : Information A H O} {N : Information A K R}
    {p : H → K} {t : Time} (cells : Cells M N p t) {g : A → Prop}
    {h z : H} (path : M.Reachable g t h z) : N.Reachable g t (p h) (p z) := by
  induction path with
  | refl valid => exact .refl (cells.admitted _ valid)
  | step past member valid same ih =>
    exact .step ih member (cells.admitted _ valid)
      (cells.forth _ _ _ (reachable_valid past) valid same)

theorem reachable_back {A H K O R : Type}
    {M : Information A H O} {N : Information A K R}
    {p : H → K} {t : Time} (cells : Cells M N p t) {g : A → Prop}
    (h : H) (valid : M.admissible h) {k y : K}
    (path : N.Reachable g t k y) (start : p h = k) :
    ∃ z, M.Reachable g t h z ∧ M.admissible z ∧ p z = y := by
  induction path with
  | refl _ => exact ⟨h,.refl valid,valid,start⟩
  | step _ member nextValid same ih =>
    obtain ⟨z,chain,hz,eq⟩ := ih
    obtain ⟨w,hw,edge,finish⟩ := cells.back _ z _ hz nextValid (by rwa [eq])
    exact ⟨w,.step chain member hw edge,hw,finish⟩

theorem common_project {A H K O R : Type}
    {M : Information A H O} {N : Information A K R} {p : H → K} {t : Time}
    (cells : Cells M N p t) (g : A → Prop) (P : H → Prop) (Q : K → Prop)
    (factor : ∀ z, M.admissible z → (P z ↔ Q (p z)))
    (h : H) (valid : M.admissible h) :
    M.Common g t P h ↔ N.Common g t Q (p h) := by
  constructor
  · intro known k path
    obtain ⟨z,chain,hz,eq⟩ := reachable_back cells h valid path rfl
    have q := (factor z hz).mp (known z chain)
    rwa [eq] at q
  · intro known z chain
    exact (factor z (reachable_valid chain)).mpr (known (p z) (reachable_forward cells chain))

/-- Refinement of a fixed pair of authorized local policies. The target action
is computed from the declared local record, and the actual joint lift must fit. -/
def JointRefines {H OA OB AA AB RA RB : Type}
    (valid : H → Prop) (seeA : H → OA) (seeB : H → OB)
    (mapA : AA → RA) (mapB : AB → RB)
    (targetA : OA → RA) (targetB : OB → RB)
    (allowed : H → AA → AB → Prop) : Prop :=
  LocalRealizable valid seeA seeB (fun h a b =>
    allowed h a b ∧ mapA a = targetA (seeA h) ∧ mapB b = targetB (seeB h))

theorem joint_refines_pointwise {H OA OB AA AB RA RB : Type}
    {valid : H → Prop} {seeA : H → OA} {seeB : H → OB}
    {mapA : AA → RA} {mapB : AB → RB} {targetA : OA → RA} {targetB : OB → RB}
    {allowed : H → AA → AB → Prop}
    (compatible : JointRefines valid seeA seeB mapA mapB targetA targetB allowed)
    (h : H) (hh : valid h) :
    ∃ a b, allowed h a b ∧ mapA a = targetA (seeA h) ∧ mapB b = targetB (seeB h) :=
  local_implies_worldwise compatible h hh

theorem joint_refines_conflict_A {H OA OB AA AB RA RB : Type}
    {valid : H → Prop} {seeA : H → OA} {seeB : H → OB}
    {mapA : AA → RA} {mapB : AB → RB} {targetA : OA → RA} {targetB : OB → RB}
    {allowed : H → AA → AB → Prop}
    (x y : H) (hx : valid x) (hy : valid y) (same : seeA x = seeA y)
    (conflict : ∀ a b c, ¬ (allowed x a b ∧ allowed y a c)) :
    ¬ JointRefines valid seeA seeB mapA mapB targetA targetB allowed := by
  intro ref
  obtain ⟨_, f,g,good⟩ := ref
  have a := good x hx
  have b := good y hy
  rw [← same] at b
  exact conflict _ _ _ ⟨a.1,b.1⟩


/-- Exact decoder transfer on the declared (e.g. admissible subtype)
domain. Both the observation and target must factor through the same
onto projection. This does not add an inaccessible observation. -/
theorem decoder_project {H K O V : Type} (p : H → K)
    (onto : ∀ k, ∃ h, p h = k) (record : K → O) (target : K → V) :
    (∃ d : Image (fun h => record (p h)) → V,
      ∀ h, d (toImage (fun z => record (p z)) h) = target (p h)) ↔
    (∃ d : Image record → V, ∀ k, d (toImage record k) = target k) := by
  rw [identifiable_iff_fiberConstant,identifiable_iff_fiberConstant]
  constructor
  · intro constant x y same
    obtain ⟨h,hx⟩ := onto x
    obtain ⟨k,ky⟩ := onto y
    have eq : record (p h) = record (p k) := by rw [hx,ky]; exact same
    have result := constant h k eq
    change target (p h) = target (p k) at result
    simpa only [hx,ky] using result
  · intro constant h k same
    exact constant (p h) (p k) same

namespace Witness

def full : System (Bool × Bool) Unit where
  admitted := fun _ => True
  initial := fun x => x.1 = false
  initial_admitted := fun _ _ => trivial
  step := fun x _ y => y = (!x.1,!x.2)
  step_admitted := fun _ _ _ _ => ⟨trivial,trivial⟩

def reduced : System Bool Unit where
  admitted := fun _ => True
  initial := fun x => x = false
  initial_admitted := fun _ _ => trivial
  step := fun x _ y => y = !x
  step_admitted := fun _ _ _ _ => ⟨trivial,trivial⟩

theorem toggle_projection : Projection full reduced Prod.fst := by
  refine ⟨⟨(false,false),rfl⟩,?_,?_,?_,?_,?_⟩
  · intro _ h; exact h
  · intro y h; exact ⟨(y,false),h,rfl⟩
  · intro _ _; trivial
  · intro x _ y edge
    change y = (!x.1,!x.2) at edge
    subst y
    rfl
  · intro x _ y _ edge
    exact ⟨(!x.1,!x.2),rfl,edge.symm⟩

theorem toggle_two_steps : Trace full [(),()] :=
  ⟨(false,false),(false,false),rfl,⟨(true,true),rfl,⟨(false,false),rfl,rfl⟩⟩⟩

theorem toggle_noninjective : (false,false) ≠ (false,true) ∧
    (Prod.fst (false,false) : Bool) = Prod.fst (false,true) := by decide

/-- Same local record, opposite required full lift of the same abstract action. -/
theorem hidden_lift_impossible :
    ¬ JointRefines (fun _ : Bool => True) (fun _ => ()) (fun _ => ())
      (fun _ : Bool => ()) (fun _ : Unit => ()) (fun _ => ()) (fun _ => ())
      (fun h a _ => a = h) := by
  apply joint_refines_conflict_A false true trivial trivial rfl
  intro a b c both
  exact Bool.noConfusion (both.1.symm.trans both.2)

def fullInfo : Information Bool (Bool × Bool) Bool :=
  ⟨fun _ => True,fun i _ h => if i then false else h.1⟩

def reducedInfo : Information Bool Bool Bool :=
  ⟨fun _ => True,fun i _ k => if i then false else k⟩

theorem cell_projection (t : Time) : Cells fullInfo reducedInfo Prod.fst t := by
  refine ⟨fun _ _ => trivial,?_,?_⟩
  · intro i h z _ _ same
    exact same
  · intro i h k _ _ same
    exact ⟨(k,false),trivial,same,rfl⟩

theorem full_observer_knows : fullInfo.Knows false 0 (fun z => z.1 = true) (true,false) := by
  intro z _ same
  exact same.symm

theorem hidden_observer_not_knows :
    ¬ fullInfo.Knows true 0 (fun z => z.1 = true) (true,false) := by
  intro knows
  exact Bool.noConfusion (knows (false,false) trivial rfl)

theorem joint_positive :
    JointRefines (fun _ : Bool => True) id id id id id id
      (fun h (a b : Bool) => a = h ∧ b = h) :=
  ⟨⟨false,trivial⟩,id,id,fun _ _ => ⟨⟨rfl,rfl⟩,rfl,rfl⟩⟩


def blocked : System Unit Unit where
  admitted := fun _ => True
  initial := fun _ => True
  initial_admitted := fun _ _ => trivial
  step := fun _ _ _ => False
  step_admitted := fun _ _ _ no => False.elim no

def loose : System Unit Unit where
  admitted := fun _ => True
  initial := fun _ => True
  initial_admitted := fun _ _ => trivial
  step := fun _ _ _ => True
  step_admitted := fun _ _ _ _ => ⟨trivial,trivial⟩

/-- Forward preservation alone can manufacture a spurious abstract act. -/
theorem forward_only_insufficient :
    (∀ x l y, blocked.step x l y → loose.step x l y) ∧
      ¬ Trace blocked [()] ∧ Trace loose [()] := by
  refine ⟨fun _ _ _ no => False.elim no,?_,⟨(),(),trivial,(),trivial,rfl⟩⟩
  rintro ⟨x,y,_,z,bad,_⟩
  exact bad

theorem missing_initial_image : ¬ (∀ k : Bool, ∃ h : Unit, (fun _ : Unit => false) h = k) := by
  intro onto
  obtain ⟨_,bad⟩ := onto true
  exact Bool.noConfusion bad

end Witness
end FRT.Continuation.SR7
