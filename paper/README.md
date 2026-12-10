# M5 manuscript package

## Current RC1 supplement

Read [FRT v1.0 RC1 manuscript supplement](frt-v1.0-rc1.md) with the [claim-scope ledger](../docs/rc1/CLAIM-SCOPE.md), [question crosswalk](../docs/rc1/QUESTION-REVIEW.md) and [reproducibility record](../docs/rc1/REPRODUCIBILITY.md). Historical manuscript artifacts remain preserved; no publication or release acceptance is asserted.


The [academic manuscript](manuscript.md) is the complete M5 draft. The accompanying [BibTeX](../research/references.bib), [proof inventory](../docs/THEOREMS.md), [preregistration-ready plan](../docs/PREREGISTRATION.md) and [data-source decisions](../docs/DATA-SOURCES.md) support review.

## Reproduce the tables

Run from the repository root with CPython 3.12.

```sh
python -m simulations.run --seed 20261206 --size 2000 --repeats 64
python -m simulations.m5 --seed 20261206 --dyads 240 --recovery-reps 48 --planning-reps 240
python -m simulations.m5 --check paper/results/m5-synthetic.json
```

The [archived JSON](results/m5-synthetic.json) contains aggregate synthetic outputs only. The recovery settings track generating mechanism, action overrides, error rate, best-or-tied counts, unique wins and held-out scores. The planning settings track positive intervals, coverage, and worst-case point-bound assessments. The repository CI regenerates the archived grids. The [verification guide](../docs/VERIFICATION.md) describes the proof and cross-language checks.

The manuscript and original accompanying prose are licensed under CC BY 4.0. Simulation and Lean code are Apache 2.0. See [attribution guidance](../LICENSING.md). The completed draft is available for external review. It has not been submitted or empirically validated.

## v0.2 companion

The original M5 manuscript and its archived grids are retained. See the separate [v0.2 manuscript](identifiability-v02.md), [exact and seeded results](results/v02-synthetic.json), and [measurement addendum](../docs/V02-EMPIRICAL.md).

The [continuation results](results/attributes-synthetic.json) archive exact synthetic sensitivity to retention separation and missing outcomes. The [critical evaluation](../research/CONTINUATION-EVALUATION.md) gives the consolidation decision. The earlier manuscript results retain their historical archives.

## Integrated research candidate

The [consolidation manuscript](consolidation-v03.md) integrates the principal foundations and follow-up research. The [communication archive](results/communication-release.json) freezes exact synthetic comparisons and the [validation protocol](../docs/COMMUNICATION-VALIDATION.md) states the design for independent annotation and human evaluation. See the [release record](../docs/RELEASE-ACCEPTANCE.md) for the exact scope.

## Love, agency, and purpose

The [working companion](love-agency-purpose.md) relates the new philosophical program to FRT through a problem of motive identification. Reproduce the exact [synthetic archive](results/concern-synthetic.json) with `python -m simulations.concern --check paper/results/concern-synthetic.json`.

[Loving, deliberating, and becoming](love-agency-in-practice.md) develops rival accounts of love and compares moral agency, virtue, flourishing and Lang's developmental interpretation. The [formal companion note](../research/PLURAL-AGENCY.md) records the results on conflicting priorities and knowledge across interpretations.
