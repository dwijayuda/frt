import FRT.Research.ConcernRecordError
import FRT.Theorems.Identifiability

namespace FRT.Continuation.SR6.Motive

/-- Signed task features, not interpersonal welfare or human worth.
    A comparison is usable only after independent menu/record validation. -/
structure Row where
  delta : List Int
  cost : Int
  helped : Bool
  deriving DecidableEq, Repr

structure Observation where
  delta : List Int
  cost : Int
  recorded : Option Bool
  exposed : Bool
  complete : Bool
  eligible : Bool
  voluntary : Bool

def Observation.validated (o : Observation) : Option Row :=
  if o.exposed && o.complete && o.eligible && o.voluntary then
    o.recorded.map (fun b => ⟨o.delta, o.cost, b⟩)
  else none

theorem unavailable_not_label (o : Observation) (h : o.eligible = false) :
    o.validated = none := by simp [Observation.validated, h]

theorem involuntary_not_label (o : Observation) (h : o.voluntary = false) :
    o.validated = none := by simp [Observation.validated, h]

theorem missing_not_label (o : Observation) (h : o.recorded = none) :
    o.validated = none := by
  unfold Observation.validated
  split <;> simp [h]

def dot : List Int → List Int → Int
  | a :: xs, b :: ys => a*b + dot xs ys
  | _, _ => 0

def Row.base (theta : List Int) (r : Row) : Int := dot theta r.delta - r.cost

def weak (z : Int) (label : Bool) : Bool :=
  if label then decide (0 ≤ z) else decide (z ≤ 0)

theorem tie (b : Bool) : weak 0 b = true := by cases b <;> decide

theorem opposite {z : Int} {b : Bool} (h : weak z b = false) : weak z (!b) = true := by
  cases b <;> simp [weak] at * <;> omega

abbrev Scored := Int × Bool

/-- Minimum flips for a *fixed joint nuisance vector*. Each label is
    compared at its own score, preserving ties. -/
def minFlips : List Scored → Nat
  | [] => 0
  | (z,b) :: rest => minFlips rest + if weak z b then 0 else 1

inductive Repair : List Scored → Nat → Prop where
  | nil : Repair [] 0
  | keep {z b rest n} : weak z b = true → Repair rest n → Repair ((z,b)::rest) n
  | flip {z b rest n} : weak z (!b) = true → Repair rest n → Repair ((z,b)::rest) (n+1)

theorem repair_min (xs : List Scored) : Repair xs (minFlips xs) := by
  induction xs with
  | nil => exact .nil
  | cons p rest ih =>
    obtain ⟨z,b⟩ := p
    cases h : weak z b with
    | true => simpa [minFlips,h] using Repair.keep h ih
    | false => simpa [minFlips,h] using Repair.flip (opposite h) ih

theorem Repair.minimum {xs n} (h : Repair xs n) : minFlips xs ≤ n := by
  induction h with
  | nil => simp [minFlips]
  | keep yes _ ih => simpa [minFlips,yes] using ih
  | flip _ _ ih =>
    simp only [minFlips]
    split <;> omega

def sized (theta : List Int) (rows : List Row) (eta : List Int) : Bool :=
  (eta.length == rows.length) && rows.all (fun r => r.delta.length == theta.length)

def scored (theta : List Int) : List Row → List Int → List Scored
  | r :: rs, e :: es => (r.base theta + e,r.helped) :: scored theta rs es
  | _, _ => []

def witness (theta : List Int) (rows : List Row) (eta : List Int) (budget : Nat) : Bool :=
  sized theta rows eta && decide (minFlips (scored theta rows eta) ≤ budget)

theorem witness_exact (theta : List Int) (rows : List Row) (eta : List Int) (budget : Nat) :
    witness theta rows eta budget = true ↔
      sized theta rows eta = true ∧
      ∃ n, Repair (scored theta rows eta) n ∧ n ≤ budget := by
  constructor
  · intro h
    have p := Bool.and_eq_true_iff.mp h
    exact ⟨p.1,minFlips _,repair_min _,of_decide_eq_true p.2⟩
  · rintro ⟨sz,n,h,le⟩
    exact Bool.and_eq_true_iff.mpr ⟨sz,decide_eq_true (Nat.le_trans h.minimum le)⟩

