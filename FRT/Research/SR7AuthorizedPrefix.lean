import FRT.Research.SR7IntegratedBridge
import FRT.Research.SR7LawBridge

namespace FRT.Continuation.SR7.Integrated

open FRT.Continuation
open FRT.Continuation.SR6

abbrev Record := List SocialNorms.Payload × List Material.Key × List Lifecycle.Material.Act

/-- The trusted interpreter retains the one material state. The report
component is reduced to individually authorized payload lists, with lineage,
revision and ordering intact. Relay metadata and private endorsement are not
exposed by this record interface. Neither material nor the vector of all
records is an authorized policy input. -/
structure Reduced where
  material : Material.State
  reports : Nat → List SocialNorms.Payload

def reduce (s : State) : Reduced :=
  ⟨s.material,fun i => SocialNorms.view i s.log⟩

def Reduced.observe (s : Reduced) (i : Nat) : Record :=
  (s.reports i,s.material.receipts.filterMap (fun r => r.visible i),
    s.material.old.receipts.filterMap (fun r => r.visible i))

theorem observe_reduce (s : State) (i : Nat) :
    (reduce s).observe i = observe s i := rfl

def reportGate (c : Config) (s : Material.State) (a : Option Nat)
    (d : SocialNorms.Delivery) : Bool :=
  reportReady c (start s) a d

theorem report_gate_exact (c : Config) (s : State) (a : Option Nat)
    (d : SocialNorms.Delivery) :
    reportGate c s.material a d = reportReady c s a d := rfl

def reducedStep (c : Config) (s : Reduced) (e : Event) : Reduced :=
  {material := materialStep c s.material e
   reports := match e with
     | .report a d => fun i =>
       if reportGate c s.material a d && SocialNorms.visible i d
       then d.payload :: s.reports i else s.reports i
     | _ => s.reports}

theorem reduced_step_exact (c : Config) (s : State) (e : Event) :
    reduce (execute c s e) = reducedStep c (reduce s) e := by
  cases e with
  | material e => rfl
  | grant a k => rfl
  | endorse a i t v => rfl
  | report a d =>
    by_cases yes : reportReady c s a d = true
    · have eq : reportGate c s.material a d = true := yes
      simp only [execute,deliver,yes,ite_true,reduce,reducedStep,materialStep,eq,
        Bool.true_and]
      congr
      funext i
      by_cases visible : SocialNorms.visible i d = true
      · simp [SocialNorms.view,visible]
      · simp [SocialNorms.view,visible]
    · have eq : reportGate c s.material a d = false := by
        change reportReady c s a d = false
        cases h : reportReady c s a d with
        | false => rfl
        | true => exact False.elim (yes h)
      have no : reportReady c s a d = false := eq
      simp [execute,deliver,reduce,reducedStep,materialStep,eq,no]

def ordered (es : List Event) : List Event :=
  es.filter withdrawal ++ es.filter (fun e => !withdrawal e)

def reducedBatch (c : Config) (s : Reduced) (es : List Event) : Reduced :=
  (ordered es).foldl (reducedStep c) s

theorem reduce_fold (c : Config) (s : State) (es : List Event) :
    reduce (es.foldl (execute c) s) = es.foldl (reducedStep c) (reduce s) := by
  induction es generalizing s with
  | nil => rfl
  | cons e es ih =>
    simp only [List.foldl_cons]
    rw [ih,reduced_step_exact]

theorem reduce_batch (c : Config) (s : State) (es : List Event) :
    reduce (batch c s es) = reducedBatch c (reduce s) es := by
  unfold batch reducedBatch ordered
  rw [List.foldl_append,reduce_fold,reduce_fold]

/-- Audit booleans are for the analyst; not an actor-observable denial code.
For other ports the actual ordered after-state is retained instead of
misclassifying a stutter as a successful act. -/
def portAudit (c : Config) (s : Material.State) : Event → Option Bool
  | .report a d => some (reportGate c s a d)
  | .endorse a i _ _ => some ((a == some i) && c.material.knownAgent i)
  | e => materialAdmission c s e

structure Effect (X : Type) where
  request : Event
  admission : Option Bool
  after : X

def Effect.map {X Y : Type} (p : X → Y) (e : Effect X) : Effect Y :=
  ⟨e.request,e.admission,p e.after⟩

def effects {X : Type} (step : X → Event → X)
    (audit : X → Event → Option Bool) (s : X) : List Event → List (Effect X)
  | [] => []
  | e :: es =>
    let next := step s e
    ⟨e,audit s e,next⟩ :: effects step audit next es

theorem effects_map {X Y : Type} (p : X → Y)
    (f : X → Event → X) (g : Y → Event → Y)
    (a : X → Event → Option Bool) (b : Y → Event → Option Bool)
    (commute : ∀ s e, p (f s e) = g (p s) e)
    (audit : ∀ s e, a s e = b (p s) e) (s : X) (es : List Event) :
    (effects f a s es).map (Effect.map p) = effects g b (p s) es := by
  induction es generalizing s with
  | nil => rfl
  | cons e es ih =>
    simp only [effects,List.map_cons,Effect.map,commute,audit,ih]

