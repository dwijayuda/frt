# FRT scientific reassessment V — Sequential resource restoration and history-resolved principal identification
Research-only, parent 2b45402862e26dcee9e1101066838265389baa4e, frozen formal reference SR4 acfabe12870058e8914c284a50d1da6953d6300e. CC BY 4.0, FRT contributors. No active SR5, accepted foundations, automation, canonical acceptance gates or later implementation changes. Candidate analytic derivations and independently executed synthetic checks; no new Lean theorems, human data, external review or novelty established.

## 1. Executive conclusion

Unlike the static triangle (VR5–VR8), here an earlier voluntary allocation actually changes later stock, local preferences/choices, grants and episode eligibility. A diagnostic competition regime and a restoration regime isolate a common no-early-receipt branch without requiring observation of the baseline counterfactual early-uptake type. This enables sharp dynamic principal-overlap/effect bounds and distinguishes restoration of physical resources from restoration of personal authorization. The result does not require fixed preferences across different realized histories, independent actors, forced participation or monotone baseline vs restoration uptake. It DOES require strong history-specific exclusion on the no-receipt branch and no anticipation of future restoration. Those assumptions are neither implied by consent nor established human behavior. We prove a complete support-lifting result for this restricted protocol, so the sharpness argument has a dynamic witness rather than only a marginal construction. Once finite response trees are projected, ordinary coupling and linear-fractional optimization suffice: no new general class of mathematics. A certified protocol-to-counterfactual constraint extraction layer remains the prospective FRT value.

## 2. Actual frozen source and evidence boundary

Read AGENTS.md, approved supplement, reassessment IV, actual accepted RelationshipEpisodes, Consent, ResourceAllocation, Controlled and Coevolution declarations at research parent. RelationshipEpisodes.history_closed_monotone and old_id_stays_stale preserve a particular episode ID's closure, not all later life projects. Consent.Authorization revoke_blocks, other_scope_does_not_restore and rejoin_requires_fresh_grant distinguish controls. ResourceAllocation.Book.Balanced, attempt_balanced, control_book_unchanged, runEvents_balanced and used_bound provide explicit stock accounting; no automatic refill or authorization. Coevolution.submitWithReaction and denied_reaction_frame permit separate local reaction when material attempt blocked; hence failed offers cannot universally be assumed inert. Controlled.joint_factor requires shared public policy, not private choice equality. Decentralized.LocalRealizable (reviewed previously) separates local observation policies. None establishes the new three-regime coupling. Need future actual adapter correspondence, after separately authorized stage. No attempt to prove that active SR5 is accepted or to run its implementation.

## 3. Dynamic protocol and weakest relevant assumptions (VR9)

Unit is a network (A,B,C) and a common hidden response type, not independent dyads. Fixed old resource window associated with an explicitly scoped old A-B episode: initial structural gate E in {0,1}, mass m. If E=0 old-window allocations are impossible in this particular protocol; not a universal effect of closure on independent third parties. Initial stock one. C has separate permission and individual choice to request early unit; controller also authorizes it. A/B later project needs current separate grants, own willingness, valid old episode and stock. No obligation to choose or cooperate. No fresh incarnation in target. At least one authorized participant can close old episode. Closure irreversible; grant changes by owner alone, separate from willingness. Conditional requests may be made before refill is resolved; execution checks current grants and can be declined. No policy uses inaccessible information; all participants know protocol terms relevant to informed authorization. No concealed material risks or interventions on someone's permission.

Three regimes, with positive assignment and exchangeability of the full network latent type (or other independently justified identification of each law):
- R0: no early C offer, stock stays 1.
- R1: offer C early unit; if C accepts with valid permission/availability, H=1, stock 0; no refill.
- R2: identical early policy as R1, then if H=1 replenish precisely one unit by authorized controller, after early response and any local grant/closure updates. No restoration of permissions or old incarnation. Later execution as in R0/R1.

