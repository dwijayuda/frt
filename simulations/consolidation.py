"""Finite exact reference calculations; synthetic data only."""
from itertools import product


def latent_interval(n, r, q, e):
    if any(type(x) is not int or x < 0 for x in (n, r, q, e)) or not q <= r <= n:
        raise ValueError("require nonnegative integers and q <= r <= n")
    return max(0, q - e), min(r, q + e) + n - r


def enumerate_latent(n, r, q, e):
    """Independent brute-force six-cell contingency tables."""
    candidates = set()
    for tp in range(q + 1):
        fp = q - tp
        for fn in range(r - q + 1):
            tn = r - q - fn
            if tp + fp + fn + tn != r or fp + fn > e:
                continue
            for missing_positive in range(n - r + 1):
                candidates.add(tp + fn + missing_positive)
    return candidates


def strict_choice(desired, act, n, p):
    def score(a):
        return sum(weight for state, weight in ((True, p), (False, n - p))
                   if (a if state else not a) == desired)
    return score(act) > score(not act)


def fixture():
    from simulations.horizon import ACTIONS, WORLDS, solve, task
    observe, allowed, transition, goal = task()
    def decision(initial, history, budget):
        states = [s for s in WORLDS if observe(s) == initial]
        for a, o in history:
            states = [transition(s, a) for s in states if allowed(s, a)]
            states = [s for s in states if observe(s) == o]
        if not states:
            return "inconsistent"
        if all(map(goal, states)):
            return "achieved"
        policy = solve(states, ACTIONS, observe, allowed, transition, goal, budget, early=True)
        return "noPlan" if policy is None else policy[(observe(states[0]),)]
    return {
        "bounds": list(latent_interval(100, 80, 40, 5)),
        "choices": [strict_choice(d, a, 10, p)
                    for d, a, p in product((False, True), (False, True), range(11))],
        "decoded": [a if 10-p < p else not a for a, p in product((False, True), range(11))],
        "decisions": [decision(99, [], 2), decision(0, [("ask", 99)], 1),
                      decision(0, [("left", 1)], 1), decision(0, [], 2),
                      decision(0, [("ask", 1)], 1), decision(0, [("ask", 2)], 1),
                      decision(0, [("ask", 2), ("right", 2)], 0)],
    }