structure Round (X : Type) where
  submitted : List Event
  executed : List (Effect X)
  after : X

def Round.map {X Y : Type} (p : X → Y) (r : Round X) : Round Y :=
  ⟨r.submitted,r.executed.map (Effect.map p),p r.after⟩

structure Prefix (X : Type) where
  initial : X
  rounds : List (Round X)
  current : X

def Prefix.start {X : Type} (s : X) : Prefix X := ⟨s,[],s⟩

def Prefix.map {X Y : Type} (p : X → Y) (h : Prefix X) : Prefix Y :=
  ⟨p h.initial,h.rounds.map (Round.map p),p h.current⟩

/-- At declared round t the observer sees only their own record snapshots
through that round. There is no hidden intra-round event count, relay,
audit reason, other actor record or material state in this interface. -/
def Prefix.record {X : Type} (obs : X → Nat → Record) (h : Prefix X)
    (i : Nat) (t : Time) : List Record :=
  (obs h.initial i :: h.rounds.map (fun r => obs r.after i)).take (t+1)

def fullNext (c : Config) (h : Prefix State) (es : List Event) : Prefix State :=
  let next := batch c h.current es
  let r : Round State := ⟨es,effects (execute c) (fun s => portAudit c s.material)
    h.current (ordered es),next⟩
  ⟨h.initial,h.rounds ++ [r],next⟩

def reducedNext (c : Config) (h : Prefix Reduced) (es : List Event) : Prefix Reduced :=
  let next := reducedBatch c h.current es
  let r : Round Reduced := ⟨es,effects (reducedStep c) (fun s => portAudit c s.material)
    h.current (ordered es),next⟩
  ⟨h.initial,h.rounds ++ [r],next⟩

abbrev projectPrefix := Prefix.map reduce

theorem prefix_next_exact (c : Config) (h : Prefix State) (es : List Event) :
    projectPrefix (fullNext c h es) = reducedNext c (projectPrefix h) es := by
  have eq := effects_map reduce (execute c) (reducedStep c)
    (fun s => portAudit c s.material) (fun s => portAudit c s.material)
    (reduced_step_exact c) (fun _ _ => rfl) h.current (ordered es)
  simp only [projectPrefix,Prefix.map,fullNext,reducedNext,List.map_append,
    List.map_cons,List.map_nil,Round.map,reduce_batch,eq]

theorem prefix_record_exact (h : Prefix State) (i : Nat) (t : Time) :
    (projectPrefix h).record Reduced.observe i t = h.record observe i t := by
  simp only [projectPrefix,Prefix.map,Prefix.record,List.map_map,Function.comp_def,
    Round.map,observe_reduce]

def fullHistory (c : Config) (s : State) (es : List (List Event)) : Prefix State :=
  es.foldl (fullNext c) (Prefix.start s)

def reducedHistory (c : Config) (s : Reduced) (es : List (List Event)) : Prefix Reduced :=
  es.foldl (reducedNext c) (Prefix.start s)

theorem prefix_fold_exact (c : Config) (h : Prefix State) (es : List (List Event)) :
    projectPrefix (es.foldl (fullNext c) h) = es.foldl (reducedNext c) (projectPrefix h) := by
  induction es generalizing h with
  | nil => rfl
  | cons e es ih =>
    simp only [List.foldl_cons]
    rw [ih,prefix_next_exact]

theorem history_exact (c : Config) (s : State) (es : List (List Event)) :
    projectPrefix (fullHistory c s es) = reducedHistory c (reduce s) es :=
  prefix_fold_exact c (Prefix.start s) es

/-- Both admissible sets are generated independently by their own
interpreters over the same declared seed/schedule domain. The domain is
chosen before evaluating histories and may restrict horizon and environment.
No arbitrary abstract history or inaccessible analyst record is admitted. -/
structure Domain (Seed : Type) where
  initial : Seed → State
  admissible : Seed → List (List Event) → Prop
  inhabited : ∃ seed es, admissible seed es

def fullInformation {Seed : Type} (c : Config) (d : Domain Seed) :
    Information Nat (Prefix State) (List Record) where
  admissible h := ∃ seed es, d.admissible seed es ∧ fullHistory c (d.initial seed) es = h
  observe i t h := h.record observe i t

def reducedInformation {Seed : Type} (c : Config) (d : Domain Seed) :
    Information Nat (Prefix Reduced) (List Record) where
  admissible h := ∃ seed es, d.admissible seed es ∧ reducedHistory c (reduce (d.initial seed)) es = h
  observe i t h := h.record Reduced.observe i t

