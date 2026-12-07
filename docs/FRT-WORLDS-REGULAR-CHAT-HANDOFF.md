# FRT Worlds — regular chat continuation handoff

This file is a restart prompt and checkpoint, not an approval. Always reconcile the checkpoint with current GitHub heads before doing work. The maintainer has approved Stage 0 at 7ebc1768c23dcef85abeb2e56eed5a798ddfbeff and authorized Stage 1 only. Stage 0 merged in PR #21 at 52c0b8959068dfced65978a2f03b6616475103ac. Stage 2 is locked.

## Copy into a fresh chat

Continue Stage 1 — Coherent Residents for GitHub repository dwijayuda/frt. Work directly on feature/worlds-coherent-residents (draft PR #22), not main. Read AGENTS.md, docs/FRT-WORLDS-STAGED-DEVELOPMENT.md, docs/FRT-WORLDS-REGULAR-CHAT-HANDOFF.md, worlds/art/COHERENT-RESIDENTS-STAGE1.md, worlds/src/town-cast.ts, the asset manifests, and recent PR #22 comments. Inspect all remote branch heads, open/recent PRs, changed diffs, exact-head CI and artifacts before implementing; reuse work from Codex/Work and any maintainer imports. Do not assume this checkpoint is still the latest state.

Continue the actual implementation, not another design document or progress infographic. Complete remaining missing resident sprite batches using the authoritative authored cast registry and canonical watercolor/ink visual references. Keep identities, ages, occupations and appearance consistent across map, directory, inspector, journal and relationship views. Never derive identity, behavior or morality from appearance. Review names with maintainer; avoid names of prophets and their families in new cast. Preserve earlier artwork mappings and legacy v1–v5 replay semantics; new art version must be presentation-only.

Use isolated transparent sprite sheets, with two residents per 4×4 source, top two rows for the first, bottom two for the second. For each: idle, travel A, passing/reset, travel B; read, work, greet, listen. No words, fake UI, report, background or generated biography. Inspect actual source and each cell; reject identity drift, clipping and unrelated images. Normalize 96×144 cells with anchor (48,140), 384×144 walk and activity atlases, 128×128 portrait cropped from matching idle art. Review person scale separately from furniture, true gait and apparent maturity. Register actual SHA-256 and dimensions for source and six runtime PNGs. Use the cumulative immutable versions, trusted importer and existing tests. If binary transfer is unavailable, provide verified ZIP handoff and exact PowerShell commands; distinguish locally prepared art from remote installed art. Never invent a file, hash, commit, test or screenshot.

Before requesting Stage 1 approval: install all 32 distinct designs, verify all identity surfaces, inspect actual desktop/mobile gameplay, all-cast contact sheet and animation, fix art/identity defects, run full CI at exact head and report all gates. Use the decoded runtime art review metrics as diagnostic, not proof of gait, aesthetic age or style. Preserve original references; do not replace them with generated status posters. Report blockers honestly. Commit actual work, record evidence in PR #22, and update the handoff checkpoint. No merge, default change or Stage 2 without explicit maintainer approval.

## Checkpoint (2026-12-08 WIB)

- Main was 52c0b89 at this checkpoint. Batch 08 was imported at [c156dbd](https://github.com/dwijayuda/frt/commit/c156dbd0fbe255f8294aa277bae42e415dad363e). Its [verification](https://github.com/dwijayuda/frt/actions/runs/47890085392) and [downloaded visual review](https://github.com/dwijayuda/frt/actions/runs/47890085392/artifacts/16089849140) confirmed 24 installed designs. The [all-resident mobile regression](https://github.com/dwijayuda/frt/actions/runs/47888286703) passed.
- Batches 09–12 and all 28 PNGs were installed at [36927af](https://github.com/dwijayuda/frt/commit/36927af47d944cb7b59adcf413fa9a36828a3573), with [passing CI](https://github.com/dwijayuda/frt/actions/runs/47894340959). The opt-in preview contains 32 designs starting with v13.
- The v14 candidate uses additive activity and passing-cel revisions. Refer to the [stage report](../worlds/art/COHERENT-RESIDENTS-STAGE1.md) and [PR #22](https://github.com/dwijayuda/frt/pull/22) for the exact reviewed head, artifacts and outstanding gates.

## Current checkout verification

From the Stage 1 checkout, use Node 22.18 or later and the toolchain pinned in `lean-toolchain`.

```powershell
node worlds/scripts/import-cast-art.mjs --audit
Set-Location worlds
npm ci
npm run build
npm test
node scripts/package-town.mjs
npx playwright install chromium firefox
npm run test:e2e
$env:FRT_BROWSER_NAME = 'firefox'
npm run test:e2e
```

Open `worlds/dist/fieldwork.html`, choose Research Desk, then start the Coherent Residents preview. For future art imports, extract an incoming archive into a temporary directory and run the trusted importer with `--dry-run` before importing. Check the current head and inspect the exact-head artifacts before reporting any gate result.
