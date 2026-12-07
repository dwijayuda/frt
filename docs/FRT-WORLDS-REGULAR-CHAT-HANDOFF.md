# FRT Worlds — regular chat handoff
Stage 1 approved by maintainer on 2026-12-08 WIB at 1b99c17440285fb619f0a8799adb76c130b38cec; PR #22 merged at 2ebb190dde4ff0eb347751b49e21784df944c9d5. Stage 2 only authorized. Stage 3 locked.

## Resume prompt
Continue Stage 2 only in dwijayuda/frt, branch feature/worlds-connected-districts. Read AGENTS.md, docs/FRT-WORLDS-STAGED-DEVELOPMENT.md, docs/FRT-WORLDS-STAGE2-REPORT.md, this file, PR comments, the approved reference lock, and PR #20 research/UX (design only). Check all remote branches, exact head, CI and artifacts before editing; reuse existing work. Preserve accepted 32 residents, artwork v14, prior models and historical replay semantics. Complete actual connected Riverside and Hill Campus, persistent travel, feasible social encounters, explicit remote channels and invitations, persistent groups, accessibility, capacity, seating, and camera-independent replay. Produce canonical watercolor Hill Campus runtime art and actual desktop/mobile screenshots, inspect the real game and fix all in-scope defects. Update stage report and handoff after each slice. Do not merge or start Stage 3 without explicit maintainer approval at exact verified head.

## Checkpoint
Slice A introduces opt-in connected model and synthetic geographic reservations; new Research Desk preview. No new art yet, campus provisional. Read report for remaining gates. Run npm ci, npm run build, npm test, both Playwright browsers, Lean/static lab and review actual CI artifacts. Do not claim final acceptance from tests alone.

Slice B adds recurring groups, invitations and camera regression. Check exact-head CI, resolve failures, inspect captures before further development. Campus panorama and geometric accessibility/seating remain open.

Slice C: verified Slice B exact head 61fe660 via CI 47916907545 and actual artifact 16102349709. Added optional Campus panorama integration, candidate calibrated routes/standing positions and travel summary; missing binary remains explicit. Install delivered frt-stage2-hill-campus-art.zip into repository root, verify hill-campus.webp SHA-256 b5bd4d6c6891211da0f75f25b5c448381785a646201dfaaffd47c231f2171298, commit on current feature branch, run exact-head CI and inspect actual new Campus screenshots. Verify accessible geometry and seating before approval. No Stage 3.
