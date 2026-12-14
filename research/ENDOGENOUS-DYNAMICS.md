# ED01–ED04: endogenous contact, causal bounds and time-varying dynamics

Baseline c9e8671, exact-head CI 47675688280 passed. This increment is a restricted research continuation, not a calibrated relationship simulator. No participant data.

## Literature and audit

Targeted search 2026-12-06: dynamic social relations longitudinal dyadic data, emotion inertia coordination responsiveness, VSA stress, homophily contagion confounding, nonparametric treatment effect bounds, cross-lagged panel within-person variation, incremental input-to-state stability. Abstracts and HTML summaries accessed, not systematic full-text review.

- Shalizi & Thomas (2011), https://pmc.ncbi.nlm.nih.gov/articles/PMC3328971/ — latent homophily and influence can be confounded in observational social networks. ED01 is a deliberately simple SCM witness, not a replacement for their result.
- Dynamic SRM, https://pmc.ncbi.nlm.nih.gov/articles/PMC11090398/ — time-varying actor, partner and relationship terms. Model and measurement restrictions matter.
- Emotion dynamics and responsiveness, https://pubmed.ncbi.nlm.nih.gov/30628817/ — inertia and response to relational events; repeated emotion measures, not universal coefficients.
- Extended VSA, https://doi.org/10.1073/pnas.2101402118 — pooled 10 longitudinal studies of 1,104 married couples; stress, enduring qualities and behavior interact. Not justification for treating stress as exogenous in all settings.
- Hamaker et al. (2015), https://pubmed.ncbi.nlm.nih.gov/25822208/ and relationship-specific overview https://doi.org/10.1111/jomf.12999 — distinguish stable between-person differences from within-person dynamics; lagged prediction is not automatically causal.
- Nonparametric bounds and sensitivity analysis, https://pmc.ncbi.nlm.nih.gov/articles/PMC4317325/ — ED02 specializes established Manski worst-case bounds to binary finite cohorts.
- Incremental input-to-state stability, https://doi.org/10.1016/j.automatica.2025.112406 — ED03 uses elementary norm bounds and invariant envelopes, not a novel control theory result.

Existing FRT already models arbitrary histories, counterfactuals, stochastic reciprocal copying and fixed-point counterexamples. Avoid repeating these as novelty. Corrective targets are endogenous contact, no exchangeability assumption, time-varying signed feedback, disturbance and local reaction to refusal distinct from joint permission.

## ED01 — endogenous contact observational equivalence

Let U_t be readiness, ordinary voluntary exposure A_t=U_t. Influence model Y_t=A_t; selection model Y_t=U_t. For every finite readiness sequence, including correlated/history-dependent sequences, observed (A,Y) traces coincide. Under hypothetical A=false,U=true, predictions differ. This is perfect confounding/lack of overlap by construction; does not establish nonidentification under all designs. A hypothetical intervention does not authorize forcing contact; voluntary opportunities or consented observations require their own causal design.

## Separation example for RB39

