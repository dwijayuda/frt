# Identification across repeated reports

## Question and model

When can a sequence of noisy signals distinguish discovery of fixed compatibility from interaction-induced change? This note studies a finite binary example. For a fixed entry seed u and action schedule a₁,…,aₙ, discovery has post-action trace (u,…,u). Transformation has trace (a₁,…,aₙ), because every action overwrites the compatibility bit. Schedules are open loop. Their lengths can depend on the seed and chosen policy but are the same in both mechanisms for each comparison. Report 0 or 1 at each round uses the same symmetric channel with match weight m, flip weight f and total d = m + f > 0. Conditional on the latent trace, the reports are independent. The report law is conditional on the seed and the given schedule. The seed can be latent to participants.

The joint probability of a report string of length n is its product weight divided by dⁿ. The Lean model uses natural-number weights with a proved common denominator. If a report string has a different length, it has weight zero. Since the common denominator is positive, equality of probabilities is equivalent to equality of the corresponding integer weights.

## Results

For a fixed channel, the joint report laws of two same-length traces coincide exactly when the latent traces coincide or m = f. Summing over report suffixes isolates the first-bit signal because their total weight is dⁿ⁻¹. With m ≠ f the signal identifies the first bit. Choosing a first report with positive mass permits cancellation and recursion on the remainder. When m = f, each report bit has the same weight under either latent state, hence the whole law is trace invariant. This argument also handles empty traces, error-free reporting, and a channel that always flips.

For each permitted policy the reference and transformation laws agree at every seed exactly when the reporting channel is fair or every permitted schedule uses only actions equal to the entry seed. Thus one permitted schedule with any off-seed action yields a report event with different probabilities whenever the channel is non-fair. For u = 0, schedule (0,1), m = 9 and f = 1, report (0,1) has probability 9/100 under discovery and 81/100 under transformation. Every outcome can remain possible under both mechanisms, so a single observed string does not logically determine which generated it.

If both a channel and its weight-swapped version are allowed, complementing every latent bit and swapping match and flip weights preserves each exact joint report probability. This is a separate ambiguity about the measurement model. With a substantively justified restriction that m > f, this particular symmetry is excluded. Effectively assessing that restriction for a human construct requires independent measurement design and evidence.

## Literature and scope

On 2026-12-06 the scoping search screened the indexed author abstract of Rogan and Gladen’s paper and the original abstract and opening of Stephens’ paper. The literal queries were `Rogan Gladen 1978 estimating prevalence results screening test 10.1093/oxfordjournals.aje a112510 original abstract sensitivity specificity` and `Stephens 2000 dealing with label switching in mixture models doi original Oxford Wiley likelihood symmetry`. The first work provides a related one-observation prevalence correction through sensitivity and specificity. The second studies likelihood symmetry under relabeling in mixture models. FRT uses standard finite product and cancellation arguments. The open-loop two-mechanism formalization specializes those ideas without a claim of priority. [Rogan and Gladen](https://pubmed.ncbi.nlm.nih.gov/623091/) · [Stephens](https://doi.org/10.1111/1467-9868.00265)

The theorem concerns equality of complete conditional laws. It does not establish a finite-sample recovery rate, equality after mixing over unobserved seeds, correlated reporting errors, or adaptive schedules that depend on earlier reports. Near fair noise, the first-bit probability gap is small even though the laws are mathematically different. Study planning should include near-fair sensitivity and the actual permitted action set. Next targets are identification under a declared latent-seed distribution and adaptive policies, with calibration uncertainty represented explicitly.

## Action-dependent measurement

T13 allows the channel weights to depend on the action. With a fixed latent seed, keep the base channel when action equals the seed and swap the weights otherwise. This exactly matches the transformation report law for every open-loop schedule. The theorem is checked independently of the synthetic fitting exercise. [Proof and assumptions](../docs/THEOREMS.md) · [Manuscript discussion](../paper/manuscript.md)
