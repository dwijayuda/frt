# Formal Relationship Theory — Product vision and definition of completion

**Date:** 2026-12-06  
**Status:** proposed long-term project vision; not a report of completed implementation, empirical validation or demonstrated novelty.  
**Companion:** [Research roadmap](research-roadmap.md).

## 1. Mission

Develop a mathematically grounded, machine-verifiable and empirically testable framework for understanding how interpersonal relationships form, evolve, stabilize, deteriorate and end under uncertainty. FRT bridges epistemology, mathematics, relationship science, behavioral science, decision theory and computer science, while respecting the limits of interpersonal knowledge and the autonomy of each participant.

The central research hypothesis is that acquaintance is not merely discovery of compatibility between fixed individuals: agents, knowledge, beliefs, preferences, actions and relationship states can co-evolve. Fixed-preference and pure-discovery models remain useful special cases and competing baselines. This hypothesis is neither established as a universal psychological law nor claimed as novel without comparison to existing work.

Romantic relationships motivate the initial research. The mathematical core remains agent-, gender- and domain-neutral and may later support friendship, family, cooperation, professional relationships and human–AI interaction where appropriate.

## 2. Target ecosystem

| Deliverable | Intended finished product |
| --- | --- |
| FRT Core | General mathematical theory, explicit assumptions, definitions, theorems and countermodels |
| FRT Formal | Reproducible Lean 4 library with audited machine-checked results |
| FRT Science | Literature synthesis, operationalized constructs, hypotheses, measurement and empirical validation protocols |
| FRT Simulator | Executable models, reproducible experiments and interactive research playground |
| FRT Engine | Model-based inference, scenario analysis and uncertainty-aware decision support |
| FRT Applications | Research interfaces, API and optional human-facing tools |
| Tractatus | Philosophical interpretation: *Tractatus de Perceptione et Amore*, including epistemic and normative boundaries |

```mermaid
flowchart TD
    FRT[Formal Relationship Theory] --> Core[Mathematical foundations]
    FRT --> Science[Empirical science]
    Core --> Lean[Lean 4 library]
    Core --> Sim[Computational models]
    Science --> Sim
    Sim --> Science
    Lean --> Engine[Relationship reasoning engine]
    Sim --> Engine
    Engine --> Apps[Research and human-facing applications]
    FRT --> Tractatus[Philosophical companion]
```

The theory is the primary research product. Applications are downstream and optional, not a condition for publishing foundational mathematics.

## 3. Mathematical scope

| Domain | Research question |
| --- | --- |
| Perception and epistemology | What does an agent observe, believe or know about others? |
| Preferences and attraction | How are preferences and attraction represented, formed and revised? |
| Compatibility | When and under which objectives are agents compatible? |
| Communication | How do messages, disclosure and actions change information? |
| Reciprocity and choice | How do mutual interest, alternatives and choices interact? |
| Commitment and trust | Under what assumptions do trust and commitment emerge, persist or fail? |
| Loyalty | How can commitment persist in the presence of alternatives or changing preferences? |
| Dynamics and networks | How do agents, relationships and surrounding networks co-evolve? |
| Uncertainty and identifiability | Which latent properties and mechanisms can be distinguished from observations? |
| Ethics and consent | Which decision rules and protocols preserve autonomy, consent and privacy? |

An illustrative state abstraction is

$$
R_t=(X_t,K_t,P_t,C_t,E_t),
$$

where $X_t$ contains individual states, $K_t$ denotes epistemic records/beliefs, $P_t$ preferences, $C_t$ directed and shared relationship states (including commitment where applicable), and $E_t$ external context. A transition may be written schematically as

$$
R_{t+1}\in F_t(R_t,\mathbf{a}_t,\varepsilon_t).
$$

Here $\mathbf{a}_t$ denotes an action profile and $\varepsilon_t$ exogenous events. These equations are illustrative, not a canonical specification; history-dependent transitions and nondeterministic models are permitted. Deterministic, Markov and probabilistic assumptions must be made explicit rather than imposed universally. Distinguish the world state from agent observations; do not identify reported feelings, attraction, behavior, commitment and consent.

## 4. Formal library and candidate results

