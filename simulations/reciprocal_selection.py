"""Finite reciprocal-willingness bounds and opportunity-only matching witnesses."""
from collections import Counter
from fractions import Fraction
from itertools import permutations


def willingness_bounds(n, left, joint):
    """Sharp integer bounds on right willingness given exposure, left and joint counts."""
    if any(type(x) is not int for x in (n, left, joint)) or not 0 <= joint <= left <= n:
        raise ValueError('inconsistent counts')
    return joint, joint + n - left


def contingency(n, left, joint, right):
    """Return (both, left only, right only, neither) for a feasible right count."""
    lo, hi = willingness_bounds(n, left, joint)
    if type(right) is not int or not lo <= right <= hi:
        raise ValueError('infeasible right count')
    return joint, left - joint, right - joint, n - left - right + joint


def censored_willingness_bounds(n, left, formed, missed_budget):
    """Formation is a subset of joint willingness, with at most K missed joint events."""
    willingness_bounds(n, left, formed)
    if type(missed_budget) is not int or missed_budget < 0:
        raise ValueError('invalid missed budget')
    return formed, min(left, formed + missed_budget) + n - left


def contrast_bounds(up, down):
    """Sharp right-willingness rate contrast across independent nonempty strata."""
    ulo, uhi = willingness_bounds(*up)
    dlo, dhi = willingness_bounds(*down)
    if not up[0] or not down[0]:
        raise ValueError('empty exposure stratum')
    return Fraction(ulo, up[0]) - Fraction(dhi, down[0]), Fraction(uhi, up[0]) - Fraction(dlo, down[0])


def pairing_distribution(types_left, types_right, exposure, willingness):
    """Exact histogram over feasible perfect matchings, with uniform allocation.

    Both predicates take (left index, right index). Willingness is joint, not
    inferred from a match. This is conditional on perfect matching feasibility.
    """
    n = len(types_left)
    if not 1 <= n <= 8 or len(types_right) != n:
        raise ValueError('equal nonempty sides of size at most eight required')
    hist = Counter()
    for assignment in permutations(range(n)):
        if all(exposure(i, j) and willingness(i, j) for i, j in enumerate(assignment)):
            hist[sum(types_left[i] == types_right[j] for i, j in enumerate(assignment))] += 1
    if not hist:
        raise ValueError('no feasible perfect matching')
    total = sum(hist.values())
    return {k: Fraction(v, total) for k, v in sorted(hist.items())}


def sorting_witness():
    types = (0, 0, 1, 1)
    all_edges = lambda i, j: True
    same = lambda i, j: types[i] == types[j]
    return {
        'open_neutral': pairing_distribution(types, types, all_edges, all_edges),
        'segregated_neutral': pairing_distribution(types, types, same, all_edges),
        'open_same_type': pairing_distribution(types, types, all_edges, same),
    }


if __name__ == '__main__':
    print('right willingness contrast:', contrast_bounds((50, 30, 12), (50, 20, 8)))
    for name, distribution in sorting_witness().items():
        print(name, distribution)
