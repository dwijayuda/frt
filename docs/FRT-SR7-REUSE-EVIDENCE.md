# SR7 exact inherited theorem reuse and assumptions
Design candidate, not a new proof. Frozen SR6 320eee731b3a6f49681f3ec45c1b691ca5d0355a, owner [#7577248999](https://github.com/dwijayuda/frt/pull/51#issuecomment-7577248999). Original FRT prose CC BY 4.0; source signatures reproduced from existing FRT repository under its existing terms. Scope is selected direct candidate roots, not every inherited declaration or a complete new dependency closure.

Source signatures retrieved at exact ref; transitive axiom sets extracted from actual accepted [strict theory job 148852822236](https://github.com/dwijayuda/frt/actions/runs/48458558434/job/148852822236). 49 selected names matched by fully qualified audit name; audit map contains 2119 FRT names in log. Axiom lists are trust dependencies, not modeling assumptions. Reuse only after checking instantiated domains and bridge hypotheses in implementation. No new proof result, compilation or independent proof-kernel replay in this design pass. For any added root reextract statement and exact #print axioms; reject unresolved or changed name, unexpected axioms, sorry, unsafe, missing import, circular bridge, or premise weakening. Audit new actual roots and inherited inventories at implementation head. The inherited accepted 2,132 audit entries are reported in the parent verification; do not confuse selected FRT-prefixed name counts with entire audit.

## FRT/Theorems/Identifiability.lean
Pinned blob: `7e85629fe78270e037974bc1cd55e0d8610a0487`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Theorems/Identifiability.lean).

### `FRT.identifiable_iff_fiberConstant`
[Declaration L14](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Theorems/Identifiability.lean#L14); strict transitive axiom audit: `[Classical.choice]`.

```lean
theorem identifiable_iff_fiberConstant {H : Type u} {O : Type v} {Y : Type w} (observe : H → O) (target : H → Y) :
    (∃ decode : Image observe → Y, ∀ h, decode (toImage observe h) = target h) ↔
      FiberConstant observe target
```

C: restrict H to admissible subtype; target constant on equal observation fibers; image decoder, not arbitrary total codomain or population ID.

### `FRT.no_image_decoder`
[Declaration L36](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Theorems/Identifiability.lean#L36); strict transitive axiom audit: `[]`.

```lean
theorem no_image_decoder {H : Type u} {O : Type v} {Y : Type w} {observe : H → O} {target : H → Y}
    {h k : H} (same : observe h = observe k) (different : target h ≠ target k) :
    ¬ ∃ decode : Image observe → Y, ∀ z, decode (toImage observe z) = target z
```

C: two concrete histories with same record and unequal target; both must survive admissible embedding.

## FRT/Epistemic/Knowledge.lean
Pinned blob: `dec2fc3d1d24f503431f7aefc74cc5c9b7af88fd`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Epistemic/Knowledge.lean).

### `FRT.Information.knows_factive`
[Declaration L27](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Epistemic/Knowledge.lean#L27); strict transitive axiom audit: `[]`.

```lean
theorem knows_factive (ha : M.admissible h) (hk : M.Knows i t p h) : p h
```

C: actual history admissible; no factivity for arbitrary belief.

### `FRT.Information.common_implies_mutual`
[Declaration L58](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Epistemic/Knowledge.lean#L58); strict transitive axiom audit: `[]`.

```lean
theorem common_implies_mutual {group : A → Prop} (ha : M.admissible h)
    (hc : M.Common group t p h) : M.Mutual group t p h
```

C: common knowledge implies mutual at admissible history; not the converse or projection theorem.

## FRT/Finite/Formula.lean
Pinned blob: `82813274bd182aaa7989a2f87b8c3c09e58e5490`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Finite/Formula.lean).

### `FRT.Formula.evaluate_iff`
[Declaration L51](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Finite/Formula.lean#L51); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem evaluate_iff (M : Information A H O) (worlds : Enumeration H) (agents : Enumeration A)
    (valuation : Atom → H → Bool) (t : Time) (formula : Formula A Atom) (h : H)
    [DecidablePred M.admissible] [DecidableEq O] :
    evaluate M worlds agents valuation t formula h = true ↔ Holds M valuation t formula h
```

C: complete finite world/agent enumeration and decidable admissibility/records; evaluator correctness not model bisimulation.

## FRT/Research/Policy.lean
Pinned blob: `2189067d36439e35aa0da093b77c34340cad8419`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Policy.lean).

### `FRT.Continuation.RelationalKernel.uniform_iff_cellwise`
[Declaration L33](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Policy.lean#L33); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem uniform_iff_cellwise (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) :
    K.UniformOneStep observer admissible goal ↔ K.CellwiseOneStep observer admissible goal
```

D: nonempty domain, common successful action on each inhabited observer cell; classical selection not algorithm.

### `FRT.Continuation.RelationalKernel.cell_conflict_blocks_uniform`
[Declaration L73](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Policy.lean#L73); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem cell_conflict_blocks_uniform (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (s t : Session World Agent Scope)
    (hs : admissible s) (ht : admissible t)
    (same : K.observe observer s.world = K.observe observer t.world)
    (conflict : ∀ a, ¬ (K.OneStep goal s a ∧ K.OneStep goal t a)) :
    ¬ K.UniformOneStep observer admissible goal
```

D: same authorized observation and conflict in successful action; do not substitute worldwise existence.

### `FRT.Continuation.RelationalKernel.robust_policy_requires_common_first`
[Declaration L148](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Policy.lean#L148); strict transitive axiom audit: `[]`.

```lean
theorem robust_policy_requires_common_first
    (K : RelationalKernel World Agent Scope Action Observation)
    (observer : Agent) (admissible : Session World Agent Scope → Prop)
    (goal : World → Prop) (n : Nat)
    (robust : K.RobustPolicy observer admissible goal (n + 1)) :
    K.UniformOneStep observer admissible (fun _ => True)
```

D: inspect horizon and goal premises; first common action is necessary, not sufficient for arbitrary decentralized policy.

## FRT/Research/Decentralized.lean
Pinned blob: `ff4735c48bae7cffec25f3106bde9765d8ed7209`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Decentralized.lean).

### `FRT.Continuation.local_implies_worldwise`
[Declaration L16](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Decentralized.lean#L16); strict transitive axiom audit: `[]`.

```lean
theorem local_implies_worldwise {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop}
    (localPlan : LocalRealizable possible seeA seeB valid) (w : W) (hw : possible w) :
    ∃ a b, valid w a b
```

D: separate local record functions, common joint validity; converse not established.

### `FRT.Continuation.local_conflict_A`
[Declaration L24](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Decentralized.lean#L24); strict transitive axiom audit: `[]`.

```lean
theorem local_conflict_A {W : Type u} {OA : Type v} {OB : Type w} {AA : Type a} {AB : Type b}
    {possible : W → Prop} {seeA : W → OA} {seeB : W → OB}
    {valid : W → AA → AB → Prop} (x y : W)
    (hx : possible x) (hy : possible y) (same : seeA x = seeA y)
    (conflict : ∀ a b c, ¬ (valid x a b ∧ valid y a c)) :
    ¬ LocalRealizable possible seeA seeB valid
```

D: incompatible requirements at same A record defeat local realizability, even when B has information.

## FRT/Stochastic/Controlled.lean
Pinned blob: `33bcb19a0e87c3f9a7770c83c1e87ee8fe911d80`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Stochastic/Controlled.lean).

### `FRT.adaptive_equivalence`
[Declaration L178](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Stochastic/Controlled.lean#L178); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem adaptive_equivalence {Y : Type} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d)
    (fixed : ∀ path, M.forced path = N.forced path)
    (choose : Transcript A O → A → Nat) (path : Transcript A O) :
    M.joint choose path = N.joint choose path
```

E: same action/record types, common initial/step totals, forced-word equality, identical policy weights; no claim of abstract action lifting.

### `FRT.fixed_equivalence_of_cover`
[Declaration L185](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Stochastic/Controlled.lean#L185); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem fixed_equivalence_of_cover {Y : Type} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d) {allowed : (Transcript A O → A → Nat) → Prop}
    (cover : ∀ path, ∃ choose, allowed choose ∧ 0 < policyFactor choose [] path)
    (equal : ∀ choose, allowed choose → ∀ path, M.joint choose path = N.joint choose path) :
    ∀ path, M.forced path = N.forced path
```

E: every forced word must have positive policy factor for some permitted policy; do not assume coverage under rights.

### `FRT.Controlled.joint_total`
[Declaration L233](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Stochastic/Controlled.lean#L233); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem Controlled.joint_total {X A O : Type} {actions : FiniteIndex A} {records : FiniteIndex O}
    {i d p : Nat} (M : Controlled X A O records i d) (policy : CausalPolicy A O actions p) (n : Nat) :
    sumPaths actions records n (M.joint policy.weight) = i * (p * d) ^ n
```

E: finite indices and normalized positive policy/kernel totals.

### `FRT.Controlled.joint_normalizer_positive`
[Declaration L239](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Stochastic/Controlled.lean#L239); strict transitive axiom audit: `[]`.

```lean
theorem Controlled.joint_normalizer_positive {X A O : Type} {actions : FiniteIndex A}
    {records : FiniteIndex O} {i d p : Nat} (M : Controlled X A O records i d)
    (policy : CausalPolicy A O actions p) (n : Nat) : 0 < i * (p * d) ^ n
```

E: positive shared normalizers; compare normalized masses, not raw weights with differing scales.

## FRT/Stochastic/AllHorizon.lean
Pinned blob: `d71d21291886ac94461a362cb0d240df78093fde`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Stochastic/AllHorizon.lean).

### `FRT.forced_eq_of_closed`
[Declaration L9](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Stochastic/AllHorizon.lean#L9); strict transitive axiom audit: `[]`.

```lean
theorem forced_eq_of_closed {X Y A O : Type} {records : FiniteIndex O}
    {i d : Nat} (M : Controlled X A O records i d)
    (N : Controlled Y A O records i d)
    (good : (X → Nat) → (Y → Nat) → Prop)
    (base : good (fun _ => 1) (fun _ => 1))
    (closed : ∀ a o f g, good f g →
      good (fun x => M.states.sum (fun y => M.step x a y o * f y))
           (fun x => N.states.sum (fun y => N.step x a y o * g y)))
    (output : ∀ f g, good f g →
      M.states.sum (fun x => M.initial x * f x) =
      N.states.sum (fun x => N.initial x * g x))
    (path : Transcript A O) : M.forced path = N.forced path
```

E: paired weight invariant contains constant-one functions, closed under every action/report update, matching initial weighted output; no automatic construction or infinite trace equivalence.

## FRT/Research/Coevolution.lean
Pinned blob: `ac69659a69b474bfa116b735eed151bf34924103`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Coevolution.lean).

### `FRT.Continuation.Coevolution.trace_projection`
[Declaration L244](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Coevolution.lean#L244); strict transitive axiom audit: `[]`.

```lean
theorem trace_projection (p : X → Y)
    (f : X → A → E → X × O) (g : Y → A → E → Y × O)
    (joint : ∀ x a e, p (f x a e).1 = (g (p x) a e).1 ∧
      (f x a e).2 = (g (p x) a e).2)
    (choose : List O → D → A) (past : List O) (x : X)
    (zs : List (Draw D E)) :
    trace f choose past x zs = trace g choose past (p x) zs
```

B/E: common sequence of draws, same record-dependent choice, pointwise joint successor/report preservation.

### `FRT.Continuation.Coevolution.seed_law_projection`
[Declaration L265](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Coevolution.lean#L265); strict transitive axiom audit: `[]`.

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
```

E: exact projected joint initial state/draw LIST equality, same policy, initial record empty; stronger than equality in distribution, restricted seed subclass.

### `FRT.Continuation.Coevolution.seed_denominator`
[Declaration L285](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Coevolution.lean#L285); strict transitive axiom audit: `[propext]`.

```lean
theorem seed_denominator (p : X → Y)
    (full : List (X × List (Draw D E))) (reduced : List (Y × List (Draw D E)))
    (initial : full.map (fun z => (p z.1,z.2)) = reduced)
    (positive : 0 < full.length) :
    full.length = reduced.length ∧ 0 < reduced.length
```

E: full seed list positive, equality of mapped lists.

### `FRT.Continuation.Coevolution.initial_mass_mismatch`
[Declaration L204](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Coevolution.lean#L204); strict transitive axiom audit: `[propext]`.

```lean
theorem initial_mass_mismatch :
    (∀ b : Bool, b ∈ initHeavyFalse ↔ b ∈ initHeavyTrue) ∧
    (initHeavyFalse.filter id).length ≠ (initHeavyTrue.filter id).length
```

E: same support insufficient; inherited negative.

### `FRT.Continuation.Coevolution.equal_local_opposite_joint`
[Declaration L215](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Coevolution.lean#L215); strict transitive axiom audit: `[]`.

```lean
theorem equal_local_opposite_joint :
    (alignedDraws.filter Prod.fst).length = (opposedDraws.filter Prod.fst).length ∧
    (alignedDraws.filter Prod.snd).length = (opposedDraws.filter Prod.snd).length ∧
    (alignedDraws.filter fun a => a.1 == a.2).length ≠
      (opposedDraws.filter fun a => a.1 == a.2).length
```

D/E: equal marginal draws fail joint equality; inherited negative.

### `FRT.Continuation.Coevolution.hidden_bit_no_local_policy`
[Declaration L221](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Coevolution.lean#L221); strict transitive axiom audit: `[]`.

```lean
theorem hidden_bit_no_local_policy :
    ¬ ∃ choose : Unit → Bool, ∀ b : Bool, choose () = b
```

D: hidden bit not locally observable.

### `FRT.Continuation.Coevolution.pointwise_not_uniform`
[Declaration L226](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Coevolution.lean#L226); strict transitive axiom audit: `[]`.

```lean
theorem pointwise_not_uniform :
    (∀ b : Bool, ∃ a : Bool, a = b) ∧
    ¬ (∃ choose : Unit → Bool, ∀ b : Bool, choose () = b)
```

D: pointwise possible does not imply common lift.

### `FRT.Continuation.Coevolution.controlled_target_not_identified`
[Declaration L297](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/Coevolution.lean#L297); strict transitive axiom audit: `[Quot.sound]`.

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
```

C/E: same controlled weights for every specified permitted policy and unequal target; explicitly restricted class, common normalizers.

## FRT/Research/SocialRoles.lean
Pinned blob: `7fd40571e7ff1617bc854a36fe14a9bdd0cf7ae3`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SocialRoles.lean).

### `FRT.Continuation.SocialRoles.sameMembers_iff`
[Declaration L102](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SocialRoles.lean#L102); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem sameMembers_iff [DecidableEq Agent] (xs ys : List Agent) :
    sameMembers xs ys = true ↔
      (∀ i ∈ xs, i ∈ ys) ∧ (∀ i ∈ ys, i ∈ xs)
```

A/F: set membership equality not list-length equality.

### `FRT.Continuation.SocialRoles.Contract.allowed_exact`
[Declaration L172](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SocialRoles.lean#L172); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem allowed_exact (c : Contract Agent Role Group Scope Act)
    (s : Session (World Agent Role Group Act) Agent Scope) (r : Request Agent Scope Act)
    (h : c.kernel.allowed s r = true) :
    ((∀ i ∈ r.claimed, i ∈ (c.derive s.world.network r.action).required) ∧
      (∀ i ∈ (c.derive s.world.network r.action).required, i ∈ r.claimed)) ∧
      r.scope = c.scopeFor s.world.network r.action
```

F: exact trusted current contract; not independent validation of external rights.

### `FRT.Continuation.SocialRoles.authenticated_revoke`
[Declaration L372](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SocialRoles.lean#L372); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem authenticated_revoke [DecidableEq Agent] [DecidableEq Scope]
    (s : Session WorldType Agent Scope) (i : Agent) (k : Scope) :
    (control s (some i) (.revoke i k)).auth.granted i k = false
```

F: authenticated scoped owner; do not add unrelated guards.

### `FRT.Continuation.SocialRoles.receipt_hidden`
[Declaration L121](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SocialRoles.lean#L121); strict transitive axiom audit: `[propext]`.

```lean
theorem receipt_hidden [DecidableEq Agent] (receipt : Receipt Agent Act) (i : Agent)
    (denied : i ∉ receipt.audience) : receipt.visible i = none
```

C/F: audience exclusion for this receipt, not whole-system noninterference.

## FRT/Research/ResourceAllocation.lean
Pinned blob: `91b6b55f9744e3b2aa48c7683cb2a6edc68c4047`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/ResourceAllocation.lean).

### `FRT.Continuation.ResourceAllocation.debit_balanced`
[Declaration L68](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/ResourceAllocation.lean#L68); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem debit_balanced [DecidableEq Key] (b : Book Key) (xs : List Key)
    (supply : Key → Nat) (balance : b.Balanced supply) (ready : fits b xs = true) :
    (debit b xs).Balanced supply
```

F: current fit and balanced initial book; aggregate demand.

### `FRT.Continuation.ResourceAllocation.sequential_fits_iff`
[Declaration L98](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/ResourceAllocation.lean#L98); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem sequential_fits_iff [DecidableEq Key] (b : Book Key) (xs ys : List Key) :
    fits b (xs ++ ys) = true ↔ fits b xs = true ∧ fits (debit b xs) ys = true
```

F: sequential feasibility of aggregated keys; not independent stocks.

### `FRT.Continuation.ResourceAllocation.Rules.runEvents_balanced`
[Declaration L483](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/ResourceAllocation.lean#L483); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem runEvents_balanced (r : Rules Agent Role Group Scope Act Key)
    (adminPermit : Network Agent Role Group → Agent → Edit Agent Role Group → Bool)
    (supplyPermit : Network Agent Role Group → Agent → Key → Bool → Nat → Bool)
    (s : State Agent Role Group Scope Act Key) (es : List (Event Agent Role Group Scope Act Key))
    (supply : Key → Nat) (balance : s.book.Balanced supply) :
    (r.runEvents adminPermit supplyPermit s es).book.Balanced supply
```

F: inherited event vocabulary and supply accounting; bridge new shared writes.

## FRT/Research/SocialNorms.lean
Pinned blob: `405f95be49e0a768cdf862fa0572307d5eda485d`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SocialNorms.lean).

### `FRT.Continuation.SocialNorms.hidden_delivery`
[Declaration L34](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SocialNorms.lean#L34); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem hidden_delivery (i : Nat) (d : Delivery) (log : List Delivery)
    (h : i ∉ d.audience) : view i (d :: log) = view i log
```

C/F: audience excludes observer; only named record view.

### `FRT.Continuation.SocialNorms.reconciled_duplicate`
[Declaration L108](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SocialNorms.lean#L108); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem reconciled_duplicate (topic : Topic) (origin : Nat) (p : Payload)
    (ps : List Payload) (h : p ∈ ps) :
    reconciled topic origin (p :: ps) = reconciled topic origin ps
```

A/C: same provenance/revision copies; distinct origins do not imply independence.

### `FRT.Continuation.SocialNorms.Config.approval_cannot_grant`
[Declaration L278](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SocialNorms.lean#L278); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem approval_cannot_grant (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key) (q : Request Nat Scope Act)
    (actor : Option Nat) (d : Delivery) (denied : c.rules.allowed s.core q = false) :
    c.allowed (c.deliver s actor d) q = false
```

F: approval separate from current authorization.

### `FRT.Continuation.SocialNorms.Config.material_balanced`
[Declaration L321](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SocialNorms.lean#L321); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem material_balanced (c : Config Role Group Scope Act Key)
    (s : NormState Role Group Scope Act Key)
    (e : ResourceAllocation.Event Nat Role Group Scope Act Key)
    (supply : Key → Nat) (h : s.core.book.Balanced supply) :
    (c.material s e).core.book.Balanced supply
```

F: actual material adapter, inherited current-book assumptions.

## FRT/Research/LifecycleMaterial.lean
Pinned blob: `7915f1cdd45e8d54d72716146e7984f97c70924e`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/LifecycleMaterial.lean).

### `FRT.Continuation.Lifecycle.Material.revoke_contact_recheck`
[Declaration L316](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/LifecycleMaterial.lean#L316); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem revoke_contact_recheck (c : Config) (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (q : Request) (i slot : Nat)
    (member : i ∈ (c.catalog.pair slot).members) (known : slot ∈ c.catalog.slots)
    (action : q.action = .contact slot (s.life.core.episodes slot).nextId) :
    runBatch c permit s [.material q,.episodeRevoke (some i) (currentKey s.life.core slot)] =
      controlEpisode c s (some i) (currentKey s.life.core slot) false
```

F: stated withdrawal-first serialization and current scoped authorization; no asynchronous delivery liveness.

### `FRT.Continuation.Lifecycle.Material.batch_exclusive`
[Declaration L416](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/LifecycleMaterial.lean#L416); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem batch_exclusive (c : Config)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (events : List BatchEvent) (good : ExclusiveOK c.catalog s.life.core) :
    ExclusiveOK c.catalog (runBatch c permit s events).life.core
```

F: initial explicit exclusivity invariant; optional policy.

### `FRT.Continuation.Lifecycle.Material.batch_balanced`
[Declaration L422](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/LifecycleMaterial.lean#L422); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem batch_balanced (c : Config)
    (permit : Nat → SocialRoles.Edit Nat Nat Nat → Bool)
    (s : State) (events : List BatchEvent) (supply : Nat → Nat)
    (good : s.life.core.book.Balanced supply) :
    (runBatch c permit s events).life.core.book.Balanced supply
```

F: named batch event vocabulary and initial balanced book.

### `FRT.Continuation.Lifecycle.Material.portable_project_correspondence`
[Declaration L442](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/LifecycleMaterial.lean#L442); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem portable_project_correspondence (c : Config) (s : State) (i : Nat) :
    portableReady c s i =
      (authorized (auth s) [i] (scope (.project i)) && structural c s (.project i))
```

F/G: specified portable route/project, not generalized capability.

## FRT/Research/SR6Material.lean
Pinned blob: `88a3ab3b1bda2b22b76ca2b5fdad8a81894b7257`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Material.lean).

### `FRT.Continuation.SR6.Material.allowed_current`
[Declaration L143](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Material.lean#L143); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem allowed_current (c : Config) (s : State) (q : Request)
    (h : allowed c s q = true) :
    known c q.action = true ∧ c.structural s.old q.action = true
```

F: fixed trusted catalog and current scope, no fabricated identity.

### `FRT.Continuation.SR6.Material.owner_revoke`
[Declaration L280](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Material.lean#L280); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem owner_revoke (c : Config) (s : State) (k : Key) (i : Nat)
    (current : known c k = true) (member : i ∈ (footprint c k).required) :
    (control c s (some i) k false).grants i k = false
```

F: actual authenticated owner/known scope under declared contract.

### `FRT.Continuation.SR6.Material.legacy_exact`
[Declaration L313](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Material.lean#L313); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem legacy_exact (c : Config) (p : Permit) (s : State) (e : Lifecycle.Material.BatchEvent) :
    (legacy c p s e).old = Lifecycle.Material.execute c.old p s.old e
```

B/F: named legacy event projection, not arbitrary mixed-history equivalence.

### `FRT.Continuation.SR6.Material.resourceFlow_balanced`
[Declaration L381](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Material.lean#L381); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem resourceFlow_balanced (c : Config) (s : State) (actor : Option Nat) (k : Nat)
    (incoming : Bool) (n : Nat) (supply : Nat → Nat)
    (good : s.old.life.core.book.Balanced supply) :
    (resourceFlow c s actor k incoming n).old.life.core.book.Balanced supply
```

F: explicit permitted controlled flows and initial balance.

### `FRT.Continuation.SR6.Material.batch_balanced`
[Declaration L461](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Material.lean#L461); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem batch_balanced (c : Config) (p : Permit) (s : State) (es : List Event)
    (supply : Nat → Nat) (good : s.old.life.core.book.Balanced supply) :
    (batch c p s es).old.life.core.book.Balanced supply
```

F: scoped SR6 event vocabulary, current rules and initial invariant.

## FRT/Research/SR6Menus.lean
Pinned blob: `a818a3f7c45b49d01713ff3af000e7dd024c4219`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Menus.lean).

### `FRT.Continuation.SR6.Deliberation.common_actual_exact`
[Declaration L43](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Menus.lean#L43); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem common_actual_exact (c : Material.Config) (histories : List Material.State)
    (admitted : Material.State → Bool) (record : Material.State → Nat) (o : Nat)
    (offered : List Nat) (lookup : Nat → Option Choice) (menu : List Nat)
    (h : commonActual c histories admitted record o offered lookup = some menu)
    (a : Nat) :
    fiber histories admitted record o ≠ [] ∧
      (a ∈ menu ↔ a ∈ offered ∧ ∀ s ∈ histories,
        admitted s = true → record s = o →
        ∃ q, lookup a = some q ∧ actualEligible c s q = true)
```

C/D: nonempty admitted fiber, offered choice and all actual permissions; no forced match.

### `FRT.Continuation.SR6.Deliberation.common_report_safe`
[Declaration L97](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Menus.lean#L97); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem common_report_safe (c : Material.Config) (histories : List Material.State)
    (admitted : Material.State → Bool) (record : Material.State → Nat) (o : Nat)
    (offered : List Nat) (lookup : Nat → Option Choice) (priority : Relation)
    (out : Report) (h : commonReport c histories admitted record o offered lookup priority = some out)
    (a : Nat) (ha : a ∈ out.options) (s : Material.State) (hs : s ∈ histories)
    (ok : admitted s = true) (same : record s = o) :
    ∃ q, lookup a = some q ∧ actualEligible c s q = true
```

C/D: safe reported common menu within supplied admissible fiber, not grant.

### `FRT.Continuation.SR6.Deliberation.recheck_denied`
[Declaration L119](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Menus.lean#L119); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem recheck_denied (c : Material.Config) (p : Material.Permit)
    (s : Material.State) (q : Choice) (h : actualEligible c s q = false) :
    executeChoice c p s q = s
```

F: denied execution stutters, no inferred authorization.

## FRT/Research/SR6PairBridge.lean
Pinned blob: `bf238a9e6b3499439f444494e607f3d1ffa6e6a3`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6PairBridge.lean).

### `FRT.Continuation.SR6.Material.pair_step`
[Declaration L77](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6PairBridge.lean#L77); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem pair_step (c : Lifecycle.Material.Config) (s : Old) (slot : Nat)
    (actor : Option Nat) (claimed : List Nat)
    (distinct : (c.catalog.pair slot).left ≠ (c.catalog.pair slot).right) :
    projectPair (attempt (pairConfig c slot) (liftPair s slot) (pairRequest slot actor claimed)) slot =
      Lifecycle.Material.attempt c s (oldRequest slot actor claimed)
```

B/G: distinct pair and named lift/configuration, exact one-step support bridge; do not extend to arbitrary mixed trace.

## FRT/Research/SR6Deliberation.lean
Pinned blob: `96dad8e859935f349e921e0f1086f176009744ae`; [source](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Deliberation.lean).

### `FRT.Continuation.SR6.Deliberation.reachable_exact`
[Declaration L81](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Deliberation.lean#L81); strict transitive axiom audit: `[propext, Classical.choice, Quot.sound]`.

```lean
theorem reachable_exact (menu : List Nat) (r : Relation)
    (cert : closed menu (reachable menu r) = true) (a b : Nat) :
    reachable menu r a b = true ↔
    PluralAgency.Chain (PluralAgency.onMenu (fun v => v ∈ menu)
      (fun x y => r x y = true)) a b
```

C: graph closure certificate and induced menu; not an epistemic bisimulation theorem.

### `FRT.Continuation.SR6.Deliberation.warranted_factive`
[Declaration L206](https://github.com/dwijayuda/frt/blob/320eee731b3a6f49681f3ec45c1b691ca5d0355a/FRT/Research/SR6Deliberation.lean#L206); strict transitive axiom audit: `[propext, Quot.sound]`.

```lean
theorem warranted_factive {H V : Type} [DecidableEq H] [DecidableEq V]
    (pairs : List (H × V)) (actual : H × V) (claim : H → V → Bool)
    (h : warranted pairs actual claim = true) : claim actual.1 actual.2 = true
```

C: actual admissible view pair and checked warrant, not belief diagnosis.

## Integration boundary
FRT.Dynamics and Prefix (Core/Transition.lean) define history-dependent feasibility and transitions; FRT.Information defines admissibility and observer records; FRT.Controlled defines finite normalized integer weights; use these where type-compatible. Design adapters should explicitly bridge these existing objects, not introduce a parallel kernel or assume that identical names imply shared storage. SR6 pair and legacy proofs are one-step/named event results; no automatic arbitrary mixed trajectory result. The proposed preservation theorems in FRT-SR7-PRESERVATION.md remain F-unestablished. Cross-check each newly selected dependency at implementation, including exact code signatures, audit and nonvacuity. If a candidate theorem merely restates an inherited result, cite it rather than manufacture a new wrapper.
