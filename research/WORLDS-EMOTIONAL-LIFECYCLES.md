# FRT Worlds: emotional lives, dissolution, repair and recurring relationships

Research audit and proposed extension, 2026-12-07. Scope: Fieldwork Town, not a claim that all other FRT modules lack these concepts. Current engine frt-town-v3 at 019e7b6. Preserve the five canonical watercolor boards, not a new visual theme.

## What actually exists
- Agent mood is reset to calm each slot, with focused, tired, happy and upset assignments; activities may overwrite an earlier emotional cue. No persistent emotion vector. Recovery is a counter (1 or 3 based on satisfaction at separation), decremented at night, preventing romantic pursuit while nonzero. It is not measured grief; it does not prevent work or friendship.
- Directed interest, satisfaction and commitment, shared friendship/trust/strain, asymmetric exit conditions, explicit refusal, private interest, private mutuality, stale observations, conflict, repair and ordinary encounters already exist.
- v3 keeps the pair's ordered episode history and guards fresh assent; separation closes the active episode. Reopening requires at least eight slots after closure, both single/not recovering, ordinary encounter, no recorded decline and independent opt-in. Reopening resets romance-related directional state, trust/strain, rounds/lastShared, but retains friendship/meetings and observations. Reopened event is researcher-only; public renewed formation is a new episode. Refusal is not permission to retry. Legacy v1/v2 lack complete episode history.
- Maintenance attempts may fail due to energy or autonomous policy; conflict and repair exist while together. Repair is distinct from renewal after separation. Existing event list is capped at 180, audience feeds at 12. A recent event feed is not a complete autobiographical record.
- Existing mood face rendering reads latent mood directly. New presentation uses neutral public faces and current public event markers, not automatic emotion inference. Resident/research view can read the existing synthetic mood and recovery counter. Episode display uses actual public formation/closure ledger history; does not expose reopened, hidden interest or private refusal.