Same initial E and same C early receipt H in R1 and R2 by common response seed and no anticipation of realized refill. R2 uses an adaptive resource decision based on H, not forced participation. Compare whole randomized opportunity regimes; no assumption of assignment exclusion when H=1. A/B can react differently to H=1 vs H=0, including changing willingness, own grant and closure; arbitrary dependence on private type. No preference stability or independence across people. If failed early offer changes later histories, or future policy announcements affect early uptake, assumptions fail. H=0 branch equality must be derived from explicit local information and state/measurement invariance, e.g. C's declined invitation is not delivered as an event to A/B, and has no other effect on the old project or outcome. Even a truthful, lawful invitation can have indirect effects; this is a restricted scientific model, not default practice.

Let D_j indicate executed later project, Y_j binary outcome if executed, and X_j=0 (not executed), 1 (executed, Y=0), 2 (executed, Y=1). No need to define Y when D=0. Let K=1 only if H=1 and old scope closed or either required grant is absent immediately before terminal execution, with no later change in the execution window; K=0 otherwise. K is a union, not a measure of lack of love. Distinguish actual recorded closure/revoke causes if permitted; K aggregate is sufficient here. K common for R1/R2 in this restricted decision-before-restoration protocol. If grants change in response to refill, only use K measured at actual R2 execution gate; common K comparison requires extra proof. H<=E, K<=H. At E=0 all X=0. At H=0, X0=X1=X2 (including common outcome law at individual latent type, not just equal means). At H=1, X1=0 by depletion; K=1 implies X2=0. Apart from these, X0,X2 on H=1 arbitrary in {0,1,2}. These are the weakest abstract support constraints used by VR9–11; specific physical, informational and behavioral protocol sufficient for them, not necessary. Outcome equality is stronger than receipt equality; use only receipt identity for receipt-only results.

Observed aggregate law: m=P(E), h=P(H), k=P(K), p_j=P(D_j), q_j=P(D_j=1,Y_j=1); H,K measured in early-offer arms, not baseline latent H. Under strong identities, no-H branches in early arms carry p1,q1 and H=1 branch carries p2-p1,q2-q1 in R2. Joint data on E/H/K/X in early arms and E/X0 in baseline are determined by these aggregates under stated support (H=1 implies E=1, K=1 implies X2=0, X1=0; E=0 all zero). Extra measured variables, e.g. separate gate reasons, individual requests, private signals, may restrict model further. Measurement must be authorized and exact; no imputation of missing private information. h common for R1/R2 testable at marginal level but no-anticipation pointwise stronger. No baseline H assignment inferred for any individual.

### Exact support and feasibility theorem
The projected response types (E,H,K,X0,X1,X2) are exactly 16:
1 closed prefix all-zero type; 3 open no-H types (common status x); 9 open H=1,K=0 types (arbitrary pair X0,X2); 3 open H=1,K=1 types (X2=0, X0 arbitrary). Necessity from support. Sufficiency: choose C permission/willingness to realize H given E; choose A/B own grant/willingness to realize X0 at no-H, choose branch-specific values to realize X2 if H=1,K=0, set own revoke or authorized old closure if K=1, and set binary branch outcome label if execution. In particular both X0 and X2 can be arbitrary on H=1,K=0 because different causal histories; choose B willing/granted and A's willingness to realize 0 vs positive, outcome bit arbitrary for positive. Do not require grants recreated after closure; K=1 prevents execution. At E=0 old window permanently invalid. Arbitrary mixtures of these complete deterministic types permitted, including correlated preferences/grants and seeds.

Define A=p0-p1, B=p2-p1, a=q0-q1, b=q2-q1 (A and B in equations are masses, not actor names). Exact marginal feasibility iff
0<=m<=1; 0<=h<=m; 0<=k<=h;
0<=p1<=m-h; 0<=q1<=p1;
0<=A<=h; 0<=B<=h-k; 0<=a<=A; 0<=b<=B.
Necessity immediate by partition. Sufficiency: choose closed mass 1-m, open/no-H mass m-h with common positive statuses masses q1 and p1-q1 and no execution mass m-h-p1; within H=1 choose arbitrary coupling of baseline status masses (h-A,A-a,a) and restored status masses (h-B,B-b,b); choose K mass k from restored nonexecution mass h-B. This yields a saturated type distribution and via witness construction an actual dynamic toy protocol. Nonnegative feasible, no extra independence. Invalid observations reject model constraints, not relationship validity. K adds a testable capacity constraint but does NOT further tighten overlap once B observed (can choose K arbitrarily among X2=0). Important negative result: recording gate prevalence alone not additional principal identification without cross-regime correlation restrictions.

