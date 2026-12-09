# Source audit C

Source-level check only. Signatures expose explicit premises; enclosing section variables and definitions may add implicit premises. Each reference is matched by source-local identifier; qualified names are not independently resolved by Lean.

## Research/AgencyIntervention

Blob `44c898d016dbbc5f7e7c14db62577f2ef0aff0e2`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean).

- A06 — [`performed_allowed`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L36)

```lean
theorem performed_allowed (p : Protocol State Input Action) (control : Controller State Input Action)
    (state : State) (input : Input) (proposal performed : Action)
    (didAct : (route p control state input proposal).performed = some performed) :
    p.allowed state input performed = true
``

- A06 — [`replay_eq_iff_no_overrides`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L79)

```lean
theorem replay_eq_iff_no_overrides (p : Protocol State Input Action)
    (control : Controller State Input Action) (start : State) (inputs : List Input) :
    replay p control start inputs = replay p withoutController start inputs ↔
      NoOverrides (replay p control start inputs).1
``

- A06 — [`redirect_preserves_actual_replay`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L159)

```lean
theorem redirect_preserves_actual_replay [DecidableEq Action] (p : Protocol State Input Action)
    (start : State) (inputs : List Input) :
    replay p (redirectAlternatives p) start inputs = replay p withoutController start inputs
``

- A06 — [`redirect_performed_independent_of_proposal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L172)

```lean
theorem redirect_performed_independent_of_proposal [DecidableEq Action]
    (p : Protocol State Input Action) (state : State) (input : Input) (proposal : Action) :
    (route p (redirectAlternatives p) state input proposal).performed =
      (actual p withoutController state input).performed
``

- A06 — [`redirect_erases_policy_variation`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AgencyIntervention.lean#L183)

```lean
theorem redirect_erases_policy_variation [DecidableEq Action]
    (p : Protocol State Input Action) (alternate : State → Input → Action)
    (start : State) (inputs : List Input) :
    performedReplay {p with choose
``

## Research/AutonomousTown

Blob `e8363030ccda4d1640e8d85250250fe0925d6030`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean).

- K12 — [`noContactPreservesMemory`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L12)

```lean
theorem noContactPreservesMemory {Agent Quality : Type} [DecidableEq Agent]
    (memory : Agent → Option Quality) (contact : Option Agent)
    (actual : Agent → Quality) (target : Agent) (h : contact ≠ some target) :
    refresh memory contact actual target = memory target
``

- K12 — [`localDecisionInvariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L21)

```lean
theorem localDecisionInvariant {Agent Quality Decision : Type} [DecidableEq Agent]
    (memory : Agent → Option Quality) (contact : Option Agent)
    (left right : Agent → Quality) (decide : (Agent → Option Quality) → Decision)
    (h : ∀ target, contact = some target → left target = right target) :
    decide (refresh memory contact left) = decide (refresh memory contact right)
``

- K12 — [`replayPreservesUnseen`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L41)

```lean
theorem replayPreservesUnseen {Agent Quality : Type} [DecidableEq Agent]
    (slots : List (Option Agent × (Agent → Quality))) (memory : Agent → Option Quality)
    (target : Agent) (h : ∀ slot ∈ slots, slot.1 ≠ some target) :
    replay slots memory target = memory target
``

