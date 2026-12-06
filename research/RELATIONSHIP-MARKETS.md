# V0.4 first research increment: exposure and formation

Status: Lean RM01 results verified at 171be0c by CI 47673835373; exact rational Python reference and three local tests passed. This is a finite model, not a human predictor or a novelty claim.

## Baseline and literature

Main: 1de392c6d3ead3a67f09ec948bb2b3f23da547d5. Existing autonomous town PR #3 (head 4b0ebe6c33f33697effc6a3d473ebafdebebaf5a) already explores competing allocation policies. Keep the present increment independent of its UI and avoid duplicating that engine.

Targeted search on 2026-12-06; query phrases: aspirational pursuit of mates, educational hypergamy educational gender gap, full married population hypergamy, intermarriage homogamy causes preferences third parties, couple simulation mate choice, friends-to-lovers pathway, romantic desire predictability, investment model meta-analysis. Publisher and PubMed/PMC results inspected; this is not a systematic full-text review.

- Kalmijn (1998), https://doi.org/10.1146/annurev.soc.24.1.395 — separates preference, third-party influence and market constraints; directly relevant precedent.
- Bruch & Newman (2018), https://pubmed.ncbi.nlm.nih.gov/30101188/ — directed pursuit on one online platform, not realized marriages or a universal desirability scale.
- Esteve et al. (2016), https://pmc.ncbi.nlm.nih.gov/articles/PMC5421994/ — educational composition and pairing patterns; association, not identification of individual preferences.
- No End to Hypergamy when Considering the Full Married Population, https://pmc.ncbi.nlm.nih.gov/articles/PMC11790284/ — competing denominator/population interpretation; compare marriage cohorts and prevalence before generalizing.
- Conroy-Beam (2021), https://doi.org/10.1177/1088868320971258 — simulation-based comparison of matching models, subject to declared candidate class.
- Joel et al. (2017), https://doi.org/10.1177/0956797617714580 — failure to predict unique dyadic attraction from studied pre-interaction measures, not universal impossibility.
- Stinson et al., https://pmc.ncbi.nlm.nih.gov/articles/PMC8892041/ — friendship-first initiation; retrospective evidence does not identify causal transitions.
- Tran et al. (2019), https://doi.org/10.1111/pere.12268 — distinguish satisfaction, investment, alternatives and commitment.

## RM01: sharp finite exposure bounds

Consider N focal opportunities, each with exactly one exposed prospective counterpart, classified upward or downward along a declared ordinal attribute. No ties in this restricted experiment. Record one binary reciprocal formation outcome per opportunity. This may be a repeated independent-opportunity experiment, not a globally consistent simultaneous marriage matching. A formation presupposes independent agreement. No inference about consent is made from observations.

Observe N, U upward formations and D downward formations; upward exposure count x is hidden. Both categories are required positive. Given external bounds L <= x <= H, feasible integers are exactly max(1,L,U) through min(N-1,H,N-D). If empty, observations contradict assumptions. Every feasible x has a constructive allocation of U successes among x opportunities and D among N-x.

Define C(x)=U/x-D/(N-x). It is nonincreasing in x: the first fraction decreases and the subtracted fraction increases. Thus the exact minimum and maximum occur at the feasible endpoints. These are sharp extrema, not a claim that every interior real number is attained. The sign is positive exactly when U*N > (U+D)*x, by positive-denominator cross multiplication. In particular, the formed upward share must be compared against the exposure share. The Lean module proves the cross-multiplied comparison and nonexistence of a sign decoder for a concrete valid witness; the endpoint argument is analytic, not Lean-verified.

With N=100, U=12, D=8, the observed formation count and 60% upward share are identical for x=30,60,80; contrasts are +2/7, 0, -1/4. Without additional exposure bounds, extrema are -20/23 and 10/11. Knowing 40<=x<=60 narrows to [0,1/6]; 70<=x<=90 narrows to [-2/3,-2/21]. Even observed conditional formation differences cannot identify individual preferences because pursuit, reciprocal willingness and selection are still mixed.

Run python -m simulations.market_identification and python -m unittest discover -s tests -p test_market_identification.py. Local run: three tests passed, including exhaustive small counts through N=14 and all positive exposure bounds. Lean unavailable in local environment; rely on exact-head CI before verification claims. Baseline GitHub push runs 47671540974 and 47671509488 returned successful status; not rerun locally.

## Empirical bridge and next steps

Record eligibility, visibility/exposure, directed attempts, independently accepted offers and realized formations with common denominators, specified time windows and rank dimensions. Include same-rank and unmatched categories, repeat exposure, heterogeneity and changing rank. A design that varies exposure independently of preferences can distinguish some mechanisms; it must not override refusal. Analyze selection and missingness, use uncertainty intervals for sampled counts, and compare simple opportunity-only and preference-driven alternatives. No participant records collected.

Next: extend to reciprocal directed decisions, true population matching with capacity constraints, stratified exposure and missingness; connect to autonomous town event logs after PR #3 integration. Do not conflate aggregate contrast with causal preference or generalize this binary result to all markets.

Continuation: [RM02–RM03](RECIPROCAL-SELECTION.md).
