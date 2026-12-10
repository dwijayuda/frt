# VG0 research and prior-art map
Search date 2026-12-11. Initial targeted primary-source abstract/project-page review, not a systematic full-text review. Queries: finite-trace temporal logic; specification-guided generative video; multi-scene planning; camera and object control; compositional and physical benchmarks; long-video agent pipelines; risk calibration; timeline interchange. Record editions, licenses and full-text methods before relying on quantitative findings.

| Source (accessed abstract or project page) | Relevance | Boundary / research response |
|---|---|---|
| De Giacomo & Vardi, LTLf/LDLf, IJCAI 2013, https://ijcai.org/proceedings/2013/132 | Finite-trace semantics | Reuse standard finite semantics; do not claim invention. Start with bounded, decidable fragment. |
| Alur, Formal Specifications for Generative AI Models, 2026 talk, https://au.mathworks.com/videos/formal-specifications-for-generative-ai-models-1785749000462.html | Direct prior art on temporal monitoring of uncertain video observations and specification-guided steering | Talk is not proof; retrieve LogSTOP paper and specification-guided steering studies in VG1. Formal specification plus video verification is not novel by itself. |
| Lin et al., VideoDirectorGPT, COLM 2024, https://arxiv.org/abs/2309.15091 | Scene decomposition, layout and entity consistency groups | Explicit baseline for plan-guided production; does not establish universal consistency. |
| He et al., CameraCtrl, 2024, https://arxiv.org/abs/2404.02101 | Camera pose conditioning | Separate intended trajectory, supported controls and measured motion. |
| Wang et al., MotionCtrl, SIGGRAPH 2024, https://arxiv.org/abs/2312.03641 | Object motion vs camera motion | Need identifiable coordinates, distinguish apparent image motion. |
| Sun et al., T2V-CompBench, CVPR 2025, https://arxiv.org/abs/2407.14505 | Attribute binding, motion, counting, relationships | Version-pin prompts and evaluator; revisions differ in size. Detector/tracker/MLLM scores are proxies. |
| Zheng et al., VBench-2.0, 2025, https://vchitect.github.io/VBench-2.0-project/ | Physics, commonsense, human motion, creativity | Keep dimensions distinct; do not substitute aggregate preference for hard constraints. |
| Bansal et al., VideoPhy, 2024, https://arxiv.org/abs/2406.03520 | Physical plausibility benchmark | Benchmark-specific empirical findings not physical proofs. |
| Elmoghany et al., long-video storytelling survey, 2025, https://arxiv.org/abs/2507.07202 | Shot and identity continuity, narrative drift | Historical survey, not present-day model capability limit. |
| Ma et al., controllable video generation survey, 2025, https://arxiv.org/abs/2507.16869 | Conditioning taxonomy, depth and pose | Use to derive capability registry; no unsupported current-provider claims. |
| Song & Song, Google Research, 2026-09-24, https://research.google/blog/coherent-long-form-video-generation/ | Multi-agent long-form orchestration and correction | Strong direct overlap; compare CANVAS, A2RD, VQQA and original papers before novelty claim. |
| Angelopoulos et al., Conformal Risk Control, ICLR 2024, https://research.google/pubs/conformal-risk-control/ | Calibrated monotone risk | Only under applicable exchangeability/loss assumptions; no distribution-free guarantees for arbitrary adaptive model changes. |
| ASWF OpenTimelineIO docs, https://opentimelineio.readthedocs.io/en/latest/ | Editorial cuts, timing, external media references | Projection only; version and loss ledger required. Not a media container. |

## Research questions
RQ01: What typed finite scene/shot specification is expressive enough for production yet admits executable checks?
RQ02: How can declared identity, spatial, camera, narrative and temporal invariants compose across edits, occlusions and intentional changes?
RQ03: When does an abstract monitor imply real media correctness under an explicit observation contract? When must it abstain?
RQ04: Can rational timeline mappings preserve synchronization with FTSJM musical event certificates under declared rounding bounds?
RQ05: How do capability-sensitive compilation, exact loss ledgers and refusal semantics prevent silently dropping hard requirements?
RQ06: What budget-reservation and bounded adaptive policies minimize expected cost while enforcing no overspend?
RQ07: Against fixed prompt-only and structured-plan baselines, does the full approach reduce cost per independently accepted finished second?
RQ08: Which accepted FRT definitions admit nonvacuous bridges, and which semantics must stay separate?
RQ09: What reproducibility is possible when external providers mutate models or hide seeds?
RQ10: How do licensing, data provenance and artistic intent constrain automation?

## Novelty and evaluation
Hypothesis: integration of proof-checked finite contracts, loss-aware provider compilation, explicit observational uncertainty and budget-constrained policy, with reproducible comparative evidence, may add value. Do not claim priority; direct related work exists. Search citation chains and recent papers at VG1; record inclusion/exclusion and negative results. Separate established mathematics, new theorem candidates, simulated fixtures, provider observations and human/artistic claims. No new human research without separate authorization. Public benchmark labels can support bounded evaluations with licenses checked; AI scoring cannot establish human preference.