VR9 corollaries if h>0:
P(D0=1 | H=1)=A/h, P(D2=1 | H=1)=B/h;
E[D2-D0 | H=1]=(B-A)/h.
Analogous joint success indicators have means a/h,b/h (define indicator of success AND receipt, not Y at nonreceipt). These identify principal-stratum regime effects on receipt/success events despite H not observed in baseline. R2-vs-R1 overall receipt effect p2-p1=B; in H=1 stratum B/h. K mass k rules out execution even with refill; residual h-k-B nonexecuted without recorded gate (here due willingness, because other feasibility complete). This last attribution fails with unmodeled feasibility, missing data or post-refill controls. Effect is of replenishment regime, not psychological effect or forced contact effect. To call it purely mechanical requires equal request/grant/other feasible histories across R1/R2 up to execution; the toy supplies this, but weakest support alone does not. No automatic permission restoration.

## 4. VR10 — Sharp dynamic overlap and principal-effect bounds

Target s=P(D0=D2=1), theta=E[Y2-Y0 | D0=D2=1], when s>0. It compares the same later project under two offering regimes, not comparing outcomes of different winners; actual study still needs a common outcome scale and authorized records. Define u=P(H=1,D0=D2=1). H=0 contributes exactly p1 to overlap and zero to outcome difference. Within H=1 apply Frechet bounds:
u_L=max(0,A+B-h), u_U=min(A,B), s=p1+u.
Sharp: four participation cell masses u,A-u,B-u,h-A-B+u nonnegative; K fits in X2=0 cells, regardless of their X0 statuses. As in VR3, r0 and r2 success masses in H=1 both-execution cell lie in [max(0,a-A+u),min(a,u)] and [max(0,b-B+u),min(b,u)] independently. Hence the sharp numerator interval is
N_L(u)=max(0,b-B+u)-min(a,u),
N_U(u)=min(b,u)-max(0,a-A+u).
Bounds on theta at fixed u are N_L(u)/(p1+u) and N_U(u)/(p1+u). Construct successes on both and one-only strata, couple both binary labels arbitrarily, choose K among X2=0, and lift to dynamic types by VR9. This gives exact attainability, not merely valid inequalities. Optimize over u in [u_L,u_U] with p1+u>0. Each numerator is affine between its breakpoints; ratio of affine functions with positive denominator is monotone or constant on each segment (derivative sign constant). Thus evaluate endpoints and in-range breakpoints a,B-b,b,A-a. If p1=0 and u_L=0, consider right limit and undefined zero-overlap separately; the numerators vanish at u=0 so ratio constant on first positive affine segment. If u_U=p1=0 target entirely undefined. If some defined and undefined models coexist report both, not one unconditional point effect. Attained endpoints with positive denominator; interval filled by continuous mixing (positive-denominator feasible mixtures connected). Integer equal-mass checks use discrete attained ratios, not an assertion every real point exists on that grid.

Example m=.9,h=.5,k=.1,p0=p2=.6,p1=.2,q0=.2,q1=.1,q2=.5. Then A=B=.4,a=.1,b=.4; u in [.3,.4], s in [.5,.6]. At u=.3 numerator [.2,.3], ratio [.4,.6]; at u=.4 numerator [.3,.3], ratio {.5}; breakpoint evaluation yields sharp theta in [.4,.6]. Ordinary VR3 with m=1 and only p0,p2,q0,q2 gives s [.2,.6], theta [-.5,1]. Shared eligibility m=.9 alone gives s [.3,.6], theta [0,1]. Strict separation from static marginal models; no triangle/parity restriction needed. Both extreme witnesses in fixture ten equally weighted networks. At h=.7 with all other example marginals same (including k=.1), common branch p1=.2 still feasible, u [.1,.4], theta [0,.6] (verify formula); terminal marginals alone cannot tell which bound. Dynamic history measurements genuinely add information.

