# Stage 3.6e — Relationship network and directional histories

The maintainer approved [draft PR #44](https://github.com/dwijayuda/frt/pull/44) at `c85303a8d3481c353ccaa9a0b0092097d585315d` and authorized Stage 3.6e. The Canvas 2D candidate lives in `worlds/experiments/stage36e`. The production entry point and frozen `archive/worlds-stage-3.5d-2026-12-09` are outside the change.

## Watercolor board comparison

| Board | In the playable candidate |
| --- | --- |
| R1, Relationship, Journal and Mobile UI Study | The two resident portraits sit above a paper chronology with three clearly labelled scopes, a vertical sequence of dated moments and a stacked phone layout. |
| R7, Hill Campus and Creative Quarter | Selectable canonical portrait medallions radiate around the focal resident. A list offers the same choices. Each stroke represents a recorded connection in the chosen scope. |
| R9, Living Town UI Board | The arrow points from the owner of the account to the counterpart. Reversing the scope switches the portraits and queries the other account. A text-labelled cutoff sits above the visible history. |

The network and timeline use the same Canvas 2D paper, ornament, typography and portrait assets as the resident notebook. The portraits illustrate actual cast identities. The archive supplies the moments and wording. Connections have a single line weight. The boards’ sample relationship-strength legend, invented quotes and scene illustrations are outside this stage. [Reference register](FRT-WORLDS-STAGE36-REFERENCES.md)

## Archive and interaction

The public scope derives network nodes and pair records from public archive events with the focal resident. Each resident scope applies that resident’s original archive authorization, pair filter and cutoff independently. A visible edge means that an authorized record names the two people, including events with additional participants. The interface assigns no strength, disposition, reciprocity or consent to that edge. An explicitly selected pair can stay in the reader when changing scope. If that scope has no authorized connection, the portraits have no connecting line, the graph has no corresponding edge and the chronology is empty. Recorded milestones such as a public friendship event appear with the archive's own wording.

The current inspection slot determines the cutoff for both graph and chronology. The five-row pages use the original authorized archive cursor. Scope, pair or cutoff changes reset paging. The old scoped canvas, semantic record and hit targets are cleared synchronously before painting a different scope or an earlier cutoff. Browser history stores the focal resident ID and the route. Reloading lands in that resident’s public scope. The active graph scope and pair are held in memory. Browsing never advances the model.

Both the portrait network and the illustrated list mirror their interactive controls into semantic buttons. The reading order provides the named scope, focal pair, cutoff, page and text of each visible record. Controls use native keyboard activation. The phone layout stacks the pair, network and chronology, and touch selection moves the reader to the history. Named scopes, explicit state and the cutoff are readable without relying on tint. [ARIA button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) · [WCAG use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) · [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

## Verification and reproduction

The browser verifier filters the seed-73 archive independently of the production queries and compares every displayed node and visible row with that oracle. At slot 42, Jun → Teo includes `41.101` and excludes `41.102`. Teo → Jun includes `41.102` and excludes `41.101`. Public excludes both. Inspecting slot 38 excludes the later observation and removes the public Rina–Rani connection and pair records, which were still in the future. The verifier exercises cursor paging, keyboard list selection, browser Back and Forward, public reload, phone touch at 320 CSS px, and replay export byte equality after browsing. The retained Riverside seated-pose check waits for the expected rendered pose before comparing its original anchor. The verification workflow records package and cold-entry sizes, exact source hashes and captures in Chromium and Firefox.

```sh
cd worlds
npm ci
npx playwright install chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
cd experiments/stage36e
../../node_modules/.bin/tsc -p tsconfig.json
FRT_CHARACTER_PNG=1 node build.mjs
node verify.mjs
```

Open `dist/living-town.html` in a browser for offline play. Choose Relationships, select a portrait, and use the three scope buttons. Try Jun via Residents → Jun → Connections. Use Replay → View yesterday to see the cutoff change, then return to the present. The same source supports a static copy of `dist/hosted` under a subpath. The draft workflow builds and archives both formats without publication.

Browser evidence covers emulated touch and synthetic graphics recovery. Physical phones, Safari, manual screen-reader use and actual graphics-driver loss remain unverified. The next authorized contributor should branch from the explicitly accepted Stage 3.6e commit and read the calendar and paired-replay gate before modifying those controls.
