# FRT Town v5 — directed loss memories and social life

2026-12-07. Experimental extension of v4, not an empirically validated emotion model or a new Lean result. Prior v4 verification [47818645724](https://github.com/dwijayuda/frt/actions/runs/47818645724) passed. Retain v3 default and exact v1–v4 replays.

## Research basis
- [Fagundes, Getting over you (2012)](https://doi.org/10.1111/j.1475-6811.2010.01336.x) distinguishes maintained attachment to a particular former partner from broader adjustment.
- [Mason et al. (2012)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4495913/) studied 137 recently separated adults, motivating distinct longing, acceptance and contact constructs; their associations are conditional, not causal universal laws.
- [O'Hara et al. (2020)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7709927/) reports associations of in-person ex contact with later distress. Do not force contact, infer motives or treat reminders as necessarily harmful.
- [Nguyen et al. (2022)](https://doi.org/10.1371/journal.pone.0267185) separates preference for solitude from autonomous motivation; neither follows simply from introversion.
- [Balance between solitude and socializing (2023)](https://doi.org/10.1038/s41598-023-44507-7), 178 people over 21 days, found both costs and benefits of solitude; no universal optimum.
- [Need satisfaction in daily well-being (2024)](https://doi.org/10.1111/bjso.12769) motivates separate autonomy and competence in solitary contexts.

## Implemented
- Person-directed and episode-specific memories (other ID, episode ID, separation time, independent longing and relief, last subsequent encounter, later renewal marker). At closure initialize from own satisfaction, commitment, exit choice and reactivity. Decay with own retention each slot. Only the latest unrenewed memory of the actually encountered person receives a small optional reminder increment; not applied to general affect in this slice. An ordinary encounter is not a romantic invitation. Renewal marks rather than erases past memories. No action or boundary follows from memory strength.
- Desired modeled contact each slot: addressed draw channel 84 against .15+.7*social, distinct from actual modeled encounter or successful relationship maintenance count. Gap proxy g'=clip(.85*g+1[desired contact and no modeled interaction],0,10). It is not a loneliness measurement: it ignores interaction quality and unmodeled contacts. A resident with no desired contact and no encounters does not accumulate a new gap increment.
- Optional activity choice, disabled by default. Within the existing discretionary branch, with no explicit venue opportunity, a resident who does not desire contact may choose quiet personal time using channel 85 threshold .15+.5*autonomy. It uses the existing slot, spends no energy, supplies no automatic trait gain or romance reward, and skips encounter participation. Other schedules, boundaries and actions are unchanged. May indirectly change later outcomes through energy and opportunity. A recorded quiet choice can coexist with a subsequent modeled maintenance interaction in the same coarse slot; not a claim of physical isolation all slot.
- v5 uses existing v4 affect/support layer. No new draw channels for old models. v5 controls lifeChoices:false and lossReminders:false. Default v5 does not feed feelings into behavior; optional quiet choice uses social preference, not hidden affect. Preserve old engine outputs in v5 control. Private state accessible only in own resident or explicit researcher view.
- UI uses existing reference-locked ivory inspector; no new public emotion markers, artwork or layout theme. Start new v5 in Research Desk; optional checkbox affects only new town. Existing map, replay and formal guards retained.

## Verification
Unit tests: directed memories, episode distinction, choice versus contact gap, v4/v5 control core parity at seed 74 over 180 slots, exact replay, observer gating, optional choice reachability and mutual partner consistency. Browser test mobile private panel. New CI pending. No proof of comprehensive normative safety or psychological calibration. No production artwork completed.

Reproducible comparison: from worlds run `node --experimental-strip-types scripts/compare-social-lives.mjs > social-lives-results.json`. Eight seeds 73–80, 180 slots, 32 residents; v4 support on/off, v5 no-choice control, v5 quiet choice, v5 no reminders. Report per seed exact config, episode counts, support count, terminal sadness, contact-gap/quiet slots, directed memory count and mean longing; missing v4 metrics null. This is a script, not an executed results archive. Future: report effect heterogeneity and confidence only appropriate to synthetic parameter sweeps, vary retention/response mechanisms and contact definition, preserve denominators.

## Next work
1. Attachment/security as directional, evolving expectations separate from attraction; explicit information and uncertainty, no forced labels.
2. Jealousy: perceived threat versus actual rival, observable evidence only; no action or contact permission from jealousy.
3. Conflict request/response/pause/repair states; independent willingness and withdrawal, distinguish breakups from repair.
4. Independent goals, care and personal fulfillment, integrate existing project research rather than add a universal score.
5. Separate expression selection from private state and use coherent canonical watercolor sprites. Do not substitute emotion meters for a lived visual world. Production panorama and character assets still outstanding.
