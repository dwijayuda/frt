# Verification

## RC1 reproducibility checkpoint

See [reproduction instructions](rc1/REPRODUCIBILITY.md), [actual initial-head CI and artifact evidence](rc1/review-evidence.json), and [RA-01](rc1/RA-01.md). The initial RC1 push and PR trees were identical, and all 24 jobs succeeded; all 169 pins were verified. This record cannot substitute for exact successor-head verification, nor for independent replay under RA-01. No checks or acceptance requirements are weakened.


## Commands

Use Lean 4.36.0 and its matching Lake with no external packages. The root import covers all library modules.

```text
lake build
lake env lean --run tests/Core.lean
lake env lean --run tests/Dynamics.lean
lake env lean tests/Audit.lean
lake env lean --run tests/Fixtures.lean
```

The two Lean test scripts check the concrete countermodels and edge cases including an inadmissible actual history, an empty observation image, an uninhabited decoder codomain and action feasibility with history dependence. `tests/Audit.lean` checks FRT declarations by module ownership, rejects custom axioms and unsafe declarations, and recursively allows only `propext`, `Classical.choice` and `Quot.sound`. It lists theorem dependencies, including generated helper theorems. The audit concerns the FRT import closure and Lean's reported dependencies.

PowerShell cross-language verification with CPython 3.12.

```powershell
$env:FRT_LEAN_FIXTURES = lake env lean --run tests/Fixtures.lean
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
python -m unittest discover -s tests -p 'test_*.py'
python simulations/run.py --seed 20261206 --size 2000 --repeats 64
```

The fixture check compares computed JSON values for five finite cases. The Python tests also check baseline equivalence, model recovery under seeded scenarios, repeatability and Wilson interval boundaries. Agreement for fixtures provides finite cross-check evidence. The synthetic simulations are outside Lean's proof boundary.

## Original v0.1 verification

