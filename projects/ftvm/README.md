# Formal theory of vocal-only music and nasheed

This research chapter asks which words, melodic gestures, singer assignments and sound sources can coexist in one performance, then asks which facts can be inferred from the result. It specializes FRT's observation model to singers, arrangers and listeners. A song can express fidelity without establishing anyone's actual commitment.

**Scope.** A complete finite specification for the stated domain, with 22 numbered mathematical results and 20 named Lean theorems covering selected claims. It does not classify every musical tradition or establish religious validity, acoustic origin of a real song or a universal preference function. The evidence chapter states what would falsify the empirical proposals.

## Read in order

| Part | Contents |
|---|---|
| [I. Foundations](Foundations.md) | D1–D10, A1–A10, T1–T6. Identity, meanings, Arabic readings, timing, lyric alignment, modal course and synthesis |
| [II. Performance](Performance.md) | D11–D16, T7–T14. Vocal function, intonation, synchronization, breath, cast, uncertainty and repair |
| [III. Evidence](Evidence.md) | D17–D22, T15–T22. Production histories, permission, identification, robust choices, acoustic gain and a randomized contrast |
| [Satmaka Arabic](Satmaka.md) | Complete new study for the title, pronunciation proposal, score, casting, failure and minimum repair |
| [Sources](Sources.md) | Scoping review, 22 evidence records, conflicting definitions, transfer limits and future comparisons |

## Reproduction

From the repository root, use Lean 4.36.0 selected by the repository and Python 3.12.

```sh
lake build
lake env lean tests/Audit.lean
python projects/ftvm/satmaka.py > /tmp/satmaka.csv
```

Lean checks examples while building. The repository audit includes all three imports. The Python run executes controls first and writes one header plus 59 score events. It uses no network, provider or external package. See the [score](satmaka.py) for the actual input and [worked checks](Satmaka.md) for the expected values. The checker reports one feasible live allocation. Proofs of correctness of the mathematical algorithms are distinct from a verified extraction of Python.

## Proof inventory

Names below are relative to FRT.Vocal. A dash in the coverage column would be ambiguous, so the remaining paper-only results are listed explicitly.

| Module | Lean statements | Correspondence |
|---|---|---|
| [Core](../../FRT/Vocal/Core.lean) | carrier_count, coverage_bound, syllabic_iff | T1 block representation only |
| Core | transposition_iff | T4 integer interval |
| Core | duet_iff, least_trim, repair_exists | T12 two-pair arithmetic and bounded repair |
| Core | certain_iff, refine_certain, no_source_decoder | T16–T17 evidence and obstruction |
| Core | joint_iff, veto, branch_conflict | T18 scope union, veto and two-world impossibility |
| [Search](../../FRT/Vocal/Search.lean) | path_length, feasible_iff, exact_budget, enough_carriers | T6 generic finite acceptance and carrier specialization |
| [Production](../../FRT/Vocal/Production.lean) | Render.check_iff, Render.relaxation, duration_ambiguous | T15 and T17 local expression audit and countermodel |

T2, T3, T5, T7–T11, T13–T14 and T19–T22 have manuscript proofs. For partially represented results, the paper gives all additional arguments. The existing [identification theorem](../../FRT/Theorems/Identifiability.lean) supplies T17's general equivalence. The new event search accepts arbitrary finite choices with a deterministic partial transition. It makes no claim that a score embodies the ideal musical constraints.

## Reuse boundaries

The alignment partition, contextual realization and observation distinction carry over from the FTSJM line of research. The new folder is self-contained on the FRT main baseline. It neither depends on stacked branches nor changes Javanese-language assumptions. Common indices and times can be shared. A Javanese cengkok and a maqam transition need their own interpretive evidence. No private lyrics, recordings, prompt logs, singer accounts or participant records are included. The existing [license split](../../LICENSING.md) applies.
