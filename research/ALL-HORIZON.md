# Unified identifiability continuation: research slice AH01–AH03

Baseline: d59724aacdc73b527e2824dee3cd6caac25c75be. This slice follows the [product vision](../docs/product-vision.md) and [continuation evaluation](CONTINUATION-EVALUATION.md). Scientific priority is identifying transformation versus discovery, recall, and report drift, not maximizing theorem count or predicting a person's feelings. No empirical validation or mathematical novelty is claimed.

## Existing semantics and integration contract

Do not replace the existing core merely to rename it. A relational world may contain individual attributes, beliefs, evaluative preferences, directed and shared relational states, context and a **separate** current authorization ledger. Represent beliefs/observations independently from truth. Attraction, familiarity, trust, comfort, intimacy, reciprocity, commitment, and authorization are not interchangeable variables. Context, preferences and people may co-evolve. No universal utility scale, stationary preferences or perfect recall is assumed.

| Existing interface | Integration obligation |
|---|---|
| Core/Transition: Snapshot, Prefix, Dynamics | General history-dependent admissibility; finite Markov encodings require sufficient state augmentation. |
| Research/Unified: Session, RelationalKernel | Guarded deterministic attempts; distinguish blocked attempts from forced transitions, record refusal and authorization changes explicitly. |
| Stochastic/Controlled | Finite positive normalized joint next-state/report weights; initial and step totals declared. |
| Research/Communication, Recall, EvaluatorDynamics | Instantiate competing mechanisms and observation maps; demonstrate correspondence rather than assuming it. |
| Research/VoluntaryScheduling | Snapshot-only allocation, not a full temporal network; add scope/withdrawal histories before real planning. |

The finite rational model introduced here is a computational specialization, not the universal FRT semantics. Histories, private policies, unbounded memory, time-dependent kernels and partial action feasibility require explicit encodings or are out of scope. No claim that all existing modules now share a verified correspondence.

## AH01: closure certificate (Lean)

The existing Controlled.forcedFrom recursively applies a backward operator to the terminal constant-one function. A relation on pairs of backward functions that contains the terminal pair, is closed under each action/report letter and equates the initial weighted outputs is sufficient to certify equal forced weights for every word. See FRT/Stochastic/AllHorizon.lean. The existing adaptive_equivalence theorem then transfers equality to shared public causal policies under its assumptions. This is a small reusable proof obligation, not a mechanization of Gaussian elimination or a finite-dimensional span theorem.

## AH02: exact all-horizon checker (Python reference)

Let each controlled model have a normalized rational initial row alpha and matrices M[a,o] with nonnegative entries and sum over next state and observation equal to one for each state/action. Encode existing integer weights by dividing the initial weights by initialTotal and the transition weights by stepTotal; trace probability is the forced integer weight divided by initialTotal * stepTotal^length. The Python model allows different normalization scales, so comparison is on probabilities. Lean AH01 instead assumes shared scales. A fully formal rational encoding and equivalence between Lean and Python remain open.

For two models, use the block diagonal operator B_s = diag(M_s,N_s), the terminal vector u=(1,...,1), and initial difference row delta=(alpha,-beta). For each word w, delta B_w u is the difference in forced trace probabilities. The reachable backward span is generated from u by applying every B_s. Maintain a basis with exact rational row elimination; expand only newly independent vectors. Each accepted vector has an explicit generating word (prepend the letter). If delta evaluates nonzero, return that word and both exact probabilities. Otherwise termination yields a span containing u, closed under all B_s, and annihilated by delta. Induction on word length establishes equivalence. Conversely any unequal trace contradicts such a certificate. At most n_left+n_right independent vectors are accepted; breadth-first expansion yields a distinguishing word of length at most n_left+n_right-1. This dimension argument is mathematical, not Lean verified here. Independent verification of a returned certificate checks inclusion, closure and annihilation; it need not trust reachability of the proposed basis. Witness verification directly evaluates both original models.

Prior work: Tzeng (1992), https://doi.org/10.1137/0221017; Kiefer (2020), https://arxiv.org/abs/2009.01217; Castro, Panangaden and Precup (2009), https://ijcai.org/Abstract/09/276. This is an application of standard weighted-automata methods, not a novel decision procedure. Compare rational bit growth, finite-state assumptions and observational vs bisimulation equivalence before publication. No claim of a runtime complexity bound for this implementation beyond finite rank and alphabet.

## AH03: practical identifiability at finite horizon (Python reference)

