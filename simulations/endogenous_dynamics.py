"""Synthetic causal bounds and time-varying feedback experiments."""
import argparse
import json
from fractions import Fraction


def effect_bounds(n00, n01, n10, n11):
    """Finite binary potential-outcome ATE bounds without exchangeability."""
    counts = (n00, n01, n10, n11)
    if any(type(n) is not int or n < 0 for n in counts) or not sum(counts):
        raise ValueError("nonnegative integer counts and positive cohort required")
    n = sum(counts)
    return Fraction(-n01-n10,n), Fraction(n00+n11,n)


def contact_trace(readiness, mechanism, contact=None):
    """Two observationally equivalent SCMs; intervention is hypothetical."""
    u = tuple(readiness)
    a = u if contact is None else tuple(contact)
    if len(a) != len(u) or any(type(x) is not bool for x in a+u):
        raise ValueError("aligned boolean sequences required")
    if mechanism not in ("influence","selection"):
        raise ValueError("unknown mechanism")
    return tuple(zip(a, a if mechanism == "influence" else u))


def separation_comparison():
    """Apply ED01 to a fictional comparison of handover arrangements."""
    ordinary = (False, True)
    reduced = (False, False)
    arrangements = (
        ("ordinary", ordinary, ordinary),
        ("channelOnly", ordinary, reduced),
        ("supportOnly", reduced, ordinary),
        ("channelAndSupport", reduced, reduced),
    )
    return {
        name: {
            "taskLoad": list(task_load),
            "directContact": list(contact),
            "outcomeWithContactEffect": [
                outcome for _, outcome in contact_trace(task_load, "influence", contact)
            ],
            "outcomeWithCommonCause": [
                outcome for _, outcome in contact_trace(task_load, "selection", contact)
            ],
        }
        for name, task_load, contact in arrangements
    }


def _pair(values):
    values = tuple(Fraction(x) for x in values)
    if len(values) != 2:
        raise ValueError("two-dimensional state required")
    return values


def feedback_step(state, matrix, shock=(0,0), clip=None):
    """One affine step on signed abstract deviations; optional symmetric clipping."""
    x = _pair(state)
    rows = tuple(_pair(row) for row in matrix)
    if len(rows) != 2:
        raise ValueError("2x2 matrix required")
    u = _pair(shock)
    y = tuple(sum(a*b for a,b in zip(row,x))+z for row,z in zip(rows,u))
    if clip is not None:
        c = Fraction(clip)
        if c < 0:
            raise ValueError("negative clipping bound")
        y = tuple(max(-c,min(c,v)) for v in y)
    return y


def trajectory(initial, steps, clip=None):
    """Each step is (matrix, shock), so gains and context can change."""
    states = [_pair(initial)]
    for matrix, shock in steps:
        states.append(feedback_step(states[-1],matrix,shock,clip))
    return states


def norm_bound(matrix):
    """Induced infinity-norm bound, allowing signed interactions."""
    rows = tuple(_pair(row) for row in matrix)
    if len(rows) != 2:
        raise ValueError("2x2 matrix required")
    return max(sum(abs(v) for v in row) for row in rows)


def distance_envelope(initial_distance, steps):
    """Exact recursive sup-norm distance bound for two trajectories.

    Steps are (shared matrix, bound on difference in exogenous shocks).
    Clipping at a shared threshold is nonexpansive. Does not apply when
    the matrix depends on the state differently in the two trajectories.
    """
    d = Fraction(initial_distance)
    if d < 0:
        raise ValueError("negative distance")
    out = [d]
    for matrix, shock_distance in steps:
        u = Fraction(shock_distance)
        if u < 0:
            raise ValueError("negative shock distance")
        d = norm_bound(matrix)*d + u
        out.append(d)
    return out


def switching_witness(rounds=6, clip=None):
    """Each isolated regime is nilpotent; alternating them is not stable."""
    a = ((0,2),(0,0))
    b = ((0,0),(2,0))
    return trajectory((0,1),((a if t%2==0 else b,(0,0)) for t in range(rounds)),clip)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--separation", action="store_true", help="print the RB39 separation comparison")
    if parser.parse_args().separation:
        print(json.dumps(separation_comparison(), indent=2))
    else:
        print("effect bounds", effect_bounds(40,10,10,40))
        print("switching", switching_witness())
        print("bounded switching", switching_witness(6,10))
