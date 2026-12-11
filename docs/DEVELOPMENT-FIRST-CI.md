# FRT development-first verification policy — review candidate

Owner-authorized isolated policy investigation, 2026-12-11 WIB. Base `f6fb891c3f09ba32a960593c7848707d01d1eb04`. **Not active repository-wide**. Until explicit owner policy acceptance and separate authorized adoption, all existing stage and integration obligations remain unchanged. This policy does not certify unverified work. The only authorized live pilot is this infrastructure branch, before opening its review PR. No modifications to existing refs, workflows, tests, branch protection, scientific code or Pages. No new runner service or required-check source.

## Three modes

| Mode | Entry and operation | Evidence / exit |
|---|---|---|
| DEV | Create an explicitly authorized, disposable isolated development branch (preferred future namespace `dev/<track>/<topic>`, not an accepted, review-ready, integration or release ref). Batch local edits and meaningful commits; use native GitHub `[skip ci]` on **intermediate** commits if remote snapshots are needed. No open PR targeting main or another integration/acceptance branch from the DEV ref; preferably no PR until checkpoint. Run relevant local checks when they answer a concrete question. Do not wait for or request automatic full CI between ordinary edits. | Mark state UNVERIFIED; no green claim, acceptance, publishing or downstream release based on DEV output. Keep research claims conditional. Preserve negative evidence and exact source/assumptions. |
| VERIFY | Finish a useful milestone; use a fresh normal commit **without any skip directive**, separate from previous skipped pushes. Pin actual head, base, tree, applicable workflow versions and scope. Create/advance a review PR; use existing targeted local/CI commands for the work and execute all still-required inherited jobs/events under unchanged rules. | Inspect actual logs, relevant artifacts, nonvacuity/negative controls, exact-head and synthetic merge tree as applicable. Green only on actual completed required evidence. If changes arrive, invalidate affected evidence; no reflex repeat of unaffected work unless the existing gate requires it. Fix demonstrated failures, stop at explicit owner acceptance. |
| RELEASE | Final accepted integration/release candidate on normal unskipped refs; all applicable scientific, runtime, full integration, artifact provenance, Pages/live/browser, assurance and human/hardware gates. | Owner decision separate; no release on skipped, pending, stale, cancelled or unsupported evidence. Maintain rollback refs and historic failures. |

DEV is a scheduling choice, not a dependency-exclusion claim. A local working tree does not need a remote push per edit. If a stage already requires exact-head push AND PR evidence, do both at its actual gate; don't replace it with a single run by assertion. Existing gate owners may separately approve a different scope only after genuine equivalence and trusted source review. Work may progress privately while unrelated CI runs; do not cross an existing acceptance gate, stack unauthorized stages, or represent pending work as accepted.

## Minimal implementation: existing GitHub behavior

[GitHub skip documentation](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/skip-workflow-runs): skip directives suppress push/pull_request workflow triggers; not pull_request_target, schedules, create, manual or other events. Inspect all workflow trigger definitions at the actual base before use, especially divergent SR, FTSJM, FTVG and RA-01 refs. Do not use skip directives on final, accepted, main, deployment, assurance or integration commits. If a required workflow is skipped, checks may remain pending, and protections if configured can block merging. This is not a security boundary: no assurance that protection is configured; explicitly verify it before any later activation. [Required check troubleshooting](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks) distinguishes skipped whole workflows from skipped jobs (which may count as success) and manual dispatch (not a substitute for PR-required events).

Example after owner adoption (developer-local git, not a live command to run here):
```sh
git switch -c dev/living-town/atlas <authorized-base>
# Work and run targeted checks; commit meaningful intermediate work.
git add <reviewed-paths>
git commit -m 'DEV: refine atlas specification [skip ci]'
git push -u origin HEAD
# Repeat only as useful; do not open the acceptance PR yet.
# When ready, commit a real qualification checkpoint without skip text,
# or an explicit empty checkpoint if there is no further source change.
git commit --allow-empty -m 'VERIFY: qualify completed atlas milestone'
git push
# Open review PR; inspect actual full applicable CI and scope.
```
Push intermediate commits separately from the normal qualification commit so earlier skip directives in a multi-commit push do not suppress final push CI. If no proof of qualification event, stop and use a fresh ordinary checkpoint or separately permitted workflow invocation; do not self-attest. Never alter or rewrite accepted histories to add a directive. Do not apply to already-open acceptance PRs, including #83.