In the [reader comparison](../docs/AFTER-SEPARATION-CONTACT-AND-SUPPORT.md#compare-contact-and-practical-support), the abstract input U denotes high practical load for one person. A denotes an in-person meeting and Y a record of higher distress. The ordinary trace observes a quiet week with both inputs false and a demanding week with both true. The outcome law is either Y=A or Y=U as in ED01.

The quiet week's inputs stay fixed. Three hypothetical arrangements set one or both of the demanding week's inputs to false. Setting only A to false leaves Y true under the common-cause model. Setting only U to false while holding A true leaves Y true under the contact-effect model. Setting both to false gives the same observed outcome in both models. These are comparisons of stipulated inputs. Actual task completion, eligibility, agreement, time dynamics and a person's emotional experience remain separate questions. The historical RB39 fixture and proof retain their original scope.

```sh
python -m \
  simulations.endogenous_dynamics \
  --separation &&
python -m unittest discover \
  -s tests \
  -p test_endogenous_dynamics.py
```

## ED02 — sharp finite-cohort causal bounds

For a well-defined binary exposure and binary outcome with consistency, assume a fixed cohort and no unspecified interference/treatment versions. Potential outcomes may depend on latent readiness; no ignorability, randomization, monotone effects or positivity assumed. Observed cell counts n00,n01,n10,n11 encode exposure then outcome. Missing potential outcomes can create benefit in cells 00/11 and harm in 01/10. Every integer effect count d in [-(n01+n10), n00+n11] is attainable by allocating missing outcomes within those cells; divide by positive cohort size for average effect. Lean formalizes the sharp count characterization, not a causal identification claim without consistency.

Example observed counts (40,10,10,40) imply exposed outcome rate 80%, unexposed 20%, observed contrast +60 pp, but causal average effect can range from -20 to +80 pp. Same data permit negative, zero, positive effects. For longitudinal relational systems, define complete intervention regimes and affected units explicitly; the simple bounds do not solve interference, informative dropout, dynamic confounding, or feedback. Future work: regime-level outcomes, sensitivity and voluntary designs.

## ED03 — time-varying feedback, disturbance and switching

Use signed two-dimensional deviations x(t+1)=M(t)x(t)+u(t), optional shared symmetric clipping, where matrices and shocks can change every round. Coordinates are abstract deviations, not calibrated feelings. For two trajectories with the same matrix schedule and common clipping, infinity-norm distance satisfies d(t+1)<=||M(t)||_infty*d(t)+||u(t)-v(t)||_infty. The Python algorithm uses exact rational arithmetic. It is not valid if the state changes the matrix schedule differently, unless an appropriate joint Lipschitz bound is justified.

The Lean robust_envelope theorem generalizes a fixed gain to arbitrary time-indexed integer gain and shock bounds, using a positive common scale. Given initial d(0)<=B and g(t)B+s(t)<=scale*B, and verified step inequality scale*d(t+1)<=g(t)*d(t)+s(t), all distances stay within B. It proves conditional invariance, not that human dynamics satisfy the premise, nor matrix/Python correspondence. Common bounds may fail even when each separate regime is stable.

Switching example A=[[0,2],[0,0]], B=[[0,0],[2,0]]; each applied twice sends any state to zero. Alternating A,B from (0,1) produces (2,0),(0,4),(8,0),(0,16),(32,0),(0,64). With shared clipping at 10, reaches alternating (10,0),(0,10). Individual regime stability is insufficient for switched stability. No claim that emotional escalation follows these coefficients. Stability is not safety, satisfaction or welfare.

## ED04 — local reaction without joint permission

Prior task-specific refusal models deliberately stutter the task state. Real refusal may change private beliefs, feelings or goals. Separate local reaction from execution of the proposed joint transition. Lean refusalStep keeps the joint-action component invariant on denial, while allowing arbitrary local state updates; a Boolean witness changes a local bit. This abstract product is not a replacement for scoped authorization, and does not grant permission, imply an actual emotional reaction, or assert that all shared real-world states remain unchanged after refusal. Future integration must distinguish public refusal event, autonomous reaction, and joint-action effect in the existing kernel.

## Support appointments in RB42

The [reader comparison](../docs/WHEN-JOINT-CONVERSATION-PAUSES.md#compare-the-two-permissions) combines two separate examples. ED04's `refusal_joint_invariant` keeps the rejected joint transition from executing, and `refusal_can_transform_local` supplies a witness of local change. The appointment comparison separately reuses the CI06 scheduler. It accepts an offer only with both current grants and a time credit from each participant. The synthetic model supplies the authenticated current grants and time constraints beforehand.

Cora is 0, the other participant in the discussion is 1, and the support worker is 2. The offers in window 0 are `(0,1,0)` and `(0,2,0)`. The first record omits Cora's support grant. The other records omit her joint grant. They vary her support grant or the support worker's available credit. The two offers use distinct grant keys. The outcomes concern allowed synthetic appointments under these conditions. Neither ED04 nor the scheduler represents actual danger, confidentiality, clinical triage or effects on health.

```sh
python -m \
  simulations.communication_release \
  --support &&
python -m unittest discover \
  -s tests \
  -p test_communication_release.py
```

This command verifies the executable RB42 records. Set `FRT_COMMUNICATION_RELEASE_FIXTURES` from the [Lean exporter](../tests/CommunicationRelease.lean) to additionally run the existing Lean/Python correspondence test.

## Reproduction

python -m simulations.endogenous_dynamics
python -m unittest discover -s tests -p test_endogenous_dynamics.py

Five tests cover exhaustive finite count bounds, finite trace comparisons, switching and clipping, envelope comparisons under signed matrices, invalid input. Exact-head CI required; no local execution claimed. Next: nonidentical state-dependent feedback laws, endogenous multiplex exposure, regime-level causal estimands, richer empirical design and FRT Worlds integration.

Continuation: [ED05 fresh relationship episodes](RELATIONSHIP-EPISODES.md).
