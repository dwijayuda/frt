# Persistence, physical relocation and authorization

## What a shared address can reveal

Observation of continued co-residence is compatible with different intentions. Let each participant have a Boolean intention to relocate within a stated window and a separate Boolean for whether they can do so in that window. At least one physical move is observed if either participant both wants and can move. This is a deliberately deterministic response rule. The model observes both current feasibility bits and one joint move indicator. It assumes intentions are fixed under the hypothetical removal of both barriers. Missingness, costs of real alternatives, change of intent, joint capacity, and outcomes after the move lie outside this model.

A co-residence record with neither participant currently moving and one blocked admits both of these mechanisms:

- Neither participant wants to relocate at the specified horizon. Opening both options produces zero new moves.
- The blocked participant wants to relocate and the other chooses to stay. Opening both options produces one new move.

Each case can have the same public relationship status. Neither outcome by itself measures dedication, love, partner responsiveness, satisfaction or welfare. Current willingness to continue and revocable authorization enter on a separate track.

## PE01. Sharp bounds under fixed intent

For every pair with a recorded move, at least one participant must be feasible. Any violation rejects the supplied records under this model. Given valid records, let B count nonmoving pairs with at least one blocked participant. The exact identified set for the number of additional pairs with a move after both barriers are lifted is every integer from zero through B. Observed movers remain movers and nonmoving pairs with both people already feasible stay nonmovers. Any subset of the B remaining pairs can have blocked move intentions. Lean proves the equivalence for arbitrary finite lists. The list counts add across records when feasible opportunities are stipulated independently of other pairs' actions. Repeated observations of the same pair with linked intentions require additional restrictions.

For 100 synthetic pairs, 15 moved in the observed window, 50 did not move and had both options feasible, and 35 did not move with at least one person blocked. A duration-only outcome model sees the same 15 moves under opposing mechanisms. All-feasible totals of 15 and 50 are both compatible. The experiment enumerates every Boolean intent assignment on all 585 observation lists of length at most three, and checks a 100-pair example against Lean. It is a structural possibility result and gives no sampling uncertainty or estimates about people.

If opening access changes intentions, an observed mover can choose to stay or an initially fully feasible nonmover can decide to move. With a common housing cap, simultaneous singleton witnesses may become jointly impossible. Both cases can invalidate the bound's use as an effect estimate. Longitudinal work must track the event horizon, changing availability, anticipatory behavior, outcome censoring and dependence.

## PE02. Revocation remains unilateral

The Lean transition uses the ED05 episode ledger. An authenticated voluntary action from either participant can close a live episode even if a requested physical move fails for lack of resources. This composes a normative state transition with a separate physical outcome. The proof covers the model event boundary for an existing live episode. The autonomous town still uses a separate partnership lifecycle and has no physical co-residence state.

## PE03. Selective opening

For each pair, supply before and after feasibility bits. Each formerly feasible option must remain feasible. Keep both intentions fixed across the two regimes. Among the pairs with no observed move, an additional move is possible exactly when the intervention opens at least one formerly unavailable option. A newly available option may belong to a person who did or did not want to move. All other records add zero moves. At least one person must have been feasible in every pair with an observed move.

Under these assumptions and with no links between the records' intent assignments, every integer from zero through the number of nonmoving pairs with newly available access is attainable. Add the observed count to these endpoints to obtain the post-offer count of pairs with a move. This compares plans that retain or open access. Intent changes, cancellations of access, common capacity limits and repeated observations with linked intentions require other assumptions. [Lean statements](../FRT/Research/PersistenceExit.lean) · [Worked comparison](../docs/ATTRACTION-COMMITMENT-AND-CHOICE.md#a-selective-housing-offer) · [RB53](../docs/RELATIONSHIP-BENCHMARKS.md)

PE04 allows willingness to change under a separately specified option change. Its outcome is one person's move, and the signed contrast distinguishes changes in the impact of access across option conditions. [PE04](COMMITMENT-INTERACTION.md)

## Literature and empirical discriminator

Rhoades, Stanley and Markman studied 1,184 adults in unmarried relationships, distinguishing dedication, perceived constraints, material constraints and feeling trapped. Their prospective relationship stability endpoint and survey measures concern a broader construct than the binary opportunity-to-relocate variable used here. A longitudinal study of 120 cohabiting couples over eight months further examined dedication and constraints during cohabitation. These studies motivate separate measurement. Neither establishes binary feasibility, fixed intent under changed resources, or independent feasibility across pairs. [Rhoades et al. (2010)](https://pubmed.ncbi.nlm.nih.gov/20954764/), [Rhoades et al. (2012)](https://doi.org/10.1177/0192513X11420940).

HCMST provides a useful public-use persistence benchmark after its data terms are met. Standardized predictions from pre-existing duration and marital status, then separate quality covariates, can be evaluated with a prespecified outcome, follow-up attrition sensitivity and proper scores. The existing sources do not establish both participants' intentions and separately observed relocation possibilities. A mechanism study needs distinct measurements of confidential intent, resource access, voluntary revocation, and changes in co-residence. Validate feasibility measures with context-specific data. Vary only an ethically permissible offer of support if causal evidence is sought, retain ability to abstain, and track how the offer itself can change preferences and opportunities. [Dataset record](../docs/DATA-SOURCES.md#initial-attraction-marriage-and-persistence-screen).

## Reproduce

```sh
lake build
FRT_PERSISTENCE_FIXTURES="$(lake env lean --run tests/Persistence.lean)"
export FRT_PERSISTENCE_FIXTURES
python -m unittest discover -s tests -p test_persistence_exit.py
python -m simulations.persistence_exit
```
