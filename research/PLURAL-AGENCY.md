# Moral disagreement, agency, and knowledge of love

This increment starts at the [integrated CF04–CF05 checkpoint](https://github.com/dwijayuda/frt/pull/12). It studies reasons, available actions and competing accounts directly. The [philosophical companion](../paper/love-agency-in-practice.md) develops the parallel inquiries into love, virtue, flourishing and Lang's interpretation.

## A history with several legitimate questions

FRT already represents a history, the agent's record of it, the available actions, current grants and commitments. A candidate ethical perspective can use facts about a particular history and supply one of several distinct objects.

- A scoped constraint determines whether an action may enter deliberation. For actions that require another person's voluntary participation, use the existing authorization boundary. A reason to act cannot provide someone else's authorization. Physical availability, a known grant and moral permission each need their own premises.
- A qualitative judgment gives a reason to rank action A ahead of B in the current circumstances. It names the comparison and its source. An empty public record of a judgment can mean no comparison was offered. The model does not infer indifference or select a doctrine from such an absence.
- A standpoint on love supplies a predicate of a directed history, perhaps requiring concern for the person's good, valuing a shared relationship, recognition, or a temporally sustained practice. These are candidate interpretations. Publicly visible acts, the actor's belief about the person's needs and the person's own ends are distinct components of the history.
- An agency account can ask which alternatives were open, whose reasons guided the action, what the actor could reasonably foresee, and whether an effective veto or coercion existed. These premises may come apart. Causal involvement alone supplies no responsibility judgment.

For a fixed history and menu, each considered view contributes its stated pairwise priorities. FRT can obtain a menu from `RelationalKernel.allowed` or supply a separate explicit feasibility predicate. A strict edge is included only when both endpoints are eligible. Longer chains therefore keep every intermediate action in that same menu. Under factual uncertainty, an application can intersect eligible menus across a **nonempty** information fiber and recheck permission at execution. That is an explicitly cautious policy choice. Combining factual uncertainty and normative disagreement in one index is useful only if their provenance remains distinguishable. See the [guarded kernel](../FRT/Research/Unified.lean) and [information semantics](../FRT/Epistemic/Knowledge.lean).

## Results and counterexamples

**PA01. Preserving all cited priorities.** A strict transitive ranking can retain every edge exactly when there is no nonempty directed cycle. Every ranking that retains the edges also retains their transitive consequences, so a cycle requires a self-comparison. In the other direction the relation of reachability by a nonempty chain is already a strict partial order when no cycle exists. The result needs neither finiteness nor completeness. The premise treats the cited judgments as comparisons to be preserved rather than as weights to average. Direct priorities can be individually consistent and have no pair of direct reversals while failing this joint test.

**PA02. Retaining alternatives under disagreement.** Say A dominates B under this diagnostic if there is a chain from A to B and no return chain. This relation is transitive and irreflexive. Every nonempty finite eligible menu contains an action with no incoming domination. The retained actions are the source components of the condensed directed graph, with isolated actions included. An acyclic menu retains exactly the actions with no incoming edge. This supplies a set for further deliberation, with no endorsement of every retained action, tie-breaker or obligation to execute one. Within a component, conflicting chains remain visible in the input. A self-comparison remains a conflict under PA01 even when it cannot dominate itself under PA02. The empty menu gives an empty retained set.

**Library counterexample.** A resident can offer an in-person repair conversation, keep an existing promise or take an urgent library shift. Three stipulated comparisons give repair priority over the promise, the promise priority over the shift, and the shift priority over repair. Each source contributes a single comparison, and no pair is directly reversed. Together they form a cycle. All three remain for deliberation under PA02. The recipient then revokes their permission for the meeting. The Lean example uses FRT's actual authorization ledger, which removes repair at both endpoints of every comparison. Keeping the promise is the only retained option under the same remaining comparisons. The changed result establishes a menu effect. It provides no evidence of a change in virtue or any moral right to initiate the conversation. Existing duties to repair might motivate alternative acts within other scopes.

**PA03. Knowing under an account and across accounts.** Hold the considered interpretations fixed across admissible factual histories. Give the agent the same factual record in each interpretation. The cross-account claim requires a nonempty set of interpretations and knowledge of that claim under each. As in the base model, factivity also requires an admissible actual history. With factual completeness, a claim known under one account can still fail across accounts. In the finite witness, a person treats a stranger's good as mattering in itself, with no prior relationship. The record fully exposes the two relevant facts. One task predicate requires concern and the other also requires shared history. The latter can deny the classification even with all the stipulated facts known. These schematic tests isolate the role of shared history and make no attribution of an exact definition to any author. The theorem assumes a product of facts and interpretations. If the available interpretations depend on factual histories, apply the general FRT observation-fiber semantics to their joint admissibility relation.

## RB57. Memorial custom and current permission

This comparison reuses the PA01–PA02 diagnostic. The initial menu is `share-story`, `general-thanks`, and `postpone`. The continuity comparison places the story ahead of thanks. The acknowledgement comparison places thanks ahead of postponing. The discretion comparison places postponing ahead of the story. The first two records each include acknowledgement and a different additional comparison. The third includes all three comparisons. The fourth uses the same inputs as the third except that current permission for the personal story has been withdrawn, so the supplied menu omits it.

Here a retained option has no strictly one-way incoming chain. A cycle can retain several options. The fixture tests the diagnostic with a supplied permission state. It executes no authorization events and supplies no ranking of traditions, account of moral authority, or claim about behaviour in real memorials. See the [worked reader comparison](../docs/CUSTOMS-AND-PERSONAL-BOUNDARIES.md#compare-reasons-and-current-permission).

```sh
python -m simulations.plural_agency \
  --memorial &&
python -m unittest discover \
  -s tests \
  -p test_plural_agency.py
```

## Adversarial evaluation and practical scope

The priority rule gives any included strict assertion enough force to enter a chain. Repeated attestations add no edges, but one poorly supported judgment can induce a new cycle and expand the retained set. Weighting agents, revising precedences, discharging an obligation, or distinguishing exceptional cases would be different rules. A reason involving an infeasible act can matter in real deliberation. The declared rule discards the act as a bridge, so judgments about available substitutes must enter as their own comparisons. Excluding an option can also change how evaluators assess the remaining options. The fixture deliberately freezes those assessments, then varies the menu alone.

The interpretations in PA03 record the scope of a cross-account claim. An individual may know which concept they endorse and draw a conclusion conditional on it. In a history where they learn something about another person's reasons, that factual disclosure changes the observation fiber. It affects a different source of uncertainty from revising the declared definition.

The closure and source-component facts are standard graph and order arguments. The FRT contribution is a machine-checked composition of qualitative conflicts, a revocable eligibility example and an explicit observation model for alternative interpretations. Ross's distinction between prima facie duties and the duty in the circumstances motivates separating reasons and all-things-considered judgments. The example stipulates pairwise strict judgments and imposes no Rossian priority. MacAskill, Bykvist and Ord develop richer approaches using credence and choiceworthiness. Our diagnostic asks a narrower question about preserving comparisons without assuming a common scale. [Ross, *The Right and the Good*, chapter II](https://grattoncourses.wordpress.com/wp-content/uploads/2012/08/w-d-ross-22objective-prima-facie-duties22.pdf) · [MacAskill, Bykvist and Ord, *Moral Uncertainty*](https://academic.oup.com/book/31934)

## Tests of explanatory relevance

1. **Normative menu reasoning.** Present the same fictional conflict with or without the relevant person's permission, keeping the remaining options and stated reasons fixed. Ask people to draw which comparisons still apply and explain why. Keep verdicts about permission, responsibility and the preferred option as distinct outcomes. Predeclare a rival based on a fixed action ranking and one that re-evaluates priorities when the menu changes. Participants can disagree with the proposed chain rule. That disagreement is interpretable data about the task, not failure to reach a socially preferred answer.
2. **Knowledge and charged terms.** Randomize whether vignettes state only behavior, disclose relevant reasons and history, or additionally stipulate a definition. Ask for separate factual answers and whether a claim follows under the stipulated definition. Include unknown motives, a changed preference and a justified refusal. PA03 predicts disagreement can persist with shared facts if people use different criteria. It makes no empirical prediction about which criterion any population adopts.
3. **Freedom and attribution.** Hold the outcome fixed in fictional vignettes. Vary whether a dormant controller would have blocked a different choice, and whether the controller actually intervened. Elicit judgments about alternatives, authorship, foreseeability and responsibility separately. This discriminates some alternative-possibilities and actual-sequence intuitions. No manipulation of a real person's freedom is necessary.

The empirical designs use voluntary tasks or vignettes with explicit measures and controlled comparisons. No participant data or established psychological effects enter the verified results.

## Parallel research priorities

| Direction | Next model comparison | What would count against it |
|---|---|---|
| Love across change | Fix directed concern and let the recipient's ends and scope change. Compare continuing a particular practice, changing it in response to the person, and withdrawing action while retaining concern. | A proposed criterion that classifies persistence as love even when it ignores a current refusal needs revision. A criterion that separates no transformed histories or permits every history adds little explanation. |
| Freedom and responsibility | In one transition system vary alternatives, dormant intervention, actually controlling influence, knowledge of consequences and opportunities for repair. Test premise sets for accountability under each explicitly adopted account. | An inference from causation or from the existence of two actions alone fails on cases with compulsion, deception, lack of relevant competence or irrelevant alternatives. |
| Virtue formation and transfer | Compare exposure, deliberate practice, change in available opportunities, and change in interpretation. Require delayed prediction on a different task or person with comparable feasible options. | Familiarity-only changes and benefits confined to a trained display support rivals to a general capacity change. |
| Flourishing and purpose | Represent independently valued projects, capability sets, achieved activities, other people's claims, and constraints on safe exit in the existing history model. Compare reachable life paths before and after opportunities or commitments change. | A single aggregate that treats romantic attainment as compensation for lost safety or reduced options prejudges the contested account of flourishing. |
| Lang and comparative theology | Compare scriptural passages, competing exegeses and philosophical theodicies on knowledge, choice, mercy, adversity and the scope of a person's ultimate good. Preserve the secular world model as a common substrate. | Developmental evidence can bear on a task effect. It cannot warrant a general necessity claim about suffering or establish the theological purpose of human life. |

## Verification

```sh
lake build &&
lake env lean tests/Audit.lean &&
lake env lean --run \
  tests/PluralAgency.lean &&
python -m unittest discover \
  -s tests \
  -p test_plural_agency.py &&
python -m \
  simulations.plural_agency
```

The Lean examples check a cycle with no direct reversal, the actual guarded refusal, a resulting strict extension and disagreement under a complete factual record. Python tests evaluate all 512 directed priority graphs on three labeled actions, including self-edges, across all eight possible menus. They compare extension existence by enumerating strict transitive orders and compare retained actions by enumerating simple paths between distinct endpoints. The Python procedure is an independently tested finite reference. The proof covers the abstract relations and claims no executable correspondence for the Python code.
