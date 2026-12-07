# Stage 2 — Connected World and Feasible Interactions
Status: IMPLEMENTING / verification pending. Approved Stage 1 baseline: 1b99c17, merge 2ebb190. All 32 original branches enumerated; only Life Journeys PR #20 remains divergent in relevant scope and is design-only. No old branch merged. Stage 3 locked.

## Slice A: spatial feasibility vertical slice
New opt-in model frt-town-connected-v1, geography riverside-campus-network-v1. One state stores two distinct districts and unique homes, capacity, opening slots, a weighted accessible graph, persistent travel reservations and per-slot interaction reservations. Travel units are abstract within the existing four slots/day, not minute precision. Accessible graph is synthetic, not proof of painted paths. Damar (authored ID 6) uses accessible graph only. Cross-district travel can consume a whole slot and persist. Destination capacity is reserved before departure. Home and online have distinct interaction semantics; a remote encounter needs independent acceptance, maintenance requires bilateral effort plus co-presence or online availability. Each resident has at most one reserved social interaction per slot. Existing separation remains unilateral; no forced contact. Contact ledger is researcher truth, not automatically added to public feed. Legacy model paths and artwork versions remain unchanged; new model uses the accepted cast. New replay record pins geography version.

New Research Desk button starts the connected preview. District selector filters actual resident positions without altering state; inspector shows district and broad location, not home address. Current Hill Campus uses existing provisional venue artwork, not a finished panorama. Existing Riverside art unchanged. Tests target routes, capacity, exclusivity, consent, multiple seeds and replay. CI pending.

## Gate checklist
- Two districts coexisting and camera-independent traces: implementation started; engine and browser verification pending.
- Travel duration and access: synthetic graph implemented; painted path/occlusion review and capacity/opening tests pending.
- No invisible shared actions or double booking: per-slot reservations implemented; full regression pending.
- Persistent social groups, invitations and unplanned encounters: unplanned contact implemented; persistent group membership and invitation scheduling outstanding.
- No missing/duplicated residents: engine data and camera filtering implemented; actual gameplay captures and follow behavior pending.
- Legacy replay parity, all browser and Lean checks: pending exact-head CI.
- Canonical Hill Campus visual production, mobile two-district navigation, accessible physical routes and seating constraints: outstanding.
- Final approval: NOT READY. No merge or Stage 3.

## Slice B: recurring groups, invitations and camera regression
Persistent study/work/community memberships from the authored cast, recurring community meetings on two synthetic weekdays, and bilateral invitation decisions are now part of the connected model only. Accepted invitations reserve a discretionary slot, not a person or romantic outcome; actual attendance is conditional on travel, opening hours, capacity and contact reservation. Failed attendance is explicitly recorded, and declined offers reserve nothing. Researcher-only channel events document real contacts; invitation decisions/outcomes are addressed to the participants, not public. Restored goal-development choices after feasible travel and pinned v14 as the connected model default. Inspector following switches camera without changing engine state; manual camera selection stops following. New browser regression exports the exact same replay after switching both districts and captures both districts at desktop/mobile widths. No campus panorama or painted accessibility proof yet. New tests pending CI; do not treat any gate as passed before execution.
