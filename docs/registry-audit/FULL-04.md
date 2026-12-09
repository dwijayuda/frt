# Full declaration extracts — 04

Each excerpt retains the entire theorem command, including its proof, to avoid truncating let expressions. The source module and surrounding definitions remain authoritative. These are source extracts, not a new Lean elaboration.

## Research/Communication.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean) · blob `ed9a35f8859f74345c54c46d18178ddffae472db`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L6) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L12) · [L19](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L19) · [L24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L24) · [L34](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L34) · [L43](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L43) · [L69](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L69) · [L95](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L95) · [L96](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L96) · [L97](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L97) · [L109](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L109) · [L114](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L114) · [L137](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L137) · [L160](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L160) · [L168](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L168) · [L183](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L183)

### `FRT.Continuation.Communication.adaptive_trace_eq`

Questions K09 · Lean log verified · [L80–93](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L80-L93)

```lean
theorem adaptive_trace_eq (moveX moveY : PrivateState → Turn → PrivateState)
    (preserves : ∀ x y t, observableFactors x = observableFactors y →
      observableFactors (moveX x t) = observableFactors (moveY y t))
    (policy : List Evidence → Option Turn) (horizon : Nat) (x y : PrivateState)
    (same : observableFactors x = observableFactors y) (history : List Evidence) :
    run moveX policy horizon x history = run moveY policy horizon y history := by
  induction horizon generalizing x y history with
  | zero => rfl
  | succ k ih =>
    cases h : policy history with
    | none => simp [run, h]
    | some turn =>
      simp only [run, h, evidence_factors same turn]
      exact ih _ _ (preserves _ _ _ same) _
```

### `FRT.Continuation.Communication.opposed_attraction_same_adaptive_evidence`

Questions K09, O01 · Lean log verified · [L101–107](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L101-L107)

```lean
theorem opposed_attraction_same_adaptive_evidence
    (policy : List Evidence → Option Turn) (horizon : Nat) :
    attracted.attraction ≠ friendly.attraction ∧
      run unchanged policy horizon attracted [] = run unchanged policy horizon friendly [] := by
  refine ⟨by decide, ?_⟩
  exact adaptive_trace_eq unchanged unchanged (fun _ _ _ h => h) policy horizon
    attracted friendly rfl []
```

### `FRT.Continuation.Communication.evolving_rivals_same_evidence`

Questions K09 · Lean log verified · [L129–135](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L129-L135)

```lean
theorem evolving_rivals_same_evidence (policy : List Evidence → Option Turn) (horizon : Nat) :
    run changingAttraction policy horizon attracted [] =
      run changingContext policy horizon friendly [] := by
  refine adaptive_trace_eq changingAttraction changingContext ?_ policy horizon
    attracted friendly rfl []
  intro x y t same
  rw [attraction_move_preserves, context_move_preserves, same]
```

### `FRT.Continuation.Communication.mirrored_observations_same_partition`

Questions K10 · Lean log verified · [L151–157](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L151-L157)

```lean
theorem mirrored_observations_same_partition {World Signal : Type}
    (observe : World → Signal) (x y : World) :
    (observe x, observe x) = (observe y, observe y) ↔ observe x = observe y := by
  constructor
  · exact congrArg Prod.fst
  · intro same
    rw [same]
```

### `FRT.Continuation.Communication.meeting_and_commitment_do_not_extend_scope`

Questions A02 · Lean log verified · [L174–175](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L174-L175)

```lean
theorem meeting_and_commitment_do_not_extend_scope (s : Authorization Bool Nat) :
    ledgerStep (ledgerStep s .agreeToMeet) .declareCommitment = s := rfl
```

## Research/CommunicationProvenance.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean) · blob `24e374e6bee43e77e68eb87682b9bdcd76cd735b`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L1) · [L2](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L2) · [L4](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L4) · [L5](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L5) · [L9](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L9) · [L14](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L14) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L18) · [L21](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L21) · [L28](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L28) · [L31](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L31) · [L67](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L67) · [L84](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L84)

