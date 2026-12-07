"""Exact finite exposure bounds; synthetic counts, not a preference estimator."""
from fractions import Fraction


def feasible_exposures(n, up, down, lower=1, upper=None):
    """Each of n focal opportunities has exactly one upward/downward exposure.

    up/down count realized reciprocal formations, at most one per exposure.
    Require both exposure categories positive. Return all feasible upward counts.
    """
    if any(type(x) is not int for x in (n, up, down, lower)) or n < 2 or min(up, down) < 0:
        raise ValueError('invalid counts')
    if upper is None:
        upper = n - 1
    if type(upper) is not int or not 1 <= lower <= upper <= n - 1:
        raise ValueError('invalid exposure bounds')
    return range(max(lower, up), min(upper, n - down) + 1)


def contrast(n, up, down, exposure):
    """Difference in observed conditional reciprocal-formation rates."""
    if type(exposure) is not int or exposure not in feasible_exposures(n, up, down):
        raise ValueError('infeasible exposure')
    return Fraction(up, exposure) - Fraction(down, n - exposure)


def identified_interval(n, up, down, lower=1, upper=None):
    """Sharp extrema over feasible integer exposures; not every interior value attained."""
    exposures = feasible_exposures(n, up, down, lower, upper)
    if not exposures:
        raise ValueError('inconsistent observations')
    return contrast(n, up, down, exposures[-1]), contrast(n, up, down, exposures[0])


if __name__ == '__main__':
    for lower, upper in [(1, 99), (40, 60), (70, 90)]:
        print(lower, upper, *(str(x) for x in identified_interval(100, 12, 8, lower, upper)))
    for exposure in (30, 60, 80):
        print(exposure, str(contrast(100, 12, 8, exposure)))