- K12, O12 — [`retainFor_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L64)

```lean
theorem retainFor_exact {Event : Type} (limit : Nat) (visible : Event → Bool)
    (event : Event) (log : List Event) :
    retainFor limit visible event (audienceView limit visible log) =
      audienceView limit visible (event :: log)
``

- K12 — [`capBeforeFilterHidesVisible`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AutonomousTown.lean#L76)

```lean
theorem capBeforeFilterHidesVisible {Event : Type} (visible : Event → Bool)
    (shown hidden : Event) (shownTrue : visible shown = true) (hiddenFalse : visible hidden = false) :
    (([hidden, shown].take 1).filter visible) ≠ audienceView 1 visible [hidden, shown]
``

## Research/AvailabilityHistory

Blob `3cfaaf641cbc300f8e4e4f88cd805f89adce030d`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean).

- S05 — [`initial_unknown`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L54)

```lean
theorem initial_unknown (s : ResourceAllocation.State Agent Role Group Scope Act Key)
    (i : Agent) (a : Act) : (start s).records i a = none
``

- S05 — [`deliver_core`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L93)

```lean
theorem deliver_core (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) : (c.deliver s actor m).core = s.core
``

- S05 — [`forged_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L122)

```lean
theorem forged_rejected (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (forged : actor ≠ some m.source) :
    (c.deliver s actor m).records = s.records
``

- S05 — [`future_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L129)

```lean
theorem future_rejected (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (future : s.tick < m.asOf) :
    (c.deliver s actor m).records = s.records
``

- S05 — [`older_rejected`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L137)

```lean
theorem older_rejected (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key) (actor : Option Agent)
    (m : Report Agent Act) (e : Entry Agent)
    (old : s.records m.recipient m.action = some e) (older : m.asOf < e.asOf) :
    (c.deliver s actor m).records = s.records
``

- S05 — [`run_material_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/AvailabilityHistory.lean#L231)

```lean
theorem run_material_projection (c : Config Agent Role Group Scope Act Key)
    (s : ViewState Agent Role Group Scope Act Key)
    (es : List (Event Agent Role Group Scope Act Key)) :
    (c.run s es).core =
      c.rules.runEvents c.adminPermit c.supplyPermit s.core (materialEvents es)
``

## Research/CheckedInterface

Blob `9506074432be15e04d1f865271d5030c7d2774f6`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean).

- K08 — [`empty_cell_inconsistent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L67)

```lean
theorem empty_cell_inconsistent (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool) (n : Nat) :
    K.decideControlCell read [] actions schedules goal n = .inconsistent
``

- K08 — [`inconsistent_history_no_proposal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CheckedInterface.lean#L82)

```lean
theorem inconsistent_history_no_proposal (K : RelationalKernel W A S Act O)
    (read : Session W A S → O) (worlds : List (Session W A S)) (actions : List Act)
    (schedules : List (ControlHistory A S)) (goal : W → Bool)
    (initial : O) (history : List (Act × O)) (n : Nat)
    (empty : K.replaySuccess read schedules (readCell read worlds initial) history = []) :
    K.decideAfterHistory read worlds actions schedules goal initial history n = .inconsistent
``

## Research/Coevolution

Blob `ac69659a69b474bfa116b735eed151bf34924103`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean).

- S13 — [`ordinary_trace_equal`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L78)

```lean
theorem ordinary_trace_equal (m : Mechanism) (s : Star) (zs : List (Links × Bool)) :
    ordinaryTrace m s zs = ordinaryTrace .influence s zs
``

- S13 — [`withholding_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L96)

```lean
theorem withholding_separates :
    (step .influence witness noContact).focal ≠
      (step .selection witness noContact).focal ∧
    (step .influence witness noContact).focal ≠
      (step .common witness noContact).focal
``

- S13 — [`context_separates`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L102)

```lean
theorem context_separates :
    (step .selection witness contextOff).focal ≠
      (step .common witness contextOff).focal
``

- S14 — [`own_assignment_not_exposure`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L111)

```lean
theorem own_assignment_not_exposure :
    ((false,false,false,false) : Bool × Bool × Bool × Bool).1 =
      ((false,false,false,true) : Bool × Bool × Bool × Bool).1 ∧
    exposure4 (false,false,false,false) ≠ exposure4 (false,false,false,true)
``

- S14 — [`mem_identified_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L173)

