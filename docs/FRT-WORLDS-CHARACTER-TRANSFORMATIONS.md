# Character transformations in Living Town

Stage 7 research and art direction for review. The [Stage 7 report](FRT-WORLDS-STAGE7-REPORT.md) documents the implemented Sol and Rina pilot and its seeded replays. Broader visual and behavioral changes remain proposals.

## What the current build shows

Calendar computes the adult cast's ages from authored birthdays. Generations also gives Sol and Bea stable IDs through adulthood. Their family records change from supervised care to independent study or work and swap to an adult portrait. Merrow has a distinct elder portrait and an archived record. The public adult cast still uses the same portrait, walk atlas and activity atlas across adult ages. The visual change is strongest today in the family notebook. [Stage 7 report](FRT-WORLDS-STAGE7-REPORT.md) · [Calendar age calculation](../worlds/src/town-agenda.ts) · [Cast asset resolver](../worlds/src/town-art.ts) · [Family projection](../worlds/experiments/town-presenter/projection.ts)

| Existing Sol as a child | Existing Sol as an adult | Existing adult Rina portrait |
| --- | --- | --- |
| ![Sol's child portrait](../worlds/art/characters/family/sol.webp) | ![Sol's adult portrait](../worlds/art/characters/generations/grown-sol.webp) | ![Rina's canonical portrait](../worlds/art/characters/production/rina-portrait.png) |

The engine tracks fitness, presentation, education, income, communication, reliability and status. In the connected town a feasible growth activity can spend money and energy before a trait increases. Residents update impressions through encounters. The artwork can add something the numbers lack by showing what residents actually did, how they chose to present themselves, and what someone else could plausibly notice. A private stat increase alone has no public visual consequence. [Town engine](../worlds/src/town.ts) · [Worlds information model](../research/AUTONOMOUS-TOWN.md)

## What changes on screen

| Change | Map and portrait | Notebook and behavior |
| --- | --- | --- |
| Growing older | Use authored portraits at selected life stages. Retain face structure, familiar gestures and at least one signature detail. Change hair, face lines or clothing where the individual design supports it. A taller adult Sol can retain a familiar shape or color alongside the parentage record. | Show the birthday or transition date in playback and compare the same ID at two dates. Retirement, mobility aids and slower movement each need their own cause. |
| Becoming fitter or more practiced | Keep a routine recognizable through activity poses, equipment and repeated visits. Show stamina through actions that actually become feasible, such as finishing a longer session at the same destination. | Compare attempts under the same conditions, including fatigue and setbacks. Fitness never maps automatically to weight, musculature, gait or how attractive the resident appears. |
| Learning a skill | At map scale use a readable prop and one distinct working pose. At notebook scale show a real result, such as Rina preparing a print layout on her own after supervised lessons. | Show the first independent accomplishment and whether a later held-out task is still feasible. A skill can survive permission closing while joint work remains unavailable. |
| Changing style or becoming more attractive to someone | Author everyday and occasion-specific clothes, accessories or hairstyles. Changes should remain recognizable in the portrait and silhouette. Let two residents react differently to the same visible choice after encounters. | Keep the player's view of presentation, each resident's impressions, and actual relationship decisions distinct. A public makeover score would turn a contextual choice into a town-wide ranking. |
| Developing reliability, resources or social skill | Show observable acts such as keeping an agreed appointment, choosing a different project, making room for another speaker or declining an invitation clearly. Show objects or places only where the story actually grants access. | Use dated actions and outcomes to support interpretation. Wealth has no mandatory costume, communication has no preferred facial expression, and someone can grow while their relationship or reputation stays the same. |

Aim for visible cause and consequence. Show Rina at the workshop with a lesson proof, then show the independent print outcome after she returns. Keep the portrait recognizable across both moments. An acquaintance who did not see the work keeps their prior impression. A later encounter can provide new evidence without automatically increasing interest. For aging, show the same resident on both sides of an authored transition with the same name, family and prior history. The existing two-scale artwork makes a journal comparison a better place for subtle face detail than the walking sprite. [Portable Capability](../research/PORTABLE-CAPABILITY.md) · [Practice Transfer](../research/PRACTICE-TRANSFER.md) · [Canonical cast art review](../worlds/art/COHERENT-RESIDENTS-STAGE1.md)

## Art and engineering options

| Approach | Benefit | Cost and risk |
| --- | --- | --- |
| Authored portraits and event props | Strongest continuity per asset. Portrait comparisons make age changes legible and props tie progress to activity. Recommended for the first playable slice. | Subtle changes still need a label or notebook entry at phone scale. |
| Modular clothing or tool layers | Reuses walk frames and makes choices visible without a full redraw for each combination. | Requires matching frame anchors, occlusion and sizing. Cache composed frames on change and test accessibility and playback with the layer disabled. |
| Full watercolor age-stage atlas | Allows meaningful silhouette and pose changes for a small number of transitions. | Largest art and payload cost. Keep as an option for major transitions such as Sol entering adulthood after a reviewed portrait slice. |

Rina's canonical portrait, walk and activity files total 163,514 source bytes. One additional full set of that size for each of 32 residents would add about 5.23 MB before optimization, a rough estimate based on one resident. The current hosted review build already exceeds the Pages cap. Start with two residents and a few meaningful assets available on demand. Measure hosted bytes, decoded cold-entry bytes, frame times and cache memory separately. Keep static historical and standalone checks in the acceptance plan. [Canonical art files](../worlds/art/characters/production) · [Existing performance targets](FRT-WORLDS-STAGE36G-REPORT.md) · [MDN Canvas optimization guide](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)

Resolve each image from the stable resident ID, the replay slot and the pinned art manifest. Derive outfit or prop choices from versioned, authorized events when they need to persist. Rendering must never draw simulation randomness or change the decision rules. A fallible observer receives only what the projection already permits, including asset requests and accessible descriptions. Show a historical image from the historical slot and use a labeled canonical fallback for unavailable variants. Existing artwork versions and mappings remain the reference for existing replays. [Cast registry](../worlds/src/town-cast.ts) · [Staged development rules](FRT-WORLDS-STAGED-DEVELOPMENT.md)

## Proposed review and evidence

1. Use seed 73 at slots 10 and 13 for Rina's return and independent project, and Sol immediately before and after adulthood for identity, family history and care ending. Put the authored comparison beside the actual playable results at desktop and phone size.
2. Ask reviewers to identify the same resident across images and explain what changed using the scene and journal before they see a number. Include a fatigue or temporary outfit reversal, a private action that never appears publicly, and two differing reactions to the same public style choice.
3. Verify accessible names, keyboard use and a static alternative under reduced motion. Pair color cues with shape, labels or concrete scene changes. Compare pixels or approved asset hashes where canonical identity matters, then verify historical record and engine results with visuals enabled and disabled.
4. Keep research outcomes separate from acceptance. Cite reviewer observations as usability evidence for the fictional build. Any study of real people would need a separate protocol. [WCAG 2.2 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) · [MDN reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)

## Research sources and limits

The repository's review of adult speed-dating studies and multi-attribute preference matching supports showing observer-specific impressions rather than one attractiveness ladder. These studies concern their measured samples and settings. They give no calibration for a resident's outfit or an aging curve. FRT's finite practice-transfer fixtures support separating action, lasting capability and current scope. They give no real-world skill-growth timetable. [FRT literature review](../research/LITERATURE.md) · [FRT autonomous town research](../research/AUTONOMOUS-TOWN.md)

Source access on 2026-12-10 covered the repository's models, research notes and art, and the upstream W3C and MDN source text. Direct WHO, PubMed and DOI retrieval was blocked in this environment. WHO's functional-ability framework and Soderstrom and Bjork's learning-versus-performance review are follow-up reading for ageing and skill design. The proposed art cues and acceptance experiments are design hypotheses. [WHO Healthy ageing and functional ability](https://www.who.int/news-room/questions-and-answers/item/healthy-ageing-and-functional-ability) · [Learning Versus Performance](https://doi.org/10.1177/1745691615569000)
