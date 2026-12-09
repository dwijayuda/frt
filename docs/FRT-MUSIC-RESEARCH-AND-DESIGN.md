# FRT Relational Music Program
## Mathematical composition, expressive orchestration, and six complementary research and production tracks

**Design revision:** 0.1 | **Date:** 2026-12-10 | **Status:** research/design proposal; owner review required  
**Scope:** FRT as a whole, not a Worlds-only soundtrack. No software, theory, stage, or asset-import changes are authorized by this document.

## 1. Executive decision and baseline

Develop a coherent musical language in which voices can retain their identity, initiate actions, interact asymmetrically, respond or abstain, form and end relationships, transform themselves, and continue independently. Combine mathematical construction of material with human-readable, idiomatic orchestration. A formal process generates candidates and traceable musical constraints; a composer shapes phrase, pacing, color, and expressive form. Neither an attractive result nor a correct implementation is evidence that FRT predicts human relationships.

Six tracks share this language, but their deliverables and evidentiary standards differ:

| ID | Program | Purpose | First production target |
|---|---|---|---|
| M1 | FRT Symphony: Becoming and Remaining | Foreground concert work | Five movements, about 32 minutes |
| M2 | Relational Music Engine (RME) | Transparent, repeatable multi-agent composition | Four-voice offline generator, three 2–4 minute études |
| M3 | FRT Ambient Collection: Rooms for Thought | Optional reading and reflection | Six instrumental tracks, about 36 minutes |
| M4 | FRT Worlds Adaptive Soundtrack: A Town of Many Lives | Nonintrusive, optional interactive score | Six modular cue families plus transition kit |
| M5 | FRT Vocal Album: Still Our Own | Human-readable poetry and song | Eight original songs, about 29 minutes |
| M6 | Mathematical Sonification: Hearing the Model | Auditory representation of declared model features | Eight reproducible paired demonstrations |

M1/M3/M5 can exist without Worlds or a live engine; M2 uses its own synthetic music state; M6 reads explicitly versioned synthetic or published formal data and does not depend on gameplay. M4 is a downstream optional product consumer. No new audio gate is imposed on scientific SR acceptance, existing Lean proofs, R/F/S/E/V evidence, or headless semantic adapters. A sonification experiment cannot replace original FRT tests, empirical evaluation, or proofs.

### Repository grounding (read at pinned revisions)

