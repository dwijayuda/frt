import FRT.Research.SocialNorms
import FRT.Research.EndogenousDynamics
import FRT.Research.Policy
import FRT.Stochastic.Controlled
import FRT.Theorems.Identifiability

namespace FRT.Continuation.Coevolution

abbrev Links := Bool × Bool

def any (p : Links) : Bool := p.1 || p.2

/-- A three-agent star: a focal local bit and the two previously realized
contact edges. Contacts are not relationship episodes or personal grants.
Peer traits and common context arrive as explicit exogenous inputs. -/
structure Star where
  focal : Bool
  links : Links

structure Input where
  peers : Links
  context : Links
  permit : Links
  withhold : Links
  noise : Bool

set_option genCtorIdx false in
inductive Mechanism where
  | influence
  | selection
  | common

/-- Similarity or previous contact can make a candidate edge available.
This is a synthetic feedback rule, not a law of human tie formation. -/
def ready (s : Star) (peers : Links) : Links :=
  (s.focal == peers.1 || s.links.1, s.focal == peers.2 || s.links.2)

def offer (m : Mechanism) (s : Star) (z : Input) : Links :=
  match m with
  | .common => z.context
  | _ => ready s z.peers

def admitted (candidate permit withhold : Links) : Links :=
  (candidate.1 && permit.1 && !withhold.1,
   candidate.2 && permit.2 && !withhold.2)

def step (m : Mechanism) (s : Star) (z : Input) : Star :=
  let edges := admitted (offer m s z) z.permit z.withhold
  let outcome := match m with
    | .influence => any edges
    | .selection => any (ready s z.peers)
    | .common => any z.context
  ⟨outcome,edges⟩

/-- Analyst's declared ordinary record: realized contacts and a potentially
misclassified local bit. Not an unrestricted actor observation. -/
abbrev Record := Links × Bool

def record (s : Star) (noise : Bool) : Record :=
  (s.links, s.focal != noise)

def ordinaryInput (s : Star) (peers : Links) (noise : Bool) : Input :=
  ⟨peers,ready s peers,(true,true),(false,false),noise⟩

theorem ordinary_step_equal (m : Mechanism) (s : Star) (peers : Links) (noise : Bool) :
    step m s (ordinaryInput s peers noise) =
      step .influence s (ordinaryInput s peers noise) := by
  cases m <;> simp [step, offer, ordinaryInput, admitted, any]

/-- The coupling of context to readiness and permissive ordinary guards
is explicit. Equality does not extend to arbitrary histories or policies. -/
def ordinaryTrace (m : Mechanism) (s : Star) : List (Links × Bool) → List Record
  | [] => []
  | (p,n) :: rest =>
    let t := step m s (ordinaryInput s p n)
    record t n :: ordinaryTrace m t rest

theorem ordinary_trace_equal (m : Mechanism) (s : Star) (zs : List (Links × Bool)) :
    ordinaryTrace m s zs = ordinaryTrace .influence s zs := by
  induction zs generalizing s with
  | nil => rfl
  | cons z rest ih =>
    rcases z with ⟨p,n⟩
    simp only [ordinaryTrace, ordinary_step_equal m s p n, ih]

theorem withheld_left (candidate permit withhold : Links) (h : withhold.1 = true) :
    (admitted candidate permit withhold).1 = false := by simp [admitted, h]

theorem denied_left (candidate permit withhold : Links) (h : permit.1 = false) :
    (admitted candidate permit withhold).1 = false := by simp [admitted, h]

def witness : Star := ⟨true,(false,false)⟩
def noContact : Input := ⟨(true,true),(true,true),(true,true),(true,true),false⟩
def contextOff : Input := ⟨(true,true),(false,false),(true,true),(true,true),false⟩

theorem withholding_separates :
    (step .influence witness noContact).focal ≠
      (step .selection witness noContact).focal ∧
    (step .influence witness noContact).focal ≠
      (step .common witness noContact).focal := by decide

theorem context_separates :
    (step .selection witness contextOff).focal ≠
      (step .common witness contextOff).focal := by decide

