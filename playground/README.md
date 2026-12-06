# FRT evidence laboratory — initial static prototype

Open a terminal at the repository root and run:

    python -m http.server 8000

Visit http://localhost:8000/playground/ in a browser. No build step, accounts, backend, telemetry or external JS dependencies. This prototype has seven interactive experiments: controlled evaluator trajectories, sharp missing/report-error bounds, paired individual transformation, local policy coordination, Bayesian order effects, heterogeneous mixtures, and reciprocal dynamics with a selection example. It uses buttons, keyboard-accessible native controls, readable model assumptions, and links to immutable verified source. It is not the full Playground spec or a live public deployment.

The JavaScript finite model is separate from Lean. CI runs node --check on both JS modules and node --test playground/model.test.mjs with the generated FRT_CONSOLIDATION_FIXTURES, FRT_PAIRED_FIXTURES, FRT_PROBABILISTIC_FIXTURES, and FRT_HETEROGENEOUS_FIXTURES variables. The tests compare selected Lean fixtures and enumerate small cases; they do not constitute general equivalence or browser UX evaluation. Reproduce:

    FRT_CONSOLIDATION_FIXTURES="$(lake env lean --run tests/Consolidation.lean)" \
    FRT_PAIRED_FIXTURES="$(lake env lean --run tests/PairedDynamics.lean)" \
    FRT_PROBABILISTIC_FIXTURES="$(lake env lean --run tests/ProbabilisticPreference.lean)" \
    FRT_HETEROGENEOUS_FIXTURES="$(lake env lean --run tests/Heterogeneous.lean)" \
    node --test playground/model.test.mjs

No deployment permissions or GitHub Pages settings changed. Existing independent Playground branch is left unchanged. Do not interpret simulated task bits, belief weights or labels as scores of real people. The additional observation is stipulated, not mind reading; disclosure and participation are voluntary. Future work: test actual browsers and accessibility, add translation and guided lessons, add checked planning history lesson, integrate with a reviewed static release and evaluate learning outcomes separately from relationship-science hypotheses.
