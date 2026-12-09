# Source audit H

Source-level check only. Signatures expose explicit premises; enclosing section variables and definitions may add implicit premises. Each reference is matched by source-local identifier; qualified names are not independently resolved by Lean.

## Research/Reciprocal

Blob `cea55b61391dffbbcfec02e411c1b27b25531906`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean).

- P14 — [`reciprocal_total`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L30)

```lean
theorem reciprocal_total (a b c d : Nat) (w : PairMass) :
    (reciprocalStep a b c d w).total = w.total*roundTotal a b c d
```

- P14 — [`refusal_A`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L46)

```lean
theorem refusal_A (a b c d : Nat) (w : PairMass) (yesB : Bool) :
    acceptedStep a b c d w false yesB = w.scale (roundTotal a b c d)
```

- P14 — [`refusal_B`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L50)

```lean
theorem refusal_B (a b c d : Nat) (w : PairMass) (yesA : Bool) :
    acceptedStep a b c d w yesA false = w.scale (roundTotal a b c d)
```

- P14 — [`full_copy_two_cycle`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L88)

```lean
theorem full_copy_two_cycle (w : PairMass) :
    reciprocalStep 1 0 1 0 (reciprocalStep 1 0 1 0 w) = w
```

- P14 — [`strict_disagreement_contraction`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Reciprocal.lean#L95)

```lean
theorem strict_disagreement_contraction (a b c d : Nat) (w : PairMass)
    (discord : 0 < w.disagree) (mixed : 0 < a*d+b*c) :
    (reciprocalStep a b c d w).disagree < w.disagree*roundTotal a b c d
```

## Research/ReciprocalSelection

Blob `2662b0715ad2cb8a8255c1b93b9b546a0bda2473`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean).

- S11 — [`right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L19)

```lean
theorem right_count_iff (n a j b : Nat) :
    (∃ t : Table, t.total = n ∧ t.left = a ∧ t.both = j ∧ t.right = b) ↔
      j ≤ a ∧ a ≤ n ∧ j ≤ b ∧ b ≤ j + (n - a)
```

- S11 — [`censored_right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L39)

```lean
theorem censored_right_count_iff (n a f k b : Nat) :
    (∃ t : Table, t.total = n ∧ t.left = a ∧ t.right = b ∧
      f ≤ t.both ∧ t.both ≤ f + k) ↔
      f ≤ a ∧ a ≤ n ∧ f ≤ b ∧ b ≤ n ∧ b ≤ f + k + (n - a)
```

- S11, O06 — [`opportunity_preference_edge_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ReciprocalSelection.lean#L74)

```lean
theorem opportunity_preference_edge_equivalence {A B : Type}
    (sameType : A → B → Bool) (a : A) (b : B) :
    feasible sameType (fun _ _ => true) a b =
      feasible (fun _ _ => true) sameType a b
```

## Research/RelationalMeasurement

Blob `69e65e5f0eb744b2ae689e5379dd11c3171e792e`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean).

- S12 — [`interval_right_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L9)

```lean
theorem interval_right_count_iff (n al au jl ju b : Nat)
    (ha : al ≤ au) (han : au ≤ n) (hj : jl ≤ ju) :
    (∃ t : Table, t.total = n ∧ al ≤ t.left ∧ t.left ≤ au ∧
      jl ≤ t.both ∧ t.both ≤ ju ∧ t.right = b) ↔
    jl ≤ au ∧ jl ≤ b ∧ b ≤ n ∧ al + b ≤ n + ju
```

- S12 — [`overlap_count_iff`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L48)

```lean
theorem overlap_count_iff (m d k : Int) (hd : 0 ≤ d) :
    (∃ p q : Int, 0 ≤ p ∧ p ≤ m ∧ 0 ≤ q ∧ q ≤ m ∧
      p - q = d ∧ overlap p q = k) ↔ 0 ≤ k ∧ k + d ≤ m
```

- S12 — [`net_and_total_injective`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L63)

```lean
theorem net_and_total_injective (p q r s : Int)
    (net : p - q = r - s) (total : p + q = r + s) :
    p = r ∧ q = s
```

- S12 — [`additive_iff_rectangles`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L75)