- Main: [9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92](https://github.com/dwijayuda/frt/commit/9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92), [mathematical specification](https://github.com/dwijayuda/frt/blob/9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92/docs/SPECIFICATION.md). Distinguishes observation fibers, admissible histories, latent versus observed state, directed relations, individual preferences, authorization, and abstention. Neither observation nor compatibility implies consent.
- [SR5 PR #38](https://github.com/dwijayuda/frt/pull/38), head observed da163396f73c2e258f148bef5400f6c9df801708; [SR5 report](https://github.com/dwijayuda/frt/blob/da163396f73c2e258f148bef5400f6c9df801708/docs/FRT-SR5-REPORT.md). The report motivates distinct lifecycle, role, duty, permission and material-project channels, optional exclusivity, and independent growth. This design does not re-adjudicate that PR's acceptance or attest to specific Lean declarations. Any later scientific mapping must pin source and verify exact field semantics, assumptions and correspondence.
- [Worlds README](https://github.com/dwijayuda/frt/blob/9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92/worlds/README.md): Living Town, multiple models, calendar/replay, public versus private perspectives, browser/offline builds; documented Stage 3.5b hosted ceiling 12 MB and cold-transfer ceiling 3 MB. Treat these as constraints, not as permission to change the existing budget.
- [Voices in Relation PR #45](https://github.com/dwijayuda/frt/pull/45), head observed d92270727ea8ff995a293fc4d4080b0e6f045094; [prior design](https://github.com/dwijayuda/frt/blob/d92270727ea8ff995a293fc4d4080b0e6f045094/media/audio/voices-in-relation/docs/FRT-Audio-Research-and-Design.md). It retains D5–F-sharp5–E5–A4, quarter, quarter, eighth, dotted quarter. Principal chamber arrangement: flute, piano, viola, cello, 56 measures. Nine editions include Each a Voice, The Social Field, Continuity and Change, Space for Thought, FRT Signature, Open Horizon, A Shared Question and solo piano. The PR reports 13 of 95 original files byte-verified on the branch, remaining import/LFS and owner licensing/playback review pending. Preserve original scores and provenance; do not claim a completed archive, reimport, alter, merge, or depend on it for this design.
- [Licensing](https://github.com/dwijayuda/frt/blob/9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92/LICENSING.md): Apache-2.0 software, CC BY 4.0 original prose, third-party rights separate. Music, samples, recordings, and vocal performer rights require their own explicit decisions.

## 2. Research synthesis and design selection

Method: targeted literature search and comparison of indexed primary abstracts, publisher records, author/institutional materials and technical documentation, retrieved 2026-12-10. References [R1–R16] below specify access depth and applicability. This is a focused research/design review, not an exhaustive systematic review, replication, full-score analysis, or novelty proof. No copyrighted recordings, scores or long text passages were imported. The previous audio design supplies additional relevant references and historical decisions. Research questions and unresolved access gaps are made explicit.

| Evidence/method | Design implication | Limitation/alternative |
|---|---|---|
| Xenakis's stochastic procedures and formalized music [R1] | Generate constrained distributions for textures, duration, entrances; keep seed and probability law. Curate outputs rather than treating numbers as finished music. | A stochastic cloud is not a relationship model; a purely statistical texture obscures individual voices. |
| Tymoczko's chord geometry [R2] | Optimize actual voice-leading movement while retaining identity labels and allowing independent lines. | An unordered chord quotient can erase who plays what; our fixed-label metric is a simpler, explicitly different construction. |
| Lerdahl and Jackendoff [R3] | Phrase/grouping hierarchy; separate note, motive, period, section and movement. | Western tonal framework, not a universal grammar or an empirical FRT result. |
| Toussaint's Euclidean rhythm family [R4] | Evenly distributed rhythmic cells with independent phases and rotation; contrast sustained and interlocking lines. | Similar mathematical patterns occur in specific traditions; not permission to copy cultural material or represent all world music. |
| Lewis's Voyager and music-generation survey [R5–R6] | Each musical agent can initiate independently as well as respond. Shared structure need not mean obedience. | Prior art exists: do not claim invention of relational or multi-agent music. Respect Voyager's particular African-American improvisational context. |
| Sonification Handbook and task-oriented sonification [R7–R8] | Define mapping and units, repeatability, comparison tasks, legend and perceptual evaluation; separate analytical from expressive rendering. | Audible or enjoyable does not imply decodable, unbiased, or scientifically useful. |
| Juslin/Västfjäll and McDermott et al. [R9–R10] | Offer multiple expressive outcomes and avoid universal moral/emotional labels for intervals or harmony. | Mechanisms and listener response depend on context, experience and culture. |
| Reading and multimedia learning [R11–R12] | Default silence for proofs and explanations; optional sparse instrumental accompaniment, no vocal bed under dense text. | Tasks and samples do not establish improved mathematical concentration. |
| Soundtrack framing experiments [R13] | Treat music as a possible intervention in interpretation; matched cues or silence for controlled comparisons. | Study tracks differ in several musical dimensions; no simple isolated mapping from sound to judgment. |
| Web Audio, WCAG, MusicXML and loudness standards [R14–R16] | Portable rendering, opt-in audio, independent stop, editable notation, measured loudness. | Standards are format/interface guidance, not proof of usability or universal mastering settings. |

### Competing architectures

| Alternative | Benefits | Cost/risk | Decision |
|---|---|---|---|
| Hand-composed only | Rich expression, easy editorial control | No repeatable mapping, costly variants | Use for curation and vocal phrasing, not sole research engine |
| Markov/stochastic only | Easy seeded variation | Drift, repetitive local texture, weak long-term form | Use bounded, transparent proposals |
| Global harmony optimizer only | Strong vertical consistency | Erases individual agency and may force response | Never permit optimizer to override hard boundaries |
| Multi-agent rules plus constrained search | Explicit independent intentions, traceable interactions and transformations | More state, test burden | Core approach |
| End-to-end generative audio | Fast timbral demos and vocal exploration | Opaque note mapping, licensing and editability uncertainty | Optional reference mockups, never canonical scientific renderer |
| Strict parameter sonification only | Clear experimental legend and controlled differences | Can sound repetitive or unpleasant | Separate analytical mode; not required to be symphonic |

Primary aesthetic: original modern chamber/neoclassical orchestral music, contrapuntal, lyrical, occasional metric asymmetry and restrained electronics. Western 12-tone equal temperament for the first interoperable prototype, not a claim of universality. Investigate alternate tuning and Indonesian collaboration in a later opt-in track with cultural review and attribution; no imitation of a living artist or appropriation of a traditional practice as mere decoration.

## 3. Mathematical composition specification (proposal)

### 3.1 Separate model state, rendering state, and intent

Let a finite musical ensemble V = {1,...,n} have stable IDs. At symbolic step t, define:

- X_i(t): personal motif, local register, phrase position, local memory, local seed/counter, independent rhythm and allowed actions.
- R_ij(t): directed musical influence weight w_ij in [0,1], distinct from reverse influence; optionally an edge type and validity interval. This is a composition variable, not inferred interpersonal trust.
- B_ij^s(t): a Boolean grant for voice i to perform a **tagged imitation/call/answer action** involving j in scope s. Unknown, expired or missing means not granted. A grant is not required merely to make simultaneous unrelated notes.
- E(t): shared musical context, such as harmonic palette, meter, density and instrumentation availability.
- O_i(t): the musical events actually published to voice i by the observation adapter. A separate analytical renderer may use a declared public record O(t), or explicitly labeled synthetic omniscient data with independent access control.

Individual voice, directed relationship, shared context and observation are separate ports. No latent psychological state is deduced from a musical event. Do not conflate an inactive edge with a rest, permission with obligation, silence with rejection, a major chord with wellbeing, or a partnership with a permanent binary pair.

A musical event is (voiceId, startTick, durationTicks, pitch or rest, velocity, articulation, provenance, scopeTag). Fixed PPQ = 480, integer ticks and rational tempo changes. Stable ordering by (tick, sequence, voiceId, eventId); note-offs before same-pitch note-ons on the same MIDI channel. Pitches are sounding MIDI integers for v0.1. Keep notated spelling, transposition and articulation separately. Use canonical UTF-8 JSON with sorted keys, explicitly ordered arrays and no floating-point-dependent random decisions.

### 3.2 Theme grammar and original composition study

Retain the existing FRT seed A as a quotation of the project's own motif, subject to confirming rights:

A = [74, 78, 76, 69] = D5, F-sharp5, E5, A4. Durations in quarter-note units = [1,1,1/2,3/2], total 4. Directed intervals = [+4,-2,-7].

Operations on a motif with pitches p_k and durations d_k:

- T_c: transpose every pitch by c semitones; preserve directed intervals, rhythm and identity tag.
- I_a: invert about fixed axis a, p'_k = 2a - p_k; reverse interval signs; range-check or reject rather than silently folding.
- R: reverse pitches AND associated durations; not the same as retrograde pitches over unchanged rhythm.
- A_q: multiply all durations by positive rational q; schedule only when tick resolution is exact or use an explicitly versioned quantizer.
- F: fragment a declared contiguous subsequence; provenance tracks the parent and indices.
- Delta: constrained deformation; substitute one or more intervals within authored bounds, do not mislabel as exact transposition.
- Q: independent authored motif, rest or continuation; not derived from another voice.

First original development seed B = [57,60,62,64] (A3,C4,D4,E4), durations [3/2,1/2,1,1], ascending minor-third then steps. C = [67,65,62,64] (G4,F4,D4,E4), durations [1/2,1/2,1,2]. B and C are proposed new material; neither is a fixed human personality or gender. Recombine in different keys, instruments and contexts.

Worked symbolic 8-bar chamber sketch at 4/4, quarter = 72. Each entry fills four quarter beats; numbers below are MIDI pitches. This is a composition study, not an engraved or auditioned score.

| Bar | Flute | Viola (alto, sounding) | Cello (sounding) | Relation/texture |
|---|---|---|---|---|
| 1 | A | whole rest | D3 whole (50) | one voice begins; cello independent pedal |
| 2 | A minus 2 (72,76,74,67) | B | A2 whole (45) | independent counter-motif |
| 3 | rest | T_2(B) | D3 half, E3 half (50,52) | viola leads without response |
| 4 | C at original register | T_12(B) (69,72,74,76), same rhythm | G2 half, D3 half (43,50) | overlapping unequal phrases; optional register revision for viola |
| 5 | I_74(A) (74,70,72,79) | whole rest | B minus 12 (45,48,50,52), same rhythm | transformed motif and separate bass initiative |
| 6 | D5 half, E5 half (74,76) | C minus 12 (55,53,50,52) | A2 whole (45) | bounded registral response |
| 7 | whole rest | A minus 12 (62,66,64,57), same rhythm | G2 half, A2 half (43,45) | flute leaves space; no lost identity |
| 8 | E5 whole (76) | D4 whole (62) | D3 whole (50) | open D/add9 sonority, not imposed moral resolution |

The study uses original material plus the existing FRT motif; every bar's duration is specified, though simultaneous sonorities are deliberately not claimed to be fully polished. Piano optional: restrained single-note or dyadic support in unused space, not compulsory block chords. Before production, verify ranges, balance and intentional treatment of exposed clashes; render and revise. The sketch is not an assertion that any relational rule was observed in real people.

### 3.3 Rhythm, harmony and orchestration

Define a reproducible evenly distributed pulse pattern E(k,n)[r] = floor((r+1)k/n) - floor(rk/n), for n > 0, 0 <= k <= n, r = 0,...,n-1. This mechanical-word form has exactly k onsets by telescoping. Rotation produces alternative phases; do not claim equality to every convention of the Bjorklund algorithm without checking rotation. Example E(3,8) = [0,0,1,0,0,1,0,1]; E(5,8) = [0,1,0,1,1,0,1,1]. Select an onset pattern, assign explicit note lengths/rests, and permit agent-specific phase. Different phase does not imply conflict.

For the active voices with defined prior pitch p_i and proposed next pitch q_i, use a fixed-identity cost C_VL = sum_i |q_i - p_i|. Entering/resting voices are excluded from this term and handled with explicit entry/exit costs. Do not optimize by matching arbitrary permutations of voices unless the intended invariant is explicitly unlabeled. Example: old [62,69,76], candidate [64,67,74] cost 6; [67,74,62] cost 24, although the new pitch multisets coincide. Timbre and register retain voice assignment. This is a simple labeled distance, inspired by [R2], not Tymoczko's full orbifold model.

For candidate notes or phrases q = (q_1,...,q_n), minimize a versioned nonnegative integer cost over the feasible set:

J(q) = a C_VL + b C_range + c C_density + d C_phrase + e C_motif + f C_context.

- C_range: soft distance to preferred tessitura, with playable hard ranges separately enforced.
- C_density: distance from authored target activity (not a social health measure).
- C_phrase: penalty for breaking planned breath, cadence or phrase grouping.
- C_motif: edit cost from the voice's own intended material; tag transformations.
- C_context: penalties for authored interval/sonority, rhythmic or cross-voice texture choices. Dissonances can be intended; never require all voices to agree.
- Start with weights (a,b,c,d,e,f) = (2,1,2,3,4,2), all arbitrary artistic defaults; compare against equal-weight, no-interaction and hand-composed baselines. Keep the term units and per-term caps in the profile; normalize or rescale by declared rational factors before comparing distinct terms.

Hard feasibility: instrument ranges, positive duration, no unapproved tagged responses, fixed score/agent boundaries, channel polyphony, no note outside arrangement timeline, independent rest always available in normal generative modes. If a composed passage mandates a note, choose from its lawful alternatives or fail the phrase explicitly; do not silently force an unauthorized response. Bounds for candidate count and computation are performance limits, not proofs of optimality.

At a phrase boundary, sample proposal transforms from nonnegative integer weights with positive total. Select by cumulative integer intervals using a pinned PRNG and unbiased bounded integer draw. Weight of optional interaction may depend on directed edge and observed event, only if the grant and scope are valid. A zero edge weight suppresses the corresponding interaction proposal, not all independent music. For example P(response candidate) can be w_ij * alpha as a rational proposal probability with 0 <= alpha <= 1; response remains optional and may be infeasible. Do not treat a musical proposal rate as a behavioral parameter. Use a deterministic tie-break ordered by candidate ID. Exhaustively solve small fixtures; for longer pieces use bounded beam search and report non-optimality.

### 3.4 Hierarchical expressive orchestration

Compose on five time scales: note (articulation), bar (rhythm), phrase (breath and direction), section (texture and key), movement (narrative). The algorithm proposes and records; a separate arranger refines dynamics, divisi, balance, articulation and intentional deviations; record source event IDs and edit log. Humanizable performance variation is seeded, bounded, and separate from score timing. Never apply expressive edits to analytical mappings silently.

Proposed orchestral palette: 2 flutes (one doubling piccolo only when needed), 2 oboes, 2 clarinets, 2 bassoons, 4 horns, 2 trumpets, 2 trombones plus bass trombone, timpani, two percussionists (suspended cymbal, triangle, bass drum, vibraphone as feasible), harp or piano, strings (Vln I/II, Vla, Vc, Cb). Chamber reduction: flute, clarinet, violin, viola, cello, piano. Use the existing quartet as an even smaller optional reduction.

Practical arrangement guidelines: lead motives should be heard, not buried by dense tutti; leave breathing rests for winds, allow harp pedal changes or substitute piano, consider double-stop feasibility and bowing, manage brass fatigue; percussion changes need preparation time; check transposing parts and sounding pitch; avoid piano reductions exceeding hand span. Initial conservative sounding registers for solo flute C4–A6, violin G3–E6, viola C3–E5, cello C2–G4; these are prototype working ranges, not absolute instrument limits. Expand only after musician review. Spread high-density harmony by register; provide rests and dynamic shapes; don't rely on constant mechanical grids. Orchestral color is chosen for expression and legibility, not assigned moral value.

### 3.5 Concrete mathematical research questions

- MQ1: Can stable labeled musical voices survive graph rewiring without erasing their individual motives? Compare motif identity/edit-distance distributions before/after.
- MQ2: Can optional reciprocal interaction increase recognizable thematic exchange without suppressing independent proposals? Compare directed-tag counts and independent action rates across matched seeds; don't imply human reciprocity.
- MQ3: Can locally feasible proposals produce coherent ensemble phrases under sparse global constraints? Compare exhaustive search small cases, beam search, and independent baseline; report failure and runtime.
- MQ4: What information does the audio mapping preserve or lose under observation equivalence? Prove or refute specific finite symbolic claims; run decoder and listening tasks separately.
- MQ5: Which expressive arrangement decisions preserve or obscure the underlying structure? A/B review symbolic and curated scores.
- MQ6: What degree of adaptive audio framing biases interpretation of an ambiguous scenario? Treat music as an experimental variable; separate future research ethics and preregistration.

Potential *new* mathematical obligations are local to the music specification; none asserted as existing FRT theorems. For finite fixed labels, C_VL is a metric on complete equal-dimensional pitch tuples, by per-coordinate absolute distance. Transposition preserves interval differences when within range. E(k,n) onset count is k by telescoping. A deterministic renderer with the same canonical observation record, context, mapping version and seed must emit identical symbolic events by construction if it cannot access hidden state; induction over a sequence of identical inputs and internal initial state is the proof strategy. These elementary facts do not establish aesthetic quality or empirical human validity. Verify any eventual formal claims independently; no Lean work needed for first artistic prototypes.

## 4. M1 — FRT Symphony: Becoming and Remaining

Concert foreground listening, roughly 32 minutes, original five-movement narrative. Not a universal sequence for relationships; alternative orders and cycles are possible. The separation movement is not obligatory catastrophe, and the closing movement need not reconcile any pair.

| Movement | Duration target / principal tempo and meter | Form and mathematical material | Orchestration and dramatic arc |
|---|---|---|---|
| I. Before the Meeting | 5:30; 4/4, q=72, approx. 99 bars at constant tempo | Two independent themes (A and B), exposition of labeled voices; no initial coupling | Solo cello, flute, piano/harp; strings enter by phrases, woodwinds present separate agency; quiet but not lonely by definition |
| II. The Encounter | 6:00; 6/8, dotted q=80, approx. 240 bars | Asymmetric call/response, voluntary imitation; rotated E(3,8) and E(5,8) as two-bar subdivisions | Clarinets, violas, pizzicato strings, light mallets; scherzando, playful contrapuntal exchange, answer may be absent |
| III. What We Build | 8:00; 4/4, q=80, approx. 160 bars | Development, directed network motifs, harmonic fields, independent projects; transformation Delta and augmentation | Full strings, winds and warm horns; a broad shared-theme climax, quieter parallel individual projects, no forced unison |
| IV. Changing Distances | 6:30; 3/4, q=66, approx. 143 bars | Inversions, interrupted phrases, withdrawn tagged links, preserved duties/independent lines; two possible endings explored in separate sketches | Bassoon, solo viola, muted strings; transparent and sometimes bright, deliberate rests, no villain cue, independent line remains |
| V. Open Horizons | 6:00; 4/4, q=76, approx. 114 bars | Recapitulation by transformed themes, multiple valid relations and new ideas; separate cadential arrivals | Gradual re-orchestration, chamber solo returns, restrained tutti; closing open D-centered sonority with different independent parts |

Bar estimates ignore tempo changes and pauses; production score sets exact duration by tempo map, pickups, fermatas and release tails. Movement II pulse construction uses an eight-slot grid over a declared two-bar 6/8 span (12 eighths); each slot is 3 sixteenths, so alignment is exact and may cross dotted-quarter accents. Do not accidentally use eight eighths in 6/8. Treat as a deliberate cross-rhythm, with simpler alternative for performer comfort.

Large-scale thematic plan: A introduced alone, B develops independently, C represents a third color not a third fixed person, shared motive fragments recombine in III, IV changes who can answer whom while a separate pedal remains, V lets several recognizable threads end on their own terms. Harmonic plan D-centered with modal mixture, related G/A regions, contrasting C/F colors and planned return; not five labels for five emotional states. Map section dynamics from p to f with room for breath and at most a few peaks.

Deliverables: movement sketches (short score and piano reduction), complete conductor's MSCZ/MusicXML and PDF, transposed part PDFs, MIDI, tempo map, composition JSON and edits, orchestral reference audio, stems, mastering/rights/provenance notes. First approve 8-bar study and 90–120 second orchestral miniature; only then write Movement I full, then the cycle. A chamber performance is an acceptable artistic milestone; a sampled mockup is not a real orchestra recording. Musical review: phrase coherence, distinctive voices, intentional dramatic arc, playability, and original character. Do not impose proof or listening-study requirements on ordinary composition.

## 5. M2 — Relational Music Engine

### 5.1 Reference architecture and boundary

Offline-first Python 3.12 reference generator, no new dependency in existing Lean or Worlds builds. Standard-library integers/rationals/JSON for reference, optional pinned exporters/renderers in isolated environments. Candidate optional interactive TypeScript port after parity and owner approval. Reuse canonical FRT fixtures only through explicit read-only adapters; the engine's artistic graph is NOT the FRT state machine.

Flow: synthetic score scenario + profile + seed -> schema validation -> observation projection -> ordered control update -> local proposals -> hard filter -> deterministic orchestration search -> event journal -> canonical score -> MusicXML/MIDI export -> optional renderer -> manifest. Diagnostic output shows why a proposal was accepted/rejected; public mode only exposes permitted input/provenance. No private user/participant data, private relationship assessment, or writeback to FRT.

Suggested future tree (not created here):
~~~
media/audio/relational-music/
  profiles/       # musical palettes, constraints, explicit versions
  scenarios/      # synthetic source graphs and public observation fixtures
  engine/         # pure reference, adapters, exporters, CLI
  tests/          # unit, property, exhaustive and mutation fixtures
  studies/        # generated and curated scores with manifests
  symphony/ ambient/ vocal/ sonification/
  licenses/       # asset-specific rights and third-party notices
~~~
Worlds integration would be a separate PR in its product branch, not an imported package required by the engine.

### 5.2 Scheduling and rules

Each phrase step uses a frozen prior-state snapshot; serialize control updates by (tick, priority, seq), revocation/closure before new tagged actions at equal ticks under declared ordering. Consume a grant only for its specific current scope; prevent stale proposal resurrection. Existing independent obligations/voices may continue when an edge closes; no reformation of a closed musical episode ID. Reopening uses a fresh ID and fresh grants. Multiple independent relation layers allowed. These are music rules motivated by FRT distinctions; no source correspondence claim until verified.

Pseudocode (design, not executed):
~~~
validate(profile, scenario, seed)
for tick in declared_phrase_boundaries:
    state = apply_ordered_control_events(state, tick)
    snapshot = freeze(state)
    for voice in sorted_ids:
        obs = project(snapshot, voice)
        candidates[voice] = propose_independent(voice, obs, seed_stream)
        candidates[voice] += propose_optional_responses(voice, obs, seed_stream)
        candidates[voice] += [rest_candidate]
        candidates[voice] = hard_filter(candidates[voice], snapshot)
    q = bounded_search(candidates, profile, deterministic_ties=True)
    recheck_current_scopes(q, state)
    if no feasible selection: report failure or explicit all-rest fallback
    else: commit_music_events_only(q); update_local_musical_memory()
export_canonical_event_log_and_manifest()
~~~
No asynchronous mutation between recheck and commit in the offline version. Recheck failure must discard stale tagged action before rendering. Live implementation later needs explicit queue cancellation and concurrency tests. Rest means not sounding, not ending a relation.

Random reproducibility: derive per-voice streams from SHA-256 of canonical (algorithm version, root seed, stable voice ID, counter/domain tag), use a specified rejection-sampling integer method and pin the implementation. Do not rely on dictionary order, process hash, system clock or implicit RNG. A seed does not guarantee identical rendered PCM across engines/versions; canonical event identity and pinned-renderer PCM identity are separate claims.

### 5.3 First studies and experiments

- Étude 1, **Independent Beginnings**: four voices, no edges, distinct rhythmic phases, 2 minutes.
- Étude 2, **A Dialogue Without Obligation**: A->B only, then bilateral optional influence, matched-seed branch, 3 minutes.
- Étude 3, **The Unclosed Horizon**: two overlapping scopes, one withdrawal and an independently continuing third line, 3–4 minutes.
- Compare four seeds during development; evaluation proposal 32 fixed seeds per scenario, hold out 8 additional predeclared seeds for regression. Compare all-rest fallback frequency, motif deviation, unapproved tags, range violations, proposal/response and independent counts, density, runtime and deterministic hashes. Never optimize the evaluation by discarding unattractive failures; curate album selections separately.
- Exact toy oracle: two voices, three proposals each (rest, independent, tagged response), enumerate all 9 combinations per state; expand all grant masks, absent/unknown scopes, stale IDs, one- and two-direction edges, simultaneous closure/reproposal, no candidates other than rest, tied costs. Independent reference enumerates allowable set directly, not by importing production filter. Mutations: invert grant, ignore expiry, symmetrize edge, force reciprocity, replace stable label with pitch sort, consume private field, reuse stale ID, nondeterministic tie, delete rest, bypass recheck. A mutation must be detected by named tests. Do not claim coverage of arbitrary ensembles.
- Proposed engineering targets for offline MVP: 4 voices, <=16 candidates per voice/phrase, 120 phrase steps in <=10 s on a recorded reference machine; fixed beam width if needed. Report machine, exact command, median/p95 over repeated seeds and quality tradeoff, not an invented result. Use deterministic exact enumeration for small oracle, not a global optimality promise.

## 6. M3 — FRT Ambient Collection: Rooms for Thought

Optional, instrumental, separate foreground and background editions. The evidence [R11–R12] supports considering distraction and providing silence; do not advertise this as improving focus, therapy or a universal learning aid. No continuous musical bed by default in paper/proof/tutorial content.

| Track | Target | Mathematical texture | Production |
|---|---|---|---|
| Space Between Questions | 6 min | A augmentation x4, long sparse rests | Felt piano, quiet strings, D center |
| Separate Windows | 5 min | Independent phase patterns with sparse overlapping attacks | Two soft woodwinds, sustained viola |
| Slow Evidence | 6 min | Small transformations on a fixed pedal, no sudden reveals | Harp/piano, soft cello |
| Parallel Paths | 7 min | Two motif clocks with bounded phase drift | Bowed strings, soft mallet color |
| A Quiet Commons | 6 min | Gradual entrance/exit, bounded density | Chamber ensemble, gentle field |
| Open Sky | 6 min | Independent motifs and taper without required reunion | Piano, cello harmonics, breath-like synth |

Typical 55–66 quarter BPM, p–mp, low foreground attack density, no lyrics or spoken subliminal content, avoid abrupt transient/loudness changes. Give each track an intentional arc and tail, optional loop variant only after loop verification. Long pieces can be derived from shorter composed segments with slow variations rather than copy-paste exact repetitions. Choose quiet sound but preserve audible note detail; do not use binaural-beat or frequency-based treatment claims. Provide speech-free files, optional reduced-melody versions, visible player stop and volume, and caption/track notes for any narrative associations.

Deliverables 6 main tracks (36 min), optional 6 loop/reduced versions, stereo lossless masters, listening previews and editable arrangements. Evaluate as art with voluntary listener feedback; if claiming comprehension effects later, preregister silence/instrumental/vocal/control comparison with reading comprehension, not just preference, and account for task, familiarity and self-selected volume.

## 7. M4 — FRT Worlds Adaptive Soundtrack: A Town of Many Lives

**Optional future product integration only; not required for FRT scientific acceptance, and not authorized now.** Current Worlds scope and performance limits may change; re-read approved stage and exact branch before proposing integration. Use public scene context plus explicit user-selected audio perspective. Not a lie detector or a trust/compatibility indicator. The player must never learn hidden synthetic motives from music unless an explicitly authorized research view displays the same information and labels the mapping.

### 7.1 Cue library

| Family | Base tempo/meter | Optional layers | Transition strategy |
|---|---|---|---|
| Town / Daybreak | 72, 4/4 | piano pulse, strings, woodwind answer | 8-bar loop; compatible layer joins |
| Work / Independent pursuit | 72, 4/4 | pizzicato, piano, soft mallets | same-grid variation; crossfade |
| Shared activity / Conversation | 72, 4/4 | two melodic colors, sparse background | join on barline; reduce under text |
| Quiet / Pause | 60, 4/4 | ambient pad, piano fragments | longer fade, not a failure motif |
| Reflection / History | 60, 4/4 | muted strings, solo cello | bridge or fade to matched tempo |
| Open Horizon / Transition | 72, 4/4 | original identity figure and light chord | optional non-loop stinger, not a reward |

Use at most three active layers in prototype; author phase-aligned stems on same sample clock, same tonal/harmonic grid within each family, test all allowed layer combinations and loop seams. Horizontal resequencing chooses phrase-compatible next segments; vertical layering changes synchronized simultaneous stems. Adapt only to explicitly public contexts (location, time-of-day bucket, UI mode, player-selected scene category) or actual public events when user enables non-neutral storytelling. No secret relationship weights, hidden eligibility, inferred romance, or rank of human value. No "successful couple" fanfare versus "separation failed" penalty.

### 7.2 Proposed runtime contract

Read-only adapter input: {schemaVersion, modelVersion, runId, branchId, committedEventSeq, publicContextId, presentationMode, userAudioEnabled}. These are design names, not verified existing fields. Derive from a whitelisted public projection at an approved product head; unknown version -> safe silence and diagnostic. No privileged data in audio events, URLs, debug logs, or identifiers beyond approved visibility. Offline/reference scheduler can use recorded public event sequences; runtime may use Web Audio API [R14] with user gesture, one context, independent music/SFX controls, gain ramps and scheduled bar/phrase times. No simulation clock advancement or random-number consumption by audio. On seek, replay, branch change, pause, cancellation, hide, or unmount, cancel scheduled stale events and reset playback context according to an explicit policy. Resume only after suitable user intent. Use context clock rather than JS timer precision for audio schedule.

For approved scenes, minimum dwell 8 s before optional musical state change, debounce repeated public events; bar-boundary transitions where compatible (one bar at 72 BPM is 3.33 s), 0.5–2 s ramps, 4-bar phrase-boundary transitions only when musically necessary. Mute/pause immediate bounded fade (target <=100 ms after control action, test actual device behavior), never wait for barline. Unavailable codec, blocked autoplay, missing asset, context suspension, storage failure, unsupported version -> silence, no gameplay interruption. Research/experiment mode default silence; neutral identical cues across matched conditions if audio is intentionally controlled. Caption any information-bearing sound, provide equivalent visual/text state; never rely on stereo placement alone.

### 7.3 Budget and product tests

Existing README documents 12 MB full hosted and 3 MB cold transfer ceilings. Preserve existing product acceptance budgets; no bulk masters in runtime bundle. Audio opt-in and lazy-load only if existing budget permits; absent verified headroom, ship no audio rather than silently relaxing the gate. Illustration: one 8-bar stereo stem at 72 BPM (26.67 s) encoded at 96 kbps is about 320 kB excluding container overhead; 18 such stems would be ~5.76 MB, already material relative to ceilings. At 48 kHz float stereo, one decoded stem is ~10.24 MB, three are ~30.72 MB, excluding decoder/work buffers. Use short shared loops, compressed assets and bounded cache, test actual bytes and memory. Do not promise that streaming avoids the complete hosted ceiling. Standalone offline edition may require embedded licensed audio or optional separate audio pack; no network dependence for base game. Preserve historical offline and replay tests.

Proposed product-only validation after authorization: muted default; keyboard/touch/assistive control; no hidden-state leakage (paired observationally identical scenarios); deterministic replay and simulation/RNG/hash noninterference with audio on/off; stale scheduling after branch switch/seek; rapid toggles; missing assets and malformed events; all loop combinations; playback on supported browsers and mobile throttling; cold/warm bytes, memory, responsiveness, no inherited budget regression. Review actual approved Worlds gates separately. No change to gameplay, calendar, scripts or deployment in this documentation PR.

## 8. M5 — FRT Vocal Album: Still Our Own

Eight original songs, roughly 29 minutes, English first as a proposed creative choice with future optional Indonesian adaptation and native-language lyric review. Preserve perspective and uncertainty rather than universal prescriptions. No claims that particular music validates relationship advice. Voices can disagree without one being portrayed as inherently bad. Balance solo, duet, ensemble and instrumental space. Do not impersonate singers or use a cloned voice without explicit informed permission.

| Song | Length | Form, musical relation | Lyric subject |
|---|---|---|---|
| Each a Voice | 3:20 | Verse/chorus; independent A/B melody | Identity before a relationship |
| What I Can Know | 3:40 | Two perspectives, shared refrain with differing verses | Observation versus assumption |
| An Answer Freely Given | 3:30 | Optional overlapping call/response | Trust and voluntary reciprocity |
| A Place Beside You | 3:50 | Counterpoint and parallel phrases | Care without control |
| The Line I Draw | 3:25 | Sparse solo, unanswered phrase remains valid | Boundaries and refusal |
| What Changes With Time | 3:50 | Transformed A motive, bridge changes register | Discovery versus transformation |
| We May Walk Apart | 3:35 | Independent cadences, optional duet | Separation without erasure |
| Still Our Own | 4:00 | Ensemble finale, two distinct endings | Continued agency, plural futures |

Original lyric concept sketch for the title song (not final lyrics):
~~~
I brought a melody of mine,
You carried one I could not see.
We found a place where both could sound,
No borrowed voice belonged to me.

We may sing near, we may sing far;
The space between is not a debt.
The note you choose remains your own;
The notes we shared are with us yet.
~~~
Prosody sketch: predominantly eight syllables per line, check stress and breathing with singer, use A seed as opening contour across first words rather than squeezing an entire verse into four notes. Preserve meaning in translation; no word-for-word obligation. Instrumentation acoustic piano, chamber strings, guitar/woodwind as appropriate, restrained percussion. Distinct solo ranges and tessitura set by actual performers; demo may use guide instrument or consented synthetic voice. Lyric sheets, lead sheets, melody MIDI, editable arrangement, instrumental/karaoke and vocal stems, final mixes, contributor and performer consents. AI-generated demo audio only with explicit license/terms check and no third-party likeness or ambiguous commercial rights; do not treat generated audio as source of exact symbolic notation. Commission or record real vocal performance for release if desired; not necessary to approve draft lyrics and scores.

## 9. M6 — Mathematical Sonification: Hearing the Model

### 9.1 Analytical versus expressive modes

Analytical mode must convey declared model features through a reproducible mapping with units, valid domain, clipping/missing behavior, visual/table counterpart and source provenance. Expressive mode may re-orchestrate the data-derived material but is labeled interpretation; no ability to reconstruct inputs implied. Audification (direct sample sequence as sound), parameter mapping, earcons and model-based sonification are different methods [R7–R8]. Start with parameter mapping and event earcons, not an opaque acoustic model.

Canonical input contract (proposed):
~~~
{
  "schemaVersion": "frt-music-observation-0.1",
  "sourceCommit": "<verified full SHA>",
  "fixturePath": "<exact path>",
  "fixtureSHA256": "<64 hex characters>",
  "projection": "declared-public-or-explicitly-synthetic",
  "units": {"weight": "normalized rational [0,1]", "tick": "declared model step"},
  "agents": ["a","b","c"],
  "events": []
}
~~~
This is illustrative schema, not a real fixture. Later require nonempty intended input or explicitly labeled empty-control dataset, exact fixture bytes and verified field semantics. Reject unknown or missing versions, out-of-range values and undeclared hidden fields. Represent unknown with a separate status, not zero. No participant records or private communications. Do not create a composite trust/relationship health score.

### 9.2 Mapping table and mathematics

Use 12-tone equal temperament f(m)=440*2^((m-69)/12) Hz for MIDI m, a convention not an emotional law. Map each declared feature in a separate auditionable channel before combining; use monaural-decodable temporal/timbral identifiers. Match gain for comparisons to avoid confounds. Define discretization exactly and disclose collisions.

| Feature (only if fixture actually declares it) | Analytical encoding | What is lost / protection |
|---|---|---|
| Stable ID | stable instrument or pitch-range tag plus ordered onset slots | not identifying real people; relabel consistently |
| Directed edge present/absent | 2-slot source/target note pair; present = named 2-tone earcon, absent = no edge earcon but regular step marker | direction retained by order, absence vs missing distinguished |
| Directed rational weight w in [0,1] | pitch m=60+floor(12*w+1/2) in isolated weight channel | quantized to 13 bins; no exact recovery of continuous w |
| Uncertainty interval [l,u] | ordered low/high endpoints with same weight mapping and explicit interval marker | endpoint rounding; no fabricated probability distribution |
| Current grant state | explicit grant/revoke/unknown distinct rhythmic tokens (not happy/sad intervals) | permission scoped; never equate to observed cooperation |
| Episode transition | separately identified slot and fresh episode ID in event table, distinct formation/closure earcons | repeated sound alone need not identify arbitrary ID; table required |
| Independent project outcome or delivery | separate event tags/channels for each, no combined success scale | not a psychological growth measure |
| Observation equivalence | play identical canonical observation records with equal context/seed; compare event log | cannot distinguish hidden histories within same fiber |

For w grid {0,1/12,...,1}, the MIDI mapping is injective symbolically. For arbitrary rationals, decoder w_hat=(m-60)/12 has error <=1/24 for inputs in [0,1], with nearest-round half-up convention; e.g. w=1/10 maps to 61, w=1/5 maps to 62, while 1/10 and 11/100 both map to 61. This is a bounded encoding error, not an estimate of a real relationship. Perceptual pitch discrimination must be independently measured. Use a clock marker per step, explicit unknown token of matched duration/energy, and never represent missing information only by silence. If too many voices overlap, use ordered slots or selectable solo channels, not forced complex simultaneous decoding.

Worked toy timeline (synthetic, not a Lean fixture): step 0 A->B = 1/4, B->A = 3/4, grants unknown; output pitches 63,69 in ordered direction slots, unknown token. Step 1 same weights but A->B scope granted: weight notes unchanged, grant token changes. Step 2 A->B = 1/2, B->A unchanged; pitch 66,69; revoke token if public revoke. Different hidden stories with same record must make same analytical event trace. Use this as unit example, not proof of arbitrary mappings.

### 9.3 Eight listening demonstrations

| Demo | Controlled contrast | Expected analytical property |
|---|---|---|
| S1 Two Independent Voices | no edge vs single directed edge | separate agent IDs and audible edge slot |
| S2 Asymmetric Reciprocity | A->B differs from B->A vs equal declared weights | directed ordering and known quantized bins |
| S3 Same Record, Different History | two admissible hidden histories sharing public observation | exact same symbolic event log, no hidden-state cue |
| S4 Discovery vs Transformation | matched public trace, different latent mechanisms; then permitted distinguishing record if available | no audible difference until input projection differs in encoded feature; some differing records collide |
| S5 Permission and Action | grant, revoke, unknown, and independent action held distinct | tags decode separately; withdrawal ordering tested |
| S6 Lifecycle and Scope | two overlapping synthetic episodes, close one, preserve another and independent duty | no implicit deletion of unrelated channel |
| S7 Support vs Achievement | support delivered, project not achieved vs independently achieved | delivery/outcome channels distinct |
| S8 Network Change | rewired edges, stable vertices; matched degree example | edge mapping shows directed structure; aggregate degree alone insufficient |

S3/S4 particularly guard against substituting sound for inference. With projection pi, mapping M and fixed context c, if pi(h1)=pi(h2), then M(pi(h1),c)=M(pi(h2),c). Conversely equal audio events do NOT imply equal observations unless injectivity is established on the declared finite domain. PCM differences due to renderers are not proof of distinguishability. Any claimed correspondence with actual FRT must identify source declaration and full assumptions, validate adapter against independently computed expected rows, and avoid future SR branches without authorization. Toy examples can proceed without those bindings.

### 9.4 Proposed evaluation

Stage A machine-level: compare exact expected event logs for all finite demonstration cases, boundary values, rounding ties, unknown vs zero, swapped direction, permutation with stable IDs, replay/seed, and same-public-record different-hidden-state pairs. Independent oracle computes formula via rational arithmetic; mutate hidden-state dependency, incorrect rounding, swapped endpoints, dropped unknown marker, direction merge and stale grant. Record detected/total mutations and surviving counterexamples. Require exact parity on the declared finite cases, no silent clipping or unmarked missing values. Export machine-readable mapping and inverse where defined, collision table and example plots.

Stage B perceptual feasibility (optional pilot with consenting adults, target 12–20 for usability, not confirmatory inference): training with legend, within-listener counterbalanced tasks, randomized order, equal loudness, no private data. Compare audio-only, table/visual-only, and combined where accessible; S3 identical-vs-distinct discrimination with matched controls, S2 direction identification, quantized-bin classification, unknown vs absent, event order. Report confusion matrices, chance baseline, per-listener and per-task accuracy, median response time, uncertainty and fatigue/comfort ratings. Candidate usability target >=80% correct on trained 2-choice direction and missing-vs-zero tasks; provisional, not a universal statistical threshold. Revise mapping if confusion persists. Use a non-audio equivalent for accessibility and record hearing/device limitations without unnecessary personal identifiers.

Stage C only if making scientific perceptual claims: predeclare primary endpoint, effect size of interest, design, sample-size justification and analysis including participant-level dependence, missingness and multiple comparisons, appropriate consent/ethics and data policy. Distinguish objective decoder correctness from human performance. A pilot, a successful Lean proof or a pleasant soundtrack does not establish that the method improves scientific understanding.

## 10. Production, formats and rights

Canonical source per work: authored motif/score data and edit journal, exact source revisions and seed, structured event log, versioned arrangement, MusicXML as exchange (subset tested), native MSCZ for notation when needed, MIDI for sounding notes and timing (not engraving authority), PDFs for score/parts, WAV or FLAC masters (48 kHz/24-bit PCM export target where supported), MP3/Ogg previews, separated aligned stems for interactive cues. Preserve tempo changes, key and meter, rests, tie lengths, transposition, dynamics and articulation; MusicXML/MIDI may not round-trip all semantics. Compare actual event/measure maps and visually inspect scores; do not infer successful conversion from file extension. MuseScore documentation lists exports but support varies across versions; pin and record exact executable/version, fonts, render engine, sample pack, OS, command and output SHA-256. MusicXML 4.0 is a W3C Community Group report, not a W3C Recommendation [R14].

Recommended tools: pure Python reference, MuseScore Studio for score/parts and audio mockup, optional DAW such as REAPER for expression/mix/stems, optional SuperCollider/Csound for synthesis, Web Audio for approved browser runtime. Evaluate tools in isolated environment; do not introduce them into core Lean CI. Optional generated-audio service for vocal demos only after owner approves service/rights and budget; no dependency on a paid generator, no claim that subscription guarantees copyright or commercial rights.

Mixing: separate foreground concert/vocal masters, ambient listening versions and loop stems. Measure integrated loudness and true peak under ITU-R BS.1770-5 [R16], document actual measured values, use proposed preview target -16 LUFS integrated +/-2 and ceiling -1 dBTP where appropriate; concert dynamic range can warrant a separate target. Not a universal streaming requirement. For stems, normalize as a group, align sample counts, avoid per-stem limiting that changes recombination, test summed mix and mono compatibility. Avoid clipping and clicks; document loop sample boundaries and tails. No audio unexpectedly starts on site; WCAG 2.2 SC 1.4.2 and relevant SC 1.4.7 apply in their actual scopes, with stop/mute, separate gain, and silent speech-first alternative. Do not claim product-wide WCAG compliance.

Asset registry fields: work ID, version, author/contributor, creation method, source/seed/version, original or derived from asset ID, score/arrangement license, performance/voice license, recording/master license, sample/font/software notices, permission evidence reference, input/output hashes, file bytes, duration/sample rate/channels, territory/use limitations, release status. Keep private consent documentation out of public repository; retain public-safe attestation. Proposed owner decision: consider CC BY 4.0 for original scores and lyrics, Apache-2.0 for engine code, and explicit separate license for recordings only when all rights are secured. Existing repo licenses do not automatically cover music/recordings. Third-party samples, commercial instruments, fonts and AI service terms require asset-by-asset review. No reuse of unlicensed recordings or training data. Do not promise statutory copyright in every jurisdiction.

Storage: text source, small MIDI/MusicXML/MSCZ and manifests in normal Git subject to size review; large masters/stems via directory-specific Git LFS or approved release artifacts, not both as duplicated canonical blobs. Confirm LFS support, quota/cost, pointer versus actual object retrieval, fresh clone, archive checks and exact SHA-256. Prior #45 LFS blocker remains unresolved; do not repeat partial imports under a new name. Example five 32-minute stereo 48 kHz/24-bit-equivalent stem streams total ~2.76 GB uncompressed (5 x 1920 x 48000 x 2 x 3 bytes); FLAC variable, previews distinct. Plan per-work budgets and avoid including media in product builds by default. Keep originals immutable, derive preview/loop versions with manifests; verify binary upload capability before producing an extensive archive.

## 11. Roadmap, owner decisions and gates

This is a sequentially staged plan for a solo maintainer with six distinct outputs. Durations and staffing estimates are intentionally rough scope targets, not promises of delivery. Limit work in progress to one implementation PR and one independent review task at a time; parallel conceptual research is fine. Do not modify active SR/Worlds branches or #45 from this plan. Each stage starts only after owner authorizes its exact baseline and ends at the scoped acceptance gate. No automatic merge.

| Stage | Work | Deliverable and stop condition |
|---|---|---|
| A0 (this document) | Focused prior-art review, architecture, scope, rights plan | Owner accepts or revises scope and priorities; no code/music release |
| A1 | Finish/resolve existing #45 import separately at its authorized head; no duplicate archives | Verified original 95-file inventory, fresh-clone/LFS and license/playback status; owner decides release |
| A2 | Shared musical grammar and symbolic pilot | 8-bar study -> 90–120 s orchestral miniature; MSCZ/MusicXML/MIDI, rendered preview, canonical event and edit log; review melody, range, balance, coherence |
| A3 | M2 offline engine reference | Three études, deterministic source, exact oracle, negative tests, mutation evidence, seeded metrics and isolated CI; owner accepts engine scope |
| A4 | M6 analytical prototype independently from Worlds | Eight demos, mappings, toy oracle, observation-equivalence and collision checks; source/adapter verification before calling a demo FRT-correspondent; perceptual study optional |
| A5 | M1 Symphony and M3 Ambient production (one work batch at a time) | Movement I review then remaining four; six ambient tracks one approved pilot first; complete editable and audio package and rights |
| A6 | M5 Vocal album | One lead sheet/demo first, then eight tracks; performer/voice rights and lyric review prior to release |
| A7 | M4 product proposal only after Worlds roadmap permits | Read-only adapter and budget audit, optional prototype in separate product PR, exact-head product tests; no scientific gate dependency |
| A8 | Portfolio integration/release proposal | Verified asset catalog, independent review and owner approval per release; no unapproved deployment |

A1 need not block A2's text-only new sketches or independent M6 toy design; it does block any claim that original assets are fully available or any reuse/distribution whose rights or bytes have not been verified. A3 and A4 may inform each other via shared event schema; M1 is not obligated to wait for engine completeness. M4 is deliberately last and optional if Worlds plans change.

### Proportionate acceptance policy

| Gate | Required evidence | Not required |
|---|---|---|
| Artistic draft | complete score or lyric/lead sheet; valid timing/ranges; original-source provenance; listening/score review; limitations | theorem audit, clinical validation, formal proof of musical beauty |
| Engine | exact version/seed, reproducible canonical events, independent finite oracle, hard constraint/negative and mutation coverage, declared performance tests | perfect global optimization or empirically calibrated human models |
| Analytical sonification | declared mapping/units/projection, verified source, exact symbolic tests, collisions/missing handling, independent reference and nonleakage | universal human decoding or validated listener benefit unless claimed |
| Empirical perceptual claim | preregistration/appropriate approvals, data collection and analysis, measured uncertainty | no mandatory human study for a toy decoder or artistic composition |
| Worlds integration | separately approved product scope, existing product tests and budgets, replay/state noninterference, visibility/accessibility, safe mute/failure | music as a prerequisite for FRT scientific acceptance |
| Distribution | rights and notices, file/hash inventory, actual playback/import and storage retrieval, owner approval | no bulk import for a text-only design |

Use evidence statuses proposed / implemented / machine-verified / listener-reviewed / owner-accepted / released, with exact revision and artifact references. A failing inherited check must be disclosed, not silently removed; route scientific/product/media failures to the relevant authorized gate. New media CI can be optional scoped workflow only after policy approval; must not weaken any existing workflow. No test/fixture changes in this document. Gates proportionate to risk and claim; don't make unrelated gameplay tests a music-quality criterion. For formal claims added in future, pin Lean and prove actual statements with independent review; existing R/F/S/E/V remains untouched.

### Main risks and mitigations

| Risk | Mitigation |
|---|---|
| Mathematical gimmick overwhelms musical phrasing | Composer edits, phrase hierarchy, comparative miniature; retain trace separately |
| Voice identity erased by global optimization | Fixed labels, own motif cost, rest and independent initiation, mutation tests |
| Hidden-state leakage or moral framing | Whitelist observation projection, equal-record test, silent research default, neutral alternatives |
| Ambiguous scope mistaken for theorem | Mark art, algorithm, analytical encoding and empirical evidence separately; verify adapters at pinned heads |
| Version drift and unrepeatable renders | Canonical events, pinned versions/seeds, byte hashes; distinguish event equality from PCM |
| Audio overload, device issues, inaccessible cues | Independent mute, silence fallback, text equivalents, low density, browser/offline budgets |
| Rights or storage failure | Confirm licenses and actual upload/retrieval early; preserve #45; don't release unverified materials |
| Too much scope for solo owner | First miniature and one demo; prioritize quality, stage approval; defer Worlds and full orchestra recording |

### Research gaps before implementation/release

Investigate multi-agent musical coordination beyond the surveyed precedents, computational counterpoint with explicit labeled voice constraints, empirical auditory-discrimination tasks for uncertainty and networks, orchestrator/performer input and notation round-trip tests. Verify actual SR5/SR7 adapter interfaces only on authorized snapshots, and no future-stage implementation. Compare alternate tuning/cultural contexts with collaborators, not untested universal statements. Check current versions of renderers and licensing for chosen libraries; the document does not audit actual soundfonts or AI terms. Do not use historical PR body as proof of current CI or merge state. No new score files, code, audio renders, listening data or tests produced in A0; the 8-bar text study and lyric sketch are not finished assets.

## 12. Ready-to-use next-stage prompts (proposal, not authorization)

**A2 mathematical orchestration pilot.** "Continue only from the owner-approved music-design head in a new scoped media branch. Implement the eight-bar symbolic study and a 90–120 second original orchestral miniature using stable voice IDs, the retained FRT motif and new independent themes, explicit transformations and expressive phrase/orchestration. Deliver source event JSON, editable MSCZ/MusicXML/MIDI, conductor score and preview audio, manifests, license notes and actual notation/playback checks. Keep analytical and artistic edits separate. Preserve #45 and all scientific and Worlds branches. Stop at listening/owner review; no merge, deployment, engine or Worlds implementation."

**A3 engine.** "Use approved grammar and exact baseline only. Build the offline four-voice reference engine with explicit scope/withdrawal order, optional independent proposals, exact deterministic canonical event logs, independent exhaustive toy oracle, adversarial mutations and three études. Document complexity, seeds, failures and limitations. Do not change FRT scientific semantics, CI acceptance, Worlds or prior assets. Stop at scoped engine acceptance."

**A4 sonification.** "Implement eight toy analytical demos with mapping specification, exact rational boundary tests, independent decoder/oracle, hidden-state nonleakage, collisions and visual/table counterparts. Pin and inspect actual FRT sources before asserting correspondence; reject missing provenance. No human data, empirical claims, SR progression or game integration. Stop at analytical review."

**A5–A7 production.** "For each separately approved work, produce one complete pilot then review before expanding: Symphony movement I, Ambient first track, Vocal first lead sheet/demo, then Worlds cue package only with product authorization. Keep assets versioned, validate import/render/rights/budgets, preserve all previous work. No merge or release without owner approval."

## 13. References and access log

All links retrieved or identified in the focused web search 2026-12-10; access modes explicitly limited. Source claims paraphrased, no wholesale reproduction. Existing Voices in Relation design has additional logo recognition, learning and accessibility references; consult its pinned link in §1. No full-text systematic-review claim.

- **R1** Iannis Xenakis, *Formalized Music* (1963 original; English revised edition 1992). [IRCAM work overview](https://ressources.ircam.fr/en/composer/iannis-xenakis/workcourse); [Benoît Gibson, Stochastic Music, 2023](https://www.iannis-xenakis.org/en/stochastic-music/). Retrieved overview and detailed indexed passage; motivates probability and formalized processes, not a full book audit.
- **R2** Dmitri Tymoczko (2006), The Geometry of Musical Chords, *Science* 313:72–74. [DOI 10.1126/science.1126287](https://doi.org/10.1126/science.1126287); [PubMed abstract](https://pubmed.ncbi.nlm.nih.gov/16825563/). Abstract/metadata read; motivates geometrical voice leading, not a proof of our optimizer.
- **R3** Fred Lerdahl and Ray Jackendoff, *A Generative Theory of Tonal Music*. [MIT Press reissue record](https://mitpressbookstore.mit.edu/book/9780262621076). Publisher description, no chapter-level review; Western grouping/structural precedent.
- **R4** Godfried Toussaint (2005), The Euclidean Algorithm Generates Traditional Musical Rhythms, Bridges, pp. 47–56. [Proceedings abstract](https://archive.bridgesmathart.org/2005/bridges2005-47.html). Motivates even pulse distribution, not a universal cultural theory.
- **R5** George E. Lewis (2000), Too Many Notes: Computers, Complexity and Culture in Voyager, *Leonardo Music Journal* 10:33–39. [DOI 10.1162/096112100570585](https://doi.org/10.1162/096112100570585); [Project MUSE issue](https://muse.jhu.edu/issue/1181). Bibliographic record and indexed author abstract, not analysis of the entire system or recordings.
- **R6** Computational Creativity and Music Generation Systems: An Introduction to the State of the Art (2020), *Frontiers in Artificial Intelligence*. [DOI 10.3389/frai.2020.00014](https://doi.org/10.3389/frai.2020.00014). Retrieved section 3.2.7 on agent-based systems; existing prior art rules out blanket novelty claim.
- **R7** Thomas Hermann, Andy Hunt and John G. Neuhoff (eds., 2011), *The Sonification Handbook*. [Publisher chapter listing](https://www.logos-verlag.de/cgi-bin/buch/isbn/2819), [COST record](https://www.cost.eu/publication/the-sonification-handbook/). Contents and overview; chapters 6, 12–16 recommended for full follow-up.
- **R8** The sonification space: A reference system for sonification tasks. [ScienceDirect article](https://www.sciencedirect.com/science/article/pii/S1071581915001329). Retrieved passage on systematic, repeatable mapping criteria; full evaluation methods still to review.
- **R9** Patrik N. Juslin and Daniel Västfjäll (2008), Emotional responses to music: the need to consider underlying mechanisms. [PubMed](https://pubmed.ncbi.nlm.nih.gov/18826699/), [DOI 10.1017/S0140525X08005293](https://doi.org/10.1017/S0140525X08005293). Abstract/framework, no claimed mapping from emotion to intervals.
- **R10** Josh H. McDermott et al. (2016), Indifference to dissonance in native Amazonians reveals cultural variation in music perception, *Nature* 535:547–550. [DOI 10.1038/nature18635](https://doi.org/10.1038/nature18635). Abstract: evidence of culturally variable consonance preference, not arbitrary perception.
- **R11** Martin R. Vasilev, L. Hitching and S. Tyrrell (2024), What makes background music distracting? Investigating the role of song lyrics using self-paced reading. [Repository abstract](https://eprints.bournemouth.ac.uk/38543/), [DOI 10.1080/20445911.2023.2209346](https://doi.org/10.1080/20445911.2023.2209346). Four experiments; task-specific, not proof that ambient FRT music helps.
- **R12** Roxana Moreno and Richard E. Mayer (2000), A Coherence Effect in Multimedia Learning: The Case for Minimizing Irrelevant Sounds in the Design of Multimedia Instructional Messages. [DOI 10.1037/0022-0663.92.1.117](https://doi.org/10.1037/0022-0663.92.1.117). Indexed abstract of two experiments; silence-first for instructional material.
- **R13** Ansani et al. (2020), How Soundtracks Shape What We See: Analyzing the Influence of Music on Visual Scenes Through Self-Assessment, Eye Tracking, and Pupillometry. [PMC article/abstract](https://pmc.ncbi.nlm.nih.gov/articles/PMC7575867/). Two experiments, N=118 and N=92; musical framing can affect interpretation, not proof of a particular mechanism.
- **R14** Technical sources: [Web Audio API](https://www.w3.org/TR/webaudio/) (retrieved API and clock passages; verify browser support); [Audiokinetic game audio session, 2025](https://info.audiokinetic.com/gamesoundcon-2025) (industry overview, not current API instructions); [MusicXML 4.0 Community Group report](https://www.w3.org/2021/06/musicxml40/) (status/abstract); [MuseScore CLI handbook](https://musescore.org/en/handbook/4/command-line-usage) (format/export examples; actual version testing needed).
- **R15** [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Understanding SC 1.4.7](https://www.w3.org/WAI/WCAG22/Understanding/low-or-no-background-audio). SC 1.4.2 audio control and SC 1.4.7 speech-focused prerecorded audio AAA scope; application-specific accessibility review still needed.
- **R16** [ITU-R BS.1770](https://www.itu.int/rec/R-REC-BS.1770/en) (recommendation listing, BS.1770-5 in force per retrieved record). Measurement guidance, not a mandatory platform loudness target.

**Decision requested:** accept/revise this document, prioritize A2 after reviewing #45 import status, and explicitly authorize any subsequent scoped work. Preserve all current branches, mathematical rigor and product/scientific separation.
