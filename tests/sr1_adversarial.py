"""Independent trajectory/role oracle for the SR1 adversarial exporter.

No Lean or FRT implementation imports. Model scoped permissions as Python
sets and role changes as explicit writes. Every output row is compared.
"""
import csv
import itertools
import sys

HEADER = (
    "n,rename,roles,members,grants,scenario,allowed,diagnostic,receipt,seen,"
    "grantA,grantB,otherGrantA,otherGrantB,scopeChanged,hasB,role0,role1,"
    "institution,controller,otherGroupSize"
).split(",")

def mask_set(n, mask):
    return {i for i in range(n) if mask & (1 << i)}

def row(n, rename, roles, members, grants, scenario):
    # IDs below are canonical preimages of the fixture's bijective labels.
    # All predicates must be equivariant under that renaming.
    original = mask_set(n, members)
    required = original.copy()
    initial_grants = mask_set(n, grants)
    scoped = initial_grants.copy()
    other = initial_grants.copy()
    role0, role1, institution, controller = (
        bool(roles & (1 << i)) for i in range(4)
    )
    scope_at_start = role0
    other_group_size = 2
    if scenario == 1 and institution:
        role0 = not role0
    elif scenario == 3 and institution:
        required.symmetric_difference_update({1})
    elif scenario == 4:
        scoped.discard(0)
    elif scenario == 6 and institution:
        role1 = not role1
        other_group_size = 1
    elif scenario == 7:
        institution = False
        scoped.discard(0)
    elif scenario == 13 and institution:
        controller = False
    elif scenario == 14:
        # Intermediate removal and subsequent re-entry do not restore a grant.
        scoped.discard(1)
    # 2 and 5 are wrong-owner attempts; 10 reverses the declaration order.
    actor = None if scenario == 11 else 2 if scenario == 12 else 0
    requested_scope = not scope_at_start if scenario == 15 else scope_at_start
    current_grants = scoped if requested_scope == scope_at_start else other
    active = set(range(n)) - ({1} if scenario == 8 else set())
    willing = set(range(n)) - ({1} if scenario == 9 else set())

    # Match the documented audit-only denial precedence, not Lean code.
    if not original or original != required or requested_scope != role0:
        diagnostic = 1
    elif actor not in required:
        diagnostic = 2
    elif not controller:
        diagnostic = 4
    elif not institution:
        diagnostic = 5
    elif not required <= active or not required <= current_grants:
        diagnostic = 6
    elif not required <= willing:
        diagnostic = 7
    else:
        diagnostic = 0
    ok = diagnostic == 0
    return tuple(str(x).lower() for x in (
        n, rename, roles, members, grants, scenario, ok, diagnostic, int(ok),
        ok and 2 in required, 0 in scoped, 1 in scoped, 0 in other, 1 in other,
        role0 != scope_at_start, 1 in required, role0, role1, institution,
        controller, other_group_size
    ))

def expected():
    for n in (3, 4):
        member_masks = (0, 3, 7) if n == 3 else (0, 3, 7, 11)
        for rename, roles, members, grants, scenario in itertools.product(
            (False, True), range(16), member_masks, range(1 << n), range(16)
        ):
            yield row(n, rename, roles, members, grants, scenario)

def main(path):
    count = 0
    diagnostics = {}
    with open(path, newline="", encoding="utf-8") as stream:
        rows = csv.reader(stream)
        assert next(rows) == HEADER, "wrong adversarial schema"
        for line, (actual, wanted) in enumerate(itertools.zip_longest(rows, expected()), 2):
            assert actual is not None and wanted is not None and tuple(actual) == wanted, (
                f"line {line}: {actual} != {wanted}"
            )
            count += 1
            key = int(actual[7])
            diagnostics[key] = diagnostics.get(key, 0) + 1
    assert count == 45056, count
    assert 8 not in diagnostics, diagnostics
    print(f"SR1 adversarial trajectory parity: {count} rows; diagnostics {sorted(diagnostics.items())}")

if __name__ == "__main__":
    main(sys.argv[1])
