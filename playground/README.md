# FRT evidence laboratory — initial static prototype

Open a terminal at the repository root and run:

    python -m http.server 8000

Visit http://localhost:8000/playground/ in a browser. Serve the repository root without a build step, account or telemetry. This prototype has ten interactive experiments: controlled evaluator trajectories, sharp missing/report-error bounds, paired individual transformation, local policy coordination, Bayesian order effects, heterogeneous mixtures, and reciprocal dynamics with a selection example, multidimensional choices with anchored trade-offs, communication under observational ambiguity, and the evidence and decisions workbench. It uses buttons, keyboard-accessible native controls, readable model assumptions, and links to immutable verified source. It is not the full Playground spec or a live public deployment.

The JavaScript finite model is separate from Lean. CI runs node --check on both JS modules and node --test playground/model.test.mjs with the generated FRT_CONSOLIDATION_FIXTURES, FRT_PAIRED_FIXTURES, FRT_PROBABILISTIC_FIXTURES, FRT_HETEROGENEOUS_FIXTURES, and FRT_ATTRIBUTES_FIXTURES variables. The tests compare selected Lean fixtures and enumerate small cases; they do not constitute general equivalence or browser UX evaluation. Reproduce:

    FRT_CONSOLIDATION_FIXTURES="$(lake env lean --run tests/Consolidation.lean)" \
    FRT_PAIRED_FIXTURES="$(lake env lean --run tests/PairedDynamics.lean)" \
    FRT_PROBABILISTIC_FIXTURES="$(lake env lean --run tests/ProbabilisticPreference.lean)" \
    FRT_HETEROGENEOUS_FIXTURES="$(lake env lean --run tests/Heterogeneous.lean)" \
    FRT_ATTRIBUTES_FIXTURES="$(lake env lean --run tests/Attributes.lean)" \
    FRT_COMMUNICATION_FIXTURES="$(lake env lean --run tests/Communication.lean)" \
    FRT_COMMUNICATION_RELEASE_FIXTURES="$(lake env lean --run tests/CommunicationRelease.lean)" \
    node --test playground/model.test.mjs

No deployment permissions or GitHub Pages settings changed. The separate Vite Playground follows its own research branch and fixture definitions. Do not interpret simulated task bits, belief weights or labels as scores of real people. The additional observation is stipulated, not mind reading; disclosure and participation are voluntary. Browser tests cover all ten sections, desktop and mobile layout, keyboard interaction and automated axe rules. For local reproduction, start the static server on port 4174 from the root, run `npm ci` and `npx playwright install chromium` from `playground`, then run `npm run test:browser`. `FRT_BROWSER_URL` overrides the server URL and `FRT_BROWSER_BIN` selects an installed Chromium executable. Manual assistive-technology evaluation and learning outcomes remain open.

## Communication

The original telescope workshop lets a participant compare rival private states, choose a topic and a follow-up to an earlier reply, record voluntary disclosure within scope, rewind and branch, and end a session. Nia sees the recorded reply evidence. Rafi's view shows their own state in the active world. Researcher view reveals both hypothetical worlds. The simulation updates compatibility with observed evidence without assigning psychological scores or probabilities.

## Relationship Encyclopedia

Choose **Encyclopedia** from the Playground header or open `/playground/encyclopedia.html`. Search by term, alias, question or stable ID, and filter by phenomenon domain or question category. The interface reads the [phenomenon registry](../research/PHENOMENA-REGISTRY.json) and [benchmark register](../research/relationship-benchmarks.json) from the repository. Each entry displays the evidence recorded for its scope. The browser reader renders the [Book reading guide](../docs/BOOK.md), chapters and Markdown source links from the checked-out repository. It uses the local [markdown-it distribution and license](vendor/README.md).

## Workbench

The tenth experiment uses original fictional tasks to project a conversation to one audience, compare mirrored and independent source reports, and try scoped and voluntary task allocation under different offer orders. An ambiguous provenance example abstains explicitly. The [release record](../docs/RELEASE-ACCEPTANCE.md) gives the model and verification bounds.

## Question-first Playground redesign

See [design research and roadmap](../docs/PLAYGROUND-NEXT-DESIGN.md). The default view is an overview with focused hash routes and eleven experiments. The previous continuous reference is available at `?view=all#mechanisms`. The AH04 anchor experiment uses exact BigInt fractions for the restricted rival pair and is tested against the analytic/Python fixture targets, not a general solver or Lean-extracted code. Run `node --test playground/anchor-model.test.mjs` from the root. The browser suite covers the existing all-view and new navigation, anchor and accessibility smoke paths. No deployment or human learning study claimed.
