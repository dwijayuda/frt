# FRT research roadmap
Version 0.1 — 2026-12-06. Exploratory scoping review, not a systematic review or a novelty certification.

The [transformation roadmap](TRANSFORMATION-ROADMAP.md) extends this program with coordinated tracks for love, moral agency, virtue formation, flourishing, Lang, empirical validation, Worlds, and integration.

## Mission
Develop a reusable, machine-verifiable framework for how agents' states, knowledge, beliefs, preferences and relationships change together under incomplete information. Romantic relationships motivate the initial examples. Keep the core agent- and domain-neutral. Mathematical proofs are conditional; psychological hypotheses require observations; normative choices must be labeled.

## Prior work and research gaps
Start with these verified source links, then expand via backward/forward citation searches, PhilPapers, PsycINFO (if accessible), OpenAlex, Crossref, Semantic Scholar, arXiv, Google Scholar, and Lean/Isabelle/Coq repositories. Record exact search terms, dates, eligibility, bibliographic IDs, study methods, limitations, contradictory results, overlap with FRT, and full-text/abstract access status. Do not claim comprehensive coverage or novelty absent a systematic comparison.
- Fagin et al., Reasoning About Knowledge: https://mitpress.mit.edu/9780262562003/reasoning-about-knowledge/ — interpreted systems, local-state equivalence, knowledge.
- Dynamic Epistemic Logic: https://plato.stanford.edu/archives/sum2024/entries/dynamic-epistemic/ — public/private information and ontic updates.
- Preference Logic: https://plato.stanford.edu/entries/logic-preference/ — revision, partial preference order, preference dynamics.
- Rusbult & Van Lange (2003), Interdependence, Interaction, and Relationships: https://doi.org/10.1146/annurev.psych.54.101601.145059 — transformation of motives and interdependence.
- Paul (2014), Transformative Choice: https://academic.oup.com/book/7934/chapter-abstract/163546972 — changing values and experiential knowledge.
- Joel et al. (2017), Is Romantic Desire Predictable?: https://doi.org/10.1177/0956797617714580 — failure to predict unique attraction from studied pre-date variables, not universal impossibility.
- Joel et al. (2020), relationship quality across 43 longitudinal studies: https://pubmed.ncbi.nlm.nih.gov/32719123/ — relationship-specific predictors and difficult-to-predict change.
- Borsboom et al. (2021), Theory Construction Methodology: https://doi.org/10.1177/1745691620969647 — target phenomena, prototheory, formal model, explanatory adequacy, overall evaluation.
- Reis & Gable, Responsiveness: https://www.sciencedirect.com/science/article/pii/S2352250X15000482 — enacted and perceived responsiveness.
- Investment model and commitment dynamics: https://doi.org/10.1177/0265407515584493 — satisfaction, investment, alternatives, responsiveness.
- Aron et al. (2022), Self-expansion motivation and inclusion of others in self: https://doi.org/10.1177/02654075221110630 — evolving self-concept.
- APIM: https://doi.org/10.1080/01650250444000405 — actor and partner associations; not automatically causal.
- Dyadic longitudinal models critical review (2023): https://doi.org/10.1111/pere.12468.
- Dynamic social relations model: https://pmc.ncbi.nlm.nih.gov/articles/PMC11090398/ — temporal actor, partner and relationship effects.
- Dynamical models of love: https://pubmed.ncbi.nlm.nih.gov/15233877/ — nonlinear dynamical systems; compare Gottman's mathematical marriage models and vulnerability-stress-adaptation, relational turbulence, attachment, ideal standards and developmental theories.
- Toward a science of relationship forecasting (2025): https://pubmed.ncbi.nlm.nih.gov/41428531/ — dynamic complex systems and forecasting agenda.
- Relationship Science: A Hard Look at the State of the Science (2026): https://www.cambridge.org/core/books/abs/cambridge-handbook-of-personal-relationships/relationship-science-a-hard-look-at-the-state-of-the-science-and-an-agenda-for-moving-forward/FAEFE111D1D38FC7C221773CF75CF1F8 — integration, context and methods.
- Dyadic Universe Model (2026): https://doi.org/10.3389/fpsyg.2026.1935191 — competing process theory; evaluate overlap.
- Lean: https://lean-lang.org/doc/reference/latest/ ; https://github.com/leanprover-community/mathlib4 ; https://github.com/leanprover/lean-action.

