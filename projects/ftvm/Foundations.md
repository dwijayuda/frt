# I. Objects, readings and melody

[Overview](README.md) · [Performance](Performance.md) · [Evidence](Evidence.md) · [Sources](Sources.md)

## 1. Domain and conventions

The question is whether a specified set of singers can deliver a text, realize a musical plan and meet a declared production brief. A second question asks what an observer can establish about that delivery. This is a finite, descriptive theory of arranged singing. It admits an unmetered solo, heterophony, unison, separate lines, vocables, studio layers and instrumental comparison versions. Continuous improvisation is represented only by bounded alternatives or by a subsequent transcription. A sustained hum without words is a valid limiting case.

**D1. Identity.** A work W carries an identifier, an ordered form (a finite expansion of named sections), an intended text with language and provenance, a set of reviewed semantic propositions and a declared function. A version v chooses a reading, score, source rules and permissions. A realization r assigns people, takes, timing and actual phonation. A render x is a signal from a production history. An observation o is a function of a history, observer and measurement protocol. A response y additionally depends on a listener and context. Use foreign keys between these objects. A title is never the primary key. Repeating a refrain copies its occurrences with fresh identifiers and records their common parent.

**D2. Nasheed profile.** For version v and context c keep separate fields for the producer's description, the text's addressee and propositions, the use (e.g. supplication, ethical exhortation, praise, wedding blessing, instruction), the local tradition, and classifications by relevant communities. A research profile N specifies a predicate on those fields and what evidence is required. Our study profile requires a sung work intentionally presented as a nasheed and at least one reviewed devotional or ethical unit central to its stated function. A missing field stays unresolved. Other researchers can declare narrower or broader profiles. Religious permissibility, sincerity, spiritual merit and a community's actual judgment cannot be read off that predicate. Keep adhan, recitation, poetry, naat, ilahi, qawwali and regional nasyid labels as supplied, with overlaps explicitly justified [1–2].

**D3. Product specification.** Write B = (T, R, M, J, K, P, U, O). T gives required occurrences and meaning, R readings, M melodic and timing rules, J jobs, K performer constraints, P production rules, U scoped authorization, and O the observation contract. A witness consists of one choice per existential field plus the traces required by its constraints. Feasible means there exists such a joint witness satisfying every hard predicate. A soft loss orders feasible alternatives only. Keep contradictory inputs distinct from an empty set of valid plans under consistent inputs. For uncertain contexts specify whether a witness is fixed in advance, chosen after a report, or selected separately in each world.

**D4. Four independent tests.** Score feasibility, origin compliance, perceptual resemblance and contextual genre membership are separate predicates. For a concrete independence model take two texts (secular counting, explicitly devotional prayer) and two arrangements (voices, voices and flute). Keep intended function fixed across arrangements. Under D2 and an instrument-excluding policy all four pairs of Boolean values occur. Hence neither predicate determines the other in this admissible model. A community rule explicitly requiring unaccompanied singing restricts this product and can restore one implication. This is a conditional countermodel, not a claim about all communities.

## 2. Global assumptions and their failure modes

| ID | Assumption for the stated result | If it fails |
|---|---|---|
| A1 | Finite occurrences, alternatives, jobs and evidence tables for enumeration. IDs are injective in scope. | Unroll a bounded prefix, or give a separate termination argument. |
| A2 | The reading is declared, including dialect, register, word boundaries and pause behavior. | Keep a set of readings and specify the order of choice. |
| A3 | Each projected lyric carrier realizes exactly one syllable. Each intended syllable gets a nonempty consecutive block in its own strand. | Split carriers at articulation boundaries, or use an explicit many-to-many model. |
| A4 | Endpoints share a time base. Symbolic time is rational and durations are positive. | Map clocks before comparison. Do not infer exact ticks from uncertain measurements. |
| A5 | Costs in a scalar recurrence are additive and every future constraint sees sufficient state. | Enlarge the state or enumerate complete witnesses. |
| A6 | Pitch coordinates are comparable in one declared tuning and register for a transposition test. | Supply a retuning map or reject the comparison. |
| A7 | For the simple cast result jobs are indivisible and interchangeable singers can perform any one job. Feasibility depends on adjacent transitions only. | Track actual identities, range and resource history. |
| A8 | Provenance is finite, acyclic and complete for a definitive per-token audit, with a declared contribution rule. | Report alternatives or an unresolved origin. |
| A9 | The actual history lies in the admitted set for any truth guarantee. | Conclusive evidence can be wrong under misspecification. |
| A10 | Population, stimulus, outcome and listening conditions are fixed for each empirical comparison. | A preference estimate cannot be transported without additional assumptions. |

Assumptions are local. A7 is irrelevant to a word-count proof. A complete provenance graph cannot establish A2. Default indices in the manuscript start at one. Code uses zero-based arrays internally. Empty sums are zero. Empty intersections take the whole declared universe. Intervals are half-open unless written with two closed brackets.

