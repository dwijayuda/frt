# FRT Playground 0.3

From this directory, run `npm ci`, `npm run build` and `npm run preview`. Open [the local preview](http://localhost:4173/frt/). Node 22.18+ is required. The production build belongs at the `/frt/` base URL.

**Learn** offers seven original prediction and replay lessons. **Sandbox** supports autonomous opt-ins, refusal, signals, changed simulated preferences and exit. **Laboratory** compares exact finite transcript masses, seeded replications and parameter sweeps. **Theory** documents the assumptions and executable examples. Sessions are local and synthetic. Exports contain the active model and history.

Run `npm test` for fixture parity and engine checks. Run `npx playwright install chromium` and `npm run test:e2e` for the production browser tests. Set `FRT_BROWSER_BIN` to use an installed compatible Chromium browser. From the repository root, regenerate fixtures with `lake env lean --run tests/Playground.lean` and compare stdout byte for byte with `playground/fixtures/lean.json`.

[Lesson-to-proof mapping](../docs/FORMAL-VISUAL-MAPPING.md) · [Design and verification](../docs/PLAYGROUND-DESIGN.md) · [License](../LICENSING.md)
