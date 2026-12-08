# FRT Explorable — chapter curriculum and evidence contract

E0 planning: actual model correspondences to be implemented and checked at respective stages. Sources pinned to archived main 9d822f22d7c5c7b7ae21c36e0d458a3c2895fa92. All lessons need an actual source/assumption/fixture review before code; not all research results have existing JS adapters. The game does not predict real feelings. Each chapter has a prediction, model exercise, interpretation, variation and transfer task. Thematic chapters may be split into several small scenes.

| ID | Chapter / puzzle | Interactive experiment | Verified anchor / limits | Transfer |
| --- | --- | --- | --- | --- |
| C01 | The mystery: can mutual attraction be unknown? | Switch between Alex's and Mira's own-interest observations, then inspect compatible hypothetical worlds. | T02/T03, F01; FRT/Examples/Epistemic.lean, tests/Core.lean. Three-world model, not a message classifier. | Is mutuality necessarily known if both independently like one another? |
| C02 | Attraction: is popularity compatibility? | Compare directed choices across fictional pairs, then alter menus or attribute weights. | T06, MA01–MA03; FRT/Examples/Dynamics.lean, research/MULTIDIMENSIONAL-PREFERENCES.md; optional toy evaluations, no mate value. | Can the same person be preferred by A but not B? |
| C03 | Meeting: why never meet? | Two cliques, add one contextual bridge, run with explicit approvals and withdrawals; optionally compare exposure feedback. | EN03, EN01–02, RM01–03; research/NETWORK-OPPORTUNITY.md, POPULARITY-DYNAMICS.md, RELATIONSHIP-MARKETS.md, RECIPROCAL-SELECTION.md; tests/test_network_opportunity.py etc. | Does zero cross-group pairing establish preference against outsiders? |
| C04 | Signals: what does behavior tell us? | Same trace from rival latent attraction and availability; duplicate signal vs independently sourced signal; allow only voluntary disclosure. | T05, CI01–03, CI05/CI07, research/COMMUNICATION.md, FRT/Research/Communication.lean. No guarantee of truthful interpretation. | Does copying a message double the evidence? |
| C05 | Changing hearts: discovery or change? | Compare fixed seed and action-dependent transformation under identity policy, then override policy; show response-shift rival. | T07/T08/T13/PT02, FRT/Examples/Dynamics.lean, research/PAIRED-TRANSFORMATION.md; restricted mechanisms. | Can equal choice traces establish stable preferences? |
| C06 | Choosing each other: attraction vs commitment | Two voluntary grant controls, independent interest and choice fields, run proposal/withdrawal; no-contact remains binding. | T06, ED05, CI03/CI06; research/RELATIONSHIP-EPISODES.md, tests/WorldEpisodes.lean. Normative protocol, not consent detection. | Does attraction give permission to contact? |
| C07 | Growing together: can both pursue their own projects? | One mentor credit versus two, two learners, explicit grants; distinguish separate and joint feasibility. | FC01/FC02, CI06; research/PROJECT-CAPABILITIES.md, tests/ProjectCapabilities.lean. Feasibility not flourishing. | If both goals are feasible alone, are they always feasible together? |
| C08 | Staying or leaving: is persistence commitment? | Two same-address histories; inspect blocked mobility, alter access while holding intent fixed. | PE01/PE02, research/PERSISTENCE-AND-EXIT.md, tests/Persistence.lean. Fixed intent and independent opportunities explicit. | Does staying prove voluntary commitment? |
| C09 | After goodbye: can a closed episode resume? | Close episode 1, attempt stale grant, then fresh proposal with independent willingness and permitted contact. | ED05, tests/WorldEpisodes.lean; research/RELATIONSHIP-EPISODES.md. Emotional recovery not implied. | Does past consent authorize a new relationship? |
| C10 | Love and moral agency: why help? | Vary known cost and gain in threshold menus, compare concern vs private-return rivals; optional drift/error sensitivity. | CF01–CF05, FC01/FC02; research/LOVE-AGENCY.md, CONCERN-RECORD-ERROR.md, tests/Concern.lean. No sincerity detector; separate philosophical positions. | Can equal generosity prove identical motives? |
| C11 | What we cannot know | Review distinctions and counterexamples, optional new scenario requiring "not identified"; open evidence index and sandbox. | T01–T08, T11–13, CI07, docs/CLAIMS.md. Distinguish assumptions, synthetic findings, empirical claims, open problems. | Give an example where new evidence is needed. |

## E1 detailed storyboard: C01

