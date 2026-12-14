# Internal acceptance policy

This prospective amendment applies to all FRT repository projects and stages. It takes effect for authorized development when two independent AI reviewer contexts accept the same candidate against the owner’s completion program and the decision is recorded. Its adoption needs no additional routine owner sign-off. It can be applied on dedicated development branches before repository integration.

## Scope of the amendment

An AI verdict replaces procedural human, maintainer or owner approval for internal research, design, implementation, verification, qualification, milestone, integration and completion gates. The same rule applies to internal approval of an assurance-equivalent procedure. Where a track document combines an approval with other requirements, substitute the internal decision-maker and retain all underlying evidence, criteria, prerequisites and authorization. This rule covers open gates described on older refs and in PR discussions. Record the original gate and the substitution in the current acceptance entry. Leave frozen refs and earlier decisions intact.

The amendment retains the B1–B3, R/F/S/E/V, SR, RA-01 and track-specific requirements, including any existing requirement for a fresh run against a pinned head, tested merge tree, build environment or released artifact. In Living Town, AI may judge the visual play-through after inspecting the playable artifact. Qualifying timing limits, physical-device and Safari evidence, and human assistive-technology testing remain applicable wherever required. In research and production, human empirical evidence, external scientific or academic review, institutional ethics, legal permission, consent, and any substantive language, audio or human intelligibility evidence still require their specified sources. A prior postponement or scoped acceptance carries only its documented scope.

A recorded `PASS` or `PASS_WITH_LIMITATIONS` authorizes advancement through the internal gate to the next in-scope stage. Merges into protected branches, releases and deployments, spending, platform administration, and work with private or participant data continue to require applicable authority. Record external prerequisites as open even when a narrower internal gate is satisfied. Advance independent work while pursuing any open prerequisite.

## Review and verdicts

- **Routine work.** One independent AI reviewer checks the exact candidate with the minimum relevant evidence.
- **Substantive work.** One independent domain-appropriate AI reviewer checks the candidate and objective results. Add adversarial review when risk or uncertainty warrants it.
- **Foundational or high-risk work.** At least two separate reviewer contexts cover complementary responsibilities and inspect the necessary formal, empirical or computational results. Resolve material disagreement with evidence through AI adjudication. Governance changes, scientific release candidates, verification exclusions, and privacy or consent boundaries fall in this tier.

Give reviewers the original requirements, the actual baseline and candidate, applicable obligations and the evidence needed to reproduce or assess them. Ask them to look for missing evidence, material counterexamples, regressions and limitations. Use known valid and invalid cases where available and withhold the author’s proposed verdict where practical. Distinct contexts establish procedural independence from the author. Shared models may have correlated errors. Use available model diversity within the authorized budget. Batch related changes into one review and repeat affected reviews when their inputs change.

| Verdict | Meaning and next action |
| --- | --- |
| `PASS` | Every mandatory requirement for the declared scope is satisfied. Record acceptance and advance. |
| `PASS_WITH_LIMITATIONS` | All mandatory requirements are satisfied. Record remaining non-blocking limits and advance within scope. |
| `FAIL` | A mandatory requirement is unmet. Repair the deficiency and repeat affected checks and review. |
| `BLOCKED` | An applicable requirement cannot currently be satisfied. Investigate alternatives and continue independent work. |
| `NOT_APPLICABLE` | The obligation falls outside the authorized scope. Record the scope and evidence supporting that finding. Keep applicable failures open. |

Objective failures stand until resolved. Preserve the original verdict and evidence when revising a criterion. Document why the criterion is obsolete, redundant or technically inappropriate and obtain independent AI review demonstrating equivalent substantive assurance before prospective use. When the review mechanism is unavailable, record objective results and continue independent work, leaving acceptance pending.

## Evidence and development cadence

Reuse the track’s existing gate record, manifest or PR discussion as the decision record. Record the candidate and baseline, scope and criteria, affected obligations, applicability of reused evidence, new results, reviewer context references, material limits, verdict and next action. For repository-wide policy, use the checkpoint in [the repository map](INTEGRATION-REVIEW.md). Reference evidence by its original source and identity.

Use the existing DEV, VERIFY and RELEASE sequence. Keep ordinary DEV batches local and use targeted commands from the project’s verification guide. Push ordinary unskipped checkpoints for VERIFY and RELEASE. Retain the existing CI on those scopes, including distinct push and PR events where required. The historical [DEV pilot](https://github.com/dwijayuda/frt/pull/84#issuecomment-7608565171) has its recorded scope. This policy relies on local batching for new DEV work and preserves required-check configuration and hosted trigger behavior.

Reuse check results only when a trusted record binds the successful execution to equivalent source and transitive inputs, toolchains, configuration, environment, datasets or artifacts, verification procedure, assumptions and acceptance criteria. A changed candidate must re-establish applicability. If scope or provenance is uncertain, run the broader relevant set. Keep candidate-controlled reports advisory until independent evidence validates them. Keep exact-head, platform and release execution wherever the substantive contract requires it, including original RA-01 replay and its separate final-project boundary. Route activation and any change to required checks retain their platform prerequisites.