/-- D is an explicit joint finite domain; no Cartesian completion. Empty D
    is not unconstrained. Mis-sized vectors cannot silently truncate. -/
def identified (grid : List (List Int)) (rows : List Row) (domain : List (List Int))
    (budget : Nat) : List (List Int) :=
  grid.filter (fun theta => domain.any (fun eta => witness theta rows eta budget))

theorem identified_exact (grid : List (List Int)) (rows : List Row)
    (domain : List (List Int)) (budget : Nat) (theta : List Int) :
    theta ∈ identified grid rows domain budget ↔
      theta ∈ grid ∧ ∃ eta ∈ domain, sized theta rows eta = true ∧
      ∃ n, Repair (scored theta rows eta) n ∧ n ≤ budget := by
  simp only [identified,List.mem_filter,List.any_eq_true,witness_exact]

theorem empty_domain (grid : List (List Int)) (rows : List Row) (k : Nat) :
    identified grid rows [] k = [] := by simp [identified]

theorem empty_records (grid : List (List Int)) (k : Nat) :
    identified grid [] [[]] k = grid := by simp [identified,witness,sized,scored,minFlips]

/-- Target image, not marginal rectangles. Duplicate target values are harmless. -/
def targetImage {T : Type} (target : List Int → T) (grid : List (List Int))
    (rows : List Row) (domain : List (List Int)) (k : Nat) : List T :=
  (identified grid rows domain k).map target

theorem image_exact {T : Type} (target : List Int → T) (grid : List (List Int))
    (rows : List Row) (domain : List (List Int)) (k : Nat) (t : T) :
    t ∈ targetImage target grid rows domain k ↔
      ∃ theta ∈ identified grid rows domain k, target theta = t := by
  simp [targetImage,List.mem_map]

/-- Independent interval feasibility for one label. The joint-domain
    algorithm above is authoritative when nuisance is coupled. -/
def endpoint (z : Int) (b : Bool) (lo hi : Int) : Bool :=
  decide (lo ≤ hi) && (if b then weak (z+hi) true else weak (z+lo) false)

theorem endpoint_exact (z : Int) (b : Bool) (lo hi : Int) :
    endpoint z b lo hi = true ↔ ∃ e : Int, lo ≤ e ∧ e ≤ hi ∧ weak (z+e) b = true := by
  constructor
  · intro h
    have p := Bool.and_eq_true_iff.mp h
    have ordered : lo ≤ hi := of_decide_eq_true p.1
    cases b
    · exact ⟨lo,Int.le_refl lo,ordered,p.2⟩
    · exact ⟨hi,ordered,Int.le_refl hi,p.2⟩
  · rintro ⟨e,low,high,yes⟩
    have ordered := Int.le_trans low high
    cases b <;> simp [endpoint,weak] at * <;> omega

/-- Finite rectangular domains: no dependence is manufactured from marginal
    lists. A missing list gives no joint vectors; zero coordinates give [[]]. -/
def product : List (List Int) → List (List Int)
  | [] => [[]]
  | xs :: xss => xs.flatMap (fun x => (product xss).map (fun ys => x::ys))

inductive CoordinateWitness : List (List Int) → List Int → Prop where
  | nil : CoordinateWitness [] []
  | cons {xs xss x ys} : x ∈ xs → CoordinateWitness xss ys →
      CoordinateWitness (xs::xss) (x::ys)

theorem product_exact (xs : List (List Int)) (es : List Int) :
    es ∈ product xs ↔ CoordinateWitness xs es := by
  induction xs generalizing es with
  | nil =>
    constructor
    · intro h
      have eq : es = [] := by simpa [product] using h
      subst es
      exact .nil
    · intro h
      cases h
      simp [product]
  | cons xs rest ih =>
    constructor
    · intro h
      obtain ⟨x,hx,hy⟩ := List.mem_flatMap.mp h
      obtain ⟨ys,hys,eq⟩ := List.mem_map.mp hy
      subst es
      exact .cons hx ((ih ys).mp hys)
    · intro h
      cases h with
      | cons hx hy =>
        exact List.mem_flatMap.mpr ⟨_,hx,List.mem_map.mpr ⟨_,(ih _).mpr hy,rfl⟩⟩

