# Costly helping with bounded label errors

## Model and exact result

CF01–CF03 use a stable integer threshold within each block. The actor faces a feasible binary menu with a known cost. Helping at cost `c` requires score `s ≥ c` and declining requires `s ≤ c`. Ties admit either action. A credible one-unit increment in believed recipient gain changes the threshold by direct responsiveness plus private-payoff drift. See the [initial model](LOVE-AGENCY.md#mathematical-contribution).

CF04–CF05 allow the recorded help or decline label to be flipped. The cost, block, exposure and feasible menu are treated as known. At a given score, each incompatible observed label requires a flip. Every required flip yields a compatible label, since either help or decline is feasible in the weak threshold model. Compatible labels may be left alone, including both labels at a tie. The total number of incompatible records is therefore the minimum number of flips that makes the block consistent. A shared budget B across the two blocks constrains the sum of those minimum counts. No distribution, independence or exchangeability of errors is assumed. Unrecorded, withdrawn or unauthorized opportunities are outside this sample of menus.

- **CF04.** Each recorded help at cost `c` splits the integer score range at `c`. A recorded decline splits at `c+1`. Split the prior into nonempty cells and count violations of the weak-choice inequalities on each cell. Every score in a cell has its indicated count. The verified implementation covers all recorded lists, including empty records and an empty prior box.
- **CF05.** For each pair of cells `[L₀,U₀]` and `[L₁,U₁]` whose counts sum to at most B, include `[L₁−U₀−d,U₁−L₀+d]` in the set, with d the bound on private-payoff drift. The union is sharp. Every included integer has a score pair, a drift value, and admissible labels, and every admissible score pair and drift yields a value in the union. The implementation reuses the original drift lemma. Lean proves zero label errors recovers CF02's feasible set.

The proof concerns the membership of the exact union. Lean may return overlapping or unsorted intervals. The Python reference sweeps the observed breakpoints and merges touching or overlapping integer intervals. Each block has at most one new nonempty cell per distinct interior breakpoint, regardless of the width of the prior box. Pairing cells can still be quadratic in the block sizes. The proof does not certify the Python sweep or compression or cover other measurement errors.

## Counterexamples

Take prior scores `[0,4]`. In block 0 the record says help at cost 4 and decline at cost 0. Scores 0 and 4 each require one correction. Internal scores require two. In block 1 record both choices at a cost of 2, which can both be accurate at score 2. A total budget of one forces block 1 to use zero corrections. The admissible score pairs are then `(0,2)` and `(4,2)`.

| Total flips allowed | Drift bound | Exact direct responsiveness |
|---|---:|---|
| 0 | 0 | Empty |
| 1 | 0 | `{-2,2}` |
| 1 | 1 | `[-3,-1] ∪ [1,3]` |
| 1 | 2 | `[-4,4]` |

The two-sided set at drift 1 excludes zero. Its sign is unresolved. A single interval hull would give a different conclusion about whether zero is compatible. In a second counterexample, both blocks contain the same conflicting labels as block 0. Giving each block a separate budget of one appears to admit solutions. The pooled budget of one yields an empty set because every pair needs at least two corrections. With two pooled corrections and zero drift, the sharp set is `{-4,0,4}`.

## Empirical interpretation and research limits

The number of label errors should come from a measurement audit or be treated as a reported sensitivity parameter. A contradiction can arise from a real change in motives, noisy choice, an incorrect cost, a menu with a hidden option, or a transcription error. This model fixes the first four possibilities by assumption. It cannot tell which occurred in a participant's record. A wider budget that restores consistency provides a count of how much label correction the model needs. It provides no evidence that the labels actually require correction.

For a task with an independently captured choice log, prospectively define the eligible binary menus and sample a blinded comparison between the primary and independent audit records. Distinguish an adjudicated reference from simple disagreement of two fallible channels. Lock the matching of trial identity and cost before comparing labels. Analyze missingness and failed cost or belief checks separately. Report the exact set across a grid of B and d, including infeasibility, exclusion of zero and whether the direction is resolved. If B is inferred from a random audit, statistical uncertainty in that extrapolation is a separate layer. No participant data, calibrated error budget, or sampling guarantee accompanies these synthetic results.

The model is a finite specialization of measurement-error approaches in revealed preference and partial identification under misclassification. Varian studies whether optimizing models are consistent with measurement error. Molinari studies restrictions on misclassification and identified regions for probability distributions. Here the restricted threshold form permits an exact arithmetic union under a pooled count and bounded drift. The search is a targeted comparison of primary abstracts and an author working paper. It gives no claim of general statistical novelty. [Varian 1985](https://www.sciencedirect.com/science/article/abs/pii/0304407685901502) · [Molinari 2008](https://www.sciencedirect.com/science/article/pii/S0304407607002564) · [Author working paper](https://cae.economics.cornell.edu/05-10.pdf)

## Reproduction

Run from the repository root with the pinned Lean and Python environments.

```sh
lake build
lake env lean tests/Audit.lean
FRT_CONCERN_RECORD_ERROR_FIXTURES="$(lake env lean --run tests/ConcernRecordError.lean)"
export FRT_CONCERN_RECORD_ERROR_FIXTURES
python -m unittest discover -s tests -p 'test_concern_record_error.py'
python -m simulations.concern_record_error
```

The focused test checks nine Lean and Python fixtures including a two-billion-wide score grid. It also exhausts 33,282 small configurations by directly enumerating literal flip masks, checking the repaired observations across candidate scores, and enumerating nuisance drift. This oracle does not use the breakpoint algorithm or compare only endpoint extrema. The test checks agreement with the original Python calculation at zero errors. The examples and tests are reproducible synthetic results.
