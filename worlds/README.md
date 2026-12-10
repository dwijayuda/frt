# FRT Worlds

Fieldwork opens into Living Town, a running simulation of 32 fictional adults. Click a resident or open **Residents** to see their activity. Use **Pause** to read and **Next moment** to advance one slot. **Research Desk** gives access to replays, experiments, the Guided tutorial, and Library After Hours. See the [player and operator guide](../docs/FRT-TOWN.md) and [research record](../research/AUTONOMOUS-TOWN.md).

## Play online

[Open FRT Worlds on GitHub Pages](https://dwijayuda.github.io/frt/worlds/play/). Choose a resident, pause to read, or use Next moment. For dated history and What-if replay, opt into the Calendar & Life History preview in Research Desk. The live preview uses the verified milestone build; public offline download is deferred.

## Play offline

Sign into GitHub and open a successful [FRT verification run](https://github.com/dwijayuda/frt/actions/workflows/ci.yml). Download the **frt-worlds-offline** artifact, extract it, and open **fieldwork.html** in your browser. The separate **frt-worlds-static** artifact is the hosted web tree; earlier runs packaged both editions together. The standalone game includes its art, fonts, and simulation.

To create the same standalone file from a checkout, run these commands from `worlds/`, then open `dist/fieldwork.html`.

```sh
npm ci
node scripts/package-town.mjs
```

## Run locally

Node 22.18 or newer. From this directory:

```sh
npm ci
npm run dev
```

For a production preview use `npm run build` followed by `npm run preview`. The `dist/` directory can be served at any static base path. Its bundled `evidence/` path must stay adjacent to the app. The font license notices, Apache 2.0 license, and CC BY 4.0 license are included.

To reproduce the conservative optimized hosted and offline builds (from `worlds/`, on Linux/macOS or a compatible shell), use an isolated build-only Python environment:

```sh
npm ci
python3 -m venv .generated/image-tools
.generated/image-tools/bin/pip install --only-binary=:all: Pillow==12.3.0 zopfli==0.4.2
.generated/image-tools/bin/python scripts/generate-character-png.py
FRT_CHARACTER_PNG=1 npm run build
FRT_CHARACTER_PNG=1 node scripts/package-town.mjs
```

Original PNGs stay canonical; generated derivatives are ignored by Git. Normal development needs no Python image tools. Stage 3.5b CI enforces a 12 MB complete hosted ceiling, baseline non-regression, 3 MB cold transfer, exact browser artwork parity and historical replay preservation. WebP remains an isolated experiment, not the approved release path. See the [Stage 3.5b report](../docs/FRT-WORLDS-STAGE35B-REPORT.md).

To verify, run `npm test`, `npx playwright install chromium firefox`, then `npm run test:e2e`. Set `FRT_BROWSER_NAME=firefox` for Firefox or `FRT_BROWSER_BIN` for an installed Chromium executable.

[Scenario registry](../docs/FRT-WORLDS-SCENARIOS.md) · [Design](../docs/FRT-WORLDS-DESIGN.md) · [Verification](../docs/FRT-WORLDS-VERIFICATION.md)

[Illustrated asset kit research and production specification](../research/WORLDS-MINIMUM-ART-KIT.md) — proposed art direction, reusable asset inventory, renderer and mobile gates.

[Reference art staging and tested importer](art/README.md) — import the approved reference boards and 78 prototype crops; includes the original SVG UI icons and CSS tokens.

## Illustrated Living Town

Riverside is the default district. The panorama, character art, and bridge foreground are included in the checkout and builds. Open **Research Desk → Open venue diagram** to inspect the original map, then **Return to district** to resume the illustrated view. See [art provenance and limitations](art/maps/production/README.md) and the [playable review](art/RIVERSIDE-PLAYABLE-REVIEW.md).

## Experimental Emotional and Social Lives

Research Desk → Start new Emotional Lives (v4) town or Start new Social Lives (v5) town. These start a new paused town; export first to keep the active history. The v5 optional quiet-time checkbox affects only a new v5 town. Open resident perspective to inspect private synthetic states. v3 remains default. See [v4 research](../research/WORLDS-ADDITIONAL-RELATIONSHIP-PRIORITIES.md) and [v5 research](../research/WORLDS-SOCIAL-LIVES-V5.md). Run the matched-seed comparison with `node --experimental-strip-types scripts/compare-social-lives.mjs`.

## Calendar and Life History (Stage 3 preview)

Open `#town/research` and select **Start Calendar & Life History preview**. The town starts paused. From **Town**, play at 1×, 2× or 4×, step one moment, or advance to a target date. **Advance options** adds a daypart or an early stop on a public milestone. **Cancel advance** keeps the last committed date.

Find a resident, choose **View as resident**, then open **Journal**. **Events** shows town-wide public records with event and place filters. In **Relationships**, choose a resident and connection, then choose the desired history perspective. Use **Explore recorded history** to inspect an earlier date and daypart, return to the present, or explicitly create an alternate branch. You can switch back to the original trajectory. The Research Desk exports the active branch and imports a replay with its complete dated history. An export is the authoritative record for one branch.

The [Stage 3 report](../docs/FRT-WORLDS-STAGE3-REPORT.md) records the five-year horizon, model limits, evidence and commands for replay and performance verification.

## Library After Hours

Open **Library After Hours** from Research Desk or go to `#library`. Compare the helpers in **Rehearsed request**, **A new visitor**, and **Changed request**. Ask the visitor about the card while conversation is open, then try a proposal. **Audio permission withdrawn** shows what happens to a remembered response when its scope closes. In **A different convention**, record the clarification for the annex or for both workshops, then **Return to the main workshop** and compare again.

The scenario uses the same learning function as the eight practice-transfer fixtures. Each round has its own specified permissions. You can work on your own recording in every round. The interactive state is separate from the Town timeline. See [model, conditions, and teaching plan](../research/FIELDWORK-CARE.md#playable-library-after-hours).

## Living World

Open **Living World** from Research Desk or go to `#living` to play a five-agent synthetic relationship-life model. Observe autonomous turns, act as a selected agent, edit profiles in Researcher mode, allocate effort, form or maintain a relationship and end it. See [model assumptions](../research/LIVING-WORLD.md). No personal prediction, general Lean correspondence or empirical calibration claimed.

### Researcher workflow

Choose a profile and policy, fork a history, switch open/rotating meeting opportunities, and compare both decision policies from the same state for 5–60 events. Save a researcher JSON record to reproduce a single active prefix or an observer history for public-only inspection. Import a researcher record through the Living World file control (replaces the current session only if replay succeeds). The 300-event and 12-branch limits are explicit. The Run 10 events button advances the world without animation timing affecting the result. See [release acceptance](../docs/FRT-WORLDS-ACCEPTANCE.md).

## Start with the relationship story

**Guided tutorial** opens a three-round Social World. Choose contexts and introductions while other agents act independently. Select an introduced person to carry the world into the seven-chapter story, or finish independently. See the [social design](../docs/FRT-WORLDS-SOCIAL.md) and [story design](../docs/FRT-WORLDS-STORY.md). The Journey remains available at `#journey/signal`.

## Maintainer-gated Life Journeys development

[Staged development prompts and acceptance gates](../docs/FRT-WORLDS-STAGED-DEVELOPMENT.md) · [Coherent life audit](../research/WORLDS-COHERENT-LIFE-AUDIT.md). Stage 0 records the current synthetic baseline; run `node --experimental-strip-types scripts/audit-town-baseline.mjs` from `worlds/`. No runtime changes in this checkpoint. Subsequent stages require explicit maintainer approval.

### Coherent Residents (Stage 1 preview)

In Research Desk, choose **Start Coherent Residents preview**. This is a separate `frt-town-curated-v1` model, not a replacement for v1–v5. The 32 authored adults use explicit name, age, occupation, background, pronouns and weekly morning schedule. Eight canonical residents use matching artwork; 24 use explicitly labeled identity tokens until original matching portraits and sprites exist. Aspirations are authored biography, not active goal planning. Romantic eligibility, calendar, travel and family mechanisms remain later stages. Exported curated records pin cast and art preview versions; legacy records unchanged. See [Stage 1 notes](art/COHERENT-RESIDENTS-STAGE1.md).

**Stage 1 art batch 01:** The new optional art version adds Mira and Nara. The manifest is tracked; the seven PNG files must be imported from the supplied archive. Extract at repository root without replacing existing core art. Run `npm test` from worlds to check all-or-none SHA-256 and dimensions. The curated preview automatically selects the newest installed version; older v1 preview exports retain their original mappings. Missing art is not treated as acceptance.

**Cumulative Stage 1 art handoff:** extract the combined archive into a temporary folder (not directly into the repo), then from worlds run `node scripts/import-cast-art.mjs <extracted-root> --dry-run`, followed by the same command without --dry-run, then `node scripts/import-cast-art.mjs --audit` and `npm test`. The importer verifies against committed manifests, rejects partial batches and conflicting files, and never overwrites existing art. Commit only the verified source/runtime PNGs. v3 artwork activates only with both batches installed; v1/v2 remain pinned.

## Presentation-only development CI candidate

The optional `worlds/dev/*` branch push lane is advisory, not release evidence. Only incremental modifications to existing top-level `worlds/src/*.css` files qualify, with exact ancestry, no mode changes, and a successful classifier. New refs, unknown events, shared or mixed changes, all pull requests and manual dispatches retain full existing CI. Use ordinary local `npm ci`, `npm run build`, `npm test` and affected browser specs before pushing. The narrow lane reuses existing unit and Chromium navigation checks; it does not generate release archives, compressed derivatives, or certify visual/artistic parity. Do not merge or publish based on it. Full applicable qualification is mandatory. Positive and mixed real routing controls and owner review are required before adoption; no global policy cutover. This candidate is separate from FTVG #79 and must be reconciled explicitly if integrated together.
