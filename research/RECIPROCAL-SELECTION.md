# RM02–RM03: reciprocal willingness and opportunity-induced sorting

Baseline 171be0c; all three jobs passed in CI 47673835373. RM02–RM03 and RM02b verified at bd64115 (CI 47674609796). Five isolated Python tests passed locally. No empirical calibration.

## Research comparison

Targeted publisher/abstract searches on 2026-12-06 for Kalmijn intermarriage homogamy causes, Hitsch Hortaçsu Ariely matching sorting, Conroy-Beam couple simulation, and binary marginal bounds. Kalmijn (https://doi.org/10.1146/annurev.soc.24.1.395) separates personal preferences, third parties and market constraints; Hitsch et al. (https://doi.org/10.1257/aer.100.1.130) find that preferences can generate sorting in their studied model; Conroy-Beam (https://doi.org/10.1177/1088868320971258) compares candidate selection algorithms by simulation. These motivate rival mechanisms, not universal findings. The following results are applications of elementary contingency/Fréchet bounds and intersection of feasible edge sets, not novelty claims.

## RM02 — exact integer willingness identification

On N focal exposures, suppose the left participant has an independently specified willingness bit and the right participant has its own bit. There is no assumption of statistical independence. Joint willingness J means both bits true; in this deliberately restricted model it is directly observed (or exactly equal to formation only if every jointly willing exposure forms and no other constraint binds). Let A count left willingness and B right willingness.

The four cells are (J, A-J, B-J, N-A-B+J). Nonnegative cells are equivalent to J<=A<=N and J<=B<=J+N-A. Every feasible integer B has a concrete table, proving sharpness. No need to assume missing at random. If formation is only a subset of joint willingness, the upper bound need not hold; record the additional constraints explicitly.

Example: upward exposures N=50, A=30, J=12, right willingness range 12–32; downward exposures N=50, A=20, J=8, right willingness range 8–38. The upward-minus-downward right willingness rate can be anywhere on its discrete lattice with extrema -52 and +48 percentage points. Joint rates are 24% vs 16%; observed left willingness rates 60% vs 40%. Neither sign implies the unobserved counterpart contrast. A counterfactual willingness bit on an exposure where the other declines is a model construct, not an entitlement to solicit or a real-world inference about consent.

Lean theorem right_count_iff establishes the complete integer identified set. Python computes exact rate extrema across separately feasible strata. Tests exhaustively enumerate four-cell nonnegativity through N=12 and all paired strata through N=5.

## RM02b — censored joint willingness

Observed formation count F is not necessarily joint willingness J. Assume F<=J<=F+K, where K bounds the number of jointly willing exposures that do not form a relationship. The mechanism producing the missed events is unrestricted. Then the exact integer identified set for counterpart willingness B is [F, min(A,F+K)+N-A], provided 0<=F<=A<=N. Proof: the earlier table bounds imply B>=F and B<=min(N,F+K+N-A). For the converse choose J=F+max(0,B-F-(N-A)), construct the four cells using RM02, and label any F of J joint events as formations. No probability, causal interpretation, or assumption that formation counts are independent is required. K=0 recovers RM02; K>=A-F yields [F,N]. Without a justified budget, a positive empirical estimate of willingness cannot be inferred from this interval.

With N=50, A=30 and F=12, K=0 gives [12,32], K=5 gives [12,37], and K>=18 gives [12,50]. The new Python test exhaustively enumerates all tables and possible J through N=8. Lean theorem censored_right_count_iff proves the count characterization. This is a sensitivity analysis; the researcher must justify K independently. It does not authorize probing or pressure after refusal.

## RM03 — opportunity versus preference sorting

Two sides have four agents each, types 0,0,1,1, unit capacity. Compare:
1. Open opportunities, all mutually willing.
2. Same-type opportunities only, all mutually willing.
3. Open opportunities, joint willingness only for same type.

Assume uniform allocation among feasible perfect matchings. This is a conditional small combinatorial benchmark, not a behavioral recommendation; no actual relationship obligation, and no empirical claim of universal perfect matching. Cases 2 and 3 have exactly the same feasible edge graph and hence identical assignment sets under any common mechanism-independent capacity rule. Under the same uniform allocation, they have identical distributions over entire matchings, not just aggregate homogamy. Case 1 has 24 permutations, with same-type counts 0,2,4 at probabilities 1/6,2/3,1/6. Cases 2 and 3 have four perfect matchings each, all same-type. Expected same-type share changes from 50% to 100% solely by changing exposure in case 2.

Lean theorems opportunity_preference_edge_equivalence and opportunity_preference_assignment_equivalence prove the edge/predicate equality for arbitrary agent types. They do not formalize the uniform matching law or graph enumeration; Python enumerates all permutations up to size eight. The shared feasible-edge set alone cannot distinguish exposure from willingness. Measuring exposure can discriminate these two specific mechanisms, but does not generally identify preferences.

## Reproduction and next steps

python -m simulations.reciprocal_selection
python -m unittest discover -s tests -p test_reciprocal_selection.py

Next: imperfect matchings with abstention, separate pursuit and recipient responses, exposure measurement error, latent utilities, identification under correlated decisions, and connect a documented benchmark adapter to the autonomous town after integration. Do not expose private willingness outside declared synthetic researcher views. Empirical designs require voluntarily supplied, appropriately authorized observations and explicit time/denominator definitions.

See [assumption audit](ASSUMPTION-AUDIT-V04.md) for uncertain counts and partial matching extension.
