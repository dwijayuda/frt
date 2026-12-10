# FTSJM SJ1 — Formal Javanese Lexical Semantics

**Revision:** 0.1, 2026-12-10. Research and specification draft, not implemented or accepted.  
**Basis:** [accepted SJ0/SJ0a](https://github.com/dwijayuda/frt/blob/98ba1a1ab6104826f673a1f268c7ea8007dee4ab/docs/ftsjm/SJ0-FOUNDATIONS-AND-SJ0A-AUDIT.md), commit 98ba1a1ab6104826f673a1f268c7ea8007dee4ab; [owner acceptance #7572877483](https://github.com/dwijayuda/frt/pull/52#issuecomment-7572877483).  
**Scope:** A provenance-aware lexical pilot for modern literary Javanese vocal composition, including selected Old Javanese candidate links. No change to accepted SJ0, FRT formal foundations, CI, dependencies or music PR #47. No Lean implementation, audio generation, Suno expenditure, merge or deployment. SJ2 is not authorized by this proposal. The new branch starts at the frozen SJ0 head; the intended draft PR is stacked on that unchanged documentation branch to show only the SJ1 addition.

## 1. Research question and limits

Can a finite, evidence-aware lexical representation distinguish attested spellings, contextual senses, grammatical forms, speech-level constraints, historical hypotheses, pronunciation uncertainty and compositional meaning, while supporting sound (relative to explicit evidence) downstream validators?

Sumandhing is a motivating reference, not a lexicon to copy. Literary/sacred effect is a hypothesis about perception, not a lexical type. Modern Javanese literary diction is not automatically Old Javanese, Sanskrit, or exclusively ceremonial. A modern dictionary's ar label does not prove historical descent; a word in an Old Javanese resource does not prove that the modern sense is inherited, that a contemporary singer uses it idiomatically, or that its proposed historical pronunciation is correct. No lyrics from the reference song reproduced. The SJ1 pilot is deliberately small, diverse and inspectable, not a target of 100 words or a representative corpus. A dictionary reading by an assistant is not philological certification.

## 2. Source registry and prior art

Access date for this draft: 2026-12-10. Evidence is scoped to each retrieved record; no invented edition, primary-text quotation, or corpus count.

| ID | Source | Use and access/rights boundary |
|---|---|---|
| D1 | [Kamus Bahasa Jawa–Indonesia, Balai Bahasa DIY](https://kbji.kemendikdasmen.go.id/) | Digital development of the 2021 print dictionary per homepage. Indexed lemma records inspected below; living site, no immutable database release retrieved. [Reading guide](https://kbji.kemendikdasmen.go.id/site/page?view=pembacaan) exposes an iframe not fully extracted. Preserve source label verbatim. No authorization to scrape or redistribute the database; cite facts and short independently worded glosses only. Partner API advertised, not accessed. |
| D2 | P. J. Zoetmulder with S. O. Robson, Old Javanese–English Dictionary (1982), [vol I](https://catalogue.uiii.ac.id/?id=12290&p=show_detail), [vol II](https://catalogue.uiii.ac.id/?id=12291&p=show_detail) | Bibliography verified by library records, entries themselves not retrieved directly from the print edition. [SEAlang OJED](http://sealang.net/ojed/) identified, not treated as a verified full-text import or open license. |
| D3 | Moeljadi & Aminullah (2020), [Building the Old Javanese Wordnet](https://aclanthology.org/2020.lrec-1.359/), LREC pp. 2940–2946 | Abstract/metadata checked. Authors report 2,054 synsets and 5,911 senses as of Dec 2019, not a count of the current file. Uses digitized OJED with Princeton WordNet backbone. Strong prior art against claiming first formal Old Javanese semantic lexicon. |
| D4 | [Old Javanese Wordnet source](https://github.com/davidmoeljadi/OJW/tree/e87a6102baaedd190f2f3a81b7d63c4c6722118f) | Exact revision e87a6102baaedd190f2f3a81b7d63c4c6722118f; source inspected via GitHub connector. [README](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/README.md), blob 327abc39f156bda8cbb3ff10813a9b5e3e92d5fd; [LICENSE](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/LICENSE), blob 9d1ae6c7322d92579517dcdbc4f944548dfbf017. Data CC BY 4.0, copyright 2019–2020 David Moeljadi, Zakariya Pamuji Aminullah; credit authors and exact revision; identify adaptations. Do not infer identical licensing for all upstream dictionaries, code, or linked datasets. |
| D5 | [DHARMA search](https://dharmalekha.info/search) | Versioned digital editions of texts/inscriptions, source-specific attribution and rights; inspect language of segment, editor's uncertainty, location and context before interpreting. No corpus copied. |
| D6 | [Javanese Documents Online](https://jvdo.aa-ken.jp/) | Concordance of premodern texts; published project license CC BY-NC-ND 4.0, and availability limited by source rights. Use as a research pointer, not a redistributable FRT/CC BY dataset. |
| D7 | [Javanese Dialect Mapping Project, MPI EVA](https://www.eva.mpg.de/linguistics/past-research-resources/jakarta-field-station/the-javanese-dialect-mapping-project/) | Solo/Yogya vowel harmony and dialect variation; historical and regional contrasts. Do not infer universal pronunciation or pronunciation of any pilot word from this alone. |
| D8 | Christopher Davis (2021), [Deriving categorical and continuous properties of Javanese speech levels](https://ojs.lib.uwo.ca/index.php/afla/article/view/23505) | Published article metadata and indexed descriptions of lexical classes and two-feature account; referent honorifics are not just another global speech-level rank. Further formal semantics work located in AFLA 22nd/K22 abstract source, not adopted as a fully audited grammar. |
| D9 | [OntoLex-Lemon](https://www.w3.org/2016/04/ontolex/), W3C Community Group report 2016; [TEI Lex-0 sense](https://lex0.org/TEI.sense.html) | Distinguish lexical entry, form, sense and concept; sense-specific evidence and responsibility. Not all of FTSJM semantics supplied by either encoding. |
| D10 | [PROV-O](https://www.w3.org/TR/prov-o/), W3C Recommendation 2013 | Entities, activities, agents and derivation support provenance interchange; provenance metadata alone does not establish truth. |
| D11 | Ardiansyah & Fitriana, [Fonotaktik Bahasa Jawa Kuno](https://jurnal.uns.ac.id/pjl/article/view/78583) | Abstract describes phonotactic study of monosyllabic entries. Not a pronunciation model for modern sung multisyllabic words. |

D8 is important close prior art: lexical speech-level compatibility and formal semantics already exist. FTSJM's potential contribution is explicit scope/provenance and linkage of such linguistic representations to verified vocal composition, not a new discovery of Javanese speech levels or lexical semantics. Avoid asserting full grammar or validated authenticity before domain review. See accepted SJ0 for other prior art. Future comparisons must include modern Javanese lexicography, historical morphology, semantic annotation and textsetting; no first-in-field claim.

## 3. Typed ontology

Separate identity from display strings. All source-scoped IDs and revisions immutable; corrections create new records with supersession references, not overwrite the original evidence. Within a fixed snapshot, IDs unique in their type; foreign-key references resolve to the declared version.

| Entity | Fields/relations |
|---|---|
| SourceVersion | sourceId, version or retrievalDate, locator policy, access method, rights statement, optional independently verified digest, bibliographic data, access limitation |
| EvidenceRecord | evidenceId, sourceVersionId, precise locator, observation/paraphrase, polarity, claimId, scope, extractor/reviewer, derivation/source lineage; distinguish dictionary assertion, historical token, expert assessment, acoustic observation, proposed inference |
| Lexeme | lexemeId, language/stage, canonical form IDs, part of speech evidence, homograph index within source (if any); no global equality from spelling |
| Form | formId, lexemeId or unresolved analysis, raw Unicode text, NFC representation, script, source-specific romanization, optional morphology and variant links |
| Sense | senseId, lexemeId, gloss in specified language, optional reference concept and sense relations; sense mappings are typed and can be many-to-many |
| UsageClaim | sense/form ID, speech-level source label, permitted context proposal, referent role, genre, dialect/stage, temporal applicability, evidence status; unknown is explicit |
| Attestation | document/version/segment IDs, token span, diplomatic form, normalization hypothesis, local language, context/translation locator, date uncertainty and editorial uncertainty |
| HistoricalLink | source and target IDs, type (candidate similarity, attested variant, cognate/borrowing/semantic continuity hypothesis), direction, evidence, alternative analyses; not transitive by default |
| Pronunciation | formId, dialect/register/performative context, segmentation/IPA or other declared scheme, speaker/source, uncertainty, alternatives; unknown by default |
| TokenOccurrence | work/stanza/line/occurrence IDs, ordered span, raw form, candidate analysis set, selected lexeme/form/sense IDs or unknown, declared context/roles, evidence |
| Context | language profile, speaker/addressee/referent IDs and roles, temporal/dialect/genre scope, intended meaning, literal/metaphorical mode; composition-specific not inferred from protected personal traits |
| Adjudication | claim ID, exact considered evidence IDs and source versions, decision and justification, authority/reviewer, scope, revision; append-only with explicit supersession |

Interoperability: Lexeme/Form/Sense/Concept roughly map to OntoLex lexicalEntry/Form/LexicalSense/LexicalConcept; attestation and sense encodings can map to TEI Lex-0; source, evidence, annotation and adjudication map to PROV entity/activity/agent/derivation. No claim of lossless RDF/TEI conversion yet. Preserve explicit unmapped fields in a sidecar or versioned canonical format. Do not merge synsets or homographs silently.

Use NFC for canonical Unicode representation (retain raw text), never an accent-stripped lookup key as identity. An orthography-folded index may return several candidates, including unrelated homographs; a search hit is not a lexical inference. Transliteration requires source-specific mapping, possibly many-to-many. Historical language codes and modern register tags are separate fields. A whole multilingual work's language set does not fix a particular token's language.

## 4. Evidence semantics and fail-closed checking

Let C be the finite set of scoped claims in a snapshot, E the evidence records, and a(c,e) an explicit applicability predicate for the claim, source/version, polarity, locator, language, time, dialect, meaning and stated provenance. Define positive support p(c) iff there exists an admissible applicable record supporting c; n(c) analogously for contrary evidence. Use the four states:

| p | n | Raw state | Default required-claim acceptance |
|---:|---:|---|---|
| 0 | 0 | Unknown | No |
| 1 | 0 | Supported | Yes, relative to this scoped evidence predicate |
| 0 | 1 | Refuted | No |
| 1 | 1 | Conflicting | No |

Raw evidence aggregation is componentwise OR. Adding applicable evidence never removes either bit. Acceptance is intentionally not monotone: adding contrary evidence to a supported claim changes the raw state to conflicting. Negative evidence is an actual scoped contrary assertion, not search failure, missing dictionary entry, or absence from a partial corpus. Repeated evidence derived from the same dictionary does not create independent corroboration; the lineage records preserve dependence. Distinct scopes need not contradict one another. Evidence state concerns recorded support, not objective truth or probability.

For required claims, acceptance additionally needs integrity, no applicable unresolved material contradiction, and source rights appropriate to the intended artifact. Rights checking is a separate release obligation: absence of an open redistribution license does not refute a linguistic proposition, but does not license data redistribution. If adjudication is allowed, record the exact considered evidence set, scope and justification; do not delete contrary evidence or call a conflict resolved merely because the owner wants a result. A later material evidence change makes the previous adjudication stale until explicitly reviewed. Unknown required checks fail closed; optional unknown checks remain unknown and visible. An adjudicated disposition is separate from the raw evidence state. All this is a proposed finite-checker contract, not an implemented adjudication mechanism.

A lexical attestation claim such as "D1 displays an entry for ratri with gloss night and label ar" can be supported by D1. Separate claims "ratri was used in a particular historical text", "ratri derives from a particular historical form", "the selected modern sense is licensed in this line" and "the form is pronounced X" need their own evidence. No automatic propagation from the first claim to the others.

Finite token semantics: a token has a nonempty candidate set or explicit unresolved state. For a profile requiring lexical support, every required occurrence must select an analysis with a resolved lexeme/form/sense, supported applicable lexical claims, and any required contextual constraints. If the profile requires full grammar or pronunciation and those are unknown, it cannot pass. Do not infer grammaticality from coverage, nor force disambiguation to maximize a poetic objective. Repeat occurrences retain unique identities with shared type references.

## 5. Modern Javanese pilot — 26 scoped sense observations, 22 surface forms

Source D1 only for the rows below; direct URLs or indexed lookup pages where the exact lemma entry appeared. Glosses are concise Indonesian paraphrases, not a new comprehensive dictionary. Raw labels ar, KN, K, Ki and unmarked are preserved, not flattened into a historical language or a global honorific ranking. The source reading guide is not fully retrieved, so any expansion of those abbreviations is explanatory, not an exhaustive parsed dictionary schema. In particular ar denotes archaic in the documented research interpretation; K/KN/Ki are krama/krama-ngoko/krama inggil labels, not proof of utterance compatibility. Unmarked is unknown, not automatically neutral. All entries are modern-dictionary source-local observations, not independently verified etymologies, token parses or IPA. Some rows use a numbered sense of a headword; others are explicitly derived forms.

| ID | Surface / source entry | Observed sense (paraphrased) | Label | Source locator |
|---|---|---|---|---|
| J01 | prasatya | ikrar setia | ar | [prasatya](https://kbji.kemendikdasmen.go.id/kata/prasatya) |
| J02 | prasetya | berjanji untuk setia | KN | [prasatya results, prasetya entry](https://kbji.kemendikdasmen.go.id/kata/prasatya) |
| J03 | satya | setia, sungguh-sungguh (selected sense cluster) | ar | [satya](https://kbji.kemendikdasmen.go.id/kata/satya) |
| J04 | ratri | malam | ar | [ratri](https://kbji.kemendikdasmen.go.id/kata/ratri) |
| J05 | samirana | angin | ar | [samir results, samirana entry](https://kbji.kemendikdasmen.go.id/kata/samir) |
| J06 | sasangka | bulan | ar | [sasangka](https://kbji.kemendikdasmen.go.id/kata/sasangka?exact=1) |
| J07 | tirta | air | ar | [tirta](https://kbji.kemendikdasmen.go.id/kata/tirta) |
| J08 | rahayu | selamat atau sejahtera | KN | [rahayu](https://kbji.kemendikdasmen.go.id/kata/rahayu) |
| J09 | asih | menyayangi | KN | [asih](https://kbji.kemendikdasmen.go.id/kata/asih?exact=1) |
| J10 | wening | bening, bersih (related recorded senses) | KN | [wening](https://kbji.kemendikdasmen.go.id/kata/wening) |
| J11 | kidung | lagu atau gubahan untuk dilagukan | unmarked | [kidung](https://kbji.kemendikdasmen.go.id/kata/kidung?exact=1) |
| J12 | gurit, homograph 1 | tembang atau syair | unmarked | [gurit](https://kbji.kemendikdasmen.go.id/kata/gurit) |
| J13 | gurit, homograph 2 | tulisan atau hasil tatahan | ar | [gurit](https://kbji.kemendikdasmen.go.id/kata/gurit) |
| J14 | kawi, sense 1 | pujangga/pengarang | unmarked | [kawi](https://kbji.kemendikdasmen.go.id/kata/kawi) |
| J15 | kawi, sense 2 | kata klasik yang tidak lazim dalam tutur sehari-hari | unmarked | [kawi](https://kbji.kemendikdasmen.go.id/kata/kawi) |
| J16 | sotya | permata atau intan | K | [sotya](https://kbji.kemendikdasmen.go.id/kata/sotya) |
| J17 | sesotya, derived form | aneka permata | unmarked in subentry | [sotya](https://kbji.kemendikdasmen.go.id/kata/sotya) |
| J18 | sumandhing, under sandhing | berdampingan atau bersanding | KN | [sundhung results, sandhing entry](https://kbji.kemendikdasmen.go.id/kata/sundhung) |
| J19 | lathi, sense 1 | bibir | Ki | [lathi](https://kbji.kemendikdasmen.go.id/kata/lathi?exact=1) |
| J20 | lathi, sense 2 | sugi (retain source gloss; disambiguation deferred) | Ki | [lathi](https://kbji.kemendikdasmen.go.id/kata/lathi?exact=1) |
| J21 | ngugemi, under ugem | berpegang teguh atau menepati janji | KN | [ugem, ngugemi](https://kbji.kemendikdasmen.go.id/kata/ugem%2C%20ngugemi) |
| J22 | rumeksa | menjaga | KN | [rumeksa](https://kbji.kemendikdasmen.go.id/kata/rumeksa) |
| J23 | praba, sense 1 | cahaya | ar | [praba](https://kbji.kemendikdasmen.go.id/kata/praba?exact=1) |
| J24 | sanmata | izin atau restu | ar | [sanmata](https://kbji.kemendikdasmen.go.id/kata/sanmata) |
| J25 | sasmita, sense 1 | ekspresi wajah | ar | [sasmita](https://kbji.kemendikdasmen.go.id/kata/sasmita) |
| J26 | sasmita, sense 2 | isyarat | ar | [sasmita](https://kbji.kemendikdasmen.go.id/kata/sasmita) |

These are 26 observations, not 26 distinct lexemes or a complete sense inventory (some observations group dictionary glosses). J12/J13 must preserve separate source homograph identities; J14/J15, J19/J20 and J25/J26 preserve senses under the corresponding headword. Source D1 lookup by sandhing and samirana direct URL failed in the browser tool; indexed neighboring result pages explicitly showed the entries and are the recorded locators. Source pages themselves remain mutable. The pilot makes no false claim of having independently read the dictionary PDF or historical entries. All rows have unknown validated pronunciation for the selected modern sung dialect. Source D1 itself warns that its pronunciation feature may not yet represent the correct dialect. Context suitability in a particular line remains a separate proposed annotation, not a verified grammar.

Prasatya versus prasetya illustrates why a near spelling match is not a proof of interchangeable word class. Sotya versus sesotya illustrates why morphology cannot be substituted without checking sense. Gurit and lathi illustrate why high-register/archaic annotation must be attached at the correct entry or sense level. Sumandhing does not lexically entail marriage, consent, lifetime commitment, or sacredness; these can be meanings of the composition/context, not a dictionary theorem. Rahayu is a wish for safety/well-being in an appropriate construction, not proof of a relationship outcome.

## 6. Old Javanese Wordnet source-level pilot

Data at [wn-kaw.tab](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/wn-kaw.tab), blob b59dabd1143e67d70ea1a9ec6e1de4ff59f001ce. Full retrieval reported 150,047 characters, 5,021 split lines and 5,019 rows matching the declared offset-POS row pattern. These are textual counts, not unique senses/synsets, and not the historical publication counts. README describes synset/lemma/variants but observed data includes a literal kaw:lemma field between synset and lemma; some rows also have variant column. Header states CC BY 4.0. Future importer must be versioned to the actual format, preserve raw fields and reject unknown/ambiguous format, not simply follow README sample. No dataset importer added or build run. Re-read all nine selected line ranges individually at the pinned blob; exact records matched. The limited excerpt below adapts those data rows into a citation table; attribution: Old Javanese Wordnet by David Moeljadi and Zakariya Pamuji Aminullah (2020), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), linked revision; columns reformatted, no redistribution of full dataset.

| Line | OJW synset ID | Exact lemma / recorded variants | Modern candidate and boundary |
|---:|---|---|---|
| [2499](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/wn-kaw.tab#L2499) | 11463544-n | prabhā | praba, candidate similarity only |
| [2670](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/wn-kaw.tab#L2670) | 15167027-n | rātri | ratri, candidate; historical textual occurrence below |
| [2793](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/wn-kaw.tab#L2793) | 11525955-n | samīraṇa | samirana, candidate only |
| [2865](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/wn-kaw.tab#L2865) | 09358226-n | śaśāṅka | sasangka, candidate only |
| [2956](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/wn-kaw.tab#L2956) | 03596787-n | soca; sosoca, sotya | sotya explicitly appears as OJW variant; modern sense correspondence unverified |
| [2957](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/wn-kaw.tab#L2957) | 14699752-n | soca; sosoca, sotya | another synset ID; do not silently merge |
| [4500](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/wn-kaw.tab#L4500) | 01043693-n | āśiḥ | adversarial search-key collision with asih |
| [4678](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/wn-kaw.tab#L4678) | 07048000-n | kiduṅ | kidung, candidate only |
| [4686](https://github.com/davidmoeljadi/OJW/blob/e87a6102baaedd190f2f3a81b7d63c4c6722118f/wn-kaw.tab#L4686) | 07189411-n | āśiḥ | different synset; no asih equivalence asserted |

The lemma-to-synset associations are verified as recorded in this file, not as correct historical semantic analyses. Synset ID meaning must be resolved against the correct Princeton WordNet 3.0 release and any crosswalk with its own provenance; no gloss inferred from numeric ID. OJW is derivative of OJED, not independent corroboration of OJED. Similarity between modern asih and āśiḥ after removal of combining marks is a retrieval collision, not evidence they share a sense or history. HistoricalLink should stay candidate/unknown unless contextual and philological evidence supports it. No negative claims about unlisted forms from this pilot.

### Historical attestation control

DHARMA [Charter of Baru, 952 Śaka](https://dharmalekha.info/texts/INSIDENKBaru), identifier DHARMA_INSIDENKBaru, digital edition by Arlo Griffiths and Eko Bastiawan, listed version 2026-09-25 (19d0d3f), face A line 5: the indexed edition shows rātri in an apparent Old Javanese clause. The document is labeled Old Javanese and Sanskrit, so segment attribution matters. This supports the narrower claim that the edition displays that token at the locator; actual full-page/translation fetch failed, so local sense, language segmentation and textual interpretation remain provisional, not a verified etymology. No extended text copied.

Negative control: [Digital Diplomatic Edition of lontar Mss. Jav. 53 o](https://dharmalekha.info/texts/DiplEdBritishLibraryMssJav53o), folio 19v2, indexed text shows samīraṇa in a verse amid vernacular material; it appears to be a Sanskrit segment. Do not treat document language or string search as proof of an Old Javanese usage; full segment-language and reading verification remain open. This is a search-context counterexample to naive ingestion, not a claim to have settled the historical language of the passage. OJW evidence plus this modern dictionary does not establish the borrowing path.

## 7. Contextual semantics and interface to SJ2

Represent an occurrence as a chosen sense plus a compositional semantic relation. For example, J07 (tirta, water) can be used literally or as a candidate metaphor for life/affection. The lexical record establishes the water sense; a metaphor annotation is authored interpretation with its own evidence, not an alternate dictionary definition. J01 (prasatya, vow) can express declared commitment by a speaker in a poem. Do not infer mutual agreement, fulfillment, consent or an actual relationship state from words of a song. Such distinctions are compatible with FRT's information-fiber separation but do not import or validate an FRT theorem.

A restricted grammar profile can constrain lexical class, morphosyntactic features, argument structure, speaker/addressee and honored referent separately. Use sets/relations of allowed contexts, not an integer score for "refinement"; mixed literary register may be intentional. Davis's analysis of combinations of lexical items and gradation within madya is relevant prior art, not directly a validated song profile. A global all-krama constraint is inappropriate as the default. Morphological claims (e.g. candidate -um- in sumandhing or rumeksa) need analysis of base form and evidence for that construction, not a general productive rule. Retain source-defined derived form links, no invented affix transformations. Different historical stages require different grammars. Full grammar and validated pronunciation are deferred to SJ2. For that interface expose raw form, occurrence span, selected sense, allowed/candidate pronunciation alternatives, uncertainty, potential word boundaries and context. Do not use orthography as a surrogate for phonetic rhyme. Example from MPI: vowel raising/harmony in Solo/Yogya may yield a word-final [ɔ] and regressively affect earlier vowels, unlike some other dialects; suffixes and context can change realization. No universal a-to-o replacement. Explicit syllable and phoneme annotation must be independently reviewed for the dialect/profile. Formal alignment should consume occurrence/syllable IDs only after those annotations are established.

No semantic score "sacredness" is inferred. A future composer may annotate desired themes (vow, care, light, nature, blessing) as soft artistic intent, not hard universal lexicon facts; empirical evaluation belongs to later stages.

## 8. Proposed proof obligations, finite controls and nonvacuity

These are design-level candidate refinements of SJ0 T010–T013, not machine-verified declarations or amendments to accepted SJ0.

| ID | Candidate / explicit assumptions |
|---|---|
| LEX01 | Finite identity and referential integrity: admitted snapshot has no duplicate scoped IDs and all required references resolve; independently specified predicates, decidable equality. |
| LEX02 | Evidence join commutative/associative/idempotent; product information order on Boolean pairs, fixed applicability context. |
| LEX03 | Evidence-bit monotonicity under addition of applicable evidence with no changes to context/rules. Passing a required claim is NOT monotone (supported plus contrary -> conflicting). |
| LEX04 | Required claim accepted implies applicable support and no unresolved contradiction (under the stated default predicate; adjudication variant needs separate soundness contract). |
| LEX05 | Correct filtering cannot transfer evidence between different claim/scope IDs unless an explicitly specified, justified mapping is supplied. |
| LEX06 | For exact versioned references, normalization may preserve lookupability but not establish lexeme equality; counterexample below. |
| LEX07 | A complete finite checker accepts exactly the stated profile's supported requirements when all predicates are decidable and known. No claim about truth of external data or complete natural-language grammar. |
| LEX08 | Projection to a weaker profile that removes conjunctive requirements over same snapshot cannot reject a candidate that passed the stronger one; changing interpretation or adjudication context is not this theorem. |
| LEX09 | Existence of a lexical-only witness; no implication of nonemptiness of full grammatical/phonological/musical candidate set. |

Manual model: snapshot contains J04 (ratri, night, ar) with recorded D1 support, typed source/entry/sense/form IDs and one token occurrence t0 referring to that sense in a synthetic lexical-only profile. Required claim: D1 records this form/sense/label. Evidence has a precise link; no applicable contrary record in this pilot. Raw state supported, so the relative required lexical claim passes. Pronunciation and contextual interpretation are explicitly unknown; this witness would not pass a full composition profile requiring them. A synthetic source may be used for testing adjudication without fabricating a real dictionary dispute.

Independent bounded calculations performed in the assistant's JS runtime, not Lean or repository code: all 16 ordered pairs and 64 ordered triples of the four evidence states checked for the implemented join/order comparison and associative aggregation; 0 violations in those comparisons. Idempotence follows from Boolean OR, not claimed as a separately executed test. Acceptance is nonmonotone in two ordered-state combinations: supported joined with refuted or conflicting becomes conflicting. Test cases used a scoped boolean predicate, not actual linguistic judgments.

| Fixture | Applicable evidence | Expected and calculated state |
|---|---|---|
| E01 | none | Unknown |
| E02 | positive | Supported |
| E03 | negative | Refuted |
| E04 | positive and negative | Conflicting |
| E05 | positive outside scope | Unknown |
| E06 | positive applicable; negative outside scope | Supported |
| E07 | repeated applicable positives | Supported |
| E08 | positive outside scope; applicable negative | Refuted |
| E09 | positive, negative, positive | Conflicting |

All 9 finite state fixtures matched expected outcomes. Separate JS count of the pilot row surface list: 26 observations, 22 unique strings; four repeated surface labels (gurit, kawi, lathi, sasmita). Unicode calculation using NFD with combining marks removed found āśiḥ and asih have the same folded key, while NFC forms remain distinct. This is an executable counterexample to using folded spellings as identity, not a proof of linguistic unrelatedness. These finite checks are scoped diagnostics, not validation of a production checker.

Further adversarial test designs (not executed as an implementation): unknown required sense, dangling citation, homograph collapse, source/version mismatch, license incorrectly treated as semantic truth, duplicate derived evidence counted as independent, silent removal of contrary evidence, expired adjudication after evidence change, ordinary KN form labeled exclusively Old Javanese, mixed-language document segment falsely tagged kaw, metaphor promoted to literal meaning, repeated refrain occurrence ID reused, missing pronunciation silently assumed from spelling, source codepoint/variant loss in export. A smaller pilot can use independent manually tabulated expected outcomes; only material non-equivalent mutations required. Do not invent test pass for these proposed tests.

## 9. Reuse decision and proportionate acceptance

**ADR-FTSJM-002 (proposed):** reuse OJW as an attributed, optional external historical-lexical resource, not as a normative modern dictionary or direct runtime dependency; use D1 for scoped modern entries, link historical editions and relevant OJED entries where rights and access permit. Store FTSJM-specific annotations/claims, context, occurrence IDs and adjudications separately. Evaluate source parser and interchange only on a later authorized implementation; do not download/import whole dictionary or add a dependency here. The permitted reuse of OJW data does not establish permission for other linked materials. A complete OJW upstream build, bulk KBJI access, full corpus, 100-lemma quota, expert review of every conceivable entry, Suno audio, or Lean compilation is not necessary for accepting this documentation pilot.

SJ1 document gate: source pins and locators, 26 scoped dictionary observations with explicit limits, nine exact historical-resource row rechecks, rights and language-stage separation, contextual/uncertainty semantics, scoped witness, adversarial controls, and proposed obligations documented. Owner review and adversarial review remain separate; no independent human expert review. Before claiming fully validated historical etymology, use relevant primary/secondary sources; before asserting an idiomatic grammar/pronunciation or releasing full lyrics require proportionate expert/domain evidence on actual material; before importing a dataset confirm format, rights, version and actual license compatibility; before claiming machine verification implement and prove the selected finite checker against independent specification, test relevant countermodels and inspect trust boundary. Follow accepted SJ0 proof policy. No upstream-wide replay unrelated to selected reuse and no empirical listening gate for this lexical-only proposal.

Limitations: D1 web content mutable, direct guide details inaccessible, some search endpoints failed; primary OJED entries not read; OJW rows support recorded associations, not verified meanings or etymological links; DHARMA edition snippets rather than full contextual translations; no comprehensive literature search, independent philologist, phonetic recordings, grammar acceptance, Lean build, or audio analysis. No falsified empirical aesthetic prediction asserted. All evidence and review are at documentation level. Continue only with separately authorized review; do not start SJ2, merge, deploy, change other branches, implement, or spend Suno credits.

**Research novelty candidate:** an evidence-aware lexical and contextual semantic interface for literary Javanese vocal composition, with explicit historical uncertainty, source-specific sense/occurrence identity, conflict-aware validation, and formal links to downstream prosody/alignment. Not a claim to the first Kawi lexicon, first speech-level semantics, or a theory guaranteeing sacredness.
