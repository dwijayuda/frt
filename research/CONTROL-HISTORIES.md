# Finite robust planning with exogenous authorization histories

CH01–CH04 verified at 9d25208 by [CI 47597220658](https://github.com/dwijayuda/frt/actions/runs/47597220658): 66 Lake jobs, 516 audited theorem declarations including helpers, 18 Python tests, both archived grids, all prior Lean executable suites and the new control-history suite. The fixture reports unchanged=true, unrelated=true, withdrawal=[false,false,false,false], ready=true, already_done=true. Two unnecessary equality assumptions were removed without weakening verification. Builds on the verified bounded stopping solver.

## Temporal order

At each round, the policy reads an observation of the current session. If it chooses a proposed action, the action must be currently allowed in all surviving modeled sessions. The action executes, then an exogenous owner-checked control history from a declared finite list occurs (or no control event), then a new observation is obtained. For possible changes before the first observation, expand the initial worlds with controlAlternatives before calling the solver. For unexpected events after observation but before execution, recheck actual permission atomically at execution, as in the BS03 theorem.

The read projection is explicit and may expose only legitimately available records, not arbitrary private information. All listed schedules are alternatives at each round; they are not assigned probabilities. Including a sequence assumes it is possible, not likely. The list is not a claim to exhaust real-world events. Authenticated identity and voluntariness remain external assumptions. Exogenous control events change the authorization ledger only; real refusals may also affect preferences, feelings or relational state, which requires a richer model.

## Verified results

| ID | Result |
|---|---|
| CH01 | Applying owner-checked control histories leaves the world unchanged; the alternative list always includes no change. |
| CH02 | Exact finite bounded search and executable policy extraction, sound and complete for the specified ControlViable/RobustControl semantics and exhaustive action list. Every declared control branch and its resulting observation cell must succeed. |
| CH03 | An admissible session with unmet goal and all candidate actions blocked excludes guaranteed goal attainment in that cell. This is not a reason to override withdrawal. |
| CH04 | Concrete two-step task is guaranteed with no controls or an unrelated grant, but not when a required participant may withdraw after the first step. A one-step goal that is completed before a subsequent withdrawal remains a completed task, not renewed future permission. |

The search is established finite AND/OR planning over nondeterministic belief states specialized to the normative relational kernel. See the IJCAI prior work cited in FINITE-HORIZON.md. No general novelty, psychological validity or probability guarantee is claimed. No real-person data. Reproduce with lake env lean --run tests/ControlGame.lean. The complete model includes only the supplied finite action enumeration, observation function and possible-world/control lists.