## Duplicate executions: remove waste without removing obligations

Do not open/update an acceptance PR during ordinary edits. Keep work on the isolated ref and push fewer batches. At milestone, reuse a successful run from identical relevant inputs where policy permits. Record source tree, workflow blob, exact event/base/merge tree, dependency and toolchain identities, actual job completion/archives and any fresh-run requirement. Same head alone, path-only equality or same check name is insufficient. A PR synthetic merge tree can differ even when source head unchanged. Never treat required push and PR runs as interchangeable absent approval. If identical runs are useful to verify distinct event behavior, retain them. Do not cancel required ongoing CI, introduce concurrency cancellation across scopes, alter status sources or use a skipped job as a required-green shortcut.

Optional future native push branch filtering (e.g. explicitly isolated dev namespace while PR stays full) could eliminate a duplicate milestone push for future gates that require only PR evidence. **Not implemented or authorized for global use in this candidate**. A blanket filter cannot enforce scope/trust or guarantee all stage-specific workflows; no change to .github/workflows is necessary to realize intermediate savings now. Revisit only if measured remaining duplicate cost justifies it, required check configuration/source and existing stage requirements are verified, and positive/mixed/release controls prove no weakened gate. No router, new tests or infrastructure merely to implement an optimization.

## Cross-project reuse and explicit exclusions

