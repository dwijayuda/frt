# FRT Worlds verification

Start from the repository root with Lean 4.36.0, CPython 3.12 and Node 22.18 or newer.

```sh
lake build
lake env lean tests/Audit.lean
python -m simulations.worlds_fixture > regenerated-ah04.json
cmp regenerated-ah04.json worlds/fixtures/ah04.json
cd worlds
npm ci
npm run build
npm test
npx playwright install chromium firefox
npm run test:e2e
FRT_BROWSER_NAME=firefox npm run test:e2e
```

The Python fixture contains both rival probabilities for every action/report word through length three at four anchor calibrations, and exact optimal-TV and error targets through horizon four. It also records the reference ordinary invariant certificate and separating witnesses. Browser unit tests compare against those outputs and separately exercise coupled sampling, projection boundaries, replay, branching, imports, and voluntary scheduling.

The redesign failure at run [47617540388](https://github.com/dwijayuda/frt/actions/runs/47617540388) reached the visibility assertion before the async hash handler rendered the target lab. The corrected shell renders in-app route requests immediately, still handles browser back/forward and direct links, and uses assertions that wait for the target URL and verify that only the expected section is visible. The earlier assertions about discussions, calibration, keyboard focus and accessibility remain.

Browser coverage uses actual production builds, checks the static laboratory, and exercises the first playable witness, undo/branching, a multi-agent withdrawal, comparative calibration, import, research sweeps and Theory search. It checks 320, 375, 768, 1024 and 1440 pixel widths. No human usability test, manual assistive-technology audit or deployment is part of passing CI.

Living World tests cover resource accounting, local memories, hard constraints, directed states, voluntary scoped transitions, recovery, alternative histories, local policy scoring, cumulative spending, controlled experiments, rotating opportunities, strict record validation and replay, browser import/export and responsive observer/agent/researcher navigation. The formal library verifies six narrow resource/lifecycle lemmas; the browser engine is independently tested. See [acceptance](FRT-WORLDS-ACCEPTANCE.md) for the exact release gate and nonclaims.

## Autonomous town

Local checks passed for the TypeScript production build, 53 unit tests, 23 Chromium browser tests, the 112-job Lean build and the axiom audit. The three new Lean results use only the usual Lean axioms. The default town tests run seed 73 for 160 slots and exercise resource accounting, encounter eligibility, matching, scoped refusal, local impressions, recovery, fork isolation and validated replay. Browser tests exercise the live clock, selection, pause, following, research disclosure, replay, the experiment worker, reduced motion, axe and widths from 320 to 1440 px. Desktop and mobile captures were inspected. [Player and operator guide](FRT-TOWN.md)

Local Firefox installation was blocked by the cloud network policy at the Playwright browser CDN. The existing GitHub verification workflow retains separate Chromium and Firefox runs. No manual assistive-technology checks or learner study were performed.