## Evidence and limitations
- [Breakup adjustment: relief, anger, guilt and sadness](https://pubmed.ncbi.nlm.nih.gov/37407225/): panel analysis of 3,734 separations among 2,709 people ages 18–48 motivates separate emotional responses, rather than one universal heartbreak state.
- [Temporary distress and recovery in young adults](https://pmc.ncbi.nlm.nih.gov/articles/PMC11290389/): longitudinal findings suggest average short-term recovery and variation by appraisal/control. Do not convert a sample average into a universal countdown or assume linear stages.
- [Post-dissolution ambivalence and reconciliation](https://doi.org/10.1177/0265407520906014) and [renewal motivations](https://pubmed.ncbi.nlm.nih.gov/21755653/): lingering feelings and uncertainty may coexist with closure; associated factors do not establish causal rules.
- [Cycling and distress over time](https://doi.org/10.1111/fare.12614), [maintenance and uncertainty](https://doi.org/10.1080/03637750903514292): repeated cycling can be associated with distress and weaker maintenance, but renewal is not inherently harmful or desirable.
- [Withdrawal and conflict recovery](https://doi.org/10.1177/0265407517737387): post-conflict context and withdrawal matter; withdrawal can also serve regulation. Do not infer abuse or fixed attachment type from one action.
- [Emotional expressions reconsidered](https://pmc.ncbi.nlm.nih.gov/articles/PMC6640856/): facial movements and emotion interpretation vary by context. An illustrated expression is not an objective readout of hidden feelings.

## Prioritized gap register
| Phenomenon | Current gap | Proposed testable extension |
|---|---|---|
| Heartbreak and rejection | Brief upset/cooldown; no response to refusal beyond declined flag | Directed event appraisal and independently evolving sadness, longing, relief, anger, uncertainty |
| Ambivalence | Interest and satisfaction separate but no mixed affect | Simultaneous longing and reluctance, no forced choice |
| Healing / moving on | Fixed brief counter | Heterogeneous decay and optional support, independent life goals, setbacks not mandatory |
| Conflict cycles | Strain and single repair rule | Distinguish request, withdrawal, pause, acknowledged repair, unresolved issue, mutual reconciliation |
| Reconnection | Guarded reopening/renewal exists | Distinguish ordinary encounter, friendship, invitation, new mutual episode, no contact; never reopen refusal by elapsed time alone |
| Repeated breakups | Episode history exists | Compare duration/gaps, recurrence, stable renewal vs recurrent dissolution, independent post-breakup lives |
| One-sided love | Directed interest and refusal | Persisting feelings without pursuit; alternative goals; no entitlement |
| Jealousy / comparison | No explicit appraisal of alternatives | Optional perceived threat with uncertainty, never infer entitlement or justify surveillance |
| Uncertainty / miscommunication | Stale quality impressions | Beliefs about intentions and boundaries distinct from truth; correct through authorized communication |
| Social support | Friendship count; limited general actions | Voluntary support, refusal and receiving support; no conversion of care to romantic debt |
| Commitment and boundaries | Guarded episode and single-partner constraint | Explicit contact boundary separate from relationship label; no coercive incentives |
| Other outcomes | Limited independent projects in Town | Fulfillment, friendship, solitude and long-run growth; no universal desirability rank |

## Proposed v4 experiment, not implemented
Let affect A_i(t) be a bounded vector of sadness, longing, relief, anger, uncertainty, calm (not a probability simplex; co-occurrence allowed). For each component k, A_i,k(t+1)=clip(rho_i,k * A_i,k(t) + appraisal_i,k(event, knowledge, goals) + context_i,k(t)). Synthetic parameters only; allow zero reaction, unequal decay, positive and negative feelings simultaneously. Distinguish transient activation from baseline and functional impairment. Maintain separate expression X_i(t) chosen by context/expressive preference, not an invertible function of affect. A private appraisal may affect optional activity choices but cannot supply consent. No new clinical diagnosis or inferred real-world motives.

Track post-dissolution direction-specific longing, contact permission, perceived closure, last authorized encounter; keep former partner history separate from current state. An ordinary meeting may happen without reopening; a boundary or refusal remains binding. Reopening requires fresh affirmative choices plus current eligibility and opportunity; opening possibility is not formation. Both parties can decline or remain apart indefinitely. A new episode records new consent without deleting prior history. Support may be nonromantic and does not compel reciprocity.

Implement new version rather than changing v3 draws or fixtures. Specify parameters, addressed random channels, allowed information, transition order, event audiences, model assumptions, replay version, sensitivity study and explicit no-affect control. Run matched seeds with no behavioral effect vs affect-mediated activity and optional support. Measure separation responses, time to baseline by component, episode lengths and gaps, repeated renewals, no-renewal outcomes, boundary violations (must be zero), and independent flourishing. Treat distributions as synthetic; no calibration to published associations without suitable data. Test nonnegative bounded affect, co-occurrence, no deterministic emotional stages, independent choices, rejection persistence, no stale assent, asymmetric exit, repeatable seed, old replay fixture parity, and observer privacy. Formalize normative guards separately from behavioral hypotheses.

## UI and asset contract
Keep existing ivory cards, watercolor portrait, event strip and directional perspective from canonical boards. Current slice: public event badges (meeting/friendship, formation, separation, conflict, repair), dated episode history and gated own mood/recovery card. A separation marker says a relationship ended; it must not assert heartbreak. No new emotional art or model added.

Next production art: each of six canonical adult residents has matching neutral, joy, concern, sadness/tearful, tired, thoughtful, relieved, surprised and frustrated expression/pose overlays; modest headwear remains consistent. Include quiet reading/resting, walking alone, talking with a friend, listening, respectful disengagement, and reciprocal repair scenes. Public faces are contextual signals, not hidden truth; provide text alternative and reduced-motion. A private journal may use a disclosed affect label only in authorized view. No heartbreak score in public, universal recovery clock, hearts over private attraction, forced reunion, or reward for ignoring rejection. A scene can convey solitude without inferring loneliness.

## Acceptance and next work
Current slice is read-only presentation and does not modify town.ts, model versions or formal proofs. Existing replays should remain unchanged; test known renewed fixture seed 74 tick 171 and observer/private cue gating. Follow with v4 specification and opt-in implementation only after testable transition/permission design. Production landscape and canonical sprites remain independently blocked; do not substitute generic artwork. No user study or parameter validation performed.

## Follow-up implementation
See [additional priorities and v4 experiment](WORLDS-ADDITIONAL-RELATIONSHIP-PRIORITIES.md). The initial private affect layer is now implemented as an opt-in model; behavioral feedback and production expression artwork remain unimplemented. Prior v3 audit is historical.
