# Formal Relationship Theory (FRT)

**Current release-candidate checkpoint (RC1, not a release).** See [RC1 consolidation](docs/rc1/README.md), [123-question semantic reassessment](docs/rc1/QUESTION-REVIEW.md), [claim scope](docs/rc1/CLAIM-SCOPE.md), and [manuscript supplement](paper/frt-v1.0-rc1.md). Earlier development descriptions below are historical. RC1 preserves the accepted SR5–SR7 scoped results; no owner RC1 acceptance, release, deployment, or human research is implied.


FRT is an exploratory formal research project on interpersonal relationships as partially observable, multi-agent, co-evolving systems. It asks what agents can infer from incomplete information and how to distinguish discovery of a fixed property from change in the property through interaction.

The v0.1 research branch completes the M0–M5 artifact milestones. It contains a Lean 4 foundation, a verified finite modal checker, synthetic evaluation, a preregistration-ready study design and a full academic manuscript draft. The formal results are conditional on documented models. Empirical validation is pending. Romantic relationships motivate several examples. The semantics allow arbitrary agent types and directed or shared state.

The v0.2 continuation extends the verified foundation with [adaptive-policy equivalence](research/V02-ADAPTIVE.md), [latent mixtures](research/V02-MIXTURES.md) and [partial identification](research/V02-BOUNDS.md). The [second manuscript](paper/identifiability-v02.md) and [gate record](research/V02-GATES.md) summarize this phase.

## Reproduce the checks

Install Elan and open a shell at the repository root. Lake uses `lean-toolchain` to select Lean 4.36.0. The Lake manifest has no external package dependencies.

```sh
lake build
lake env lean --run tests/Core.lean
lake env lean --run tests/Dynamics.lean
lake env lean tests/Audit.lean
```

Run `lake env lean --run tests/V02.lean` for the v0.2 fixture JSON. With CPython 3.12, reproduce the cross-language fixtures, simulation tests and seeded report.

```sh
FRT_LEAN_FIXTURES="$(lake env lean --run tests/Fixtures.lean)"
export FRT_LEAN_FIXTURES
python -m unittest discover -s tests -p 'test_*.py'
python simulations/run.py --seed 20261206 --size 2000 --repeats 64
```

See [verification](docs/VERIFICATION.md) for PowerShell equivalents and the scope of the checks.

## Read the project

- [Research question registry](docs/RESEARCH-QUESTION-REGISTRY.md), [additional families](docs/RESEARCH-QUESTION-REGISTRY-EXTENSION.md) and [source audit](docs/RESEARCH-QUESTION-REGISTRY-AUDIT.md): documentation-only question-level index; not new scientific validation.

- [Product vision and definition of completion](docs/product-vision.md)

- [Formal specification](docs/SPECIFICATION.md), [assumptions](docs/ASSUMPTIONS.md) and [theorem registry](docs/THEOREMS.md)
- [Research roadmap](docs/research-roadmap.md), [M0–M5 acceptance record](docs/M5-ACCEPTANCE.md), [search log](research/SEARCH-LOG.md) and [related-work matrix](research/RELATED-WORK-MATRIX.md)
- [Research and implementation brief](docs/codex-prompt.md), [progress](docs/PROGRESS.md) and [changelog](CHANGELOG.md)
- [Repeated reports and identifiability](research/NOISY-IDENTIFICATION.md), [synthetic experiments](simulations/README.md), [preregistration-ready plan](docs/PREREGISTRATION.md) and [M5 manuscript package](paper/README.md)

Software is available under Apache 2.0. The original FRT documentation and paper are available under CC BY 4.0. See [licensing and attribution](LICENSING.md). The repository includes synthetic examples and bibliographic links. Keep participant records, private communications and restricted data out of the project.

## Relational dynamics continuation

See the [RD01–RD09 research registry](research/RELATIONAL-DYNAMICS.md) and [verification guide](docs/VERIFICATION.md) for the verified preference, commitment, counterfactual, stability, network and authorization extension. Reproduce the additional finite examples with `lake env lean --run tests/RelationalDynamics.lean`. These are conditional mathematical results, not empirical conclusions about human relationships.

## Unified relational dynamics and executable decision synthesis