## 3. Phonology, meaning and time

**D5. Text.** Preserve literal Unicode text and separately a normalized comparison key, token positions and source spans. Map each token to one or more analyses (lemma, inflection, sense, grammatical relations, referent). Attach a proposition to the smallest interpretable unit. Track speaker, addressee, modality, polarity, agent, beneficiary and obligation. A wish that two people remain kind does not entail that either has promised to do so. An echo can omit recoverable context only under an explicit dependency on the base unit.

**Semantic test.** Given reviewed proposition sets A (required), F (forbidden) and D (delivered), pass exactly when A is contained in D and D is disjoint from F. This certifies annotations only. A contradiction A ∩ F nonempty is impossible to satisfy because any common member must belong and not belong to D. If A ∩ F is empty, D = A is an abstract witness, though there need not be a singable wording for it. A translation equivalence claim requires mutual entailment in a stated interpretation and preservation of speaker and force. A bilingual reviewer can leave it undecided.

**D6. Reading.** Each syllable records onset, nucleus, coda, quantity, weight class, stress, phrase position, licensed joins and phoneme spans. In formal Arabic distinguish short vowels, long vowels, diphthongs, gemination and hamza. Store connected and pausal variants, assimilation and elision before syllabifying. A geminate can span a boundary. A long note does not itself turn a short lexical vowel into a different word. A pausal ending can change the number of syllables. Never derive pronunciation merely by counting written letters. Classical poetic meter, if requested, is a separate scan over a named licensed reading, with permitted variations explicitly listed. No meter or recitation-specific rule is mandatory by default [3–4].

A checkable meter accepts a finite sequence of weight labels by a declared finite automaton. A state records position and allowed substitutions. The empty sequence is accepted exactly when the initial state is final. A stress mismatch cost can sum weights of strong syllables landing on weak slots and weak syllables landing on strong slots. Ties, pickups and free rhythm require explicit alternatives. This is a preference function until a brief makes it mandatory. A linguistic weight, an acoustic duration and a beat accent are three different values.

**D7. Time.** A strand consists of ordered note segments, rests, release marks and optional ornaments. A segment has an ID, onset, offset, pitch trajectory, articulation and role. Simultaneous independent phonations occupy distinct strands. A continuous tied note can be contracted only if segments touch, share the same target syllable and permit continuation. Exclude nonlexical hums and rests from the carrier projection but preserve them on the clock. A carrier is an articulation-bearing unit after this projection. A multi-note vowel may form several carriers. Express event-to-seconds time as a strictly increasing piecewise-linear map through declared anchors. On a metered interval with q quarter-note beats and positive tempo b in quarters per minute the elapsed time is 60q/b seconds. Rubato needs additional anchors.

**D8. Alignment.** For m carriers and n intended syllable occurrences on one strand define a nondecreasing surjection from {1,…,m} onto {1,…,n}. Its fibers are the syllable blocks. For physical continuity also require allowed gaps, consonant releases and rearticulations. Apply the map independently to each part, including a separately indexed response. A global surjection across two concurrent texts could spuriously forbid an echo.

### T1. Enumeration and the coverage bound

For 1 ≤ n ≤ m there are exactly C(m−1,n−1) structural alignments. For n > m there are none. For n = 0 only m = 0 is possible and the empty alignment is unique.

**Proof.** A nondecreasing map cannot leave and return to a label. Surjectivity makes each label occupy a nonempty run. Choose the n−1 internal run boundaries from the m−1 gaps. Conversely these cuts label the successive runs uniquely. With n > m the n distinct required first carriers cannot exist. A function into the empty set must have empty domain. This establishes all cases.

Equivalently a block list x stores the nonnegative extra carriers per syllable. Then m = length(x) + sum(x), so m ≥ n with equality iff every block has zero extras. Induct on the list, adding 1 + head at each step. A nonnegative sum is zero iff every term is zero. Lean proves these last three statements in Core. A block list enforces order by construction. Lean does not prove the binomial count here.

**Counterexample.** A tied vowel split across a two-second silence can look contiguous in the projected list. T1 still counts it. The physical articulation test must reject it if uninterrupted phonation was required.

### T2. Exact local alignment recurrence

Let A(i,j,k) say syllable i admits carriers j+1 through k, checking their actual onset, coda, duration, boundary and any local restrictions. Set D(0,0)=1 and D(0,k)=0 for k>0. For i>0 set

    D(i,k) = sum over 0 ≤ j < k of D(i−1,j) · 1[A(i,j,k)].

Then D(n,m) is the exact count. With constant-time tests this costs O(n m²) arithmetic operations and O(m) storage for counts alone.

