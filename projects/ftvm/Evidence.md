# III. Origin, knowledge, choices and listeners

[Overview](README.md) · [Foundations](Foundations.md) · [Performance](Performance.md) · [Sources](Sources.md)

## 8. Source and production semantics

**D17. History.** A history h includes work, version, performers, permissions, takes, processing graph, render and measurement conditions. In a finite directed acyclic production graph identify the released output, routing, time supports, source type and operation parameters. Unroll a feedback processor into a bounded operation or mark it opaque. Distinguish sound inputs from control inputs, editorial references and unused takes. A printed stem may itself require a subgraph. A click heard in a microphone is an audio input even if its original guide track is muted.

**D18. Contribution.** Declare the rule before evaluation. Our structural rule includes every enabled sound-bearing input on a path to the output, excluding proven dead routes such as known zero gain. It counts two active opposite-polarity tracks even if they cancel. A counterfactual rule asks whether replacing a node by a specified silence changes the output. A perceptual rule asks whether an observer can hear a difference in an agreed test. Nonlinear compression and shared sidechains can change dependencies. Structural checks do not decide either alternative rule. When routing is uncertain, represent every admitted completion.

**D19. Policy.** A label records source origin or operation, including parameters when relevant. A local policy P is a set of permitted labels. A source leaf contributes its own label, a processor contributes its label and its input's labels, and an ordinary mix contributes their union. If mixing itself is restricted add a labeled operation. Unfold shared subgraphs only for idempotent policies such as membership. Track actual node IDs for counts, fees and attribution. Example profiles below are definitions for comparison, not religious judgments.

| Contract | Inputs and operations | Excluded examples |
|---|---|---|
| H | Captured human singing, hum, incidental breath, transparent edits and specified EQ | Claps, vocal drums, generated parts, guide leakage |
| V | H plus human vocal percussion and specifically approved pitch or formant transforms | Hand sounds, independent synthesized tones |
| B | V plus authorized hand percussion | Instrumental drum track |
| G | Separately declared generated singing and voice-like layers | Undisclosed origins, instrumental layers when excluded by brief |

H ⊆ V ⊆ B by construction. G is separately parameterized. Index number of people, number of takes and degree of processing independently. For a voice-like generator with opaque internals the observable result may be judged perceptually suitable. Its human origin is not certified. A provider's requested style, a separated stem and a publisher label are observations of different kinds [1,9–11].

### T15. Local policy composition

For a finite expression of takes, unary processors and binary mixes, the recursive checker returns true iff each label in the flattened usage list is permitted. If P ⊆ Q then every passing P expression passes Q.

**Proof.** The leaf equivalence is a singleton check. At a processor, list membership splits into head and tail, giving the processor check and the induction hypothesis. A mix concatenates the two usage lists. Universal membership on their concatenation is the conjunction of the two universal properties. Structural induction proves the first claim. Pointwise inclusion then proves the second. Both are in Lean. A total quota of one singer is a counterexample to local composition if two individually allowed subtrees require distinct singers.

### T16. Soundness under refinement

Given evidence e let Hₑ be its compatible histories. Set b₊ to one when some compatible history complies, b₋ to one when some violates. Report (1,0) pass, (0,1) fail, (1,1) unknown, (0,0) conflict. A pass is equivalent to a nonempty Hₑ on which all histories comply. Pass and fail persist under restriction to a nonempty subset. A true-world conclusion additionally requires A9.

**Proof.** A positive witness proves nonemptiness. Absence of a negative witness excludes any failure. Conversely choose an element of the nonempty set, apply universal compliance and exclude a violating witness by contradiction. Restriction preserves the universal claim, and the subset assumption supplies existence. Apply the same reasoning to the complement for failure. An empty refinement gives conflict, so treating absence of contrary evidence as a pass would be invalid. Lean proves the pass equivalence and preservation. The two-bit Python evaluator enumerates finite label lists.

## 9. Connection with formal relationship theory

