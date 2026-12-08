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
