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

## Recorded results

On Windows, Lake compiled all modules in 24 jobs. The two Lean executables printed `FRT epistemic checks passed.` and `FRT dynamics checks passed.` The dependency audit found 68 theorem declarations including generated helpers, with the three allowed standard axioms and no unexpected dependencies. The Python interpreter was 3.12.14. The seeded 64-replication run is described in the paper. CI builds from a GitHub checkout on Ubuntu 24.04 using pinned actions. See the [workflow history](https://github.com/dwijayuda/frt/actions) for service-side results.