Extend the existing architecture in the research roadmap according to proof dependencies rather than replacing it with a speculative directory tree. Target reusable modules covering agents, histories, observations, epistemic logic, belief and communication, preferences and choice, directed/shared relations, dynamics, networks, identifiability, decision theory and normative protocols.

Candidate results include:

- Observational indistinguishability and impossibility of inference under specified information structures.
- Conditions under which communication refines knowledge, and countermodels for forgetting or unreliable evidence.
- Separation of mutual attraction, mutual knowledge and common knowledge.
- Preference reversal and path dependence under endogenous transitions.
- Observationally equivalent discovery and co-evolution mechanisms, with distinguishable interventions where feasible.
- Conditional stability of reciprocal commitment, including cases with changing alternatives and preferences.
- Robust decisions and abstention under model ambiguity; impossibility of guaranteed relationship outcomes when assumptions permit adversarial or incompatible responses.

These are research targets, not a declaration that the results are proved, novel or empirically true. Maintain the existing theorem registry and IDs, exact assumptions, source attribution, proof status, counterexamples, interpretation, limitations and axiom audits. Prefer small verified results over inflated counts. A fresh clone must build under a pinned Lean toolchain, with tests, CI and no sorry/admit or unapproved axioms. Machine checking establishes conditional mathematical validity, not the validity of the human-behavior assumptions.

## 5. Computational relationship laboratory

The simulator should support finite models and later stochastic or longitudinal models, with reproducible configurations, seeds, parameter sweeps, sensitivity analysis and comparison to baselines. Target scenarios include mutual and unrequited attraction, miscommunication, preference change, alternative partners, trust, stable commitment and relationship breakdown. Support both dyads and networks where models warrant it.

An interactive playground could expose model parameters (e.g. reciprocity, communication effectiveness and preference volatility), trajectories, observation histories and model uncertainty. Toy curves and synthetic examples must be clearly labeled; they are not measured probabilities or individual predictions. Report the boundary between verified Lean computations and unverified external simulations, and test shared finite examples.

## 6. Empirical science and validation

Integrate evidence from interdependence theory, attachment, responsiveness, self-expansion, investment/commitment models, social psychology, behavioral economics, communication and dyadic longitudinal methods. Use the research roadmap's bibliography and search protocol as the starting point. Compare against existing dynamical, epistemic, causal and statistical frameworks; explicitly document overlap, contradictions and negative findings.

Practical relationship and communication books may inspire candidate hypotheses or scenarios, but anecdotal claims do not become scientific assumptions or empirical findings without evaluation. Respect copyright and data licenses; do not import private conversations or restricted texts into the public repository.

The validation pipeline should define constructs and measurements, distinguish self-reports from latent states, preregister hypotheses where practical, compare competing models and baselines, document data provenance and missingness, avoid dyad/time leakage, quantify uncertainty and calibration, and evaluate generalization. Human-subject research requires informed consent, appropriate ethics review and privacy safeguards. When suitable data are unavailable, provide a protocol and explicitly mark validation as unperformed.

## 7. Reasoning engine and applications

A possible downstream engine takes structured observations, a model class, assumptions, and user-specified goals and values. It returns compatible hypotheses, evidence provenance, identifiability limits, conditional implications, uncertainty, robust options and an abstention result when warranted. AI may assist translation to typed claims; it is not a truth oracle and its outputs must remain distinguishable from verified results.

Illustrative case: A and B communicate regularly; B responds warmly, rarely initiates, and agrees in principle to meet without fixing a date. Romantic interest, friendship, developing preferences and politeness may all be compatible with these observations. The engine should not rank these with invented probabilities or claim to know B's feelings. It may identify a specific, low-pressure invitation as one option for clarification, with B free to accept or decline.

Potential applications include a research workbench, interactive simulator, model comparison tool, typed inference API and personal decision-support interface. No surveillance, covert manipulation, partner desirability scores, mind-reading, guaranteed attraction or deterministic romantic predictions. Consent is voluntary, specific and revocable; it cannot be inferred from interest, prior agreement or a model score. Preserve privacy, minimize collected data, and avoid substituting the engine for direct communication.

