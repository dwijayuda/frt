# Progress

## 2026-12-06

Read all three tracked files at base `de478acbabf02866dcc360d5157bfc8bdd4ba7cb` and inspected the three-commit history. Created and checked out `research/frt-foundations-v0.1`. The local Elan shim had no configured default in the sandbox. Builds use the installed Lean 4.36.0 and matching Lake directly.

| Milestone | Status |
|---|---|
| M0 · Research bootstrap | Research questions, scoping methodology, source annotations, comparator matrix, mathematical specification and ontology delivered. Several comparators were screened through abstracts or remain leads. Apache 2.0 and CC BY 4.0 are now selected and documented. |
| M1 · Formal foundation | T01–T03 and finite checker built and exercised locally. |
| M2 · Dynamics | T04–T08, preference and path examples, and the one-action policy comparison built. Verified finite checking covers a single decidable modality. |
| M3 · Synthetic experiments | Independent Python runs, seeded model recovery and fixture agreement implemented. The feedback model remains synthetic. |
| M4 · Empirical bridge | Protocol draft only. No datasets acquired or human studies performed. |
| M5 · Academic paper | Working manuscript delivered, pending expert review. |
| M6 · Later | Decision support and a formal consent protocol remain open. |

The epistemic, dynamic and intervention examples have separate roles. The research branch first checked the T01–T03 build, then added the remaining dynamics and reran Lake. All completed modules are included in `FRT.lean`. A clean Windows checkout passed the proof and fixture checks. The first GitHub Actions run passed on Ubuntu. See [verification](VERIFICATION.md) for commands and fixture scope.

The earlier [mutual-acquaintance branch](https://github.com/dwijayuda/pskernel/tree/research/mutual-acquaintance-dynamics-20261118/research/mutual-acquaintance) was located through branch comparison. Standard root and subtree license paths were absent and the relevant READMEs provided no reuse terms. FRT did not incorporate material or derive a detailed concept mapping from it.

Next research priorities are a multi-step discrimination theorem with noisy observations and explicitly restricted intervention policies, source-depth improvements for attachment and adaptation comparators, and external scrutiny of empirical measurement and autonomy assumptions.
