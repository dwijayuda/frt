# Integrated research release acceptance

## RC1 disposition — not accepted

The [RC1 consolidation record](rc1/README.md) contains current scoped evidence, claim ledger, and reproducibility information. Initial-head CI and integrated Worlds verification succeeded. The documentation successor requires its own exact-head verification and explicit owner RC1 consolidation acceptance. RA-01 independent replay remains a separate outstanding release-assurance obligation; this record does not authorize release, merge, deployment, human research, or global CI cutover.


This record applies the upstream [product vision](product-vision.md) to the research branch. The heading names are release targets, independent of branch names and the Lean package version.

| Gate | Evidence from this branch | Disposition |
|---|---|---|
| v0.1 foundations | Pinned Lean toolchain, theorem audit, finite counterexamples, assumption and literature registries. | Verified research baseline. |
| v0.5 formal library | Co-evolution, communication, preference change, identifiability, graph/provenance and authorization modules with executable cross-checks. | Verified within documented model classes. |
| v1.0 integrated research | Integrated theorem and simulation inventory, M5 manuscript and continuation, exact synthetic comparisons, separate ethics and empirical protocol. | Integrated research release candidate, subject to verification of the exact branch head. |
| v2.0 empirical evaluation | Preregistration-ready designs, synthetic checks, a data eligibility record and planned human annotation/prediction analysis. | Empirical gate open. Independent measurements and appropriate consent and review are required. |
| v3.0 optional reasoning | Versioned local Python API/CLI, typed structured inputs, explicit provenance, evidence ambiguity or abstention, graphics, scope checks, and negative fixtures. | Reference prototype. General safety evaluation and deployment review remain open. |
| Mature FRT | Reproducible bibliography, archives and research questions ready for criticism. | Ongoing research under the product vision. |

## Verification recipe

From the repository root, use the pinned toolchain and CPython 3.12.

```sh
lake build
lake env lean tests/Audit.lean
lake env lean --run tests/Communication.lean
lake env lean --run tests/CommunicationRelease.lean
python -m simulations.communication_release --check paper/results/communication-release.json
```

The [CI configuration](../.github/workflows/ci.yml) exports each Lean fixture before running all Python and JavaScript tests. It separately installs and runs a browser test covering all ten experiments, keyboard/mobile interaction and automated accessibility checks. [Verification guide](VERIFICATION.md) · [Browser guide](../playground/README.md) · [Typed interface](REASONING-INTERFACE.md).

## Evidence boundaries

- The closest-visible-turn baseline gets 5 of 8 scorable authored parent decisions. Two ambiguous items remain outside its denominator. Independent human reliability remains unmeasured.
- In the specified shared-origin toy model, source-aware inference has expected binary squared loss 3/16. Treating two perfect duplicates as independent yields 21/100. Under two genuinely conditionally independent signals, correctly specified updating yields 3/20. Those values are exact generating-model expectations.
- In the finite scheduler, one order admits one of three eligible offers and another admits two. Independent withdrawal during the subsequent execution snapshot makes the departing agent’s offers ineligible. Exact credit accounting is verified for arbitrary finite offered lists under the stated scheduler.
- The release preserves model ambiguity about real-world attraction, stable preferences or authorization. Scientific novelty, comparative human validity and external peer review are open.

[Theorem inventory](THEOREMS.md) · [Manuscript and archives](../paper/README.md) · [Empirical and annotation protocol](COMMUNICATION-VALIDATION.md) · [Licensing](../LICENSING.md).

## AH01–AH04 continuation

[Research note](../research/ALL-HORIZON.md). The exact research head `9d2c60a428e3632514a3e8887ea8a56567b08555` passed [CI 47613499615](https://github.com/dwijayuda/frt/actions/runs/47613499615). AH01 is Lean-checked; AH02–AH04 are exact Python reference implementations with automated tests, not verified Python/Lean equivalence. The integrated candidate is subject to checks at the integration and main heads; empirical, novelty, and general model adequacy gates remain open. No stable tag or public application launch is implied.