```lean
theorem mem_identified_iff [DecidableEq O] (signature : M → O) (target : M → T)
    (observed : O) (candidates : List M) (t : T) :
    t ∈ identifiedTargets signature target observed candidates ↔
      ∃ m ∈ candidates, signature m = observed ∧ target m = t
``

- S14 — [`zero_mass_undefined`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L191)

```lean
theorem zero_mass_undefined (mapping outcome : A → Bool) (wanted : Bool) (design : List A)
    (h : exposureCount mapping wanted design = 0) :
    conditionalCount mapping outcome wanted design = none
``

- S15 — [`initial_mass_mismatch`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L204)

```lean
theorem initial_mass_mismatch :
    (∀ b : Bool, b ∈ initHeavyFalse ↔ b ∈ initHeavyTrue) ∧
    (initHeavyFalse.filter id).length ≠ (initHeavyTrue.filter id).length
``

- S15 — [`equal_local_opposite_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L215)

```lean
theorem equal_local_opposite_joint :
    (alignedDraws.filter Prod.fst).length = (opposedDraws.filter Prod.fst).length ∧
    (alignedDraws.filter Prod.snd).length = (opposedDraws.filter Prod.snd).length ∧
    (alignedDraws.filter fun a => a.1 == a.2).length ≠
      (opposedDraws.filter fun a => a.1 == a.2).length
``

- S15, O16 — [`hidden_bit_no_local_policy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L221)

```lean
theorem hidden_bit_no_local_policy :
    ¬ ∃ choose : Unit → Bool, ∀ b : Bool, choose () = b
``

- S15 — [`pointwise_not_uniform`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L226)

```lean
theorem pointwise_not_uniform :
    (∀ b : Bool, ∃ a : Bool, a = b) ∧
    ¬ (∃ choose : Unit → Bool, ∀ b : Bool, choose () = b)
``

