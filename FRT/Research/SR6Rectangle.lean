import FRT.Research.SR6Motive

namespace FRT.Continuation.SR6.Motive

/-- A row and its declared independent integer nuisance interval. -/
structure Window where
  row : Row
  lo : Int
  hi : Int

def Window.values (w : Window) : List Int :=
  (List.range (w.hi - w.lo + 1).toNat).map (fun (n : Nat) => w.lo + (n : Int))

theorem values_exact (w : Window) (e : Int) :
    e ∈ w.values ↔ w.lo ≤ e ∧ e ≤ w.hi := by
  unfold Window.values
  constructor
  · intro h
    obtain ⟨n, hn, eq⟩ := List.mem_map.mp h
    have lt := List.mem_range.mp hn
    omega
  · rintro ⟨lo,hi⟩
    refine List.mem_map.mpr ⟨(e-w.lo).toNat,List.mem_range.mpr ?_,?_⟩ <;> omega

def Window.best (w : Window) : Int := if w.row.helped then w.hi else w.lo

def Window.loss (w : Window) (theta : List Int) : Nat :=
  if endpoint (w.row.base theta) w.row.helped w.lo w.hi then 0 else 1

def rectangularDomain (ws : List Window) : List (List Int) :=
  product (ws.map Window.values)

def rectangularLoss (theta : List Int) (ws : List Window) : Nat :=
  (ws.map (fun w => w.loss theta)).sum

def rectangularValid (ws : List Window) : Prop :=
  ∀ w ∈ ws, w.lo ≤ w.hi

theorem best_mem (w : Window) (good : w.lo ≤ w.hi) :
    w.best ∈ w.values := by
  apply (values_exact w _).mpr
  cases h : w.row.helped <;> simp [Window.best,h,good]

theorem best_loss (w : Window) (theta : List Int) (good : w.lo ≤ w.hi) :
    (if weak (w.row.base theta+w.best) w.row.helped then 0 else 1 : Nat) =
      w.loss theta := by
  cases h : w.row.helped <;> simp [Window.loss,endpoint,Window.best,h,good]

theorem row_lower (w : Window) (theta : List Int) (e : Int) (member : e ∈ w.values) :
    w.loss theta ≤ (if weak (w.row.base theta+e) w.row.helped then 0 else 1 : Nat) := by
  cases h : weak (w.row.base theta+e) w.row.helped with
  | true =>
    have b := (values_exact w e).mp member
    have yes := (endpoint_exact (w.row.base theta) w.row.helped w.lo w.hi).mpr
      ⟨e,b.1,b.2,h⟩
    simp [Window.loss,yes]
  | false =>
    unfold Window.loss
    split <;> decide

theorem rectangular_cons (w : Window) (ws : List Window) (eta : List Int) :
    eta ∈ rectangularDomain (w::ws) ↔
      ∃ e ∈ w.values, ∃ es ∈ rectangularDomain ws, eta = e::es := by
  simp only [rectangularDomain,List.map_cons,product,List.mem_flatMap,List.mem_map]
  constructor
  · rintro ⟨e,he,es,hs,eq⟩
    exact ⟨e,he,es,hs,eq.symm⟩
  · rintro ⟨e,he,es,hs,eq⟩
    exact ⟨e,he,es,hs,eq.symm⟩

theorem domain_length (ws : List Window) (eta : List Int)
    (h : eta ∈ rectangularDomain ws) : eta.length = ws.length := by
  induction ws generalizing eta with
  | nil => simpa [rectangularDomain,product] using h
  | cons w ws ih =>
    obtain ⟨e,_,es,hes,rfl⟩ := (rectangular_cons w ws eta).mp h
    simp [ih es hes]

theorem rectangle_lower (theta : List Int) (ws : List Window) (eta : List Int)
    (h : eta ∈ rectangularDomain ws) :
    rectangularValid ws ∧ rectangularLoss theta ws ≤
      minFlips (scored theta (ws.map Window.row) eta) := by
  induction ws generalizing eta with
  | nil =>
    have eq : eta = [] := by simpa [rectangularDomain,product] using h
    subst eta
    simp [rectangularValid,rectangularLoss,scored,minFlips]
  | cons w ws ih =>
    obtain ⟨e,he,es,hes,rfl⟩ := (rectangular_cons w ws eta).mp h
    obtain ⟨valid,lower⟩ := ih es hes
    have b := (values_exact w e).mp he
    have head := row_lower w theta e he
    refine ⟨?_,?_⟩
    · intro t ht
      rcases List.mem_cons.mp ht with eq | mem
      · subst t
        exact Int.le_trans b.1 b.2
      · exact valid t mem
    · change w.loss theta + rectangularLoss theta ws ≤
        minFlips (scored theta (ws.map Window.row) es) +
          (if weak (w.row.base theta+e) w.row.helped then 0 else 1)
      omega

theorem rectangle_attains (theta : List Int) (ws : List Window)
    (good : rectangularValid ws) :
    (ws.map Window.best) ∈ rectangularDomain ws ∧
      minFlips (scored theta (ws.map Window.row) (ws.map Window.best)) =
        rectangularLoss theta ws := by
  induction ws with
  | nil => simp [rectangularDomain,product,rectangularLoss,scored,minFlips]
  | cons w ws ih =>
    have head := good w (by simp)
    have rest : rectangularValid ws := fun t ht => good t (List.mem_cons_of_mem _ ht)
    obtain ⟨mem,eq⟩ := ih rest
    refine ⟨(rectangular_cons w ws _).mpr ⟨w.best,best_mem w head,ws.map Window.best,mem,rfl⟩,?_⟩
    change minFlips (scored theta (ws.map Window.row) (ws.map Window.best)) +
      (if weak (w.row.base theta+w.best) w.row.helped then 0 else 1) =
      w.loss theta + rectangularLoss theta ws
    rw [eq,best_loss w theta head]
    omega