**D20. Observation.** For observer i at time t let o map histories to available records. The vocalist may see the session graph, the listener only the mastered file, and an auditor only a declaration. The identified set for target q at record z is {q(h) : o(h)=z}. All claims below are relative to this domain. Distinguish the ideal record from noisy features and from samples of measured responses.

### T17. Identification and source ambiguity

An exact decoder on reachable records exists iff q is constant on each fiber of o.

**Proof.** A decoder gives equal values for equal records. Conversely define the value at each reached record using a witnessing history. Constancy makes that value independent of the witness. This is FRT's existing identifiable_iff_fiberConstant. The new no_source_decoder specializes its negative result to a compliance predicate. In Lean, a duration-only sensor is identical for a captured and generated label but the strict policy differs.

For an additive two-track observation x = s + b, if both (s,b) and (s+δ,b−δ) are admitted, the mix is identical. If origin labels differ in compliance, no exact audio-only decoder works on that domain. The admissibility and label difference matter. This does not prove every real recording is ambiguous. Stem reconstruction ŝ + b̂ = x alone cannot certify either component. Even a perfect waveform replay may leave a live-versus-playback distinction unresolved.

### T18. Authorizations and observation-dependent decisions

Let a scope be a tuple of person, take, use, audience and time. A plan is authorized iff every required scope is granted then. A combined use with requirement set A ∪ B is authorized iff each use is authorized. A single missing required scope vetoes that plan.

**Proof.** Universal permission on a union restricts to each operand. A member of their union belongs to at least one operand and therefore has permission if both tests pass. A denied member contradicts universal permission. Lean proves both claims. A new arrangement requiring fewer takes can remain available. No earlier performance, lyric or public style tag implies consent to later cloning or distribution.

Let F(h) be the set of plans that are feasible and authorized in world h. An observer can select a valid plan from each reached record iff the intersection of F(h) over every nonempty record fiber is nonempty.

**Proof.** The chosen plan belongs to all sets in its fiber. Conversely on each reached record choose an intersection member (finite selection here). If two indistinguishable histories permit only different soloists, both have feasible plans separately while a uniform selector is impossible. Lean proves the disjoint-pair obstruction. A later permission report can split this fiber without altering either underlying performance.

**Countermodel to inferring motives.** The same first-person promise can be performed by a character in a scripted work and by a singer declaring a personal intention. Let the observation contain only the sung words. Two histories with those words and different private commitments satisfy T17's obstruction. A shared cadence or the phrase “one soul” establishes neither reciprocity nor a relationship state.

## 10. Selection, generation and repair

**D21.** A finite catalog C includes all alternatives the search claims to cover. Let F ⊆ C be joint witnesses. A cost vector can include edit count, stress conflict, peak register load, required cast, gap shortfall under uncertainty and measured perceptual losses. Give each unit and direction. A hard failure is never traded against another objective. Missing listener data remain missing. Compare vectors on a common declared set of known coordinates. Define dominance by weak improvement in every minimized coordinate and strict improvement in at least one.

### T19. Nondominated alternatives and scalarization

Every finite nonempty feasible catalog has a nondominated point. Every minimizer of a strictly positive weighted sum of finite real costs is nondominated. The converse can fail.

**Proof.** A finite set attains a minimum of the coordinate sum. A dominator would strictly lower any strictly positive weighted sum, contradicting minimality. In the set (0,3), (2,2), (3,0), all three are nondominated. Selecting the middle by positive weights a,b requires both 2a ≤ b and 2b ≤ a, impossible. Hence a single score can hide useful arrangements. A constant zero weight also permits a dominated tie.

### T20. Finite synthesis and minimal change

For finite readings, forms, carrier choices, pitches, role assignments, time grids, authorized treatments and contexts, enumerate their product or a soundly pruned equivalent. Reject hard failures, retain joint witnesses and choose minimum weighted edit distance from a supplied baseline, with explicit nonnegative costs for deletion, substitution, onset displacement and role change. Return all ties or apply a declared deterministic order.

