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

Lean candidates establish fresh proposal reset, refusal guards, independent approvals, unilateral closure, stale-event inertness and monotonic closure across arbitrary histories. Python has an independent finite implementation and reachable-state tests. No Lean–Python correspondence or integration with Worlds is claimed.

## Reproduce

python -m unittest discover -s tests -p test_relationship_episodes.py

Example: first episode forms after both approve, then closes. New ID 2 proposal cannot use an approval for ID 1; even one fresh grant is insufficient. Both current voluntary approvals can form ID 2. No pressure mechanism or optimization target is provided. Next: integrate episode scope with the actual authorization kernel, record authenticated event provenance and explicit context/capacity, link separately evolving friendship and directed evaluation states, and verify executable correspondence.

Verification: ED05 passed all CI jobs at 94f4c62 (47676785742), including closure monotonicity after proof-only repair.
