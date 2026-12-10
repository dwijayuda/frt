# Stage 3.6f — Calendar, replay branches and research navigation

The maintainer approved [draft PR #48](https://github.com/dwijayuda/frt/pull/48) at `59b39c229a9393ac41055ce0d84ae854cdd1e54b`. The Canvas 2D candidate is in `worlds/experiments/stage36f`. The accepted release is pinned at `9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92`.

## Game screens

The calendar expands the day and time controls from R5, R6 and R9. Its desktop calendar uses a week grid. The phone picker uses five columns to preserve 44 CSS px date targets at 320 CSS px. Month and year controls retain the selected day when possible. Advance Town and Recorded history share the date picker and label the selected daypart and current time. Dates outside the model window are disabled. The past is read-only until the player explicitly returns to the present or forks that date.

R1, R5 and R9 guide the paired watercolor cards, same-seed label and execution span in What-if replay. Both cards use the canonical town painting. The original trajectory can be reopened at its saved slot. An opportunity on the alternate calls the existing intervention for the selected resident. The comparison aligns the branches at the later start slot and advances copies for up to 24 slots. It displays recorded aggregate formations, separations and development gains. These are fixture outcomes for synthetic individuals. The screens use authored environment art and actual values from the simulation. [Reference register](FRT-WORLDS-STAGE36-REFERENCES.md)

## Player controls and scope

| Accepted entry points | Canvas candidate |
| --- | --- |
| Play, pause, next moment, playback speed, district, zoom and pan | Town scene controls. The date stamp opens the calendar. |
| Resident pick, locate, follow, overview, journal, relationship directions, event pages and archive pages | Portraits, district card, resident notebook, network and event ribbon/ledger. **Show in Town** centers on the selected resident at an authorized public location. |
| Advance to a date or public birthday, first meeting, formation or separation, and cancel | Advance Town offers all supported dayparts and public stops. Calendar work can be cancelled while simulating or transferring the archive. |
| Historical inspection, return, historical fork, current fork, swap, compare and cancel comparison | Calendar and What-if replay share the session’s live, inspected and alternate branches. The public record, journal and relationship screen use the selected branch and cutoff. One original and one alternate are kept in memory. |
| Import, cancel import, export and same-seed restart | Illustrated Replay dialog. The browser file picker and download remain native. Restart requires confirmation because it replaces the current in-memory branches. |
| Town Research Desk and research routes | The Canvas desk opens Guided tutorial, Library After Hours, Living World, Journey, Sandbox, Parallel Worlds, Research Lab, Theory and the Evidence laboratory as separate documents. |
| Calibration, venue diagram, model switches, synthetic private-state inspector, appointment editor, trait editing and paired-seed policy batch | These specialist Town controls remain in the accepted HTML release. The Canvas candidate uses the original Calendar world and paired branch operation in the ordinary game. |

The Canvas desk opens same-build research pages in a separate tab and passes only a static route. It passes no active Town state. The standalone embeds the same research modules and Evidence playground as self-contained documents. They are opened from in-memory Blob URLs and require no network for play. Hosted builds use relative links and work under a static subpath. The original Research Lab runs its existing calibration and seed experiments. The evidence playground runs its original interactive exercises. [File API](https://www.w3.org/TR/FileAPI/#url)

## State and verification

Advance, import and comparison use the existing dedicated worker. Cancellation terminates it and discards its pending data. The session checks the worker revision and commits a completed archive only if it still identifies the active start state. The worker sends bounded chunks, one per acknowledgement. Historical access uses the existing chronicle query and archive keys. The allowed early-stop set is restricted to public events. Opening the research desk and running a paired comparison do not mutate the active branch. [HTML worker standard](https://html.spec.whatwg.org/multipage/workers.html)

The verifier covers the seed-73 public birthday stop, returning from read-only history, forking and switching branches, actual comparison results, versioned Calendar imports, refusal of a v3 record in this Calendar reader, operation cancellation and worker teardown. For the five-year run from slot 42 to 7312 it compares the exact worker world and every delivered event/checkpoint chunk against the same initial state run directly, checks acknowledgement counts, and compares active replay bytes after the run. Existing scene, resident, journal and directional relationship assertions also run. Hosted and offline checks open the preserved research pages and exercise the Evidence playground. CI retains the artifacts, exact source hashes and browser captures.

## Reproduction

```sh
cd worlds
npm ci
npx playwright install chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
cd experiments/stage36f
../../node_modules/.bin/tsc -p tsconfig.json
FRT_CHARACTER_PNG=1 node build.mjs
node verify.mjs
```

Open `dist/living-town.html` directly for offline play, or serve `dist/hosted` at a local static path. On Town the date stamp opens the calendar. Replay opens shortcuts to Calendar, What-if replay and Research Desk. To try a paired replay, select a resident, fork in What-if replay, choose an opportunity, then run the comparison. The standalone keeps the playable calendar and both branches in memory until a reload. Export an individual branch to retain it across reloads.

The verification uses automated desktop and emulated touch. Physical phones, Safari, manual screen-reader use and the full performance and responsive qualification are pending. Stage 3.6g requires explicit maintainer acceptance of this stage’s exact head.
