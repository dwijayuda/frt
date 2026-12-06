# Synthetic experiments

Run `python simulations/run.py --seed 20261206 --size 2000 --repeats 64` with CPython 3.12. The standard library is sufficient. The JSON includes paired feedback and fixed-rank histories, an action-order fixture and settings for selection and reporting error.

The one-action recovery experiment uses independent synthetic dyads with a fair entry seed. In the reference regime, the action equals the seed. Overrides flip that action at the declared rate. Both generators emit the same fields: entry marker for the analyst, action and noisy response. The marker is an analyst covariate, and appears separately from the Lean agent record. The two deterministic responses, before the noise model, are the corresponding Lean post-action signal. Train on the first half of draws and compare held-out binary log loss and Brier scores with a prevalence baseline. Tie tolerance for mechanism selection is 10⁻¹². At zero override rate both mechanisms have the same predictions and fit scores. At error 0.5 the report contains no mechanism signal in expectation, and sample variation can still select a model.

Rates 0, 0.05 and 0.2 are design parameters, not estimates. The Wilson interval describes the fraction of generated rows on which the mechanisms' noiseless responses disagree. It is not an interval for model selection accuracy. Settings share seeds to vary one condition with matched random draws. The report includes independent replications per setting with adjacent seeds, counts of correct, tied and wrong selections, and Wilson intervals for correct-selection rates. Practical power requires a design with realistic dependence and multiple sample sizes.

The feedback paths use arbitrary binary alternative rankings, contextual opportunities and a directed partner-dependent update. Synthetic state and ranks can move together. The comparison fixes rankings and holds opportunities and initial ranks constant. The update is an illustration without a behavioral calibration or a proof that the Python dynamics matches Lean.

An exact two-round fixture compares the report (0,1) under seed 0 and schedule (0,1). It has integer weight 9 under discovery and 81 under transformation, both over 100. Python tests exhaust same-length trace comparisons through three rounds for four selected channels, including fair and always-flip channels.

Python is outside the Lean proof boundary. `tests/Fixtures.lean` emits seven fixture pairs computed from Lean definitions. Passing its JSON as `FRT_LEAN_FIXTURES` to `python -m unittest discover -s tests -p 'test_*.py'` checks agreement on the included cases. FRT contains no person-level data.

## M5 multi-round and study-design experiments

Run `python -m simulations.m5 --seed 20261206 --dyads 240 --recovery-reps 48 --planning-reps 240`. The extension trains on early rounds of one set of simulated dyads and tests on later rounds of entirely held-out dyads. It compares discovery, transformation, action-dependent reporting and marginal prevalence at 36 combinations of truth, override and report error. A second grid has 72 combinations of sample size, effect, dyad dependence and attrition. It uses a bounded dyad outcome, reports interval coverage and positive interval rates, and contrasts those with point bounds for missing outcomes.

Reproduce the full archived output with `python -m simulations.m5 --check paper/results/m5-synthetic.json`. Counts and settings are compared exactly. Scores are compared rounded to ten decimal places for platform-level floating-point differences. Paired seeds across settings are a variance-reduction device for comparing scenarios. They do not yield independent estimates across conditions.

## v0.2 controlled-law reproduction

Run `python -m simulations.v02 --check paper/results/v02-synthetic.json`. The code performs exact integer enumeration of the controlled binary families and their anchors at 24 condition settings, checks 908 binary-table interval cases, and reproduces 12 weak-signal simulation cells. To verify cross-language finite agreement, export `FRT_V02_FIXTURES` as JSON from `lake env lean --run tests/V02.lean` before running the Python suite. Numeric weights in the JSON compare exact integers. The bounded simulation does not decide equivalence for all transcript lengths.

Run `python -m simulations.attributes --check paper/results/attributes-synthetic.json` from the root. This exact deterministic archive covers anchored comparison feasibility, the quadratic vanishing of a normalized mixture determinant, and assigned-cohort difference bounds with unrestricted missing outcomes. It contains no participant data. The grid checks and fixture comparison run through `tests/test_attributes.py`.
