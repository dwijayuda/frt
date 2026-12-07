"""Breakpoint reference for bounded label errors in costly-help records."""

import json


def score_cells(prior, records):
    """Partition the integer score range without enumerating every score."""
    lower, upper = prior
    if lower > upper:
        return []
    cuts = {lower: 0, upper + 1: 0}
    errors = 0
    for cost, helped in records:
        errors += int(cost > lower if helped else cost < lower)
        cut = cost if helped else cost + 1
        if lower < cut <= upper:
            cuts[cut] = cuts.get(cut, 0) + (-1 if helped else 1)

    endpoints = sorted(cuts)
    cells = []
    for start, stop in zip(endpoints, endpoints[1:]):
        errors += cuts[start]
        cells.append((start, stop - 1, errors))
    return cells


def union_intervals(intervals):
    merged = []
    for lower, upper in sorted(intervals):
        if merged and lower <= merged[-1][1] + 1:
            previous_lower, previous_upper = merged[-1]
            merged[-1] = (previous_lower, max(previous_upper, upper))
        else:
            merged.append((lower, upper))
    return merged


def response_intervals(prior, before, after, budget, drift):
    """Return the disjoint runs of the sharp set with one total flip budget."""
    old_cells = score_cells(prior, before)
    new_cells = score_cells(prior, after)
    return union_intervals(
        (lo1 - hi0 - drift, hi1 - lo0 + drift)
        for lo0, hi0, err0 in old_cells
        for lo1, hi1, err1 in new_cells
        if err0 + err1 <= budget
    )


def run():
    conflicting = [(4, True), (0, False)]
    anchored = [(2, True), (2, False)]
    cases = [
        ("no error allowed", anchored, 0, 0),
        ("disconnected exact set", anchored, 1, 0),
        ("drift preserves gap", anchored, 1, 1),
        ("drift fills gap", anchored, 1, 2),
        ("pooled budget cannot repair both blocks", conflicting, 1, 0),
        ("two flips can repair both blocks", conflicting, 2, 0),
    ]
    return {
        "kind": "exact synthetic illustration",
        "prior": [0, 4],
        "before": conflicting,
        "cases": [
            {
                "case": name,
                "after": after,
                "budget": budget,
                "drift": drift,
                "sharp": response_intervals((0, 4), conflicting, after, budget, drift),
            }
            for name, after, budget, drift in cases
        ],
    }


if __name__ == "__main__":
    print(json.dumps(run(), indent=2))
