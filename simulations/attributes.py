"""Exact cross-check for small hypothetical models. No participant data."""
from itertools import combinations


def anchored_candidates(total, comparisons):
    """Enumerate weights by direct delivered-bundle scores with weak choices."""
    def agrees(w, comparison):
        u, v, left_chosen = comparison
        left_score, right_score = w * u, (total - w) * v
        return left_score >= right_score if left_chosen else left_score <= right_score

    return [w for w in range(total + 1)
            if all(agrees(w, comparison) for comparison in comparisons)]


def moments(components, lags):
    return [sum(amplitude * retention**lag for amplitude, retention in components)
            for lag in range(lags)]


def pair_dispersion(components):
    return sum(a * b * (x - y)**2 for (a, x), (b, y) in combinations(components, 2))