**Proof.** The product is finite. Every accepted candidate satisfies each checked predicate by construction. Every feasible catalog element appears in the product. A partial branch may be pruned only if no admissible completion exists or its certified lower bound exceeds a known feasible cost. Thus every minimum survives, and sorting survivors by actual cost recovers all minima. A strict lower-bound comparison preserves ties. This is a completeness claim about C and the implemented predicates only. A failed heuristic generation run cannot establish infeasibility.

A generator can propose text, score, harmonies or edits at any stage. Record exactly which artifacts were inspected. Store the rejected witness, offending occurrence and violated predicate when a correction is requested. Evaluate the rendered result again because a conforming symbolic proposal does not force faithful phonetic or acoustic realization.

## 11. Measuring the unresolved claims

**D22. Acoustic measurements.** Declare the sample rate, analysis window, clock offset, voiced mask, alignment uncertainty, pitch tracker, confidence floor and time support. Compare only after clock registration. For frequency error use cents on valid voiced intersections and report the coverage fraction. Below the floor return missing. For release spread use maximum minus minimum annotated coda time. For a reference vector s and nonzero estimate y, the least-squares scale minimizing squared norm of s − a y is a = ⟨s,y⟩ / ⟨y,y⟩. It is a gain, not an energy share. Expand the square and complete it around that value to prove uniqueness. A zero estimate makes all scales equivalent.

### T21. Coherent layers and acoustic gain

With linear summation of signals a and b on common support, energy is E(a)+E(b)+2⟨a,b⟩. Thus doubling a coherent layer quadruples energy, opposite phases can cancel, and orthogonal layers add energy.

**Proof.** Expand the squared norm of a+b and substitute b=a, b=−a or inner product zero. This is a signal identity, not a loudness model. Track count, perceptual density and acoustic energy need separate variables.

### T22. Randomized contrast for intelligibility

Fix a panel of listener–phrase units u and potential binary word-recognition responses Yᵤ(1), Yᵤ(0) for ornament on target versus neighboring syllable. Require prespecified scoring, no treatment interference across units, consistent versions and randomized assignment Zᵤ with known marginal probability 0 < pᵤ < 1. With all responses observed, the mean of

    Zᵤ Yᵤ / pᵤ − (1−Zᵤ) Yᵤ / (1−pᵤ)

is unbiased over randomization for the panel mean of Yᵤ(1) − Yᵤ(0).

**Proof.** Consistency replaces the first numerator by Zᵤ Yᵤ(1) and the second by (1−Zᵤ) Yᵤ(0). Taking expectations cancels the two known probabilities. Linearity gives the mean without assuming independent units. Dependence still matters for uncertainty. If outcomes are missing, a binary arm mean with c correct and m missing among n assigned lies in [c/n,(c+m)/n] by assigning all missing outcomes zero or one. This bounds the realized arm mean, not its population generalization.

**Proposed pilot only.** Use 12 reviewed Arabic items and 24 consenting Arabic-proficient listeners in balanced lists. Give each listener six of each condition and only one version per item. Randomly permute a balanced checkerboard of assignments, then randomize order. Elicit one target word after one playback. Predeclare spelling normalization, dialect strata, exclusions and missingness handling. Match singer, pitch sequence, words, loudness and phrase duration. Changing a local duration as part of moving an ornament makes the treatment a package. Assess naturalness, devotion, timbral resemblance and recall separately. Analyze by re-randomizing whole permitted lists under the sharp null and report listener and item variation. Do not reuse a single title as twelve independent songs.

**Failure criteria.** Drop a preference rule if its effect reverses on held-out singers or is unresolved at a prespecified useful margin. Compare against syllabic solo, simultaneous unison and the unedited arrangement. Test final-consonant alignment separately. A generated vocal condition requires disclosed origin. The English studies [12–13] motivate mechanisms without establishing Arabic effects. No people were enrolled, no parameter is a clinical recommendation and no release is authorized by this research.