theorem domain_image {Seed : Type} (c : Config) (d : Domain Seed) (k : Prefix Reduced) :
    (reducedInformation c d).admissible k ↔
      ∃ h, (fullInformation c d).admissible h ∧ projectPrefix h = k := by
  constructor
  · rintro ⟨seed,es,ok,eq⟩
    exact ⟨fullHistory c (d.initial seed) es,⟨seed,es,ok,rfl⟩,
      (history_exact c (d.initial seed) es).trans eq⟩
  · rintro ⟨h,⟨seed,es,ok,eq⟩,same⟩
    exact ⟨seed,es,ok,(history_exact c (d.initial seed) es).symm.trans
      ((congrArg projectPrefix eq).trans same)⟩

theorem integrated_cells {Seed : Type} (c : Config) (d : Domain Seed) (t : Time) :
    Cells (fullInformation c d) (reducedInformation c d) projectPrefix t := by
  refine ⟨fun h valid => (domain_image c d _).mpr ⟨h,valid,rfl⟩,?_,?_⟩
  · intro i h z _ _ same
    change (projectPrefix h).record Reduced.observe i t =
      (projectPrefix z).record Reduced.observe i t
    rw [prefix_record_exact,prefix_record_exact]
    exact same
  · intro i h k _ valid same
    obtain ⟨z,hz,eq⟩ := (domain_image c d k).mp valid
    refine ⟨z,hz,?_,eq⟩
    change h.record observe i t = z.record observe i t
    change (projectPrefix h).record Reduced.observe i t = k.record Reduced.observe i t at same
    rw [← eq,prefix_record_exact,prefix_record_exact] at same
    exact same

theorem domain_nonempty {Seed : Type} (c : Config) (d : Domain Seed) :
    (∃ h, (fullInformation c d).admissible h) ∧
    (∃ k, (reducedInformation c d).admissible k) := by
  obtain ⟨seed,es,ok⟩ := d.inhabited
  exact ⟨⟨_,seed,es,ok,rfl⟩,⟨_,seed,es,ok,rfl⟩⟩

theorem integrated_formula {Seed Atom : Type} (c : Config) (d : Domain Seed)
    (v : Atom → Prefix Reduced → Bool) (t : Time) (f : Formula Nat Atom)
    (h : Prefix State) (valid : (fullInformation c d).admissible h) :
    Formula.Holds (fullInformation c d) (fun a z => v a (projectPrefix z)) t f h ↔
      Formula.Holds (reducedInformation c d) v t f (projectPrefix h) :=
  formula_project (integrated_cells c d t) _ _ (fun _ _ _ => rfl) f h valid

theorem integrated_common {Seed : Type} (c : Config) (d : Domain Seed)
    (target : Prefix Reduced → Prop) (t : Time) (group : Nat → Prop)
    (h : Prefix State) (valid : (fullInformation c d).admissible h) :
    (fullInformation c d).Common group t (fun z => target (projectPrefix z)) h ↔
      (reducedInformation c d).Common group t target (projectPrefix h) :=
  common_project (integrated_cells c d t) group _ _ (fun _ _ => Iff.rfl) h valid

theorem history_invariant (c : Config) (s : State) (es : List (List Event))
    (supply : Nat → Nat) (good : Invariant c s supply) :
    Invariant c (fullHistory c s es).current supply := by
  have aux : ∀ (h : Prefix State) (rs : List (List Event)),
      Invariant c h.current supply →
      Invariant c (rs.foldl (fullNext c) h).current supply := by
    intro h rs
    induction rs generalizing h with
    | nil => exact id
    | cons e rs ih =>
      intro ok
      exact ih (fullNext c h e) (batch_invariant c h.current e supply ok)
  exact aux (Prefix.start s) es good

/-- The authoritative bundle receipt and debit are coupled to the same
actual current admission, and neither acts on the project/episode nor
writes grants or commitments. -/
theorem bundle_cross_invariant (c : Config) (s : State) (q : Material.Request)
    (yes : Material.allowed c.material s.material q = true) :
    let next := execute c s (.material (.bundle q))
    next.material.old.life.core.book =
      ResourceAllocation.debit s.material.old.life.core.book
        (Material.template c.material q.action).demand ∧
    next.material.receipts =
      ⟨q.action,(Material.footprint c.material q.action).observers⟩ :: s.material.receipts ∧
    next.material.old.life.core.projects = s.material.old.life.core.projects ∧
    next.material.old.life.core.episodes = s.material.old.life.core.episodes ∧
    next.material.grants = s.material.grants ∧
    next.material.commitments = s.material.commitments ∧
    next.log = s.log ∧ next.endorsement = s.endorsement := by
  have frame := Material.attempt_frame c.material s.material q
  exact ⟨Material.admitted_debit c.material s.material q yes,
    Material.admitted_receipt c.material s.material q yes,
    Material.support_not_achievement c.material s.material q,
    Material.episode_frame c.material s.material q,frame.2.2.2.2.2.1,
    frame.2.2.2.2.2.2,rfl,rfl⟩

theorem bundle_denial_frame (c : Config) (s : State) (q : Material.Request)
    (no : Material.allowed c.material s.material q = false) :
    execute c s (.material (.bundle q)) = s := by
  simp [execute,Material.execute,Material.denied_stutters c.material s.material q no]

end FRT.Continuation.SR7.Integrated
