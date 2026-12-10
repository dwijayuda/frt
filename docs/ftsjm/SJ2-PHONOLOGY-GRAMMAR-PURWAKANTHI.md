# FTSJM SJ2 — Phonology, grammar, prosody and purwakanthi

**Revision:** 0.1 (2026-12-10). Research and mathematical specification proposal; not implemented, owner-accepted, or independently human-reviewed.
**Scope:** Modern literary Javanese vocal composition with selected classical vocabulary, not a reconstruction of Old Javanese, a complete grammar, or a universal theory of sacredness. No reference-song transcription or copied creative expression. No Suno or paid generation, implementation, dependency adoption, CI change, merge, deployment, or SJ3 advancement.
**Frozen foundations:** [SJ0/SJ0a](https://github.com/dwijayuda/frt/blob/98ba1a1ab6104826f673a1f268c7ea8007dee4ab/docs/ftsjm/SJ0-FOUNDATIONS-AND-SJ0A-AUDIT.md), [acceptance #7572877483](https://github.com/dwijayuda/frt/pull/52#issuecomment-7572877483); [SJ1](https://github.com/dwijayuda/frt/blob/a4d3a29dcb42a3d31c329952991890e5b127176e/docs/ftsjm/SJ1-LEXICAL-SEMANTICS.md), [acceptance #7573104701](https://github.com/dwijayuda/frt/pull/53#issuecomment-7573104701). Both exact heads and acceptance comments checked before creating the separate branch from frozen SJ1. Draft PR shall target the frozen SJ1 branch to isolate one documentation addition; do not merge into that branch.

## 1. Research objective and prior art

Research question: how can a source-aware representation distinguish lexical form, linguistic structure, poetic convention, possible pronunciation, and musical realization, and expose checkable conditions for composing with them? The target is a useful, extensible interface to SJ3 musical primitives and SJ4 alignment, not proof that a song is beautiful or sounds sacred. Sumandhing motivates attention to literary diction, vow imagery and lyrical phrasing; no direct acoustic or dialect analysis of the singer was obtained. Do not infer its precise phonetics, tempo, metrical scheme, cengkok or intended ritual status from the title or metadata.

Sources retrieved or indexed 2026-12-10. Evidence scope matters; publisher abstracts are not a full text review. Sources are cited and paraphrased, not imported as datasets.

| ID | Source | Established/reported result and use boundary |
|---|---|---|
| P1 | [MPI EVA, Javanese Dialect Mapping Project](https://www.eva.mpg.de/linguistics/past-research-resources/documentation-and-description/the-javanese-dialect-mapping-project/), rendered page, lines 13–17 | Describes dialect variation and gives four explicit Solo/Yogya word/suffix examples for vowel raising and harmony. The project treats these patterns as innovations relative to Old/Middle Javanese, not pan-Javanese pronunciation rules. |
| P2 | Thomas J. Conners & Jozina Vander Klok, [Javanese Grammar, 2024, De Gruyter Mouton](https://books.google.com/books/about/Javanese_Grammar.html?id=7k33MAAACAAJ), ISBN 9781501511783 | Catalog describes a reference grammar focused on Semarang and Malang, including phonology, morphology, syntax and speech levels. Full chapters not retrieved; bibliographic reference, not support for a specific rule. |
| P3 | Elinor C. Horne, [Javanese-English Dictionary (1974), digital transcription of introduction](https://www.sastra.org/bahasa-dan-budaya/kamus-dan-leksikon/1703-javanese-english-dictionary-horne-1974-1968), §3.1.7, §4.1 | Source explicitly exemplifies -um- and -in- and notes infix/subentry conventions. Distinguishes the free preposition ing, prefix ing-, and suffix -ing. Digital transcription, not independent facsimile verification. No redistribution license assumed. |
| P4 | Ekarina (2023), [A Morphophonological Analysis of -UM- in Javanese](https://doi.org/10.26499/li.v41i1.437), Linguistik Indonesia 41(1), rendered abstract | Argues that -um- infixation in the studied data involves phonological readjustment; do not generalize from a surface string insertion rule or claim all possible roots admit the infix. |
| P5 | Christopher Davis (2021), [Deriving categorical and continuous properties of Javanese speech levels](https://ojs.lib.uwo.ca/index.php/afla/article/view/23505), AFLA 28 | Existing formal speech-level work; retained from SJ1. Distinguish lexical compatibility, address and referent honorific roles; no all-krama or one-dimensional refinement rule. Full validated sung grammar not provided by this source. |
| P6 | Ruben Stoel (2006), [The intonation of Banyumas Javanese](https://www.isca-archive.org/speechprosody_2006/stoel06_speechprosody.html), abstract | Analysis of Banyumas without lexical stress, using phrase boundary tones and focus. Does not establish the same analysis for every Javanese dialect or for singing. Therefore no fixed penultimate-stress rule. |
| P7 | [UNY, Penguatan Kearifan Lokal Jawa](https://www.uny.ac.id/index.php/id/node/1468), institutional article | Describes basa rinengga and three types of purwakanthi, including vowel/sound repetition, consonant repetition and repetition of words. Descriptions may overlap; numeric proxies below are intentionally narrower. |
| P8 | Dyah Swastyasti (2017), [Analysis of Purwakanthi from the Lyrics of Bugie's Song in the Kelayung-Layung Album](https://journal.student.uny.ac.id/jawa/article/view/9070), BENING 6(5), rendered abstract | Prior analysis of sung Javanese lyrics across three purwakanthi categories with semantic/expert/intrarater checks. No reproduced corpus or replicated reliability. |
| P9 | Witha Ristiani (2017), [Purwakanthi in the lyric of Ramayana dance-drama offbeat](https://journal.student.uny.ac.id/jawa/article/view/9012), BENING 6(1), abstract | Prior song-text analysis includes functions beyond ornament (emphasis, variation and others). Not a validated scalar metric of aesthetics. |
| P10 | Akhmad Nugroho (2017), [Komunitas Sastra Jawa: Penciptaan, Penerbitan, dan Pergelaran Tembang Macapat](https://garuda.kemdiktisaintek.go.id/documents/detail/758747), Semiotika 18(2), institutional abstract | Distinguishes formal macapat line-count/syllable-count/final-vowel rules from freer poetry. No claim modern pop necessarily follows macapat. |
| P11 | Bruce Hayes (2009), [Textsetting as constraint conflict](https://doi.org/10.1075/lfab.2.02hay), pp. 43–62, publisher abstract and [author's project page](https://www.brucehayes.org/Textsetting/) | Textsetting can trade off rhythmic prominence, gaps, compression and boundaries. Its cited empirical material is English, so transfer of exact stress/ranking rules to Javanese is unjustified. |
| P12 | [KBJI ratri](https://kbji.kemendikdasmen.go.id/kata/ratri), [wening](https://kbji.kemendikdasmen.go.id/kata/wening), [ati](https://kbji.kemendikdasmen.go.id/kata/ati?exact=1), [ing via inggih result](https://kbji.kemendikdasmen.go.id/kata/inggih); SJ1 J04/J10/J11/J09 | Rechecked selected lexical observations, not authoritative pronunciations. KBJI wening page explicitly warns its audio may not represent the correct dialect. Add ati emotional sense and free ing preposition as source-local SJ2 pilot observations only; do not mutate SJ1 registry. |
| P13 | [Unicode UAX #15 Normalization Forms](https://unicode.org/reports/tr15/) (normative reference retained through SJ1 policy, not separately audited here) | Preserve raw scalar spans and normalized string view; not a phonological syllabifier. |

Close prior art means we cannot claim first computational phonology, formal grammar of Javanese, purwakanthi analysis, textsetting or metric poetry. Novelty candidate: integration of occurrence-linked, evidence-qualified alternative pronunciations and explicitly scoped poetic metrics with robust/conditional constraints and later mechanically checked transformations; not a claim that these mathematical constructions or dynamic programming are new.

## 2. Model boundaries and initial profile

Use a versioned profile Phi = (language stage, dialect/sociolect, orthography convention, grammar fragment, pronunciation policy, poetic convention, uncertainty policy, evidence snapshot, context). Initial linguistic pilot uses modern literary Javanese, Latin spelling, with Solo/Yogya source examples for the vowel-harmony control; the actual singer dialect and sung realization remain unknown. This is a design choice, not a claim that one dialect is correct or superior. A separate classical language stage or dialect uses its own supported profile. Even sources describing speech do not settle vocal realization in a musical performance.

Distinguish:
- surface spelling / raw spans / normalized view;
- lexical entries and context-selected senses, as in frozen SJ1;
- morphosyntactic analysis and semantic composition, which may be ambiguous;
- underlying phonological representation and syllabification;
- candidate spoken phone sequences, and later performed sung variants;
- literary convention (including metrical vowel categories) versus exact realized sound;
- intended phrase/emphasis/breath opportunities versus measured vocal physiology;
- symbolic feasibility versus empirical intelligibility or aesthetic quality.

Do not force 12-TET, Western note accents, or a single language-level stress rule into this layer. SJ3 will supply independent symbolic pitch/time/event semantics; SJ4 will attach actual carriers and durations. SJ5 addresses performance. SJ2 can use opaque intended phrase IDs and no physical note values.

## 3. Ontology and formal occurrence semantics

Keep frozen SJ1 evidence algebra and lexical IDs. New source-local entries have distinct IDs and provenance, not retroactive changes to the 26 observations. Proposed types:

| Type | Required fields / invariants |
|---|---|
| TextVersion | work/version, exact raw scalar sequence, NFC view and span mapping, ordered lines/stanzas, explicit whitespace/punctuation policy |
| MorphAnalysis | token occurrence, base/form/sense references, morpheme IDs and possibly discontinuous source spans, feature hypotheses, evidence, stage and rules; lexicalized form may remain opaque |
| ParseCandidate | occurrence leaves in order, typed rule tree, semantic role bindings, context, lexical analyses, ambiguity and evidence; no unsupported rule masquerading as accepted |
| PhonologicalCandidate | profile, token/phrase occurrence IDs, abstract segment sequence, boundaries, nucleus and coda annotations, source/version/evidence, admissibility and completeness status |
| SyllableOccurrence | stable ID within candidate/version, ordered segment span, nonempty nuclear span, onset/coda optional spans, lexical/token provenance; not identity of a spelling or note |
| PhoneRealization | candidate ID and context, phone sequence/segments, correspondence to underlying positions (can be one-to-many, many-to-one, epenthetic or deleted with explicit license), timing unknown unless measured |
| PoeticProjection | versioned map from declared phonological/phonetic/metrical labels to comparison classes; domain and missing-data handling; do not silently equate distinct vowels |
| PhrasePlan | text range, admissible parse and boundaries, optional authored focus/emphasis and candidate breath cuts, hard forbidden cuts only under explicit profile |
| AnnotationSet | finite candidate analyses and compatibility relations, raw evidence and any scoped adjudication, declared completeness (supported, not established, or not applicable), reviewer and policy |
| ProsodicReport | profile, input digest/version, projection, selected metrics, values or bounds, undefined/unknown/infeasible distinction, evidence and coverage |

One text can have multiple parses and pronunciation candidates. Keep a joint candidate set when parse, dialect, word/syllable boundaries, or neighboring sounds constrain each other. Never construct a Cartesian product of alternatives and then claim all combinations are linguistically possible. A finite exhaustive candidate set is a model-relative assertion requiring explicit evidence or an authored synthetic profile, not an automatic property of a search result. Unknown or conflicting required facts fail closed; optional metrics retain unknown. If completeness is not established, a result may be labeled conditional on listed candidates, not a guaranteed bound on actual speech.

For each candidate phonological segment sequence of length N, syllable spans form an ordered partition of [0,N) within the declared phrase policy. Each nonempty span [s,e) has a nonempty contained nucleus span; onset/nucleus/coda are a disjoint ordered partition of that syllable (empty onset/coda allowed). Segment indices are not raw character offsets. Unassigned silence, punctuation, and explicitly modeled nonlexical events are separate. Do not enforce a raw letter partition on phonological segments, or assume one glyph equals one segment. Morphological and orthographic mappings may be partial or many-to-many. Require resolved links to SJ1 token occurrences and evidence; cross-token phonological syllabification/resyllabification must be represented jointly, not forced into one-to-one token boundaries. A restricted profile may forbid it explicitly.

Example boundary witness: symbolic segment list (t,i,r,t,a), syllables [0,3),[3,5), nuclei [1,2),[4,5). This is a synthetic assignment illustrating the contract, not a validated transcription of tirta. Sum of syllable span lengths is 5 by telescoping endpoints; note count does not follow yet.

## 4. Phonological controls and morphological constraints

Source P1 reports these examples (written form and published phonetic notation, four very short examples from that source):
| Written form | Reported realization | Local lesson |
|---|---|---|
| lima | [limɔ] | Word-final vowel behavior in cited Solo/Yogya example |
| mata | [mɔtɔ] | Harmony affecting preceding open syllable |
| lima-né | [lima-ne] | Suffix changes the environment |
| mata-né | [mata-ne] | Harmony/raising no longer occurs in cited example |

These are source-reported speech examples; no new recordings or executable grapheme-to-phoneme analyzer. Countermodel to naive replace-all-a-with-ɔ: suffixed forms in this source. Do not encode a universal rule for all vowels, exceptions or dialects. Orthographic e can be ambiguous; exact vowel and word-final allophony require candidate annotations, and the source-specific scheme must distinguish e/é/è/ê where present. Digraph parsing and phonological identity are different problems; ng, ny, dh, th must not be split or counted blindly as independent consonants by a character-frequency metric. A complete orthographic standard audit and IPA inventory are deferred before implementing a general segmenter. No claim that all stops can be represented accurately by a simple voiced/unvoiced binary. No universal nasal/glide cluster syllabification or invented IPA for literary words.

Morphological controls P3 explicitly records gantung -> gumantung and timbang -> tinimbang (short source exemplars). P4 argues for phonological readjustment in the studied -um- data. These are observed forms, not a license to generate any novel form by inserting a string. Model a relation Morpho(Phi, baseAnalysis, derivedAnalysis, ruleEvidence) rather than a total function. Require exact form or supported rule scope and semantic/contextual admissibility. A surface substring such as "um" does not entail an infix analysis; homographs and opaque forms may remain unanalyzed. Likewise a form containing "ing" may be a word, affix or part of another root; preserve scope. No inference of historicity from the presence of -um-/-in-.

## 5. Scoped grammar semantics

Let G be a finite, versioned inventory of supported typed rule schemas and lexical-category assignments. A parse is a finite derivation tree with ordered token occurrence leaves and feature/semantic role assignments. For profile Phi, AdmissibleParse(Phi,T,p) means that p has the intended root category, covers exactly the ordered token occurrences T once in this restricted nonempty leaf model, all rule instances and lexical analyses match their premises, context/register/argument constraints are satisfied, and all required evidence passes SJ1. Null/implicit subjects and elision, if allowed, must have explicit rules and separate annotations; do not invent a silent leaf merely to satisfy a rule. No categorical claim of complete natural language syntax. For ambiguous text, retain all applicable candidate parses or record incomplete search; no-match is "unsupported by the fragment" unless grammar completeness on that domain is proved. Do not certify ungrammaticality in Javanese from failure of a small parser.

An exact finite grammar checker can verify a supplied derivation tree rather than prove a search procedure complete. To formulate soundness, independently specify the declarative rule-instance predicate, leaf coverage and context; checker may compute a separate recursion. Complete enumeration only for explicitly bounded finite candidates; unbounded recursive derivations or undecidable semantic obligations require separate treatment. Add no logical axioms for external dictionary truth.

Register constraints modeled as relations over speaker, addressee, referent, situation and lexical class; an arkais label is not an honorific or automatically compatible with all registers. A lyric may mix registers for intentional effect; validate that use within scope, not by averaging an ordinal "refinement score." Distinguish semantic commitment in a poem from real-world commitment or consent, consistent with SJ1 and FRT boundary.

**Synthetic grammar witness, not a verified Javanese grammar:** abstract lexical classes N (entity), Q (quality), P (relation marker). Fragment allows sequences N; N Q; N Q P N; Q P N. These are deliberately authored finite test strings, not universal word-order rules. Treat each category/occurrence assignment as supplied and supported in this synthetic domain. A structural acceptance witness N Q with distinct leaves is nonempty; an exact checker for this profile rejects Q N and N Q Q even though individual classes are valid. This demonstrates the rule-instance versus dictionary-coverage distinction. Before real lyrics are certified, replace toy grammar with a small linguistically sourced/reviewed fragment and inspect actual parse and register choices. No claim of a production grammar engine.

## 6. Purwakanthi as explicit measurements, not aesthetic axioms

Poetic features are separate annotations with selected units, windows, comparison domain, projection and denominator. Sources P7–P9 establish three traditional categories; each proxy captures only a subset, not the complete traditional category. Do not claim phonetic measurement without a pronunciation candidate. A metric based on spelling/lexeme identity is labeled as such. No forced rhyme quota or assumed monotonic beauty.

For n>=2 ordered nonempty lines with known final nucleus classes q_1,...,q_n in a declared comparison alphabet, define adjacent end-vowel agreement A_end(q) = M(q)/(n-1), where M(q) = sum from i=1 to n-1 of the indicator q_i=q_(i+1). This is SJ0 T005's metric, not a redefinition of all guru swara. For n<2 it is NotApplicable. Missing required final nucleus annotation is Unknown, not automatically zero, one or a wildcard match. A meter may use a different conventional vowel class from a phonetic vowel; record the projection rather than conflate them.

To measure internal vowel or consonant recurrence, choose a finite set W of ordered distinct-position pairs (e.g. adjacent nuclei, repeated onsets within a line, or prescribed cross-line windows) before computing. Let score = number of matching projected labels among W / |W|, for W nonempty and all selected labels defined. Each pair counts once (no duplicate pairs; convention about direction and overlap fixed). Empty W = NotApplicable. Comparing different lengths/windows needs coverage/denominator and appropriate baseline; not directly evidence of aesthetic improvement. Guru sastra proxy can select onset or other consonantal positions, not raw characters. Do not silently drop unknown pairs to inflate a score; use explicit conditional subset metrics or uncertainty bounds.

Lumaksita proxy: for declared k>=1 and unit type U (exact normalized token surface, lexeme ID, morpheme or segment), check whether last k units of a line equal first k units of next. Both must have at least k known units. Ineligible pairs are reported separately; a length failure is not an unknown pronunciation. Exact lexical occurrence IDs are distinct even where lexical type/surface repeats. This proxy covers only the stated boundary repetition, not all traditional lumaksita (including variation or internal repetition). For the entire stanza specify any adjacency restrictions and denominator. Repeated surface may match while different homographs/senses do not; selection of projection matters.

A perfect match can result from identical repeated lines. Do not declare that automatically poor art (refrains can be intentional); distinguish authored refrain reuse, semantic progression, diversity and feature score. If a profile requires progression, define a separate nontriviality requirement (e.g. at least two distinct authorized line types outside declared repeats), not a hidden penalty universal to music.

## 7. Uncertain pronunciation — exact bounds and countermodels

Let n>=2 and R be an explicitly finite nonempty set of feasible complete end-class vectors of length n in a declared finite alphabet. Define m_min=min over R of M(q), m_max=max over R of M(q). The conditional interval [m_min/(n-1),m_max/(n-1)] contains every candidate score and endpoints attained (finite nonempty domain). If R is known exhaustive under the chosen profile, the bounds are exact relative to that profile. If R is an incomplete list, the result is conditional on it; not a guarantee about unlisted/actual pronunciations. Distinguish Missing/Unknown candidate evidence, Infeasible (proven empty feasible set), and NotApplicable (n<2) before optimization. Do not use min/max of an empty set.

If the profile explicitly establishes independence of end-class alternatives (R=S_1 x ... x S_n, each S_i finite nonempty), a dynamic program computes exact counts without enumerating all vectors. Independence is a sufficient assumption for the guarantee of this recurrence, not a logically necessary condition for its numeric bounds to happen to coincide with the true joint-set extrema. A correlated set may coincidentally share the same extrema; that does not certify general exactness. Let lo_1(v)=hi_1(v)=0 for v in S_1. For i>=2:
    lo_i(v)=min_{u in S_(i-1)} (lo_(i-1)(u) + [u=v])
    hi_i(v)=max_{u in S_(i-1)} (hi_(i-1)(u) + [u=v])
for v in S_i. Final min/max over the last states. Proof outline by induction: base has one label and no adjacent edge; each feasible prefix ending v has a prefix ending u and exactly one new indicator, and conversely each such prefix can be extended because independence holds. Optimize separately for min/max. Complexity O(sum |S_(i-1)|*|S_i|) for recurrence, O(max |S_i|) rolling state (not counting input). More general correlated constraints require explicit joint vector enumeration, a constrained state extension or other certified solver; Cartesian-product bounds may be outer bounds when the joint set is known contained in that product, not generally exact.

Useful counterexamples:
- S1={a}, S2={a,i}, S3={i}: either adjacent pair may match in some realization, but not both in one. Exact M=1, hence A_end=1/2; naive sum of independently possible pair matches would claim 2/2.
- Joint R={(a,i),(i,a)}: exact agreement 0; product of marginal sets yields [0,1]. Marginal alternatives lose correlation.
- Same underlying phonological nucleus mapped to two different realized phones: phoneme-class agreement can be 1 while exact phone-class agreement is 0. A label such as "i" must declare projection; no claim of actual pronunciation for a specific word follows.
- All lines identical: A_end=1 but no evidence of narrative development. n=1: metric undefined, not 1. An unknown line ending cannot be removed to make two nonadjacent lines adjacent.
- Refinement R' subset R with both nonempty and the same objective, n, projection and line set yields m_min(R)<=m_min(R')<=m_max(R')<=m_max(R). Removing candidates narrows possible bounds; changing objective or discovering previously missing candidates is not a refinement theorem.

Hard check, if an authored profile requires agreement >= t (rational threshold): robust certificate only if the complete feasible set is nonempty and its minimum >= t, with all relevant required evidence and integrity checks; existential feasibility if maximum >= t, not robust. For unknown candidate completeness, conditional bounds cannot certify a real pronunciation requirement. Use nonmandatory artistic targets by default. No forced maximization of repetition or automatic sacredness claim.

## 8. Prosody interface and original study fragment

Proposed textsetting features for SJ4: phrase boundary fit, intended semantic emphasis vs measured musical salience, syllable-density constraints, gaps and breath opportunities. Hayes provides an example of interacting constraints, not a transferable fixed ranking. Use independently defined typed relation between text boundary and musical boundary at SJ4; note times/strong positions not part of SJ2. Permit local preference tradeoffs and explicit exceptions. Breath feasibility requires time/duration/performer assumptions; SJ2 marks candidate cuts, cannot guarantee a singer can sustain a phrase. Mark a cut inside an obligatory word/syllable as disallowed only under the declared segmentation and profile. Elision or syllable contraction must be explicit, with identity/provenance correspondence, not silent omission.

Original illustrative fragment (not a new finished song, not copied from Sumandhing):
    Ratri wening
    Wening ing ati
    Kidung asih
    Asih ing ati

Proposed meaning: clear/still night; clarity in the heart; song of affection; affection in the heart. The metaphorical extensions and ellipses are authored interpretations, not dictionary definitions. SJ1 J04/J10/J11/J09 support recorded lexical glosses; the SJ2 indexed official observations for free ing and ati's emotional sense supplement the pilot. Their actual combined grammaticality, context, natural singing, pronunciation and morphology are unvalidated. Example uses lower-case normalized surface comparisons; capitalization not meaningful here.

| Line | Provisional syllable labels (orthography-based hypothesis) | Count | Proposed abstract final nucleus class |
|---|---|---:|---|
| L0 | ra-tri / we-ning | 4 | i |
| L1 | we-ning / ing / a-ti | 5 | i |
| L2 | ki-dung / a-sih | 4 | i |
| L3 | a-sih / ing / a-ti | 5 | i |

Ten token occurrences, 18 proposed syllable occurrences. Count vector (4,5,4,5) under the chosen candidate segmentation; distinct occurrence IDs e.g. L0/t1 and L1/t0 for two occurrences of wening. If all abstract final classes are i, M=3 and A_end=1 conditional on that projection; not a measured acoustic value or evidence of a validated complete candidate set. Exact normalized token-boundary lumaksita at k=1: wening->wening true, ati->kidung false, asih->asih true, giving 2/3 over three eligible pairs. No final-nucleus ambiguity resolved from raw spelling. This example does not conform to a claimed named macapat metre. We deliberately use a free literary-pop profile. For a named metrical profile, explicitly supply guru gatra, the per-line count and conventional vowel vector, source/version, contractions and deviations allowed. Guru lagu is a textual convention, not a melodic pitch specification. A count- and vowel-conforming stanza is not thereby an idiomatic or authentic performance.

## 9. Proposed Lean obligations and mathematical nonvacuity

No Lean code, implementation, imported theorem root or compiled proof. Candidate names refine SJ0 T005/T006/T007/T010–T015 at the linguistic interface; SJ1 LEX01–LEX09 unchanged. Use existing Lean/Mathlib finite/list/set arithmetic where useful and approved, not Prismriver runtime dependency.

| ID | Candidate, explicit scope |
|---|---|
| PRO01 | ordered_partition_length: finite adjacent nonempty spans covering [0,N), sum lengths=N by telescoping; no claim about raw spelling or physiology. |
| PRO02 | nucleus_containment: independently specified checker accepted implies every nucleus is nonempty and inside its syllable; separate foreign-key and candidate compatibility checks. |
| PRO03 | parse_leaf_coverage: checked finite derivation satisfies ordered occurrence coverage under restricted no-empty-leaf profile; induction on rules; additional null/elision rules require distinct theorem. |
| PRO04 | parse_checker_sound_complete: finite supplied derivation, decidable independently specified rule, leaf, evidence and context constraints; iff checker accepts all required checks; not completeness of natural-language parser. |
| PRO05 | projected_agreement_bounded: nonempty finite declared pair domain and total label projection; indicator sum in [0,|W|]. |
| PRO06 | agreement_interval_attained: finite nonempty R, total M; min/max achieved and bound every listed candidate. No claim that R exhausts real pronunciations. |
| PRO07 | product_dp_exact: finite nonempty independent S_i, recurrence as §7; prefix-state induction. Requires actual Cartesian product, not marginal sets alone. |
| PRO08 | joint_subset_outer_bound: finite nonempty R contained in product of nonempty S_i; product min<=joint min<=joint max<=product max. |
| PRO09 | agreement_refinement_monotone: nonempty subset, fixed n and projection; lower increases or unchanged, upper decreases or unchanged. |
| PRO10 | robust_threshold_iff: min>=t iff every candidate meets t for finite nonempty R and fixed metric; existence iff max>=t for same; missing evidence not part of mathematical theorem. |
| PRO11 | suffix_prefix_repeat_correct: explicit length and defined label conditions, equal specified unit sequences iff boundary-repetition checker; no equivalence to all purwakanthi. |
| PRO12 | symbolic_profile_nonempty: inhabited specified toy parse/partition and metric profile only. Does not establish linguistic correctness or a feasible score/performance. |

Mathematical proofs for PRO01 and PRO05–PRO11 at design level: finite endpoint sums, indicator bounds, finite extrema, prefix induction, subset monotonicity and definitions. PRO02–PRO04 must be proved against independent predicates after design/implementation, not assumed by constructor name. PRO12 witnesses supplied; scope independent of historical/phonetic validation. No additional axioms. All machine verification and dependency/trust checks required before any later "verified checker" claim. Maintain distinct status for theoretical statement, bounded diagnostic, machine proof, linguistic evidence and empirical claim.

## 10. Actual bounded calculations and adversarial controls

Assistant JS runtime calculations, not Lean, repository tests, full G2P, or independent linguistic evaluation. For every length n=2..5, enumerate all nonempty subsets S_i of the synthetic alphabet {a,i,u} (7 possible sets per position). Compute min/max using the recurrence, and separately enumerate every allowed vector and compute M by adjacent equality, then take extrema. Total profiles sum 7^n = 19,600; total candidate vectors across profiles sum 12^n = 271,440. 0 count-bound mismatches. For n=2..4, enumerate every componentwise nonempty subset refinement of each profile, including equal sets (19 ordered nonempty inclusion pairs per position). 137,541 comparisons, 0 violations of interval inclusion. These are actual bounded diagnostics, not evidence that real phonological independence holds. Exact results for synthetic cases: S=(a; a/i; i) -> [1,1] count; S=(i;i;i;i) -> [3,3]; all-three alternatives at 3 positions -> [0,2]; S=(a;i;u) -> [0,0]. Correlated example §7 recomputed [0,0] vs product [0,1]. No general theorem claimed from enumeration alone.

Toy grammar diagnostics: exact finite class sequences admitted by the declared four strings in §5. Checked eight cases: empty reject, N accept, N Q accept, Q N reject, N Q Q reject, N Q P N accept, Q P N accept, N P Q reject. All matched the separately tabulated expectations. This is a tiny membership diagnostic, not a parsed grammar or a proof of Javanese grammaticality. Synthetic partition checks on length-5 sequence: [0,3),[3,5) accepted; gap [0,2),[3,5), overlap [0,4),[3,5), zero span [0,0),[0,5), incomplete final endpoint [0,3),[3,4) rejected. Nucleus and lexical-reference conditions manually witnessed in §3, not executed by this span-only checker. Original study fragment counts and boundary repetition independently counted over the explicit provisional label lists (4,5,4,5; ten tokens, eighteen syllables; matches true,false,true). No audio or IPA validator.

Material future mutation/control inventory (design obligations, not claimed execution):
| Countermodel | Required behavior |
|---|---|
| Raw normalized spelling used as phone sequence | No sound-level certificate; require explicit projection and annotation |
| Word-final vowel rule applied through suffix | Source example should prevent universal unscoped rule |
| Equal spelling across dialects or stages | Keep alternative profiles, no automatic equivalence |
| Invented -um- form | Unsupported unless form/rule and context have evidence |
| Lexically valid words out of accepted fragment order | Reject that fragment, not assert impossible in natural Javanese |
| Correct IDs but wrong sense/parse association | Reject candidate consistency |
| Overlap, gap, empty nucleus, duplicate syllable ID | Reject specified structural predicate |
| Wrong candidate selected from incompatible parse | Reject joint compatibility; do not use Cartesian product blindly |
| Undefined metric on n=1/empty pair set | NotApplicable, not perfect agreement |
| Missing or conflicting required evidence | Fail closed; optional feature Unknown |
| Incomplete candidate list | Report conditional bound, no robust real-language guarantee |
| Identical lines maximize rhyme | Do not infer universal beauty; enforce nondegeneracy only for declared goal |
| Same word type repeated | Preserve distinct token/syllable occurrence IDs |
| Named macapat metric assigned without evidence | Reject unsupported convention claim, not the free verse itself |

### 10.1 Internal adversarial disposition

Review the draft against frozen SJ1: no overwriting lexemes, evidence scope, rights versus truth, Unicode identity or stale adjudication policy. Source P6 is specifically Banyumas, P1 specifically documented Solo/Yogya speech examples; no misapplication of English stress from P11. Morphological evidence supports examples not unrestricted productive rules. Avoid equating poetic vowel classes with acoustic phones. Correctly handle correlated alternatives, incomplete domains, empty domain, zero denominator and count versus normalized metric. Nonvacuity is explicitly symbolic. No claim of first formal Javanese grammar or proof of sacredness. No substantive mathematical inconsistency detected in bounded diagnostics. Self-review is not independent external peer review. Full source grammar chapters, phonetic recordings, actual contextual parse/cengkok validation, acoustic reference features and formal compilation remain open; no invented results.

## 11. ADR-FTSJM-003 and recommendation — stay or advance?

**Proposed decision:** a modular linguistic interface with explicit finite alternatives and evidence-qualified projections, independent of a particular tokenizer, grapheme-to-phoneme model, renderer, or Suno. Reuse documented linguistic and textsetting research, existing general finite mathematics and later selected annotations; develop FTSJM-specific occurrence/prosody semantics and constraints. Retain hard structural checks; treat aesthetics as soft objectives or empirical hypotheses. Do not build a full Javanese parser or arbitrary large lexicon now. SJ3 can consume opaque text/phrase/voice IDs and define exact musical primitives independently of actual pronunciation; SJ4 must not certify full textsetting without supported joint annotations. SJ5/SJ6 require domain-specific performance evidence appropriate to claims. Do not use code or datasets with unverified redistribution rights; no full corpus copied.

Risk-based gate matrix:
- **Required for SJ2 documentation owner review now:** frozen scope and source locators, dialect/morphology/grammar boundary, representation and uncertainty contracts, concrete original and synthetic witnesses, countermodels, proof obligations, reproducible finite controls, documented limitations. All are present at draft design level; a focused owner or separate adversarial review may reject specific errors. No machine proof claimed.
- **Defer to SJ4/5 before making actual language/performance claims:** source-supported restricted grammar and pronunciation/segmentation for the actual selected lyric fragment, domain review of its contextual/register suitability and pronunciation, alignment across declared candidates, physical timing/voice constraints. Before claiming authenticity, empirical preferences or sacredness, collect appropriate evidence at SJ9/SJ10; no required paid experiment merely to advance SJ3.
- **Defer to selected implementation milestone:** compile/check relevant proofs and verify selected imports/axiom closure; test independent specifications and non-equivalent material mutations. No unrelated FRT CI rerun or Prismriver-wide replay for this documentation acceptance. No mandatory broad new review round for every minor editorial change.
- **Stay in SJ2** only if focused review demonstrates a material flaw in the interface, evidence, bounds/semantics or preservation contract that would invalidate SJ3/SJ4 work; otherwise track the non-blocking language/performance limitations at their consuming stage.
- **Recommendation:** accept or request one focused correction review of this draft first, then advance to SJ3 mathematical musical primitives after explicit owner acceptance and separate advancement authorization. Do not spend weeks polishing a general dictionary/grammar before building the independent exact pitch/time/tuning layer. No implementation or advancement in this turn. PR remains draft and unmerged; previous accepted branches stay frozen.

Scientific novelty candidate: a source-aware, uncertainty-preserving interface between literary Javanese linguistic analysis and verifiable composition, with occurrence identity, dialect/profile-scoped phonological alternatives, explicitly limited poetic metrics, exact candidate-relative bounds, and later alignment obligations. The mathematics is established; novelty and empirical benefit of the integration remain unproven. No guarantee of aesthetic quality.
