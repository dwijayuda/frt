# Constructive one-step synthesis

UP01 establishes policy existence using classical choice. US01–US03 replace that existence argument with a finite executable search for a specified observation projection, candidate worlds, candidate actions, and Boolean goal.

- US01: selectFirst returns a candidate satisfying its test; it returns some candidate whenever a witness exists in the list.
- US02: worksForCell is true iff the action is authorized, feasible, willingly accepted and achieves the goal in every listed world in the observation cell. synthesizeCell is sound and complete for candidates in the action list.
- US03: canSynthesize is true iff a uniform one-step policy exists for the listed nonempty model class, assuming the action list is complete. Soundness does not require completeness; an incomplete action list may miss a valid policy. Empty worlds and empty actions do not establish success. Duplicate worlds are harmless. An unreachable cell can return an arbitrary listed candidate; the global test only checks inhabited cells and the actual guard still applies.

This is an executable, verified finite search, not a novel general algorithm for partially observable games. It tests the declared possible-world model, not the real world. A complete list of hypothetical worlds is an assumption, and the goal need not be a scientifically validated measure. Candidate order affects which successful action is selected, not whether a witness exists. The algorithm does not rank people or optimize interpersonal outcomes. Future work: finite-horizon synthesis, explicit exogenous control events, stochastic dynamics, robust abstention and a separate option for ending an interaction. Consult the precedents in OBSERVATION-POLICIES.md.

Run lake build, lake env lean tests/Audit.lean, lake env lean --run tests/Synthesis.lean. Initial CI pending. The JSON can support a future Playground lesson.
