import FRT.Research.ProbabilisticPreference
import FRT.Research.Communication

namespace FRT.Continuation.Communication.Provenance
open Probabilistic

/-- IDs denote verified common origin within a single synthetic episode.
    Channel or observed content alone does not establish common origin. -/
structure Copy where
  source : Nat
  channel : Channel
  bit : Bool

def marked (source : Nat) (bit : Bool) (rows : List Copy) : Bool :=
  rows.any (fun row => row.source == source && row.bit == bit)

/-- Both flags true means conflicting copies. Both false means missing. -/
def flags (source : Nat) (rows : List Copy) : Bool × Bool :=
  (marked source true rows, marked source false rows)

def reconciled : Bool × Bool → Option Bool
  | (true, false) => some true
  | (false, true) => some false
  | _ => none

/-- The roster is fixed; a caller must supply distinct actual source IDs.
    Conflicts and missing sources send no signal to this teaching update. -/
def signals (roster : List Nat) (rows : List Copy) : List Bool :=
  roster.filterMap (fun source => reconciled (flags source rows))

def posterior (m f : Nat) (prior : Mass) (roster : List Nat) (rows : List Copy) : Mass :=
  evidenceRun m f prior (signals roster rows)

/-- Reordering copies, including across data imports, cannot alter the flags. -/
theorem marked_of_perm (source : Nat) (bit : Bool) {xs ys : List Copy} (h : xs.Perm ys) :
    marked source bit xs = marked source bit ys := by
  apply Bool.eq_iff_iff.mpr
  simp [marked, ← h.mem_iff]

theorem signals_of_perm (roster : List Nat) {xs ys : List Copy} (h : xs.Perm ys) :
    signals roster xs = signals roster ys := by
  simp [signals, flags, marked_of_perm _ _ h]

/-- Adding another copy from a known source with the same bit is idempotent,
    even if it came through a different display channel. -/
theorem marked_add_copy (source : Nat) (bit : Bool) (existing duplicate : Copy)
    (sameSource : duplicate.source = existing.source) (sameBit : duplicate.bit = existing.bit)
    {rows : List Copy} (present : existing ∈ rows) :
    marked source bit (duplicate :: rows) = marked source bit rows := by
  apply Bool.eq_iff_iff.mpr
  simp only [marked, List.any_eq_true, List.mem_cons]
  constructor
  · intro ⟨row, membership, predicate⟩
    rcases membership with same | member
    · subst row
      exact ⟨existing, present, by simpa [sameSource, sameBit] using predicate⟩
    · exact ⟨row, member, predicate⟩
  · intro ⟨row, member, predicate⟩
    exact ⟨row, Or.inr member, predicate⟩

theorem posterior_add_copy (m f : Nat) (prior : Mass) (roster : List Nat)
    (existing duplicate : Copy) (sameSource : duplicate.source = existing.source)
    (sameBit : duplicate.bit = existing.bit) {rows : List Copy} (present : existing ∈ rows) :
    posterior m f prior roster (duplicate :: rows) = posterior m f prior roster rows := by
  simp [posterior, signals, flags, marked_add_copy _ _ existing duplicate sameSource sameBit present]

def report (source : Nat) (channel : Channel) (bit : Bool) : Copy := ⟨source, channel, bit⟩

theorem conflicting_copies_are_flagged (channelA channelB : Channel) (source : Nat)
    (tail : List Copy) : flags source (report source channelA true :: report source channelB false :: tail)
      = (true, true) := by
  simp [flags, marked, report]

/-- The same observed pair of positive bits is compatible with different
    origin structures and therefore different model-implied posteriors. -/
theorem same_bits_different_update :
    let mirrored := [report 0 .text true, report 0 .inPerson true]
    let separate := [report 0 .text true, report 1 .inPerson true]
    mirrored.map Copy.bit = separate.map Copy.bit ∧
      posterior 3 1 ⟨1, 1⟩ [0, 1] mirrored = ⟨3, 1⟩ ∧
      posterior 3 1 ⟨1, 1⟩ [0, 1] separate = ⟨9, 1⟩ := by
  exact ⟨rfl, rfl, rfl⟩

end FRT.Continuation.Communication.Provenance
