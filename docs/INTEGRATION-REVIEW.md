# Integration review — research candidate

## Autonomous program repository map

Intake pins `main` at [`f6fb891c`](https://github.com/dwijayuda/frt/commit/f6fb891c3f09ba32a960593c7848707d01d1eb04). The table is a dated index of authoritative work and receipts. An open draft can carry an accepted or frozen checkpoint. Consult the linked decision and exact tree before changing scope. The earlier sections below preserve their original research checkpoints.

| Track | Reusable evidence and next boundary |
| --- | --- |
| Core, SR and RC1 | The root Lean library, `simulations/`, `engine/` and the static lab carry the main foundation. Computational SR7 `f4bbee19` is [frozen with scoped product dispositions](https://github.com/dwijayuda/frt/pull/61#issuecomment-7583573751). RC1 `5659eae3` is [accepted for scoped consolidation](https://github.com/dwijayuda/frt/pull/68#issuecomment-7597280481). Use its [claim scope and question review](https://github.com/dwijayuda/frt/tree/5659eae3e88899ae7f35c98cce1753d8165105b2/docs/rc1). |
| RA-01 | [The original PR41 export replay](https://github.com/dwijayuda/frt/actions/runs/48630828086/job/149453996964) passed six checkers. The final project-wide replay remains open. A [separate Nanoda backport experiment](https://github.com/dwijayuda/frt/actions/runs/48768495111/job/149926284930) stopped at the original positive control because the receipt found an axiom-printing error. Its negative and project-wide controls remain outstanding. |
| Worlds and Living Town | Main includes Stage 7 Generations as opt-in. Living Town LT0–LT5 have scoped stage receipts. LT6 technical and review evidence remains on [#90](https://github.com/dwijayuda/frt/pull/90) and [#91](https://github.com/dwijayuda/frt/pull/91). [LT7](https://github.com/dwijayuda/frt/pull/92) and its [main integration](https://github.com/dwijayuda/frt/pull/93) share `59c20d06`. Current strict desktop timing exceeds the gate in both Linux browser runs. Physical-device and human assistive-technology qualification remain open. |
| Explorable Chapters | Keep the [frozen E1 observer lesson](https://github.com/dwijayuda/frt/tree/d72975c) available as a bounded implementation. [E1R](https://github.com/dwijayuda/frt/pull/34) and the [minimalist feasibility candidate](https://github.com/dwijayuda/frt/pull/37) provide research, design and prototype evidence. Learner evaluation and production integration remain open. |
| FTSJM and RCEC | [The FTSJM amendment](https://github.com/dwijayuda/frt/pull/76#issuecomment-7601444027) applies prospectively on its frozen track. #77 records the [bounded RCEC private review](https://github.com/dwijayuda/frt/pull/77#issuecomment-7609270744) and a [later technical checkpoint](https://github.com/dwijayuda/frt/pull/77#issuecomment-7645645328). The performed-audio WER gate and final pilot bundle are still open. Keep private evidence in its authorized location. |
| FTVG | [VG0 bootstrap and isolated development CI](https://github.com/dwijayuda/frt/pull/79) have [positive and mixed routing controls](https://github.com/dwijayuda/frt/pull/79#issuecomment-7604450791). The technical checkpoint precedes adoption and any further scientific claims. |
| Verification | [SR split CI](https://github.com/dwijayuda/frt/pull/46#issuecomment-7570067629) has branch-scoped evidence. [FTSJM CI1](https://github.com/dwijayuda/frt/pull/78#issuecomment-7603619681) has M3 execution evidence and [paused enforcement work](https://github.com/dwijayuda/frt/pull/78#issuecomment-7604613680). [Worlds CSS routing](https://github.com/dwijayuda/frt/pull/82) is advisory. [DEV-first](https://github.com/dwijayuda/frt/pull/84#issuecomment-7608565171) was accepted at `a1830913` for its scoped use. [#81](https://github.com/dwijayuda/frt/pull/81) is a separate proportionate-verification proposal. |

### Research coverage

- Use the [phenomena ontology](../research/PHENOMENA-ONTOLOGY.md) and [benchmark index](RELATIONSHIP-BENCHMARKS.md) as the canonical main-branch intake. At this pin, 298 of 332 phenomena are intake only. Of the 52 benchmark records, 28 are intake, 23 have restricted executable witnesses and one has a held-out sensor-proximity comparison for a single school. That comparison concerns contacts in its source archive.
- Use the [research question registry](https://github.com/dwijayuda/frt/blob/fb997a6/docs/RESEARCH-QUESTION-REGISTRY.md) and the pinned [RC1 review of 123 claims](https://github.com/dwijayuda/frt/blob/5659eae3e88899ae7f35c98cce1753d8165105b2/docs/rc1/QUESTION-REVIEW.md) before adding parallel registers. The Living Town Atlas consumes pinned research sources for its own candidate. Track formal, executable, empirical and educational coverage independently.
- Prioritize broad reusable explanations, including observational ambiguity, opportunity and authorization, commitment, repair, and separation. Link existing precise results to intake questions before adding model machinery. Keep human evidence, mathematical possibilities and ethical judgments identifiable in each explanation.

### Dependencies and verification

| Input or interface | Affected checks and products |
| --- | --- |
| Lean import graph, `lakefile.toml`, `lake-manifest.json`, `lean-toolchain` | Lake build, executable examples and axiom audit. Lean fixture producers also feed Python and Worlds comparisons. Mathematical releases retain RA-01. |
| Python simulations, archives and engine | Seeded archives and Python tests. `engine/__init__.py` imports `simulations.communication_release`. The Worlds AH04 fixture is generated by `simulations.worlds_fixture`. |
| Worlds and static lab | Both have separate Node and browser dependencies. Worlds has its own runtime, build and tests, shared Lean/Python parity fixtures, and bundled lab assets. Changes to shared fixtures or delivered assets require their consumers' checks. |
| Scientific and product registries | Sources for research review, benchmarks and downstream interpretation. Where a candidate bundles a registry or lab, verify the pinned source and generated output together. |
| FTSJM/RCEC and FTVG | Track-specific proof, interchange or research gates use their own refs and workflows. FTSJM CI1 is an advisory candidate. FTVG’s mixed and main-facing fallback retains general CI. Shared tools, interfaces, workflows and unknown inputs retain broad verification. |

The [main CI workflow](../.github/workflows/ci.yml) documents the current commands and cross-language joins. Root documentation, assurance policy and shared build inputs can change a gate even when a runtime path stays untouched. Determine applicability from the tested tree, governing policy, inputs and consumers. For historical receipts use the originally tested event and tree.

### Efficiency baseline

The documentation-only LT0 push and PR used 1,164 aggregate job-seconds, including 936 seconds in Worlds. The push’s two browser suites accounted for about 290 seconds and Playwright setup about 49 seconds. `npm ci` took under three seconds. Begin with local batching and avoid unrelated browser matrices during DEV. Preserve required qualification events and both browsers where applicable. [Baseline push](https://github.com/dwijayuda/frt/actions/runs/48699674247/job/149695801920) · [Baseline PR](https://github.com/dwijayuda/frt/actions/runs/48699719423)

The scoped DEV-first pilot observed two intermediate snapshots with zero runs and successful ordinary final push and PR qualification totaling 1,227 job-seconds. Its estimate of 1,174 job-seconds avoided used historical push durations. FTVG measured 28 job-seconds for isolated controls and 1,279 for mixed controls on different trees. These values describe job elapsed time and controlled comparisons. Repository-wide savings, billing and reviewer usage have not been measured. [DEV-first record](https://github.com/dwijayuda/frt/pull/84#issuecomment-7608565171) · [FTVG record](https://github.com/dwijayuda/frt/pull/79#issuecomment-7604450791)

### Internal governance adoption receipt

**`PASS_WITH_LIMITATIONS` for authorized internal development.** The reviewed policy candidate `b156f260576f0351be4895b8685e0ff01d123278`, tree `edf251cc511e2d255acd88ea0ec1118a6d3ae9fa`, is based on the main pin above. It changes the internal reviewer and advancement mechanism while retaining historical decisions, scientific evidence requirements and platform authority. The three-document diff passed `git diff --check`. Workflows, mathematical sources, runtime, toolchains and test definitions were identical. The two reviewer contexts independently inspected the actual diff and decision sources.

| Independent AI reviewer context | Responsibility | Verdict |
| --- | --- | --- |
| `/root/governance_audit` | Authority, external evidence, historical decisions and advancement rules | `PASS` |
| `/root/efficiency_audit` | Verification equivalence, CI scope, exact-head evidence and reuse | `PASS_WITH_LIMITATIONS` |

The first candidate `713300a8cec4844f506a4bef2c5e6f4444fcaef4` received `FAIL` in authority review because a non-passing verdict could be read as advancing a gate. The successor restricts advancement to recorded passing outcomes and preserves prior failed results when criteria are amended. The reviews apply to the amended policy and its referenced evidence. This receipt records its adoption for authorized development. Main integration, hosted qualification, routing enforcement, and external release and evidence obligations retain their own criteria.

### Explanatory evaluation preparation

**`PASS_WITH_LIMITATIONS` for the integrated completion specification and the public evaluation rubric.** Reviewers `/root/governance_audit` and `/root/efficiency_audit` independently accepted the exact completion-specification candidate `3d0801f64c13c8c0a120ec63ff236cf004dd629e` and public rubric candidate `46592e86be9ecffa6cadbc6988d5762773276d0b`. The earlier rubric `72ea170aa3e533590743ba25ac9791e95139e341` failed because aggregate acceptance and coverage were implicit and comparator and contamination controls were underspecified. The corrected rubric requires a decision for each required subject, locks comparison evidence before evaluation, and retains contaminated and failed results. A mechanical audit resolved 149 phenomenon, 76 frozen RC1 question and 42 worked or intake benchmark anchors across eleven families and all twelve existing ontology domains. The private item set, comparative execution and any explanatory acceptance verdict require their own evidence. [Completion specification](product-vision.md#integrated-completion-baseline) · [Public rubric](RELATIONSHIP-EVALUATION.md)

### Reasoning engine explanation receipt

**`PASS_WITH_LIMITATIONS` for the finite synthetic explanation operation.** Independent reviewer `/root/efficiency_audit` accepted local candidate `d8671df1755184e13fa6382dac2472303d14e856`. The first review of `0294095ec489b96b9193c85314a673b8bcca1c9e` found that the new response labeled supplied conditions as observations. The corrected result separates them. The independent 36-input oracle checked the full supported response input space and legacy compatibility. All five existing communication tests passed with the Lean export supplied, and the synthetic archive reproduced. The resulting examples demonstrate model-relative underdetermination and support or exclusion under declared assumptions. [Reasoning interface](REASONING-INTERFACE.md)

### Benchmark evidence receipt

**`PASS_WITH_LIMITATIONS` for the restricted explanatory examples.** Candidate `8652087b1d0036039079191dc53223facc13a1a1` against the main pin links RB01 to verified attraction nonidentification and RB03 to a fixed-partition opportunity invariant. The archived model and test definitions are unchanged. Native Lean 4.36.0 built all 142 jobs, the Core fixture passed, and Python 3.12.8 passed four opportunity tests. Independent reviewer `/root/efficiency_audit` verified the exact changes against the source theorems, test assertions, consumers and stable IDs and independently ran the four Python tests. The two intake statuses and open empirical questions remain. Apply the same evidence mapping to other priority questions and freeze the held-out rubric before evaluation.

## Earlier integration checkpoints

Date: 2026-12-06. Scope: bring the cumulative formal research, simulator, manuscripts, local synthetic reasoning interface and static laboratory into the default branch without asserting empirical or clinical validity.

## Inputs and verified evidence

- Main parent: 6f510e3556fe2b5ee04cf4eba175bdbb178f89c5. Preserved its exact product vision (the research copy differed only in whitespace) and its history.
- Research parent: 9d2c60a428e3632514a3e8887ea8a56567b08555. [Full verification](https://github.com/dwijayuda/frt/actions/runs/47613499615) completed successfully. It includes the earlier foundations, identifiability, relational dynamics, multidimensional preferences and communication branches and AH01–AH04.
- Integration changes: documentation and reproducibility links only; the existing code and tests from the verified research parent are unchanged. The integration head must pass CI before merge. Check the final main head separately.
- The divergent Vite learning application at research/frt-playground-v0.3 is retained on its own branch. Its overlapping playground files are not silently copied over the tested static lab. No deletion of branches, production deployment, Pages setting changes or stable release tag.

## Acceptance and evidence boundaries

| Work | Disposition |
| --- | --- |
| Mathematical core and existing theorem registry | Verified conditional results; no universal psychological laws |
| AH01 closure lemma | Lean-verified and axiom-audited |
| AH02–AH04 rational model checker, certificates, adaptive TV, anchor experiment | Tested Python reference; exact mathematical arguments and finite test targets, not fully Lean verified |
| Local engine and ten static experiments | Tested synthetic interface; not a general-purpose inference product |
| Empirical protocol, literature and manuscripts | Research artifacts; no human validation or external peer review |
| Unification and rational Lean correspondence | Open |
| Publication, empirical v2.0, production v3.0 | Open |

The release remains an integrated research candidate under [the product vision](product-vision.md) and [release acceptance record](RELEASE-ACCEPTANCE.md). Do not call the mathematical theory finished merely because branches have merged. Preserve the distinction between model-relative identification, statistical uncertainty and actual relationship evidence.

## Next research priorities

1. Verify the finite rational encoding and certificate correspondence in Lean; extend invariant-span and cutoff proof without introducing unapproved axioms.
2. Investigate practical identification under uncertain calibration, dependent evidence, model misspecification and consent-constrained actions. Explicitly distinguish fixed known sensor reliability from real measurements; avoid optimizing repeated human contact.
3. Connect existing history-dependent, deterministic guarded and stochastic models through explicit correspondence theorems.
4. Consolidate the manuscript around mechanism discrimination; seek independent critique and scoped empirical data or a preregistered, ethically reviewed neutral task.
5. Integrate the alternative Vite application separately if desired, with no regression of verified fixtures or browser behavior.

The theory remains primary; downstream applications are optional and cannot infer private feelings or consent from behavior alone.

## Consolidating the v0.4 and Fieldwork research

The observed main parent is `1de392c6d3ead3a67f09ec948bb2b3f23da547d5`. The cumulative input `8ce50b26b7edb259153cd7cc6054e8d4de812994` had 26 unique commits, with main as an ancestor. [Input verification](https://github.com/dwijayuda/frt/actions/runs/47698370614). A clean three-way merge produced the input tree. Integration uses a merge commit to preserve the individual research commits and both originally divergent parent histories.

| Pull requests | Evidence retained |
| --- | --- |
| [#3](https://github.com/dwijayuda/frt/pull/3), [#4](https://github.com/dwijayuda/frt/pull/4), [#5](https://github.com/dwijayuda/frt/pull/5) | Autonomous Fieldwork, v0.4 conditional identification and dynamics, venue scheduling repair, and anchored preference change. The prior merge reconciled four overlapping source and register files. |
| [#6](https://github.com/dwijayuda/frt/pull/6) | Conditional relocation bounds and unilateral episode closure with a separate physical outcome. |
| [#7](https://github.com/dwijayuda/frt/pull/7) | Held-out prediction on a licensed school proximity archive, executable baselines and scoped ontology evidence. |
| [#8](https://github.com/dwijayuda/frt/pull/8), [#9](https://github.com/dwijayuda/frt/pull/9) | Fresh scoped relationship episodes, versioned replay, earlier authorization and willingness corrections, and observer, resident and research views. |

The alternative [Vite Playground](https://github.com/dwijayuda/frt/tree/research/frt-playground-v0.3) has two patch-distinct commits. Its alternate application overlaps with the maintained lab. The branch remains a preserved prototype for a separate migration and comparison. Existing main's static Fieldwork bundle under `worlds/play` is an earlier publication and has no diff in this consolidation. The build and CI artifact cover the current source tree.

The consolidation keeps the software and proof semantics at the input head. Its changes correct two whitespace findings and stale evidence descriptions and preserve a reproducible exploratory allocation audit. The verification gate checks ancestry, the whitespace-free main diff, pinned Lean and axiom audit, cross-language episode fixtures, Python archives, lab browser tests, and Worlds engine and browser suites on the exact candidate. The main head is checked after merging.

### Allocation audit

Run `node worlds/scripts/allocation-pilot.mjs`. The default mixed population derives policy, group and routine from resident ID modulo six, three and two respectively. Every joint group-and-routine stratum therefore has one policy. The pilot compares that allocation to a diversified assignment with the same global policy counts, matched seeds, and no changes to resident profiles or venue rules. It uses eight seeds at 120 slots. Within each design both access rules share their seed and initial assignment.

| Allocation | Open formations | Grouped formations | Open separations | Grouped separations |
| --- | ---: | ---: | ---: | ---: |
| Original | 93 | 105 | 37 | 51 |
| Diversified within context | 102 | 106 | 49 | 50 |

The formation contrast depends on the distribution of policies across context strata. The current synthetic results establish composition sensitivity in the tested worlds. The diversified assignment is an offline research intervention, with no calibration or replay claim for that arm. Residents within a world interfere through opportunities and slot capacity, so the replicate unit here is the world.

### Remaining problems and evidence boundaries

- **Inference and proofs.** Market bounds depend on exposure and reporting premises. Additive rejection excludes a model class, while alternate dynamics can remain observationally equivalent. Full correspondence among Lean, Python and TypeScript and unbounded probabilistic checking remain open. The exact transition comparison concerns 7,200 episode cases.
- **Measurement and empirical work.** Observed proximity is selective and spans one school and two held-out days. Repeated choices under real measurement drift, long-term dyadic development, willingness and constraints on ending remain unvalidated. Candidate US and Indonesian datasets cover different constructs and access conditions.
- **Ontology.** The register has 332 entries. Of those, 298 remain at intake. There are 52 benchmark records with distinct evidence levels. Most phenomena lack independently operationalized longitudinal measures.
- **Fieldwork.** Co-residence, shared housing constraints, independent life goals beyond the existing routines, uncertainty in contact, and moral and intellectual transformations remain incomplete. Access, group and policy correlations need explicit experimental factors. Resident knowledge is a stipulated audience display. Browser checks cover behavior and accessibility. Learner transfer and real relationship evidence require separate studies.
- **Research status.** There is no independent empirical validation or external scholarly review accompanying this checkpoint. These open questions carry forward without making full theoretical completion a merge criterion.
