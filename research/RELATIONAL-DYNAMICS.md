# Relational dynamics continuation — candidate v0.3 research slice

Status: RD01–RD06 verified by [CI run 47573802762](https://github.com/dwijayuda/frt/actions/runs/47573802762) at f029292. RD07–RD09 are verified at [52f777d](https://github.com/dwijayuda/frt/commit/52f777d0246dbccaa123a3b2bfd5db78f8a68ed4) by [CI run 47574258202](https://github.com/dwijayuda/frt/actions/runs/47574258202). The previous v0.2 results are preserved. This is a scoped exploratory extension, not a claim to have solved the six research programs or established empirical laws.

## Research basis and scoped questions

Targeted literature searches on 2026-12-06 identified these comparators. These are research leads or checked abstracts/overview sections, not a comprehensive literature review.
- Preference and revealed choice: https://plato.stanford.edu/entries/preferences/ (choice consistency, weak/strict preference, menu dependence); compare Sen's choice consistency and revealed preference axioms. Our strict-best condition is intentionally stronger than observed choice.
- Dynamic evaluation and commitment: Strotz, Myopia and Inconsistency in Dynamic Utility Maximization (1955–56), https://doi.org/10.2307/2295722; Paul, Transformative Experience (2014), https://academic.oup.com/book/7934. Strotz is a lead for subsequent full-text review. We separate the evaluator indexed by time, declared plan, and current permissions, without treating either past or future evaluation as universally authoritative.
- Counterfactuals: Pearl, An Introduction to Causal Inference, https://escholarship.org/uc/item/5wk4j60p. A structural alternative needs a declared model and intervention. Identical factual outcomes can coexist with incompatible counterfactual outcomes.
- Stability and social networks: DeGroot, Reaching a Consensus (1974), https://doi.org/10.1080/01621459.1974.10480137; bounded-confidence survey, https://doi.org/10.1016/j.automatica.2023.111302. Rank descent here is a standard discrete termination argument; synchronous single-source copying is a narrow special case, not a general consensus or well-being result.
- Scoped revocation: Consent Verification Monitoring, https://doi.org/10.1145/3490754, is an analogy from data authorization, not a claim about interpersonal ethics. FRT's protocol requires voluntary specific authorization, preserves exit, and separates rejoining from a new grant.

## Result registry

| ID | Module | Claim and limitations |
|---|---|---|
| RD01 | Preference | Reflexive/transitive weak preferences need not be total; strictly best choices that switch and remain mutually feasible force strict reversal and exclude invariant preference. Ties or changed menus defeat inference from choice alone. Does not identify psychological preferences without a choice model. |
| RD02 | Preference | A declared commitment may be endorsed at one time and not later. Robust endorsement across nonempty admissible models survives a nonempty refinement; incompatible evaluators can exclude robust endorsement. No obligation to obey a past self is inferred. |
| RD03 | Counterfactual | One plan feasible/acceptable in every admissible world implies worldwise compatibility; the converse fails. Identical factual outcomes do not identify alternative outcomes, even for binary deterministic models. Possibility is not probability or a reason to override consent. |
| RD04 | Stability | Strict natural-rank descent on each nonfixed transition implies reaching a fixed point within the starting rank; fixed states persist. Boolean toggle is a two-cycle with no fixed point. Applies only to deterministic autonomous models with the rank premise. |
| RD05 | Stability | A synchronous directed-copying network equals the initial signal of the iterated predecessor. Common ancestor at a round implies consensus; isolated agents can disagree indefinitely. Consensus can be wrong. Does not imply agreement, truth or relationship welfare under general dynamics. |
| RD06 | Consent | Scoped grants affect only the specified agent/scope, revocation blocks a required participant's current permission, exit blocks participation and clears grants, rejoin requires a fresh grant, granting an unrelated scope does not restore revoked permission. The protocol models explicit grant events as voluntary by assumption; it cannot detect coercion or authenticate identity. |

| RD07 | Integration | Strict preference is transitive in a preorder; equality-only ranking permits incomparable distinct options. For every finite binary choice trace, a fixed ranking with appropriate hidden menus generates that trace via strictly best choices; varying the top rank with a full menu also realizes each observed choice. The construction does not hold with arbitrary observed fixed menus. |
| RD08 | Integration | A rank decreasing for every nonfixed action bounds the number of changes plus final rank by the initial rank, for every finite action list. This includes any realized adaptive action sequence; it does not bound elapsed time or guarantee a future offered action. |
| RD09 | Integration | Unanimous required-participant acceptance cannot survive a refusal; scoped denial persists over any finite event history containing no matching new grant. A revoked participant remains unauthorized across unrelated actions, exit or rejoining. Grant authenticity and voluntariness remain assumptions. |

## Research gaps after this slice

- Dynamic preference mechanisms: observational equivalence of learning, evolving preference, changing feasible sets and reporting; partial orders, elicitation and measurement validity.
- Commitment: competing evaluative selves, feasible noncoercive commitments, reflective endorsement, dynamic consistency across branching histories.
- Counterfactual compatibility: structural causal assumptions, common latent states, policy-specific distributions, robust viability and feasible joint actions.
- Stability: Lyapunov functions, contraction, stochastic/controlled transitions, multiple equilibria, stability without convergence, separation of welfare and stability.
- Multi-agent dynamics: weighted influence, asynchronous updates, endogenous networks, directed/shared relationships, reciprocal policies, network equilibria.
- Authorization: event histories, scoped withdrawal persistence, identity and explicit authorization provenance, refusal, mutual action guard, no coercion or real-world/legal inference.

## Suggested Playground mapping
RD01: changing menu versus changing ranking; RD02: past/future evaluator comparison; RD03: replay two observationally equal worlds with a counterfactual action; RD04: rank descent versus toggle; RD05: three-token copying network versus disconnected agents; RD06: explicit grant, revoke, leave, rejoin and grant again. All educational models must state their assumptions. The authorization protocol is normative, not a psychological classifier or legal consent determination.

No new human data, license changes or deployment. Lean checks in the existing root import graph and tests are required before claiming verification. The next maintainer should review the mathematical scope and prior work before any paper novelty claim.