VR11 counterexample/necessity. Remove X0=X1 at H=0, retaining no refill effects without H, depletion, closure and grants. Same observed law in all regimes for example (baseline E/X0, early E/H/K/X): ten-type witness in fixture has actual overlap .3, numerator 0, theta=0. A/B can react directly to the declined early offer when they learn of it; implement context-specific policies in that branch, never override grant/stock. Thus pointwise common-branch restriction materially matters. Equal local outcomes under R1 and R2 on H=0 insufficient to equate baseline. Refill announcement can also affect C's early choice: if H differs across R1/R2, diagnostic subtraction invalid. Stock replenishment may coexist with permanent old closure, so R2 cannot be treated as D=1 for everyone H=1. Distinguish physical insufficiency vs grant denial vs refusal; absent receipts cannot establish reasons. Further counterexample to receipt-only equality implying outcome equality: all executed common-branch outcomes might change after notice without changing D. With p1=.4,h=.2,A=B=0,q1=q2=.2,q0=.4, receipt identities hold but strong outcome-equality feasibility rejects; outcome bounds cannot reuse q1 subtraction from q0. Identical receipt histories with different preference-change mechanisms also possible: A chooses to continue or withdraw due to an updated valuation, or due to unchanged valuation but changed opportunity expectation; if both yield same choice/grant/outcome records no latent transformation is identified. Toy branch willingness is a decision variable not measured preference. To identify actual preference transformation use a separate anchored behavioral profile (FRT CF and prior reassessment), not this result.

## 5. Dynamic-to-static reduction and prospective certified bridge (VR12)

For finite horizon, finite opportunity/record alphabet and finitely many deterministic tables for local actions and state transitions, a complete latent type specifies initial state, local policy responses on every admissible local history, environment seed/transition map and any measurement table. Evaluate each offering regime to terminal history and project to target and allowed records. Any common mixture over valid tables yields a distribution of response vectors; any such distribution over the image lifts by choosing one representative per projected type and assigning its mass. This is an exact finite reduction ONLY for saturated mixtures and targets/measurements constant on projection fibers; independent noise or common parametric structure can be lost by arbitrary mixtures. Proof by finite pushforward and witness selection; dynamic evaluation by induction on event order, no novel general theorem. For VR9 explicit representative construction avoids searching all tables; 16 support types replace 16,384 encoded bit types. For arbitrary protocols do not assume local histories can be stitched from projected pairwise compatibility. If observations differ, policy equality cannot be imposed simply from equal physical state; if shared prefix same actual state but regime is announced differently, no-anticipation fails. If private permissions change after proposal, revalidate at actual execution; local decision may be None. Exact witness lifting is the real bridge obligation: soundness of derived inequalities plus completeness for declared target, not general efficient solver or proof of empirical assumptions.

For multistage future profile, use a prefix tree of admissible offers and local information cells, explicit irreversible watermark, per-owner scoped permission states, resource accounting and event-owned transitions; separate the choice variables shared across histories from outcome variables downstream. A candidate certificate should prove (i) reachable-history soundness, (ii) actor decision consistency on information cells including private seed, (iii) authorized transition preservation, (iv) exact observable law pushforward, (v) representative lifting or certified outer approximation, (vi) denominator positivity/undefined cases and (vii) objective witness/dual. Partial projections can safely forget fields only when constraints and target/observation factorization preserve them. Need actual integrated Lean correspondence in future authorization. A generic finite model can encode all of this in standard discrete causal models, so the new claim must be a verified extraction/compositional method, not that dynamic causality or finite mixtures were unknown.

## 6. Targeted primary literature and novelty audit

Access date 2026-12-10 (session date). Read Abramsky et al PMC HTML definitions and Prop 4.1, §§5,7,8 excerpts (lines 299–320, 368–369, 425–447, 489–509); Finkelstein/Shpitser PMC HTML introduction, IV partition argument, cross-world implication Proposition 2 and limitations; Ohnishi arXiv HTML abstract/introduction and cited proof passages. Other sources via publisher/institutional abstracts and indexed passages. Direct PMC Frangakis 2004 and Duarte 2024 HTML returned browser challenge, publisher Duarte find inaccessible; not full-text review. No PDF directly analyzed. No empirical data analyzed.

