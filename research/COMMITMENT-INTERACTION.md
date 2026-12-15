# Access, alternatives and persistence

## What the research compares

In an eight-month study of 1,184 unmarried adults, greater dedication, greater reported material and perceived constraints, and less felt constraint were each associated with continued partnership in the authors’ multivariable analysis. A shared lease, the perceived difficulty of ending a relationship, and feeling trapped were distinct measurements. The article describes the material-constraint estimate as approximately 10% higher odds of staying per additional measured constraint, conditional on the other commitment measures. This is an odds association for relationship status. [Rhoades, Stanley and Markman (2010)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2958669/)

For a hypothetical baseline probability of 50%, multiplying the odds by 1.1 gives a probability of about 52.4%. The conversion depends on the baseline probability. The same paper reports that a stronger material-constraint association among people living together appeared in the bivariate comparison, while the interaction with cohabitation was statistically inconclusive after including the other facets of commitment. Both pieces of evidence matter for deciding whether a proposed mechanism is supported. [Rhoades, Stanley and Markman (2010)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2958669/)

A separate study followed 120 opposite-sex cohabiting couples for eight months. Its analyses of dissolution expectations concerned participants’ reported likelihood of a breakup. Exploratory gender and income comparisons suggested stronger relationships between material constraints and those expectations in some groups. Measuring both partners’ dedication also allowed the study to examine differences between them. Use the measured expectation when interpreting that result. Actual breakup, relocation and wellbeing each require separate endpoints. [Rhoades, Stanley and Markman (2012)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3377181/)

## PE04. Compare access and intention changes separately

The synthetic endpoint is one person's physical move within a fixed window. In each hypothetical condition, a move requires both access and willingness. An access change retains or opens existing access and leaves willingness fixed. A separate change in circumstances can affect willingness in either direction and leaves access fixed. These restrictions describe the constructed interventions. Better housing, for instance, could change both what is feasible and how much someone wants to move, which would require a richer model. Episode closure and permission remain separate through PE02.

Write the four potential move outcomes as `Y00`, `Y10`, `Y01` and `Y11`, in the order baseline, access change only, option change only, and both. The signed interaction `(Y11 − Y01) − (Y10 − Y00)` is the change in the effect of access between the two option conditions. It equals the change in the binary access indicator multiplied by the change in the binary willingness indicator. An interaction of zero can occur because either component stayed the same. Positive and negative unit interactions can also cancel in a cohort sum.

Each record can supply any subset of these four outcomes. Lean checks that the exactly compatible signed values for each record form an integer interval or an empty set. The cohort model puts no restrictions between records. As a result, every integer between the sum of lower endpoints and the sum of upper endpoints is attainable when every record has a compatible world. A contradictory record makes the cohort incompatible. The API returns latent assignments that reproduce the supplied outcomes and attain both endpoints. These are structural bounds in counts of signed unit contrasts. For a fixed nonempty cohort, dividing each attainable count by its size gives the corresponding average effect-modification grid. Sampling intervals and causal estimates for observed people require separate evidence. [Lean model](../FRT/Research/CommitmentInteraction.lean) · [Executable query](../docs/REASONING-INTERFACE.md#commitment-interaction)

## A worked comparison

| Fictional move record | Baseline | Access only | Option only | Both | Compatible interaction |
| --- | --- | --- | --- | --- | --- |
| A | No | Unobserved | No | Yes | 0 or +1 |
| B | No | Yes | No | No | −1 |

In A, access can have blocked someone who already wanted to move. Opening access alone would then produce a move and the interaction would be zero. A different compatible explanation is that the option change created willingness while the access change made action possible. Access alone would then produce no move and the interaction would be +1. The missing access-only outcome distinguishes these explanations within the model. B requires willingness before the option change and no willingness afterward. Combining the two records gives exact possible signed counts of −1 and 0. Both endpoints have witnesses in RB54. [Benchmark register](../docs/RELATIONSHIP-BENCHMARKS.md)

## An empirical discriminator

Start by specifying whether the question concerns predicting later relationship status, estimating the effect of practical access, or estimating how a change in alternatives affects reported willingness. Predefine the time horizon. Record dedication, satisfaction, perceived alternatives, expected losses from leaving, eligibility for resources, actual uptake and ability to act as separate variables. Record both partners’ reports when authorized. Follow relationship status and residential moves as distinct outcomes, and account for missing follow-up by prior reported intentions and constraints.

| Candidate explanation | Evidence it predicts | What would distinguish it |
| --- | --- | --- |
| Existing willingness with blocked action | Willingness precedes a change in usable access. Follow-through can change when access does. | A separately timed access change, a measurement before access changes, and a later physical outcome. Check whether willingness itself moved. |
| A change in the option changes willingness | Willingness changes around the option change even where practical access is held fixed. | Repeated willingness measures with logged access and a comparison for changing expectations or relationship quality. |
| Selection or a shared cause | Initial stability, conflict, resources or plans predict both who encounters an alternative and who later stays or moves. | Define the eligible population and compare baseline history before exposure. Test sensitivity to unmeasured common causes and missing follow-up. |
| A change in reporting | Reports of plans or perceived breakup likelihood change while independent behavior records and other measures remain ambiguous. | Separate subjective expectations from observed outcomes and assess whether the meaning of the measure changed over time. |

For prediction, compare a duration-and-status baseline with preregistered additions for dedication, satisfaction and constraints on later observations. Compare calibration as well as discrimination. Timing and measurement checks can distinguish predictions of rival accounts. Causal attribution still requires a design that addresses common causes that can vary over time. For a causal study, an ethically authorized voluntary offer can be defined at assignment, with receipt, uptake and withdrawal recorded separately. Assignment may estimate an offer effect under its design assumptions. An effect among people who take it up requires further assumptions. Confidential options should remain available regardless of participation. The fictional four-condition exercise supplies no authorization to change anyone's circumstances or induce a relationship decision.