/-- Four-agent exposure witness: focal own assignment and three peers.
The own-assignment-only mapping loses interference. -/
def exposure4 (a : Bool × Bool × Bool × Bool) : Bool :=
  a.2.1 || a.2.2.1 || a.2.2.2

theorem own_assignment_not_exposure :
    ((false,false,false,false) : Bool × Bool × Bool × Bool).1 =
      ((false,false,false,true) : Bool × Bool × Bool × Bool).1 ∧
    exposure4 (false,false,false,false) ≠ exposure4 (false,false,false,true) := by decide

/-- A four-agent star, with three exogenous peer bits and realized edges.
This extension retains the same restricted similarity/previous-edge rule.
The all-edges withholding choice is a synthetic opportunity restriction,
not authority to compel participation in the ordinary regime. -/
abbrev ThreeLinks := Bool × Bool × Bool

structure Star4 where
  focal : Bool
  links : ThreeLinks

def ready4 (s : Star4) (peers : ThreeLinks) : ThreeLinks :=
  (s.focal == peers.1 || s.links.1,
   s.focal == peers.2.1 || s.links.2.1,
   s.focal == peers.2.2 || s.links.2.2)

def any4 (a : ThreeLinks) : Bool := a.1 || a.2.1 || a.2.2

def step4 (m : Mechanism) (s : Star4) (peers context : ThreeLinks)
    (withhold : Bool) : Star4 :=
  let candidates := if withhold then (false,false,false) else
    match m with
    | .common => context
    | _ => ready4 s peers
  ⟨match m with
    | .influence => any4 candidates
    | .selection => any4 (ready4 s peers)
    | .common => any4 context,
   candidates⟩

theorem ordinary4_equal (m : Mechanism) (s : Star4) (peers : ThreeLinks) :
    step4 m s peers (ready4 s peers) false =
      step4 .influence s peers (ready4 s peers) false := by
  cases m <;> rfl

theorem withhold4_no_edges (m : Mechanism) (s : Star4)
    (peers context : ThreeLinks) :
    (step4 m s peers context true).links = (false,false,false) := by
  cases m <;> rfl

/-- A structural identified set relative to a declared candidate list
and exact observed signature (e.g. a normalized law on a common scale).
It is not a finite-sample confidence set or a claim of exhaustive human
mechanisms. Repeated target values may appear; membership is set-like. -/
def compatibleCandidates [DecidableEq O] (signature : M → O)
    (observed : O) (candidates : List M) : List M :=
  candidates.filter fun m => decide (signature m = observed)

theorem mem_compatible_iff [DecidableEq O] (signature : M → O)
    (observed : O) (candidates : List M) (m : M) :
    m ∈ compatibleCandidates signature observed candidates ↔
      m ∈ candidates ∧ signature m = observed := by
  simp [compatibleCandidates]

def identifiedTargets [DecidableEq O] (signature : M → O) (target : M → T)
    (observed : O) (candidates : List M) : List T :=
  (compatibleCandidates signature observed candidates).map target

theorem mem_identified_iff [DecidableEq O] (signature : M → O) (target : M → T)
    (observed : O) (candidates : List M) (t : T) :
    t ∈ identifiedTargets signature target observed candidates ↔
      ∃ m ∈ candidates, signature m = observed ∧ target m = t := by
  simp [identifiedTargets, List.mem_map, mem_compatible_iff, and_assoc]

/-- A fixed finite synthetic assignment design (one atom per list entry).
Positive exposure counts are needed before a conditional mean is defined.
No estimator or causal identification from observational conditioning. -/
def exposureCount (mapping : A → Bool) (wanted : Bool) (design : List A) : Nat :=
  (design.filter fun a => mapping a == wanted).length

def conditionalCount (mapping outcome : A → Bool) (wanted : Bool) (design : List A) :
    Option (Nat × Nat) :=
  let den := exposureCount mapping wanted design
  if den == 0 then none
  else some ((design.filter fun a => (mapping a == wanted) && outcome a).length,den)

theorem zero_mass_undefined (mapping outcome : A → Bool) (wanted : Bool) (design : List A)
    (h : exposureCount mapping wanted design = 0) :
    conditionalCount mapping outcome wanted design = none := by simp [conditionalCount,h]