- Abramsky, Barbosa & Searle (2024), Combining contextuality and causality: a game semantics approach, https://pmc.ncbi.nlm.nih.gov/articles/PMC10822710/ : histories, deterministic total strategies, enabling and restriction, global extension polytope, adaptive experimenter strategies. Prop 4.1 ties responses to minimal enabling histories while allowing different incomparable pasts. §7 already establishes examples where compatible restricted strategies have no total global completion. VR12 finite global compatibility is not new. Caution: their monotone enabling/down-closed unordered measurement histories are not literally irreversible resource/permission updates; a time-indexed offer-or-blocked/no-execution record can encode a total response without allowing a forbidden action, but do not assert full presheaf embedding/restriction preservation until proved. FRT explicit normative scopes and causal outcomes may justify a narrower restricted type set. Need compare exact reduction, not assume replacement.
- Finkelstein & Shpitser (2020), Deriving Bounds and Inequality Constraints Using Logical Relations Among Counterfactuals, https://pmc.ncbi.nlm.nih.gov/articles/PMC7720862/ and https://proceedings.mlr.press/v124/finkelstein20a.html : closest theorem-method comparator. Cross-world implications and partitioning already derive causal bounds from identified events; their IV example partitions with known branch and unknown conjunctions, closely analogous to VR10. Their discussion leaves general sharpness characterization open; our example gives explicit saturation for a small protocol, not a solution of that open general problem. VR9–10 are a new worked example in FRT, not established novel method.
- Frangakis & Rubin (2002), Principal Stratification in Causal Inference, https://doi.org/10.1111/j.0006-341X.2002.00021.x; Frangakis et al (2004), Methodology for Evaluating a Partially Controlled Longitudinal Treatment Using Principal Stratification, https://doi.org/10.1198/016214504000000232 : primary abstracts/indexed paper. Longitudinal factors only partly controlled, exposure and follow-up may interact. VR9 principal estimand and dynamic uptake are established. H=1 defined by potential receipt rather than conditioning naïvely on observed participants; explicit regime comparison.
- Duarte, Finkelstein, Knox, Mummolo & Shpitser (2024), An Automated Approach to Causal Inference in Discrete Settings, https://doi.org/10.1080/01621459.2023.2216909 : abstract/indexed text. General discrete causal programs already yield sharp bounds using optimization. VR12 saturated type LP and VR10 piecewise fractional optimization can be expressed in existing frameworks. Need assess additional value of proof-producing guard extraction, no duplicate optimizer.
- Murphy (2003), Optimal Dynamic Treatment Regimes, https://doi.org/10.1111/1467-9868.00389 ; Chakraborty & Murphy (2014), Dynamic Treatment Regimes, https://pmc.ncbi.nlm.nih.gov/articles/PMC4231831/ : history-dependent policies and sequential randomized designs are established. VR9 identifies laws by explicit regime randomization; not a new g-formula or policy optimizer; adaptive offering not coercive treatment. If sequential assignment used instead, prove consistency, sequential exchangeability and support for opportunity policies, no forcing actual choice. 
- Stensrud et al (2020/2021), Separable Effects for Causal Inference in the Presence of Competing Events, https://doi.org/10.1080/01621459.2020.1765783 ; generalized theory https://pmc.ncbi.nlm.nih.gov/articles/PMC8536652/ : abstract/indexed HTML. Separating intervention components and competing events with longitudinal identification conditions already developed. Our restoration component manipulates a real resource, not hypothetical re-consent; no claim of separable path-specific effect without appropriate component assumptions. Analogy is mathematical only, not equating closure with clinical death.
- Ohnishi (9 October 2026), Sharp bounds for population and principal effects under latent sequential ignorability, https://arxiv.org/abs/2610.14330 : preprint, not confirmed peer reviewed; actual HTML abstract/introduction and proof excerpts. Particularly recent close competitor: two periods, latent potential intermediate response profile, sharp principal and population bounds; distinguishes interior vs endpoint optimization under latent assignment mechanisms. VR10's simple breakpoint result uses different explicit opportunity randomization, support equalities and free mixtures, not the preprint's latent confounding model; do not imply it solves the same harder task. Search did not establish theorem-specific uniqueness.
- Imai, Jiang & Malani (2021), Causal Inference With Interference and Noncompliance in Two-Stage Randomized Experiments, https://doi.org/10.1080/01621459.2020.1775612 (prior pass): prior art for combined uptake/interference; network is unit here, C's consumption affects later A/B feasible resource. No general network interference identification theorem.

