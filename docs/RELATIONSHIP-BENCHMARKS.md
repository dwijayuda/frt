# Relationship benchmark intake

The [held-out evaluation scope and rubric](RELATIONSHIP-EVALUATION.md) uses these examples as development and intake material. Its evaluation prompts are kept separately.

The [machine-readable index](../research/relationship-benchmarks.json) covers intake, formal countermodels, executable synthetic comparisons and one empirical contact prediction task. RB29–RB46 were checked at the [v0.4 baseline](https://github.com/dwijayuda/frt/actions/runs/47677634788). RB47–RB49 and RB51–RB57 are restricted formal and synthetic results. RB50 reports held-out prediction in one archive. Intake entries still need coverage review and formal scenario specifications.

| ID | Scenario | Status |
|---|---|---|
| RB01 | Two people secretly love each other | intake with a [restricted attraction counterexample](#rb01-mutual-attraction-without-shared-knowledge) |
| RB02 | Friendship develops into romantic attraction | intake; verify existing coverage |
| RB03 | Two compatible agents never meet | intake with a [restricted structural opportunity result](#rb03-willingness-without-opportunity) |
| RB04 | Self-development does not improve a particular romantic opportunity | intake; verify existing coverage |
| RB05 | Two equally popular agents receive different interpersonal responses | intake; verify existing coverage |
| RB06 | Aspirational pursuit differs from realized pairing | intake; verify existing coverage |
| RB07 | Popularity emerges through social influence | intake; verify existing coverage |
| RB08 | The same message produces different interpretations | intake; verify existing coverage |
| RB09 | [Attraction and compatibility diverge](ATTRACTION-COMMITMENT-AND-CHOICE.md#attraction-and-compatibility) | intake; verify existing coverage |
| RB10 | Someone loves a partner but wants to leave | intake with [scoped exit and permission evidence](STAYING-LEAVING-AND-RENEWAL.md#caring-and-the-ability-to-leave) |
| RB11 | Someone remains despite dissatisfaction | intake with [scoped evidence on persistence and constraints](STAYING-LEAVING-AND-RENEWAL.md#caring-and-the-ability-to-leave) |
| RB12 | Someone leaves a satisfying relationship because of external circumstances | intake; verify existing coverage |
| RB13 | Two people grow closer during hardship | intake; verify existing coverage |
| RB14 | Individual success coincides with relational deterioration | intake; verify existing coverage |
| RB15 | Reciprocal insecurity produces an emotional feedback loop | intake; verify existing coverage |
| RB16 | A relationship cycles through separation and reconciliation | intake with a [scoped renewal witness and qualitative context](STAYING-LEAVING-AND-RENEWAL.md#a-reunion-leaves-other-questions-open) |
| RB17 | Breakup produces relief for one agent and grief for another | intake with [individual emotional trajectories as context](STAYING-LEAVING-AND-RENEWAL.md#relief-and-grief-can-coexist) |
| RB18 | An agent chooses singlehood despite available alternatives | intake; verify existing coverage |
| RB19 | Family opposition changes relationship decisions | intake; verify existing coverage |
| RB20 | Online visibility changes matching outcomes | intake; verify existing coverage |
| RB21 | A stable relationship has poor welfare outcomes | intake; verify existing coverage |
| RB22 | Former partners develop friendship | intake; verify existing coverage |
| RB23 | Previous relationships change subsequent preferences | intake; verify existing coverage |
| RB24 | Identical behavior emerges from different underlying motives | intake with a [worked promise and repair comparison](PROMISES-REPAIR-AND-BOUNDARIES.md#the-same-record-fits-different-explanations) |
| RB25 | Population composition changes educational hypergamy | intake; verify existing coverage |
| RB26 | Different encounter networks produce different pairing patterns | intake; verify existing coverage |
| RB27 | Two observationally identical relationships respond differently to an intervention | intake; verify existing coverage |
| RB28 | A person changes their relationship goals over time | intake; verify existing coverage |
| RB29 | Identical formation counts conceal opposite conditional formation contrasts | restricted executable benchmark |
| RB30 | Reciprocal willingness ambiguity | restricted executable benchmark |
| RB31 | Opportunity versus willingness sorting | restricted executable benchmark |
| RB32 | Censored joint willingness | restricted executable benchmark |
| RB33 | Uncertain willingness counts widen identified sets | restricted executable benchmark |
| RB34 | Indifference and simultaneous strong evaluations have identical net scores | restricted executable benchmark |
| RB35 | Relationship-specific score contrasts exclude pure additive model | restricted executable benchmark |
| RB36 | Sparse six-cycle contradicts additivity without observed rectangle | restricted executable benchmark |
| RB37 | Opportunity and willingness restrictions preserve partial matching set | restricted executable benchmark |
| RB38 | Sparse graph with bounded measurement error | restricted executable benchmark |
| RB39 | Endogenous exposure hides influence versus common cause | restricted executable benchmark with a [worked separation comparison](AFTER-SEPARATION-CONTACT-AND-SUPPORT.md#compare-contact-and-practical-support) |
| RB40 | Positive observational contrast does not identify causal sign | restricted executable benchmark |
| RB41 | Stable individual regimes produce unstable switching | restricted executable benchmark |
| RB42 | Denied joint action permits autonomous local reaction | restricted executable benchmark with a [separate support comparison](WHEN-JOINT-CONVERSATION-PAUSES.md#compare-the-two-permissions) |
| RB43 | Fresh episode and stale grant rejection | restricted executable benchmark |
| RB44 | Cumulative visibility with equal response rates | restricted executable benchmark |
| RB45 | Opposite response ranks under adaptive visibility | restricted executable benchmark |
| RB46 | Dynamic social opportunity and partition invariant | restricted executable benchmark |
| RB47 | Different time-block choices admit a stable task weight | restricted executable benchmark |
| RB48 | Public training changes eligible encounter opportunities | restricted executable benchmark |
| RB49 | Identical physical persistence admits conflicting relocation intentions | restricted executable benchmark |
| RB50 | Forecasting next-day school sensor proximity | held-out empirical comparison |
| RB51 | Fresh authorization after an earlier Fieldwork relationship ends | restricted executable benchmark |
| RB52 | Hidden events cannot evict already visible history from the audience's display | restricted executable benchmark |
| RB53 | A selective offer and universal access permit different relocation counts | restricted executable benchmark |
| RB54 | The same partial move record admits both prior willingness and an option-induced change | restricted executable benchmark |
| RB55 | [A voluntary backup can make a ride and an earlier commitment jointly feasible](CARE-CHOICE-AND-COMPETING-DUTIES.md#a-backup-changes-the-available-plan) | restricted executable benchmark |
| RB56 | [The same tie record can conceal different opportunities and approvals](WHEN-TWO-GROUPS-STAY-APART.md#give-the-same-two-groups-one-shared-activity) | restricted executable benchmark |
| RB57 | [Customary reasons and current permission can change different parts of a decision](CUSTOMS-AND-PERSONAL-BOUNDARIES.md#compare-reasons-and-current-permission) | restricted executable benchmark |

## RB01 Mutual attraction without shared knowledge

Imagine Alex and Mira each feel attracted to the other. The model gives each person only their own attraction to go on. Alex's observation is the same in a history where Mira feels no attraction. Mira's observation is the same in a history where Alex feels no attraction. In the first history, both are attracted and neither can tell from their own observation whether the other is attracted. This is the restricted result behind phenomenon D01 and question K01. How people experience love, whether either person deliberately keeps a feeling secret, and how often this situation occurs remain open in RB01. [Three-history Lean model](../FRT/Examples/Epistemic.lean) · [Phenomena registry](../research/PHENOMENA-REGISTRY.json) · [Question K01](https://github.com/dwijayuda/frt/blob/fb997a619d006b0065d5dabd9f22839e78e931ed/docs/RESEARCH-QUESTION-REGISTRY.md#L32)

From the repository root, `lake build` followed by `lake env lean --run tests/Core.lean` checks the model and that neither person knows the attraction is mutual in the first history.

## RB03 Willingness without opportunity

Imagine two groups with separate activities and ties. The network model counts an opportunity to form a new tie when two people share an activity or there is a two-step chain of ties between them. If all initial ties and activities stay within each group, even two people who would both approve a cross-group tie have no modeled opportunity to form it. A cross-group activity can create an opportunity in the example. Formation still needs each person's approval. This is a result about structural opportunity (phenomenon K01). Compatibility and actual encounters remain open in RB03. RB46 already records the synthetic comparison between the two-group network with and without a shared activity. [Network opportunity research](../research/NETWORK-OPPORTUNITY.md) · [Lean invariants](../FRT/Research/NetworkOpportunity.lean)

From the repository root, `python -m unittest discover -s tests -p test_network_opportunity.py` checks the numerical comparison and approval requirements in the Python simulation.