/-- Two explicit rivals have identical scores on diagonal gain contrasts.
    No observation decoder may distinguish distinct targets on a common fiber. -/
theorem diagonal_rivals (g cost : Int) (b : Bool) :
    weak (Row.base [2,0] ⟨[g,g],cost,b⟩) b =
      weak (Row.base [0,2] ⟨[g,g],cost,b⟩) b := by
  simp [Row.base,dot,Int.add_comm]

theorem separating_contrast :
    weak (Row.base [2,0] ⟨[1,0],1,true⟩) true = true ∧
      weak (Row.base [0,2] ⟨[1,0],1,true⟩) true = false := by decide

theorem offset_rival (x y offset : Int) : x + y = (x+offset) + (y-offset) := by omega

theorem no_decoder {H O T : Type} (obs : H → O) (target : H → T) {h k : H}
    (same : obs h = obs k) (different : target h ≠ target k) :
    ¬ ∃ decode : FRT.Image obs → T, ∀ z, decode (FRT.toImage obs z) = target z :=
  FRT.no_image_decoder same different

/-- CF01 and CF04/05 reuse on the exact scalar score/cost interpretation. -/
def scalarScores (s : Int) (rs : List Concern.Response) : List Scored :=
  rs.map (fun r => (s-r.cost,r.helped))

theorem scalar_weak (s : Int) (r : Concern.Response) :
    weak (s-r.cost) r.helped = true ↔ r.compatible s := by
  cases r with
  | mk cost b => cases b <;> simp [weak,Concern.Response.compatible] <;> omega

theorem scalar_flips (s : Int) (rs : List Concern.Response) :
    minFlips (scalarScores s rs) = Concern.violations s rs := by
  induction rs with
  | nil => rfl
  | cons r rest ih =>
    have same : minFlips (rest.map (fun r => (s-r.cost,r.helped))) =
        Concern.violations s rest := ih
    simp only [scalarScores,List.map_cons,minFlips,Concern.violations,same]
    by_cases h : r.compatible s
    · simp [h,(scalar_weak s r).mpr h]
    · have no : weak (s-r.cost) r.helped = false := by
        cases he : weak (s-r.cost) r.helped
        · rfl
        · exact False.elim (h ((scalar_weak s r).mp he))
      simp [h,no]

theorem scalar_pooled (prior : Concern.Interval) (before after : List Concern.Response)
    (budget drift : Nat) (response : Int) :
    (∃ x y : Int, Concern.Within prior x ∧ Concern.Within prior y ∧
      minFlips (scalarScores x before) + minFlips (scalarScores y after) ≤ budget ∧
      Concern.Within (-(drift : Int),drift) (y-x-response)) ↔
      ∃ bounds ∈ Concern.responsesWithErrors prior before after budget drift,
        Concern.Within bounds response := by
  simp only [scalar_flips]
  exact (Concern.responsesWithErrors_exact prior before after budget drift response).symm

theorem scalar_zero_budget (prior : Concern.Interval) (before after : List Concern.Response)
    (drift : Nat) (response : Int) :
    (∃ x y : Int, Concern.Within prior x ∧ Concern.Within prior y ∧
      minFlips (scalarScores x before) + minFlips (scalarScores y after) ≤ 0 ∧
      Concern.Within (-(drift : Int),drift) (y-x-response)) ↔
      Concern.feasible prior before after drift response := by
  simp only [scalar_flips]
  exact Concern.feasibleWithErrors_zero_iff prior before after drift response

/-- Preserve the reasons a comparison was not validated in a private
    analyst record. These are not inferred motives or public receipts. -/
def Observation.exclusionTags (o : Observation) : List String :=
  (([("unexposed",o.exposed),("incomplete",o.complete),("ineligible",o.eligible),
      ("involuntary",o.voluntary),("missing-label",o.recorded.isSome)] :
      List (String × Bool)).filter (fun p => !p.2)).map Prod.fst

theorem Observation.exclusions_exact (o : Observation) :
    o.exclusionTags.isEmpty = o.validated.isSome := by
  obtain ⟨d,c,label,exposed,complete,eligible,voluntary⟩ := o
  cases exposed <;> cases complete <;> cases eligible <;> cases voluntary <;>
    cases label <;> rfl

end FRT.Continuation.SR6.Motive