**Proof.** The empty prefix has the stated counts. The last boundary j of every nonempty alignment is unique. Removing its last block gives an alignment counted by D(i−1,j). Appending the admissible block reverses the removal. Summing disjoint sets proves the recurrence by induction. There are at most m predecessor trials per cell and only the preceding row is needed. Bit complexity grows with the count. The Python implementation checks duration membership only.

### T3. Cut composition and ambiguity

For two separately aligned nonempty lines, concatenation with a mandatory syllable and carrier boundary gives a bijection from pairs of alignments to joined alignments respecting that boundary. Thus counts multiply when constraints do not cross the boundary.

**Proof.** Shift the second block's carrier indices by the first carrier count and labels by the first syllable count. This produces one ordered map. Restriction at the mandatory cut and subtraction of those offsets are its inverse. Removing the cut admits additional maps. For two lines each with one syllable and two carriers, the product gives one alignment while the unconstrained joint count is three. Requiring a shared breath budget can instead remove a pair.

## 4. Pitch, contour and modal behavior

**D9. Pitch.** A voiced target has reference f₀ > 0 and coordinate p = 1200 log₂(f/f₀) cents for f > 0. Unvoiced portions have no pitch. Store an admissible band and reference tuning per target, permitting inflections and uneven steps. Score anchors and an observed fundamental-frequency estimate are distinct quantities. A contour is the ordered signed interval sequence, optionally quantized with a declared tolerance. A grace gesture can be represented by an anchored segment with a signed deviation curve, duration support and arrival constraint.

### T4. Transposition and contour

For a nonempty line with minimum a and maximum b, singer range [l,u], and common additive shift s, every target fits iff l−a ≤ s ≤ u−b. A shift exists iff b−a ≤ u−l. For multiple parts on one grid take the maximum lower bound and minimum upper bound, then intersect with any admissible tuning set.

**Proof.** Each note p imposes l−p ≤ s ≤ u−p. The tightest lower bound comes from a and tightest upper bound from b. The interval is nonempty exactly under the span inequality. For a finite family all bounds hold iff the strongest two do. If the permitted shifts form a sparse set, the resulting interval must actually contain an allowed value. Subtracting neighboring shifted pitches cancels s. Conversely identical signed intervals imply a constant difference by induction from the first note. Empty parts impose no bound. Lean proves the single-part integer existence equivalence. Equal directions alone are weaker than equal intervals.

**D10. Melodic grammar.** For a chosen tradition write a state as (active jins, register, emphasized degree, pending arrival, phrase function, previous fragment). A jins is a contextually characterized melodic unit. A maqam profile declares a starting state, labeled transitions between states, customary phrases, alternatives for modulation and terminal cadences. Its sayr is the realized course. Each transition tests its pitch bands, approach, ornament and destination. Use a separate tonal or free-contour profile when appropriate. The choice requires musicological evidence [5–6].

**Countermodel.** The sequences (0,2,3,2,0) and (0,2,0,2,3) have identical multisets. A profile requiring final return to 0 distinguishes them. Therefore even full pitch histograms cannot in general recover cadence or modal course. A finite grammar is an explicit hypothesis about a repertoire. No emotion is assigned by scale alone.

### T5. Product construction for joint composition

Let each of finitely many deterministic partial state machines read the same sequence of aligned event bundles. Form their Cartesian state, advance all coordinates on each bundle, reject on any missing transition and accept exactly if every coordinate ends in its terminal set. The resulting language equals the intersection of component languages.

**Proof.** The empty run projects to all initial states. Given the projection invariant, a product step exists iff each component step exists and its projection is exactly the individual successor. Induction over the sequence gives equality of runs up to failure. Terminal conjunction proves the claim. Local choices that are existential must be included in a common bundle if machines must agree on them. For instance, admitting only pronunciation r₁ in one machine and only r₂ in another makes their joint reading impossible although the bare text passes both independently.

### T6. Exact finite search and minimal loss

Let layer i list actions for the next occurrence. A partial transition takes state and action to a successor or failure. At the final layer accept only designated terminal states. The Boolean recurrence takes the disjunction over legal actions of feasibility of the remaining layers. It is true iff an accepting witness exists, and each witness uses exactly one action per layer.

**Proof.** Induct on the remaining list. The empty list admits just the empty path at a terminal state. A successful disjunct supplies a listed legal head and, by induction, a tail witness. Conversely a witness exposes its head and tail, so its disjunct is true. Every constructor consumes one layer and one action. Lean proves both statements for arbitrary types. The quota specialization spends 1 + extras per step and requires final zero. Summing the debits gives the exact initial budget. In particular it cannot accept fewer carriers than syllables.

For additive loss replace terminal true by 0, false by infinity, and disjunction by minimum of transition cost plus remaining cost. The same partition by first action proves optimality. A finite layered graph needs one relaxation per reachable edge after memoization. The simple Lean evaluator enumerates branches without memoization. If histories merged at a state have different continuation sets, this optimization is unsound. For example, identical final pitches with different accumulated breath can allow different continuations.