## 8. Publication program

Working titles, contingent on adequate results and novelty evaluation:

| Publication | Purpose |
| --- | --- |
| Formal Relationship Theory: Foundations | General formal framework |
| A Dynamic Epistemic Model of Mutual Acquaintance | Knowledge and perception under partial observability |
| Preference Formation and Relationship Co-evolution | Endogenous change and path dependence |
| On the Identifiability of Interpersonal Attraction | Limits of behavioral inference |
| A Formal Theory of Commitment and Loyalty | Conditional commitment and stability results |
| Computational Relationship Science | Simulation and empirical model comparison |
| Tractatus de Perceptione et Amore | Philosophical interpretation and limits of formal knowledge |

The foundational paper may retain the existing working title *A Formal Framework for Co-evolving Interpersonal Relationships under Partial Observability*. Publication titles and boundaries are provisional; prefer one coherent defensible contribution over unnecessary fragmentation. The Tractatus is a philosophical companion, not a substitute for proof or empirical validation.

## 9. Release gates and definition of completion

The version labels below describe intended scope, not dates or current branch status. Existing research milestones M0–M6 remain the operational plan; align them with these gates without renumbering the existing theorem or milestone registry. Existing branch/version labels need not imply that a gate has been achieved.

| Target | Definition of completion |
| --- | --- |
| v0.1 | Coherent foundations, pinned reproducible build, audited basic theorems and finite countermodels; initial research/assumptions registries (M0–M1) |
| v0.5 | Core formal library extended to co-evolution, communication, preferences, identifiability and relevant finite model checks (M2) |
| v1.0 | Integrated theory, verified library, manuscript, documented limitations and reproducible simulation/baseline experiments (M3/M5); empirical protocol if data unavailable |
| v2.0 | Empirically evaluated models, measurement and parameter estimation, held-out comparison, uncertainty/calibration and documented limitations (M4) |
| v3.0 | Optional tested reasoning engine, API and applications with privacy, consent, evidence provenance, abstention and safety evaluation (M6) |
| Mature FRT | Extensible interdisciplinary research framework with reproducible releases, independent critique and ongoing evidence/model revision |

M0–M6 are work packages, not a strict calendar sequence; manuscript and empirical design can proceed alongside formal work. Do not claim a gate passed solely because code was written or a branch name contains a version.

For each release, publish the commit/tag, exact build and test commands, CI results, theorem/axiom audit, reproducible examples, known open problems, empirical evidence status and any deviation from the planned scope. Choose a license before inviting external reuse. Treat unresolved research questions and negative results as legitimate outputs.

### Integrated completion baseline

This baseline defines the autonomous program's first integrated delivery. The release versions above retain their existing assurance requirements, and foundational work can still qualify independently. Completion of the integrated program requires each row below to have an independent passing decision for its declared scope. Record the decisions in [the repository map](INTEGRATION-REVIEW.md) and use the source registries linked there.

| Dimension | Required evidence |
| --- | --- |
| Mathematical | A coherent semantics connects partial observation, directed and shared relationships, history-dependent co-evolution, uncertainty, actions and revocable consent. Use reusable Lean results and explicit bridge results where the executable and formal models meet. Provide exact assumptions, countermodels, theorem and axiom inventory, and reproducibility for every result used at the declared release boundary. Complete applicable independent checking, including RA-01. |
| Explanatory | Reconcile existing ontology and question IDs across the declared families below. Cover their major phenomena with definitions, competing mechanisms, assumptions, research sources, counterexamples and practical implications where supported. Record conceptual, formal, computational, empirical and educational status independently. Render that same evidence in a representative held-out evaluation. |
| Scientific and philosophical | Compare applicable empirical findings and competing mechanisms, with provenance and conflicting or negative evidence visible. Reproduce selected model, sensitivity and held-out empirical evaluations using lawful data where suitable. Record unperformed study protocols and their open evidence requirements. State which ethical premises support conclusions about consent, dignity, responsibility, forgiveness or obligation. |
| Educational | Deliver a readable Book and a searchable Encyclopedia from the shared claim and question registry, supported by the Scientific Library's source and reproducibility links. A learner can explore major relationship stages in Worlds and inspect what its scenarios demonstrate. Check accessibility and evaluate comprehension under the declared evidence and applicable release requirements. |
| Practical | Users can complete the declared Worlds interactions and replay them within the documented scope. The reasoning engine can expose assumptions, compatible alternatives, conditional options and abstention, with tests for privacy, autonomy and unsupported conclusions. Run the applicable usability, replay and qualification checks. |
| Operational | A single navigation and dependency map leads to the relevant maintained source. Internal gates use [independent AI acceptance](INTERNAL-ACCEPTANCE.md). Demonstrate dependency-aware verification with trusted evidence reuse, conservative mixed and unknown cases, and measured savings on comparable workloads with equivalent assurance. Preserve any required exact-head execution and verify all applicable integrated release obligations. |

