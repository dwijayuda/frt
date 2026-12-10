# FTSJM SJ6 — Formal relational karawitan and arrangement

**Date:** 2026-12-10 (Asia/Jakarta). **Status:** documentation proposal for owner review; no SJ6 acceptance or implementation claimed.

**Frozen base:** owner-accepted [SJ5 PR #59](https://github.com/dwijayuda/frt/pull/59) at `85ca65e15ef01e195e8b8c946f4b8f3390d4dec3`. The owner's explicit acceptance, including the disclosed source, linguistic, physiological, cultural, self-review and machine-verification limitations, is recorded in [acceptance comment #7578335560](https://github.com/dwijayuda/frt/pull/59#issuecomment-7578335560). The SJ5 branch stays at that commit. This is a workflow freeze, not a claim that new GitHub protection rules were installed.

**Branch:** `docs/ftsjm-sj6-relational-karawitan-arrangement`, directly stacked on that accepted commit; the draft PR targets `docs/ftsjm-sj5-vocal-expression-cengkok`. Preserve all earlier accepted FTSJM stages, every other branch, FRT B1–B3 and R/F/S/E/V and all SR obligations. Do not merge this stack into its accepted base.

**Authorized scope:** literature research; formal semantics and mathematical feasibility; theorem candidates, nonvacuity and countermodels; arrangement and optional FRT correspondence design; proportionate documentation gates and a stage recommendation. No Lean/module, runtime, renderer, dependency, workflow, product or deployment changes; no voice cloning, recordings, human data collection, Suno generation or expenditure. A proposed future implementation below is a recommendation requiring separate authorization.

## 1. Question, result and claim boundaries

Can a finite arrangement specification preserve distinct musical roles, contextual alternatives, structural arrivals and the information needed for coordination, while making its actual mathematical guarantees checkable?

The proposed answer is a **versioned, context-indexed constraint relation over complete role plans**, with separate score time, performed time, observations, evidence and optional human permissions. The relation is assembled from explicit primitive constraints. It does not hide all musical validity inside an unexplained Boolean named `goodGarap`. A certificate can establish satisfaction of those stipulated constraints. Cultural adequacy, actual performance, perception and human relational meaning remain different claims.

The initial research scope is Central Javanese karawitan, with Surakarta examples and explicitly marked Yogyakarta comparisons. Regional boundaries matter [K06], [K07], [K08]. The design can represent additional traditions through separately evidenced profiles; it supplies no default rulebook for all Java, Sunda, Bali or contemporary hybrid practice. The synthetic witness P6 is not a named gendhing, authentic pathet, measured gamelan, real singer capability or linguistic certification.

| Claim class | What this document supplies | What remains open |
|---|---|---|
| Source-supported musical distinctions | Primary-text locators, context and disagreements | Complete foundational-book comparison, practitioner adjudication and representativeness |
| Mathematical design | Explicit domains, predicates, conditional proof sketches, concrete countermodels | Lean elaboration, proofs and actual independent checker |
| Bounded arithmetic | Transient exact finite calculations with domains and results in §10 | General proof, implementation correctness or empirical confirmation |
| Nonvacuity | Two complete synthetic P6 arrangements and rejected mixed variants | A culturally supported real arrangement |
| Existing FRT overlap | Nine exact declarations and source-identity comparison | Musical instantiation, adapter proofs, fresh build and trust audit |
| Artistic or human effects | Testable future questions only | Rasa, authenticity, beauty, sacredness, intelligibility, safety or relationship inference |

Notation uses ASCII `seleh`, `cengkok`, `slendro`, `pelog`, `sindhen` in identifiers; source titles retain their spelling. These are spelling conveniences, not a phonological model. Accepted SJ1–SJ5 evidence, pronunciation, carrier, time and vocal distinctions remain in force.

## 2. Research method and source ledger

Targeted scoping review accessed 2026-12-10. Searches combined `laras pathet balungan irama garap seleh`, `interaction gendhing panerusan Brinner`, `garap sindhenan Lonthang`, `alih pathet`, `generative karawitan`, `temporal constraint networks`, and `tree constraint consistency`, followed by citation chaining. Inclusion: directly relevant practitioner scholarship, original scholarly studies, institutional primary texts and mathematical papers. Exclusion from rule authority: unattributed summaries, commercial sound packs, generic scale charts and sources about another tradition without a declared comparison.

Full-text access below means the relevant passages of the primary text were inspected, not that every page, notation example, recording or cited work was audited. No audio was listened to or analyzed. No third-party notation, corpus, figure, recording or code is copied in this SJ6 change. The new prose follows the repository's CC BY 4.0 policy; linked material retains its own terms. An accessible article does not license every underlying recording or composition.

| ID | Primary source, access and locator | Evidence contribution and limits |
|---|---|---|
| [K01] | Sumarsam, *Introduction to Javanese Gamelan: Notes for MUSC451*, printed pp.10–15, 17–20, 31–36. Full PDF passages. Preface records last revision Fall 2002; hosted within the author's 2023 online collection. | Introductory Central Javanese teaching account of tuning, melodic organization, differentiated parts and forms. Useful orientation, not exhaustive contemporary rules. The collection upload year must not silently replace the chapter's own revision date. |
| [K02] | Sumarsam, *Theorizing About Music: The Case of Gamelan*, printed pp.58–60, 64–73, 82–85. Full PDF passages in the [2023 collection](https://sumarsam.faculty.wesleyan.edu/introduction-to-javanese-gamelan-notes-for-musc451/); separate chapter publication date not established. | Challenges treating balungan as the sole generative source; discusses contextual interpretation and performed timing. This motivates plural reference layers rather than a universal expansion function. |
| [K03] | Sumarsam, *Temporal and Density Flow in Javanese Gamelan*, printed pp.124–131 and 139. Full PDF passages. | Irama links time, density and changing realization. Technique choices also matter. The chapter's pulse terminology must be normalized before transferring counts; no universal density vector, duration or spiritual-effect rule is extracted. |
| [K04] | Benjamin Brinner (2008), “Interaction in Gendhing Performance: The Panerusan,” in *Virtual Gamelan Graz*, pp.27–58, especially 29–37. Institutional proceedings, full relevant text. | Performance observations distinguish cues, signals and markers, reciprocal guidance and unequal knowledge. Same musical direction need not mean identical notes. An omniscient scheduling model is a useful abstraction with a substantial information limitation. |
| [K05] | Ananto Sabdo Aji (2022), “Garap Sindhènan Inggah Lonthang (Versi Martapangrawit dan Mlayawidada),” pp.67–74, DOI `10.33153/keteg.v22i1.4447`. Full journal PDF. | A situated comparison of two interpretations, including register choices. Supports alternatives in the studied setting, not arbitrary interchangeability. Metadata conflict: DOI/landing issue is 22(1), PDF header 21(1); internal publication date September 29 differs from landing November 1. Cite author/year/DOI/pages without inventing a resolution. |
| [K06] | Harun Isma'il and Bambang Sunarto (2022), “Garap Gending Alih Pathêt Dalam Laras Slèndro Gaya Surakarta,” *Keteg* 22(1):49–66, DOI `10.33153/keteg.v22i1.4414`. Full relevant PDF text; method p.51. | Qualitative cases using notation, recordings and interviews show contextual changes involving garap, phrase and seleh. This is evidence to test a transformation contract, not a universal transposition theorem. |
| [K07] | Hanggar Budi Prasetya (2012), “Pathêt: Ruang Bunyi dalam Karawitan Gaya Yogyakarta,” *Panggung* 22(1):67–82. Full relevant PDF text, methods and field observations pp.67–70. | Interviews and observations about modal transitions and grambyangan motivate history-sensitive context. The phenomenological “space” account is not a topological theorem or an absolute prohibition on every other transition. |
| [K08] | Aris Setiawan (2021), “The Concept of the Pathet and Avoided Tones in Jawatimuran Karawitan,” pp.111–124, DOI `10.33779/2587-6341.2021.1.111-124`. Institutional full text, scope/method pp.113–115. | Regional boundary evidence: East Javanese concepts cannot simply be identified with Surakarta/Yogyakarta models. Used to limit transfer, not to supply Central Javanese rules. |
| [K09] | Harly Yoga Pradana (2021), “Konsep Garap Karawitan Jawa dalam Sudut Pandang Musik Generatif,” *Invensi* 6(2):91–107, DOI `10.24821/invensi.v6i2.5275`. Full PDF; methods pp.93–94, argument pp.95–103, limitation p.105. | Prior generative interpretation of structure, grammar and conditional rules. Its more balungan-centered account is compared with K02/K04 rather than silently equated with them. The conclusion explicitly leaves rasa outside the mathematical segmentation. |
| [K10] | Grupe, ed. (2008), *Virtual Gamelan Graz: Rules—Grammars—Modeling*, institutional contents/introduction and relevant chapters. ISBN `978-3-8322-7637-9`. | Substantial computational prior art: Brinner pp.27–58, Perlman pp.97–108, Schütz/Rohrhuber pp.131–194. Only selected passages inspected; no reproduction or verified reuse of its implementation. No “first computational karawitan” claim. |
| [K11] | Kurniawati et al. (2024), “Notation of Javanese Gamelan dataset for traditional music applications,” *Data in Brief* 53:110116, DOI `10.1016/j.dib.2024.110116`; article HTML inspected, dataset DOI `10.17632/dvrscpc6vc.1`. | Candidate future comparison source: 35 pieces in seven structures with authored instrumental notation. The article excludes kendhang and complex categories. It cannot establish vocal, continuous timing or full-ensemble validity. No dataset downloaded or adopted. |
| [K12] | Sumarsam (2004), Wesleyan Virtual Instrument Museum, “Javanese Gamelan,” sections on instrumental function and tuning. Institutional HTML inspected. | Role orientation: structural instruments, temporal guidance, melodic and mediating parts, with flexibility. Introductory generalizations are source-scoped and do not become universal axioms. |
| [M01] | Dechter, Meiri and Pearl (1991), “Temporal Constraint Networks,” *Artificial Intelligence* 49:61–95, DOI `10.1016/0004-3702(91)90006-6`. Publisher abstract inspected; institutional scanned PDF found but text extraction unavailable. | Established simple temporal-problem prior art. The closed rational difference-constraint argument in §7 is stated independently; no claim that the whole paper or its algorithms were reproduced. |
| [M02] | Freuder (1982), “A Sufficient Condition for Backtrack-Free Search,” *JACM* 29(1):24–32, DOI `10.1145/322290.322292`. Primary PDF text, theorem 1 and §4, inspected. | Established relation between consistency and graph structure. The binary-forest specialization below states its own explicit restrictions; it does not certify arbitrary ensemble graphs. |

Foundational leads remain partial: Supanggah's *Bothekan Karawitan II: Garap*, Martopangrawit's writings in *Karawitan: Source Readings*, and Hastanto's 1985 thesis were located through catalogues/metadata and citations, but their complete texts were not audited here. Do not attribute a detailed taxonomy directly to a book merely because an inspected article cites it. SJ5's 2025 *Sindhènan Pêmatut* source remains inherited; current direct retrieval failed, so no new full-text claim is made.

This is a scoped design review, not a systematic review, novelty certification, historical consensus statement or independent practitioner review. Research choices below are explicitly **design inferences** from these distinctions.

## 3. Domain interpretation and arrangement decisions

| Concept | Source-scoped understanding | Proposed representation and rejected shortcut |
|---|---|---|
| Laras and tuning | Symbolic organization and a particular ensemble's realization require distinction [K01], [K12]. | Keep laras label, ensemble/instrument/register identity, coordinates and evidence separate. Equal degree labels do not supply universal Hz; neither slendro nor pelog is replaced by a fixed equal-tempered grid. |
| Pathet | Approach, tonal hierarchy, register, phrase and context matter beyond pitch membership [K06], [K07]. | Versioned contextual clauses over phrase paths and goals; no universal `pathet = set of notes` classifier. Unknown interpretation stays unresolved. |
| Balungan | An important reference without a universally privileged derivation of every part [K02]. | Store its own reference events and register convention; retain independent phrase/vocal/other-part references. The same reference layer may admit several joint arrangements. |
| Irama and laya | Temporal flow interacts with density and realization [K03]. | Separate physical clock, reference-pulse convention, per-role attack pattern, technique and transition state. A ratio vector is one descriptor; stretching time alone is not an irama change. |
| Garap | Situated interpretation admits alternatives and constraints [K05], [K09]. | A relation among context, role plans and their interaction; not a total deterministic function of balungan or a free choice of any notes. |
| Seleh | Phrase goals and their interpretation depend on context [K06]. | A typed arrival anchor with target/approach/register relation and role-specific realization windows. Symbolic agreement does not entail simultaneous attacks or acoustic unison. |
| Colotomic organization | Instruments can articulate nested formal divisions [K01], [K12]. | Named cycle/section instances and typed marker roles. Length alone cannot identify a traditional form; boundary annotation and sound are distinct. |
| Instrumental roles | Functions can guide different musical dimensions and change with context [K04], [K12]. | A role assignment and capability relation, with performer/resource mapping separate. No permanently omniscient leader. |
| Vocal–instrumental interaction | Contextual vocal alternatives and mutual guidance matter [K04], [K05]. | Consume SJ4 carrier and SJ5 contour/phone plans; permit supported anticipation, delay and differing register. Do not assign a new syllable to every instrumental note. |
| Interlocking | Imbal appears in specific Central Javanese playing contexts [K03]. | A declared relation among attacks, phrases, labels and roles. Alternating slots are a synthetic restricted case, not a universal imbal grammar or imported Balinese kotekan rule. |
| Ensemble coordination | Emitted cues, recognized guidance and shared structure are different [K04]. | Explicit observations, delivery/interpretation assumptions and commitment times. Co-occurrence alone establishes neither causal influence nor shared knowledge. |
| Rasa and artistic judgment | The generative comparison itself acknowledges an expressive/cultural boundary [K09]. | Separate optional empirical outcomes, not a consequence of satisfying constraints. No mathematical authenticity, sacredness or beauty score. |

For an actual arrangement, a role sheet may distinguish: saron/demung/slenthem reference functions; rebab and other melodic guidance; gendèr/gambang/suling and other realization roles; bonang and peking mediation; kendhang temporal/transition guidance; gong, kenong, kempul and kethuk–kempyang punctuation; and vocal parts [K12]. This list is a research orientation, not a requirement to include every instrument or a prescription that any role has just one function. Physical playing technique, damping, available hands, breath, simultaneous instrumental assignments and instrument inventory need their own evidence and resources.

Two material disagreements are retained. First, a balungan-driven generator is one possible model family [K09], while K02 challenges an exhaustive account of that kind. Second, notation and fixed grids can describe a chosen target, but K04's interaction account includes information and timing distinctions those grids may erase. The design therefore permits both a centralized target and a distributed performance model, without treating them as equivalent.

## 4. Typed semantic universe

### 4.1 Snapshots and evidence

A profile `c` fixes tradition/region, repertoire and version, ensemble and instrument inventory, laras/tuning snapshot, proposed pathet interpretation, form and section, reference-pulse convention, irama/technique context, setting, lyric/alignment/vocal references and evidence revision. A new interpretation or tuning measurement creates a new version. A fixed profile does not imply that a real performance is stationary.

Each rule records: ID/version; scope of roles/events/sections; its independently stated predicate; units; whether required or advisory; source and locator; applicability; authored versus observed status; support, opposition and adjudication; and any rights restriction. Source support and contrary support may coexist. Lack of evidence is not falsehood, and conflict is not silently resolved by deleting an inconvenient scenario. Structural model constraints can be stipulated. Calling a constraint culturally supported requires the separate scoped evidence assessment.

Three judgments remain distinct:

1. `ModelPass(c,x)`: all required, completely specified mathematical constraints hold.
2. `EvidenceQualified(c,x,claim)`: the claim's source/measurement/review prerequisites are documented and applicable; this is evidence provenance, not an oracle for cultural truth.
3. `ObservedAdequacy(data,claim)`: an independently specified evaluation addresses that claim, with its uncertainty and scope.

An executable result may be `pass`, `fail` with a specific violated model clause, or `unresolved` with missing/conflicting inputs. An empty candidate domain is model infeasibility relative to its declared coverage, not proof that no real performance exists. An empty possible-context set is inconsistent or missing evidence and cannot be used to certify robustness. Synthetic P6 can pass its synthetic model while remaining unresolved for actual-language, singer or cultural claims.

### 4.2 Roles, events and plans

Use finite nonempty role set `R`; finite typed IDs; and for each role a finite declared candidate domain `D_r`. A candidate is a complete plan for the declared horizon, not an independently selected bag of notes. It contains ordered events, pitch/technique/damping/occupancy data, references to phrase and cycle anchors, and evidence/provenance. Alternative lengths use explicit inactive slots or distinct event sets; references must resolve within the chosen candidate.

An ordinary sound/rest event has unique occurrence ID, role, rational onset `s_e`, rational end `t_e`, `0 <= s_e < t_e <= H_s`, type, attack/continuation status and source references. Sound and rest are disjoint types. Each attack occurrence has exactly one attack-bearing segment; rest and continuation starts do not count as attacks. A structural marker or control event may be a point; it is a different type and does not bypass the positive-duration condition for a sounding event.

A role is a musical function; an instrument is a physical sound source; a performer is an optional person/entity; a resource is a declared capacity. These sets need not be in bijection. One person may serve several roles; one role may have several realizations. When actual humans are represented, `performerOf` and action scopes must be explicit. A synthetic score role alone does not create a fictional human consent claim.

The finite product `X_c = product(r in R, D_r)` is the search universe. Its size is `N = product(r in R, card(D_r))`, possibly zero. Complete enumeration is a specification-relative option, not a scalability promise. Finite candidate domains need a coverage statement: curated alternatives, fixed grid or bounded grammar, and which other arrangements they omit.

### 4.3 Reference time, physical time and cycles

Use inherited SJ3 exact rational score units. A reference pulse grid is an explicitly ordered sequence `p_0 < ... < p_n`, with `n > 0`; pulse cells are `[p_j,p_(j+1))`. This is a declared coordinate convention, not an assertion that a Western quarter equals a particular balungan pulse. Physical time uses a continuous strictly increasing piecewise-affine map `tau:[0,H_s] -> [0,T_s]`, with `H_s,T_s>0`, endpoints `tau(0)=0`, `tau(H_s)=T_s`, positive rational slopes and declared units. Pulse boundaries and marker anchors must lie in its domain. SJ5 permits separately checked deviations; those must not be confused with applying one common map to all parts.

A cycle instance is `(id,a,L,pattern)` with `L>0` and ordinary onset membership in `[a,a+L)`. For periodic occurrences, `k=floor((q-a)/L)` and `phase=q-a-kL`, so `0 <= phase < L`. An event exactly at `a+L` is in the next ordinary onset cell. A separate typed marker `(cycleId,Close,anchor=a+L,eventRef)` may associate that same occurrence with the closing structure of the preceding cycle. This association does not create a second physical event or count an attack twice.

Sounding at a terminal cycle boundary requires a sound horizon beyond that boundary. If `H_s=a+L`, a positive sound event starting at `H_s` is invalid. Alternatives are an annotation-only closing point, or an explicitly extended horizon with the actual sounding tail. P6 uses the latter. Ending the named cycle does not make every part silent.

A form profile lists section/cycle types, marker positions and roles, allowed coexistence and transitions, including exceptional or nonperiodic sections when applicable. Nested cycles need explicit parent/child maps; unrelated cycles may cross without being nested. No universal binary subdivision, fixed gongan length or named-form recognition follows just from modulo arithmetic. Source pulse conventions and actual diagrams must be checked before a named profile is instantiated.

### 4.4 Relation kinds

| Relation | Meaning | What does not follow |
|---|---|---|
| `sameAnchor(e,f,a)` | Both refer to structural arrival `a` | Same onset, pitch, performer or acoustic source |
| `approaches(e,a,rule)` | A complete relevant phrase segment satisfies the declared arrival/approach rule | Any single final note determines pathet |
| `coordinates(r,s,clause)` | Selected role plans satisfy a joint clause | Either part caused the other |
| `responseTo(e,cue)` | A plan declares a response link and its timing/observation preconditions | Emission establishes perception or real causal effect |
| `strictDepends(e,f,delta)` | Relevant target time of `f` is at least `delta>0` after that of `e` | Every musical relation is acyclic or sequential |
| `sharesResource(e,f,k)` | Occupancy contributes to the same declared resource | All simultaneous sounds conflict |
| `alignedToCarrier(e,c)` | Vocal event retains SJ4 source-carrier correspondence | Every instrumental event needs lyric underlay |
| `authorizedFor(actor,scope)` | Optional current session permission under a separate protocol | Musical consonance, willingness or competence |

The coordination graph may be cyclic. Only a graph whose every edge enforces strictly positive elapsed time on a finite unrolled event set must be acyclic. Repeated cyclic music uses distinct occurrence IDs and time indices; it is not a positive-time dependency loop back to the same event.

## 5. Explicit arrangement constraints

### 5.1 Laras, pitch and pathet interfaces

Retain SJ3's separation of label identity and coordinate. `T_c(instrument,register,label)` returns an authored coordinate, a measured interval/joint uncertainty relation, or unknown, with reference units and evidence. A numerical label must not be silently interpreted as MIDI, Hz or equal temperament. Equal labels can have different realized coordinates across instruments; equal coordinates do not identify labels. Acoustic unison, beating and spectral fusion need acoustic data beyond these labels.

A finite pathet/phrase profile can contain: allowed role/register/label tuples; allowed approach sequences; arrival-target relations; contextual phrase alternatives; and transition clauses. Every clause is finite and decidable in the selected model, with exceptions represented explicitly. This is a representation of a proposed context profile, not a universal pathet definition. A profile may leave part of the interpretation unknown and refuse a cultural claim while retaining structural checks.

Example countermodel, wholly synthetic: both profiles admit label set `{A,B,C,D}`, but profile `P` permits terminal approach `(B,D)` and excludes `(C,D)`, while `Q` reverses that choice. A pitch-set-only projection cannot distinguish them. This proves a limitation of that stipulated projection; it does not prove two real pathet are acoustically indistinguishable.

Transposition is a partial operation with a field-level contract. If coordinates are shifted by `d`, relative differences are unchanged algebraically; instrument membership, register, phrase interpretation, vocal range and contextual admissibility must still be rechecked. Alih-pathet cannot be certified from this cancellation law [K06]. A retuning map may preserve labels while changing acoustic differences. Neither operation is automatically an equivalence of performances.

### 5.2 Balungan, garap and joint choice

Let `B` be a fixed reference plan and `x=(x_r)` a complete assignment in `X_c`. For each required constraint `k`, scope `S_k` names exactly the plans and anchors it reads, and `C_k(c,B,x restricted to S_k)` is an independently stated predicate. Constraints include the concrete types in this section. Define:

`F(c,B) = { x in X_c : WellFormed(c,B,x) and all required C_k(c,B,x) }`.

This notation collects the specification; it is not a proof of its external adequacy. The later checker must compute the primitive predicates from raw event/template data and be compared with this declarative meaning. An oracle simply defined as “whatever the checker returns” would not discharge the obligation.

Garap is modeled as the contextual relation `x in F(c,B)`. It may be empty, singleton or many-valued. Distinct complete realizations can agree on `B`, while mixing one role from each breaks a cross-role clause. No independence assumption is inherited from individually feasible parts. Soft preferences are separate from hard constraints: optimize only within `F(c,B)` and retain the declared author/performer objective and tie policy. A weight is not an empirical measure of rasa.

### 5.3 Irama descriptors and transitions

For a cell `J=[p_j,p_(j+1))`, let `N_r(J)` count events whose **attack** belongs to role `r` and whose onset lies in `J`. Pulse density may be recorded as attacks per declared reference pulse, with the pulse convention fixed. Physical rate is `1000*N_r(J)/(tau(p_(j+1))-tau(p_j))` attacks/second when `tau` uses milliseconds. A zero-duration denominator is invalid.

The irama context additionally includes permitted technique families, phrase realization alternatives, role relations and transition states. For a transition, specify which roles may change at which anchor, what cues are required, what is allowed during the transition, and the reset/continuation of phrase counters. Different roles need not switch at a single universal instant. An unobserved or ambiguous transition request produces unresolved planning, an explicitly permitted fallback, or stopping; it is not silently assumed to have succeeded.

The pulse density vector is invariant under mapping every attack and cell boundary by the same strictly increasing clock. Physical rate generally changes; for uniform time dilation `a>0` it divides by `a`. Inserting genuinely new attacks changes density. Splitting one tied event into collinear timing segments while retaining one attack does not. Counting every notation segment as a new attack is an invalid implementation.

### 5.4 Seleh, vocal arrivals and colotomic realization

An arrival record specifies anchor `a`, a designated feature (attack, plateau onset, nucleus onset, contour entry, or other explicitly defined event), eligible roles, target/approach/register relation, and physical window `[ell_r,u_r]` relative to `tau(a)`. With feature time `z_r`, require `ell_r <= z_r-tau(a) <= u_r`. Feature extraction is part of the target model; measured onset estimation is a later task with its own uncertainty.

The interval may include early or late placement. A target relation can allow different label/register realizations at the same structural anchor. Do not require every role to share a last note, final onset or octave. This design accommodates source-supported contextual timing distinctions without claiming a universal acceptable delay [K02], [K04]. P6's numerical window is purely authored.

SJ4 source syllables/carriers and SJ5 phonetic/contour domains are preserved by an explicit projection. Instrumental additions do not consume lyric carriers. A vocal rest is strand-specific; it need not silence the ensemble or replenish a real singer's breath. Masking cannot be inferred merely from symbolic overlap: a low-overlap proxy can be a creative objective, while intelligibility requires the later acoustic/listener protocol.

### 5.5 Interlocking and occupancy

A restricted slot model declares finite ordered target slots `S`, compatible role allocation, allowed onset multiplicity and pitch/technique relations. For the simplest two-role fixture, attack sets `A_0,A_1` satisfy `A_0 intersect A_1 = empty` and `A_0 union A_1 = S`, with one attack per allocated slot. Then the combined attack count is `card(S)`. This is a finite-set fact about that fixture, not a universal musical definition.

Onset disjointness does not imply disjoint sounding spans. Resonating or sustained events may overlap. If a shared physical mechanism cannot perform two actions concurrently, the resource constraint must say so; separate players may have separate capacities. A cycle boundary's carryover sound must be included in occupancy even when its attack belongs to the preceding cell. P6 explicitly illustrates this distinction.

Resource `k` has capacity `cap_k>=0`. Each event has a separately defined finite union of half-open occupancy intervals `I_(e,k)` and nonnegative demand `d_(e,k)`. Every component `[l,r)` obeys `0<=l<r<=H_resource`, and load is evaluated on `[0,H_resource)`. The union is a set: overlapping component descriptions count once for that event/resource, not once per component. Require `load_k(t)=sum_e d_(e,k)*1_(I_(e,k))(t) <= cap_k`. Sounding duration need not equal hand occupancy or breath use; equality is stipulated only in the toy fixture. Atomic simultaneous attacks need their own batch demand if not represented by positive occupancy intervals.

Sort all occupancy endpoints, capacity-change points and horizon endpoints. Demands and capacities are constant on the resulting half-open cells, including the left endpoint. It suffices to check one interior point of every nonempty cell, plus explicit point/batch constraints. Exceptional point capacities must be included in those separate point checks. Half-open intervals assign the load at an interior knot to the cell on its right; at the terminal endpoint all such occupancy is absent. Checking only the final resource total, only event onsets without capacity changes, or only pairwise conflicts is insufficient in general.

Three roles, each demanding one unit in the same cell, fit every pair under capacity two but fail jointly. A single performer assigned two roles is one resource owner, not two. Acoustic energy, nonlinear fatigue or perceptual masking are not automatically additive demands; they require a different validated model.

## 6. Ensemble coordination and information

Separate an offline complete arrangement from a strategy that selects actions during a performance. A possible context/history `w` contains the relevant prefix, current section, role states, pending cues, resources and optional permission state. A role's observation `O_r(w)` contains only the information actually made available before its commitment deadline. It may include delivered cue history and known score context. World truth, emitted cue, delivered cue, interpretation and action remain distinct fields.

Let `W` be a nonempty admissible context set and `F_w` the successful complete choices in a common plan universe with fixed interpretation. Three claims differ:

- **Worldwise feasibility:** for every `w` there exists a choice `x in F_w`.
- **One fixed robust choice:** there exists `x` in the intersection of all `F_w`.
- **Central observation policy:** there exists `pi` such that `pi(O(w)) in F_w` for every `w`.

For finite `W` and a fixed common plan universe, the third exists exactly when every inhabited observation fiber has nonempty intersection of its feasible choices. A constructive finite selector additionally requires a completely enumerated finite choice universe, decidable feasible-set membership and observation equality; select the first common choice in a fixed enumeration. Without those effective assumptions, the abstract existence argument is not an algorithm and may require choice. No policy is required on unreachable observations, except an explicit fallback if a total software interface is used.

This characterization concerns one decision from complete fixed plans using a fixed observation prefix and admissible-context set. It does not prove adaptive multistep control when choices alter later states, cue delivery or feasible continuations. Such a model needs a complete finite policy tree, nonanticipativity, transition/guard preservation and backward reasoning; separate nonempty per-time intersections can still lead to a dead end. Possible worlds may not be pruned merely because the selected plan would fail in them.

For distributed roles, require separate functions `pi_r(O_r(w))` whose assembled tuple lies in `F_w`. A centralized policy using the tuple of everyone's information is not necessarily implementable by those separate functions. Communication must be modeled with sender, recipients, content, delivery time and interpretation, rather than granted retrospectively from the desired outcome.

**Minimal obstruction:** two contexts `w0,w1` require choices `x0,x1` respectively, and the observed prefix is identical at the commitment deadline. Each context is feasible but the shared fiber intersection is empty. A distinguishing cue delivered before the deadline can enable a policy; one delivered afterward cannot change the already committed action. If one performer sees the distinction and the other must still choose a context-specific part without seeing it, centralized feasibility can coexist with decentralized impossibility.

**Stopping:** define safe actions separately from completion actions. A common `Stop` may preserve a protocol safety invariant without reaching a cadence or completing a phrase. Do not count it as an inhabited successful musical arrangement. Conversely a completion goal cannot revoke the availability of withdrawal or make an unsupported cue acceptable. A bounded future-event model must include the relevant control events if it claims to handle them.

No empirical causal influence follows from `responseTo` or temporal succession. A future causal claim needs a designed intervention/observation protocol and competing explanations. Shared pulse, common input, rehearsal or memorized material can produce coordinated events without direct real-time following.

## 7. Mathematical feasibility and proof sketches

### 7.1 A decidable core, with a clearly bounded search claim

For finite `R`, finite `D_r`, exact rational data, total decidable primitive constraints and a fixed evidence snapshot, exhaustive enumeration of `X_c` terminates. It can return all feasible assignments or a rejection certificate with a violated constraint for every enumerated assignment. Exhaustive failure proves only `F(c,B)=empty` within the specified candidate universe. A timeout, incomplete search, unknown predicate or omitted domain value must return an incomplete/unresolved result, not infeasibility.

Worst-case candidate count is multiplicative. General cross-role constraints can encode hard finite search problems. No polynomial-time solver or human-real-time performance guarantee is claimed. Constraint propagation may reduce domains, but must preserve every real solution of the declared model; its incomplete failure detection must be disclosed.

A finite nonempty feasible set with a total rational objective has an optimum by finite induction. Multi-objective use needs a declared total comparison, lexicographic order or Pareto-set semantics. Componentwise Pareto dominance over ordered objective coordinates is acyclic, so a nonempty finite feasible set has a nondominated element; an arbitrary cyclic strict preference relation need not. This does not imply a single artistically best solution. Ties remain alternatives unless a transparent tie-break is chosen.

### 7.2 A useful restricted temporal subproblem

Once discrete motifs, durations and relation branches are fixed, some timing constraints have form `x_v-x_u <= b_uv` with rational bounds in one unit. Lower bounds are reversed upper bounds. A zero-reference variable expresses horizon/anchor bounds. Durations required positive are fixed positive rationals or bounded below by an authored rational `epsilon>0`; unrestricted strict inequalities are outside this closed fragment.

Construct edge `u -> v` of weight `b_uv`. Any feasible assignment rules out a negative-weight cycle: sum its inequalities to obtain `0 <= sum(weights)`. Conversely add an auxiliary source with zero-weight edges to all vertices. Without a negative cycle, shortest-path distances exist over the finite rational graph and satisfy every edge inequality. Subtract the distance of the reference variable from every distance to set the reference to zero. This yields a rational witness for all encoded constraints. This is the standard difference-constraint argument associated with simple temporal problems [M01], proposed for later formalization, not a newly discovered algorithm.

This fragment does not handle arbitrary disjunctions, unknown durations, nonlinear acoustic interaction, whole-ensemble resource capacities or cultural judgments merely by calling a graph solver. Incompatible branches must be selected or explicitly enumerated, and all remaining clauses checked. A fixed-grid search and this rational continuous-time fragment have different completeness domains; they must not share an unlabeled completeness claim.

### 7.3 When local compatibility really can be enough

Suppose all unary constraints have already filtered each finite nonempty domain. Combine every binary constraint on the same role pair into **one** relation. Suppose the entire remaining dependency graph is a forest and there are no omitted global or higher-arity constraints. If every remaining value has a supporting neighbor value in both directions on every edge, any root value extends to a complete assignment: choose supported child values recursively; each new node has only its parent among already chosen nodes. Repeat for each component. This is a restricted standard consistency result [M02].

The hypotheses are substantive. On a triangle, three Boolean roles constrained pairwise unequal are arc-consistent but have no assignment. On one pair, separately checking equality and inequality finds supports for both, while their combined relation is empty. An edgeless picture that omits a shared three-role capacity constraint is not the graph of the real problem. The theorem is useful only when the complete declared factorization meets its conditions.

### 7.4 Transformation laws and their limits

A strictly increasing common map preserves and reflects order, equality, interval touching and positive overlap when every endpoint is transformed. It also preserves attack counts in correspondingly mapped cells. It does not preserve absolute millisecond tolerances. Under affine `f(t)=a*t+b`, `a>0`, an arrival difference transforms as `lag' = a*lag`; the window must be changed to `[a*ell,a*u]` to obtain equivalence. With the old window a previously acceptable plan can fail.

For nonlinear warps, endpoint monotonicity still preserves interval relations; a fixed numerical lag generally has no uniform scale factor. When a window extends outside the clock domain, an extension must be specified before transforming it. Under event-specific deviations, even order can fail. A transformation certificate lists preserved, recomputed, erased and unknown fields. It cannot inherit a cultural label from algebra alone.

Adding hard clauses on the same universe only shrinks the feasible set, possibly to empty. Changing candidate domains, clocks, evidence interpretations or objectives is a different operation and requires an explicit comparison map. More capacity weakly enlarges a fixed additive-resource feasible set; replacing a performer, instrument or cultural context does not satisfy that theorem's fixed-data assumption automatically.

## 8. Candidate theorem inventory

These names are proposed obligations, not compiled declarations, completed proofs or new axioms. Elementary arguments are included to make review possible. Existing FRT declarations in §11 are separate. A future implementation should prove only the roots actually adopted by its scope, with complete assumptions and trust closure, and retain explicit counterexamples.

| ID | Candidate statement, necessary assumptions and argument | Boundary / adversarial control |
|---|---|---|
| KAR01 | `arrangement_reference_integrity`: finite unique typed occurrence IDs, total referenced lookups in selected candidates and independently defined role/anchor/carrier predicates make reference validation equivalent to those predicates; finite lookup induction. | Dangling ID, wrong revision, marker mistaken for sound, silent candidate substitution. |
| KAR02 | `cycle_phase_partition`: for rational `L>0`, floor decomposition gives a unique integer cell and phase in `[0,L)`; closing annotation separately retains its explicit preceding-cycle ID. | Zero/negative period; terminal double counting; closure annotation does not add an attack. |
| KAR03 | `common_clock_interval_transport`: strictly increasing endpoint map preserves/reflexively reflects order, touching and positive interval intersection. | Independent offsets, out-of-domain times, collapsed positive span. |
| KAR04 | `affine_arrival_and_rate`: positive affine physical-time map scales lags/windows by `a`, durations by `a` and rates by `1/a`, for fixed mapped attacks/cells. | Keeping the original millisecond window after dilation. |
| KAR05 | `attack_refinement_invariance`: splitting a continuation into positive adjacent segments with the original attack identity preserves attack counts and source carrier projection. | Treating every segment start as a new attack. |
| KAR06 | `slot_partition_coverage`: disjoint one-attack slot sets whose union is `S` have combined count `card(S)`; finite-set inclusion/exclusion. | Does not establish nonoverlapping sound or authentic imbal. |
| KAR07 | `resource_cell_equivalence`: finite half-open occupancy, nonnegative constant demands and piecewise-constant capacity imply universal load bound iff all partition cells and declared atomic batches pass. | Unmodeled capacity change, point attack, damping or nonlinear demand. |
| KAR08 | `capacity_monotonicity`: with all other data fixed, larger capacities and smaller nonnegative demands preserve passing load inequalities. | No automatic singer/instrument substitution or new permission. |
| KAR09 | `closed_rational_timing_feasible_iff`: finite closed rational difference constraints are feasible iff their graph has no negative cycle; summation and shortest-path witness. | Strict positivity needs a positive bound; omitted resource/disjunctive constraints. |
| KAR10 | `forest_support_extension`: nonempty unary-filtered finite domains, combined binary constraints, complete forest graph and bidirectional support imply a global assignment; root-to-leaf induction. | Boolean inequality triangle, separate parallel constraints, hidden global capacity. |
| KAR11 | `fixed_universe_constraint_refinement`: conjunction with added clauses gives feasible-set inclusion; direct logical implication. | No equality or nonemptiness guarantee; changed domain/context is outside scope. |
| KAR12 | `finite_objective_attainment`: nonempty finite feasible domain and declared total order/objective yield an attained optimum; finite induction. | Empty set, unsupported beauty metric or unspecified tie order. |
| KAR13 | `pitch_translation_scope`: affine coordinate translation preserves differences, while exact target-membership preservation additionally requires the specified label/profile map; algebra plus membership hypothesis. | Same laras name or shifted MIDI numbers do not provide that map. |
| KAR14 | `contextual_realization_nonfunctional`: explicit distinct assignments to one fixed `B,c` both satisfy independently defined clauses; P6 supplies two witnesses. | Permitting every tuple by definition would not test a meaningful relational restriction. |
| KAR15 | `observed_choice_iff_cell_intersection`: nonempty finite possible contexts, fixed complete-plan choice semantics and observation prefix at one decision; constructive selection additionally needs finite enumerated choices and decidable membership/observation equality. | Worldwise existence cannot replace common choice; empty context rejected; no multistep-control theorem. |
| KAR16 | `observation_refinement_emulation`: if coarse observation factors through fine observation, a valid coarse policy composes with the forgetful map; same choices/goals/context. | More hidden data or changed authorization is not harmless refinement. |
| KAR17 | `local_observation_obstruction`: two admissible contexts give one role the same observation but require disjoint role actions even allowing the others to vary; substitution contradicts a local policy. | Centralized union of observations is stronger than decentralized access. |
| KAR18 | `positive_dependency_acyclic`: a finite directed loop of strictly positive lower time gaps contradicts summation around the loop. | Does not require the general coordination graph or musical form to be acyclic. |
| KAR19 | `scoped_control_bridge`: with explicit people/scopes/action guards and serialized event correspondence, reuse relevant denial/permission results in §11; prove the musical guard correspondence separately. | Role/person conflation, forged actor, stale grant, future withdrawal omitted. |
| KAR20 | `prefix_simulation_preserves_validity`: explicit maps preserve initial conditions and each prefix-sensitive feasible/step relation; finite-prefix induction. Infinite source trajectories use pointwise target hypotheses. | Single-snapshot equality, lost history, or assuming finite success extends forever. |
| KAR21 | `public_prefix_output_congruence`: deterministic update/output functions of equal complete authorized prefixes, equal public initial state/version and public seed produce equal full output; induction. | Hidden-state seeds, filenames, error text or metadata can leak even with identical audio. |
| KAR22 | `ensemble_projection_preserves_vocal_plan`: fresh instrumental IDs and an explicit ID map reconstruct the original subplan, horizon and frozen profile/context/evidence snapshot, leaving all predicates on that reconstructed object unchanged. | New ensemble-wide context/capability judgments are not covered; no automatic horizon extension. |
| KAR23 | `finite_checker_sound_complete`: independent declarative atoms, complete finite domain, explicit unknown/conflict rules and exact arithmetic; prove each atom and finite conjunction/enumeration. | Checker-defined specification, float equality, partial search labeled complete. |
| KAR24 | `P6_restricted_nonempty`: the complete tables in §9 satisfy the enumerated synthetic clauses and contain actual attacks, a vocal subplan, joint alternatives, interlocking and closure. | No real-language, physiological, acoustic, cultural or artistic certification. |

KAR11 and parts of KAR01/KAR23 are structural bookkeeping, not substantive discoveries about music. KAR09/KAR10/KAR12 use established mathematics. KAR14/KAR17/KAR24 contribute explicit model separation/nonvacuity witnesses. The potential contribution is the combined typed, evidence-aware interface and its later checked correspondence, not priority in any of these general results.

## 9. Nonvacuity witness P6: a synthetic ensemble extension

### 9.1 Inherited material and horizon

Preserve [SJ4 P4](SJ4-FORMAL-LYRIC-MELODY-ALIGNMENT.md) and [SJ5 P5](SJ5-FORMAL-VOCAL-EXPRESSION-CENGKOK.md) exactly on their original score scope `[0,4]`: the provisional `ra,tri,we,ning` labels, six carriers, seven vocal pitched segments, one vocal rest, instrumental drone `f0`, phone windows, contour, clock and synthetic resource assumptions. These labels have no newly established pronunciation or grammar. Retaining them does not repair the inherited linguistic or physiological evidence gaps.

Embed that scoped subplan into a new sound horizon `H_s=17/4`. Set `tau(17/4)=2475ms`, continuing the last 700ms/score-unit slope. The inherited knots remain:

| Score time | 0 | 1/2 | 1 | 3/2 | 2 | 5/2 | 3 | 7/2 | 4 | 17/4 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Physical ms | 0 | 250 | 500 | 750 | 1050 | 1400 | 1700 | 1950 | 2300 | 2475 |

P6 has one **synthetic** cycle `[0,4)`, reference pulse cells `[j,j+1)` for `j=0..3`, eight half-pulse slots and closing anchor `a=4`. It is not designated lancaran, ketawang, ladrang or another traditional form. New ordinary sounding events at `4` have a positive quarter-unit tail; their closing annotation refers to the preceding cycle. No repeat is claimed.

Synthetic N5 labels map to cents `A=0, B=170, C=430, D=690, E=930`. These are inherited authored coordinates, not measured laras. The drone keeps `E=930`; no consonance claim is made.

### 9.2 Complete role plans

Use seven distinct roles `V,F,B,E0,E1,K,G`. Here `B` is a reference-part identifier, `K` is internal punctuation and `G` is a closing part; these identifiers do not assert the instrument's actual acoustic pitch or a culturally authenticated role assignment.

| Role / occurrences | Onsets and positive spans | Labels / alternatives | Function and scope |
|---|---|---|---|
| `V`: e0,e1a,e1b,e2,r0,e3,e4,e5 | `[0,1/2),[1/2,1),[1,3/2),[3/2,2),[2,5/2),[5/2,3),[3,7/2),[7/2,4)` | `A,B,B,C,rest,B,C,D` | Exact P4 vocal score; e1b continues the c1 tie; exact P5 contour/phone plan retained. |
| `F`: f0 | `[0,4)` | `E` | Exact inherited independent drone; excluded from lyric carrier assignment. |
| `B`: b0..b4 | onset `i`, duration `1/4`, `i=0..4` | `A,B,C,B,D` | Fixed reference part; b4 belongs to closing structure, outside ordinary attack count of `[0,4)`. |
| `E0`: u0..u3 | onset `j`, duration `3/4`, `j=0..3` | choice a0: `A,B,C,C`; choice a1: `A,C,B,C` | First interlocking role; same events/timing, two label paths. |
| `E1`: v0..v3 | onset `j+1/2`, duration `3/4`, `j=0..3` | choice b0: `B,C,B,D`; choice b1: `C,B,C,D` | Second interlocking role; last sound ends at `17/4`. Prefix role namespaces distinguish this b0 choice from event B:b0. |
| `K`: k2 | `[2,9/4)` | `C` | Fixed internal marker association at score 2. This is punctuation, not evidence that a cue was observed. |
| `G`: g4 | `[4,17/4)` | `D` | Fixed closing sound and marker association at score 4. |

All IDs are qualified by revision and role; table abbreviations do not identify two occurrences. There are 24 ordinary events, including one explicit vocal rest and 23 pitched segments. Every pitched segment except tied V:e1b bears one attack, giving 22 attacks; rest starts do not count. Marker records refer to existing events, adding no ordinary event. This fixture has no actual percussion synthesis, damping model, audio or sample file.

### 9.3 The complete restricted predicate

For synthetic context `c0`, required clauses are:

1. Exactly the seven role plans and occurrence inventory above, finite exact coordinates, resolved IDs, positive spans within `H_s`; all non-rest labels belong to N5.
2. Exact projection onto P4/P5 over `[0,4]`: map `V:e*`/`V:r0` back to original `v:e*`/`v:r0`, and `F:f0` to original `f:f0`; remove all added role plans and markers; restore original horizon 4 and the frozen P4/P5 profile, context and evidence snapshot. Retain carrier mapping `alpha=(0,1,1,2,3,3)`, tie, rest, phonetic windows, contour and authored resource trace. This reconstructs the old scoped object; it establishes no new ensemble-wide context or capability judgment.
3. The two interlocking attack sets are disjoint and cover exactly `{0,1/2,1,3/2,2,5/2,3,7/2}`; each has one attack in every reference pulse cell.
4. Every role has its own synthetic capacity-one resource on `[0,17/4)`, with occupancy equal to its sounding spans. Every pitched event contributes one unit to its own role resource; E0/E1 pitched events additionally contribute one unit to their shared capacity-two resource. The vocal rest and all other event/resource incidences have zero demand. No unmodeled mapping to actual people is asserted.
5. The allowed **joint** variant relation is exactly `{(a0,b0),(a1,b1)}`. This clause rejects the two mixed pairs while allowing each component variant in an actual complete solution. It is explicitly authored, not an extracted garap grammar.
6. k2/b2 share the internal score-2 anchor; b4/g4 share the closing anchor at 4 and are allowed to sound together on separate resources. Exact onset equality is a fixture choice, not a universal structural rule.
7. V's designated arrival feature is the start of its final D plateau at 2100ms, retained from P5. The closing reference is `tau(4)=2300ms`; require the synthetic window `[-250,100]ms`. The lag is `-200ms`, so it passes. The target relation is V:D with B:D and G:D at the specified feature/anchor, without changing the vocal note onset.
8. The model carries no named pathet/irama or actual-cultural evidence requirement. Queries that require such qualification return unresolved; they do not silently pass because this fixture lacks those fields.

All other role domains are singleton. Thus `x0=(a0,b0)` and `x1=(a1,b1)` give exactly two complete feasible assignments for `c0`. Their shared reference part does not determine one realization. Selecting `(a1,b0)` is locally valid for both parts but rejected by clause 5. A second synthetic context that admits only `(a1,b1)` illustrates context restriction while retaining nonemptiness.

### 9.4 Arithmetic and separation

Each E role contributes four attacks and density one attack per reference pulse; their combined pulse density is two. Physical pulse lengths are `500,550,650,600ms`, giving combined rates `4,40/11,40/13,10/3` attacks/second. This is a change in rate under a fixed pulse-density descriptor, not a named irama classification.

E0/E1 sound overlaps across roles, reaching aggregate load two, while each role remains nonoverlapping. Their final tail and g4 are inside the extended sound horizon. A global “no overlapping notes” gate would wrongly reject this fixture; a shared capacity-one assignment to E0 and E1 would correctly reject it under that changed resource model.

Under physical-time dilation two, all ordinal relations remain valid, but the vocal arrival lag becomes `-400ms` and fails the unchanged `[-250,100]ms` constraint. Scaling the window too would preserve that clause. Truncating `H_s` to 4 makes b4/g4 invalid positive sound events and truncates the last E1 tail. These are substantive negative controls.

P6 provides a hand-checked nonemptiness witness for the explicitly enumerated synthetic predicate, with targeted arithmetic diagnostics. It includes musical-event structure and rejecting alternatives; it does not prove that an arbitrary real voice or gamelan can realize it, or that anyone will prefer it.

## 10. Bounded diagnostics and adversarial registry

The following transient Python exact integer/Fraction calculations were run during this design review. No diagnostic program is added to the repository, no Lean proof or product implementation was executed, and no acoustic or human evaluation is implied. Counts describe bounded mathematical comparisons, with no performance benchmark claim.

| Diagnostic | Exact finite domain and independent comparison | Result |
|---|---|---|
| Binary path constraints | Three roles, domain `{0,1}`, both edges independently one of all 16 binary relations: 256 networks. Bidirectional support on each edge versus complete enumeration of all eight assignments. | 49 arc-consistent networks; zero of those lacked a solution. |
| Cyclic adversary | Same domains, triangle with all `16^3=4096` relation triples. Compare support with complete assignments. | 343 arc-consistent networks, including four with no solution. This is an expected failure of the overstrong local-to-global claim. |
| Slot assignment and capacity | All 256 assignments of eight half-pulse attack slots to two roles, duration `3/4`. Pairwise exact same-role interval intersections versus partition-cell load. | 256/256 comparisons agree; exactly two assignments satisfy per-role capacity one. Slot coverage alone does not ensure that capacity. |
| Observation quantifiers | Three contexts and three choices; every triple of feasible subsets, `8^3=512` families. Observation cells `{w0,w1}` and `{w2}`. Enumerate all nine cell policies independently of fiber intersections. | 343 worldwise-nonempty families, 169 with one fixed robust choice, 259 with an observation policy; zero policy/intersection mismatches. |
| Resource partitions | All ordered triples of positive intervals with integer endpoints in `0..4` (10 choices each), capacities `0..3`: 4000 checks. Compare breakpoint-cell midpoints with a quarter-unit grid covering all possible load changes. | Zero mismatches. Exact for this bounded integer-endpoint domain; the general cell proof remains KAR07. |
| P6 event/resource/clock arithmetic | All four E0/E1 variant pairs; independently parse the frozen P4 event table and compare retained IDs, spans and pitches; rational capacity-cell, attack-slot, clock-slope and lag calculations. | 24 unique ordinary events, 23 pitched segments and 22 attacks per variant; exact P4 event projection; all four pass these structural/resource checks, exactly two pass the joint-pair clause; maximum E load two; stated rates and dilation failure confirmed. |

Reproduction recipe: represent a binary relation by the four-bit mask of `(0,0),(0,1),(1,0),(1,1)`; support means every value has a partner in each direction. Enumerate tuple assignments directly for the independent oracle. For the three-context calculation, subset mask bit `a` means choice `a` is permitted; enumerate `pi(0),pi(1)` over three values each, with contexts 0 and 1 sharing observation 0. Interval checks use rational midpoint `(l+h)/2` and half-open membership. No floating approximation or random seed is involved.

P6's remaining phonetic/contour/evidence snapshot correspondence was inspected against the inherited documentation; it was not validated by a new executable phone, cultural or physiological checker. The diagnostic families above are not represented as a full checker for every clause of this document. The PR checkpoint records the exact final artifact and validation outcome. A separate assistant review also examined the nonempty-domain forest condition and boundary cases; it is not an independent human or external academic review.

| ID | Overstrong assertion | Explicit counterexample or rejecting behavior |
|---|---|---|
| A01 | Same degree fixes acoustic pitch | Two ensemble maps assign different coordinates to the same label; preserve identity and calibration context. |
| A02 | Same note set fixes pathet | Synthetic P/Q profiles in §5.1 share labels but admit different approaches. |
| A03 | Balungan determines one arrangement | P6 x0 and x1 share B and satisfy the same contextual clauses. |
| A04 | Valid parts can be freely combined | P6 `(a1,b0)` fails the joint variant relation. |
| A05 | Pairwise checks imply global validity | Three simultaneous demands one exceed capacity two; Boolean inequality triangle also fails. |
| A06 | Two constraints on one pair can be propagated separately | Equality and inequality each have supports but their conjunction has none. |
| A07 | Interlocking means no sound overlap | P6 onset sets are disjoint while E0/E1 spans overlap. |
| A08 | Every segment start is an attack | Splitting e1's tie falsely raises density unless continuation identity is retained. |
| A09 | Same cycle length identifies form | Two marker-role patterns share L=4 but differ internally; no named-form conclusion. |
| A10 | Closing boundary can be counted twice | One g4 occurrence has one attack and a separate preceding-cycle annotation. |
| A11 | Sound may start at a closed terminal horizon | Positive duration from H_s cannot end within H_s; extend horizon or retain only a marker. |
| A12 | Common warp preserves every performance constraint | P6 dilation makes lag -400ms fail the unchanged tolerance. |
| A13 | Doubling duration establishes an irama change | Density arithmetic alone leaves technique/transition clauses unchanged or violated. |
| A14 | Pitch transposition preserves a cultural profile | A finite instrument range or approach relation excludes the transformed target. |
| A15 | Every context feasible gives one cue policy | Two same-observation contexts require disjoint successful choices. |
| A16 | Centralized planning gives decentralized play | One role lacks the context distinction needed for its part, even though another sees it. |
| A17 | Cue emitted means cue received in time | Delivery after the commitment deadline cannot justify the selected earlier response. |
| A18 | A common Stop proves successful composition | Safe stopping remains available but is outside the completion relation. |
| A19 | A cycle of positive temporal dependencies is realizable | Sum strictly positive required gaps around the same event loop; obtain 0>0. |
| A20 | Adding empty/unknown evidence proves robustness | Empty W is rejected; unresolved clauses do not produce a pass. |
| A21 | All simultaneous pitches compete for one resource | Distinct resources permit b4/g4; mapping both to one inadequate resource changes the answer. |
| A22 | Musical coordination establishes permission | A withdrawn relevant scope blocks the human action even if the schedule is feasible. |
| A23 | Matching outputs reveals hidden intent | Stipulated equal observation and different intent labels defeat an image-domain decoder. |
| A24 | One-step correspondence guarantees trace preservation | A later guard depends on a cue/resource prefix erased by the map. |
| A25 | Public fields guarantee private-state independence | Seed, filename or diagnostic string depends on a hidden context; full output differs. |
| A26 | Passing numerical constraints establishes authenticity | P6 passes its synthetic predicate while cultural and actual-performance evidence is absent. |

## 11. Optional interoperability with existing FRT

### 11.1 Actual source audit and limits

Nine potentially useful existing declarations were inspected at frozen SJ5 `85ca65e15ef01e195e8b8c946f4b8f3390d4dec3`. The eight relevant modules and their 19-file repository import closure have the same Git blobs in the nontruncated tree at accepted SR6 `320eee731b3a6f49681f3ec45c1b691ca5d0355a`. The common toolchain file is `leanprover/lean4:v4.36.0`, blob `00f848359b1cdaf7c12cd6b7acc5b4364752e154`.

This is **source identity and statement inspection**, not a fresh Lean build, transitive axiom audit, SR6 CI review or verified musical adapter. It does not import SR6 into SJ6. The public generic code already exists in this stack. No FRT declaration, import, dependency, theorem status or acceptance is changed.

| Module at the frozen SJ5/SR6 trees | Git blob SHA |
|---|---|
| `FRT/Core/Transition.lean` | `1754fb6c0ed75ddd093dea533a874c38884bff8b` |
| `FRT/Research/Consent.lean` | `caad01e61b9ff58a1ca923a04af06e205bb0e2cc` |
| `FRT/Research/Decentralized.lean` | `ff4735c48bae7cffec25f3106bde9765d8ed7209` |
| `FRT/Research/Policy.lean` | `2189067d36439e35aa0da093b77c34340cad8419` |
| `FRT/Research/PortableCapability.lean` | `924c5eff1c10419dfde3b83a3f9143be2a1800f4` |
| `FRT/Research/ProjectCapabilities.lean` | `a4adc1797ff338bb4d173734e052942662a6fb23` |
| `FRT/Research/Unified.lean` | `2ca090165ebb5fd84350e10f522d99483a622938` |
| `FRT/Theorems/Identifiability.lean` | `7e85629fe78270e037974bc1cd55e0d8610a0487` |

The other source-closure paths are `FRT/Dynamics/Path.lean`, `FRT/Epistemic/Knowledge.lean`, `FRT/Measurement/Partial.lean`, and `FRT/Research/{Counterfactual,EvaluatorDynamics,Evaluators,Integration,Preference,Stability,Viability,VoluntaryScheduling}.lean`. This comparison concerns repository source, not a rebuilt compiler/standard-library closure.

### 11.2 Reuse ledger with material hypotheses

Namespace abbreviations in this table: `RK = FRT.Continuation.RelationalKernel`, `Cap = FRT.Continuation.Capabilities`, `PC = FRT.Continuation.PortableCapability`. These abbreviations are documentary only.

| ID / exact declaration | Inspected statement and assumptions | Intended musical use and boundary |
|---|---|---|
| F01 `RK.uniform_iff_cellwise`, [Policy.lean](../../FRT/Research/Policy.lean) | `UniformOneStep` iff `CellwiseOneStep` for fixed deterministic kernel, observer, admissible sessions and goal. Both require nonempty admissibility; success is an allowed action followed by the goal. Reverse proof uses classical choice; no finite algorithm claimed. | Common successful next action in each observed cue cell. Centralized one-step result; no decentralized, multiround or perception guarantee. |
| F02 `RK.uniform_survives_observation_refinement`, same module | If `observe(coarse,s.world)=forget(observe(fine,s.world))` on all admissible s, compose an existing uniform policy with forget; same kernel/actions/goals. | Extra legitimately available information can emulate an old strategy. It does not authorize access or validate changed context/action meaning. |
| F03 `FRT.Continuation.local_conflict_A`, [Decentralized.lean](../../FRT/Research/Decentralized.lean) | Two possible worlds x,y with equal A-observation and `forall a b c, not(valid x a b and valid y a c)` imply no `LocalRealizable` separate deterministic policies. The latter includes nonempty possible worlds. | Precise obstruction for an uninformed role. Two-party simultaneous deterministic model; communication/memory/randomness need extensions. |
| F04 `Cap.all_goals_joint_iff`, [ProjectCapabilities.lean](../../FRT/Research/ProjectCapabilities.lean) | Decidable agent equality, complete finite covering list and nonempty reached profiles. Every family of individually attainable goals is jointly attainable iff reached profiles are closed under replacing one coordinate from another reached profile. | Identifies the strong hypothesis needed to assemble independent parts. Shared resources and phrase constraints usually defeat replacement closure; do not assume it. |
| F05 `RK.allowed_iff`, [Unified.lean](../../FRT/Research/Unified.lean) | `allowed=true` iff current `Permits` for required actors/scope, feasibility true and every required actor willing. `Permits` includes nonempty participation, active status and grants. | Optional actual-person interface. Required participants come from action specification; score roles alone are not people and musical feasibility is not willingness. |
| F06 `RK.replay_preserves_denial`, same module | Decidable actor/scope equality; initial grant false; `forall e in events, not(MatchingGrant who scope e)`; replay leaves the grant false. Matching is syntactic: a control grant with submitting actor and grant owner both who, and the same scope. Even an ineffective grant by an inactive actor can match syntactically. | Unrelated musical events cannot reauthorize a withdrawn scope. External authentication and voluntariness are assumptions; no race-condition or erasure theorem. |
| F07 `PC.runnable_after_revoke_iff`, [PortableCapability.lean](../../FRT/Research/PortableCapability.lean) | With fixed route/skills and decidable actor/scope equality, runnable after revoke iff runnable before and not(former participant is in route and route uses that scope). | Compare alternate routes after scoped withdrawal. Resource loss or changed competence/route needs separate state updates. |
| F08 `FRT.no_image_decoder`, [Identifiability.lean](../../FRT/Theorems/Identifiability.lean) | Histories h,k have identical observation but different targets; no function on the observation image recovers the target for all histories. Use admissible-history subtype when necessary. | A stipulated score/observation projection cannot identify omitted intent/context. No empirical claim of identical real audio or irrelevance of richer observations. |
| F09 `RK.no_unconditional_future_permission`, [Policy.lean](../../FRT/Research/Policy.lean) | If who belongs to the required actors of action a, with decidable actor/scope equality, not every future finite event list leaves a allowed. Witness: that actor's valid scope revocation. | Current participation never guarantees permission through arbitrary future control histories. A restricted model must include withdrawal if it claims to handle it. |

### 11.3 Concrete bridge obligations

No generic music transport theorem is claimed to have been found. `FRT/Core/Transition.lean` supplies prefix-sensitive `Dynamics`, `Trajectory` and `Dynamics.Admissible`. A proposed bridge must declare source musical state/action/event types and target types, with maps `phi` (state), `alpha` (joint action), `epsilon` (event), their induced chronological-prefix maps, and `beta` (observable record translation).

1. **Initial and step simulation:** source initial states map to target initial states; every source feasible action and step maps to target feasibility and step using the mapped complete prefix. Induction preserves finite valid prefixes. A finite witness alone cannot assert existence of an infinite valid trajectory.
2. **Observation commutation:** `observe_F(mappedHistory)=beta(observe_M(history))` on all relevant histories/observers. This prevents a bridge from manufacturing access to hidden source fields. Transition simulation alone does not establish it.
3. **Goal correspondence:** connect the exact target predicate, such as a declared arrival relation, to the FRT goal. “Cadence constraint holds” must not become “participants are satisfied” or “trust increased.” State preservation versus reflection explicitly.
4. **Authorization correspondence where actual people are in scope:** preserve actor identity, nonempty required sets, action scope, current grants and willingness, including supported control-event ordering. Synthetic instrumental role restrictions and human rights are separate fields.
5. **Loss/error contract:** declare supported events and fields; reject or visibly mark unsupported forms, unknown evidence, nonrepresentable timing/tuning, dropped history and absent cues. Include output metadata and failure behavior, not only rendered notes. One-way preservation is not injectivity, reflection or a round trip.

For a future FRT-driven soundtrack, use an explicitly authorized observation projection as the music controller's input. Private relationship state must not affect pitches, silence, seeds, timing, filenames or error messages unless that channel is expressly authorized by the relevant model. Equal complete authorized prefixes, public initial state, version and public seed must yield equal visible output under the deterministic design. Equality of only the last observation is inadequate for a stateful controller. No such renderer is built here.

F01/F02's actual observation function reads `observer` and `s.world`; it does not automatically read the separate `s.auth` ledger. If a policy needs a public permission cue, encode that explicitly in World and prove consistency with control updates, or separately audit a suitable session-reading interface. Do not expose the authorization ledger merely to make a policy succeed. Likewise, selecting a complete arrangement in §6 and taking one successful kernel action in F01 are different interfaces: the action/goal encoding and any multiround completion claim require their own correspondence.

Later reuse requires the actual chosen declarations' full statements, source pins, compatible toolchain, selected build and transitive axiom/trust audit, explicit bridge proofs and independent fixtures. The source match to SR6 does not certify these missing obligations, human-domain validity or cultural authenticity. Standalone FTSJM remains possible without an FRT runtime dependency.

## 12. Future evidence protocol and proportionate gates

### 12.1 Documentation gate for SJ6

Required now: exact accepted base and recorded acceptance; separate scoped draft; source/access/rights ledger; all requested musical concepts addressed; concrete primitive semantics and quantifiers; nonempty restricted witness and rejected alternatives; complete conditional theorem candidates; actual bounded diagnostics separated from proof; precise FRT reuse/bridge boundaries; material adversarial review; explicit limitations and stage recommendation. Check documentation links, exact remote tree/content, unchanged accepted blobs and branch refs. Update only the documentation indexes that point to this proposal.

No new implementation means no claim that a new Lean library, renderer or cultural classifier passed tests. Existing auto-triggered CI can be reported at the actual final head without changing or weakening it. Unrelated historical product suites are not transformed into a new SJ6 mathematical gate, and a green badge would not prove this document's candidate theorems. Do not rerun broad unrelated suites merely to manufacture volume of evidence. Any demonstrated task-relevant failure still needs investigation.

Separate assistant source, mathematical and interoperability reviews improve error detection, but remain model-based reviews. They do not satisfy a qualified karawitan practitioner, linguist, performer, independent academic referee or machine-proof obligation. Owner acceptance may accept these disclosed documentation limitations without pretending those external claims have been validated.

### 12.2 Before a cultural or actual-performance claim

Select one bounded real use case with declared region/style, ensemble, piece/version/section and purpose. Obtain lawful source access and a qualified practitioner interpretation of the actual choices at issue. Record disagreements and alternate versions. Measure or otherwise support the selected ensemble's tuning labels/registers and relevant uncertainty before claiming acoustic tuning conformity. Validate the actual lyric dialect/phonetic/candidate annotations and singer-specific realization before extending P4/P5's synthetic result to real singing. These inherited obligations are not waived by SJ6.

For interaction claims, annotate only consented or licensed material: reference pulse convention, section boundaries, attacks versus continuations, designated arrival feature, cue emission/delivery evidence, performer/role mapping and uncertainty. Distinguish missing observations from silence and failed detection from absence. Blind a targeted second annotation/adjudication when a material timing or interpretation disagreement affects the conclusion. Avoid a quota of arbitrary corpus size or performers; choose evidence sufficient for the specific claim.

Falsifiable comparisons can include: whether a specified contextual joint rule excludes a practitioner-rejected mix of individually acceptable variants; whether cue availability before a fixed decision point changes which modeled policies are possible; and whether a stated timing window predicts a selected feature within measured uncertainty. Keep source annotation and evaluation examples separate where a predictive claim is made. Compare a balungan-only generator, a profile-constrained central planner and an observation-constrained planner on declared errors and retained alternatives. Report null or contrary outcomes and limit conclusions to the studied setting.

Rasa, artistic preference, intelligibility, solemnity and sacredness need distinct operationalizations and cannot be substituted for one another. P6 supplies no participant outcome, calibrated acoustic masking model, medical suitability or real interpersonal measurement. No experiment, recruitment, recordings or paid generation is undertaken in SJ6.

### 12.3 Possible next stage: a small SJ7 certificate implementation

After owner acceptance of the final SJ6 commit and separate authorization, the proportionate next step is a finite symbolic certificate slice: exact occurrence IDs and rational times; declared cycles/markers and attack identity; explicit finite role alternatives; resource and joint-variant constraints; independently specified checker semantics; P6 and the relevant negative fixtures; and transparent objective/tie behavior. Preserve the inherited scoped vocal projection. Prove the adopted obligations in pinned Lean 4.36.0 and audit their actual dependencies without inventing unsupported axioms.

A concrete acceptance target would include KAR01/02/05/06/07/11/12/14/22/23/24 as needed by that chosen slice, independently derived finite reference calculations and material mutation controls. The exact implementation scope should state which roots are adopted; it should not declare all 24 complete merely because the simplest checker builds. KAR09's timing solver, KAR10's propagation optimization, distributed-policy execution, external adapters and a renderer remain optional until specifically needed. If an FRT adapter is adopted, its correspondence and trust gates become required for that claim.

SJ8 remains the place for actual chosen adapter field correspondence, unsupported/loss behavior and round-trip tests. SJ9 remains empirical/domain evaluation. SJ10 remains original artistic production and listening/performer review. No upgrade from synthetic to authentic claims is automatic at any stage, and no implementation or expenditure is authorized by this roadmap text.

### 12.4 Adversarial review dispositions

Separate assistant reviewers read the assembled draft for source/cultural scope, mathematics/P6 and actual FRT correspondence. They reported the following bounded findings; the listed repairs are incorporated in this document. Their reviews are distinct assistant passes within this task, not independent human or external peer review.

| Finding | Repair and resulting boundary |
|---|---|
| A total order and finite context set alone do not give an executable selector over arbitrary choices. | §6 and KAR15 state finite exhaustive choice enumeration, decidable membership/equality, one commitment point and a fixed context set; multistep control needs separate semantics. |
| Resource terminal/load claims need explicit bounds and union semantics. | §5.5 gives positive components inside the resource horizon, set-union membership counted once, half-open cell capacities and separate point/batch checks. |
| P6 resource capacities alone did not specify sounding-event demands. | §9.3 assigns every nonzero demand explicitly, including the shared E0/E1 resource and zero incidences; §9.2 states attack status for every pitched segment. |
| A new ensemble can change the context of an inherited vocal plan. | §9.3 and KAR22 reconstruct the original IDs, horizon, profile and evidence snapshot; no new contextual capability claim follows. |
| FRT denial preservation excludes syntactically matching grants, not only effective grants. | F06 states the actual `MatchingGrant` hypothesis, including inactive-actor distinction. |
| FRT policy observation does not automatically read the authorization ledger. | §11.3 requires explicit public permission cues or another separately audited interface, and distinguishes plan commitment from one-step action success. |
| Finite arbitrary cyclic preference can lack a nondominated element. | §7.1 restricts the Pareto argument to ordered-coordinate dominance or another acyclic relation. |
| Source-copy wording could accidentally certify the entire historical repository. | §2 limits the statement to this SJ6 change. P6 is described as a hand-checked witness with bounded arithmetic, not a machine proof. |

The source review found no remaining blocking cultural/source overclaim within the documented scope. The mathematics and interoperability reviewers read back the repaired clauses and closed their findings with no remaining material issue within their stated scopes. Readiness remains relative to the repaired assumptions; later implementation must still establish its actual proofs and independent checker correspondence. K11's direct article HTML was successfully inspected by the primary reviewer despite an earlier assistant retrieval challenge. No external expert approval is claimed.

## 13. ADR-FTSJM-007 and recommendation

**Decision proposed:** use a finite relational arrangement core with explicit role domains and independently defined joint constraints; preserve evidence and contextual alternatives; separate structural anchors from sound times; retain contextual tuning/pathet and a multidimensional irama interface; and treat observation-based coordination as a distinct, optionally modeled problem. Reuse established arithmetic, constraint and FRT results only through their actual assumptions and later checked interfaces. Keep the core independent of a renderer, corpus, external music package or paid generator.

**Recommendation: advance to a narrowly scoped SJ7 finite-certificate implementation only after explicit owner acceptance of the final SJ6 documentation commit and separate implementation authorization.** The design now has a nonempty joint example, failure cases and a bounded proof target. More speculative musical breadth would add less value than checking that small core. Stay at SJ6 if review identifies a material flaw in these interfaces or if the next goal is an authentic playable arrangement: that latter goal first needs the targeted practitioner, linguistic, tuning and performance evidence described above.

This recommendation does not grant SJ6 owner acceptance, human expert approval, verified interoperability or permission to implement. All accepted FTSJM/FRT branches remain fixed; no merge, deployment, implementation, voice cloning or Suno expenditure is part of this change.

## References

Source IDs in the ledger and discussion link to the inspected primary texts. The ledger records access depth and claim limits; a linked paper is not an adopted dependency or permission to reuse its underlying data.

[K01]: https://sumarsam.faculty.wesleyan.edu/files/2023/01/1_Introduction_to_Javanese_Gamelan.pdf
[K02]: https://sumarsam.faculty.wesleyan.edu/files/2023/01/2_Theorizing_About_Music.pdf
[K03]: https://sumarsam.faculty.wesleyan.edu/files/2023/01/4_Temporal_and_Density_Flow.pdf
[K04]: https://ethnomusikologie.kug.ac.at/fileadmin/03_Microsites/01_Kuenstlerisch_wissenschaftliche_Einheiten/01_Institute/Institut_13_Ethnomusikologie/01_Institut/Insitutsreihe/FullPub/GBE22_gesamt.pdf
[K05]: https://jurnal.isi-ska.ac.id/index.php/keteg/article/download/4447/pdf
[K06]: https://jurnal.isi-ska.ac.id/index.php/keteg/article/download/4414/pdf/13049
[K07]: https://jurnal.isbi.ac.id/index.php/panggung/article/download/36/39/72
[K08]: https://repository.isi-ska.ac.id/4796/1/Aris%20Setiawan.pdf
[K09]: https://journal.isi.ac.id/index.php/invensi/article/download/5275/2410/0
[K10]: https://ethnomusikologie.kug.ac.at/fileadmin/03_Microsites/01_Kuenstlerisch_wissenschaftliche_Einheiten/01_Institute/Institut_13_Ethnomusikologie/01_Institut/Insitutsreihe/FullPub/GBE22_gesamt.pdf
[K11]: https://pmc.ncbi.nlm.nih.gov/articles/PMC10885543/
[K12]: https://wesomeka.wesleyan.edu/vim2/collections/show/1
[M01]: https://doi.org/10.1016/0004-3702(91)90006-6
[M02]: https://www.cs.cmu.edu/~arielpro/mfai_papers/jacm82.pdf
