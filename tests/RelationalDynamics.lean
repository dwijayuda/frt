import FRT
import Lean.Data.Json

set_option warningAsError true
open FRT.Continuation

private def baseAuth : Authorization Bool Bool := ⟨fun _ => true, fun _ _ => false⟩
private def bothGrant := (baseAuth.grant false true).grant true true

example : bothGrant.Permits (fun _ => True) true := by
  refine ⟨⟨false, trivial⟩, ?_⟩
  intro i _
  cases i <;> decide

example : ¬ (bothGrant.revoke false true).Permits (fun _ => True) true :=
  bothGrant.revoke_blocks (who := false) trivial true

example : ¬ ((bothGrant.exit true).rejoin true).Permits (fun _ => True) true :=
  (bothGrant.exit true).rejoin_requires_fresh_grant (who := true) trivial true

example : evolve (fun n : Nat => n - 1) 3 3 = 0 := by decide
example : ∃ k, k ≤ 3 ∧
    (evolve (fun n : Nat => n - 1) 3 k - 1) = evolve (fun n : Nat => n - 1) 3 k := by
  apply eventually_fixed_within (fun n : Nat => n - 1) id
  · intro n moving
    change n - 1 ≠ n at moving
    change n - 1 < n
    omega
  · decide

private def predecessor (i : Fin 3) : Fin 3 := if i = 0 then 0 else if i = 1 then 0 else 1
example : ∀ i : Fin 3, networkAt predecessor (fun j => j.val) 2 i = 0 := by
  intro i
  have h : i.val = 0 ∨ i.val = 1 ∨ i.val = 2 := by omega
  rcases h with h | h | h
  · have eq : i = 0 := Fin.ext h
    rw [eq]; decide
  · have eq : i = 1 := Fin.ext h
    rw [eq]; decide
  · have eq : i = 2 := Fin.ext h
    rw [eq]; decide

example : (availabilityTrace false [true, false, true]).map (fixedChoice false) =
    [true, false, true] := fixed_ranking_matches_trace false _

private def laterEvents : List (ConsentEvent Bool Bool) :=
  [.grant false false, .exit true, .rejoin true, .grant false true]
example : ((bothGrant.revoke true true).applyEvents laterEvents).granted true true = false := by decide
example : (((bothGrant.revoke true true).applyEvents laterEvents).grant true true).granted true true = true := by decide

example : moveCount (fun (a : Bool) (n : Nat) => if a then n - 1 else n) 3
    [true, false, true, true, false, true] = 3 := by decide

def main : IO Unit :=
  IO.println <| Lean.Json.compress <| Lean.Json.mkObj [
    ("counterfactual", Lean.toJson [alternativeOutcome false false, alternativeOutcome true false,
      alternativeOutcome false true, alternativeOutcome true true]),
    ("rank_descent", Lean.toJson ((List.range 5).map (evolve (fun n : Nat => n - 1) 3))),
    ("copy_network", Lean.toJson ((List.range 4).map fun n =>
      [networkAt predecessor (fun j => j.val) n 0,
       networkAt predecessor (fun j => j.val) n 1,
       networkAt predecessor (fun j => j.val) n 2])),
    ("scope_grants", Lean.toJson [bothGrant.granted false true,
      (bothGrant.revoke false true).granted false true,
      ((bothGrant.exit true).rejoin true).granted true true,
      (((bothGrant.exit true).rejoin true).grant true true).granted true true])]