### `FRT.Continuation.Communication.Provenance.posterior_add_copy`

Questions K10 · Lean log verified · [L61–65](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L61-L65)

```lean
theorem posterior_add_copy (m f : Nat) (prior : Mass) (roster : List Nat)
    (existing duplicate : Copy) (sameSource : duplicate.source = existing.source)
    (sameBit : duplicate.bit = existing.bit) {rows : List Copy} (present : existing ∈ rows) :
    posterior m f prior roster (duplicate :: rows) = posterior m f prior roster rows := by
  simp [posterior, signals, flags, marked_add_copy _ _ existing duplicate sameSource sameBit present]
```

### `FRT.Continuation.Communication.Provenance.conflicting_copies_are_flagged`

Questions K10 · Lean log verified · [L69–72](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L69-L72)

```lean
theorem conflicting_copies_are_flagged (channelA channelB : Channel) (source : Nat)
    (tail : List Copy) : flags source (report source channelA true :: report source channelB false :: tail)
      = (true, true) := by
  simp [flags, marked, report]
```

### `FRT.Continuation.Communication.Provenance.same_bits_different_update`

Questions K10 · Lean log verified · [L76–82](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L76-L82)

```lean
theorem same_bits_different_update :
    let mirrored := [report 0 .text true, report 0 .inPerson true]
    let separate := [report 0 .text true, report 1 .inPerson true]
    mirrored.map Copy.bit = separate.map Copy.bit ∧
      posterior 3 1 ⟨1, 1⟩ [0, 1] mirrored = ⟨3, 1⟩ ∧
      posterior 3 1 ⟨1, 1⟩ [0, 1] separate = ⟨9, 1⟩ := by
  exact ⟨rfl, rfl, rfl⟩
```

## Research/CompatibleClaims.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean) · blob `7840324261f2876f463d5615731f9f7186593918`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L3) · [L6](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L6) · [L12](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L12) · [L18](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L18) · [L22](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L22) · [L62](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L62)

### `FRT.Continuation.supported_iff_nonempty_unanimous`

Questions K08 · Lean log verified · [L27–43](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L27-L43)

```lean
theorem supported_iff_nonempty_unanimous (worlds : List W) (claim : W → Bool) :
    (claimVerdict worlds claim).Supported ↔ worlds ≠ [] ∧ ∀ w ∈ worlds, claim w = true := by
  cases worlds with
  | nil => simp [claimVerdict, ClaimVerdict.Supported]
  | cons w ws =>
    by_cases yes : (w :: ws).all claim = true
    · constructor
      · intro _
        exact ⟨by simp, List.all_eq_true.mp yes⟩
      · intro _
        simp [claimVerdict, ClaimVerdict.Supported, yes]
    · constructor
      · intro support
        by_cases no : (w :: ws).all (fun x => !claim x) = true <;>
          simp [claimVerdict, ClaimVerdict.Supported, yes, no] at support
      · intro ⟨_, all⟩
        exact False.elim (yes (List.all_eq_true.mpr all))
```

### `FRT.Continuation.opposed_candidates_force_ambiguity`

Questions K08 · Lean log verified · [L45–60](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L45-L60)

```lean
theorem opposed_candidates_force_ambiguity {worlds : List W} {claim : W → Bool}
    {yes no : W} (memYes : yes ∈ worlds) (memNo : no ∈ worlds)
    (supports : claim yes = true) (opposes : claim no = false) :
    (claimVerdict worlds claim).Ambiguous := by
  cases worlds with
  | nil => simp at memYes
  | cons w ws =>
    have notAllYes : (w :: ws).all claim ≠ true := by
      intro all
      have h := List.all_eq_true.mp all no memNo
      simp [opposes] at h
    have notAllNo : (w :: ws).all (fun x => !claim x) ≠ true := by
      intro all
      have h := List.all_eq_true.mp all yes memYes
      simp [supports] at h
    simp [claimVerdict, ClaimVerdict.Ambiguous, notAllYes, notAllNo]
```

