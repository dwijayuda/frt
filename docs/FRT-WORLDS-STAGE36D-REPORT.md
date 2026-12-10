# Stage 3.6d — Resident directory, perspective and illustrated journal

The maintainer approved [draft PR #43](https://github.com/dwijayuda/frt/pull/43) at `3b8d93092ae1e4f5fbf774e8d2582a634608a04e` and authorized Stage 3.6d. This stage is isolated in `worlds/experiments/stage36d` and uses Canvas 2D. The production Living Town and archive remain on the accepted release.

## Visual review

The directory takes its portrait colors and card order from R4 and uses the canonical identities, occupations and runtime cast art. All 32 cards are accessible in the same scrolling directory. The observer scene opens the selected person's perspective from its card, while the directory can open any authored resident. The phone header has a dedicated Residents control.

R1 guides the large portrait, current focus, aspiration, and remembered impressions. Current activity and location come from the selected resident's own projection. The aspiration is the authored cast profile's existing goal. Remembered impressions show dates and people from that resident's recorded observations. Sample dialogue, imagined feelings and progress estimates on the design boards were not implemented.

The journal uses the R1 ruled spread, tinted entry cards and clipped watercolor photo. On phone the index and reading page stack vertically. Text is reflowed from live records. Scene cards, journal labels, page controls and portraits are composed into one visible canvas. The photo uses the installed Riverside or Hill Campus artwork cropped to the event's authorized public place. Events without a public place use a labelled canonical portrait. Images illustrate the place or owner and carry no re-enactment claim. The existing botanical ornament and the canvas-drawn brass paper clip decorate the spread. [Reference register](FRT-WORLDS-STAGE36-REFERENCES.md)

## Scope and fit

Public directory cards expose identity, role and portrait. Perspective explicitly names the resident being consulted. Only that view displays their authorized current activity and observations, and the journal names the record owner and cutoff. The session supplies both owner and cutoff to the original archive query. A reader can filter all entries, activities, meetings or arrivals and turn pages using an authorized cursor. Five records are requested per page with one additional row to determine whether older entries exist. The query runs across the available archive up to its cutoff. The renderer does not receive the chronicle, the disclosure ledger, or private place IDs.

Navigation and paging consume no simulation commands that advance the world. The browser's Back and Forward restore the view and resident from the fragment. In-app back controls restore focus to the originating journal tab or resident card. On a change of owner, scope or earlier cutoff, the previous private text, hit targets and rendered pixels are cleared before the next view is painted. The cursor and selected entry reset at an owner or cutoff change. Phone targets reflow at 320 CSS px, and the existing keyboard mirror exposes the same choices as the canvas. [Canvas semantics](https://html.spec.whatwg.org/multipage/canvas.html) · [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

Rina's latest journal demonstrates the place illustration. Jun's slot 41 observation of Teo is participant-only. The verifier reads the original archive ledger independently, checks that the record appears for Jun at slot 42, and checks that it is excluded at slot 38 and when switching to Rina. It also samples the cleared canvas and the semantic text synchronously at the scope transition. Comparison fixtures cover all cast identities, exact event IDs/order, kinds, texts and public location captions, profile navigation, filtering, cursor paging, historical cutoff, and exact replay export after browsing.

The local optimized Chromium 158 build measured 11,520,700 hosted bytes, 1,440,920 decoded response bytes on cold Town entry, and a 14,964,422-byte standalone. Local verification passed the resident path and retained scene checks, including the offline 320 CSS px journal at DPR 2 and exact slot-42 replay after browsing. Desktop directory, perspective and journal captures and a complete phone journal capture are available in the evidence.

## Reproduction

```sh
cd worlds
npm ci
npx playwright install chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
cd experiments/stage36d
../../node_modules/.bin/tsc -p tsconfig.json
FRT_CHARACTER_PNG=1 node build.mjs
node verify.mjs
```

Open `dist/living-town.html` directly or serve `dist/hosted` under an ordinary static path. Select Residents, choose a portrait, then open Journal. The standalone supports file-based playback and current Calendar replay import/export. Use Replay to inspect the prior day and return to the present. The exact-head workflow packages the standalone, captures and verification results. No deployment occurs in the workflow.

The participant-only record check is a local information-boundary test. Physical phones, Safari, manual screen-reader use and an actual platform graphics-driver loss remain unverified. Relationship network and directional histories retain the Stage 3.6e gate.
