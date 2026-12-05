# Verification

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
