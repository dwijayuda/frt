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
