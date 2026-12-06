# Mechanism-specific empirical design addendum

Status: proposal for review, not preregistered, approved or tested. It supplements rather than replaces the archived protocol.

## Construct dictionary

| Construct | Operational definition in initial task | What it is not |
|---|---|---|
| Coordination | Both independently recorded choices match a named joint task option, with abstention separately recorded | Attraction, satisfaction, or permission |
| Evaluative preference | Ranking of specified known consequences at a specified time; measured via voluntary choice tasks under a declared choice model | A general partner desirability score |
| Belief | Subjective probability about the declared task state, elicited separately with an approved comprehension/calibration procedure | World truth or knowledge |
| Current willingness | Participant's explicit voluntary decision to accept the present offer | Future consent, attraction, or a commitment |
| Latent relational construct | A named target with independent construct-validation evidence | A directly observed fact merely because a questionnaire has a numerical score |

No common scalar "compatibility" is used. Compatibility statements must name the target, evaluator, feasible alternatives, time/horizon, observation access and authorization conditions.

## Mechanism contrasts

Begin with a low-risk collaborative task. Pre-specify three candidate mechanisms: fixed outcome evaluation with changed beliefs, changed outcome evaluation under stable beliefs, and changed measurement/response with fixed underlying evaluation. Mixed mechanisms are allowed as a rival. No prediction is assumed about actual participants.

A prospective design compares (i) information-only offer, (ii) matched shared-task offer, (iii) matched active control. Randomize assignment to offers, not forced participation. Independently record task facts and choices, obtain comprehension and belief checks at baseline and after assignment, and present a known-consequence choice menu in addition to the uncertain task. Keep private responses private. Use separate member records, dyad-level assignment and clustered inference. A shared script does not fix beliefs; a correct task anchor does not validate a private feeling scale. Analyze assignment, not selected participation. Any effect of assignment may involve several mechanisms.

Predeclare exact target and observation restrictions, including conditions under which belief orientation is constrained, whether alternatives and consequence mappings remain identical, strict versus tied choice, and missingness. Record "undecided" as its own category at collection; if a binary analysis groups it with no, justify and prespecify that coding. Abstention/withdrawal is allowed without penalty, and data deletion/retention follow the approved consent and privacy plan.

## Falsification matrix

| Restricted model | Potential refutation under its assumptions | Not sufficient |
|---|---|---|
| Fixed evaluator, stable known belief orientation, strict expected-weight choice | Reversal under identical two-act menu and consequence map, with credible orientation anchor | Choice reversal without belief information |
| Fixed latent prevalence, bounded report drift | Report contrast exceeding externally justified drift bound, allowing for sampling uncertainty | A significant raw report difference alone |
| Equal latent prevalence across two cohorts | Disjoint sharp missingness/error intervals, with justified calibration budgets and equal count resolution; sampling uncertainty analyzed separately | Comparing complete-case means alone |
| Specific transformation model with minimum effect | Precise preregistered equivalence test under a validated measurement and exposure design | Nonsignificant test or general claim transformation never occurs |

The two-act model is a proof-of-concept: binary outcomes, complementary consequence map, exact expected-weight maximization. Study departures from these assumptions before interpreting reversals as evaluator changes. The interval anchor is sufficient, not assumed available. Probabilistic belief elicitation, social desirability, response shifts and choice errors require a separate measurement model.

## Joint missingness and reporting sensitivity

Report total eligible n, observed reports r, positive observed q, and a justified upper bound e on observed classification errors. The structural finite-count interval is [max(0,q-e), min(r,q+e)+n-r]. Divide by n only when n>0. A reported error rate among observed records must be converted to a valid count bound; it is not automatically known from a validation sample. Jointly missing and misclassified outcomes are established topics in partial identification (Manski, Molinari). Use an explicit uncertainty procedure for calibration and population sampling, not this deterministic interval as a confidence interval. Unequal group sizes require normalization, not direct count comparison. Paired transitions require additional joint constraints; arm-wise bounds do not identify individual change.

## Next steps before registration

Independent subject-matter and statistical review; ethics/consent and privacy approval; task feasibility and measurement pilot; power and confidence-set design accounting for dyadic dependence and uncertainty in calibration; preregister hypotheses and analysis; seek appropriately authorized data. No collection, recruitment or access has been performed. The initial task is not a study of all romantic relationships.

## Paired change versus aggregate change

For the same cohort observed at two times, marginal prevalence change is not the proportion of individuals whose latent evaluation changed. PT01 supplies the exact attainable count set at fixed marginals and a sharp minimum for interval-constrained marginals. Report these as marginal-only structural bounds unless linked error/attrition constraints are justified. Different independently sampled cohorts do not directly define a paired change count. A change in evaluation is not itself a causal effect of a relationship. Use the controlled competing update rules as a proof-of-concept for deciding which additional observations the study would need, not as a calibrated model of participants.