/-- The scalar outcome contrast is a specified finite-regime estimand,
not the observed difference of means among realized contacts. -/
def effectNumerator (yes no : A → Bool) (population : List A) : Int :=
  Int.ofNat (population.filter yes).length - Int.ofNat (population.filter no).length

/-- Same support does not determine normalized initial law. -/
def initHeavyFalse : List Bool := [false,false,false,true]
def initHeavyTrue : List Bool := [false,true,true,true]

theorem initial_mass_mismatch :
    (∀ b : Bool, b ∈ initHeavyFalse ↔ b ∈ initHeavyTrue) ∧
    (initHeavyFalse.filter id).length ≠ (initHeavyTrue.filter id).length := by
  constructor
  · intro b
    cases b <;> decide
  · decide

def alignedDraws : List Links := [(false,false),(true,true)]
def opposedDraws : List Links := [(false,true),(true,false)]

theorem equal_local_opposite_joint :
    (alignedDraws.filter Prod.fst).length = (opposedDraws.filter Prod.fst).length ∧
    (alignedDraws.filter Prod.snd).length = (opposedDraws.filter Prod.snd).length ∧
    (alignedDraws.filter fun a => a.1 == a.2).length ≠
      (opposedDraws.filter fun a => a.1 == a.2).length := by decide

theorem hidden_bit_no_local_policy :
    ¬ ∃ choose : Unit → Bool, ∀ b : Bool, choose () = b := by
  rintro ⟨choose,h⟩
  exact Bool.noConfusion ((h false).symm.trans (h true))

theorem pointwise_not_uniform :
    (∀ b : Bool, ∃ a : Bool, a = b) ∧
    ¬ (∃ choose : Unit → Bool, ∀ b : Bool, choose () = b) :=
  ⟨fun b => ⟨b,rfl⟩,hidden_bit_no_local_policy⟩

/-- A fixed compatible joint policy uses the declared shared record and
shared device draw. The environment draw is separate; the joint seed law
can correlate draws across actors, environment, time and initial state. -/
abbrev Draw (D E : Type) := D × E

def trace (advance : X → A → E → X × O)
    (choose : List O → D → A) (past : List O) (x : X) :
    List (Draw D E) → List O
  | [] => []
  | z :: zs =>
    let next := advance x (choose past z.1) z.2
    next.2 :: trace advance choose (past ++ [next.2]) next.1 zs

theorem trace_projection (p : X → Y)
    (f : X → A → E → X × O) (g : Y → A → E → Y × O)
    (joint : ∀ x a e, p (f x a e).1 = (g (p x) a e).1 ∧
      (f x a e).2 = (g (p x) a e).2)
    (choose : List O → D → A) (past : List O) (x : X)
    (zs : List (Draw D E)) :
    trace f choose past x zs = trace g choose past (p x) zs := by
  induction zs generalizing x past with
  | nil => rfl
  | cons z zs ih =>
    have h := joint x (choose past z.1) z.2
    simp only [trace]
    rw [← h.1, ← h.2, ih]

/-- Uniform finite seed lists encode rational probability by multiplicity.
Equality of the projected *joint* initial state/draw list is stronger
than equality of support. With equal positive list size and pointwise
joint transition/report compatibility it gives exact transcript law for
the same observation-measurable joint policy, including adaptive ones.
This is a coupled deterministic-seed subclass, not arbitrary kernels or
bidirectional decentralized strategy equivalence. Initial records empty. -/
theorem seed_law_projection (p : X → Y)
    (f : X → A → E → X × O) (g : Y → A → E → Y × O)
    (joint : ∀ x a e, p (f x a e).1 = (g (p x) a e).1 ∧
      (f x a e).2 = (g (p x) a e).2)
    (choose : List O → D → A)
    (full : List (X × List (Draw D E))) (reduced : List (Y × List (Draw D E)))
    (initial : full.map (fun z => (p z.1,z.2)) = reduced) :
    full.map (fun z => trace f choose [] z.1 z.2) =
      reduced.map (fun z => trace g choose [] z.1 z.2) := by
  rw [← initial]
  clear initial reduced
  induction full with
  | nil => rfl
  | cons z zs ih =>
    simp only [List.map_cons]
    rw [trace_projection p f g joint choose [] z.1 z.2, ih]

