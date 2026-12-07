# FRT Worlds — regular chat continuation handoff

This file is a restart prompt and checkpoint, not an approval. Always reconcile the checkpoint with current GitHub heads before doing work. The maintainer has approved Stage 0 at 7ebc1768c23dcef85abeb2e56eed5a798ddfbeff and authorized Stage 1 only. Stage 0 merged in PR #21 at 52c0b8959068dfced65978a2f03b6616475103ac. Stage 2 is locked.

## Copy into a fresh chat

Continue Stage 1 — Coherent Residents for GitHub repository dwijayuda/frt. Work directly on feature/worlds-coherent-residents (draft PR #22), not main. Read AGENTS.md, docs/FRT-WORLDS-STAGED-DEVELOPMENT.md, docs/FRT-WORLDS-REGULAR-CHAT-HANDOFF.md, worlds/art/COHERENT-RESIDENTS-STAGE1.md, worlds/src/town-cast.ts, the asset manifests, and recent PR #22 comments. Inspect all remote branch heads, open/recent PRs, changed diffs, exact-head CI and artifacts before implementing; reuse work from Codex/Work and any maintainer imports. Do not assume this checkpoint is still the latest state.

Continue the actual implementation, not another design document or progress infographic. Complete remaining missing resident sprite batches using the authoritative authored cast registry and canonical watercolor/ink visual references. Keep identities, ages, occupations and appearance consistent across map, directory, inspector, journal and relationship views. Never derive identity, behavior or morality from appearance. Review names with maintainer; avoid names of prophets and their families in new cast. Preserve earlier artwork mappings and legacy v1–v5 replay semantics; new art version must be presentation-only.

Use isolated transparent sprite sheets, with two residents per 4×4 source, top two rows for the first, bottom two for the second. For each: idle, travel A, passing/reset, travel B; read, work, greet, listen. No words, fake UI, report, background or generated biography. Inspect actual source and each cell; reject identity drift, clipping and unrelated images. Normalize 96×144 cells with anchor (48,140), 384×144 walk and activity atlases, 128×128 portrait cropped from matching idle art. Review person scale separately from furniture, true gait and apparent maturity. Register actual SHA-256 and dimensions for source and six runtime PNGs. Use the cumulative immutable versions, trusted importer and existing tests. If binary transfer is unavailable, provide verified ZIP handoff and exact PowerShell commands; distinguish locally prepared art from remote installed art. Never invent a file, hash, commit, test or screenshot.

Before requesting Stage 1 approval: install all 32 distinct designs, verify all identity surfaces, inspect actual desktop/mobile gameplay, all-cast contact sheet and animation, fix art/identity defects, run full CI at exact head and report all gates. Use the decoded runtime art review metrics as diagnostic, not proof of gait, aesthetic age or style. Preserve original references; do not replace them with generated status posters. Report blockers honestly. Commit actual work, record evidence in PR #22, and update the handoff checkpoint. No merge, default change or Stage 2 without explicit maintainer approval.

## Checkpoint (2026-12-08 WIB)

- Main 52c0b89; active head at start 6c95f141a07306bd70f54bebfbdeb7984efc702c (Batch 06 maintainer import). All 32 remote branches checked; only active branch changed. Open PRs #22 and #20. No divergent runtime fixes requiring integration.
- 20/32 portraits installed: original eight, plus Mira/Nara, Rani/Arden, Gio/Vera, Milo/Luz, Teo/Uma, Oli/Quinn. No Batch 07 binary prepared or registered. Last fully verified installed-art head previously fb6d1d2, PR run 47882247084, 111 units / 44 Chromium / 44 Firefox, Lean and static lab. Batch 06 installed head CI 47883966903 was in_progress at this checkpoint; recheck exact latest head.
- Next batch 07: Yara (28, lab technician) and Nico (46, bookshop manager). Two attempts produced unrelated infographics with incorrect biographies and fabricated progress; discarded. Do not use or cite their claims. Continue with valid source sprites.
- Remaining: 08 Paloma/Rafi; 09 Sana/Wren; 10 Remy/Kira; 11 Bram/Elin; 12 Taro/Zuri. Read exact registry before generating.
- The new browser art diagnostic will generate an actual decoded runtime contact sheet and metrics JSON in CI visual-review artifact; new CI pending. Existing gameplay screenshots remain separate. Check for failures, inspect artifacts; do not treat this as final art review.
- Existing issues: similar walking strides, furniture reduces apparent character scale in seated/laptop poses, apparent age and differentiability need review; journal and relationship screens remain sparse relative to references, later stage scope as specified. No Stage 2 work. No final name/cast approval.

## Asset import (Windows PowerShell)

After downloading the actual ZIP for the next approved candidate batch, substitute its exact filename:

```powershell
cd D:\Dev\frt
git fetch origin
git switch feature/worlds-coherent-residents
git pull --ff-only
$destination = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
Expand-Archive "$HOME\Downloads\frt-stage1-batch-07.zip" -DestinationPath $destination
node worlds/scripts/import-cast-art.mjs $destination --dry-run
node worlds/scripts/import-cast-art.mjs $destination
node worlds/scripts/import-cast-art.mjs --audit
git status --short
# Review expected files before committing.
git add worlds/art/characters
git commit -m "art(worlds): integrate Yara and Nico sprites"
git push origin feature/worlds-coherent-residents
```

Batch 07 ZIP is not yet available at this checkpoint. These are future import instructions, not a claim of completed artwork.
