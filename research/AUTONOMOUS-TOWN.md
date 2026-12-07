# Autonomous town research record

The implementation asks whether qualitatively different allocation rules produce different pursuit and formation patterns under the same initial synthetic population and exogenous draw keys. This is a model study. Its parameters are synthetic and no human records were imported.

## Evidence register

The review used this repository’s annotated literature, bibliography, existing mechanism experiments and acceptance records alongside the bibliography supplied in the brief. Direct metadata queries to Crossref, PubMed and DOI resolution returned proxy denials. Entries marked **lead** require primary-source verification and fuller review. Entries marked **repository review** rely on the access summaries in the existing literature file. The table does not claim a systematic review, independent full-text access or permission to reuse underlying data. [Existing literature review](LITERATURE.md)

| Question and source access | Population and method | Strength and limit | Representation and test |
| --- | --- | --- | --- |
| Stated preferences versus early interest. **Repository review.** [Eastwick and Finkel, 2008](https://pubmed.ncbi.nlm.nih.gov/18211175/) | Adult speed daters, comparison of stated ideals and early reactions. | Observed behavior and reported ideals differ across measures. The short interaction design has limited transfer to established couples. | Keep preference weights and willingness separate. Vary the mapping and measure bid and formation rates independently. |
| Predicting dyad-specific attraction. **Repository review.** [Joel et al., 2017](https://doi.org/10.1177/0956797617714580) | Two speed-dating datasets with pre-date measures and machine learning. | Actor and partner signals can be easier to predict than unique dyad reactions within these datasets. This bounds the studied prediction task. | Compare lookup scores against policies that use encounter-specific evidence. In real data, validate on held-out dyads and compare actor and partner baselines. |
| Multi-attribute ideal matching. **Repository review.** [Eastwick et al., 2025](https://doi.org/10.1037/pspp0000524) | Registered study across 43 countries and 22 languages. | The repository review records small preference-matching effects. Effect size, operationalization and measurement invariance matter. | Compare similarity with weighted preference matching. The weights are synthetic and do not represent national or gender groups. |
| Relative position, upward pursuit and sorting. **Leads.** [Bruch and Newman, 2018](https://pubmed.ncbi.nlm.nih.gov/30101188/) · [Hitsch et al., 2010](https://doi.org/10.1257/aer.100.1.130) · [Van Bavel et al., 2018](https://doi.org/10.1146/annurev-soc-073117-041215) | Online market traces and demographic literature on education and partnerships. | Attention depends on platform exposure and its measurement. Educational ordering can change across cohorts and populations. Neither proxy is a universal personal ranking. | Keep exposure, directed pursuit and formed ties distinct. Compare upward status, resource exchange and mixed preferences against the encounter comparator. |
| Reciprocal allocation and opportunities. **Leads.** [Conroy-Beam, 2021](https://doi.org/10.1177/1088868320971258) · [Feld, 1981](https://doi.org/10.1086/227352) · [Rosenfeld et al., 2019](https://doi.org/10.1073/pnas.1908630116) | Model comparison, social foci theory and survey work on how couples meet. | Encounter constraints can shape who can pair. Different populations and institutional settings require different opportunity models. | Conditional matching by venue and public groups, separate local willingness, and explicit effort costs. Test rival schedules with identical draw keys. |
| Friendship and repeated contact. **Lead.** [Stinson et al., 2022](https://doi.org/10.1177/19485506211026992) | Retrospective reports of relationship initiation. | Recall, sampling and definitions limit causal claims about friendship transitions. | Keep friendship and attraction in different state variables. Test whether selective repeated contact changes formation without direct preference intervention. |
| Maintenance, support and separation. **Leads and repository review.** [Tran et al., 2019](https://doi.org/10.1111/pere.12268) · [Rusbult et al., 2009](https://doi.org/10.1111/j.1467-8721.2009.01657.x) · [Slotter et al., 2010](https://doi.org/10.1177/0146167209352250) · [Joel et al., 2020](https://doi.org/10.1073/pnas.1917036117) | Commitment synthesis, partner-supported change, self-concept after breakup and pooled longitudinal couple data. | Shared reporting, selection and reverse causality can couple observed measures. Leaving remains a decision by each participant. | Distinct directed satisfaction and commitment, independently chosen effort, repair and unilateral exit. Future validation needs time-ordered measurements around actual events. |
| Model documentation and exploration. **Leads.** [Grimm et al., 2020](https://doi.org/10.18564/jasss.4259) · [The Evolution of Trust](https://ncase.me/trust/) · [Parable of the Polygons](https://ncase.me/polygons/) | Reporting protocol and interactive examples. | Interaction design can motivate hypotheses about learning. Only learner evaluation can estimate transfer. | Model figures and original CSS characters, layered observation and repeatable interventions. Evaluate using the transfer prompts below. |

Evolutionary accounts address possible reasons patterns evolved. The application instead assigns explicit toy motives to decision-makers and estimates no evolutionary, genetic or demographic mechanism. Distinct hypotheses about search costs, age, socioeconomic structures, online visibility, shared values and wellbeing need dedicated evidence and controls. Titles and citations in the bibliography retain their original terminology.

## Results

Reproduce these v1 results from `worlds/` with `node scripts/town-study.mjs --legacy`. The study runs eight paired seeds, 73–80, for 48 slots with 32 residents per world, then contrasts each rival against a mixed-policy open reference. Incoming attention can concentrate under heterogeneous opportunity and preference rules even when there is no explicit upward policy. The table gives descriptive statistics for these eight runs and the pooled proportion of status-directed attempts going to a higher observed status. Use `--legacy --benchmark` for the earlier v1 profiling configuration.

| Rival | Mean formations | Formations range | Mean separations | Upward pursuit |
| --- | ---: | ---: | ---: | ---: |
| Mixed reference | 3.12 | 1–6 | 0.50 | 49.5% (1,963 attempts) |
| Similarity | 7.00 | 4–10 | 1.12 | 44.6% (2,359) |
| Preference matching | 2.62 | 0–5 | 0.12 | 47.2% (1,705) |
| Upward status | 2.00 | 0–4 | 0.00 | 72.9% (1,714) |
| Reciprocal effort | 2.38 | 0–5 | 0.00 | 47.2% (1,715) |
| Status exchange | 2.12 | 0–6 | 0.00 | 44.4% (1,726) |
| Opportunity constrained policy | 5.12 | 2–8 | 0.75 | 43.8% (2,259) |
| Group-constrained meetings | 5.75 | 3–9 | 1.50 | 47.6% (1,314) |
| Stable preferences | 3.12 | 1–6 | 0.50 | 49.5% (1,963) |

Rounding uses two decimal places for means. The higher-status exposure comparator is 43.8% for the upward rule and 43.9% for the mixed reference. The difference in pursuit proportions coexists with fewer simulated formations under the upward rule in this run. The increased formation counts under grouping are consistent with repeated contact among fewer people, which is a candidate explanation to test by matching the number of unique encounters and measuring repeat rates. Disabling adaptation yielded the same aggregate outcomes over this short horizon. Longer runs and a targeted treatment contrast are needed to distinguish weak effects from insufficient exposure.

After 160 slots, seed 73 produced 459 first contacts, 209 friendships, 21 mutual-interest events, 18 formations, 11 conflicts, 8 repairs and 12 separations. No relationship was initialized. Synthetic headless timings from one machine were approximately 0.4 s, 2.1 s and 4.8 s for 32, 100 and 200 residents over 160 slots. They measure simulation and state copying, excluding rendering and startup. Encountered pair counts rose from 459 to 3,083 and 8,003, so larger and longer worlds need memory profiling. No population above 40 is offered on the map.

## Venue scheduler audit and v2 replay

In v1, training assigned residents to a venue and returned before registering them for that venue's encounter lottery. This removed every resident training at a public venue from the stated matching pool. In v2, education and fitness training use the same venue and optional group eligibility as other activities. Home still has no encounter lottery. Matching can leave an eligible resident unmatched. An encounter and its measured attributes do not create authorization or establish romantic willingness. Existing v1 replay records and experiments on them use their original scheduler.

Run `node scripts/town-study.mjs --venue-audit` from `worlds/` for both versions. The table sums runs for eight prespecified seeds 73–80, open access, mixed policies and 32 residents per world. Each unique-pair count is per world before pooling. The two horizons share the same prefixes.

| Slots | Version | Encounters, including repeats | Distinct pairs | Growth events | Formations | Separations |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 48 | v1 | 3,813 | 2,361 | 831 | 25 | 4 |
| 48 | v2 | 4,114 | 2,463 | 815 | 25 | 2 |
| 160 | v1 | 13,164 | 3,691 | 2,111 | 122 | 65 |
| 160 | v2 | 13,972 | 3,759 | 2,116 | 118 | 61 |

Encounters rose in all eight seeds at both horizons. In one seed the 48-slot count of distinct pairs fell by eight. At 160 slots, formations decreased in four seeds, increased in two and were equal in two. These are coupled trajectory comparisons. Extra eligible residents change which partners get matched and later change budget and availability, so the difference cannot be attributed to one mediator. The two-resident seed-6 fixture isolates the scheduling rule in one slot with matched training activities.

## Episode renewal comparison in v3

Run `node scripts/town-study.mjs --episode-audit` from `worlds/`. Eight paired seeds, 73–80, each run for 240 slots with 32 residents and open access. Both arms use v3's current-scope guard and separation schedule. The comparison changes only whether two participants may reopen a romantic possibility.

| Arm | Formations | Separations | Reopened opportunities | Renewed episodes |
| --- | ---: | ---: | ---: | ---: |
| Reopening disabled | 165 | 104 | 0 | 0 |
| Reopening enabled | 167 | 105 | 11 | 2 |

In seed 74, Dara and Lea formed episode 1 at slot 62 and closed it at slot 77, then opted into a new opportunity at 158 and formed episode 2 at 171. With one local value requirement unmet at the reopening slot, the original episode stays closed and the opportunity does not open. The two renewals occurred in distinct worlds, seeds 74 and 75. These totals describe this model and run horizon. Reopening, re-formation, further separation and welfare are different outcomes. Episodes in the same world can compete for time, resources and other partners. [Episode assumptions and verification](RELATIONSHIP-EPISODES.md#fieldwork-integration-and-runtime-checks).

## Research gaps and evaluation

Agents treat their most recent observations as exact snapshots. Observation uncertainty, selective disclosure and perceived compatibility should be represented explicitly for studies of identifiability. The current opportunity comparator is pooled. Estimating specific forms of assortative or upward pairing needs declared directional groups, comparable opportunity sets, sensitivity to sorting and inspection of unobserved alternatives. The current exchange and opportunity rules are deliberately small heuristics. Recovery, partner development and competing life goals remain simplified. The v3 episode model allows renewed romance after a mutual reopening, with motivation represented by a narrow synthetic score and draw. It does not model shared physical residence, welfare or reasons for changing one's mind. The paired studies supply descriptive synthetic variation.

For learner evaluation, use pre/post prompts with fictional scenarios. Ask participants to explain why (1) training can change an actual trait while an acquaintance’s impression stays constant, (2) high attention can coexist with low compatibility with a particular person, and (3) mutual interest cannot substitute for reciprocal choice. Counterbalance the guided and autonomous versions and score responses with a preregistered rubric for actual state, perception, preference, opportunities, attraction, choice and transformation. Record time to first discovery and accessibility barriers. No learner evaluation or calibration has been conducted.

## Audience-specific event retention

The earlier observer view retained the 180 newest raw events and then selected public events involving the followed resident. High hidden-event volume could remove publicly visible items even when the viewer received no replacement. With a buffer that holds one event, a visible event followed by an invisible event produces an empty display if the newest event is selected first. Lean proves that filtering first avoids this, and that incrementally retaining only visible events gives the same bounded result as filtering the full log and capping it afterward. The proof uses newest-first lists. The runtime uses chronological arrays, drops the oldest item when an audience reaches capacity, and tests that order against a separately gathered reference trace.

Run `node worlds/scripts/town-study.mjs --observation-audit` from the repository root. With seed 74, 32 residents and 220 slots, the shared-cap comparator missed at least one of the last five eligible public events in 5,929 of 7,040 followed-resident slots. The per-audience cap matched the reference in every slot. This is a rendering and retention comparison on the same simulated event trace. It does not change the resident decision policy. In addition to the map's public view, the resident view displays only the selected resident's own events and delivered notices. Observer-following sees public items only. An undisclosed interest is shown to its author, a declined invitation to both people who took part, and mutual unexpressed interest to the researcher. The resident impression panel shows cached values and last encounter times. Only the research view compares that cache to hidden actual traits.

The result is scoped to recorded audiences and equal visible events. Private states can still affect later public behavior or which encounters occur. A visible timestamp or absent expected contact can carry information under an observation model. The retained feed is a teaching interface, with adaptive beliefs and forgetting separate research questions. Interpreted systems supply the prior idea that agents reason from local state. Dynamic epistemic logic studies how private and public announcements alter information. The Fieldwork correction concerns a bounded implementation of a stipulated observation channel. [Fagin et al.](https://mitpress.mit.edu/9780262562003/reasoning-about-knowledge/), [Baltag, Moss and Solecki](https://ir.cwi.nl/pub/4497/).
