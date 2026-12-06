import FRT.Research.RelationalMeasurement
import FRT.Research.Stability

namespace FRT.Continuation.EndogenousDynamics

/-- An unobserved readiness bit determines ordinary voluntary exposure.
In the influence model contact determines the next outcome; in the
selection model the common cause determines it. These are synthetic SCMs. -/
def influence (contact _readiness : Bool) : Bool := contact

def selection (_contact readiness : Bool) : Bool := readiness

def ordinaryTrace (response : Bool → Bool → Bool) (readiness : List Bool) :
    List (Bool × Bool) :=
  readiness.map fun u => (u, response u u)

theorem ordinary_all_horizons (readiness : List Bool) :
    ordinaryTrace influence readiness = ordinaryTrace selection readiness := by
  rfl

/-- The hypothetical regime changes contact, not readiness. This is a
mathematical intervention, not authorization to compel contact. -/
theorem withholding_contact_separates :
    influence false true ≠ selection false true := by decide

/-- Sharp finite-population Manski bounds in integer count units.
Cells index observed contact/outcome 00,01,10,11. Unseen binary potential
outcomes are unrestricted. Benefit/harm counts split by observed cell. -/
theorem effect_count_iff (n00 n01 n10 n11 d : Int)
    (h00 : 0 ≤ n00) (h01 : 0 ≤ n01) (h10 : 0 ≤ n10) (h11 : 0 ≤ n11) :
    (∃ b00 b11 h01' h10' : Int,
      0 ≤ b00 ∧ b00 ≤ n00 ∧ 0 ≤ b11 ∧ b11 ≤ n11 ∧
      0 ≤ h01' ∧ h01' ≤ n01 ∧ 0 ≤ h10' ∧ h10' ≤ n10 ∧
      d = b00 + b11 - h01' - h10') ↔
    -(n01+n10) ≤ d ∧ d ≤ n00+n11 := by
  constructor
  · rintro ⟨b,c,h,i,hb,hb',hc,hc',hh,hh',hi,hi',eq⟩
    omega
  · rintro ⟨lower, upper⟩
    by_cases pos : 0 ≤ d
    · by_cases fits : d ≤ n00
      · exact ⟨d,0,0,0,pos,fits,by omega,h11,by omega,h01,by omega,h10,by omega⟩
      · exact ⟨n00,d-n00,0,0,h00,by omega,by omega,by omega,by omega,h01,by omega,h10,by omega⟩
    · by_cases fits : -d ≤ n01
      · exact ⟨0,0,-d,0,by omega,h00,by omega,h11,by omega,fits,by omega,h10,by omega⟩
      · exact ⟨0,0,n01,-d-n01,by omega,h00,by omega,h11,h01,by omega,by omega,by omega,by omega⟩

/-- A time-varying distance envelope. No fixed transition map, independence,
Markov assumption or common gain is required. All bounds are conditional
on the actual supplied step inequalities. Scale must be positive. -/
theorem robust_envelope (scale bound : Nat) (gain shock distance : Nat → Nat)
    (positive : 0 < scale) (initial : distance 0 ≤ bound)
    (step : ∀ t, scale * distance (t+1) ≤ gain t * distance t + shock t)
    (budget : ∀ t, gain t * bound + shock t ≤ scale * bound) :
    ∀ t, distance t ≤ bound := by
  intro t
  induction t with
  | zero => exact initial
  | succ t ih =>
    have mul := Nat.mul_le_mul_left (gain t) ih
    have next : scale * distance (t+1) ≤ scale * bound := by
      exact Nat.le_trans (step t) (Nat.le_trans (Nat.add_le_add_right mul _) (budget t))
    exact (Nat.mul_le_mul_left_iff positive).mp next

/-- Separate authorization from psychological reactions. A rejected joint
proposal cannot perform its joint transition; a local reaction may still
change the individual state. The reaction function is unconstrained. -/
def refusalStep {X J : Type} (localReaction : X → X)
    (jointUpdate : J → J) (allowed : Bool) (x : X) (j : J) : X × J :=
  (localReaction x, if allowed then jointUpdate j else j)

theorem refusal_joint_invariant {X J : Type} (r : X → X) (u : J → J) (x : X) (j : J) :
    (refusalStep r u false x j).2 = j := rfl

theorem refusal_can_transform_local :
    refusalStep not not false false false = (true,false) := rfl

end FRT.Continuation.EndogenousDynamics