## Research/ConcernIdentification.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean) · blob `22cc7e8b667ef674908e6121561228b06daf53a1`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L7) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L11) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L13) · [L17](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L17) · [L20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L20) · [L24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L24) · [L46](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L46) · [L63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L63) · [L82](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L82) · [L86](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L86) · [L89](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L89) · [L90](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L90) · [L108](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L108)

### `FRT.Continuation.Concern.within_scoreBounds`

Questions L01 · Lean log verified · [L36–44](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L36-L44)

```lean
theorem within_scoreBounds (initial : Interval) (records : List Response) (value : Int) :
    Within (scoreBounds initial records) value ↔
      Within initial value ∧ ∀ response ∈ records, response.compatible value := by
  induction records generalizing initial with
  | nil => simp [scoreBounds]
  | cons response rest ih =>
    change Within (scoreBounds (restrict initial response) rest) value ↔ _
    rw [ih, within_restrict]
    simp [List.mem_cons, or_imp, forall_and, and_assoc]
```

### `FRT.Continuation.Concern.responseBounds_exact`

Questions L02, O07 · Lean log verified · [L72–79](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L72-L79)

```lean
theorem responseBounds_exact (prior : Interval) (before after : List Response)
    (drift : Nat) (responsiveness : Int) :
    (match responseBounds (scoreBounds prior before) (scoreBounds prior after) drift with
     | some bounds => Within bounds responsiveness
     | none => False) ↔ feasible prior before after drift responsiveness := by
  simp only [feasible, ← within_scoreBounds]
  rw [← within_responseBounds]
  cases responseBounds (scoreBounds prior before) (scoreBounds prior after) drift <;> simp
```

### `FRT.Continuation.Concern.same_ordinary_responses`

Questions L01 · Lean log verified · [L93–97](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L93-L97)

```lean
theorem same_ordinary_responses (gain : Bool) (response : Response) :
    gainOnly.direct ≠ matchingPrivateReturn.direct ∧
    (response.compatible (gainOnly.score gain) ↔
      response.compatible (matchingPrivateReturn.score gain)) := by
  cases gain <;> simp [gainOnly, matchingPrivateReturn, Motive.score]
```

### `FRT.Continuation.Concern.zero_private_return_separates`

