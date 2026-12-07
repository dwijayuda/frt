# ED05 — fresh relationship episodes

Prior LivingWorld uses a single pre/in/post state with post terminal. That is useful for a particular episode, but restrictive if interpreted as the pair's entire history. The new model preserves terminal closure for each episode ID while allowing a later independently authorized proposal and formation.

## Research

Targeted searches 2026-12-06: relationship cycling, renewals, post-dissolution ambivalence, post-romantic friendship. Abstracts/HTML summary reviewed.
- Dailey et al., https://doi.org/10.1177/0265407509351035 — qualitative work describes breakup and renewal as redefinitions of interdependence, not simply a permanent disappearance of all connection.
- Dailey et al., https://pubmed.ncbi.nlm.nih.gov/21755653/ — lingering feelings and other factors associated with renewal, not causal coefficients.
- Post-dissolution ambivalence, https://doi.org/10.1177/0265407520906014 — ambivalence associated with distress and renewal.
- Establishing links between cycling, relational stress and well-being, https://doi.org/10.1177/02654075251378864 — cycling associated with negative outcomes; renewal is not a welfare objective.
- Post-romantic friendships, https://pubmed.ncbi.nlm.nih.gov/22017080/ — friendship is a distinct research target after romantic dissolution.

## Model

One pair's formation ledger uses a monotone closed-through number and current attempt ID = closed-through+1. A new proposal begins idle with both formation grants false. Approval events are scoped to current ID and side; formation requires both fresh grants. A verified closure by either participant ends current pending or active episode, increments the number and clears grants. Stale proposals, approvals, formation and closure are inert. Closure is irreversible for the ID even after arbitrary histories. The compressed prefix records which IDs closed, not full reasons or subjective history; full external history should be retained. No requirement to propose, reconcile, forgive or remain in contact.

Authentication, voluntariness and the right to initiate communication are external premises, as in the existing Authorization model. The proposal event is not authorization to contact, and an ID change cannot override a no-contact boundary or any existing revoked scope. The two grant bits cover formation only; existing scoped action authorization and fresh current willingness are still required in integrated systems. This is a normative state machine, not a detector of actual consent, legal status, or safety. A cancel closes the attempt even if it never formed; a closed ID alone does not imply a breakup. Individual emotional state and friendships may evolve independently; this module does not implement their transition laws.

The original ED05 Lean results establish fresh proposal reset, independent approvals, unilateral closure, stale-event inertness and monotonic closure across arbitrary histories. The Python implementation covers the original unguarded ledger and has independent reachable-state tests.

## Reproduce

python -m unittest discover -s tests -p test_relationship_episodes.py

Example: first episode forms after both approve, then closes. New ID 2 proposal cannot use an approval for ID 1; even one fresh grant is insufficient. Both current voluntary approvals can form ID 2. No pressure mechanism or optimization target is provided. Next: integrate episode scope with the actual authorization kernel, record authenticated event provenance and explicit context/capacity, link separately evolving friendship and directed evaluation states, and verify executable correspondence.

Verification: ED05 passed all CI jobs at 94f4c62 (47676785742), including closure monotonicity after proof-only repair.

## Fieldwork integration and runtime checks

The guarded transition composes ED05 with FRT's `Authorization.Permits` on two required sides and a named romantic-contact role in the town. The formal scope type has one value in this composition. The current episode ID scopes each separate formation grant. A permitted formation from a pending state requires the current ID, two current formation grants and standing contact permission from both active sides. A denial at execution of a current pending attempt closes it, clearing grants. Restoring standing permission in a later slot cannot reuse that attempt. Stale actions cannot affect a current attempt even when the current scope is denied. Closure itself needs neither side's ongoing contact permission. Authentic and voluntary owner actions are premises of the simulation event boundary.

The town's synthetic decision policy couples the two positive decisions per resident. An affirmative choice at the formation slot supplies both permission to proceed with that scripted exchange and that resident's episode approval. The formal guard accepts these as distinct inputs so other schedules can vary them separately. Silence, a refusal-free history or old partnership never provides an affirmative choice. Fieldwork currently has no separate delayed grant interface.

Fieldwork v3 uses this guarded transition for formation and separation. A prior separation preserves the episode record. A fresh opportunity requires an ordinary same-context encounter, both residents single and through recovery, an eight-slot minimum from the last ending, and two privately evaluated opt-in decisions. A refusal continues to block romantic action. A newly open opportunity starts with fresh romantic effort and response counters. Prior friendship, observed traits, personal growth and the public ended history persist. The model uses directed draws plus local scores to choose whether to reopen. Its coefficients remain synthetic. A separate policy checks exit every slot, including when maintenance is not due. Exit intent remains a synthetic rule using strain, satisfaction, commitment and autonomy.

The v2 engine evaluated willingness before processing bids and used that snapshot at formation. A reciprocal evaluator can revise its score as its bid count changes. In the seed-2 two-resident fixture, one more bid moves the score from 4.64 to 4.46, across that resident's 4.60 cutoff. v2 forms the relationship using the earlier result. v3 rechecks both local evaluations using the current evidence and leaves the pair single. This witness compares engines in a controlled input frame with the same encounter and draw keys.

The Lean exporter and independently written TypeScript driver compare 7,200 one-step transitions across ledger phases, current and stale IDs, individual grants, participant activity and current contact grants. CI compares their full output. This is finite correspondence evidence for the guarded transition, with arbitrary-hypothesis theorems in Lean. End-to-end tests separately exercise actual scheduling, fresh effort, a refusal, one-sided opt-out, maintenance-independent separation, and versioned replay. The in-browser resident view preserves the earlier public episode even when the same people are together again.

```sh
lake build
lake env lean --run tests/WorldEpisodes.lean > episodes-lean.csv
node worlds/scripts/episode-fixture.mjs > episodes-worlds.csv
diff -u episodes-lean.csv episodes-worlds.csv
node worlds/scripts/town-study.mjs --episode-audit
```

### Empirical scope

Dailey and colleagues report participants' reasons for renewal, including lingering feelings and uncertainty about breakups. Halpern-Meekin and colleagues used 792 emerging-adult reports of current or recent relationships to study reconciliation in one regional cohort. Monk and colleagues studied associations between cycling and distress in same- and different-sex relationships. These studies motivate keeping histories, uncertainty and welfare separate. Reconciliation is not a measure of wellbeing. A credible estimate of the next-episode mechanism would require time-stamped endings, encounter opportunities, both residents' separately measured current willingness, and follow-up that covers nonrenewal and transitions to other partnerships. [Dailey et al. (2011)](https://doi.org/10.1080/00224545.2010.503249), [Halpern-Meekin et al. (2013)](https://doi.org/10.1177/0743558412464524), [Monk et al. (2018)](https://doi.org/10.1111/fare.12336).

The published churning study used the Toledo Adolescent Relationships Study. ICPSR lists 2006 as a collected wave and applies controlled access to particular public catalog entries, including wave 5's restricted files. Access or reuse rights for the exact 2006 analytical records were not established. The implementation used published findings only. [ICPSR series](https://www.icpsr.umich.edu/sites/nacjd/view/collections/252), [wave 5 archive](https://www.icpsr.umich.edu/web/NACJD/studies/35486).