```lean
theorem additive_iff_rectangles {A B : Type} (y : A → B → Int)
    (a0 : A) (b0 : B) :
    (∃ actor : A → Int, ∃ partner : B → Int,
      ∀ a b, y a b = actor a + partner b) ↔
    (∀ a a' b b', y a b + y a' b' = y a b' + y a' b)
```

- S12 — [`actor_gauge`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L93)

```lean
theorem actor_gauge {A B : Type} (actor : A → Int) (partner : B → Int)
    (relation : A → B → Int) (shift : A → Int) (a : A) (b : B) :
    actor a + partner b + relation a b =
      (actor a + shift a) + partner b + (relation a b - shift a)
```

- S12 — [`rectangle_error_bound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L101)

```lean
theorem rectangle_error_bound (e11 e12 e21 e22 k : Int)
    (h11 : -k ≤ e11 ∧ e11 ≤ k) (h12 : -k ≤ e12 ∧ e12 ≤ k)
    (h21 : -k ≤ e21 ∧ e21 ≤ k) (h22 : -k ≤ e22 ∧ e22 ≤ k) :
    -(4*k) ≤ e11 + e22 - e12 - e21 ∧ e11 + e22 - e12 - e21 ≤ 4*k
```

- S11 — [`partial_assignment_equivalence`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationalMeasurement.lean#L109)

```lean
theorem partial_assignment_equivalence {A B : Type}
    (sameType : A → B → Bool) (assignment : A → Option B)
    (capacity : Prop) :
    (capacity ∧ ∀ a b, assignment a = some b →
      feasible sameType (fun _ _ => true) a b = true) ↔
    (capacity ∧ ∀ a b, assignment a = some b →
      feasible (fun _ _ => true) sameType a b = true)
```

## Research/RelationshipEpisodes

Blob `963db37d0f0992a81fe5fce0c25407f2644be628`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean).

- A04, O04 — [`unilateral_close`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L73)

```lean
theorem unilateral_close (s : Ledger) (live : s.phase ≠ none) :
    close s s.nextId = ⟨s.closedThrough+1, none, false, false⟩
```

- A04 — [`history_closed_monotone`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L110)

```lean
theorem history_closed_monotone (s : Ledger) (events : List Event) :
    s.closedThrough ≤ (run s events).closedThrough
```

- A04 — [`old_id_stays_stale`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L119)

```lean
theorem old_id_stays_stale (s : Ledger) (id : Nat) (old : id ≤ s.closedThrough)
    (events : List Event) :
    propose (run s events) id = run s events ∧
    (∀ left, approve (run s events) id left = run s events) ∧
    form (run s events) id = run s events ∧
    close (run s events) id = run s events
```

- A04 — [`renewed_requires_fresh`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L134)

```lean
theorem renewed_requires_fresh :
    firstEpisode.phase = some true ∧
    secondProposal.phase = some false ∧
    (form secondProposal 2).phase = some false ∧
    (approve secondProposal 1 true).leftGrant = false
```

- O08 — [`guarded_close_without_contact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L183)

```lean
theorem guarded_close_without_contact (auth : Authorization Bool Unit) (s : Ledger)
    (live : s.phase ≠ none) :
    guardedStep auth s (.close s.nextId) = ⟨s.closedThrough + 1, none, false, false⟩
```

- A04 — [`stale_guarded_events`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/RelationshipEpisodes.lean#L195)

```lean
theorem stale_guarded_events (auth : Authorization Bool Unit) (s : Ledger) (id : Nat)
    (old : id ≤ s.closedThrough) :
    guardedStep auth s (.propose id) = s ∧
    (∀ side, guardedStep auth s (.approve id side) = s) ∧
    guardedStep auth s (.form id) = s ∧ guardedStep auth s (.close id) = s
```

## Research/ResourceAllocation

Blob `91b6b55f9744e3b2aa48c7683cb2a6edc68c4047`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean).

- S02 — [`joint_fits_each`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L83)

```lean
theorem joint_fits_each [DecidableEq Key] (b : Book Key) (xs ys : List Key)
    (ready : fits b (xs ++ ys) = true) :
    fits b xs = true ∧ fits b ys = true
```

- S04 — [`allowed_kernel`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L253)