See [UD01–UD06](research/UNIFIED-DYNAMICS.md), [UP01–UP04](research/OBSERVATION-POLICIES.md), and [US01–US03](research/FINITE-POLICY-SYNTHESIS.md). Reproduce the new finite fixtures with `lake env lean --run tests/Unified.lean`, `lake env lean --run tests/Policy.lean`, and `lake env lean --run tests/Synthesis.lean`. These results separate modeled relational changes, revocable authorization, worldwise feasibility and common observation-based policies. The finite synthesis algorithm is sound and complete for its declared finite model class and complete action enumeration. It is not a classifier of real people or a general multi-step solver. See [verification](docs/VERIFICATION.md).

## Finite-horizon relational reasoning

[FH01–FH04](research/FINITE-HORIZON.md) prove correctness of exact-horizon observation-history synthesis. [BS01–BS04](research/BOUNDED-STOPPING.md) add bounded stopping and guard rechecking; [CH01–CH04](research/CONTROL-HISTORIES.md) consider declared finite exogenous authorization histories. Reproduce using `lake env lean --run tests/Horizon.lean`, `lake env lean --run tests/Stopping.lean`, and `lake env lean --run tests/ControlGame.lean`. These are finite conditional planning models, not psychological predictions. The action budget is not a recommendation to continue an interaction. Stopping or withdrawing remains available even if the modeled goal cannot be achieved.

## Scientific consolidation and evidence laboratory

[CO01–CO03](research/CONSOLIDATION.md) and [PT01–PT04](research/PAIRED-TRANSFORMATION.md) develop sharp incomplete-measurement and paired-change bounds, explicit belief/evaluator dynamics, calibrated sensitivity and decentralized task feasibility. Read the [v0.3 working research note](paper/consolidation-v03.md) and [mechanism-specific empirical proposal](docs/CONSOLIDATION-EMPIRICAL.md). The checked history interface rejects inconsistent possible-world histories. An initial static [evidence laboratory](playground/README.md) provides four interactive teaching experiments; run `python -m http.server 8000` and open `/playground/`. No public deployment or empirical validation claimed.

## Probabilistic preference formation

[PP01–PP05 research](research/PROBABILISTIC-PREFERENCE.md) compares a proper restricted Bayesian learner, stochastic evaluator change and reporting shift. Includes exact order-effect decay, two-lag identification with unknown stationary calibration, and [finite-grid inference](docs/GRID-INFERENCE.md). Run `lake env lean --run tests/ProbabilisticPreference.lean` to reproduce the selected fixtures. These are synthetic conditional models, not validated human behavior. The static laboratory now also explores these order effects.

## Heterogeneous and reciprocal dynamics

[HR01–HR05](research/HETEROGENEOUS-RECIPROCAL.md) address heterogeneous geometric decay, nonstationary measurement, reciprocal stochastic updates, local participation and selection, and [dyadic finite-grid inference](docs/DYADIC-INFERENCE.md). The static [Evidence Laboratory](playground/README.md) now has seven experiments. The research extensions are verified at a8dcdad; the subsequent browser changes require their own CI. No deployment or human evidence claimed.

## Multidimensional research continuation

The [continuation evaluation](research/CONTINUATION-EVALUATION.md) reviews the relational-dynamics baseline. [The mathematical note](research/MULTIDIMENSIONAL-PREFERENCES.md) connects the verified menu, recall and finite mixture extensions to the [known-consequence protocol](docs/ATTRIBUTE-EMPIRICAL.md) and eight-experiment [evidence laboratory](playground/README.md).

## Interpersonal communication

