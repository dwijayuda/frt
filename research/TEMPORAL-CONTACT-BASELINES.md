# EN04. A held-out benchmark for recorded school contacts

## Target and data

EN03 proves a partition invariant conditional on no cross-partition opportunities and on within-partition initial ties. EN04 tests a narrower and observable prediction task. Given class labels and contacts recorded by sensors, can a model estimate which unordered student pairs have recorded contact on the next school day? For this comparison the outcome is a threshold on the count of 20-second sensor intervals for a pair on one day. It covers sensor proximity in one Marseille school. It cannot establish friendship, attraction, deliberate avoidance or the full set of opportunities.

The archive covers December 2–6, 2013. The official proximity file has 188,508 unique pair–interval rows, nine class labels and 327 people observed in the first three days. The program reads the timestamp, two anonymous keys and class labels. It treats dates as UTC. All observations in the archive are on the same school dates in local time. Only aggregate results are reported. No participant records, identities or individual predictions are included in the repository. [SocioPatterns data and terms](https://sociopatterns.org/datasets/high-school-contact-and-friendship-networks/), [Mastrandrea et al. (2015)](https://doi.org/10.1371/journal.pone.0136497).

## Evaluation

The archive fixes the roster using contacts recorded Monday through Wednesday. Each forecast covers all 53,301 pairs in that roster. A zero means the target threshold was not recorded, which can also reflect absence, missed registration or device coverage. Fit the scores on Monday-to-Tuesday and Tuesday-to-Wednesday transitions. Freeze the fitted probabilities and evaluate Wednesday-to-Thursday and Thursday-to-Friday. The latter can use Thursday's observed contacts as predictors known at prediction time. A sensitivity comparison omits the first transition because Monday has fewer recorded hours. Also vary the target and feature contact threshold from one to three or six observed windows, with no requirement that those windows be consecutive.

The five predictors use pooled prevalence, same-class status, prior-day contact, class and contact together, and finally the addition of a common recorded neighbor on the prior day. Estimated probabilities use training stratum counts with one half-count for each outcome. Empty strata use the smoothed global rate. Compare log loss, Brier score and tie-grouped average precision. Predictions are reported for all forecast pair-days and for the subset without prior-day contact. All model fits precede Thursday. There is no independent cohort or outcome calibration study.

## Results

One-window threshold, two training transitions and 106,602 held-out pair-days.

| Predictors | Brier score | Log loss | Average precision |
|---|---:|---:|---:|
| Prevalence | 0.038188 | 0.167402 | 0.039746 |
| Same class | 0.030636 | 0.112055 | 0.238776 |
| Previous-day contact | 0.032776 | 0.138074 | 0.185841 |
| Class and previous-day contact | 0.028964 | 0.106600 | 0.314703 |
| Class, previous-day contact and common neighbor | 0.028882 | 0.105207 | 0.331977 |

Of 4,237 positive pair-days, 852 fell across class boundaries and 2,513 had no previous-day contact. At three and six windows, respectively 269 of 2,071 and 156 of 1,349 positive pair-days crossed classes. A class-only hard partition would rule out those measured contacts. This comparison does not test the premise that every context in a school is partitioned.

Combining class and previous-day contact improved all three held-out scores over either feature alone across the three thresholds. Adding a common neighbor gave a smaller incremental improvement. When fitting only the second transition and requiring six windows, adding common neighbors improved log loss and average precision while slightly worsening overall Brier score from 0.010410 to 0.010431. At one window among pairs without prior-day recorded contact, the common-neighbor extension moved log loss from 0.084590 to 0.083139. The pattern supports treating contact history and shared contexts as distinct predictors. A common neighbor could mark shared locations or activity rather than a causal introduction.

The large number of pair-days shares a small set of participants and only two held-out days. These are descriptive held-out scores with no conventional independent-observation uncertainty estimates. A validation study needs additional schools and comparable measurement windows, attendance and scheduling data, and a separate report or event indicating independent voluntary interaction or tie change. EN04 checks the opportunity layer and its simple predictive baselines. It supplies no relationship-formation or FRT Worlds validation.

## Reproduce

Download `HighSchool2013_proximity_net.csv.gz` from the [official SocioPatterns page](https://sociopatterns.org/datasets/high-school-contact-and-friendship-networks/), which lists CC BY-NC-SA 3.0 terms. The compressed archive SHA-256 in this run was `ecf4a90312c8d72057f72e936c366b470e63876da7db846300044795f045e2ea`.

```sh
python -m simulations.contact_baselines /path/outside/repo/HighSchool2013_proximity_net.csv.gz
python -m unittest discover -s tests -p test_contact_baselines.py
```