Candidate gap: unifying explicit information structures, changing preferences and relationship transitions, with verified results, executable finite countermodels and empirical bridges. This is a research question, not a claim of priority. Existing formal results must be credited and distinguished from domain-specific extensions.

## Core specification
- Agent, Time (Nat initially), State, Action, Observation, History and admissibility. Use directed edges and distinguish individual, dyadic shared and contextual states; allow arbitrary agents. Represent action feasibility, simultaneous action profiles and exogenous events. A transition relation permits nondeterminism; deterministic and stochastic models are special cases. Do not assume Markov, symmetry, fixed preferences, perfect recall, rationality or omniscience.
- O_i(h,t) is agent i's information record at t, not the underlying world. Equal information induces indistinguishability. K_i p holds iff p holds in all admissible indistinguishable histories. Knowledge is factive only at admissible actual histories. Belief is separate and may be false; evidence/refinement need explicit semantics. Perfect recall, truthful public announcements and delivery are optional assumptions.
- Preferences over alternatives, outcomes, plans or future histories are indexed by agent, time and state. Allow incompleteness and indifference. Add preorders, utilities and probability only under explicit assumptions; distinguish stated ideals, revealed choices and normative values.
- Individual state X, preferences P, directed/shared relationship state R, context E; transitions may update each jointly. Do not define compatibility as fixed unless in a baseline. Separate reported feelings, latent constructs, attraction, commitment, consent, joint status and behavior. Consent is voluntary, specific and revocable, not inferred from attraction or prior agreement. No universal relationship-stage sequence.
- Separate model class, observation process, inferential target, estimand, and measurement protocol. Avoid treating self-report as ground truth.

## Candidate theorem backlog
T01 Knowledge factivity on admissible histories; distribution and monotonicity in propositions; S5 introspection only for appropriate equivalence semantics, as idealization.
T02 Observational identifiability: for O:H→Obs and target f:H→Y, a decoder g on the image of O with g∘O=f exists iff f is constant on fibers (classical choice if required). Construct finite executable examples; unrestricted decoder may require inhabited Y for unreachable observations. Show impossibility when two equal observations have distinct targets. This is a standard factorization result, not presumed novel.
T03 Mutual attraction need not entail either agent knowing attraction is mutual; explicit two/three-world countermodels with actual mutuality. Mutual knowledge need not imply common knowledge: finite countermodel with nested reachability.
T04 Knowledge persistence for a time-invariant proposition under information refinement on a fixed admissible history space; show failure for changing truths, forgetting or changed admissibility.
T05 Truthful evidence refinement preserves factivity; false statements need not reveal truth. Differentiate communication, observation and private disclosure. Construct asymmetric information countermodels.
T06 Strict preference reversal is possible under endogenous preference transitions; fixed ranking is recovered under appropriate invariance. Choice is not equivalent to attraction or commitment absent assumptions. Demonstrate finite countermodels, avoid calling independence a universal psychological result.
T07 Path dependence: noncommuting actions produce different final states even when action multisets match. State conditions for order independence; compare pure discovery and co-evolution models.
T08 Distinguish latent-state, parameter, causal and mechanism identifiability. Construct two specified mechanisms (fixed latent compatibility with learning vs interaction-created compatibility) that induce identical observed trajectories but differ under a counterfactual intervention, or honestly record if attempted construction fails. Define observational and interventional equivalence separately.
T09 Mutual agreement and valid consent requirements in an explicit normative protocol; revocation is always allowed; prove protocol properties only, not universal laws about humans.
T10 Robust decision sets under a set of admissible models and objectives; characterize dominance and abstention, not universally optimal partners. Optional later.
For every theorem: ID, precise statement, quantified domain, assumptions, proof/countermodel, source/novelty status, interpretation, limitations, axiom audit. Report negative results.

## Multi-round follow-up

T11 characterizes exact report-law equality for finite open-loop schedules with a known symmetric binary channel. T12 gives a calibration-ambiguity countermodel. Adaptive policies, unobserved-seed mixtures and measurement misspecification remain open. See the [formal follow-up](../research/NOISY-IDENTIFICATION.md).

## Milestones (scope gates, not dates)

