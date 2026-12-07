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


def anchored_change_bounds(total, before, after, drift=0):
    """Sharp signed weight-change interval for two independent anchored grids.

    None means an infeasible measurement block. An integer drift budget expands
    the change interval under additive drift with no other latent restrictions.
    """
    if total <= 0 or not isinstance(drift, int) or drift < 0:
        raise ValueError("Require a positive common grid and nonnegative integer drift")
    first = anchored_candidates(total, before)
    second = anchored_candidates(total, after)
    if not first or not second:
        return None
    return second[0] - first[-1] - drift, second[-1] - first[0] + drift


def moments(components, lags):
    return [sum(amplitude * retention**lag for amplitude, retention in components)
            for lag in range(lags)]


def pair_dispersion(components):
    return sum(a * b * (x - y)**2 for (a, x), (b, y) in combinations(components, 2))

def randomized_contrast_bounds(first, second):
    """Sharp enrolled-unit difference bounds with unrestricted missing outcomes.

    Each condition gives (assigned units, observed units, observed positives).
    This describes a contrast in the assigned cohort. Sample/population
    uncertainty requires a randomization or sampling analysis at the assignment level.
    """
    from fractions import Fraction
    from simulations.consolidation import latent_interval

    def interval(cell):
        n, observed, positive = cell
        if not 0 < n or not 0 <= positive <= observed <= n:
            raise ValueError("Require 0 <= positive <= observed <= assigned, with assigned positive")
        lo, hi = latent_interval(n, observed, positive, 0)
        return Fraction(lo, n), Fraction(hi, n)

    lo1, hi1 = interval(first)
    lo2, hi2 = interval(second)
    return lo1 - hi2, hi1 - lo2


def synthetic_results():
    """Deterministic comparisons and exact separation sensitivity."""
    from fractions import Fraction

    comparisons = [(1, 1, True), (1, 2, False)]
    menu_sets = [anchored_candidates(12, menu) for menu in (
        comparisons, comparisons + [(1, 2, True)], comparisons + [(1, 3, True)])]
    conditioning = []
    for denominator in (20, 200, 2000):
        rates = [(1, denominator // 2), (1, denominator // 2 + 1)]
        m = moments(rates, 3)
        gap = Fraction(m[0] * m[2] - m[1]**2, 4 * denominator**2)
        conditioning.append({"denominator": denominator, "equal_amplitudes": True,
            "retention_separation": str(Fraction(1, denominator)),
            "normalized_determinant": str(gap)})
    first, second = (20, 15, 10), (20, 18, 9)
    return {"candidate_sets": menu_sets, "sensitivity": conditioning, "missingness": {
        "assigned_observed_positive": [first, second],
        "observed_only_difference": "1/6",
        "unrestricted_assigned_difference": [
            str(x) for x in randomized_contrast_bounds(first, second)]
    }}


def main():
    import argparse
    import json
    from pathlib import Path

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", type=Path)
    args = parser.parse_args()
    output = json.dumps(synthetic_results(), indent=2, sort_keys=True) + "\n"
    if args.check:
        if args.check.read_text(encoding="utf-8") != output:
            parser.exit(1, "Synthetic attribute report differs from archive.\n")
        print(f"Reproduced {args.check}.")
    else:
        print(output, end="")


if __name__ == "__main__":
    main()