A fresh Windows checkout of source tree `26ec777eeda92f1e8f8f664cc1d6bcc3a37bf077` built all modules in 24 Lake jobs. The source tree matches published commit `038f9ec29c1a788a3e8dfaf36d0c2b738565b6e6`. The two Lean executables printed `FRT epistemic checks passed.` and `FRT dynamics checks passed.` The dependency audit found 68 theorem declarations including generated helpers, with the three allowed standard axioms and no unexpected dependencies. All four Python tests passed under CPython 3.12.14, including comparison with JSON emitted by Lean. The seeded 64-replication run is described in the paper. CI builds from a GitHub checkout on Ubuntu 24.04 using pinned actions. The first [GitHub Actions run](https://github.com/dwijayuda/frt/actions/runs/47557852510) passed on the published commit. The [workflow history](https://github.com/dwijayuda/frt/actions) records subsequent runs.

## Noisy-trace continuation

Lean built the extended import closure in 28 Lake jobs. Both executable Lean suites passed. The audit checked 101 theorem declarations, including generated and private helper theorems, and accepted only the documented Lean axioms. Five Python tests passed, including six Lean–Python fixtures. The two-round report weights were 9 and 81 with a common denominator of 100. The exact Python enumeration also checks normalization, equality cases and channel reversal for every binary trace through three rounds under four example channels. [Research-branch CI history](https://github.com/dwijayuda/frt/actions?query=branch%3Aresearch%2Ffrt-foundations-v0.1)

## M5 release checks

Lean builds the full root import closure in 32 Lake jobs. The audit checked 146 theorem declarations, including generated and private helpers, and found only the allowlisted standard Lean axioms. The verified nested evaluator's main correctness theorem uses `propext` and `Quot.sound`. The reporting-shift equality uses `propext`. The Lean suites execute the epistemic, dynamics and intervention cases. Nine Python tests include seven cross-language fixtures and explicit train/test leakage and action-dependent reporting checks.

To reproduce the manuscript's simulation tables against the archived output, run `python -m simulations.m5 --check paper/results/m5-synthetic.json`. This verifies 36 recovery and 72 planning conditions. The workflow runs the same verification with the pinned Lean toolchain on Ubuntu and Python 3.12. [Branch CI history](https://github.com/dwijayuda/frt/actions?query=branch%3Aresearch%2Ffrt-foundations-v0.1)

## v0.2 reproduction

Rebuild with `lake build` under Lean 4.36.0. Run the original `tests/Core.lean` and `tests/Dynamics.lean`, plus `lake env lean --run tests/V02.lean` and `lake env lean tests/Audit.lean`. Set `FRT_LEAN_FIXTURES` from `tests/Fixtures.lean` and `FRT_V02_FIXTURES` from `tests/V02.lean` before running the Python tests. The five new fixtures cover public feedback, seed-aware access, independent anchoring, trace mixtures and sharp binary endpoints. The v0.1 archive is checked with `python -m simulations.m5 --check paper/results/m5-synthetic.json`. Run `python -m simulations.v02 --check paper/results/v02-synthetic.json` for the new exact and seeded archive. The CI workflow executes both archive checks.

The local v0.2 build completed in 40 Lake jobs. The dependency audit checked 289 theorem declarations, including private and generated helpers. Its only accepted axioms were `propext`, `Classical.choice`, and `Quot.sound`. Both Lean example suites passed, the two fixture emitters matched Python on twelve shared cases, and thirteen Python tests passed. The v0.2 archive verified 24 exact mechanism settings, 908 table cases and 12 seeded weak-signal settings. The previous baseline was checked independently against its 108 archived manuscript settings.

## Relational dynamics continuation

At `f029292ea6656ce4b7d94685e58622a67f0e3102`, [CI run 47573802762](https://github.com/dwijayuda/frt/actions/runs/47573802762) completed successfully: 48 build jobs, 334 audited theorem declarations (including helpers), 13 existing Python tests, both archived simulation grids, and `lake env lean --run tests/RelationalDynamics.lean`. The executable fixtures report counterfactual ambiguity, rank descent, directed copying, and scoped grants. No local Lean execution was available. RD07–RD09 verified at `52f777d0246dbccaa123a3b2bfd5db78f8a68ed4` by [CI run 47574258202](https://github.com/dwijayuda/frt/actions/runs/47574258202): 50 build jobs, 372 audited theorem declarations including helpers, 13 existing Python tests, both archived experiment suites, and the new Lean examples. The strict proof audit remained unchanged. The integration required repairing case analysis and omitting an optional unsafe generated constructor-index helper, as in the existing Formula module.

## Unified dynamics

Verified at commit 6af7fae by CI run 47594970918: 54 Lake jobs, 417 audited theorem declarations, 13 Python tests, both prior archived grids and the new unified Lean examples. The initial decidability error was repaired with an explicit proof. [CI logs](https://github.com/dwijayuda/frt/actions/runs/47594970918). Reproduce with `lake env lean --run tests/Unified.lean`. UP01–UP04 verified at 21a8cf2 by CI 47595229844: 56 Lake jobs, 434 audited theorem declarations, 13 Python tests, both archived grids and the unified and policy Lean examples. [CI run](https://github.com/dwijayuda/frt/actions/runs/47595229844). Reproduce with `lake env lean --run tests/Policy.lean`. US01–US03 verified at e24285b by [CI 47595545805](https://github.com/dwijayuda/frt/actions/runs/47595545805): 58 Lake jobs, 445 audited theorem declarations (including generated helpers), 13 existing Python tests, both archived simulation grids and all new Lean executable suites. The finite synthesis fixture returned coarse=false, fine=true, fine_policy=[false,true], empty_worlds=false, empty_actions=false, incomplete_actions=false. The initial synthesis proof failed on a case-split equality and was repaired without changing the statement or audit. Reproduce with `lake env lean --run tests/Synthesis.lean`. No new Python cross-language checks of these three fixture emitters have been added yet.

## Finite horizon

FH01–FH04 verified at 681b734 by [CI 47596337479](https://github.com/dwijayuda/frt/actions/runs/47596337479): 62 Lake jobs, 471 audited theorem declarations, 13 Python tests and both archived simulation grids. The horizon fixture returned informative=[false,false,true,false], blind=[false,false,false,false], policy=[ask,left,right,none], revoked=false. Two initial build failures were repaired by renaming reserved binders and using explicit safe action equality; no proof statement or audit was weakened.
Reproduce via `lake env lean --run tests/Horizon.lean`. BS01–BS04 verified at ff275bd by [CI 47596787961](https://github.com/dwijayuda/frt/actions/runs/47596787961): 64 Lake jobs, 492 audited declarations, 18 Python tests, 12,288 exhaustive-oracle comparisons across 4,096 binary models, matching Lean/Python horizon and stopping fixtures, prior archives and all executable tests. Initial constructor/syntax/linter failures were repaired without weakening statements.


CH01–CH04 verified at 9d25208 by [CI 47597220658](https://github.com/dwijayuda/frt/actions/runs/47597220658): 66 Lake jobs, 516 audited theorem declarations including helpers, 18 Python tests, both archived grids, all prior Lean executable suites and the new control-history suite. The fixture reports unchanged=true, unrelated=true, withdrawal=[false,false,false,false], ready=true, already_done=true. Two unnecessary equality assumptions were removed without weakening verification. Reproduce with `lake env lean --run tests/ControlGame.lean`.

The control-history Python fixture comparison added subsequently needs its own CI. Prior exhaustive exact-horizon oracle comparisons remain 12,288; the control fixture is a selected comparison, not an exhaustive cross-language proof.

## Scientific consolidation

CO01–CO03 verified at f02001f by [CI 47598773896](https://github.com/dwijayuda/frt/actions/runs/47598773896): 72 Lake jobs, 563 audited declarations, 23 Python tests, 3,640 small missingness/error count configurations matched exhaustive contingency tables, new evaluator and history fixtures matched Lean and Python, and prior archives/tests passed. The initial proof projection and decidability issues were repaired without weakening the statements or audit.
Reproduce `lake env lean --run tests/Consolidation.lean`. PT01–PT04 verified at 802d031 by [CI 47599422028](https://github.com/dwijayuda/frt/actions/runs/47599422028): 80 Lake jobs, 638 audited declarations, 27 Python tests, matching paired/evaluator/calibration fixtures, exhaustive paired-count and calibration tests, and both prior archives. Initial arithmetic simplification was corrected without weakening the proof.

Reproduce `lake env lean --run tests/PairedDynamics.lean`. The subsequent static prototype and JS cross-checks have separate CI; see [Playground instructions](../playground/README.md). No claim of general cross-language proof or browser UX validation.

Baseline prototype commit 793211f passed full CI 47599932325 (including five JS tests). PP01–PP03 verified at 9c6a538 by [CI 47601074727](https://github.com/dwijayuda/frt/actions/runs/47601074727): 82 Lake jobs, 672 audited declarations, 33 Python tests, five JS tests and both archived grids. PP04 exact finite-grid inference tests passed; its coverage argument is analytic, not Lean-formalized. Initial strict syntax/lint errors were repaired without weakening statements or audit. Reproduce: reproduce with `lake env lean --run tests/ProbabilisticPreference.lean` and `FRT_PROBABILISTIC_FIXTURES` exported for Python tests.
 

PP05 verified at e24caec by [CI 47601544376](https://github.com/dwijayuda/frt/actions/runs/47601544376): 84 Lake jobs, 679 audited declarations including helpers, 35 Python tests, five existing JavaScript tests, matching Lean/Python probabilistic fixtures and prior reproduction archives. The new tests check exact finite-grid parameter identification and independently enumerate order/lag effects.

HR01–HR04 verified at a8dcdad by [CI 47602732016](https://github.com/dwijayuda/frt/actions/runs/47602732016): 90 Lake jobs, 721 audited theorem declarations, 44 Python tests, five existing JS tests, matching Lean/Python fixtures and both archived grids. HR05 dyadic finite-grid inference passed independent exact distribution/coverage tests; the coverage argument is analytic, not Lean-formalized. Initial strict lint and arithmetic proof failures were repaired without weakening the statements.
Reproduce `lake env lean --run tests/Heterogeneous.lean`. The subsequent browser extension has separate CI. See Playground README for fixture commands; no general JS/Lean equivalence or browser UX validation.

## Attribute and moment continuation

Run `lake build`, `lake env lean tests/Audit.lean` and `lake env lean --run tests/Attributes.lean`. CI uses the JSON stdout as `FRT_ATTRIBUTES_FIXTURES` for Python and JS tests, and also checks `python -m simulations.attributes --check paper/results/attributes-synthetic.json`. The strict audit traverses imported declarations and permits only the existing kernel axioms. The browser job uses a locked npm install and Playwright Chromium. The mobile smoke includes keyboard actions and automated axe checks, with scope recorded in the [browser guide](../playground/README.md).

The communication exporter is `lake env lean --run tests/Communication.lean`. CI exports `FRT_COMMUNICATION_FIXTURES` before running Python and Node tests. Independent implementations check 512 observation cases and two evolving histories. The browser test exercises viewpoint, scope gating, branching and withdrawal.

## Integrated communication release

Generate `FRT_COMMUNICATION_RELEASE_FIXTURES` with `lake env lean --run tests/CommunicationRelease.lean`. For the exact annotation, calibration and allocation archive, run `python -m simulations.communication_release --check paper/results/communication-release.json`. The browser test also confirms that the workbench hides unseen links, distinguishes source dependence, and reacts to scoped withdrawal. [Release verification recipe](RELEASE-ACCEPTANCE.md).

## All-horizon identifiability continuation

From the root, run `lake env lean tests/Audit.lean`, `python -m unittest discover -s tests -p 'test_all_horizon.py'`, `python -m unittest discover -s tests -p 'test_transformation_anchor.py'`, and `python -m simulations.transformation_anchor`. AH01 is in the root Lean import graph and axiom audit. AH02–AH04 are exact Python reference code, checked on rational and exhaustive small cases; full Lean correspondence remains open. These focused Python tests need no Lean fixture environment variables. For the complete cross-language suite follow the CI workflow's fixture export commands.

## Costly-help identification

Run `lake build` and `lake env lean tests/Audit.lean`. Export the stdout of `lake env lean --run tests/Concern.lean` as `FRT_CONCERN_FIXTURES`; then run `python -m unittest discover -s tests -p 'test_concern.py'` and `python -m simulations.concern --check paper/results/concern-synthetic.json`. The audit covered 1,140 FRT theorem declarations including generated helpers, with the existing kernel-axiom allowlist. The focused test checks eight cross-language fixtures and exhaustively compares 110,889 small configurations against integer witness enumeration. Run `node --test worlds/tests/library-study.test.mjs` for the three headless scenario comparisons. They use the existing episode ledger and test a small set of scripted histories. [Model and evidence scope](../research/LOVE-AGENCY.md)

For CF04–CF05, export the stdout of `lake env lean --run tests/ConcernRecordError.lean` as `FRT_CONCERN_RECORD_ERROR_FIXTURES` before running `python -m unittest discover -s tests -p 'test_concern_record_error.py'`. The [record-error research note](../research/CONCERN-RECORD-ERROR.md#reproduction) describes the fixtures, independent enumeration and failure cases.

For PA01–PA03, run `lake env lean --run tests/PluralAgency.lean` and `python -m unittest discover -s tests -p 'test_plural_agency.py'` after building and auditing the root import closure. The reference test covers 4,096 graph/menu pairs. It independently enumerates candidate extensions and paths. [Verification scope](../research/PLURAL-AGENCY.md#verification)

For FC01–FC02, compare the stdout of `lake env lean --run tests/ProjectCapabilities.lean` and `node worlds/scripts/project-options.mjs`. The four profile comparisons run in CI. The Worlds suite compares 259 window histories to an independent direct-assignment criterion. [Verification scope](../research/PROJECT-CAPABILITIES.md#library-after-hours-comparison)

For LT01–LT03, compare `lake env lean --run tests/PracticeTransfer.lean` and `node worlds/scripts/practice-transfer.mjs`. Eight matched rows exercise the four modeled learning rules. `node --test worlds/tests/practice-transfer.test.mjs` also compares 19,680 outcomes against an independent backward-scan oracle. [Verification scope](../research/PRACTICE-TRANSFER.md#reproduction-and-scope)

From `worlds/`, run `npm run build`, `npm test`, and `npm run test:e2e -- library.spec.mjs` with the installed browser. The browser tests cover Fieldwork navigation, scoped refusal, keyboard focus, mobile widths, automated accessibility checks, and retesting after a correction. The standalone `dist/fieldwork.html#library` is available after `node scripts/package-town.mjs`. The player-facing case state is tested separately from the eight fixture comparison. [Interactive scope](../research/FIELDWORK-CARE.md#playable-library-after-hours)

For AG01–AG05, compare the stdout of `lake env lean --run tests/AgencyIntervention.lean` and `node worlds/scripts/agency-intervention.mjs`. CI compares nine rows. `node --test worlds/tests/agency-intervention.test.mjs` checks 4,680 controller, schedule and starting state combinations against a completed-release oracle and tests alternatives at fixed opportunities. [Verification scope](../research/AGENCY-INTERVENTION.md#reproduction-and-scope)

For PC01–PC06, compare `lake env lean --run tests/PortableCapability.lean` and `node worlds/scripts/portable-capability.mjs`. Fifteen rows compare grant profiles and preparation feasibility with known project alternatives. `node --test worlds/tests/portable-capability.test.mjs` compares 9,216 cases against enumeration of training subsets and separately tests scope and catalog edges. [Verification scope](../research/PORTABLE-CAPABILITY.md#reproduction)
