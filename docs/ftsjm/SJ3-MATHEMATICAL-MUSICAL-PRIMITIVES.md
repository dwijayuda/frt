# FTSJM SJ3 — Mathematical musical primitives

**Revision:** 0.1, 2026-12-10. Research/specification only; not implementation, machine proof, cultural or empirical certification.
**Scope:** exact rational score time, generalized pitch, nonuniform tuning, intervals, events, motifs, partial transformations, nonvacuity and counterexamples. No copied reference-song expression, audio analysis, implementation, dependency/CI changes, merge, deployment, Suno generation or expenditure. No SJ4 advancement without new authorization.
**Frozen foundations:** SJ0/SJ0a [PR #52 acceptance](https://github.com/dwijayuda/frt/pull/52#issuecomment-7572877483) at 98ba1a1ab6104826f673a1f268c7ea8007dee4ab; SJ1 [PR #53 acceptance](https://github.com/dwijayuda/frt/pull/53#issuecomment-7573104701) at a4d3a29dcb42a3d31c329952991890e5b127176e; SJ2 [PR #54 acceptance](https://github.com/dwijayuda/frt/pull/54#issuecomment-7577690395) at c92fe871ba8d680d12937ddea64207338ce4f2fa. All heads checked. SJ2 acceptance recorded as conversation comment, not new commit. Stacked SJ3 documentation branch starts at frozen SJ2; draft PR targets its unchanged branch only to isolate the diff, not authorization to merge into it.

## 1. Research purpose and evidence

Define an independently usable symbolic score semantics for conventional tonal music and nonuniform ensemble-specific profiles, without claiming to reconstruct all karawitan. SJ4 consumes carrier IDs and timing; SJ5 handles performance; SJ6 handles domain-specific arrangements. Mathematical validity is not a proof of beauty, rasa, sacredness, authenticity or listener response. Sumandhing motivates the domain; its actual tuning, notes, tempo, meter, singer and arrangement have not been acoustically measured here.

Evidence accessed 2026-12-10: selected publisher/catalog abstracts and pinned source, not a comprehensive full-text or data replication.

| ID | Reference | Use and boundary |
|---|---|---|
| M1 | David Lewin, [Generalized Musical Intervals and Transformations](https://doi.org/10.1093/acprof:oso/9780195317138.001.0001), Oxford 2007 edition; [formal features](https://doi.org/10.1093/acprof:oso/9780195317138.003.0003), [intervals and transpositions](https://doi.org/10.1093/acprof:oso/9780195317138.003.0007) | Publisher abstracts confirm generalized interval and transformation structures, including noncommutative caveat. Use standard group/action mathematics; not full reproduction of Lewin. |
| M2 | Aniva & Wang, [Prismriver](https://arxiv.org/abs/2606.19936), [FARM 2026](https://doi.org/10.1145/3830435.3830954) | Formal music in Lean, generalized tuning, composition/export. Follow SJ0a selective reuse, not a new dependency. |
| M3 | Surjodiningrat, Sudarjana & Susanto, [Tone Measurements of Outstanding Javanese Gamelans in Jogjakarta and Surakarta](https://books.google.com/books?id=DycJAQAAMAAJ), UGM Press, catalog lists second edition 1972; [Bill Alves source note and visualizations](https://pages.hmc.edu/alves/laras.html) | Alves refers to a 1993 English edition/translation and reports central octave measurements on 76 sets plus detailed measurements of selected sets. Edition/translation relation and original values need direct review before actual data import. No raw tables copied, no open-data license assumed. |
| M4 | [Javanese Pélog Tunings Reconsidered](https://doi.org/10.2307/767348), Yearbook of the International Folk Music Council 10 (1978):69–82 | Indexed publisher extract describes differences across sets and across same-named notes on instruments. Direct DOI fetch failed; no full article or quantitative replication. |
| M5 | Suranto & Santosa (2019), [Sistem Pelarasan pada Campursari](https://doi.org/10.33153/dewaruci.v14i1.2534) | Abstract describes combination of karawitan and keroncong into distinct practice; not a universal 12-TET mapping. |
| M6 | Syarif, Azhari, Suprapto & Hastuti (2020), [Human and Computation-based Musical Representation for Gamelan Music](https://doi.org/10.37134/mjm.vol9.7.2020) | GSPN covers pitch number, register, note value, legato and conversion. Publisher abstract and CC BY 4.0 article license reviewed; dataset rights separate. No first machine-readable gamelan claim. |
| M7 | Sumarsam (2019), [Temporal and Density Flow in Javanese Gamelan](https://doi.org/10.1093/oso/9780190841485.003.0008), pp.196–211 | Publisher abstract treats irama as temporal/density flow involving ensemble realization and elaboration, not merely BPM. No universal ratio or precise rule inferred. |
| M8 | MusicXML 4.0 [divisions](https://www.w3.org/2021/06/musicxml40/musicxml-reference/elements/divisions/), [duration](https://www.w3.org/2021/06/musicxml40/musicxml-reference/elements/duration/), [semitones](https://www.w3.org/2021/06/musicxml40/musicxml-reference/data-types/semitones/), [pitch tutorial](https://www.w3.org/2021/06/musicxml40/tutorial/midi-compatible-part/) | Community Group specification, not W3C Recommendation. Divisions per quarter, duration units, decimal chromatic alteration; valid notation not guaranteed audible microtuning. |
| M9 | [MIDI Association SMF](https://midi.org/standard-midi-files), [Microsoft timing documentation](https://learn.microsoft.com/en-us/windows/win32/multimedia/timing-information) | PPQ and SMPTE different, microseconds per quarter tempo convention. Full member-gated SMF spec and exporter not audited. |
| M10 | [FRT Music PR #47 pinned design](https://github.com/dwijayuda/frt/blob/0fe0f5c60a5ccf2ea65c5170c3357996ed76ff4f/docs/FRT-MUSIC-RESEARCH-AND-DESIGN.md), blob ce800aa853143c7f79b412a167e04b3bbd659c54 | Draft contract: fixed 480 PPQ, half-open spans, stable voice/event IDs, rational tempo with rounding, directed scoped responses. Not accepted implementation; preserve. |

M2 source re-retrieval at b54efbfaf259e9cf4d6186c8fb7998456821d568: [Scale.lean](https://github.com/lenianiva/Prismriver/blob/b54efbfaf259e9cf4d6186c8fb7998456821d568/Prismriver/Repr/Scale.lean), blob f5105ba8325e0e782cfb8cf579c4e6ff87cc14dc; [Time.lean](https://github.com/lenianiva/Prismriver/blob/b54efbfaf259e9cf4d6186c8fb7998456821d568/Prismriver/Repr/Time.lean), blob 708c1048f4dd822a40822b94385524547167c489; [Motif.lean](https://github.com/lenianiva/Prismriver/blob/b54efbfaf259e9cf4d6186c8fb7998456821d568/Prismriver/Composition/Motif.lean), blob 2f08d6d3ae00424e3a784e5159cb5122aa69eb3d. Torsor has additive group/action/division laws; Tuning.liftPitch has no preservation fields. MeasuredTime bars/offset pair uses lexicographic order and componentwise addition, rational scaling normalizes. Motif is TreeMap keyed by TimeSpan; scaling inserts transformed keys. Zero dilation can collapse keys. Source findings, not executed Lean regressions. Accepted SJ0a pin and findings retained; no claim about latest upstream, no new upstream build/axiom closure, no port from Lean v4.28 to FRT v4.36.

Potential contribution: integration of established exact score/pitch mathematics, typed lyric/provenance occurrences, ensemble-context partial transformation and adapter loss contracts. No claim of first GIS, formal music, gamelan notation or new arithmetic; full comparative literature before scholarly priority claims.

## 2. Canonical typed score and temporal relations

Score revision S=(H,V,E,M,T,P,R) with H>=0 rational quarter-note units, declared voices V, finite ID-indexed events E, optional meter/cycle map M, tempo map T, pitch profiles P, typed relations R. Units explicit; normalized integer numerator/positive denominator, exact comparison, no floating keys. Quarter unit is a score coordinate, not an assertion that balungan pulse is a Western quarter beat. Separate pulse-to-coordinate mapping.

Event fields: unique event occurrence ID within revision, voice ID, onset t, duration d, role (pitched note, rest, other explicit role), pitch reference when required, optional opaque phrase/text carrier ID, articulation/other attributes and provenance. Duration-bearing events satisfy 0<=t, d>0, e=t+d<=H, activity interval [t,e). Rest has no sounding pitch. Gap is absence of a duration-bearing event, not proof of recorded silence. Grace notes and instantaneous controls require separate typed semantics, not zero-duration ordinary notes. Symbolic activity does not specify acoustic decay or perceptual masking. Simultaneous equal-coordinate events remain distinct. Chord grouping references IDs. Finite map keyed by event ID or unique-ID list, canonical presentation order (onset,voiceId,eventId) with declared total orders. No map keyed only by time span unless multiplicity is retained in value and stable IDs.

Monophonic profile forbids overlap of designated sounding events on a voice; rest coverage or rest/note overlap checks separate. Polyphony permits multiple simultaneous occurrences. References resolve; silence allowed by profile. H=0 and empty E possible; nonempty sung/pitched-motif profile explicitly requires activity. No vacuous song certificate.

Overlap iff max(t_x,t_y)<min(e_x,e_y), length max(0,min(e_x,e_y)-max(t_x,t_y)). Strict precedence iff e_x<t_y; boundary-inclusive precedence iff e_x<=t_y. Touch e_x=t_y is disjoint; symmetry of overlap, transitivity of each precedence, irreflexivity for positive duration. Overlap not transitive: [0,1),[1/2,3/2),[1,2). Distinguish onset order from precedence and intentional answer/causality. SJ6 supplies relationship laws; do not infer influence from co-occurrence.

## 3. Exact rational time and rhythm

Optional meter map: positive actual lengths L_j summing H, boundaries B_0=0,B_(j+1)=B_j+L_j. Full nominal meter m/d has length 4m/d quarter units; pickup, shortened final bar and meter changes explicit. For t in [0,H), unique j with B_j<=t<B_(j+1), o=t-B_j in [0,L_j). H is terminal boundary, not regular offset. Existence/uniqueness by strictly increasing finite cumulative endpoints. Example actual lengths 3,5/2,4, boundaries 0,3,11/2,19/2; t=3 is index 1, offset 0. Reject or explicitly normalize arbitrary noncanonical pairs under given map; raw lexicographic bar-offset order is not canonical elapsed time.

Tempo map: positive rational microseconds-per-quarter r_j, cuts 0=c_0<...<c_k=H. For H=0 empty map, F(0)=0. Nominal clock on [0,H]:
F(t)=sum_j r_j*max(0,min(t,c_(j+1))-c_j).
Continuous and strictly increasing for H>0: elapsed interval partition lengths sum to e-t, multiplied by positive rates, at least one positive term. F(e)-F(t) integrates changes inside event, not onset tempo times entire duration. B>0 quarter-note BPM -> r=60,000,000/B; convert other beat-unit markings explicitly. Example cuts 0,2,5 with rates 500000 and 750000 gives F(3)=1,750,000 microseconds. Nominal clock not measured singing/rubato or sample timing; expressive maps separate.

Rhythm represents onset differences, durations, gaps and simultaneity, not just length histogram. Optional cycles: anchor, positive L, role markers and scoped subdivision. Periodic phase=(t-anchor)-L*floor((t-anchor)/L) in [0,L), with explicit boundary ownership. A cycle-closing musical annotation can mark preceding cycle even when time falls on next boundary. Context changes, nested/crossing cycles modeled explicitly. Irama uses reference-pulse schedule, role-specific attack/density patterns and context, separate from clock tempo. E.g. 4 vs 8 elaboration attacks across two reference pulses at same nominal time illustrates density difference, not actual irama prescription. Pathet is not simply a pitch-class subset; garap potentially many-valued realization.

## 4. Exact and approximate grid adapters

For reduced q=n/d>=0, integer grid D>0 ticks/quarter, D*q integer iff d divides D (coprime numerator/denominator). Check all required onsets, ends, durations, meter/tempo boundaries and horizon as applicable. Exact starts/ends imply exact duration by difference. Finite coordinates admit grid lcm of reduced denominators, minimum positive exact grid; format limits may prohibit it. No general legal export theorem. In FRT 480 PPQ subset, 1/7 quarter ->480/7 ticks; 1/7 whole ->1920/7, nonintegral. PPQ is adapter, not mandatory timeline. MusicXML integer-grid subset chosen deliberately; do not claim all valid MusicXML uses integer fields. SMPTE adapter not claimed.

Optional nearest endpoint quantization for q>=0: R_D(q)=floor(D*q+1/2), ties upward. Decoded error <=1/(2D), nondecreasing not strictly increasing. Quantize shared absolute endpoints once, derive durations by subtraction; duration error <=1/D. Positive duration can collapse, strict precedence become touching, distinct times merge. Example 0 to 1/1920 quarter collapses to zero ticks at D=480. Reject or explicitly authorize retiming; no silent zero note or exactness claim. Separate independent-duration rounding can break adjacency. Report source, result, error, collisions and any repair. Grid representability alone does not ensure tempo, channel, pitch, delta and notation fields legal.

MIDI adapter retains event IDs/labels in canonical sidecar, handles same-channel/pitch overlapping events via explicit allocation or rejection; note-offs before matching retriggers and setup before notes. Explicit pitch range, bend/tuning support, no clipping. MusicXML decimal alter is not universal gamelan tuning; preserve spelling and declare map/loss. Validate target schema, cursor/backup/rest/chord/tie/lyric semantics, independent re-import and tool support when implemented. No actual export produced.

## 5. Generalized pitch and intervals

Separate (A) ambient pitch space A and interval group I from (B) versioned realizable/written label set L and evidence-qualified coordinate relation.

Full affine model, when required: A nonempty, I additive abelian, T_0=id, T_j(T_i(p))=T_(i+j)(p), for each p,q unique i with T_i(p)=q. delta(p,q)=that i. Then delta(p,p)=0; delta(q,p)=-delta(p,q); delta(p,r)=delta(p,q)+delta(q,r); common translation preserves delta by abelian commutation and uniqueness. Do not generalize to arbitrary noncommutative GIS. Concrete Q with delta(x,y)=y-x and T_k(x)=x+k; integer semitones an alternate instance. Not all label profiles are torsors. Directed interval, magnitude, pitch-class interval, spelling and cultural function differ.

Rational cent coordinates: declared positive common anchor f_ref, c=1200 log2(f/f_ref) for f>0. Stored rational cents are exact symbolic target or quantized estimate, not exact measured real frequency. Ideal f(c)=f_ref*2^(c/1200) may be irrational. Ratio multiplication corresponds to interval addition. Interval cents=1200 log2(f_y/f_x) for positive f and common reference. For 12-TET with chosen 440 Hz A4, MIDI p maps to c=100(p-69) and f=440*2^((p-69)/12); C4 p=60. One compatibility profile only. Different anchors require declared conversion; same reference differences invariant under origin change. Written C-sharp/D-flat, concert coordinate, instrument transposition, class and label identity distinct.

Optional scalar positive period phi: x~y iff x-y is integer multiple of phi; equivalence via zero, negation and addition; residue x-phi*floor(x/phi) in [0,phi). Quotient loses register and possibly spelling. Periodicity declared idealization, no assumption actual gembyang universally exactly 1200 cents; measured profiles can be nonperiodic or scoped approximate. No acoustic equality from class equivalence.

## 6. Nonuniform tuning and uncertainty

Tuning profile records ID/version, ensemble/instrument/register and role-specific label ID, coordinate reference/unit, coordinate or candidate/joint relation, method/date/source, uncertainty, authored versus measured status, optional period, allowed labels/transitions and context, rights, map/loss contract. Same coordinates across labels do not merge identity; missing evidence unknown, conflict handled via SJ1. Numeric uncertainty without measurement evidence is authored/synthetic not confidence interval. Fundamental/center coordinate alone cannot establish partials, beating, timbre, pathet or rasa. No raw measurement tables acquired.

N5 synthetic profile, not slendro/pelog or measured tuning: labels A,B,C,D,E at cents 0,170,430,690,930 relative to common abstract anchor. Neighbor gaps 170,260,260,240. A+170=B, B+170=340 unavailable. Finite nonempty scalar coordinate set not closed under nonzero translation: positive shift sends maximum above it, negative sends minimum below it. Define partial relation of exact targets l' in L satisfying c(l')=c(l)+k with declared context checks. Empty only proves unavailability for fully specified model, not missing evidence. Multiple labels at target require explicit selection. Coordinate inverse is not automatically label inverse; latter needs a selected correspondence/bijection. If admitted l->m by k and m->n by j, coordinate n=c(l)+k+j; direct relation must satisfy its own context checks. Domain equality false: B+170 then -170 unavailable, direct shift 0 possible. Index movement is a different transform; one-step label shift need not preserve cents. Approximate nearest-label mapping has tolerance/tie policy and interval loss; no silent exactness. Cross-profile compare common reference/units only.

For x in [a,b] and y in [c,d], delta=y-x in [c-b,d-a]. Independent full intervals attain extrema; correlation may tighten. Example [160,180], [420,440] yields outer interval [240,280]; x=170+z,y=430+z, common z in [-10,10], exact interval 260. Retain joint candidate constraints per SJ2. Bounds relative to evidence/model, not empirical guarantee. A tolerance-qualified mapping is not musical interchangeability.

## 7. Motifs and transformations

Motif template: finite nonempty typed event family, local horizon H_m>0, voices/roles, time/pitch relations; pitched profile requires a sounding event. Retain leading/trailing silence, gaps and multiplicity. Instance references template version, fresh occurrence namespace, embedding, transform and provenance. Distinguish equality modulo declared ID bijection from literal identity/history.

- Positive time dilation a>0: (t,d,H)->(at,ad,aH). Ambient affine embedding f(t)=at+b maps endpoints f(t),f(e), duration ad. Overlap/order/touch preserved and reflected, length scales by a; target bounds and horizon additional, b may be negative outside feasible domain. Composition (a2*a1,a2*b1+b2); ambient inverse, not automatic target validity. Tempo, meter, breath and alignment salience not guaranteed.
- Pitch translation x->x+k preserves directed scalar differences/contour. Reflection I_h(x)=2h-x negates directed differences, preserves magnitudes, involutive for fixed axis. Label membership/range/voicing/harmony/semantic/emotional validity extra. Prismriver inversion convention may include offset; no unproved equivalence.
- Retrograde [t,e) -> [H-e,H-t), duration unchanged, reversed precedence, overlap preserved, involutive. Endpoint transform, not literal pointwise image under decreasing function (that image has opposite endpoint openness). Canonically reorder by transformed onsets; retain multiplicity. H-t alone as start incorrect for positive durations. Lyrics not generally preserved; new mapping required.
- Concatenation at offset H1 of second motif, new horizon H1+H2, disjoint occurrence namespaces. No inter-block overlap for valid spans, associative in semantic placement/content modulo ID bijection, not raw provenance tree equality. Repeat r>=1 with fresh IDs at j*H; zero repeat only under explicit empty policy. Overlay checks horizon/voice constraints separately.
- Ornament substitution: if replacement positive spans partition parent span, boundary coverage and total duration preserved by telescoping. Parent/child provenance, changed carrier count and identity; no automatic lyric coverage or performance guarantee.
- Optional ordered monophonic signature stores H, first onset, ordered relative onsets, durations, relative scalar pitch coordinates and roles. Equal relative pitch vectors for nonempty corresponding ordered sequences with same reference iff common shift (choose difference of first coordinates); timing/roles checked separately. Not a full score or graph equivalence. Retain initial/final silence. Same unordered histogram need not preserve contour.

Transform contracts declare source-to-target occurrence mapping, each field preserved/transformed/erased/unknown. Edit may retain logical ID in new revision; new instance fresh namespace. Pitch-only change with same carrier IDs/roles/order preserves combinatorial alignment (T008), not range, phonetic or semantic validity. Positive dilation preserves order but not physical feasibility. Retrograde/deletion/substitution require separate SJ4 conditions. SJ2 pronunciation candidates remain independent opaque inputs. No imported FRT theorem or new dependency.

## 8. Nonvacuity witness

Synthetic P3: H=3 quarter units, two monophonic voices v,s, allowed N5:

| ID | Voice | Start | Duration | End | Label/cents |
|---|---|---:|---:|---:|---:|
| a | v | 0 | 1/2 | 1/2 | A/0 |
| b | v | 1/2 | 1 | 3/2 | C/430 |
| c | v | 7/4 | 1/2 | 9/4 | B/170 |
| d | s | 1/2 | 1 | 3/2 | D/690 |

Distinct IDs, both voices active, positive durations, in-horizon, no same-voice overlap, gap between b and c, trailing silence, intervoice overlap. b and d share span but separate occurrences; only 3 distinct span keys for 4 events. First voice intervals +430,-260. At 480 PPQ onset/duration (0,240),(240,480),(840,240),(240,480), horizon 1440. Dilation 2 yields H=6 and (0,1),(1,2),(7/2,1),(1,2). Retrograde H=3 gives a=(5/2,1/2), b=(3/2,1), c=(3/4,1/2), d=(3/2,1), v order c,b,a. Shift +170 fails whole motif (C+170=600 unavailable). Synthetic symbolic witness, not real tuning, completed lyric or playability proof. No copy of reference melody.

## 9. Lean theorem candidates

All names proposed, not compiled or added. Refine SJ0 T001–T004/T008/T013/T016–T017 without changing accepted documents. Prefer existing Lean/Mathlib arithmetic, group/action and finite structures; selected Prismriver reuse only after its interface, build and axiom checks. No new unrestricted axioms.

| ID | Proposed obligation |
|---|---|
| MUS01 | score_event_integrity: checker versus independent finite ID, references, role, bounds, profile predicates |
| MUS02 | overlap_symmetric_touch_disjoint: half-open positive spans; precedence transitive/irreflexive |
| MUS03 | canonical_bar_offset_unique: positive lengths, finite complete partition, t<H |
| MUS04 | positive_tempo_clock_monotone: positive rates, finite complete cuts, ideal time |
| MUS05 | exact_grid_iff_den_dvd: reduced q and D>0, lcm minimal grid without format promise |
| MUS06 | nearest_endpoint_error: ties-up nonnegative domain, endpoint/duration bounds, nondecreasing not strict |
| MUS07 | affine_interval_composition: nonempty ambient torsor, abelian action, delta laws |
| MUS08 | period_congruence_equivalence: declared positive scalar period, residue and loss of register |
| MUS09 | bounded_pitch_set_not_closed: finite nonempty scalar set, nonzero shift |
| MUS10 | interval_uncertainty_outer_bounds: common units/reference, in-bound coordinates, correlation limits |
| MUS11 | positive_affine_span_preservation: scale>0, mapped endpoints, overlap/duration/order laws |
| MUS12 | pitch_reflection_involution: scalar coordinate, fixed axis, interval negation |
| MUS13 | retrograde_span_involution: fixed H, valid spans, reversed precedence, overlap and duration |
| MUS14 | concatenate_semantic_associative: disjoint namespaces or explicit renaming; not provenance tree equality |
| MUS15 | partition_substitution_duration: partition coverage, total duration; not lyric mapping |
| MUS16 | relative_pitch_signature_iff: nonempty ordered corresponding vectors, common coordinate reference |
| MUS17 | transform_checker_sound: independent effect predicates, mapping, domain and assumptions |
| MUS18 | symbolic_profile_nonempty: explicit P3 only |

Proof outlines: MUS02 max/min and order; MUS03 cumulative strict boundaries; MUS04 positive weighted partition; MUS05 reduced-fraction divisibility; MUS06 floor inequalities/triangle inequality; MUS07 action uniqueness and abelian cancellation; MUS08 integer subgroup/floor; MUS09 extrema; MUS10 endpoint inequalities; MUS11 positive affine order embedding and scaling; MUS12 algebra; MUS13 double complement and endpoint inequalities; MUS14 associativity plus explicit occurrence bijection (requires concrete ID model); MUS15 telescoping; MUS16 difference of anchors; MUS18 witness. MUS01/MUS17 require checker and independent predicates, not tautological soundness. Future targeted proofs, exact roots/axiom closure and independent semantic tests before machine claims; no unrelated dependency audit. No implementation here.

## 10. Actual bounded diagnostics

Transient JS calculations, normalized BigInt rational pairs for time and integer cents for synthetic pitch. Not repository code or Lean execution. Enumerate explicit domains:

| Diagnostic | Domain | Cases | Violations |
|---|---|---:|---:|
| Positive affine time | all ordered pairs of 21 positive spans with endpoints 0,1/2,...,3; a in {1/2,1,3/2}; b in {-1,0,1/3} | 3969 | 0 |
| Retrograde | same ordered span pairs, H=3 | 441 | 0 |
| Grid divisibility | n=0..24,d=1..12,D in {1,24,480,840}, reduce n/d | 1200 | 0 |
| Coordinate translation/reflection | ordered pairs of N5 coordinates and k/axis in {-430,-170,0,170,430} | 125 | 0 |
| Meter location | lengths 3,5/2,4, t=0,1/2,...,9 | 19 | 0 |
| Tempo strict increase | all strict pairs of 0,1/2,...,5 with cuts/rates §3 | 55 | 0 |
| Endpoint quantization | all spans endpoints i/8 tick, i=0..32, ties up | 528 | 0 order/error violations |
| Partial coordinate composition | N5, k,j each in {-430,-170,0,170,430}; both sequential targets exist | 19 chains | 0 coordinate violations |

Reproduction: enumerate spans by integer indices 0<=s<e<=6, compute overlap/strict precedence/touch directly from endpoints. Check duration scale, overlap-length scale, booleans; retrograde double map and reversed precedence. Tick test exact multiplication integral vs reduced denominator divides D. Pitch compare direct differences and reflected differences. Meter check unique containing bar and round-trip, tempo compare F values. Quantization uses floor((2*i+8)/16) ticks; endpoint error <=4 eighth-ticks and duration error<=8. 100/528 spans collapsed to zero ticks, expected counterexamples not error-bound violations. Partial composition counts 45 first-target successes with multiplicity over second shift options, 19 both-target chains. P3 directly checked distinct IDs, allowed pitches, positive durations and bounds, monophony and multiplicity (4 events,3 span keys). Synthetic uncertainty subtraction [240,280], common-offset interval exactly 260. These bounded diagnostics do not prove general theorems or actual instrument suitability.

Additional analytic countermodels: arbitrary bar pairs alias boundary; touch is not overlap; overlap nontransitive; onset tempo wrong for span crossing change; fixed grid not universally exact; quantization collapse; same-span key loses multiplicity; index shift not constant cents; nonzero translation unavailable; composition domain may differ; equal coordinate not label identity; pitch class loses register; correlation tightens marginal bounds; dilation zero invalid; retrograde H-t as start may exceed horizon; repeat without renaming collides; pitch-only and time-only transformations do not guarantee lyric, vocal or cultural validity. Self-review retained distinctions between finite set and ambient group, rational target and measured Hz, endpoint transform and pointwise image, and optional FRT adapter. No independent human review.

## 11. ADR-FTSJM-004 and stage recommendation

**Proposed:** independent exact rational score core and typed occurrence IDs; separate ambient pitch group/coordinate from finite/evidence-qualified playable labels; optional meter/cycle/tempo maps, partial transforms, provenance and loss certificates; validated external grids only at boundary. Use existing general math in a future authorized package; selective Prismriver reuse subject to ADR-001. Preserve previous ADRs. No mandatory 12-TET or 480 PPQ, general parser, tuning corpus, renderer or Suno dependency.

Documentation gate now: pinned evidence, explicit domains/units/empty cases, nonempty synthetic profile, theorem statements and assumptions, countermodels, actual bounded checks, adapter limits, owner review. Present at design level. Stay only for demonstrated material defect in core semantics/consuming interface; optional focused review rather than redundant blanket re-review. No full upstream replay, performance experiment, unrelated CI or proof gate for this documentation-only milestone.

Before later claims: SJ4 actual lyric/carrier semantics, nonempty supported joint candidates, ordered coverage and robust/conditional alignment, explicit transform/removal/substitution conditions, actual lyric grammar/phonology evidence; SJ5 performance timing, articulation/register/breath; SJ6 ensemble measurements/context, pathet/irama/garap and role-specific realization before authenticity claims. SJ7 machine verification of selected implementation, independent predicates/nonvacuity/targeted proof and axiom checks; SJ8 adopted adapter field correspondence/export schema/round-trip; SJ9–10 empirical and artistic evaluation. These assignments are gates for relevant claims, not excuses to assert them early. Preserve FRT R/F/S/E/V and SR acceptance; no FRT changes.

**Recommendation: advance to SJ4 after explicit owner acceptance of this exact SJ3 documentation and authorization.** Independent event, timing and pitch contracts now support specifying alignment. No need to wait for all empirical tuning, full literature, pronunciation or machine verification to specify alignment, but actual linguistic and performance claims remain conditional until relevant evidence. Repair demonstrated material flaws first if found. No SJ4 work in this turn.

Limitations: original tuning tables not acquired, some full texts inaccessible, source rights not fully established, no real tuning measurements, independent human ethnomusicology, Lean compilation/axiom replay, actual MIDI/MusicXML exporter validation, reference audio or vocal analysis. No dataset copied. Source-grounded assistant research draft and finite diagnostics only, not validated scientific theory or production readiness. No merge, deployment, implementation or credit expenditure.
