"""Exact finite controlled laws and a seeded weak-signal experiment for FRT v0.2."""
import argparse
from itertools import product
import json
from pathlib import Path
import random


MECHANISMS = ("discovery", "transformation", "reporting_shift", "hybrid")


def state_and_report_center(mechanism, state, action):
    if mechanism == "transformation":
        return action, action
    if mechanism == "reporting_shift":
        return state, action
    if mechanism == "hybrid":
        state = state or action
    return state, state


def action_weight(h, a, policy, seed):
    if policy == "seed":
        return int(seed == a)
    if policy == "constant":
        return int(a)
    last_report = h[-1][1][0] if h else False
    return 2 if a == last_report else 1


def law(mechanism, horizon, m, f, policy, anchored=False):
    """Unnormalized joint masses; all events divide by the returned common denominator."""
    frontier = {(s, s, ()): 1 for s in (False, True)}
    for _ in range(horizon):
        extended = {}
        for (seed, state, history), w in frontier.items():
            for a in (False, True):
                move, center = state_and_report_center(mechanism, state, a)
                pw = action_weight(history, a, policy, seed)
                for report in (False, True):
                    observed = (report, move) if anchored else (report,)
                    key = seed, move, (*history, (a, observed))
                    numerator = w * pw * (m if report == center else f)
                    extended[key] = extended.get(key, 0) + numerator
        frontier = extended
    marginal = {}
    for (_, _, history), w in frontier.items():
        marginal[history] = marginal.get(history, 0) + w
    scale = 2 * ((3 if policy == "feedback" else 1) * (m + f))**horizon
    assert sum(marginal.values()) == scale
    return {h: w for h, w in marginal.items() if w}, scale


def equivalence_classes(horizon, m, f, policy, anchored):
    groups = {}
    for model in MECHANISMS:
        weights, _ = law(model, horizon, m, f, policy, anchored)
        signature = tuple(sorted(weights.items()))
        groups.setdefault(signature, []).append(model)
    return list(groups.values())


def identified_interval(n, reported, budget):
    return None if reported > n else (max(0, reported - budget), min(n, reported + budget))


def exhaustive_intervals(n):
    indexed = {}
    for tp in range(n + 1):
        for fn in range(n - tp + 1):
            for fp in range(n - tp - fn + 1):
                for budget in range(fn + fp, n + 1):
                    indexed.setdefault((tp + fp, budget), set()).add(tp + fn)
    cases = 0
    for q, budget in product(range(n + 2), range(n + 1)):
        bounds = identified_interval(n, q, budget)
        expected = set(range(bounds[0], bounds[1] + 1)) if bounds else set()
        assert indexed.get((q, budget), set()) == expected
        cases += 1
    return cases


def mixture_weight(weights, report, m, f):
    return sum(w * product_weight(state, report, m, f) for state, w in weights.items())


def product_weight(state, report, m, f):
    result = 1
    for x, y in zip(state, report, strict=True):
        result *= m if x == y else f
    return result


def fixtures():
    path = ((True, (True,)), (True, (False,)))
    a = ((True, (True, True)),)
    # Under a seed-aware rule, action=true selects the single true-seed component.
    seed_aware = [int(emits(True)) for emits in (lambda s: s, lambda s: not s)]
    return {
        "feedback": [law(k, 2, 9, 1, "feedback")[0][path]
                     for k in ("transformation", "reporting_shift")],
        "seed_aware": seed_aware,
        "anchor": [law(k, 1, 1, 0, "constant", True)[0][a]
                   for k in ("transformation", "reporting_shift")],
        "mix": [mixture_weight({(False,): 2, (True,): 3}, (r,), 9, 1) for r in (False, True)],
        "prevalence_endpoints": list(identified_interval(10, 6, 1)),
    }


def weak_signal(seed, replicates=300):
    """Equal-prior test for two predeclared Bernoulli laws differing at the boundary."""
    outcomes = []
    for f in (0.1, 0.4, 0.49, 0.5):
        for n in (20, 100, 500):
            rng = random.Random(seed)
            correct = ties = 0
            for k in range(replicates):
                truth = k % 2
                q = 0.5 + (2 * truth - 1) * (1 - 2 * f) * 0.2
                positives = sum(rng.random() < q for _ in range(n))
                if f == 0.5 or 2 * positives == n:
                    ties += 1
                elif (2 * positives > n) == truth:
                    correct += 1
            outcomes.append({"flip": f, "n": n, "correct": correct, "ties": ties, "runs": replicates})
    return outcomes


def results(seed):
    return {
        "seed": seed,
        "classes": [
            {"horizon": n, "channel": [m, f], "policy": policy, "anchored": anchor,
             "classes": equivalence_classes(n, m, f, policy, anchor)}
            for n, (m, f), policy, anchor in product((1, 2, 3), ((9, 1), (1, 1)),
                                                    ("constant", "feedback"), (False, True))
        ],
        "exact_interval_cases": sum(exhaustive_intervals(n) for n in range(1, 13)),
        "lean_fixtures": fixtures(),
        "weak_signal": weak_signal(seed),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seed", type=int, default=20261206)
    parser.add_argument("--check", type=Path)
    args = parser.parse_args()
    data = results(args.seed)
    if args.check is None:
        print(json.dumps(data, indent=2, sort_keys=True))
    else:
        if data != json.loads(args.check.read_text(encoding="utf-8")):
            raise SystemExit(f"Results differ from {args.check}")
        print("Exact v0.2 archive reproduced.")


if __name__ == "__main__":
    main()