- S16, O11 — [`trace_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L244)

```lean
theorem trace_projection (p : X → Y)
    (f : X → A → E → X × O) (g : Y → A → E → Y × O)
    (joint : ∀ x a e, p (f x a e).1 = (g (p x) a e).1 ∧
      (f x a e).2 = (g (p x) a e).2)
    (choose : List O → D → A) (past : List O) (x : X)
    (zs : List (Draw D E)) :
    trace f choose past x zs = trace g choose past (p x) zs
``

- S16, O11, O16 — [`seed_law_projection`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L265)

```lean
theorem seed_law_projection (p : X → Y)
    (f : X → A → E → X × O) (g : Y → A → E → Y × O)
    (joint : ∀ x a e, p (f x a e).1 = (g (p x) a e).1 ∧
      (f x a e).2 = (g (p x) a e).2)
    (choose : List O → D → A)
    (full : List (X × List (Draw D E))) (reduced : List (Y × List (Draw D E)))
    (initial : full.map (fun z => (p z.1,z.2)) = reduced) :
    full.map (fun z => trace f choose [] z.1 z.2) =
      reduced.map (fun z => trace g choose [] z.1 z.2)
``

- S16 — [`seed_denominator`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L285)

```lean
theorem seed_denominator (p : X → Y)
    (full : List (X × List (Draw D E))) (reduced : List (Y × List (Draw D E)))
    (initial : full.map (fun z => (p z.1,z.2)) = reduced)
    (positive : 0 < full.length) :
    full.length = reduced.length ∧ 0 < reduced.length
``

- S16 — [`controlled_target_not_identified`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Coevolution.lean#L297)

```lean
theorem controlled_target_not_identified
    {records : FRT.FiniteIndex O} {actions : FRT.FiniteIndex A} {i d p : Nat}
    (M : FRT.Controlled X A O records i d) (N : FRT.Controlled Y A O records i d)
    (permitted : FRT.CausalPolicy A O actions p → Prop)
    (equal : ∀ policy, permitted policy → ∀ path,
      M.joint policy.weight path = N.joint policy.weight path)
    (left right : T) (different : left ≠ right) :
    ¬ ∃ decode : ((Subtype permitted) → FRT.Transcript A O → Nat) → T,
      decode (fun c path => M.joint c.val.weight path) = left ∧
      decode (fun c path => N.joint c.val.weight path) = right
``

## Research/Communication

Blob `ed9a35f8859f74345c54c46d18178ddffae472db`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean).

- K09 — [`adaptive_trace_eq`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L80)

```lean
theorem adaptive_trace_eq (moveX moveY : PrivateState → Turn → PrivateState)
    (preserves : ∀ x y t, observableFactors x = observableFactors y →
      observableFactors (moveX x t) = observableFactors (moveY y t))
    (policy : List Evidence → Option Turn) (horizon : Nat) (x y : PrivateState)
    (same : observableFactors x = observableFactors y) (history : List Evidence) :
    run moveX policy horizon x history = run moveY policy horizon y history
``

- K09, O01 — [`opposed_attraction_same_adaptive_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L101)

```lean
theorem opposed_attraction_same_adaptive_evidence
    (policy : List Evidence → Option Turn) (horizon : Nat) :
    attracted.attraction ≠ friendly.attraction ∧
      run unchanged policy horizon attracted [] = run unchanged policy horizon friendly []
``

- K09 — [`evolving_rivals_same_evidence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L129)

```lean
theorem evolving_rivals_same_evidence (policy : List Evidence → Option Turn) (horizon : Nat) :
    run changingAttraction policy horizon attracted [] =
      run changingContext policy horizon friendly []
``

- K10 — [`mirrored_observations_same_partition`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L151)

```lean
theorem mirrored_observations_same_partition {World Signal : Type}
    (observe : World → Signal) (x y : World) :
    (observe x, observe x) = (observe y, observe y) ↔ observe x = observe y
``

- A02 — [`meeting_and_commitment_do_not_extend_scope`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Communication.lean#L174)

```lean
theorem meeting_and_commitment_do_not_extend_scope (s : Authorization Bool Nat) :
    ledgerStep (ledgerStep s .agreeToMeet) .declareCommitment = s
``

## Research/CommunicationProvenance

Blob `24e374e6bee43e77e68eb87682b9bdcd76cd735b`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean).

- K10 — [`posterior_add_copy`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L61)

```lean
theorem posterior_add_copy (m f : Nat) (prior : Mass) (roster : List Nat)
    (existing duplicate : Copy) (sameSource : duplicate.source = existing.source)
    (sameBit : duplicate.bit = existing.bit) {rows : List Copy} (present : existing ∈ rows) :
    posterior m f prior roster (duplicate :: rows) = posterior m f prior roster rows
``

- K10 — [`conflicting_copies_are_flagged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L69)

```lean
theorem conflicting_copies_are_flagged (channelA channelB : Channel) (source : Nat)
    (tail : List Copy) : flags source (report source channelA true :: report source channelB false :: tail)
      = (true, true)
``

- K10 — [`same_bits_different_update`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CommunicationProvenance.lean#L76)

```lean
theorem same_bits_different_update :
    let mirrored
``

## Research/CompatibleClaims

Blob `7840324261f2876f463d5615731f9f7186593918`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean).

- K08 — [`supported_iff_nonempty_unanimous`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L27)

```lean
theorem supported_iff_nonempty_unanimous (worlds : List W) (claim : W → Bool) :
    (claimVerdict worlds claim).Supported ↔ worlds ≠ [] ∧ ∀ w ∈ worlds, claim w = true
``

- K08 — [`opposed_candidates_force_ambiguity`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/CompatibleClaims.lean#L45)

```lean
theorem opposed_candidates_force_ambiguity {worlds : List W} {claim : W → Bool}
    {yes no : W} (memYes : yes ∈ worlds) (memNo : no ∈ worlds)
    (supports : claim yes = true) (opposes : claim no = false) :
    (claimVerdict worlds claim).Ambiguous
``