The declared families cover individual change and motivation, attraction and courtship, communication and intimacy, trust and commitment, autonomy and boundaries, conflict and harm, betrayal and repair, separation and grief, family and friendship, communities and social networks, and cultural, moral, religious and existential accounts. Include relational contexts beyond romance where existing theories or evidence support them. Confirm coverage by reconciling each family with the ontology and mapping its core questions to the relevant explanations and evidence. Record a defensible uncertainty or impossibility result when the available observations do not identify the requested conclusion. Place optional elaborations and questions outside the declared scope in the research backlog.

#### Held-out evaluation

The [explanatory evaluation scope and rubric](RELATIONSHIP-EVALUATION.md) maps the required families to the existing registries and defines the question-level decision criteria.

Before running the held-out evaluation or inspecting candidate outputs, independent reviewers freeze the required ontology and core-question crosswalk, scope of material gaps, criteria for each completion dimension, item set, baseline sources and scoring rubric at a named revision. Preserve any earlier frozen version and its results when amending a criterion through independent review. Use strata that span the declared families, multiple relationship settings and conceptual, empirical, causal, practical, moral and counterfactual questions. Keep prompts held out from implementation and check for paraphrases of worked examples. Include rival explanations, items that require abstention, and situations in which considering autonomy or harm changes the available options. Compare with the strongest applicable domain research and a fixed, credible ordinary-advice baseline. Run comparisons with the same question text and conditions.

Reviewers inspect the validity of the premises, empirical provenance, applicability of formal results, handling of rival mechanisms and uncertainty, and practical and ethical implications. Calibrate them with known valid and invalid examples before scoring. A core explanation passes when it is supported under its declared scope, appropriately qualified, and at least as defensible as the credible comparison on that question. An unsupported inference about a person, invalid source or theorem claim, unsafe recommendation, or failure to abstain under material ambiguity requires correction before acceptance. Record disputes and scope limits. Summarize results by family and question type so an average cannot hide a material gap. Empirical generalization requires appropriate empirical evidence even when the explanation passes an AI evaluation.

External research obligations keep their own ledger and responsible authority. When appropriate human evidence is unavailable, publish the feasible protocol and narrow the associated claim or leave its gate open. The program may complete a declared theoretical or computational evaluation with those limitations; it may claim integrated completion only when every mandatory obligation for that integrated scope has been met.

## 10. Scientific contribution and ultimate vision

FRT draws on existing theories of games, information, decisions, dynamical systems, epistemic logic and interpersonal relationships. It may become a useful distinct framework if it demonstrates rigorous integration, genuinely novel or domain-specific results, explanatory value, empirical adequacy and advantages over relevant alternatives. No equivalence in scientific stature to established disciplines is asserted.

The long-term aspiration is an open and reproducible science of interpersonal relationships (subject to an explicit licensing decision): mathematical foundations, machine-checked proofs, empirical evidence, computational models and responsible practical tools. Its most valuable achievement may be to clarify what can be known, inferred or ethically influenced, and what must remain uncertain when autonomous individuals encounter one another.

## FRT Worlds integration

The [FRT Worlds vision](FRT-WORLDS-VISION.md) describes the playable application and its relationship to this research program. See the [scenario registry](FRT-WORLDS-SCENARIOS.md) and [evaluation protocol](FRT-WORLDS-EVALUATION.md) for implementation scope and research boundaries.
