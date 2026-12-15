# Reproducing the adult care scheduling comparison

## Assumptions and scope

RB55 interprets four existing CI06 scheduling fixture rows as a one-window comparison among four fictional adults. The engine consumes one credit from each participant in an accepted offer and requires both to be active with current grants for that offer. Here the credits encode the stipulated time constraint. Marta is 0, Arif is 1, Nila is 2 and Alex is 3. The offer indices are 0 for the Marta–Arif ride, 1 for the Marta–Nila ride and 2 for Arif's supply pickup with Alex. All begin with one credit. The queue order is supplied as input to the allocation rule. It represents which offer is tried first and supplies no moral priority on its own.

The Lean fixture uses abstract window 0. The allowed snapshot has grants from both endpoints of all three offers. In the withdrawal rows it removes Nila's grant for offer 1. In the exit row Marta is absent from the roster of active participants. The grants for Arif and Alex's pickup still hold. The output is a plan under the stated snapshot. It leaves unmeasured whether a ride happens, meets a need, or changes anyone's welfare. [CI06 and source](../docs/THEOREMS.md#integrated-communication) · [Original fixture](../tests/CommunicationRelease.lean)

## Replay the four records

| Lean fixture order | Leave | Withdraw | Accepted pairs | Remaining credits |
| --- | --- | --- | --- | --- |
| `[0,1,2]` | false | true | `[[0,1]]` | `[0,0,1,1]` |
| `[2,0,1]` | false | true | `[[1,3]]` | `[1,0,1,0]` |
| `[2,0,1]` | false | false | `[[1,3],[0,2]]` | `[0,0,0,0]` |
| `[2,0,1]` | true | false | `[[1,3]]` | `[1,0,1,0]` |

From the repository root, run the Lean exporter and the existing Python cross-check.

```sh
lake build &&
fixture="$(
  lake env lean --run \
    tests/CommunicationRelease.lean
)" &&
test -n "$fixture" &&
FRT_COMMUNICATION_RELEASE_FIXTURES=\
"$fixture" python -m unittest \
  discover -s tests \
  -p test_communication_release.py
```

The test compares the complete selected schedules and remaining credits for all eighteen fixture rows. RB55 uses four rows of that same comparison. Its duplicate observed allocation in the withdrawal and exit conditions supplies a public example of why the accepted pairs alone do not identify which participation constraint applied. [Reader case](../docs/CARE-CHOICE-AND-COMPETING-DUTIES.md#a-backup-changes-the-available-plan) · [Existing Python comparison](../tests/test_communication_release.py)