Let x,y be unnormalized forward state masses after a common observed prefix. At horizon zero the leaf contribution to twice TV is |sum(x)-sum(y)|. For k>0, the optimal public deterministic policy value is the maximum over actions of the sum over observations of the recursively optimal child values using x M[a,o], y N[a,o]. This follows by decomposing the transcript absolute difference over disjoint observation branches; each branch may select its own continuation. If one mass is zero all later mass stays on disjoint support, so the leaf difference already gives the total contribution. Divide the root value by two. Equal-prior minimum binary classification error under the optimal fixed-length experiment is (1-TV)/2. Randomized policies with recorded common randomization cannot exceed the maximum over deterministic trees. This is conditional on fully specified models and all actions being permitted in both models; it is NOT a recommendation to interact with someone. Model uncertainty, unequal priors, cost, stopping, consent, missingness and adaptive exposure are additional tasks. The reference caps horizon and node count and reports exhaustion instead of inventing an estimate.

Compare controlled sensing (Nitinawarat, Atia and Veeravalli, 2013, https://arxiv.org/abs/1205.0858). The recursion and binary testing identity are established mathematics, here integrated as an exact diagnostic rather than a relationship-specific novelty claim. No sample size or individual-person probabilities are justified by the synthetic examples.

## Reproduction and next gates

Run python -m unittest discover -s tests -p 'test_all_horizon.py' from the repository root. Tests use known rational examples, seeded finite model comparisons with exhaustive cutoff words, and exhaustive two-step policy trees. No participant data. The exact checker and TV search are Python, not Lean verified. CI must pass the exact branch head before calling AH01 machine-checked. No claim of general Python/Lean equivalence.

Next: verify rational linear algebra/certificate correspondence in Lean; prove finite-dimensional cutoff rather than merely cite it; encode the existing fixed-state/reporting-shift/overwrite rivals directly; add an independently calibrated observation anchor, practical distinguishability under calibration uncertainty and prospective sample-size design. Compare static and evolving models on held-out data when eligible. Keep the three manuscripts and existing release gates; consolidate around a mechanism discrimination paper. The engine should eventually consume typed models and checked certificates, not pretend to know private intentions. Integrate the Playground after the mathematics and synthetic checks are stable. Real empirical and deployment gates remain open.

## AH04: a concrete rival-mechanism anchor experiment

The [synthetic task reference](../simulations/transformation_anchor.py) instantiates a stable hidden task state with an action-dependent report and a rival action-overwrite mechanism. Both begin at zero. Ordinary actions 0 and 1 produce the same noisy report of the action in both worlds; only the overwrite model actually changes its latent state. The exact checker returns an all-horizon certificate for the ordinary alphabet, not just a finite example. An optional anchor action observes the actual task bit without changing it, with separately specified stationary symmetric accuracy q. Both models have the same ordinary reporting accuracy (3/4 by default). The observation interface, action feasibility and measurement assumptions are explicitly stipulated, not learned from people.

Predicted diagnostic table (exact rational targets checked in tests):

| Anchor accuracy q | Maximum TV at h=1 | h=2 | h=3 | h=4 |
| --- | --- | --- | --- | --- |
| 1/2 | 0 | 0 | 0 | 0 |
| 3/5 | 0 | 1/5 | 1/5 | 37/125 |
| 3/4 | 0 | 1/2 | 1/2 | 11/16 |
| 1 | 0 | 1 | 1 | 1 |

One ordinary write-to-one followed by an anchor gives a separating word when q>1/2. Without an informative anchor, even unbounded public adaptive questioning cannot separate these specified rivals. For the example, repeated independently noisy anchor observations improve the best achievable error only when enough observations accumulate. The maximum TV values are computed by the exact finite-policy recursion; the independent test expectations use the one- and three-observation binary sensor formula. For q=3/4, equal-prior minimum error at horizon four is 5/32, not zero. This is not an estimate of attraction, trust, actual human prediction, or advice to repeatedly test another person. The protocol must justify anchor accuracy, conditional independence, unchanged state under anchor, and scope-specific voluntary participation before any human interpretation.

Run `python -m simulations.transformation_anchor` for the exact certificate rank, distinguishing witnesses, TV and minimum error table; run `python -m unittest discover -s tests -p 'test_transformation_anchor.py'` for executable checks. The reference is Python, not a Lean-verified instantiation of the existing overwrite or recall model. Next research: formalize the matrix encoding, introduce calibrated gain intervals and anchor-induced state changes, and use the result to choose a narrow preregistered neutral-task experiment. No human data collected.
