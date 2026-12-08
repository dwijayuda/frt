# Stage 3.5b — Asset, Build and Runtime Optimization

## Scope and approval

Maintainer explicitly approved Stage 3.5a at `2c73512c188b1985344e615ca23c78dddcf7f2d4` on 2026-12-08 WIB. PR #25 merged as `3620d5bd70b6ce9c576e333b61734f38be42ad42` after exact-head [CI 48042234554](https://github.com/dwijayuda/frt/actions/runs/48042234554) (164 unit cases, 70 per browser, Lean and static lab) and review of representative desktop/mobile captures in both browsers. Local interactive HTTP execution was unavailable; the prior local offline and exact CI evidence was retained. Stage 3.5b only is authorized; 3.5c, 3.5d and Stage 4 remain locked.

## Slice A — packaging and lossless experiment

- CI now uploads hosted static files separately from the standalone fieldwork.html, with visual review retained separately. Existing offline generation and browser tests remain in place. No engine, replay, default, UI or art source changes.
- Read-only experiment on the exact accepted [static ZIP](https://github.com/dwijayuda/frt/actions/runs/48042234554/artifacts/16158468393): all 140 character PNGs converted using Pillow 12.3.0, libwebp 1.6.0, lossless, quality 80, method 4, exact=True. Every decoded RGBA buffer and dimension matched, all 140 became smaller; no ICC profiles were present. Source 8,826,553 bytes, derivative 6,240,358 bytes, saving 2,586,195 bytes (29.30%). Actual ZIP hosted files total 11,959,758 bytes excluding fieldwork.html; substitution-only estimate 9,373,563 bytes. This is NOT a built or browser-qualified optimized distribution.
- Reproduce using `python worlds/scripts/audit-character-webp.py <exact-static-zip>` with the stated encoder versions; output includes each input/output and decoded RGBA hash. The script is optional and no production dependency has been added. The experiment was run locally; the checked-in audit script requires a separate execution check.
- Google [cwebp documentation](https://developers.google.com/speed/webp/docs/cwebp) and [lossless bitstream specification](https://developers.google.com/speed/webp/docs/webp_lossless_bitstream_specification) explain why exact transparent RGB preservation is necessary. Preserve canonical original bytes and historical mappings; use derivatives only after deterministic identity and browser validation. Do not rewrite git history or delete earlier art.

## Runtime evidence and next work

Accepted CI five-year seed 73: 32 residents, 7,312 slots, 554,884 events, 92,863,997 archive bytes, 13,601,294 checkpoint bytes, 400-byte replay; 2,491.97 ms Node advance, 593,208 KiB process peak during five-year measurements. Chromium advance/transfer 2,884.6/799.4 ms, Firefox 3,410.9/1,192 ms. Larger populations explicitly unsupported. These are fixture measurements, not real-world performance promises. [CI logs](https://github.com/dwijayuda/frt/actions/runs/48042234554/job/147394238074).

MDN [structured clone](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm) and [transferable objects](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects) describe copy vs transfer. Profile actual worker message payloads, archive ownership and cancellation before selecting a change; transferable buffers do not make ordinary objects zero-copy. Preserve audience filtering and branch isolation.

Open gates: exact candidate CI and artifact split verification; run checked-in audit, decide derivative build integration and verify old-version bindings, browser pixels and offline edition; measure cold network/parse, worker memory, archive/query/cancel and replay parity; inspect actual browser artifacts; report final exact head and obtain maintainer approval. No merge or subsequent stage.

## Slice B — candidate build integration and measurement gates

Reproduced the 140-image conversion against the accepted CI archive locally: total 6,240,358 derivative bytes, smallest output 15,622 bytes. ZIP CRC test passed. These are the accepted-art experiment measurements, not a new CI build result.

- `generate-character-webp.py` generates derivatives under ignored `.generated/character-webp/`, fails on unexpected count, encoder mismatch, pixel/profile/dimension differences or larger files, and emits source/derivative/RGBA SHA-256 bindings. Original PNGs remain canonical.
- The Vite build-only opt-in `FRT_CHARACTER_WEBP=1` substitutes static WebP URL imports while retaining the exact original PNG registry keys. It checks the manifest and both file hashes before substitution; Vite owns content hashing and offline inlining. Development builds continue to use canonical PNGs. CI uses a pinned build-only Pillow wheel in an isolated venv, verifies libwebp, builds both editions with the flag, and archives the manifest separately. [Vite static asset handling](https://vite.dev/guide/assets) · [Pillow WebP exact mode](https://pillow.readthedocs.io/en/stable/releasenotes/9.4.0.html).
- New browser gates compare canvas-decoded pixels of all 140 actual served WebPs with canonical PNGs, match emitted bytes to manifest hashes, check no canonical character PNGs leak into the hosted tree, require hosted files below 10,000,000 bytes, exercise the standalone file with HTTP blocked and record cold Town network metrics. Run in both browsers. Exact browser equality and actual build size remain unverified until CI completes.
- Existing five-year browser benchmark now records chunk/event/checkpoint counts and sampled page heap around transfer. The worker currently retains the source archive through ACK-paced transfer of up to 4,096 events and one checkpoint per message. UI accumulates pending chunks before committing atomically and terminates the worker. This supports a hypothesis of overlapping archive lifetimes, not proof of worker peak memory. Chromium performance.memory is coarse and may omit worker heaps; Firefox returns null. [MDN performance.memory limitations](https://developer.mozilla.org/en-US/docs/Web/API/Performance/memory). No runtime behavior changed in this slice. Evaluate bounded ownership release or persistent worker queries only against measured evidence and preserve cancellation, history and authorization.

Slice A PR run 48048215626 was still in progress at inspection (Lean and static lab passed). Slice B exact-head CI, manifest and screenshots pending; inspect and resolve failures before claiming acceptance. Next: verify browser/asset parity, package separation and cold measurements; measure comparable worker transfer/memory before selecting an optimization; test all historical versions and actual offline replay. No merge or later-stage work.

## Slice C — verified packaging, transfer optimization, browser parity blocker

### Packaging acceptance

[Slice A CI 48048215626](https://github.com/dwijayuda/frt/actions/runs/48048215626) completed all three jobs successfully at `2bc1b8051ca699be8295632288747a17bc8fc5a5`. Independently downloaded both archives, validated ZIP CRC and matched published SHA-256. Hosted artifact [16161029675](https://github.com/dwijayuda/frt/actions/runs/48048215626/artifacts/16161029675): 184 entries, 11,959,758 raw bytes, 11,598,809 ZIP bytes, no fieldwork.html, digest 1db5ca3037037b2a8e25c28137550558929fff5afffad46887033beb3b3c5c85. Offline artifact [16162831413](https://github.com/dwijayuda/frt/actions/runs/48048215626/artifacts/16162831413): exactly fieldwork.html, 15,678,627 raw bytes, 11,586,556 ZIP bytes, digest 1934aeef23801f52977a87de2102e51d900d1e37a32c405dd99e92df3d882cc5.

### Actual memory experiment

Extracted the inline history worker from the verified hosted artifact; evaluated the actual worker in isolated Node 22.16.0 processes, with the full seed-73 slot-7312 load request. Compared the original slice/offset implementation against a local variant reversing the owned arrays once and consuming chronological chunks from their tails. Each chunk was structured-cloned and hashed in original order; receiver copies were discarded. Forced GC at specific ACK boundaries; this measures retained worker-side heap under controlled conditions, NOT total browser/process peak memory. Both sent 136 chunks, 554,884 events and 29 checkpoints (full import includes initial checkpoint). Matched final world SHA-256 f7e14ab6308519733ca61dce2782a5834bfb052b89d267308380e7a81c18227f; ordered events SHA-256 b7e3b8189c8bbbd96001bb5f0ce155bd7f9206ecd844d51945d48fad9fc35b39; ordered checkpoints SHA-256 ce25823d1194a5a743e3c53d16abc6e064c8740bc1a84a037c6fe8ffa9acc986 (newline-separated JSON rows).

| Worker-side sample after forced GC | Original bytes | Drain variant bytes |
|---|---:|---:|
| Transfer start | 215108280 | 215206416 |
| After chunk 1 | 215087976 | 213808720 |
| After chunk 68 | 213589592 | 102477976 |
| After chunk 135 | 212098368 | 11446824 |
| Done | 5429424 | 5529512 |

Midpoint retained heap fell 52.0%; near completion 94.6%. RSS did not show a corresponding peak reduction (allocator retention); timing was one controlled run each with hashing and forced GC, not a browser speed claim. The simulation's generation-time peak remains. Implemented `drainChronicle` in a new small module with chronological order, bounded chunk size and exclusive ownership; no changes to event content, ACK pacing, UI commit/cancel or replay format. Added eight boundary tests and an independent source-level benchmark with separate processes and complete digest comparison. CI for these changes pending.

### WebP rendering parity is unresolved

[Slice B exact-head CI 48049381992](https://github.com/dwijayuda/frt/actions/runs/48049381992/job/147418821151) at `4b87e14caa681af0eccdd4c746c85f749b86dbe5` passed Lean and static lab, generated 140 derivatives at the same measured 6,240,358 bytes, built the candidate and ran Chromium (67 passed, 6 failed). Firefox was not reached because Chromium failed. Three legacy assertions assumed .png filenames; fixed to admit WebP only while preserving specific pose/version checks. Cold profile blocked on decode of replaced/lazy images; now uses a bounded observation. Archive diagnostic counted advance delta as full history; actual 554,636 delta is not the full 554,884 import, fixed assertion accordingly.

Critical: the first asset arden-activities-r2 had 30,558 differing canvas channel values in Chromium despite exact Pillow RGBA equality. No claim of browser equivalence. Added all-asset diagnostics (alpha, opaque channel differences, max/mean differences and three opaque backgrounds) with strict canvas equality still required, and configured both browser suites to run even if one fails. Keep candidate unmerged and no approval until the discrepancy is understood; use browser-qualified subset or canonical PNG fallback if necessary, not arbitrary tolerance. A quick local PNG recompression experiment on all 140 assets using Pillow optimize saved only 105,884 bytes before metadata-preservation review, insufficient by itself. Do not substitute unreviewed PNG derivatives. Local Chromium launch did not complete, so CI remains the browser evidence source. Candidate diagnostics and current exact-head CI pending.

## Slice D — reproduced memory improvement; conservative PNG candidate

### Exact Slice C results

[PR CI 48051107505](https://github.com/dwijayuda/frt/actions/runs/48051107505/job/147424743713) for `8c51b089937dbefed85e61b55fd529e8c326174b`: Lean/static lab passed, 172/172 units, Chromium 72/73, Firefox 73/73. Only Chromium canvas parity failed. Actual all-WebP hosted tree 9,373,895 bytes; cold transfer Chromium 1,683,609 / Firefox 1,684,242 bytes (preview server, resource timing, not identical to earlier gzip methodology). Both full five-year replay/transfer tests passed; 554,636 delta / 554,884 complete load, 136 chunks each, max 4,096 events and one checkpoint.

Independent source-level CI benchmark matched the locally observed final world, ordered event and checkpoint hashes recorded in Slice C. Retained heap after forced GC: halfway 217,798,112 → 106,602,680 bytes (-51.05%); near end 216,293,440 → 15,561,592 bytes (-92.81%). Initial heap 219,345,544 → 219,344,752. No demonstrated improvement in peak RSS; generation-time peak remains. Chromium performance.memory returned a constant 10,000,000 sample for this run and Firefox returned null; neither is reliable evidence of browser heap savings. No new runtime mutation in Slice D.

### Exact pixel diagnostics and screenshots

Downloaded [visual artifact 16164105611](https://github.com/dwijayuda/frt/actions/runs/48051107505/artifacts/16164105611), independently matched SHA-256 36193b230d481a4131557ddc3542bd18002eccf52c8f68cfb4f9ba1cfb4ca753 and checked ZIP CRC. Read both 140-asset diagnostics: Firefox exact 140/140; Chromium exact 0/140. Chromium: zero alpha and fully opaque source-channel differences, max 128 in transparent-canvas unpremultiplied readback; over each of white, black and #eee1cc backgrounds, maximum one 8-bit channel level across all images (3,662,621 differing channels per background, maximum per-image mean absolute difference 0.218155). Every canonical PNG has partially transparent pixels; 128 have only IHDR/IDAT/IEND, 12 have gAMA/sRGB/pHYs metadata. Alpha premultiplication is a plausible explanation, not a proven browser-internal root cause. [HTML canvas precision](https://html.spec.whatwg.org/multipage/canvas.html) · [MDN canvas alpha rounding](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/putImageData) · [Chromium Skia graphics](https://www.chromium.org/developers/design-documents/graphics-and-skia/).

Compared 170 matching screenshot paths against accepted Stage 3.5a artifact 16158004227 (85 per browser). Firefox 81 exact, four motion/follow captures differed (timing confound). Chromium five exact, 32 max one level, 48 greater than one level (includes scaling/compositing and variable motion/follow timing; no blanket screenshot equivalence claim). In both browsers final-slot screenshot and desktop night maps exactly matched. Chromium cast contact sheet and portraits max one level, Firefox both exact. Visually reviewed the two cast grids, mobile Riverside night and final-slot event panels. No apparent visual identity regression in these samples, but exact browser gate cannot be waived on that basis. Local Chromium navigation returned ERR_BLOCKED_BY_ADMINISTRATOR, so no local browser execution claim.

### Safe optimization path

A local experiment over all 140 original assets recompressed only the existing concatenated IDAT zlib stream using zopfli 0.4.2 (one iteration), verified identical decompressed filtered bytes, decoded RGBA and Pillow metadata, with non-IDAT chunks unchanged. All 140 smaller: 8,826,553 → 8,607,440 bytes, saving 219,113 (2.48%). Estimated hosted tree 11,740,645 bytes, not below 10 MB. No source asset modified.

Added `generate-character-png.py` (pinned Pillow/zopfli, exact IDAT and non-IDAT verification, CRC and manifest bindings). Generalized the existing Vite build-only substitution to PNG or WebP, keeping the original filename/version registry. Normal PR/push CI selects PNG; manual workflow_dispatch character_codec=webp-experiment retains strict full WebP gate, not an accepted release. No game runtime dependency added; zopfli is a pinned build-only tool. Both browser suites now require all 140 actual served derivatives to match original canvas pixels, hash and filename binding, correct offline MIME and no network in offline test. PNG candidate must improve on accepted 11,959,758 byte hosted baseline; WebP experiment must meet 10 MB and exact parity. Both must meet cold transfer below 3 MB. The 10 MB goal remains open, not silently passed.

Added hash/codec/browser-version-bound diagnostics, compact separate evidence artifacts and a conservative dual-browser qualification report with ten unit cases (intersection and rejection of wrong codec, missing/duplicate reports/assets, stale hashes, wrong encoder/map). The actual Slice C intersection was zero, so no WebP substitution is admitted in the conservative candidate. New exact-head CI and PNG/browser output pending. Do not merge, approve, deploy, or start 3.5c. Inspect PNG candidate artifacts and resolve regressions; retain strict gate unless maintainer explicitly chooses a separately documented revised visual tolerance.

## Slice E — historical asset and paired build measurement coverage

Recovered Slice D PR run 48053444750 and push run 48053440632: Lean and static lab succeeded on both; Worlds was still executing at the last check. No new PNG browser pass or artifact inspection claim yet.

Independent local inventory of verified Slice A hosted ZIP 16161029675: 184 entries, no duplicate SHA-256 file groups and no pair of PNG/WebP assets with identical dimensions and decoded RGBA. PNG 8,988,099 bytes, WebP 2,231,832 bytes, JS 376,962, WOFF/WOFF2 170,064, CSS 88,823. Maps account for 2,231,832 bytes. Latest character set 96 files; 44 historical-only character files must remain available. Removing them from the size denominator would misrepresent the complete hosted product. Deduplication cannot meet the 10 MB target.

Additional local filter experiment on the same 140 canonical character PNGs (all non-interlaced 8-bit RGBA): compared original filtered stream, minimum absolute signed residual per row, and each of five fixed PNG filters, chose the smallest zlib-9 candidate, then compared one-iteration Zopfli against the original filtered stream. Original 8,826,553 bytes; strict IDAT-only 8,607,440; exploratory refilter 8,551,546; only 32 assets improved beyond IDAT-only, incremental saving 55,894 bytes. Refitering not adopted: small benefit does not justify adding a new reconstruction/proof path. This was an exploratory size measurement, not a qualified artifact.

Implemented:
- `audit-hosted-distribution.mjs`: builds complete canonical/candidate inventory, binds all 140 emitted files to manifest hashes and lengths, proves the 96 current and 44 historical-only files are present, reports exact duplicate groups, per-extension and per-version sizes, actual net reduction, and explicit 10 MB target status. Excludes only offline fieldwork.html from both hosted trees.
- `character-art-history.spec.mjs`: imports all 14 art versions at tick 42, checks each of 32 resident names/design/pending identity tokens and all three actual rendered asset URLs against emitted hash-bound canonical filenames, verifies exact canonical export bytes, and records historical asset request coverage. Counts are descriptive because default legacy startup and shared browser caching can affect requests.
- `character-performance.spec.mjs`: three fresh-context paired canonical/candidate sequences per browser, alternating order, measuring default cold load, calendar Riverside, Hill Campus and old v1 replay import. Records resource bytes/requests, elapsed including network-idle wait, and Chromium CDP ScriptDuration (not isolated parse time). Cold candidate budget below 3 MB. Baseline uses same source and Vite preview server, isolated build under ignored .generated/canonical-dist and second port; never published.
- CI archives compact historical/load and full distribution reports separately; no engine, original asset, replay format, default model or UI changes in this slice.

New tests and exact head CI pending. The 10 MB hosted objective remains unmet under strict parity until evidence establishes otherwise; prioritize complete replay and pixel preservation. If no further safe reduction is supported, present the measured tradeoff for explicit maintainer review rather than changing the target silently. Continue Stage 3.5b only; no merge or 3.5c/3.5d/Stage 4.

## Slice F — PNG parity verified; paired server repair

### Exact Slice D acceptance evidence (not final Stage 3.5b approval)

Both PR run [48053444750](https://github.com/dwijayuda/frt/actions/runs/48053444750) and push run [48053440632](https://github.com/dwijayuda/frt/actions/runs/48053440632) completed successfully at `312fd5ad2035e2010e0a14272ec4f74b3bbb234b`: 182 units, 73 Chromium and 73 Firefox tests, Lean and static lab. [Worlds logs](https://github.com/dwijayuda/frt/actions/runs/48053444750/job/147432758354) confirm zero canvas differences on all 140 images in both browsers. Actual hosted 11,740,837 raw bytes; cold default transfers 1,945,541 Chromium / 1,946,174 Firefox bytes; both below 3 MB in Vite preview. Five-year advance/import passed (Chromium 2866/2310 ms, Firefox 3411/3360 ms; cancellation 55/69 ms). The controlled archive benchmark again matches all three hashes and reduces retained worker-side heap halfway from 217,800,632 to 106,605,440 bytes; no browser peak RSS claim.

Independently downloaded and verified ZIP CRC and GitHub SHA-256:
- Hosted [16165401474](https://github.com/dwijayuda/frt/actions/runs/48053444750/artifacts/16165401474), 184 entries, 11,740,837 raw bytes, 11,384,489 ZIP bytes, SHA-256 ada5f3f91f80703025d1242bcda8c587df40c3cd46b306ea4c580f0fb0892de2.
- Offline [16165970043](https://github.com/dwijayuda/frt/actions/runs/48053444750/artifacts/16165970043), only fieldwork.html, 15,386,691 raw bytes, 11,374,166 ZIP bytes, SHA-256 8c04c11da1d2a5b31369168b91ce04b4caa9f8292e70a470be3f4aa3037093ba.
- Manifest 16165098509 and browser diagnostics 16164797456 matched published digests. Compared each of the 140 emitted files against the accepted canonical hosted PNGs: source/derivative SHA-256 binding, exact decompressed IDAT filtered bytes, identical non-IDAT chunks, exact RGBA. Read both diagnostic JSONs: Chromium 159.0.8154.6 and Firefox 159.0, codec PNG, 140/140 exact in each.
- [Visual artifact 16165606819](https://github.com/dwijayuda/frt/actions/runs/48053444750/artifacts/16165606819), SHA-256 62574f629357f8413264c9e4478beeae58b42c05731a3a9e45f3b6b3ac315e0b, CRC passed. Compared 170 matching screenshot paths to accepted Stage 3.5a: Chromium 79/85 exact, Firefox 81/85 exact. Ten nonexact motion/travel/bridge/arrival captures have timing confounds; not a claim of universal screenshot equality. Reviewed actual cast portraits, mobile night map and final-slot event panels from both browsers. No obvious identity/art regression in samples.

### Slice E evidence and repair

Both Slice E runs (48054862803 PR / 48054856362 push) failed Worlds before browser tests: two Vite preview processes in same project conflict via Vite preview process guard. Lean and static lab passed, 182 units passed, independent history benchmark completed. Downloaded [distribution audit 16165731841](https://github.com/dwijayuda/frt/actions/runs/48054862803/artifacts/16165731841), SHA-256 74c661b11c30433db4c59fb721fe80591090176cb9f2599ae76e9cec9e6eac4c, CRC passed. Same-source canonical 11,959,934 bytes versus candidate 11,740,837, net saving 219,097. Both 184 files, 140 character files, 96 current/44 historical-only, zero identical-file groups. Current character bytes 5,415,106 → 5,283,615; historical-only 3,411,447 → 3,323,825. Complete hosted 10 MB target remains false.

Repaired profile infrastructure: preserve existing Vite preview at 4177 for all prior gameplay tests, use identical Python static HTTP servers at 4178 (canonical) and 4179 (candidate) for the paired profiles only. These profile servers are uncompressed, so report their timings and bytes separately from prior Vite measurements. No engine or artwork changes. New exact-head CI required; fourteen-version and paired-profile tests have not yet executed successfully. Remain in Stage 3.5b; no merge, approval request or Stage 3.5c/d.

## Slice G — maintainer-authorized size budget revision

On 2026-12-08 WIB the maintainer explicitly instructed: continue Stage 3.5b and increase the 10 MB target if unreasonable. Selected a conservative 12,000,000-byte complete hosted ceiling, not a change to the scope or an approval of the stage. Verified PNG candidate 11,740,837 bytes is 259,163 bytes below the revised ceiling; the same-source canonical tree is 11,959,934 bytes. The older accepted hosted tree was 11,959,758 bytes. The candidate must remain smaller than both baselines. Retain the independent 3,000,000-byte cold-transfer budget, all canonical asset/replay bindings, exact browser pixel parity, full offline functionality, privacy, accessibility and replay guarantees. Keep 10 MB as an experimental WebP research target with the original strict parity gate, not a release criterion. No deletion of historical art or change in default simulation.

Shared decimal-byte budgets now drive the full distribution audit, hosted pixel/size tests and paired cold-load profile. The audit reports both revised and original experimental budget status and fails on regression. Revised criterion is independently justified by previous measured experiments: no exact duplicates; PNG extra refilter saving only 55,894 bytes; all-WebP 9,373,895 bytes but 0/140 exact Chromium canvas matches. Verified PNG 140/140 exact in both browsers, 44 historical-only assets preserved. This is a size target revision only, not permission to relax any other test.

At recovery, Slice F exact-head PR/push CI 48055984246 / 48055978761 had passed Lean/static lab and Worlds remained in progress; final fourteen-version and paired-profile results still required. Do not merge or start later stages before explicit Stage 3.5b acceptance.

Repository integrity note: an attempted multi-file tree construction on the draft branch omitted the base tree because the normalized commit response did not expose a tree SHA. The accidental commit `bd0ce97fbbba3d057d0fa2fe0e201a4de7d3dee7` was immediately rolled back to the exact known prior head `1d811360e5fe4c73b0b823869940c1577287e413` using a checked ref lease. Main was not touched. Intended edits reapplied via individual contents updates, with no source or artwork removal. Verify final diff before acceptance.

### Completed Slice F acceptance evidence

Both exact-head Slice F workflows completed successfully at `1d811360e5fe4c73b0b823869940c1577287e413`: [PR 48055984246](https://github.com/dwijayuda/frt/actions/runs/48055984246) and [push 48055978761](https://github.com/dwijayuda/frt/actions/runs/48055978761). [Worlds logs](https://github.com/dwijayuda/frt/actions/runs/48055984246/job/147441500213): 182 unit tests, 75 Chromium, 75 Firefox, Lean and static lab; all passed. Zero canvas differences on all 140 PNGs in both browsers. Five-year browser advance/import/cancel tests passed (Chromium 2853/2296/36 ms; Firefox 2897/3356/68 ms). Independent archive benchmark: unchanged 554,884 events, 29 checkpoints, 136 chunks and identical world/event/checkpoint hashes; midpoint retained heap 217,822,640 → 106,613,136 bytes (51.05% reduction). No universal speed or peak-browser-RSS claim.

Downloaded and verified actual CI ZIPs against GitHub SHA-256 and CRC:
- [Hosted 16166541123](https://github.com/dwijayuda/frt/actions/runs/48055984246/artifacts/16166541123), 184 entries, 11,740,837 raw bytes, SHA-256 4b79772edac00b6be99d150b4e688eb6b347aaf05d49d510b58c33c818bd9212.
- [Offline 16166351725](https://github.com/dwijayuda/frt/actions/runs/48055984246/artifacts/16166351725), 1 entry, 15,386,691 raw bytes, SHA-256 682a0ade7f66c04c5692d94f7d986aa63e3a80fadc45aa239540c9f86e128b70. All hosted and offline payload files byte-identical to independently reviewed Slice D artifacts.
- [Visual 16166426454](https://github.com/dwijayuda/frt/actions/runs/48055984246/artifacts/16166426454), 174 entries, SHA-256 698f9885a1143dcd12f0448b44a67253aa6c3e09f15138539a624e9e6c107865; compared 170 matching screenshot paths to Stage 3.5a: 80/85 Chromium and 81/85 Firefox exactly equal. Remaining screenshots are not claimed equal; earlier motion timing caveat applies.
- [History and load profiles 16166192144](https://github.com/dwijayuda/frt/actions/runs/48055984246/artifacts/16166192144), SHA-256 7ca6c60cdf732e45607e7c06a01147772189cc67d065bd4af49d78d04c00e883. Both 14-version tests passed (896 resident-version checks across browsers); all 14 canonical export hashes match between browsers. All 44 historical-only assets present. Historical-only network requests across sequential imports: 8 Chromium / 11 Firefox, descriptive and cache/scene dependent, not evidence all files requested.
- Audit 16165936564, transfer 16166072733, browser diagnostics 16166490457 and manifest 16165983062 all passed independent ZIP SHA-256/CRC checks. Same-source canonical 11,959,934 → candidate 11,740,837 raw bytes; 219,097 bytes saved. Both 184 files and 140 character files, all 44 historical-only assets retained. The prior audit reports the then-current 10 MB research target as false; the revised 12 MB gate has not yet completed CI.

Paired profiles (three fresh contexts per edition per browser, uncompressed identical Python servers, medians; elapsed is not pure parse time):
| Browser / phase | Canonical transfer bytes | Candidate transfer bytes | Canonical / candidate elapsed ms |
|---|---:|---:|---:|
| Chromium cold | 2,208,171 | 2,169,964 | 600 / 599 |
| Chromium Riverside | 1,743,995 | 1,721,947 | 148 / 138 |
| Chromium Campus | 2,033,789 | 2,005,929 | 39 / 35 |
| Chromium historical v1 | 0 | 0 | 143 / 141 |
| Firefox cold | 2,208,804 | 2,170,597 | 626 / 633 |
| Firefox Riverside | 1,691,454 | 1,670,593 | 270 / 259 |
| Firefox Campus | 1,252,267 | 896,609 | 58 / 57 |
| Firefox historical v1 | 81,002 | 832,696 | 239 / 236 |

Both cold-load reductions are 38,207 bytes; 3 MB budget passed. Chromium median CDP cold ScriptDuration 24.167 → 24.429 ms, not a demonstrated parse improvement; Firefox equivalent unavailable. Later-phase request counts vary with cache and scheduling; Firefox historical transfer increased in this small experiment. Do not treat these phase medians as a universal improvement. No further runtime changes proposed without measured benefit.

Final acceptance remains subject to exact current revised-budget head CI and artifact inspection, plus explicit maintainer approval. Stage 3.5c/3.5d/4 remain locked.