/-- D2: the optimized rectangular result is exactly the original joint witness
    model, including malformed dimensions, empty rectangles, and pooled errors. -/
theorem rectangular_exact (grid : List (List Int)) (theta : List Int)
    (ws : List Window) (k : Nat) :
    theta ∈ identified grid (ws.map Window.row) (rectangularDomain ws) k ↔
      theta ∈ grid ∧ rectangularValid ws ∧
      (∀ w ∈ ws, w.row.delta.length = theta.length) ∧ rectangularLoss theta ws ≤ k := by
  constructor
  · intro h
    obtain ⟨inside,eta,mem,size,n,repair,budget⟩ :=
      (identified_exact grid (ws.map Window.row) (rectangularDomain ws) k theta).mp h
    obtain ⟨valid,bound⟩ := rectangle_lower theta ws eta mem
    have dims := (Bool.and_eq_true_iff.mp size).2
    refine ⟨inside,valid,?_,Nat.le_trans bound (Nat.le_trans repair.minimum budget)⟩
    intro w hw
    have m : w.row ∈ ws.map Window.row := List.mem_map.mpr ⟨w,hw,rfl⟩
    exact of_decide_eq_true (List.all_eq_true.mp dims w.row m)
  · rintro ⟨inside,valid,dims,budget⟩
    obtain ⟨mem,eq⟩ := rectangle_attains theta ws valid
    apply (identified_exact grid (ws.map Window.row) (rectangularDomain ws) k theta).mpr
    refine ⟨inside,ws.map Window.best,mem,?_,_,repair_min _,?_⟩
    · unfold sized
      apply Bool.and_eq_true_iff.mpr
      refine ⟨by simp,List.all_eq_true.mpr ?_⟩
      intro r hr
      obtain ⟨w,hw,rfl⟩ := List.mem_map.mp hr
      simp [dims w hw]
    · simpa [eq] using budget

/-- Any feasible restricted joint domain inside the rectangle satisfies the
    endpoint lower bound; the converse is not valid for correlated returns. -/
theorem correlated_outer (theta : List Int) (ws : List Window)
    (d : List (List Int)) (k : Nat) (eta : List Int) (mem : eta ∈ d)
    (sub : ∀ es ∈ d, es ∈ rectangularDomain ws)
    (yes : witness theta (ws.map Window.row) eta k = true) :
    rectangularValid ws ∧ rectangularLoss theta ws ≤ k := by
  obtain ⟨valid,lower⟩ := rectangle_lower theta ws eta (sub eta mem)
  exact ⟨valid,Nat.le_trans lower (of_decide_eq_true (Bool.and_eq_true_iff.mp yes).2)⟩

def scalarRows (rs : List Concern.Response) : List Row :=
  rs.map (fun r => ⟨[1],r.cost,r.helped⟩)

theorem scalar_bounds (prior : Concern.Interval) (rs : List Concern.Response) (s : Int) :
    Concern.Within (Concern.scoreBounds prior rs) s ↔
      Concern.Within prior s ∧
      ∀ r ∈ scalarRows rs, weak (r.base [s]) r.helped = true := by
  rw [Concern.within_scoreBounds]
  simp only [scalarRows,List.forall_mem_map,Row.base,dot,Int.mul_one,Int.add_zero,scalar_weak]

/-- CF02 under the original unit-gain, fixed integer scale and bounded private
    return drift assumptions. It is a compatibility set, not a causal estimate. -/
theorem scalar_contrast (prior : Concern.Interval) (before after : List Concern.Response)
    (drift : Nat) (response : Int) :
    (match Concern.responseBounds (Concern.scoreBounds prior before)
        (Concern.scoreBounds prior after) drift with
     | some b => Concern.Within b response | none => False) ↔
    ∃ x y, (Concern.Within prior x ∧
        ∀ r ∈ scalarRows before, weak (r.base [x]) r.helped = true) ∧
      (Concern.Within prior y ∧
        ∀ r ∈ scalarRows after, weak (r.base [y]) r.helped = true) ∧
      Concern.Within (-(drift : Int),drift) (y-x-response) := by
  exact (Concern.responseBounds_exact prior before after drift response).trans (by
    simp only [Concern.feasible,← Concern.within_scoreBounds,scalar_bounds])

/-- Correlation counterexample: each row admits its label with some return,
    but no common equal return does. One pooled error restores feasibility. -/
def correlationRows : List Window :=
  [⟨⟨[0],1,true⟩,-1,1⟩,⟨⟨[0],-1,false⟩,-1,1⟩]

theorem correlation_counterexample :
    rectangularLoss [0] correlationRows = 0 ∧
    identified [[0]] (correlationRows.map Window.row) [[-1,-1],[0,0],[1,1]] 0 = [] ∧
    identified [[0]] (correlationRows.map Window.row) [[-1,-1],[0,0],[1,1]] 1 = [[0]] := by
  decide

/-- Concrete common observation fiber with unequal beneficiary weights. -/
theorem diagonal_no_decoder (g cost : Int) (b : Bool) :
    ¬ ∃ decode : FRT.Image (fun t : Bool =>
        weak (Row.base (if t then [2,0] else [0,2]) ⟨[g,g],cost,b⟩) b) → Bool,
      ∀ z, decode (FRT.toImage _ z) = z := by
  apply FRT.no_image_decoder (h := true) (k := false)
  · exact diagonal_rivals g cost b
  · decide

end FRT.Continuation.SR6.Motive
