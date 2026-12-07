import Std

namespace FRT.Continuation.PracticeTransfer

/-- Only the actor's record is used in choosing a response. A request symbol
    must be interpreted before it determines a suitable project. -/
structure Encounter where
  recipient : Nat
  cue : Nat
  request : Nat
  credited : Bool

/-- Feedback is a separately supplied record. A missing or unverified
    clarification supplies no admitted project label. -/
structure Lesson where
  encounter : Encounter
  confirmed : Option Bool

set_option genCtorIdx false in
inductive Rule where
  | recipient | cue | credit | request

def Rule.address : Rule → Encounter → Option Nat
  | .recipient, e => some e.recipient
  | .cue, e => some e.cue
  | .credit, e => if e.credited then some 0 else none
  | .request, e => some e.request

abbrev Memory := Nat → Option Bool

def feedbackAt (rule : Rule) (address : Nat) (lesson : Lesson) : Option Bool :=
  if rule.address lesson.encounter = some address then lesson.confirmed else none

def teach (rule : Rule) (memory : Memory) (lesson : Lesson) : Memory :=
  fun address => (feedbackAt rule address lesson).orElse fun _ => memory address

def train (rule : Rule) (start : Memory) (lessons : List Lesson) : Memory :=
  lessons.foldl (teach rule) start

/-- Later admitted feedback takes precedence at the selected address. -/
def latest (rule : Rule) (address : Nat) : List Lesson → Option Bool
  | [] => none
  | lesson :: later => (latest rule address later).orElse fun _ => feedbackAt rule address lesson

/-- LT01. A trained address returns its most recent admitted feedback, or
    the original entry if no such feedback was received. -/
theorem train_lookup (rule : Rule) (start : Memory) (lessons : List Lesson) (address : Nat) :
    train rule start lessons address =
      (latest rule address lessons).orElse (fun _ => start address) := by
  induction lessons generalizing start with
  | nil => rfl
  | cons lesson later ih =>
    change train rule (teach rule start lesson) later address = _
    rw [ih]
    cases h : latest rule address later <;>
      cases label : feedbackAt rule address lesson <;> simp [latest, teach, h, label]

def respond (rule : Rule) (memory : Memory) (e : Encounter) (allowed : Bool → Bool) :
    Option Bool :=
  ((rule.address e).bind memory).filter allowed

theorem response_permitted {rule : Rule} {memory : Memory} {e : Encounter}
    {allowed : Bool → Bool} {project : Bool}
    (response : respond rule memory e allowed = some project) : allowed project = true := by
  simpa [respond] using (Option.filter_eq_some_iff.mp response).2

/-- A changed scope prevents the remembered act and does not switch to a substitute. -/
theorem denied_response {rule : Rule} {memory : Memory} {e : Encounter}
    {allowed : Bool → Bool} {address : Nat} {project : Bool}
    (key : rule.address e = some address) (remembered : memory address = some project)
    (denied : allowed project = false) : respond rule memory e allowed = none := by
  simp [respond, key, remembered, denied]

private theorem latest_agrees (r s : Rule) (a b : Nat) (lessons : List Lesson)
    (same : ∀ l ∈ lessons, feedbackAt r a l = feedbackAt s b l) :
    latest r a lessons = latest s b lessons := by
  induction lessons with
  | nil => rfl
  | cons lesson rest ih =>
    have restSame := ih (fun l member => same l (List.mem_cons_of_mem lesson member))
    simp only [latest, restSame, same lesson List.mem_cons_self]

/-- LT02. The response agrees whenever the two learner addresses received the
    same admitted feedback at every step and have the same initial entry. -/
theorem rehearsal_agreement (r s : Rule) (left right : Memory) (lessons : List Lesson)
    (e : Encounter) (allowed : Bool → Bool) {a b : Nat}
    (leftAddress : r.address e = some a) (rightAddress : s.address e = some b)
    (startSame : left a = right b)
    (same : ∀ l ∈ lessons, feedbackAt r a l = feedbackAt s b l) :
    respond r (train r left lessons) e allowed =
      respond s (train s right lessons) e allowed := by
  simp [respond, leftAddress, rightAddress, train_lookup, latest_agrees r s a b lessons same, startSame]

private theorem retains_entry (rule : Rule) (start : Memory) (lessons : List Lesson)
    {address : Nat} {project : Bool} (known : start address = some project)
    (stable : ∀ l ∈ lessons, feedbackAt rule address l = none ∨
      feedbackAt rule address l = some project) :
    train rule start lessons address = some project := by
  induction lessons generalizing start with
  | nil => exact known
  | cons first rest ih =>
    apply ih
    · rcases stable first List.mem_cons_self with h | h <;> simp [teach, h, known]
    · exact fun l mem => stable l (List.mem_cons_of_mem first mem)

/-- LT03. A learned label transfers across changes in recipient, incidental cue
    and credit when the request address and admitted meaning are preserved.
    The execution gate is still evaluated at the new encounter. -/
theorem transfer_under_stable_interpretation (start : Memory) (lesson : Lesson)
    (later : List Lesson) (encounter : Encounter) (allowed : Bool → Bool) (project : Bool)
    (taught : lesson.encounter.request = encounter.request)
    (label : lesson.confirmed = some project)
    (stable : ∀ l ∈ later, feedbackAt .request encounter.request l = none ∨
      feedbackAt .request encounter.request l = some project)
    (permitted : allowed project = true) :
    respond .request (train .request start (lesson :: later)) encounter allowed = some project := by
  have learned : teach .request start lesson encounter.request = some project := by
    simp [teach, feedbackAt, Rule.address, taught, label]
  have recalled := retains_entry .request (teach .request start lesson) later learned stable
  change respond .request (train .request (teach .request start lesson) later) encounter allowed =
    some project
  simp [respond, Rule.address, recalled, permitted]

end FRT.Continuation.PracticeTransfer
