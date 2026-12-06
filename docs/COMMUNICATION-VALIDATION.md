# Communication validation protocol

**Status.** A proposed protocol and an executable synthetic dry run. No participant recruitment, real message import, external annotation, fitting to human observations, or external review has taken place.

## Constructs and commitments

| Construct | Operational measure | Scientific interpretation |
|---|---|---|
| Reference visibility | The parent ID belongs to the same independently assigned audience projection as the replying turn. | Established for generated material. General linguistic reference remains an annotations question. |
| Relation type | Explicit reply, clarification request or correction of a prior claim. Record uncertain or unobservable labels separately. | A directed graph with chronological edges is one representation. It cannot determine intent from unrestricted text. |
| Origin and dependence | Task-assigned receipt ID, sensor ID, delivery channel, and event-lineage record, each separately logged. | Distinguishes two observations about one event from two independent measurements conditional on a stipulated task fact. |
| Perceived responsiveness | Privately elicited rating of whether an independently randomized response acknowledged the immediately preceding topic. Include a neutral no-answer option. | Separate from formal link validity, intimacy, attraction, or authorization. |
| Exposure and participation | All offered synthetic slots, each participant’s explicit scope choice, withdrawals and realized assignments. | Outcomes conditional on participation need the correct at-risk denominator. Timing changes available opportunities. |

## Stage A. Annotation dry run and external reliability

Use ten original [fictional excerpts](../research/communication-annotation-fixtures.json) for codebook discussion. The authors assigned labels by construction. Two excerpts are ambiguous and intentionally unscored. Compare against a nearest-visible-turn baseline with no semantic labels. The dry run scores 5/8 exact parent decisions and checks six positive reference labels plus two cases with no visible parent. This is a code check and a baseline illustration.

For an authorized pilot, freeze the codebook, separate training and hold-out scripts by scenario family, and recruit independent readers. Randomize display order and use opaque episode IDs. Supply only permitted context. Collect parent ID, relation type, none visible, and uncertain as distinct decisions. Two coders work separately before adjudication; retain independent annotations. Report coverage, raw agreement, label counts and a chance-corrected statistic with the chosen distance measure. Cluster resampling at episode or dyad level when turns are related. Report missing judgements and ambiguity coverage separately. Advance the claim of reliable annotation only if the preregistered uncertainty bound exceeds a threshold chosen from the intended annotation application. Measure responsiveness in a separate, privately consented task rather than from the written labels.

The chronologically constrained graph is simpler than the annotated multiparty discourse in STAC. Agreement on these simple labels would not validate that corpus's ontology or exhaust pragmatic relations. [Asher et al.](https://aclanthology.org/L16-1432/) · [Artstein and Poesio](https://aclanthology.org/J08-4004/).

## Stage B. Provenance and competing explanations

Use a neutral, computer-generated binary task fact with recorded ground truth. Randomly assign either two views of the same noisy source or views of two conditionally independent sources. First verify both the task-report likelihood and the receipt lineage. The exact benchmark assumes an even prior and 3:1 symmetric likelihoods. Use binary squared loss for each forecast and outcome, explicit coverage for abstentions, and hold-out mean loss or paired loss differences with uncertainty. Separate competing models for shared origin, independent origin and partially correlated distinct sources. Use missing-label and unknown-lineage strata. Never compare complete-case error without also reporting coverage. [Brier's original forecast verification paper](https://journals.ametsoc.org/view/journals/mwre/78/1/1520-0493_1950_078_0001_vofeit_2_0_co_2.xml).

For interpersonal extension, compare delayed replies under an independent task workload manipulation, reported boundaries, modal switches and defined response opportunities. Use the [earlier recall and known-consequence protocol](ATTRIBUTE-EMPIRICAL.md) to distinguish retained belief, expressed choice and evaluative weights. Predefine comparisons, temporal windows and rules for abstaining when exposure or source is missing. Compare static and changing mechanisms on the same held-out scenario families. This design does not permit reading attraction from behavior. Attribution to a private mechanism requires calibrated independent measurements and identification under a documented model.

## Stage C. Voluntary allocation and attrition

Randomize synthetic task display order. For any later authorized experiment, show each participant their own scope, require a free affirmative choice, and recheck it at execution. Withdrawal is always available. Record offered, eligible at execution, realized, and missing with separate denominators. Keep time budgets explicit. Compare outcomes within predeclared order strata and use grouped uncertainty intervals. Treatment assignment or schedule order has a different meaning from participants' self-selection into a task. General matching optimality and preference learning would require separate assumptions.

## Readiness for real data

Freeze estimands, minimum effect sizes, analysis scripts and hold-out assignments before collection. Obtain ethics approval, consent, clear retention and withdrawal procedures, provenance documentation and a permitted dataset. Do not reuse practitioner conversations, infer consent from action logs, or request sensitive relationship disclosures for this pilot. Existing published datasets serve as design precedents rather than drop-in measurements for this protocol. External validation, human annotation reliability and held-out human prediction remain open.
