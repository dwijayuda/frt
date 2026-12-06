# Living World — motives, effort, development and relationship life cycle

Status: LW01–LW04 illustrative finite simulation and executable tests. No new Lean proof, causal finding, fitted psychological model or empirical validation is claimed. The existing scientific Journey and formal library remain primary. This is an initial playable vertical slice, not a universal relationship theory.

## Research comparators and scope

- Conroy-Beam (2021), Couple Simulation, DOI 10.1177/1088868320971258 (check publication and compare matching algorithms before novelty claims).
- Rusbult investment model; Tran, Judge and Kashima (2019), updated meta-analysis, DOI 10.1111/pere.12268. Satisfaction, investments and alternatives are distinct constructs; correlations must not be copied as causal transition coefficients.
- Righetti et al. (2020), sacrifice meta-analysis, DOI 10.1037/bul0000297; distinguish willingness, behavior, satisfaction and cost.
- Rusbult et al. (2009), Michelangelo phenomenon; self-development can be supported by partners, not imposed.
- Slotter, Gardner and Finkel (2010), self-concept after breakup, DOI 10.1177/0146167209352250.
- [Existing multidimensional research](MULTIDIMENSIONAL-PREFERENCES.md), [relational dynamics](RELATIONAL-DYNAMICS.md), [unified guarded dynamics](UNIFIED-DYNAMICS.md), [all-horizon identification](ALL-HORIZON.md).

Relationship motive (why), preference (what qualities), perceived qualities (available evidence), actual qualities (latent state), attraction and current willingness are distinct. Survival/reproduction is an evolutionary level of explanation, not a universal conscious objective. Religious and spiritual motives and categorical values are distinct from status, resources or family goals. The first scenario includes affection, family, spirituality, security, growth, autonomy, material goals and status as editable integers; these are not validated scales. Add companionship, care, intimacy, exploration and social norms as independent constructs after specifying semantics and measurement rather than adding unused sliders.

## ODD-style model description

Five fictional agents, fixed discrete event order, deterministic policy, no stochastic claim. Each owns five qualities (health, skills, resources, communication, status), five evaluation weights, eight motives, categorical values, a seeking flag, time, energy, money, and last observed other-agent profiles. Each unordered pair has a lifecycle pre/in/post and history of meetings, investment, support and formation refusals. One active tie at a time is a declared restriction, not a general FRT axiom. No obligation to form or maintain ties.

LW01: development costs 2 time, 2 energy, 1 money and adds one bounded quality point; work consumes time and energy and adds money; rest consumes time and restores energy. Next day replenishes time and partially restores energy. This is synthetic accounting, not a human productivity function. Money and the resources quality are separate. Agent time and energy cannot be overdrawn. Direct profile editing is a separate researcher intervention and costs no resources.

LW02: a jointly accepted meeting updates both local remembered profiles. Evaluation is a normalized weighted sum of last observed qualities with an optional categorical value constraint and threshold 5. Unknown or zero total weights abstain. The actual qualities, local memory and evaluator are separate. No universal desirability, probability or actual attraction is inferred. Meetings assume perfectly revealed toy profiles. Real disclosure would require separate scoped voluntary grants and noisy observations.

LW03: formation requires both current synthetic policy acceptances and available capacity, a previous meeting, seeking flags and no current active ties. A formation refusal closes formation offers and further proposed meetings in this deliberately conservative slice until the declining agent explicitly reopens. It does not create a general rule about friendship or real consent. Maintenance is a distinct bilateral shared-support action with both resource costs, investment and received support records. Withdrawal/end is unilateral and final for that specific pair in this slice. No reconciliation, real-world consent determination or implied authorization from relationship status. Post state retains history; agents can meet other eligible people. Singlehood is valid. The agent-mode user chooses actions of one fictional agent; the counterpart's stipulated policy remains independent.

LW04: autonomous turns rotate actors. Depending on locally held profiles and their motives, agents choose support, formation, exploration, work, development or rest. A depleted actor advances the day. Motives do not imply complete human utility; family/spirituality/affection vs autonomy affects offer selection, security/material vs growth affects work/development; dominant status vs growth can direct development toward the synthetic status axis, affection vs autonomy affects support. Manual choices obey model guards. Observer view shows public events and ties; local and researcher views reveal selected simulated attributes. Position has no semantic meaning. Replay uses stored snapshots and a new action replaces the future; preserving multiple named futures and reproducible exports are next work.

## Falsifiable mathematical research agenda (not proved)

- RM01: different motive vectors may induce the same policy across all feasible observations; determine identified sets and discriminating interventions.
- RE01: costed effort need not monotonically increase feasible mutual matches, due to opportunity costs and unknown preferences; construct explicit counterexamples.
- AD01: actual quality improvement does not imply a change in a stale observation or mutual eligibility.
- RF01: compare static two-sided matching baselines with endogenous qualities, preferences, opportunities and capacity.
- RC01: distinguish investment, satisfaction, welfare and stability; a stable tie is not necessarily desirable. Test mutual maintenance and autonomous exit.
- RL01: post-relationship history and altered individual states may affect later relationships; identify against selection and measurement drift.

Future: finite Lean resource conservation and pair-state transition invariants; map to guarded kernels; explicit preference and motive dynamics, goal congruence and directional attraction; independent measurement and uncertain perception, qualified autonomy/consent, multi-period cost optimization, financial vs perceived economic properties, alternative opportunities, calibrated relationship quality, recovery and identity changes, preserved counterfactual branches and uncertainty-aware output. No real-person data or empirical claims.

Run `cd worlds && npm test && npm run build && npm run test:e2e`. Tests cover accounting, stale beliefs, formation, refusal/reopen, maintenance, unilateral exit, deterministic replay and browser interaction.

## Narrow formal bridge

`FRT/Research/LivingWorld.lean` formalizes a single resource debit, the minimal pair lifecycle, and the observation-only evaluator invariance. These are elementary conditional lemmas; they do not establish full TypeScript/Lean correspondence, psychological validity or novelty. Voluntary reflection spends one time and one energy to increment a preference weight; shared-support refusal has a distinct scope and may be reopened only by the declining participant. The seeking flag is publicly available in this toy model; autonomous formation ranks locally remembered profiles, not actual hidden partner properties. Post-relationship recovery remains ordinary rest/development rather than a validated breakup process.

Status is a hypothetical social-recognition attribute, not a ranking of human worth. A distinct status motive can direct the agent's development action. Material motive affects the work decision; the financial balance is distinct from perceived resources quality. All numerical defaults are arbitrary teaching presets. The conservative closed-connection guard blocks repeated meeting attempts after a formation refusal. Relationship-specific attraction, autonomous dissolution, recovery and broader life-course motives still require richer models.

The researcher comparison panel shows both directions of evaluation and actual versus last-observed attributes side by side. A regression example increases every quality to 10 while changing the value category: the receiving agent's weighted score becomes 10 but the hard value constraint fails and formation is declined. This is an exact counterexample in the declared toy model to the idea that higher numerical attributes necessarily imply reciprocal eligibility. It is not a claim about how people universally evaluate partners.