- [PR #81](https://github.com/dwijayuda/frt/pull/81) at 3c527622d591fd8b5af5de4045880c75f8f504c8: reuse proportionate verification language, distinct requirements/nonvacuity, exact-input reuse, diagnosis before retry. Not merge or close #81; reconcile overlapping AGENTS change by review later.
- [PR #82](https://github.com/dwijayuda/frt/pull/82) at f2b0730802908219289f878669631c66a2a5c277: narrow CSS-only Worlds push classifier and existing targeted build/browser commands. Borrow relevant local commands; no classifier added to main; its skipped job statuses cannot establish required verification. Remains separate candidate.
- [PR #78](https://github.com/dwijayuda/frt/pull/78) at 55a21de97c232cf921dafe60c6c78e8e7d0504b3: additive dependency-aware shadow; exact tree/mode/rename coverage, trusted receipts and fail-closed scope are necessary for future exclusion, not needed for explicitly unverified intermediate work. Reuse evidence, do not activate M4/M5 or change #77. Its candidate-specific scientific and independent gate requirements remain.
- [PR #79](https://github.com/dwijayuda/frt/pull/79) at 8848f9938ab24e76a070c3d474948c31017119b2: scoped FTVG-only lane and full mixed/main fallback; reuse design principle, do not import proposed workflow edits, change #80 controls or claim G0 accepted.
- FRT SR #46, accepted SR7, PR41, scientific RC1, RA-01 (including monolithic/Nanoda assurance): no DEV skips on frozen or assurance refs; new authorized isolated research work may batch iteration but proofs, exact export, audit, independent correspondence, R/F/S/E/V and B1–B3 unchanged. Never waive a scientific result or human-validation requirement.
- Living Town/Worlds: continue unverified DEV on separate future branches; no changes to #83 LT0 gate, Stage 8, Calendar default, exact replays, privacy, consent, verified Pages artifacts. FTSJM, FTVG, Explorable and other tracks retain their accepted scopes and phase gates. Shared dependencies/unknown or mixed changes may be developed privately but must be fully qualified before integration. No direct main push, merge, publish or branch-protection mutation under this proposal.

## Minimal review and operational guard

Candidate is documentation plus a native-trigger pilot; no custom enforcement claimed. Main at intake is `f6fb891c3f09ba32a960593c7848707d01d1eb04`; visible rulesets list empty; branch metadata reports protected=false; direct branch-protection read denied (403) and branch rules query unsupported. Do not infer that required checks exist or that skipped work cannot be merged; use explicit owner acceptance and read-only review discipline. Obtain owner confirmation of actual protection/required-check configuration before any automated dedup/activation that relies on it. Preserve configuration regardless.

Accept policy only after reviewing exact pilot head(s), observed Actions run inventory, measured historical baseline, unskipped final qualification and unchanged workflow blobs/refs. Record measured elapsed job-seconds, not billing or guaranteed throughput. Absence of run is bounded observation; check again after an ordinary qualification event and never infer scientific success from it. No new bespoke tests for Markdown. Use all applicable existing candidate CI; no global activation until separate owner decision. Rollback: stop issuing skip commits, make a normal verification checkpoint, revalidate exact inputs, leave historic skipped commits labelled unverified; no force pushes or deletion.

## Measured baseline and bounded live pilot

The recent LT0 documentation-only first candidate (unchanged workflow blob) provides an actual baseline, not a model of hypothetical job duration. GitHub job start/end timestamps:

| Run | Worlds s | Lean s | Browser s | Sum job s | Run creation to completion s |
|---|---:|---:|---:|---:|---:|
| [48699674247 push](https://github.com/dwijayuda/frt/actions/runs/48699674247) | 483 | 65 | 39 | 587 | 487 |
| [48699719423 PR](https://github.com/dwijayuda/frt/actions/runs/48699719423) | 453 | 64 | 60 | 577 | 456 |
| Combined | 936 | 129 | 99 | 1164 | Not additive (overlapping) |

Both terminal success at original LT0 head c3d4dcb117ccef5610b9fb0b729b4039cb8c9596. Their synthetic merge tree was identical to the source tree; event identities still differ. 19m24s combined job elapsed, about 8 minutes concurrent wall time, 80.4% of job elapsed in Worlds. Second corrected LT0 PR run 48702139335 completed with 591 job seconds (461+65+65), another documentation-only reference. No alteration to LT0. These elapsed values are not billed minutes or guaranteed savings.

Live native pilot: separate `infra/dev-first-ci` branch only, no review PR during intermediate edits. Git commit objects and remote branch were created/updated with ordinary authenticated connector calls, not a workflow token suppression. First actual isolated ref creation at cf68ad41ec78ee3d5a200928d58e0bbfa0c2bb16 (03:06:21Z; policy draft) and second actual fast-forward at 0e60f09d8869ea0e9f08afd46ce88a664748ddc5 (03:06:51Z; proposed AGENTS instructions) each used native `[skip ci]`. Exact-head and branch Actions lists returned zero runs after each observation; no PR open during either. Both preserve the pinned CI workflow and all stage jobs. This is actual bounded absence of launched jobs, not proof of final-check success. Recheck after ordinary qualification to distinguish intentional skip from connector/event failure or delay.

Against two comparable ordinary baseline pushes (587 job seconds each), these two observed zero-run snapshots would avoid approximately 1,174 job seconds (19m34s) and six heavy jobs. This is a counterfactual estimate using measured baseline, not a directly measured billing reduction. By keeping the intermediate branch without a PR, avoid additional PR-triggered executions entirely. At final qualification, retain both full push and PR workflows rather than weaken any existing requirement. In a two-intermediate-plus-one-final example, baseline with a continuously open PR would be six full runs; native skip plus delayed PR should be two. Actual final-run timing and exact-head logs remain pending at this commit. Report actual observed runs separately from projected savings; no claim that every branch has identical events, costs or permissions.

The policy candidate's own qualification uses an ordinary message with no skip directive and no workflow changes. Record actual run IDs and outcomes in the draft PR discussion, not another commit that triggers duplicate verification. Stop at explicit owner policy acceptance, before global adoption. No claim that other active PRs have switched modes.