```lean
theorem allowed_kernel (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (h : r.allowed s q = true) : r.contract.kernel.allowed s.session q = true
```

- S04 — [`blocked_stutters`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L302)

```lean
theorem blocked_stutters (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (h : r.allowed s q = false) : r.attempt s q = s
```

- S04 — [`attempt_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L306)

```lean
theorem attempt_balanced (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act)
    (supply : Key → Nat) (balance : s.book.Balanced supply) :
    (r.attempt s q).book.Balanced supply
```

- S04 — [`attempt_auth_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L315)

```lean
theorem attempt_auth_unchanged (r : Rules Agent Role Group Scope Act Key)
    (s : State Agent Role Group Scope Act Key) (q : Request Agent Scope Act) :
    (r.attempt s q).session.auth = s.session.auth
```

- S02 — [`one_credit_not_two`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L403)

```lean
theorem one_credit_not_two :
    fits (initial (fun _ : Unit => 1)) [()] = true ∧
      fits (initial (fun _ : Unit => 1)) [(), ()] = false
```

- S03 — [`same_edges_different_order`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L411)

```lean
theorem same_edges_different_order :
    choose (fun _ : Bool => true) [true, false] = some true ∧
      choose (fun _ : Bool => true) [false, true] = some false
```

- S02 — [`credit_individual_not_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L419)

```lean
theorem credit_individual_not_joint :
    (∀ i : Bool, Capabilities.CanAchieve creditProfile i (fun x => x = true)) ∧
    ¬ (∃ p, creditProfile p ∧ ∀ i, p i = true)
```

- S03, S04 — [`runEvents_balanced`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L483)

```lean
theorem runEvents_balanced (r : Rules Agent Role Group Scope Act Key)
    (adminPermit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (supplyPermit : Network Agent Role Group → Agent → Key → Bool → Nat → Bool)
    (s : State Agent Role Group Scope Act Key) (es : List (Event Agent Role Group Scope Act Key))
    (supply : Key → Nat) (balance : s.book.Balanced supply) :
    (r.runEvents adminPermit supplyPermit s es).book.Balanced supply
```

- S04 — [`used_bound`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/ResourceAllocation.lean#L510)

```lean
theorem used_bound (b : Book Key) (supply : Key → Nat) (h : b.Balanced supply) (k : Key) :
    b.used k ≤ supply k + b.inflow k
```

## Research/SocialNorms

Blob `405f95be49e0a768cdf862fa0572307d5eda485d`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean).

- S08 — [`reconciled_duplicate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L108)

```lean
theorem reconciled_duplicate (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p ∈ ps) :
    reconciled topic origin (p :: ps) = reconciled topic origin ps
```

- S08 — [`unrelated_topic_ignored`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L113)

```lean
theorem unrelated_topic_ignored (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p.topic ≠ topic) :
    flags topic origin (p :: ps) = flags topic origin ps
```

- S08 — [`distinct_not_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L133)

```lean
theorem distinct_not_independent :
    (false,true) ∉ correlatedBits ∧ (false,true) ∈ productBits
```

- S08 — [`equal_marginals_different_joint`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L140)

```lean
theorem equal_marginals_different_joint :
    (correlatedBits.filter (fun p => p.1)).length * productBits.length =
      (productBits.filter (fun p => p.1)).length * correlatedBits.length ∧
    (correlatedBits.filter (fun p => p.2)).length * productBits.length =
      (productBits.filter (fun p => p.2)).length * correlatedBits.length ∧
    (correlatedBits.filter (fun p => !p.1 && p.2)).length * productBits.length ≠
      (productBits.filter (fun p => !p.1 && p.2)).length * correlatedBits.length
```

- S06, O05 — [`same_compliance_opposite_endorsement`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L167)

```lean
theorem same_compliance_opposite_endorsement :
    complies sincere = complies pressured ∧ sincere.endorsement ≠ pressured.endorsement
```

- S06 — [`endorse_hidden`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L194)

```lean
theorem endorse_hidden (s : NormState Role Group Scope Act Key) (actor : Option Nat)
    (owner : Nat) (topic : Topic) (value : Option Bool) (i : Nat) :
    observe (endorse s actor owner topic value) i = observe s i
```

- S07 — [`approval_cannot_grant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L278)

```lean
theorem approval_cannot_grant (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (actor : Option Nat) (d : Delivery) (denied : c.rules.allowed s.core q = false) :
    c.allowed (c.deliver s actor d) q = false
```

- S07 — [`report_allowed_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L284)

```lean
theorem report_allowed_unchanged (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (actor : Option Nat) (d : Delivery) :
    c.allowed (c.deliver s actor d) q = c.allowed s q
```

- S07 — [`private_allowed_unchanged`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L290)

```lean
theorem private_allowed_unchanged (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (actor : Option Nat) (owner : Nat) (topic : Topic) (value : Option Bool) :
    c.allowed (endorse s actor owner topic value) q = c.allowed s q
```

- S07 — [`revoke_independent`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L316)

```lean
theorem revoke_independent (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (i : Nat) (k : Scope) :
    (c.material s (.consent (some i) (.revoke i k))).core.session.auth.granted i k = false
```

- S06 — [`opposite_private_same_view`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialNorms.lean#L401)

```lean
theorem opposite_private_same_view (s : NormState Role Group Scope Act Key)
    (owner : Nat) (topic : Topic) :
    (endorse s (some owner) owner topic (some true)).endorsement owner topic ≠
      (endorse s (some owner) owner topic (some false)).endorsement owner topic ∧
    ∀ i, observe (endorse s (some owner) owner topic (some true)) i =
      observe (endorse s (some owner) owner topic (some false)) i
```

## Research/SocialRoles

Blob `7fd40571e7ff1617bc854a36fe14a9bdd0cf7ae3`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean).

- S01 — [`layer_partition_history`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L47)

```lean
theorem layer_partition_history {Agent : Type u} {Role : Type v} {Group : Type w}
    {Partition : Type x} (partition : Agent → Partition) (r : Role)
    (nets : Nat → Network Agent Role Group) (context approvals : Nat → NetworkOpportunity.Rel Agent)
    (initial : NetworkOpportunity.WithinPartition partition ((nets 0).layer r))
    (contexts : ∀ t, NetworkOpportunity.WithinPartition partition (context t))
    (steps : ∀ t, NetworkOpportunity.Admissible (context t) ((nets t).layer r)
      (approvals t) ((nets (t+1)).layer r)) :
    ∀ t, NetworkOpportunity.WithinPartition partition ((nets t).layer r)
```

- S01 — [`tie_edit_preserves_members`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L70)

```lean
theorem tie_edit_preserves_members [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (n : Network Agent Role Group) (r : Role) (a b : Agent) (value : Bool) :
    (applyEdit n (.tie r a b value)).members = n.members
```

- S01 — [`membership_edit_preserves_ties`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L74)

```lean
theorem membership_edit_preserves_ties [DecidableEq Agent] [DecidableEq Role] [DecidableEq Group]
    (n : Network Agent Role Group) (g : Group) (xs : List Agent) :
    (applyEdit n (.membership g xs)).ties = n.ties
```

- A07, O05 — [`allowed_exact`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L172)

```lean
theorem allowed_exact (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (h : c.kernel.allowed s r = true) :
    ((∀ i ∈ r.claimed, i ∈ (c.derive s.world.network r.action).required) ∧
      (∀ i ∈ (c.derive s.world.network r.action).required, i ∈ r.claimed)) ∧
      r.scope = c.scopeFor s.world.network r.action
```

- A07 — [`omitted_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L183)

```lean
theorem omitted_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (needed : i ∈ (c.derive s.world.network r.action).required)
    (missing : i ∉ r.claimed) : c.kernel.allowed s r = false
```

- A07 — [`excess_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L191)

```lean
theorem excess_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (extra : i ∈ r.claimed)
    (unneeded : i ∉ (c.derive s.world.network r.action).required) :
    c.kernel.allowed s r = false
```

- O15 — [`unauthenticated_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L213)

```lean
theorem unauthenticated_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (unknown : r.actor = none) : c.kernel.allowed s r = false
```

- A07 — [`grant_irrelevant_outside_list`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L220)

```lean
theorem grant_irrelevant_outside_list (c : Contract Agent Role Group Scope Act)
    (w : World Agent Role Group Act) (a b : Authorization Agent Scope)
    (r : Request Agent Scope Act)
    (same : ∀ i ∈ r.claimed,
      a.active i = b.active i ∧ a.granted i r.scope = b.granted i r.scope) :
    c.kernel.allowed ⟨w, a⟩ r = true ↔ c.kernel.allowed ⟨w, b⟩ r = true
```

- A07 — [`controller_denial_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L285)

```lean
theorem controller_denial_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (member : i ∈ (c.derive s.world.network r.action).controllers)
    (denied : c.controllerPermit s.world.network r.action i = false) :
    c.kernel.allowed s r = false
```

- A07 — [`institution_denial_blocks`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L301)

```lean
theorem institution_denial_blocks (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (member : i ∈ (c.derive s.world.network r.action).institutions)
    (denied : c.institutionPermit s.world.network r.action i = false) :
    c.kernel.allowed s r = false
```

- A08 — [`authenticated_revoke`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L372)

```lean
theorem authenticated_revoke [DecidableEq Agent] [DecidableEq Scope]
    (s : Session WorldType Agent Scope) (i : Agent) (k : Scope) :
    (control s (some i) (.revoke i k)).auth.granted i k = false
```

- A08 — [`wrong_owner_control`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L377)

```lean
theorem wrong_owner_control [DecidableEq Agent] [DecidableEq Scope]
    (s : Session WorldType Agent Scope) (i : Agent) (e : ConsentEvent Agent Scope)
    (wrong : i ≠ eventOwner e) : control s (some i) e = s
```

- A08 — [`revoke_then_roleUpdate`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L390)

```lean
theorem revoke_then_roleUpdate [DecidableEq Agent] [DecidableEq Role]
    [DecidableEq Group] [DecidableEq Scope]
    (permit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (s : Session (World Agent Role Group Act) Agent Scope) (i : Agent) (k : Scope)
    (actor : Option Agent) (e : Edit Agent Role Group) :
    (roleUpdate permit (control s (some i) (.revoke i k)) actor e).auth.granted i k = false
```

- A08 — [`revoke_blocks_current`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/SocialRoles.lean#L402)

```lean
theorem revoke_blocks_current [DecidableEq Agent] [DecidableEq Scope]
    (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (i : Agent) (needed : i ∈ (c.derive s.world.network r.action).required) :
    c.kernel.allowed (control s (some i) (.revoke i (c.scopeFor s.world.network r.action))) r = false
```

## Research/Stability

Blob `a62abb7c9a6d5c400858e012acd76c6ba3701a19`, [source](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean).

- D09 — [`eventually_fixed_within`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L20)

```lean
theorem eventually_fixed_within {X : Type u} (step : X → X) (rank : X → Nat)
    (decreases : ∀ x, step x ≠ x → rank (step x) < rank x)
    (n : Nat) (x : X) (bound : rank x ≤ n) :
    ∃ k, k ≤ n ∧ step (evolve step x k) = evolve step x k
```

- D09 — [`toggle_has_no_fixed_point`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L41)

```lean
theorem toggle_has_no_fixed_point (x : Bool) : (!x) ≠ x
```

- D10 — [`networkAt_eq_follow`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L58)

```lean
theorem networkAt_eq_follow {Agent : Type u} {Signal : Type v}
    (source : Agent → Agent) (initial : Agent → Signal) (n : Nat) (i : Agent) :
    networkAt source initial n i = initial (follow source i n)
```

- D10 — [`common_source_consensus`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L68)

```lean
theorem common_source_consensus {Agent : Type u} {Signal : Type v}
    (source : Agent → Agent) (initial : Agent → Signal) (n : Nat) (root : Agent)
    (reaches : ∀ i, follow source i n = root) :
    ∀ i, networkAt source initial n i = initial root
```

- D10 — [`consensus_can_be_wrong`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L76)

```lean
theorem consensus_can_be_wrong :
    (∀ i : Bool, networkAt id (fun _ => false) 3 i = false) ∧
    (true : Bool) ≠ false
```

- D10 — [`isolated_network_disagrees`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Research/Stability.lean#L84)

```lean
theorem isolated_network_disagrees (n : Nat) :
    networkAt (id : Bool → Bool) id n false ≠ networkAt id id n true
```
