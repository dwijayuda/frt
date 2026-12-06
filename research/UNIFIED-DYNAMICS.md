# Unified relational dynamics — continuation

This is a deliberately narrow deterministic bridge between RD01–RD09, not a complete psychological theory or a replacement for the general relational or stochastic foundations. Verified at commit 6af7fae by CI run 47594970918: 54 Lake jobs, 417 audited theorem declarations, 13 Python tests, both prior archived grids and the new unified Lean examples. The initial decidability error was repaired with an explicit proof.

## Model and temporal semantics

A session contains an arbitrary world and a distinct authorization ledger. A world may hold individuals, directed/shared relational variables, preferences, commitments, information and context. A kernel fixes required participants and scope per action and supplies feasibility, explicitly modeled current willingness, transition and an observation projection. An accepted proposal changes the world only. A blocked proposal stutters in this world abstraction (it can still be observed by the caller; real refusal can change relationships, and that effect would need a separate model). Control events alter the ledger only, and an actor must match the declared event owner. The actor identity is supplied by a trusted boundary, not established by this model; voluntariness is assumed, not measured. Scope mapping must be externally reviewed; a model that mislabels actions or omits affected participants is not made safe by these theorems.

## Verified registry

| ID | Result | Assumptions and interpretation |
|---|---|---|
| UD01 | Executable authorization is equivalent to the nonempty universal required-participant predicate; the joint guard also requires feasibility and current willingness. | Finite declared participant list, exact Boolean values. Willingness is not inferred from preference, attraction or commitment. |
| UD02 | An attempted action never modifies the authorization ledger; denial or refusal blocks it; wrong-owner control events stutter. | Explicit trusted actor identity, correct scope/participant mapping, serial atomic events. No security or legal claim. |
| UD03 | Denial persists across every finite mixed history of proposals and control events without a matching owner-issued grant; the final required action is blocked. | The predicate excludes only a matching grant by that actor; forged and unrelated events may occur. No real-world consent inference. |
| UD04 | Finite viability requires authorization, feasibility and acceptance at each post-transformation state; a robust open-loop plan requires success in a nonempty class of possible sessions. | No future consent is guaranteed. A blocked initial action in any admissible world excludes the plan. This is open-loop, not a general viability game. |
| UD05 | Observation-based policy attempts respect the guard. Two states with the same observation but different permissions defeat every universal decoder of permission on those observations. | The declared projection may omit authorization. Explicit authorization must be obtained, not inferred from behavior. |
| UD06 | A successful joint action can change both preferred options while leaving commitments intact; withdrawing a grant blocks subsequent actions despite changed preferences; fresh grant restores permission in the example. | Finite illustrative model, not empirically calibrated. Stable blocked world fails the declared goal; no equation of stability with welfare. |

## Next questions

1. Make control-event and action-outcome visibility explicit; add an observation trace interface compatible with the v0.2 controlled process. Do not leak hidden state through rejected-action reasons.
2. Separate actual authorization, observed authorization and uncertainty over future grants. Extend viability to contingent policies under a shared observation history, not merely a fixed action list.
3. Add richer preference evaluation, endogenous relational changes, stochastic transitions and multi-agent reciprocity only when their information and safety assumptions are explicit.
4. Study impossibility and partial identification of future mutually acceptable plans, including existential-per-world versus one common plan versus one adaptive policy.
5. Use the exact fixtures in a browser lesson showing a preference change, prior commitment, revocation, a forged grant rejected, exit/rejoin, and a new matching grant. No private user data or real-person profiling.

## Verification

Run lake build, lake env lean tests/Audit.lean, and lake env lean --run tests/Unified.lean. The existing CI is extended with the executable suite. No new empirical evidence or novelty claim.
