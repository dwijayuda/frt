"""SR1 independent finite oracle; no FRT implementation imports.

Compare the complete ordered CSV emitted by tests/SocialRoles.lean.
Run: python3 tests/sr1_oracle.py <lean-csv-path>
"""
import csv
import itertools
import sys

def people(n, mask):
    return {i for i in range(n) if (mask >> i) & 1}

def expected():
    for n in (3, 4):
        member_masks = range(8) if n == 3 else (0, 3, 7, 11)
        for m, claimed, granted, ctrl, inst, actor, scope in itertools.product(
            member_masks, range(1 << n), range(1 << n),
            (False, True), (False, True), range(n+1), (0, 1)
        ):
            required = people(n, m)
            supplied = people(n, claimed)
            authorized = people(n, granted)
            ok = (
                bool(required) and required == supplied and required <= authorized
                and ctrl and inst and actor in required and scope == 1
            )
            yield tuple(str(x).lower() for x in (
                n, m, claimed, granted, ctrl, inst, actor, scope,
                ok, int(ok), ok and 2 in required
            ))

def main(path):
    count = 0
    permitted = 0
    with open(path, newline="", encoding="utf-8") as stream:
        rows = csv.reader(stream)
        assert next(rows) == [
            "n", "members", "claimed", "grants", "controller", "institution",
            "actor", "scope", "allowed", "receipts", "seen"
        ], "wrong fixture schema"
        for i, (actual, wanted) in enumerate(itertools.zip_longest(rows, expected()), 2):
            assert actual is not None and wanted is not None and tuple(actual) == wanted, (
                f"line {i}: {actual} != {wanted}"
            )
            count += 1
            permitted += actual[8] == "true"
    assert count == 57344, count
    print(f"SR1 complete row parity: {count} rows; {permitted} admitted")

if __name__ == "__main__":
    main(sys.argv[1])
