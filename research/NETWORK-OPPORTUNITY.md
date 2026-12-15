# EN03 — structural opportunity, triadic closure and network boundaries

This extends EN01–EN02 beyond two targets. It is a restricted dynamic tie graph, not a complete multiplex agent model. No empirical estimates or novelty claim.

## Prior work

Targeted search 2026-12-07: Feld focused organization, Kossinets/Watts evolving networks and origins of homophily, field experimental triadic closure. Publisher/PubMed/PMC HTML and abstract results reviewed. Feld (1981), https://doi.org/10.1086/227352, introduces external foci organizing interaction. Kossinets & Watts (2006), https://pubmed.ncbi.nlm.nih.gov/16400149/, study shared activities, attribute similarity and short-cycle closure in a longitudinal social network. Their Origins of Homophily (2009), https://doi.org/10.1086/599247, separates preferences from constrained opportunities in tie formation. Tendencies toward triadic closure (2025), https://pmc.ncbi.nlm.nih.gov/articles/PMC12260391/, discusses confounding of apparent closure with homophily and opportunities. These concern social ties and do not directly establish romantic formation laws.

## Formal result

Let a fixed partition label g(a) identify any specified groups (e.g. initial connected components, not a universal demographic taxonomy). The directed tie relation T_t and external contextual opportunities C_t may vary arbitrarily. A structural opportunity for a,b exists if C_t(a,b) or a two-step path a->c->b exists in T_t. New ties must have an opportunity and both independently supplied current approvals; existing ties may disappear without restriction. The Lean theorem states: if all initial ties are within the partition and all contextual opportunities at every round remain within it, then every subsequent tie and every structural opportunity remains within that partition, for arbitrary time-indexed approvals and deletion. Proof: a two-step within-group path preserves equality of group labels by transitivity; induction on rounds. This is an elementary invariant, not an empirical network law. It does not require agents to prefer their own group. External cross-group context is necessary for the first cross-group tie under these assumptions, but not sufficient for actual formation.

## Computational experiment

Two three-person cliques initially have no cross-group tie. The Python reference uses undirected ties, contextual cliques, common neighbors, independent current directed approval events, explicit removed edges and blocked opportunities. Structural opportunity does not confer permission to contact. All potential approvals are supplied in a synthetic upper-envelope illustration only. Compare no shared external focus versus a one-round shared focus containing one member of each clique. Cross-group tie counts at t=0,1,2,3: [0,0,0,0] vs [0,1,5,9]. Without that bridge, even universal willingness cannot produce a cross-group tie; with a bridge and all required approvals, the network generates further opportunities. No claim that real networks become complete. Deletion, nonapproval, blocking, finite time, competing roles and capacity can prevent expansion. The Python model has no automatic contact or formation after refusal and its approval set is round-specific. Existing ties are not removed by blocking alone unless an explicit removal is provided; blocking is only a new-opportunity restriction here. Actual consent and independent authorization remain separate.

## Reproduction and limitations

python -m simulations.network_opportunity
python -m unittest discover -s tests -p test_network_opportunity.py

Four focused tests cover exact bridge counts, no unilateral creation, blocking/removal, exhaustive small partition configurations and invalid inputs. Lean theorem abstracts arbitrary directed relations; Python is a symmetric finite special case with no correspondence proof. Need multiplex edge types, heterogeneous timing/availability, endogenous participation in foci, degree/capacity constraints, observation/permission layers and calibrated longitudinal datasets. The two-clique experiment is a possibility demonstration, not a normative suggestion to expand any person's social network.

EN04 adds a [held-out empirical contact benchmark](TEMPORAL-CONTACT-BASELINES.md). The class-only hard-boundary baseline would exclude 852 of 4,237 recorded one-window positive pair-days in one school's two held-out days. The records identify proximity within the sensor window. They do not establish the tie or approval assumptions of EN03.

## RB56. Separate access and approval

RB56 uses the same two cliques, with participants 0–2 and 3–5, and the same synchronous transition as RB46. The only optional shared context contains 2 and 3 in the first round. All within-group approvals are supplied. The mutual profile supplies both directed approvals for each cross-group pair. The one-sided profile supplies only the direction from the first group to the second. The final scenario uses the mutual profile in round one and the one-sided profile thereafter. There are no added blocks or deletions in these comparisons. A modeled tie creates additional two-step opportunities starting in the following round. It supplies no permission for another tie or action.

The reproducible JSON records count eligible new cross-group pairs immediately before each of three transitions and existing cross-group ties at the initial state and after every transition. An unchanged tie record can therefore conceal an added opportunity. The fourth and fifth cases also share all information through round one and differ afterwards. The no-shared rows use the setting of the conditional partition theorem. The five numerical trajectories are Python results for the declared configurations.

```sh
python -m \
  simulations.network_opportunity \
  --counterfactuals
python -m unittest discover \
  -s tests \
  -p test_network_opportunity.py
```

The test compares every record with the shared registry used by the Encyclopedia. See the [reader comparison](../docs/WHEN-TWO-GROUPS-STAY-APART.md#give-the-same-two-groups-one-shared-activity) and [benchmark index](../docs/RELATIONSHIP-BENCHMARKS.md).
