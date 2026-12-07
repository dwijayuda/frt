# FRT Worlds — regular chat continuation handoff

This file is a restart prompt and checkpoint, not an approval. Always reconcile the checkpoint with current GitHub heads before doing work. The maintainer has approved Stage 0 at 7ebc1768c23dcef85abeb2e56eed5a798ddfbeff and authorized Stage 1 only. Stage 0 merged in PR #21 at 52c0b8959068dfced65978a2f03b6616475103ac. Stage 2 is locked.

## Copy into a fresh chat

Continue Stage 1 — Coherent Residents for GitHub repository dwijayuda/frt. Work directly on feature/worlds-coherent-residents (draft PR #22), not main. Read AGENTS.md, docs/FRT-WORLDS-STAGED-DEVELOPMENT.md, docs/FRT-WORLDS-REGULAR-CHAT-HANDOFF.md, worlds/art/COHERENT-RESIDENTS-STAGE1.md, worlds/src/town-cast.ts, the asset manifests, and recent PR #22 comments. Inspect all remote branch heads, open/recent PRs, changed diffs, exact-head CI and artifacts before implementing; reuse work from Codex/Work and any maintainer imports. Do not assume this checkpoint is still the latest state.

Continue the actual implementation, not another design document or progress infographic. Complete remaining missing resident sprite batches using the authoritative authored cast registry and canonical watercolor/ink visual references. Keep identities, ages, occupations and appearance consistent across map, directory, inspector, journal and relationship views. Never derive identity, behavior or morality from appearance. Review names with maintainer; avoid names of prophets and their families in new cast. Preserve earlier artwork mappings and legacy v1–v5 replay semantics; new art version must be presentation-only.

Use isolated transparent sprite sheets, with two residents per 4×4 source, top two rows for the first, bottom two for the second. For each: idle, travel A, passing/reset, travel B; read, work, greet, listen. No words, fake UI, report, background or generated biography. Inspect actual source and each cell; reject identity drift, clipping and unrelated images. Normalize 96×144 cells with anchor (48,140), 384×144 walk and activity atlases, 128×128 portrait cropped from matching idle art. Review person scale separately from furniture, true gait and apparent maturity. Register actual SHA-256 and dimensions for source and six runtime PNGs. Use the cumulative immutable versions, trusted importer and existing tests. If binary transfer is unavailable, provide verified ZIP handoff and exact PowerShell commands; distinguish locally prepared art from remote installed art. Never invent a file, hash, commit, test or screenshot.

Before requesting Stage 1 approval: install all 32 distinct designs, verify all identity surfaces, inspect actual desktop/mobile gameplay, all-cast contact sheet and animation, fix art/identity defects, run full CI at exact head and report all gates. Use the decoded runtime art review metrics as diagnostic, not proof of gait, aesthetic age or style. Preserve original references; do not replace them with generated status posters. Report blockers honestly. Commit actual work, record evidence in PR #22, and update the handoff checkpoint. No merge, default change or Stage 2 without explicit maintainer approval.

## Checkpoint (2026-12-08 WIB)

- Main 52c0b89; prior exact head 199f898c, PR #22 draft. Run 47885147954 green, visual artifact 16087484340 downloaded and actual runtime sheet, desktop map and mobile directory inspected. 20 illustrated, 12 tokens, no advisory frame warnings in metrics. This is not visual approval.
- Batch 07 Yara/Nico source and six runtime PNGs prepared and checked locally; manifest and cumulative v8 mapping registered. ZIP frt-stage1-batch-07.zip SHA256 c102575d83add6d3da63d6000b6f5b9069f8118c161d4406350bbea6d38abb1b. Binaries pending maintainer import; recheck current remote head and CI before continuing.
- Remaining: import Batch 07, then 08 Paloma/Rafi; 09 Sana/Wren; 10 Remy/Kira; 11 Bram/Elin; 12 Taro/Zuri. Read exact registry before generating.
- Existing issues: walking strides, seated body scale and apparent age/differentiation; actual all-cast gameplay/animation and responsive review still required. No name approval, merge, default switch or Stage 2.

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

Batch 07 ZIP is prepared locally; import is not yet verified on GitHub. Check actual ZIP hash before extraction.