The [communication research matrix](research/COMMUNICATION.md) evaluates practitioner-generated hypotheses against primary research. The verified [communication model](FRT/Research/Communication.lean) and ninth [laboratory experiment](playground/README.md#communication) use original fictional agents to examine what a conversation trace can reveal.

## Integrated research release

The [product vision](docs/product-vision.md) defines the release gates. The [acceptance record](docs/RELEASE-ACCEPTANCE.md) connects them to the verified theory, [integrated manuscript and archives](paper/README.md), [ten-experiment Playground](playground/README.md), and [local reasoning interface](docs/REASONING-INTERFACE.md). An [empirical protocol](docs/COMMUNICATION-VALIDATION.md) records what has been rehearsed synthetically and which evaluations require independently collected evidence.

## Unified identifiability continuation

[AH01–AH04](research/ALL-HORIZON.md) add a closure proof obligation for controlled traces, exact rational all-horizon equivalence certificates and witnesses, and finite-horizon optimal public-policy distinguishability in a tested reference implementation, including a calibrated synthetic rival-mechanism experiment. The Python algorithms are not Lean verified. The research note explains the existing semantics, limitations and remaining correspondence obligations.

## Research candidate integration

The integrated research candidate includes the verified static ten-experiment laboratory. The alternative Vite learning application remains on [its separate branch](https://github.com/dwijayuda/frt/tree/research/frt-playground-v0.3) pending UI integration. This is a research software candidate, not an empirically validated relationship advisor or a tagged stable release. See the [integration record](docs/INTEGRATION-REVIEW.md).

## FRT Worlds

[FRT Worlds](worlds/README.md) turns the research into playable worlds with public observations, private perspectives, seeded branches, voluntary coordination and calibrated comparisons. Start with the autonomous town in [Fieldwork](docs/FRT-TOWN.md), then explore the [scenario registry](docs/FRT-WORLDS-SCENARIOS.md) and [verification guide](docs/FRT-WORLDS-VERIFICATION.md). The existing evidence experiments are available from the Research Lab.

### Play the Living World

```sh
cd worlds
npm ci
npm run dev
```

Choose Living World to explore five autonomous fictional agents through pre-, in- and post-relationship phases, costed self-development, motivations, directed experiences, conflict and repair, alternative histories, rotating meeting opportunities and reproducible policy experiments. See [Living World research](research/LIVING-WORLD.md) and [initial release acceptance](docs/FRT-WORLDS-ACCEPTANCE.md). All relationship-life coefficients are synthetic; this is not a validated human predictor. For static distribution run `npm run build` and serve `worlds/dist/` with its bundled evidence directory.

## V0.4 research checkpoint

The [integration review](docs/INTEGRATION-REVIEW.md#consolidating-the-v04-and-fieldwork-research) inventories the verified v0.4 results, runnable Fieldwork research, and unresolved problems. See the [phenomena ontology](research/PHENOMENA-ONTOLOGY.md), [benchmark register](docs/RELATIONSHIP-BENCHMARKS.md) and [data-source record](docs/DATA-SOURCES.md) for the scope of coverage and calibration.

## Love, agency, and purpose

The [companion manuscript](paper/love-agency-purpose.md) compares accounts of love, moral development, flourishing and purpose, including Jeffrey Lang's reading of the Qur'an. The [research note](research/LOVE-AGENCY.md) reports a Lean-verified identified set for a narrow costly-help task, a countermodel for motive inference and an empirical study design. The [Fieldwork design study](research/FIELDWORK-CARE.md) develops autonomous project and care scenarios with independent permissions and outcomes.

[Plural agency](research/PLURAL-AGENCY.md) studies competing moral priorities, changes in eligible action after refusal, and what factual knowledge can establish under different accounts of love. The [second philosophical companion](paper/love-agency-in-practice.md) develops the inquiries into love, moral responsibility, virtue formation, flourishing and purpose.

## Social-relational research (candidate)
SR0 planning approved at c4d781fd5778898363d043edf1e940290cb59afe. SR1 only authorized; [SR1 scope and verification](docs/FRT-SR1-REPORT.md). New results remain conditional and pending exact-head acceptance; no human validation or gameplay dependency.

SR1 accepted at e8cbb27956afa569d3fad48fa239c09b31583385. [SR2 allocation research candidate](docs/FRT-SR2-REPORT.md) only authorized; new results pending acceptance, no human validation or gameplay dependency.

SR2 accepted at f64dce1597ec2ce8f6341d43fc7ef8ce6be025ad; [SR3 candidate](docs/FRT-SR3-REPORT.md) only authorized.

SR3 accepted at bd47f42fc55bc1c87ecf4d139585cb4aae109cea; [SR4 candidate](docs/FRT-SR4-REPORT.md) only authorized.
