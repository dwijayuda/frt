# FRT Worlds

Fieldwork opens into a running town of 32 fictional adults. Observe the map, follow a resident, then open the Research desk to fork a replay, offer a development opportunity or compare rival selection rules. See the [player and operator guide](../docs/FRT-TOWN.md) and [research record](../research/AUTONOMOUS-TOWN.md). The seven-chapter story is under Guided tutorial. The Research Lab still links the older workshops and static evidence experiments.

## Run locally

Node 22.18 or newer. From this directory:

```sh
npm ci
npm run dev
```

For a production preview use `npm run build` followed by `npm run preview`. The `dist/` directory can be served at any static base path. Its bundled `evidence/` path must stay adjacent to the app. The font license notices, Apache 2.0 license, and CC BY 4.0 license are included.

To verify, run `npm test`, `npx playwright install chromium firefox`, then `npm run test:e2e`. Set `FRT_BROWSER_NAME=firefox` for Firefox or `FRT_BROWSER_BIN` for an installed Chromium executable.

[Scenario registry](../docs/FRT-WORLDS-SCENARIOS.md) · [Design](../docs/FRT-WORLDS-DESIGN.md) · [Verification](../docs/FRT-WORLDS-VERIFICATION.md)

## Living World

Open the Living World tab or `#living` to play a five-agent synthetic relationship-life model. Observe autonomous turns, act as a selected agent, edit profiles in Researcher mode, allocate effort, form or maintain a relationship and end it. See [model assumptions](../research/LIVING-WORLD.md). No personal prediction, general Lean correspondence or empirical calibration claimed.

### Researcher workflow

Choose a profile and policy, fork a history, switch open/rotating meeting opportunities, and compare both decision policies from the same state for 5–60 events. Save a researcher JSON record to reproduce a single active prefix or an observer history for public-only inspection. Import a researcher record through the Living World file control (replaces the current session only if replay succeeds). The 300-event and 12-branch limits are explicit. The Run 10 events button advances the world without animation timing affecting the result. See [release acceptance](../docs/FRT-WORLDS-ACCEPTANCE.md).

## Start with the relationship story

The default route is now a seven-chapter guided story. Play Mira, carry choices and resources forward, reveal the model consequence and principle, retry a choice or finish on any legitimate path. See [story design](../docs/FRT-WORLDS-STORY.md). The previous Journey is still available at #journey/signal.

The default now opens a three-round Social World. Choose contexts and introductions; other agents act independently. Select an introduced person to carry the world into the story or finish independently. See [social design](../docs/FRT-WORLDS-SOCIAL.md).
