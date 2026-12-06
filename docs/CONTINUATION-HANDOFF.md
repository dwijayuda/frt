# FRT continuation handoff

This slice branches from `457fb222c3e47917f83a23da9bbd2772f8dda377` on `research/frt-relational-dynamics-v0.3`. [Baseline CI](https://github.com/dwijayuda/frt/actions/runs/47603072438) passed. The clean local baseline used 90 build jobs. The continuation lives on `research/frt-multidimensional-preferences`. The first exact changes are at [`1cdfd91`](https://github.com/dwijayuda/frt/commit/1cdfd91906457e6c4452c7c9f0519bcbadd291bf). Review the current branch history and per-commit checks before resuming. Keep the v0.1 and v0.2 archives and Apache-2.0 / CC BY 4.0 licensing.

| Work item | Evidence and status |
|---|---|
| MA01–MA03 | Implemented and Lean-verified in Multidimensional, with exact candidate-grid tests and the eighth browser experiment. |
| MA04 | Implemented and Lean-verified in Recall. Conditional ordinary-choice weights match for every finite supplied signal path. Separate explicit anchor example and JS fixtures. |
| HM01 | Implemented and Lean-verified in MixtureMoments. General finite determinant decomposition and strictness, lag shift and zero contributions. Independent exact synthetic grid. |
| PP01–PP05 and HR01–HR04 | Historical Lean and executable results preserved, including Bayesian and calibrated order results, reciprocal stochastic copy/retain, and selection without transformation. |
| HR05 | Exact finite dyadic count-law computation and analytic coverage under the original model. A Lean coverage proof is open. |
| App | Eight buildless experiments. Actual browser smoke, keyboard and mobile checks, plus axe assertions. The full Vite learning application is developed on a separate [Playground branch](https://github.com/dwijayuda/frt/tree/research/frt-playground-v0.3). |
| Empirical | Proposed anchor and recall-support design, synthetic analysis archive and metadata-only dataset screen. Empirical evaluation and external review remain open. |
| Publication | Preserve three drafts. Build one coherent mechanism-discrimination paper first. Scope and limitations documented in the independent evaluation. |

Run the [verification recipe](VERIFICATION.md) and [browser recipe](../playground/README.md). The local proof audit traversed 792 theorem declarations with the existing kernel-axiom allowlist. The number records audit coverage.

Open priorities are external validation of task units, continuous and calibrated uncertainty, sharp heterogeneous bounds with unknown contribution, explicit history-scoped stochastic withdrawal and commitment, and an all-horizon correspondence for the Controlled formalism. The [critical evaluation](../research/CONTINUATION-EVALUATION.md) contains the detailed priorities and publication decision. The [formal note](../research/MULTIDIMENSIONAL-PREFERENCES.md) lists assumptions, rival models and proof locations. No public deployment or merge was performed.

## Communication branch

The [communication slice](../research/COMMUNICATION.md) branches from verified multidimensional commit `e528d31`. CI01–CI03 add exact trace ambiguity, duplicate evidence and scoped permission results. Only original fictional dialogue and derived research abstractions are versioned. Empirical measurement, statistical correlation and autonomous network matching remain research gates.

## Integrated communication handoff

The research branch now targets the integrated research gate through the [release acceptance record](RELEASE-ACCEPTANCE.md). CI04–CI07 extend communication to audience-projected annotation graphs, known shared origins, finite voluntary allocation and compatible-claim ambiguity. The [validation protocol](COMMUNICATION-VALIDATION.md) records external measurement requirements. The [versioned reference interface](REASONING-INTERFACE.md) is synthetic and local.
