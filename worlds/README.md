# FRT Worlds

Fieldwork opens into a running town of 32 fictional adults. Observe the map, follow a resident, then open the Research desk to fork a replay, offer a development opportunity or compare rival selection rules. See the [player and operator guide](../docs/FRT-TOWN.md) and [research record](../research/AUTONOMOUS-TOWN.md). Open Library After Hours for a guided comparison of learning, clarification, and permission. The relationship story is under Guided tutorial.

## Run locally

Node 22.18 or newer. From this directory:

```sh
npm ci
npm run dev
```

For a production preview use `npm run build` followed by `npm run preview`. The `dist/` directory can be served at any static base path. Its bundled `evidence/` path must stay adjacent to the app. The font license notices, Apache 2.0 license, and CC BY 4.0 license are included.

To verify, run `npm test`, `npx playwright install chromium firefox`, then `npm run test:e2e`. Set `FRT_BROWSER_NAME=firefox` for Firefox or `FRT_BROWSER_BIN` for an installed Chromium executable.

[Scenario registry](../docs/FRT-WORLDS-SCENARIOS.md) · [Design](../docs/FRT-WORLDS-DESIGN.md) · [Verification](../docs/FRT-WORLDS-VERIFICATION.md)

[Illustrated asset kit research and production specification](../research/WORLDS-MINIMUM-ART-KIT.md) — proposed art direction, reusable asset inventory, renderer and mobile gates.

[Reference art staging and tested importer](art/README.md) — import the approved reference boards and 78 prototype crops; includes the original SVG UI icons and CSS tokens.

## Illustrated Living Town

Riverside is now the default development view, with the original Diagram selectable. To display the new panoramic candidate, install `riverside.webp` from the conversation visual pack into `art/maps/production/riverside.webp`, restart Vite, and run `node scripts/verify-riverside-art.mjs`. See [art candidate and limitations](art/maps/production/README.md). Without the raster file, the app clearly labels the illustrated venue fallback. This is not yet a production art release.

## Experimental Emotional and Social Lives

Research Desk → Start new Emotional Lives (v4) town or Start new Social Lives (v5) town. These start a new paused town; export first to keep the active history. The v5 optional quiet-time checkbox affects only a new v5 town. Open resident perspective to inspect private synthetic states. v3 remains default. See [v4 research](../research/WORLDS-ADDITIONAL-RELATIONSHIP-PRIORITIES.md) and [v5 research](../research/WORLDS-SOCIAL-LIVES-V5.md). Run the matched-seed comparison with `node --experimental-strip-types scripts/compare-social-lives.mjs`.

## Library After Hours

Open **Library After Hours** from Fieldwork or go to `#library`. Compare the helpers in **Rehearsed request**, **A new visitor**, and **Changed request**. Ask the visitor about the card while conversation is open, then try a proposal. **Audio permission withdrawn** shows what happens to a remembered response when its scope closes. In **A different convention**, record the clarification for the annex or for both workshops, then **Return to the main workshop** and compare again.

The scenario uses the same learning function as the eight practice-transfer fixtures. Each round has its own specified permissions. You can work on your own recording in every round. The interactive state is separate from the Town timeline. See [model, conditions, and teaching plan](../research/FIELDWORK-CARE.md#playable-library-after-hours).

## Living World

Open the Living World tab or `#living` to play a five-agent synthetic relationship-life model. Observe autonomous turns, act as a selected agent, edit profiles in Researcher mode, allocate effort, form or maintain a relationship and end it. See [model assumptions](../research/LIVING-WORLD.md). No personal prediction, general Lean correspondence or empirical calibration claimed.

### Researcher workflow

Choose a profile and policy, fork a history, switch open/rotating meeting opportunities, and compare both decision policies from the same state for 5–60 events. Save a researcher JSON record to reproduce a single active prefix or an observer history for public-only inspection. Import a researcher record through the Living World file control (replaces the current session only if replay succeeds). The 300-event and 12-branch limits are explicit. The Run 10 events button advances the world without animation timing affecting the result. See [release acceptance](../docs/FRT-WORLDS-ACCEPTANCE.md).

## Start with the relationship story

**Guided tutorial** opens a three-round Social World. Choose contexts and introductions while other agents act independently. Select an introduced person to carry the world into the seven-chapter story, or finish independently. See the [social design](../docs/FRT-WORLDS-SOCIAL.md) and [story design](../docs/FRT-WORLDS-STORY.md). The Journey remains available at `#journey/signal`.

## Life Journeys — proposed longitudinal expansion

[Research architecture](../research/WORLDS-LIFE-JOURNEYS.md) · [Reference-locked UI/UX](art/LIFE-JOURNEYS-UX.md) · [Design specimen](art/life-journeys-preview.html) · [Reference register](art/LIFE-JOURNEYS-REFERENCES.md). Documentation-only proposal: calendar/aging, commitment, marriage, family, betrayal and conflict, long-run replay and agency. Open the HTML locally from the checkout to see the design specimen using existing assets; it is not a running model. No changes to active Worlds routes or model defaults.
