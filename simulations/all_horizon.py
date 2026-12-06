"""Exact finite controlled observation laws: research-only rational reference.

No real-person inputs, fitted probabilities, or claims of Lean/Python equivalence.
"""
from dataclasses import dataclass
from fractions import Fraction as Q
from functools import lru_cache


def rational(x):
    if type(x) is int or isinstance(x, Q):
        return Q(x)
    raise ValueError("exact integer or Fraction required")


def dot(x, y):
    return sum((a*b for a, b in zip(x, y)), Q(0))


def matvec(m, v):
    return tuple(dot(row, v) for row in m)


def vecmat(v, m):
    return tuple(dot(v, col) for col in zip(*m))


@dataclass(frozen=True)
class ControlledModel:
    """Joint next-state/report matrices, ordered by action then observation."""
    initial: tuple
    matrices: tuple
    actions: int
    observations: int

    def __post_init__(self):
        if (type(self.actions) is not int or self.actions < 1
                or type(self.observations) is not int or self.observations < 1):
            raise ValueError("positive alphabet sizes required")
        initial = tuple(map(rational, self.initial))
        n = len(initial)
        matrices = tuple(tuple(tuple(map(rational, row)) for row in m)
                         for m in self.matrices)
        if not n or any(x < 0 for x in initial) or sum(initial) != 1:
            raise ValueError("invalid initial distribution")
        if len(matrices) != self.actions*self.observations:
            raise ValueError("incorrect alphabet")
        if any(len(m) != n or any(len(row) != n for row in m) for m in matrices):
            raise ValueError("incorrect matrix dimensions")
        if any(x < 0 for m in matrices for row in m for x in row):
            raise ValueError("negative probability")
        for a in range(self.actions):
            for i in range(n):
                if sum(sum(matrices[a*self.observations+o][i])
                       for o in range(self.observations)) != 1:
                    raise ValueError("joint next-state/report mass must sum to one")
        object.__setattr__(self, "initial", initial)
        object.__setattr__(self, "matrices", matrices)

    @classmethod
    def from_weights(cls, initial, matrices, actions, observations, initial_total, step_total):
        if type(initial_total) is not int or initial_total <= 0 or type(step_total) is not int or step_total <= 0:
            raise ValueError("positive integer scales required")
        if any(type(x) is not int for x in initial) or any(
                type(x) is not int for m in matrices for row in m for x in row):
            raise ValueError("integer weights required")
        return cls(tuple(Q(x, initial_total) for x in initial),
                   tuple(tuple(tuple(Q(x, step_total) for x in row) for row in m)
                         for m in matrices), actions, observations)

    def symbol(self, a, o):
        if type(a) is not int or type(o) is not int or not (0 <= a < self.actions and 0 <= o < self.observations):
            raise ValueError("unknown action or observation")
        return a*self.observations+o

    def trace_mass(self, word):
        row = self.initial
        for a, o in word:
            row = vecmat(row, self.matrices[self.symbol(a, o)])
        return sum(row, Q(0))


def shared_alphabet(left, right):
    if (left.actions, left.observations) != (right.actions, right.observations):
        raise ValueError("models must share action and observation alphabets")


def combined(left, right):
    shared_alphabet(left, right)
    n, m = len(left.initial), len(right.initial)
    def advance(symbol, v):
        return matvec(left.matrices[symbol], v[:n]) + matvec(right.matrices[symbol], v[n:])
    initial = left.initial + tuple(-x for x in right.initial)
    return (Q(1),)*(n+m), initial, advance


class Span:
    def __init__(self):
        self.rows = {}

    def reduce(self, vector):
        v = tuple(vector)
        for pivot, row in sorted(self.rows.items()):
            c = v[pivot]
            if c:
                v = tuple(x-c*y for x, y in zip(v, row))
        return v

    def add(self, vector):
        v = self.reduce(vector)
        for i, value in enumerate(v):
            if value:
                self.rows[i] = tuple(x/value for x in v)
                return True
        return False


@dataclass(frozen=True)
class EquivalenceResult:
    equivalent: bool
    witness: tuple | None
    masses: tuple | None
    basis: tuple


def equivalence(left, right):
    """Explore a basis of reachable backward columns, returning a finite witness
    or an invariant-span certificate. Exact arithmetic, no numerical tolerance.
    """
    terminal, difference, advance = combined(left, right)
    alphabet = left.actions*left.observations
    span = Span()
    span.add(terminal)
    queue = [(terminal, ())]
    cursor = 0
    while cursor < len(queue):
        v, word = queue[cursor]
        cursor += 1
        if dot(difference, v):
            masses = (left.trace_mass(word), right.trace_mass(word))
            return EquivalenceResult(False, word, masses, ())
        for s in range(alphabet):
            w = advance(s, v)
            if span.add(w):
                queue.append((w, (divmod(s, left.observations),)+word))
    return EquivalenceResult(True, None, None, tuple(v for v, _ in queue))


def verify_certificate(left, right, result):
    """Check a witness or an invariant space without trusting the search."""
    terminal, difference, advance = combined(left, right)
    if not result.equivalent:
        if result.witness is None or result.basis:
            return False
        try:
            masses = (left.trace_mass(result.witness), right.trace_mass(result.witness))
        except (ValueError, TypeError):
            return False
        return masses == result.masses and masses[0] != masses[1]
    if result.witness is not None or result.masses is not None:
        return False
    span = Span()
    try:
        if not 1 <= len(result.basis) <= len(terminal):
            return False
        basis = tuple(tuple(map(rational, v)) for v in result.basis)
    except (TypeError, ValueError):
        return False
    for v in basis:
        if len(v) != len(terminal) or dot(difference, v) or not span.add(v):
            return False
    if any(span.reduce(terminal)):
        return False
    return all(not any(span.reduce(advance(s, v)))
               for v in basis for s in range(left.actions*left.observations))


def max_adaptive_tv(left, right, horizon, *, max_nodes=100000):
    """Maximum TV distance between transcript laws for a common deterministic
    public-history policy of fixed horizon. Equal-prior Bayes error is (1-TV)/2.
    Explicit resource exhaustion, no approximation or unrestricted policy claim.
    """
    shared_alphabet(left, right)
    if type(horizon) is not int or not 0 <= horizon <= 12:
        raise ValueError("horizon must be an integer between 0 and 12")
    if type(max_nodes) is not int or max_nodes <= 0:
        raise ValueError("positive node budget required")
    nodes = 0

    @lru_cache(None)
    def recurse(x, y, k):
        nonlocal nodes
        nodes += 1
        if nodes > max_nodes:
            raise RuntimeError("exact adaptive search node budget exceeded")
        if not k or not any(x) or not any(y):
            return abs(sum(x)-sum(y))
        return max(sum(recurse(vecmat(x, left.matrices[a*left.observations+o]),
                               vecmat(y, right.matrices[a*left.observations+o]), k-1)
                       for o in range(left.observations)) for a in range(left.actions))

    return recurse(left.initial, right.initial, horizon)/2
