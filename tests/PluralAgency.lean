import FRT

open FRT.Continuation
open FRT.Continuation.PluralAgency

inductive Act where
  | repair | promise | urgent
  deriving DecidableEq

inductive Lens where
  | reparation | fidelity | urgentNeed

def judges : Lens → Act → Act → Prop
  | .reparation, .repair, .promise => True
  | .fidelity, .promise, .urgent => True
  | .urgentNeed, .urgent, .repair => True
  | _, _, _ => False

def priority := cited (fun (_ : Lens) => True) judges

def initialAuth : Authorization Bool Unit := ⟨fun _ => true, fun _ _ => true⟩
def withdrew := initialAuth.applyEvent (.revoke true ())

def available (auth : Authorization Bool Unit) : Act → Prop
  | .repair => authorized auth [false, true] () = true
  | _ => True

theorem no_direct_reversal (a b : Act) : priority a b → ¬ priority b a := by
  rintro ⟨v, _, h⟩ ⟨w, _, g⟩
  cases v <;> cases w <;> cases a <;> cases b <;> simp_all [judges]

theorem open_cycle : Chain (onMenu (available initialAuth) priority) Act.repair Act.repair := by
  have ab : onMenu (available initialAuth) priority Act.repair Act.promise :=
    ⟨rfl, trivial, .reparation, trivial, trivial⟩
  have bc : onMenu (available initialAuth) priority Act.promise Act.urgent :=
    ⟨trivial, trivial, .fidelity, trivial, trivial⟩
  have ca : onMenu (available initialAuth) priority Act.urgent Act.repair :=
    ⟨trivial, rfl, .urgentNeed, trivial, trivial⟩
  exact .tail (.tail (.edge ab) bc) ca

example : ¬ PreservesAll (onMenu (available initialAuth) priority) := fun h =>
  ((preservesAll_iff_no_cycle _).mp h .repair) open_cycle

theorem after_refusal (a b : Act) :
    onMenu (available withdrew) priority a b ↔ a = .promise ∧ b = .urgent := by
  constructor
  · rintro ⟨ha, hb, v, _, judge⟩
    have noRepair : ¬ available withdrew .repair := by
      change ¬ authorized withdrew [false, true] () = true
      decide
    cases v <;> cases a <;> cases b <;>
      simp_all [judges]
  · rintro ⟨rfl, rfl⟩
    exact ⟨trivial, trivial, .fidelity, trivial, trivial⟩

example : PreservesAll (onMenu (available withdrew) priority) := by
  let ranking : Act → Act → Prop := fun a b => a = .promise ∧ b = .urgent
  refine ⟨ranking, ?_, ?_, fun a b => (after_refusal a b).mp⟩
  · intro a
    cases a <;> simp [ranking]
  · rintro a b c ⟨_, hb⟩ ⟨hc, _⟩
    exact Act.noConfusion (hb.symm.trans hc)

example : Retained priority (available withdrew) .promise := by
  refine ⟨trivial, fun b rejected => ?_⟩
  cases rejected.1 with
  | edge last => exact Act.noConfusion ((after_refusal _ _).mp last).2
  | tail _ last => exact Act.noConfusion ((after_refusal _ _).mp last).2

-- A fictional world records both facts completely. Only the interpretation varies.
def completeFacts : FRT.Information Unit (Bool × Bool) (Bool × Bool) :=
  ⟨fun _ => True, fun _ _ facts => facts⟩

def matchesAccount (facts : Bool × Bool) (requiresSharedHistory : Bool) : Prop :=
  facts.1 = true ∧ (requiresSharedHistory = true → facts.2 = true)

example : completeFacts.Knows () 0 (fun facts => matchesAccount facts false) (true, false) := by
  intro facts _ same
  cases same
  simp [matchesAccount]

example :
    ¬ (withInterpretations completeFacts (fun (_ : Bool) => True)).Knows () 0
      (fun pair => matchesAccount pair.1 pair.2) ((true, false), false) := by
  intro knows
  have h := knows ((true, false), true) ⟨trivial, trivial⟩ rfl
  exact Bool.noConfusion (h.2 rfl)

def main : IO Unit :=
  IO.println "Verified a cycle without direct reversal, a narrowed menu after refusal, and interpretation disagreement under full facts."
