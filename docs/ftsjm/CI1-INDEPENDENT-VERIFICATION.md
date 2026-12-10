# FTSJM CI1 — Independent verification architecture and acceptance-policy design

Status: proposed documentation only, 2026-12-10. Owner acceptance of this document would freeze the design, not activate routing, amend existing acceptance criteria, or authorize implementation. No workflow, dependency, branch-protection, test, source or deployment changes. Stack exclusively on SJ8a 4f83ad0cb39fd7434a48492b32a0e97f01262b7b and [owner acceptance #7582394375](https://github.com/dwijayuda/frt/pull/65#issuecomment-7582394375). Never merge into a frozen base. CI1 is a separate assurance track, not SJ8b. Keep the modular monorepo; Worlds is a possible consumer, not a prerequisite of the independent music model.

## CI01 — Current boundaries and gate ledger

Pinned sources at accepted SJ8a: [general CI](https://github.com/dwijayuda/frt/blob/4f83ad0cb39fd7434a48492b32a0e97f01262b7b/.github/workflows/ci.yml) blob 239d85f1230f7a42db98f227898c768d08cf07b9, [SJ7 CI](https://github.com/dwijayuda/frt/blob/4f83ad0cb39fd7434a48492b32a0e97f01262b7b/.github/workflows/ftsjm-sj7.yml) blob 1679fe255847d18590a65d107e797bf4bada4d6b, [repair diagnostic](https://github.com/dwijayuda/frt/blob/4f83ad0cb39fd7434a48492b32a0e97f01262b7b/.github/workflows/worlds-disclosure-diagnosis.yml) blob 8e83bea831854edfb9632bdbca7b2b3ae8b9c42b. General CI is unconditional push/PR with lean, browser, worlds jobs; dedicated SJ7 and diagnostic workflows have branch/base/path restrictions and do not automatically cover CI1 descendants. Lake default target is FRT; FTSJM is an opt-in library with warningAsError, Lean 4.36.0; FTSJM.lean -> SJ7.Fixture -> SJ7.Core -> Std. This import evidence establishes a narrow current boundary, not a full audit of every dynamic build, test, generated dependency or future adapter.

| Gate | Required evidence at applicable acceptance scope | Nonclaims |
|---|---|---|
| G-DOC | Exact approved base/head, complete scope inventory, source pins, assumptions, definitions, nonvacuity/counterexamples, obligation ledger, accurate claim status, applicable evidence integrity, explicit owner documentation decision | No implementation or proof from prose |
| G-SCI | Adopted mathematical roots and transitive trust audit; independent exact oracle, positive/negative witnesses, material omission mutants, accepted root and fixture preservation, affected semantic correspondence, qualified domain review where required | No universal, empirical or cultural validity from bounded certificates |
| G-INT | G-SCI as applicable; exact typed and canonical bytes, parser/encoder/work limits, independent round trips, pinned MusicXML schema closure and offline validation, independent projection comparison, loss/manifest/provenance, actual pinned MuseScore import/export | Schema success is not semantic or performance equivalence |
| G-WORLD | Affected semantic state-to-music/authorization/privacy/replay correspondence plus actual product browser, loading, performance and packaging checks for the integrated candidate | No blanket directory-based exemption |
| G-REL | All applicable gates and original release obligations on the actual distributed/integration tree, installation/reproduction, dependency/license/provenance, owner release decision | No merge/deploy authorization from CI or documentation |

The gates are scope-specific, not a fixed sequential pipeline; distinguish machine verification readiness, owner acceptance, integration acceptance and release authority. Preserve SJ8a D8 G1–G9: G1/G9 map across all gates, G2/G4 to G-SCI, G3/G5/G6 to G-INT, G7 to each affected gate, G8 to actual inherited CI and applicable integration/release verification. These aliases do not replace the original requirements. SJ8b requires fresh existing SJ7 certificate and oracle, all adopted INT roots and full planned G3/G5/G6/G7 verification; documentation reuse is not permission to skip that. No SJ8b authorization here.

## CI02 — Dependency-aware routing

Proposed future scope selection, effective only after separate owner policy activation and tested migration. Always retain existing applicable obligations as a floor. D = documentation, S = science, I = interchange, W = Worlds integration, R = release. Conditional means evaluate actual affected claims, dependencies and delivered features, not arbitrary omission.

| Changed inputs or requested scope | Fresh minimum | Additional requirements |
|---|---|---|
| Human-only research prose | D | Eligible prior evidence for unchanged cited claims; current inherited CI until approved change |
| Machine-consumed spec or generated fixtures | D,S | I/W if consumers affected |
| FTSJM source, root, scientific fixtures/oracle/audit | D,S | I/W for affected interfaces |
| Canonical codec / MusicXML / notation consumer | D,S,I | W if integrated; consumer-specific tests only within claims but SJ8b full obligations retained |
| FRT–FTSJM semantic adapter | D,S | I/W as actual interfaces require |
| Worlds music adapter or shared semantic state | D,S,W | I for included interchange features |
| Lake/toolchain/locks/shared scripts/actions/classifier/policy | D,S and all affected established verification | I/W if affected or unknown; use trusted prior policy; no release unless requested |
| Pure Worlds presentation with proved disjointness | W and applicable existing product checks | D/S/I only as claims/obligations require; no blanket exemption |
| Unknown, incomplete or ambiguous scope | Full existing applicable verification plus all potentially affected established lanes | Block acceptance if classification/evidence cannot be resolved |
| Standalone music release | D,S,R; I for included interchange | W if any Worlds coupling or original obligation applies |
| Integrated release | D,S,W,R; I if included/required | Full existing integration/product verification, no independent-release shortcut |

Build complete inventories for both base-to-head and actual tested tree, including deleted/renamed old and new paths, modes, symlinks, submodules, generated inputs, manifests, scripts, imports, package locks, workflow callers, reusable workflows, runtime configuration and external schema/consumer versions. Follow transitive reverse dependencies from changes to claims, checks and delivered features. Use full paginated inventories or exact tree comparison; provider path filters are insufficient. Missing/overflow/truncation/unknown graph edges escalate and cannot justify non-applicability. Compare PR synthetic tree to exact candidate; if different, verify relevant obligations on both as required. Push and PR evidence are distinct where required even if identical tree; never infer one run from the other.

Initial known roots: docs/ftsjm/** is only a documentation candidate; FTSJM.lean, FTSJM/**, tests/FTSJMSJ7*, tests/ftsjm_sj7_oracle.py are scientific inputs; lakefile.toml, lean-toolchain and .github/workflows/** are trust/shared build inputs. Future paths are placeholders, not existing code. World directory location is not proof of product-only scope. Retain all existing lean job comparisons (episode transitions, project options, practice transfer, portable capabilities, agency interventions), Python simulations, playground Node/browser, manuscript grids and all continuation/dynamics tests. Worlds job includes AH04, 182 headless tests, history transfer, baseline and synthetic social-life diagnostics, semantic browser assertions, art and presentation, distribution and offline archives. Mixed tests retain all assertions; split only after independently reviewed mapping and equivalent execution. Unknown shared dependency blocks scoped deferral.

## CI03 — Evidence identity and reuse

Evidence key consists of repository, exact candidate and tested tree, base and accepted ancestor, claim/obligation ID with statement and assumptions, complete relevant source and input closure with blob/mode/content digests, test/oracle and verification policy hashes, pinned toolchain/actions/dependencies, execution environment and configuration, event/run/job/attempt, raw artifact digest and original conclusion. Record the original evidence identity and a separate reuse receipt against the new candidate; never relabel historical run as new execution.

Reuse only if the original accepted evidence was complete, available and applicable and all relevant inputs/claims/trust assumptions match (or independently reviewed equivalence is explicit and allowed by original policy). Evidence revalidation must not depend solely on a proposed classifier declaring itself safe. A missing raw artifact required by original policy, unverifiable dependency, broadened claim, altered oracle, changed compiler or stale consumer invalidates reuse. A digest proves identity, not correctness or authority. Reuse cannot override an original fresh-execution obligation, particularly SJ8b G4 or an applicable exact-integration/release gate. Do not require repeated full proof computation solely for unrelated prose after approved activation; verify relevant inputs instead. No arbitrary TTL where exact scientific evidence is immutable, but changing external standards, support, licenses or security assumptions require current re-evaluation when claimed.

Accepted [SJ7 #7581129148](https://github.com/dwijayuda/frt/pull/63#issuecomment-7581129148) head bd60ff777f7da3525cf5405d03c7b4bbb0e05825: Lean 4.36.0, 11 adopted roots KAR01/02/05/06/07/11/12/14/22/23/24, 222 audited FTSJM theorems, 741 oracle rows, 28 negatives, eight omission mutants, four successful workflows. Preserve exact root statements/dependencies and semantic baseline, not a count-only quota. Audit all FTSJM declarations and unexpected transitive axioms; only propext, Classical.choice, Quot.sound accepted; no custom axioms, sorry/admit, native_decide trust escape or unsafe exceptions. Retain disabled proof caches in existing SJ7 lane. Actual current workflow builds FTSJM, audits tests/FTSJMSJ7Audit.lean, executes tests/FTSJMSJ7.lean and independent Python oracle; archive actual output. Existing archive warn-on-missing is not acceptance evidence when an artifact is required. Do not modify it here.

Accepted SJ8a design evidence: 79 exact field names/types across 12 records, bounded P6/arithmetic and Unicode checks, all eight INT candidates unproved. Terminal inherited runs 48519278367 and 48519288130 succeeded, 680 Worlds executions, not new FTSJM proof or MuseScore evidence. SJ8a source document remains immutable. Reuse scope and limitations as recorded, not fresh verification.

## CI04 — Fail-closed aggregation and authority

Proposed logical router runs for every governed event, emits required-obligation set from trusted policy and verified scope, invokes reusable affected verification, then always evaluates outcomes including cancelled/skipped/failed dependencies. Stable unique aggregator check names; no blanket paths-ignore at workflow level for required checks. Required status check behavior, merge queue triggers and branch rules must be audited before cutover. Proposed logical filenames ftsjm-ci.yml, ftsjm-docs.yml, ftsjm-science.yml, ftsjm-interchange.yml, ftsjm-worlds-integration.yml, ftsjm-release.yml are not created.

| Evidence state | Meaning / readiness treatment |
|---|---|
| PASS | Actual required execution completed successfully and evidence validated |
| REUSED | Original accepted complete evidence and eligible identity verified; only if policy permits |
| NOT_APPLICABLE | Reviewed exclusion, only for obligations outside required set; never satisfies an applicable obligation |
| DEFERRED | Separate scoped owner disposition of demonstrated unrelated product blocker; preserve original red and future obligation |
| FAIL | Actual failed check or invalid evidence; blocks applicable readiness |
| PENDING | Running or incomplete; blocks readiness |
| BLOCKED | Missing, skipped, cancelled, untrusted or unavailable required evidence; blocks readiness |

Define A(h,s,p) as all obligations applicable to exact candidate h, scope s and trusted policy p, including original floors. Require valid identity, complete inventory and for each obligation in A a validated PASS or permitted REUSED. A DEFERRED outcome is not scientific satisfaction: only an expressly authorized product-only blocker may be removed from the scientific readiness set for that exact candidate and scope, while kept in product/release ledger. No deferred obligation counts as PASS; no technical readiness on missing semantic evidence. Required-set completeness itself is a gate. Empty science set is acceptable for a proved human-only documentation scope only; not for scientific acceptance. No success from empty matrices, absent outputs, success-looking skipped jobs, conditional downstream omission, stale receipts, malformed/duplicate IDs, or conflicting evidence. Reject any claim of terminal success while required runs are pending. Preserve all run attempts and distinguish actual failure from aggregate dependency failure.

Owner acceptance is an explicit separately authenticated decision at exact head and scope; CI1 documentation acceptance does not activate this proposal. Existing policy, original tests and branch rules remain controlling until separately authorized activation. No automatic acceptance, merge, deployment, release or paid external call. A changed head invalidates prior candidate-specific dispositions.

## CI05 — Scientific/product failure classification

Use [SR5–SR7 scoped precedent #7568611196](https://github.com/dwijayuda/frt/pull/38#issuecomment-7568611196) and [SR7 exact-head application #7581009496](https://github.com/dwijayuda/frt/pull/61#issuecomment-7581009496) as precedent only, not authority for FTSJM. Keep B1–B3, R/F/S/E/V, all SR obligations and qualified ethics/privacy review unaffected.

| Failure | Disposition |
|---|---|
| Mathematical, semantic, correspondence, privacy/authority, relevant independent oracle | Block affected science/integration, repair demonstrated defects under separate authorization |
| Interchange corruption or undeclared loss | Block interoperability and dependent scopes |
| Pure unrelated product presentation | Investigate exact assertion; possible future owner-specific scientific disposition only |
| Mixed, unclassified or missing evidence | Block until classified and valid evidence obtained |
| Infrastructure/cancellation | BLOCKED, retain attempt; no inferred pass |
| Derivative aggregate red | Trace dependency to original failure; retain actual red, no false green |

For a proposed product-only disposition require actual terminal logs, failing assertion and dependency closure, unchanged or demonstrated disjoint scientific inputs, successful applicable scientific and mixed-test semantic assertions (including those not reached by a failed test, via valid exact/equivalent-tree evidence under controlling policy), original and derivative run IDs, tracked product completion and release gate, exact head/scope and explicit owner authorization. No claim entire browser test is product-only from a single UI assertion. No retroactive rewrite or erasure.

Historical SJ6 PR run 48495845121/job 148977802211 failed at town-product-navigation.spec.mjs:71:82, Chromium 78/79, Firefox 79/79; retain actual failure. Separate repair [#7581122645](https://github.com/dwijayuda/frt/pull/64#issuecomment-7581122645) at fb8ac42ddfd0029695de0e5097c82435d210f08d: controlled full-product stale-read/ResizeObserver interleaving reproduces mechanism; wait for committed compact marker and strengthen assertions, no production changes. Exact historical ordering unrecoverable. Repair 4/4 workflows, 680 full and 24 targeted executions accepted; inherited by SJ8a, not merged into frozen SJ7/main. Subsequent passing CI is not erasure and no waiver is needed for accepted SJ8a. CI1 makes no new disposition.

## CI06 — Security and verification trust

Use least-privilege read-only verification, pinned action SHAs, persist-credentials false, no untrusted head execution in privileged pull_request_target, no secrets for untrusted verification. Verify classifier and aggregator against trusted prior policy, including when candidate changes policy, reusable action, workflow or oracle. Untrusted receipts/artifacts are data, not authority or executable input. No cache as sole proof evidence; preserve existing cache policy. Record all relevant environment versions, binary checksums, external dependency provenance and license. Isolate external notation tools/configuration, offline schema resolution, XML external entities disabled, bounded input/output/depth/integer/work and timeout; exhaustion is not mathematical rejection. No live Suno, cloning, human data collection, remote provisioning or secrets. Release provenance attestations optional only with separately authorized permissions; attestations prove provenance not correctness. Do not introduce new dependencies in CI1.

## CI07 — Adversarial routing and aggregation controls

These are proposed design vectors, not executed tests. Future shadow implementation must test real classifier/aggregator behavior and independently compute expected dispositions. Include positive controls (not all escalation) and single-fault isolation.

| ID | Scenario | Expected result |
|---|---|---|
| A01 | Human-only prose, complete unchanged dependency evidence | D; eligible reuse; existing gates still run during shadow |
| A02 | Markdown consumed as fixture/spec | D,S plus affected consumers |
| A03 | Source renamed to docs or deleted | Old/new paths, affected science |
| A04 | Unchanged theorem file, changed imported definition | Invalidate reuse |
| A05 | Unknown edge, truncated pagination, failed diff | Escalate; block incomplete evidence |
| A06 | Oracle/checker changed together | Independent correspondence and trust review |
| A07 | Candidate modifies classifier or policy to skip itself | Trusted prior policy, escalate |
| A08 | Required job skipped but platform reports success | BLOCKED |
| A09 | Empty matrix or missing output | BLOCKED if obligation required |
| A10 | Duplicate/unknown receipt ID, conflicting status | Reject |
| A11 | Push success; synthetic merge differs | Verify actual required trees, no substitution |
| A12 | Artifact from wrong head/run/attempt or modified bytes | Reject reuse |
| A13 | Cancelled superseded run | Record cancellation, no pass |
| A14 | Product-only red with complete disjointness and owner disposition | Scientific readiness only if all applicable science satisfied; product remains red |
| A15 | Product-only red without owner disposition | Existing gate blocks |
| A16 | Mixed test fails before later semantic assertions | Block until valid semantic evidence |
| A17 | Scientifically meaningful browser assertion fails | Block science |
| A18 | XSD-valid XML with wrong tie/lyric/role | Block I via independent comparison |
| A19 | Resource exhaustion presented as rejection | Reject certification claim |
| A20 | Standalone release hides Worlds adapter | Require W and full applicable integration |
| A21 | Changed toolchain with unchanged source | Invalidate trust-dependent reuse |
| A22 | Valid reuse receipt but fresh execution mandated | BLOCKED until actual fresh execution |
| A23 | All gates green but no owner decision | Technically ready only |
| A24 | Same tree but wrong claim scope or new head disposition | No authority transfer |
| A25 | Known independent core change with no integration edges and approved scope | D,S; I/W excluded only with complete evidence and floor |
| A26 | Required archive missing despite successful upload step | BLOCKED if archive mandatory |
| A27 | Reusable workflow/caller names collide or merge queue lacks event | No cutover; required-check migration blocked |
| A28 | Policy changes while prior checks are red | Preserve red; no self-activation or waiver |

Review counterexample to naive routing: docs path alone cannot distinguish source prose from generated test input. Counterexample to naive aggregation: a skipped job may be success at platform level while no proof runs. Counterexample to hash-only reuse: unchanged source hash with changed compiler or oracle changes the evidence boundary. Counterexample to broad product exemption: later semantic assertions in mixed navigation tests may not execute after a UI failure. These illustrate design requirements; no implemented detector or mathematical theorem is claimed.

## CI08 — Verification receipt and provenance

Proposed record schema (conceptual, no serializer): schema/policy revision and trusted policy digest; repository ID, PR, base/head/tested SHA and tree, event, complete diff inventory digest and dependency closure digest; declared scope and claims; original requirement IDs and applicable-set derivation; per obligation required/fresh/reuse policy, input manifest, expected and observed output, run/job/attempt/status/conclusion/exit code, artifact IDs/path/size/SHA-256/retention and verification result; reuse source and validation rationale; all failures and derivative linkage, owner disposition scope/record, tracked outstanding gate; environmental/tool versions, action/dependency pins, review identities and qualifications/limitations; separate readiness and owner decision. Define canonical serialization and signature mechanism only in separately authorized implementation; avoid recursive self-digest and verify bytes independently of claimed digest. Do not claim artifacts were downloaded merely because upload succeeded. No live branch-rule audit or full transitive dependency census performed here.

## CI09 — Reversible migration

M0 current: retain every existing workflow/check/test and current acceptance policy, inspect actual triggered CI for CI1. M1 documentation acceptance: freeze this exact design only. M2 separately authorize additive shadow implementation in a new branch, reuse original test commands, stable unique checks, restricted permissions, no branch protection change; shadow outcomes advisory and do not gate/waive existing checks. M3 validate A01–A28 with independent expected results, actual representative push/PR trees and complete test-to-obligation crosswalk; compare old and shadow outcomes, investigate every false exclusion or missing result; record runtime, runner minutes, queue delay, duplication and coverage, no invented savings target. M4 separately approve exact scoped FTSJM policy activation after demonstrated correctness, preserve every historical outcome and obligation; no implicit SR extension. M5 separate authorization for any cutover: inspect live required checks/rulesets, merge queue if used, actual event semantics, permissions, test inventory and rollback plan. Keep full repository integration route. Rollback disables only additive router or restores prior trusted routing/check configuration under separate authorization, restores full original gating, invalidates suspect receipts, preserves histories; never move frozen refs. Trigger rollback for false exclusions, missing required results, security/trust drift, or unclassified discrepancies. No automatic cutover, no changes to live settings in this design. SJ8b can separately proceed with original gates and additive stage-specific lane if authorized; CI1 is not a new implementation prerequisite.

## CI10 — Preservation, sources, and acceptance

Preserve accepted PRs #52,53,54,56,58,59,60,63,64,65 and all other branches, original failure and repair, all tests, scientific headless and semantic evidence, B1–B3, R/F/S/E/V, SR obligations, qualified scientific/linguistic/cultural/ethics/privacy review and release gates. No accepted scope is broadened by documentation. Existing SJ7 strict audit and SJ8a G1–G9 remain authoritative; no implementation, dependencies, cutover, branch protection, merge, deployment, cloning or Suno expenditure.

Primary external design references (from preceding read-only research; living docs, not pinned executable dependencies): [GitHub workflow syntax and path filtering](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions), [required-check troubleshooting](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/troubleshooting-required-status-checks), [reusable workflows](https://docs.github.com/en/actions/sharing-automations/reusing-workflows), [secure use](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions), [artifact attestations](https://docs.github.com/en/actions/security-for-github-actions/using-artifact-attestations/using-artifact-attestations-to-establish-provenance-for-builds), [Lean Lake](https://lean-lang.org/doc/reference/latest/Build-Tools-and-Distribution/Lake/), [Lean axioms](https://lean-lang.org/doc/reference/latest/Axioms/), [RFC 8785](https://www.rfc-editor.org/rfc/rfc8785), [MusicXML 4.0](https://www.w3.org/2021/06/musicxml40/), [MuseScore CLI](https://handbook.musescore.org/appendix/command-line-usage). Verify exact versions and applicability before future implementation; no live external execution implied. Github path filters and skipped-job status are not trusted as semantic proof of applicability. Proposed architecture/receipt names and controls are design decisions, not current GitHub configuration.

Acceptance checklist: exact accepted base and one new Markdown document; CI01–CI10 complete and crosswalk original obligations; material adversarial design review; readback and diff verification; inspect actual terminal inherited CI and disposition under existing policy; explicit owner documentation acceptance only. If a gate remains pending, stop at checkpoint rather than accept prematurely. No external human independent review, executable routing tests, live ruleset audit, exhaustive dependency graph or measured savings claimed. These are future implementation/cutover prerequisites, not fabricated CI1 evidence.