See the [M0–M5 acceptance record](M5-ACCEPTANCE.md) and [status log](PROGRESS.md) for the completed artifacts, evidence and open empirical work.
M0 Research bootstrap: search protocol, annotated references, glossary, scope, comparison matrix, research questions, model specification, AGENTS.md, CHANGELOG.md, maintainer-approved Apache 2.0 and CC BY 4.0 licensing.
M1 Core Lean 4 library: pinned reproducible Lake setup and CI; minimal agents/histories/observation semantics; T01–T03 at minimum, T04–T07 when appropriately scoped. Finite models, tests, no sorry/admit or new axioms. All modules in public import and built. Include proof audit and docs.
M2 Dynamics: transition semantics, choices and optional preference axioms; T04–T08, synthetic discovery vs co-evolution cases. Implement finite model checking with soundness/completeness for supported fragment. Compare against baseline fixed models.
M3 Simulation: reproducible seeded synthetic dyads/networks, optional probabilistic layer, baseline comparisons, sensitivity and identifiability checks. If using Python for plotting/simulation, label outside Lean trust boundary and verify shared finite cases via tests; avoid unproved equivalence claims.
M4 Empirical bridge: documented datasets and licenses, operationalized constructs, measurement validity, dyadic longitudinal models/APIM/SRM, selection/missingness, leakage prevention (group by dyad and time), out-of-sample validation, uncertainty and calibration, alternative explanations and preregistered predictions. No human data collection without informed consent, appropriate ethics review and privacy safeguards. If data unavailable, deliver preregistration protocol and mark empirical validation unperformed.
M5 Paper: A Formal Framework for Co-evolving Interpersonal Relationships under Partial Observability (working title). Related work, semantics, proofs, finite examples, baseline comparisons, limitations, reproducibility. Separate mathematical contribution from empirical hypotheses.
M6 Optional later: decision support, AI translation to typed claims, evidence provenance, consent and safety constraints, uncertainty/abstention. No surveillance, covert manipulation, desirability scores or deterministic relationship predictions.

## Proposed repository architecture
FRT.lean; FRT/Core/{History,Transition,Observation}.lean; FRT/Epistemic/{Knowledge,Belief,Communication}.lean; FRT/Preference/{Relation,Change}.lean; FRT/Relation/{State,Commitment,Consent}.lean; FRT/Dynamics/{Coevolution,PathDependence}.lean; FRT/Theorems/{Identifiability,Limits}.lean; FRT/Examples/; FRT/Finite/; tests/; docs/; research/; paper/; simulations/; .github/workflows/ci.yml. Adapt based on proof dependencies, avoid empty placeholder modules. Keep pure Lean core; add pinned Mathlib only when beneficial. Use no unapproved new axioms. Check `#print axioms` for public theorems; standard Lean axioms may be used transparently (e.g. classical choice), no sorryAx. Verify actual commands and outputs.

## Success criteria for v0.1
A fresh clone builds with lake build under pinned Lean and dependencies; no sorry/admit/new axioms; audited theorem registry; executable finite countermodels with checked properties; research and assumptions registries; examples demonstrating limits rather than overconfident inference; CI configured and actual status reported; reproducible instructions; no private or restricted datasets. Publish open issues and unresolved hypotheses rather than inflating theorem counts.

## Continuation priorities after the multidimensional slice

The [evaluation and ranked next work](../research/CONTINUATION-EVALUATION.md) prioritize independent anchor validation, heterogeneous bounds under drift, local authorization over stochastic histories, and a Controlled-to-automata correspondence. The historical milestone roadmap remains an account of the completed initial phases.

## Communication subtheory

1. Establish the distinct personal, relational, epistemic and authorization variables and their measures. Use the [communication matrix](../research/COMMUNICATION.md) to review hypotheses.
2. Validate hand-labeled semantic graphs and perceived response measures on original scripts. Compare known-consequence, recall and reporting alternatives.
3. Model shared provenance and modality switches with explicitly correlated observations, then add separate, voluntary access controls.
4. Study budgeted dyadic attention and dynamic matching with local decisions, observable selection and revocation. Preserve autonomy and allow multiple kinds of relationships.
5. Require independent scientific and ethics review before prospective participant work.

Review the [product vision](product-vision.md) and [integrated gate evidence](RELEASE-ACCEPTANCE.md) before assigning a release label. Empirical evaluation and a broader optional-application safety assessment remain separate work packages.