/-- Positive seed size and exact event count are inherited from the
same joint initial pushforward. This is an equality of numerator and
denominator, so no floating point or independence assumption is needed. -/
theorem seed_denominator (p : X → Y)
    (full : List (X × List (Draw D E))) (reduced : List (Y × List (Draw D E)))
    (initial : full.map (fun z => (p z.1,z.2)) = reduced)
    (positive : 0 < full.length) :
    full.length = reduced.length ∧ 0 < reduced.length := by
  have h := congrArg List.length initial
  simp only [List.length_map] at h
  exact ⟨h,h ▸ positive⟩

/-- Same normalized controlled transcript laws under every permitted
policy cannot identify a different target. Policy space is explicitly
restricted; no assertion that all forced words are feasible. -/
theorem controlled_target_not_identified
    {records : FRT.FiniteIndex O} {actions : FRT.FiniteIndex A} {i d p : Nat}
    (M : FRT.Controlled X A O records i d) (N : FRT.Controlled Y A O records i d)
    (permitted : FRT.CausalPolicy A O actions p → Prop)
    (equal : ∀ policy, permitted policy → ∀ path,
      M.joint policy.weight path = N.joint policy.weight path)
    (left right : T) (different : left ≠ right) :
    ¬ ∃ decode : ((Subtype permitted) → FRT.Transcript A O → Nat) → T,
      decode (fun c path => M.joint c.val.weight path) = left ∧
      decode (fun c path => N.joint c.val.weight path) = right := by
  rintro ⟨decode,hM,hN⟩
  have h : (fun (c : Subtype permitted) path => M.joint c.val.weight path) =
      (fun (c : Subtype permitted) path => N.joint c.val.weight path) := by
    funext c path
    exact equal c.val c.property path
  exact different (hM.symm.trans ((congrArg decode h).trans hN))

open SocialRoles ResourceAllocation SocialNorms

namespace Guarded
variable {Role : Type v} {Group : Type w} {Scope : Type s} {Act : Type a} {Key : Type k}
variable [DecidableEq Role] [DecidableEq Group] [DecidableEq Scope] [DecidableEq Key]

/-- A regime may withhold an opportunity (abstain) or submit a request.
It cannot force acceptance. The actual SR3 adapter decides on the current
footprint, grants, willingness, controllers, stock and institutions. -/
def submit (c : SocialNorms.Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (withhold : Bool) : NormState Role Group Scope Act Key :=
  if withhold then s else c.material s (.proposal q)

theorem withheld (c : SocialNorms.Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act) :
    submit c s q true = s := rfl

theorem denied_stutters (c : SocialNorms.Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act) (w : Bool)
    (h : c.allowed s q = false) : submit c s q w = s := by
  cases w with
  | true => rfl
  | false =>
    by_cases e : c.eligible s.core q.action = true
    · have denied : c.rules.allowed s.core q = false := by simpa [SocialNorms.Config.allowed,e] using h
      simp [submit, SocialNorms.Config.material,e,c.rules.blocked_stutters s.core q denied]
    · simp [submit, SocialNorms.Config.material,e]

theorem submit_balanced (c : SocialNorms.Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act) (w : Bool)
    (supply : Key → Nat) (h : s.core.book.Balanced supply) :
    (submit c s q w).core.book.Balanced supply := by
  cases w with
  | true => exact h
  | false => exact c.material_balanced s (.proposal q) supply h

/-- An explicitly supplied local response is separate from the material
effect. Refusal does not authorize a joint update, nor assert that local
state must remain fixed. This is not a model of involuntary human change. -/
def submitWithReaction (c : SocialNorms.Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act) (w : Bool)
    (reaction : X → X) (x : X) : X × NormState Role Group Scope Act Key :=
  (reaction x, submit c s q w)

theorem denied_reaction_frame (c : SocialNorms.Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act) (w : Bool)
    (reaction : X → X) (x : X) (h : c.allowed s q = false) :
    submitWithReaction c s q w reaction x = (reaction x,s) := by
  simp [submitWithReaction, denied_stutters c s q w h]

end Guarded

end FRT.Continuation.Coevolution
