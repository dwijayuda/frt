"""Exact synthetic diagnostics for the costly helping model."""

import argparse
from itertools import product
import json
from pathlib import Path


def compatible_scores(prior, records):
    """Reference oracle checking every integer score and every recorded choice."""
    return [
        score
        for score in range(prior[0], prior[1] + 1)
        if all(
            cost <= score if helped else score <= cost
            for cost, helped in records
        )
    ]


def sharp_set(prior, before, after, drift):
    """Enumerate witnesses in the two blocks and the signed nuisance interval."""
    return sorted({
        y - x - nuisance
        for x, y, nuisance in product(
            compatible_scores(prior, before),
            compatible_scores(prior, after),
            range(-drift, drift + 1),
        )
    })


def score_bounds(prior, records):
    lower, upper = prior
    for cost, helped in records:
        if helped:
            lower = max(lower, cost)
        else:
            upper = min(upper, cost)
    return lower, upper


def response_bounds(prior, before, after, drift):
    """Integer endpoints, or None when the declared choice model is infeasible."""
    lo0, hi0 = score_bounds(prior, before)
    lo1, hi1 = score_bounds(prior, after)
    if lo0 > hi0 or lo1 > hi1:
        return None
    return lo1 - hi0 - drift, hi1 - lo0 + drift


def run():
    old = [(2, True), (3, False)]
    new = [(5, True), (6, False)]
    cases = [
        (0, old, new), (1, old, new), (2, old, new), (4, old, new),
        (2, new, old), (2, [(5, True), (4, False)], new),
    ]
    archive = []
    for drift, before, after in cases:
        witnesses = sharp_set((0, 9), before, after, drift)
        interval = response_bounds((0, 9), before, after, drift)
        assert witnesses == ([] if interval is None else list(range(interval[0], interval[1] + 1)))
        archive.append({
            "before": before,
            "after": after,
            "drift": drift,
            "sharp_responsiveness": witnesses,
        })
    return {"kind": "exact synthetic illustration", "score_prior": [0, 9], "cases": archive}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", type=Path)
    args = parser.parse_args()
    output = json.dumps(run(), indent=2) + "\n"
    if args.check is not None:
        if args.check.read_text(encoding="utf-8") != output:
            parser.exit(1, "Concern archive differs from generated results.\n")
        print("Concern archive reproduced.")
    else:
        print(output, end="")


if __name__ == "__main__":
    main()
