"""Independent bounded audit-reason oracle, not an observer disclosure policy."""
import csv
import hashlib
import itertools
import sys
from collections import Counter

def reason(stock, grants, flags, live, kind, variant):
    if kind >= 4 or (kind == 0 and not live):
        return 1
    if variant in (1, 2, 4):
        return 2
    if variant in (3, 5):
        return 3
    if kind == 3 and flags & 192 != 192:
        return 4
    if not flags & 2:
        return 5
    if not flags & 4:
        return 6
    needed = 2 if kind == 3 else 3
    if grants & needed != needed:
        return 7
    if not flags & 1:
        return 8
    if not flags & 16:
        return 10
    if not flags & 32:
        return 11
    if stock == 0:
        return 12
    if not flags & 8:
        return 14
    return 0

def rows():
    for stock, grants, flags, live, kind, variant in itertools.product(
            range(2), range(4), range(256), range(2), range(8), range(6)):
        why = reason(stock, grants, flags, live, kind, variant)
        admitted = int(why == 0)
        # Independently check conjunction of every actual admission requirement.
        expected = (kind < 4 and (kind != 0 or live) and variant == 0 and
                    (kind != 3 or flags & 192 == 192) and
                    (grants & (2 if kind == 3 else 3) == (2 if kind == 3 else 3)) and
                    flags & 63 == 63 and stock > 0)
        assert admitted == int(bool(expected))
        yield [stock, grants, flags, live, kind, variant, why, admitted,
               stock-admitted, admitted, admitted * int(kind == 2),
               admitted * int(kind == 3)]

def main():
    counts = Counter()
    digest = hashlib.sha256()
    with open(sys.argv[1], newline="", encoding="utf-8") as f:
        for n, (a, e) in enumerate(itertools.zip_longest(csv.reader(f), rows()), 1):
            expected = [str(x) for x in e] if e is not None else None
            assert a == expected, (n, a, expected)
            counts[e[6]] += 1
            digest.update((",".join(expected)+"\n").encode())
    assert n == 196608, n
    assert set(counts) == {0,1,2,3,4,5,6,7,8,10,11,12,14}, counts
    print("SR5 audit reasons:", dict(sorted(counts.items())))
    print(f"SR5 audit: {n} rows; canonical SHA256 {digest.hexdigest()}")

if __name__ == "__main__":
    main()
