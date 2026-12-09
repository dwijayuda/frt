"""Independent six-role separation oracle. No FRT implementation imports."""
import csv
import itertools
import sys
from collections import Counter

HEADER = "roles,flags,actor,variant,scope,allowed,diagnostic,receipts,seenA,seenB,seenC,seenD".split(",")

def expected():
    # Order is the exporter protocol. Each Boolean is a separate role or permission.
    for roles, flags, actor, variant, scope in itertools.product(
        range(64), range(32), (0, 2, 3, 4), range(4), (0, 1)
    ):
        stakeholder, participant, controller, institution, initiator, observer = (
            bool(roles & (1 << i)) for i in range(6)
        )
        grant, willing, resource_ok, institution_ok, feasible = (
            bool(flags & (1 << i)) for i in range(5)
        )
        required = {0, 1} | ({2} if participant else set())
        claim = required.copy()
        if variant == 1:
            claim.discard(1)
        elif variant == 2:
            claim.symmetric_difference_update({2})
        elif variant == 3:
            claim.add(3)
        allowed_initiators = {0} | ({2} if initiator else set())
        if claim != required or scope != 1:
            code = 1
        elif actor not in allowed_initiators:
            code = 2
        elif not feasible:
            code = 3
        elif controller and not resource_ok:
            code = 4
        elif institution and not institution_ok:
            code = 5
        elif participant and not grant:
            code = 6
        elif participant and not willing:
            code = 7
        else:
            code = 0
        ok = code == 0
        # Stakeholder status deliberately appears in no gate. Observer is
        # independent of participation, authority, initiation and disapproval.
        yield tuple(str(x).lower() for x in (
            roles, flags, actor, variant, scope, ok, code, int(ok),
            ok, False, ok and observer, False
        ))

def main(path):
    counts = Counter()
    total = 0
    with open(path, newline="", encoding="utf-8") as stream:
        rows = csv.reader(stream)
        assert next(rows) == HEADER, "wrong fixture schema"
        for line, (actual, wanted) in enumerate(itertools.zip_longest(rows, expected()), 2):
            assert actual is not None and wanted is not None and tuple(actual) == wanted, (
                f"line {line}: {actual} != {wanted}"
            )
            total += 1
            counts[int(actual[6])] += 1
    assert total == 65536, total
    assert set(counts) == set(range(8)), counts
    print(f"SR1 independent six-role parity: {total} rows; diagnostics {sorted(counts.items())}")

if __name__ == "__main__":
    main(sys.argv[1])
