"""Independent finite contingent-planning reference, no personal or empirical data."""
from collections import defaultdict
from itertools import product


def solve(worlds, actions, observe, allowed, transition, goal, horizon, *, early=False, control=None):
    """Return {observation-history: action}, or None for failure.
    An empty dict denotes successful completion; absent terminal entries stop.
    The observation and transition functions are deterministic. A nonempty
    initial model class and a nonnegative integer horizon are required.
    """
    if type(horizon) is not int or horizon < 0:
        raise ValueError("horizon must be a nonnegative integer")
    worlds, actions = tuple(worlds), tuple(actions)
    if not worlds:
        return None

    def groups(states):
        result = defaultdict(list)
        for state in states:
            result[observe(state)].append(state)
        return result

    def cell(states, remaining):
        if remaining == 0 or (early and all(map(goal, states))):
            return {} if all(map(goal, states)) else None
        for action in actions:
            if not all(allowed(state, action) for state in states):
                continue
            result = {(): action}
            def outcomes():
                for state in states:
                    moved = transition(state, action)
                    yield moved
                    if control is not None:
                        yield from control(moved)

            for obs, successors in groups(outcomes()).items():
                child = cell(successors, remaining - 1)
                if child is None:
                    break
                result.update({(obs,) + path: chosen for path, chosen in child.items()})
            else:
                return result
        return None

    result = {}
    for obs, states in groups(worlds).items():
        branch = cell(states, horizon)
        if branch is None:
            return None
        result.update({(obs,) + path: action for path, action in branch.items()})
    return result


def brute_force_exists(worlds, actions, observations, observe, allowed, transition, goal, horizon):
    """Enumerate every deterministic observation-history policy for tiny models.
    Independent test oracle; exponential, never a production search routine.
    """
    if not worlds:
        return False
    histories = [h for size in range(1, horizon + 1)
                 for h in product(observations, repeat=size)]

    def valid(policy, state):
        history = (observe(state),)
        for _ in range(horizon):
            action = policy[history]
            if not allowed(state, action):
                return False
            state = transition(state, action)
            history += (observe(state),)
        return goal(state)

    return any(all(valid(dict(zip(histories, values)), state) for state in worlds)
               for values in product(actions, repeat=len(histories)))


ACTIONS = ("ask", "left", "right")
WORLDS = ((False, False, False, True), (True, False, False, True))
MIXED = ((False, True, True, True), (True, True, False, True))


def task(informative=True):
    def observe(w):
        return (2 if w[0] else 1) if w[1] and informative else 0

    def allowed(w, a):
        bit, revealed, done, grant = w
        return grant and not done and (
            (a == "ask" and not revealed)
            or (a == "left" and revealed and not bit)
            or (a == "right" and revealed and bit))

    def transition(w, a):
        bit, revealed, done, grant = w
        return (bit, True, done, grant) if a == "ask" else (bit, revealed, True, grant)

    return observe, allowed, transition, lambda w: w[2]


def horizon_fixture():
    spec = task(True)
    policy = solve(WORLDS, ACTIONS, *spec, 2)
    assert policy is not None
    return {
        "informative": [solve(WORLDS, ACTIONS, *spec, n) is not None for n in range(4)],
        "blind": [solve(WORLDS, ACTIONS, *task(False), n) is not None for n in range(4)],
        "policy": [policy.get(path, "none") for path in ((0,), (0, 1), (0, 2), (0, 2, 2))],
        "revoked": solve(((False, False, False, False), WORLDS[1]), ACTIONS, *spec, 2) is not None,
        "empty_worlds": solve((), ACTIONS, *spec, 0) is not None,
        "incomplete_actions": solve(WORLDS, ACTIONS[:2], *spec, 2) is not None,
    }


def stopping_fixture():
    spec = task(True)

    def decide_cell(states, n):
        if not states:
            return "inconsistent"
        if all(spec[-1](s) for s in states):
            return "achieved"
        policy = solve(states, ACTIONS, *spec, n, early=True)
        return "noPlan" if policy is None else policy[(spec[0](states[0]),)]

    return {
        "bounded": [solve(WORLDS, ACTIONS, *spec, n, early=True) is not None for n in range(5)],
        "mixed_exact": [solve(MIXED, ACTIONS, *spec, n) is not None for n in range(2)],
        "mixed_within": solve(MIXED, ACTIONS, *spec, 1, early=True) is not None,
        "decisions": [decide_cell((), 2), decide_cell(WORLDS, 0),
                      decide_cell(WORLDS, 2), decide_cell(MIXED[:1], 1)],
        "withdrawal": spec[1]((True, True, False, False), "right"),
    }


def control_fixture():
    spec = task(True)

    def withdraw(state):
        return (state[:3] + (False,),)

    def unchanged(state):
        return (state,)

    def succeeds(worlds, n, control=None):
        return solve(worlds, ACTIONS, *spec, n, early=True, control=control) is not None

    ready = ((True, True, False, True),)
    done = ((True, True, True, True),)
    return {
        "unchanged": succeeds(WORLDS, 2),
        "withdrawal": [succeeds(WORLDS, n, withdraw) for n in range(4)],
        "unrelated": succeeds(WORLDS, 2, unchanged),
        "ready": succeeds(ready, 1, withdraw),
        "already_done": succeeds(done, 0, withdraw),
    }