Exact Lean source: FRT/Examples/Epistemic.lean declares Fin 3, actual h=0 and each agent observes their own attraction. Bool false = Alex, true = Mira. attraction(i,h) is h unequal to 2 for Alex or 1 for Mira. The possible worlds are 0 both true, 1 Alex true/Mira false, 2 Alex false/Mira true. This model excludes neither-attracted world by stipulation, not by real-world evidence. Public conversation illustration is separate from exact model; do not silently extend Lean's domain to four worlds. At h=0, Alex's cell {0,1}; Mira's {0,2}. Mutual attraction true, knowledge false for both. In the mutuality theorem, each cell contains a world with mutuality false. T02 decoder obstruction uses h0 and h1, same Alex observation, different target. Both agents in this model know own attraction (not a claim of actual self-knowledge). F01 checker uses complete domain, admissibility, equality, valuation. No probabilities or frequency estimates.

| Scene | Proposed narration and action | State and expected output |
| --- | --- | --- |
| cover | The Science of Relationships — Begin | Title network decorative; no autoplay or data load of town |
| opening | Alex and Mira meet and enjoy a conversation. Can we tell what they feel? | Fictional authored scene; friendly behavior alone not asserted as reliable evidence |
| prediction | Imagine a hypothetical case in which both actually like each other. Must each know the other's interest? Yes / Not necessarily / I'm unsure. | No penalty. All choices proceed; player is told a hypothetical premise, not given the character's hidden record. Explicitly distinguish player/analyst knowledge from character knowledge. |
| Alex | You are observing Alex's perspective in this toy model. Alex knows their own interest. Which worlds fit? | Enumerate from exact own-observation record; 0,1 |
| Mira | Switch to Mira's perspective. | Enumerate 0,2 |
| analyst | Reveal hypothetical actual world 0; compare alternatives. | Mutual true; Alex knows mutual false; Mira knows mutual false. Use neutral expressions, directional arrows and text. Explicit hypothetical analyst view, no hidden state in prior character-perspective rendering |
| optional evidence | Read precise assumption and theorem link. | T02/T03/F01 and Lean declarations; not a theorem about friendly messages |
| transfer | A person likes someone; the other may or may not like them. Does knowledge of own attraction settle mutuality? | No. Feedback explains compatible alternatives. New names or different order; no extra unsupported assumptions |
| recap | Mutual attraction, knowing it, and choosing a relationship are different. | Link to chapter 2 only after implemented; repeat/reset and optional old Living Town link |

Exact finite acceptance oracle: enumerate all 3 worlds × 2 agents, compute cell by matching own bit, all target truth values in cell; compare table to Lean-executed fixture exported via existing tests or new narrowly scoped fixture. Include all six cell/knowledge cases, no invalid index, no empty cell at admissible actual world. Negative test deliberately changes world 1/2 bits or filters cell to actual world; tests must fail. Check navigation and reveal semantics. If E1 includes four-world public observation demo, label separate synthetic extension and test independently, do not attribute to T03. 
### Exact six-case oracle, derived from Lean definition (not executed by a new E0 fixture)

| Agent | Actual h | Own bit | Compatible worlds | Knows mutual |
| --- | --- | --- | --- | --- |
| Alex | 0 | true | {0,1} | false |
| Alex | 1 | true | {0,1} | false |
| Alex | 2 | false | {2} | false |
| Mira | 0 | true | {0,2} | false |
| Mira | 1 | false | {1} | false |
| Mira | 2 | true | {0,2} | false |

All cases have false knowledge of mutuality; in h1/h2 mutuality itself is false. Positive knowledge cases for general F01 require a separate valuation or observation model, explicitly labeled and tested if included. An agent with own attraction false knows that mutual attraction is false within this toy domain. This is not the same as knowing mutuality. E1 must compare computed cells and propositions to independently executed Lean evidence, not merely compare six false Boolean values. Character-perspective view only receives the projected record; player may know a hypothetical actual premise from narration. No claim of security isolation for public client-side teaching models.

## Later implementation notes
C03 EN03 specific example counts 0,0,0,0 vs 0,1,5,9 across 4 rounds for two cliques under all supplied approvals with one bridge; validate exact reference and state how deletion or no approval modifies it. C05 T08 fixed seed vs initial false updated to action; identity agrees, negate diverges. C06 ensure one refusal doesn't count as consent; no stale scope restoration. C07 two tasks sharing mentor require two credits. C08 PE01 count B nonmoving pairs with blocked option; sharp added move count 0..B under fixed intent, not an empirical bound. C09 stale approvals inert and fresh ID required, no automatic contact permission. C10 CF03 equal score from responsiveness 2 versus private return 2, feasible help and decline include both at ties; hypothetical exclusion intervention only under premise. CF04/05 allow bounded label flips, optional advanced sandbox not first exposure. Each lesson records exact fixture/proof correspondence and counterexample limitations; avoid covering unnecessary research details just to increase chapter count.

## Narrative bridge
We cannot always see attraction -> but opportunities can be absent before choice -> signals do not settle everything -> even preferences may change -> both people still choose -> shared projects need resources and permission -> staying may have many causes -> ending a relationship is valid -> helpful acts do not reveal motive -> scientific humility and moral agency. No tragedy, coercion or forced reconciliation as a success mechanic.