Verdict: additional mathematical value over the previous FRT static example = genuinely sequential state/decision dynamics, exact projected response support, sharp overlap/effect bounds that exploit observed history and an intervention restoring stock but not consent, and explicit counterexample to history invariance. At the level of general mathematical methods, these reduce to known cross-world implications, principal stratification, finite mixture/coupling and linear-fractional programming. No credible claim of fundamentally original general causal theorem. Potential formal-methods contribution: certified extraction of valid logical constraints and sharp witnesses from typed, guarded autonomous protocols, particularly nonmonotone availability. Need theorem-specific prior-art audit of verified causal inference, event structures and compositional semantics. If proof-producing translation is routine, describe FRT as verified synthesis and scientific modeling language rather than inventing novelty.

## 7. Reproducible exact evidence

Research fixture node research/FRT-VRI-V-EXACT-CHECKS.js. Executed same check function before committing, all assertions passed. Independent toy transition evaluation and abstract projected support construction, then enumeration of all integer population count tables, not actual FRT Lean parity. Finite counts:
{
  "latentTypes": 16384,
  "executions": 49152,
  "closedCompetitionExecutions": 9216,
  "changedStatusTypes": 186,
  "projectedTypes": 16,
  "tables": 20349,
  "classes": 9867,
  "overlapChecks": 9867,
  "numChecks": 13091,
  "ratioChecks": 8649,
  "feasChecks": 282340,
  "worked": {
    "low": [
      9,
      5,
      1,
      6,
      2,
      6,
      2,
      1,
      5,
      3,
      2
    ],
    "high": [
      9,
      5,
      1,
      6,
      2,
      6,
      2,
      1,
      5,
      3,
      3
    ],
    "mutant": [
      9,
      5,
      1,
      6,
      2,
      6,
      2,
      1,
      5,
      2,
      0
    ],
    "ex": [
      {
        "u": 3,
        "s": 5,
        "num": [
          2,
          3
        ]
      },
      {
        "u": 4,
        "s": 6,
        "num": [
          3,
          3
        ]
      }
    ]
  }
}
Counts: 14 bits encode E,C grant/will, H-induced closure, two individual grants and two willingness bits for each H=0/1, two outcome labels. All 16,384 masks each 3 regimes. Gate and resource balance every execution; no restoration of closure, common branch identities; exact set of 16 projected rows. For n=0..5 equally weighted type counts, enumerate all compositions over 16 rows, test all attainable signatures, every u integer and numerator interval, exact ratio extrema via integer cross-multiplication and breakpoints (first positive grid point if zero denominator). For n=0..3 exhaust all nine-coordinate marginal count signatures, including incompatible ones. Two endpoint and one relaxed counterexample witness with ten equally weighted units. Mutation witness is an abstract population, with constructive context-dependent policy explanation, not a second runtime implementation. No optimizer dependency, no Lean build, no inherited CI claimed. No human data, no actual SR5 adapter, no external independent reviewer.

## 8. Next research gate

Stop current research-only pass. Next worthwhile research: a theorem-specific comparison of certified causal constraint extraction vs causal contextuality/structural causal response types and existing mechanized causal inference; or dynamic policy nonanticipation and measurement sensitivity with exact finite counterexamples. Avoid indefinitely generating variants of saturated coupling formulas. For future authorized consolidation require exact accepted SR5 state, actual guard/ledger correspondence, information-cell and privacy boundary, witness lifting, attainable vs outer sets, empirical falsifiability and clear prior-art baseline. Do not adopt new mandatory gates or start SR5-C/SR6 from this branch.


## Research pass VI
See [certified extraction, joint response witnesses and causal-library reuse](FRT-SCIENTIFIC-REASSESSMENT-VI.md) and [exact research-only checks](FRT-VRI-VI-EXACT-CHECKS.js). Causalean (2026) and verified causal/refinement/LP prior art materially narrow novelty. VR13–16 specify a finite shared-cell compiler, joint distribution lifting, integer causal-bound certificates and exact independent support/replay checks. Recommend verified synthesis with an open domain-specific extraction program, not generic new causal mathematics. No active or accepted implementation modified.