Questions L01 · Lean log verified · [L101–106](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernIdentification.lean#L101-L106)

```lean
theorem zero_private_return_separates (helped : Bool) :
    ((Response.mk 1 helped).compatible
      ({gainOnly with privateReturn := fun _ => 0}.score true) ↔ helped = true) ∧
    ((Response.mk 1 helped).compatible
      ({matchingPrivateReturn with privateReturn := fun _ => 0}.score true) ↔ helped = false) := by
  cases helped <;> simp [Response.compatible, gainOnly, matchingPrivateReturn, Motive.score]
```

## Research/ConcernRecordError.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean) · blob `9ffee63c03e059e299888a66284f5fce42536aed`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L3) · [L10](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L10) · [L15](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L15) · [L24](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L24) · [L59](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L59) · [L78](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L78) · [L114](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L114) · [L120](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L120) · [L168](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L168)

### `FRT.Continuation.Concern.repair_at_violations`

Questions L03 · Lean log verified · [L30–37](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L30-L37)

```lean
theorem repair_at_violations (x : Int) (records : List Response) :
    Repair x records (violations x records) := by
  induction records with
  | nil => exact .nil
  | cons r rs ih =>
    by_cases h : r.compatible x
    · simpa [violations, h] using Repair.keep r h ih
    · simpa [violations, h] using Repair.flip r (flip_compatible h) ih
```

### `FRT.Continuation.Concern.Repair.violations_le`

Questions L03 · Lean log verified · [L40–46](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L40-L46)

```lean
theorem Repair.violations_le {x records n} (repair : Repair x records n) :
    violations x records ≤ n := by
  induction repair with
  | nil => simp [violations]
  | keep r h _ ih => simpa [violations, h] using ih
  | flip r _ _ ih =>
    by_cases h : r.compatible x <;> simp [violations, h] <;> omega
```

### `FRT.Continuation.Concern.scoreCells_exact`

Questions L03 · Lean log verified · [L90–108](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L90-L108)

```lean
theorem scoreCells_exact (prior : Interval) (records : List Response) (x : Int) (n : Nat) :
    (∃ cell ∈ scoreCells prior records, Within cell.1 x ∧ cell.2 = n) ↔
      Within prior x ∧ violations x records = n := by
  induction records generalizing n with
  | nil => exact in_cell prior 0 x n
  | cons r rs ih =>
    constructor
    · rintro ⟨part, member, inside, count⟩
      obtain ⟨cell, oldMember, newMember⟩ := List.mem_flatMap.mp member
      obtain ⟨oldInside, newCount⟩ := (splitCell_exact r cell x n).mp
        ⟨part, newMember, inside, count⟩
      obtain ⟨priorInside, oldCount⟩ := (ih cell.2).mp ⟨cell, oldMember, oldInside, rfl⟩
      exact ⟨priorInside, by simpa only [violations, oldCount] using newCount⟩
    · rintro ⟨priorInside, newCount⟩
      obtain ⟨cell, oldMember, inside, oldCount⟩ := (ih (violations x rs)).mpr
        ⟨priorInside, rfl⟩
      obtain ⟨part, member, partInside, count⟩ := (splitCell_exact r cell x n).mpr
        ⟨inside, by simpa only [violations, oldCount] using newCount⟩
      exact ⟨part, List.mem_flatMap.mpr ⟨cell, oldMember, member⟩, partInside, count⟩
```

### `FRT.Continuation.Concern.responsesWithErrors_exact`

Questions L03 · Lean log verified · [L131–153](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L131-L153)

```lean
theorem responsesWithErrors_exact (prior : Interval) (before after : List Response)
    (budget drift : Nat) (response : Int) :
    (∃ bounds ∈ responsesWithErrors prior before after budget drift, Within bounds response) ↔
      feasibleWithErrors prior before after budget drift response := by
  constructor
  · rintro ⟨i, member, inside⟩
    obtain ⟨a, inBefore, afterMember⟩ := List.mem_flatMap.mp member
    obtain ⟨b, inAfter, pairing⟩ := List.mem_filterMap.mp afterMember
    obtain ⟨fits, interval⟩ := (pairCells_some a b budget drift i).mp pairing
    obtain ⟨x, y, insideX, insideY, bounded⟩ :=
      (within_responseBounds a.1 b.1 drift response).mp ⟨i, interval, inside⟩
    obtain ⟨priorX, countX⟩ := (scoreCells_exact prior before x a.2).mp ⟨a, inBefore, insideX, rfl⟩
    obtain ⟨priorY, countY⟩ := (scoreCells_exact prior after y b.2).mp ⟨b, inAfter, insideY, rfl⟩
    exact ⟨x, y, priorX, priorY, by simpa only [countX, countY], bounded⟩
  · rintro ⟨x, y, priorX, priorY, fits, bounded⟩
    obtain ⟨a, inBefore, insideX, countX⟩ :=
      (scoreCells_exact prior before x (violations x before)).mpr ⟨priorX, rfl⟩
    obtain ⟨b, inAfter, insideY, countY⟩ :=
      (scoreCells_exact prior after y (violations y after)).mpr ⟨priorY, rfl⟩
    obtain ⟨i, answer, inside⟩ :=
      (within_responseBounds a.1 b.1 drift response).mpr ⟨x, y, insideX, insideY, bounded⟩
    have pair := (pairCells_some a b budget drift i).mpr ⟨by simpa only [countX, countY], answer⟩
    exact ⟨i, List.mem_flatMap.mpr ⟨a, inBefore, List.mem_filterMap.mpr ⟨b, inAfter, pair⟩⟩, inside⟩
```

### `FRT.Continuation.Concern.feasibleWithErrors_zero_iff`

Questions L03 · Lean log verified · [L163–166](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ConcernRecordError.lean#L163-L166)

```lean
theorem feasibleWithErrors_zero_iff (prior : Interval) (before after : List Response)
    (drift : Nat) (response : Int) :
    feasibleWithErrors prior before after 0 drift response ↔ feasible prior before after drift response := by
  simp [feasibleWithErrors, feasible, violations_zero_iff, and_assoc, and_left_comm, and_comm]
```

## Research/Consent.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean) · blob `caad01e61b9ff58a1ca923a04af06e205bb0e2cc`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L7) · [L11](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L11) · [L13](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L13) · [L16](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L16) · [L20](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L20) · [L23](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L23) · [L28](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L28) · [L33](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L33) · [L38](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L38) · [L91](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L91) · [L92](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L92)

### `FRT.Continuation.Authorization.revoke_blocks`

Questions A01, O15 · Lean log verified · [L56–63](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L56-L63)

```lean
theorem revoke_blocks (s : Authorization Agent Scope) {participants : Agent → Prop}
    {who : Agent} (member : participants who) (scope : Scope) :
    ¬ (s.revoke who scope).Permits participants scope := by
  intro permitted
  have denied : (s.revoke who scope).granted who scope = false := by simp [revoke]
  exact Bool.noConfusion (denied.symm.trans (permitted.2 who member).2)

omit [DecidableEq Scope] in
```

### `FRT.Continuation.Authorization.exit_blocks`

Questions A01 · Lean log verified · [L64–71](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L64-L71)

```lean
theorem exit_blocks (s : Authorization Agent Scope) {participants : Agent → Prop}
    {who : Agent} (member : participants who) (scope : Scope) :
    ¬ (s.exit who).Permits participants scope := by
  intro permitted
  have inactive : (s.exit who).active who = false := by simp [exit]
  exact Bool.noConfusion (inactive.symm.trans (permitted.2 who member).1)

omit [DecidableEq Scope] in
```

### `FRT.Continuation.Authorization.rejoin_requires_fresh_grant`

Questions A01 · Lean log verified · [L72–77](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L72-L77)

```lean
theorem rejoin_requires_fresh_grant (s : Authorization Agent Scope)
    {participants : Agent → Prop} {who : Agent} (member : participants who) (scope : Scope) :
    ¬ (s.rejoin who).Permits participants scope := by
  intro permitted
  have denied : (s.rejoin who).granted who scope = false := by simp [rejoin]
  exact Bool.noConfusion (denied.symm.trans (permitted.2 who member).2)
```

### `FRT.Continuation.Authorization.other_scope_does_not_restore`

Questions A01 · Lean log verified · [L85–89](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Consent.lean#L85-L89)

```lean
theorem other_scope_does_not_restore (s : Authorization Agent Scope)
    (who : Agent) {revoked other : Scope} (different : revoked ≠ other) :
    ((s.revoke who revoked).grant who other).granted who revoked = false := by
  rw [grant_other_scope _ _ different]
  simp [revoke]
```

## Research/ControlGame.lean

[Full source module](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean) · blob `2a62740309c72432dae9f70006cf84957c9b8c5d`.

**Context anchors:** [L1](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L1) · [L3](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L3) · [L7](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L7) · [L10](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L10) · [L27](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L27) · [L46](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L46) · [L48](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L48) · [L53](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L53) · [L66](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L66) · [L79](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L79) · [L90](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L90) · [L99](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L99) · [L109](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L109) · [L126](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L126) · [L218](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L218) · [L224](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L224) · [L230](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L230) · [L298](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L298) · [L299](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L299)

### `FRT.Continuation.applyControls_world_unchanged`

Questions D08 · Lean log verified · [L16–22](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L16-L22)

```lean
theorem applyControls_world_unchanged {W : Type u} {A : Type v} {S : Type w}
    [DecidableEq A] [DecidableEq S] (s : Session W A S) (events : ControlHistory A S) :
    (applyControls s events).world = s.world := by
  induction events generalizing s with
  | nil => rfl
  | cons e es ih =>
    exact (ih (submit s e.1 e.2)).trans (submit_world_unchanged s e.1 e.2)
```

### `FRT.Continuation.RelationalKernel.controlCellPolicy_sound`

Questions D08 · Lean log verified · [L135–168](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L135-L168)

```lean
theorem controlCellPolicy_sound (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (n : Nat) (worlds : List (Session W A S))
    (success : K.canControlCell read actions schedules goal worlds n = true)
    (s : Session W A S) (hs : s ∈ worlds) :
    K.ControlViable read schedules (K.controlCellPolicy read actions schedules goal worlds n)
      (fun x => goal x = true) s n := by
  induction n generalizing worlds s with
  | zero => exact ⟨rfl, List.all_eq_true.mp success s hs⟩
  | succ n ih =>
    let test := K.controlAction read worlds schedules (fun next =>
      K.canControlCell read actions schedules goal next n)
    by_cases achieved : (worlds.all fun t => goal t.world) = true
    · apply Or.inl
      refine ⟨?_, List.all_eq_true.mp achieved s hs⟩
      simp [controlCellPolicy, chooseControl, achieved]
    · have anyGood : actions.any test = true := (Bool.or_eq_true_iff.mp success).resolve_left achieved
      obtain ⟨a, found⟩ := selectFirst_complete test actions (List.any_eq_true.mp anyGood)
      have checked := (selectFirst_sound test actions a found).2
      have both := Bool.and_eq_true_iff.mp checked
      have allowed := List.all_eq_true.mp both.1 s hs
      have chosen : K.chooseControl read actions schedules goal worlds (n + 1) = some a := by
        simp [chooseControl, achieved, test, found]
      apply Or.inr
      refine ⟨a, ?_, allowed, ?_⟩
      · simp [controlCellPolicy, chosen]
      · intro t ht
        have member := (K.mem_controlSuccessors worlds schedules a t).mpr ⟨s, hs, ht⟩
        have nextGood := List.all_eq_true.mp both.2 t member
        have inCell := (mem_readCell read (K.controlSuccessors worlds schedules a) (read t) t).mpr
          ⟨member, rfl⟩
        have child := ih _ nextGood t inCell
        simpa [controlCellPolicy, chosen] using child
```

### `FRT.Continuation.RelationalKernel.canControlCell_complete`

Questions D08 · Lean log verified · [L170–216](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L170-L216)

```lean
theorem canControlCell_complete (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (complete : ∀ a, a ∈ actions) (n : Nat) (worlds : List (Session W A S))
    (inhabited : ∃ s, s ∈ worlds) (policy : List O → Option Act)
    (viable : ∀ s ∈ worlds, K.ControlViable read schedules policy (fun x => goal x = true) s n) :
    K.canControlCell read actions schedules goal worlds n = true := by
  induction n generalizing worlds policy with
  | zero => exact List.all_eq_true.mpr (fun s hs => (viable s hs).2)
  | succ n ih =>
    obtain ⟨s₀, mem₀⟩ := inhabited
    apply Bool.or_eq_true_iff.mpr
    rcases viable s₀ mem₀ with stop | ⟨a, selected, _, _⟩
    · apply Or.inl
      apply List.all_eq_true.mpr
      intro s hs
      rcases viable s hs with done | ⟨b, sel, _, _⟩
      · exact done.2
      · have impossible : (none : Option Act) = some b := stop.1.symm.trans sel
        cases impossible
    · apply Or.inr
      have allUse : ∀ s ∈ worlds, K.allowed s a = true ∧
          ∀ t ∈ controlAlternatives (K.attempt s a) schedules,
            K.ControlViable read schedules (fun tail => policy (read t :: tail))
              (fun x => goal x = true) t n := by
        intro s hs
        rcases viable s hs with done | ⟨b, sel, allowed, next⟩
        · have impossible : (none : Option Act) = some a := done.1.symm.trans selected
          cases impossible
        · have eq : a = b := Option.some.inj (selected.symm.trans sel)
          subst b
          exact ⟨allowed, next⟩
      apply List.any_eq_true.mpr
      refine ⟨a, complete a, ?_⟩
      apply Bool.and_eq_true_iff.mpr
      refine ⟨List.all_eq_true.mpr (fun s hs => (allUse s hs).1), List.all_eq_true.mpr ?_⟩
      intro t ht
      let next := readCell read (K.controlSuccessors worlds schedules a) (read t)
      have member := (mem_readCell read (K.controlSuccessors worlds schedules a) (read t) t).mpr
        ⟨ht, rfl⟩
      apply ih next ⟨t, member⟩ (fun tail => policy (read t :: tail))
      intro u hu
      have facts := (mem_readCell read (K.controlSuccessors worlds schedules a) (read t) u).mp hu
      obtain ⟨parent, hp, branch⟩ := (K.mem_controlSuccessors worlds schedules a u).mp facts.1
      have good := (allUse parent hp).2 u branch
      rw [facts.2] at good
      exact good
```

### `FRT.Continuation.RelationalKernel.canControlWithin_iff_robustControl`

Questions D08 · Lean log verified · [L236–272](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L236-L272)

```lean
theorem canControlWithin_iff_robustControl (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (n : Nat) (complete : ∀ a, a ∈ actions) :
    K.canControlWithin read worlds actions schedules goal n = true ↔
      K.RobustControl read worlds schedules (fun x => goal x = true) n := by
  constructor
  · intro success
    have nonempty := (Bool.and_eq_true_iff.mp success).1
    have inhabited : ∃ s, s ∈ worlds := by
      cases worlds with
      | nil => simp at nonempty
      | cons s rest => exact ⟨s, by simp⟩
    refine ⟨inhabited, K.controlPolicy read worlds actions schedules goal n, ?_⟩
    intro s hs
    have good := List.all_eq_true.mp (Bool.and_eq_true_iff.mp success).2 s hs
    exact K.controlCellPolicy_sound read actions schedules goal n _ good s
      ((mem_readCell _ _ _ _).mpr ⟨hs, rfl⟩)
  · rintro ⟨inhabited, policy, viable⟩
    apply Bool.and_eq_true_iff.mpr
    constructor
    · obtain ⟨s, hs⟩ := inhabited
      cases worlds with
      | nil => simp at hs
      | cons s rest => rfl
    · apply List.all_eq_true.mpr
      intro s hs
      let o := read s
      apply K.canControlCell_complete read actions schedules goal complete n
        (readCell read worlds o)
        ⟨s, (mem_readCell read worlds o s).mpr ⟨hs, rfl⟩⟩
        (fun tail => policy (o :: tail))
      intro t ht
      have facts := (mem_readCell read worlds o t).mp ht
      have good := viable t facts.1
      rw [facts.2] at good
      exact good
```

### `FRT.Continuation.RelationalKernel.blocked_world_prevents_cell_success`

Questions D08 · Lean log verified · [L277–296](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ControlGame.lean#L277-L296)

```lean
theorem blocked_world_prevents_cell_success (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool) (n : Nat)
    (s : Session W A S) (member : s ∈ worlds) (unmet : goal s.world = false)
    (blocked : ∀ a ∈ actions, K.allowed s a = false) :
    K.canControlCell read actions schedules goal worlds n = false := by
  have noGoal : (worlds.all fun t => goal t.world) = false := by
    cases h : (worlds.all fun t => goal t.world) with
    | false => rfl
    | true => exact False.elim (Bool.noConfusion (unmet.symm.trans (List.all_eq_true.mp h s member)))
  cases n with
  | zero => exact noGoal
  | succ n =>
    cases h : K.canControlCell read actions schedules goal worlds (n + 1) with
    | false => rfl
    | true =>
      have move := (Bool.or_eq_true_iff.mp h).resolve_left (by simp [noGoal])
      obtain ⟨a, mem, good⟩ := List.any_eq_true.mp move
      have allowed := List.all_eq_true.mp (Bool.and_eq_true_iff.mp good).1 s member
      exact False.elim (Bool.noConfusion ((blocked a mem).symm.trans allowed))
```
