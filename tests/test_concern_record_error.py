from itertools import combinations, product
import json
import os
import unittest

from simulations.concern import compatible_scores, response_bounds
from simulations.concern_record_error import response_intervals, run, union_intervals


def enumerate_repairs(prior, before, after, budget, drift):
    """Literal flip masks and repaired blocks, independent of both interval algorithms."""
    records = [*before, *after]
    result = set()
    for count in range(min(budget, len(records)) + 1):
        for indices in combinations(range(len(records)), count):
            repaired = [(cost, helped ^ (i in indices)) for i, (cost, helped) in enumerate(records)]
            for x, y, nuisance in product(
                compatible_scores(prior, repaired[:len(before)]),
                compatible_scores(prior, repaired[len(before):]),
                range(-drift, drift + 1),
            ):
                result.add(y - x - nuisance)
    return result


class ConcernRecordErrorTests(unittest.TestCase):
    def test_against_literal_flip_enumeration(self):
        rows = list(product(range(-1, 2), (False, True)))
        blocks = [()] + [(row,) for row in rows] + list(product(rows, repeat=2))
        priors = [(-1, 1), (0, 0), (1, -1)]
        for prior, before, after, budget, drift in product(priors, blocks, blocks, range(3), range(2)):
            reported = response_intervals(prior, before, after, budget, drift)
            actual = {v for lo, hi in reported for v in range(lo, hi + 1)}
            expected = enumerate_repairs(prior, before, after, budget, drift)
            if actual != expected:
                self.fail((prior, before, after, budget, drift, actual, expected))
            if budget == 0:
                old_bounds = response_bounds(prior, before, after, drift)
                self.assertEqual(reported, [] if old_bounds is None else [old_bounds])

    def test_disconnected_signs_and_pooled_infeasibility(self):
        self.assertEqual([case["sharp"] for case in run()["cases"]], [
            [], [(-2, -2), (2, 2)], [(-3, -1), (1, 3)], [(-4, 4)],
            [], [(-4, -4), (0, 0), (4, 4)],
        ])

    def test_lean_fixtures(self):
        encoded = os.environ.get("FRT_CONCERN_RECORD_ERROR_FIXTURES")
        if encoded is None:
            self.skipTest("export the JSON from tests/ConcernRecordError.lean to compare Lean fixtures")
        fixtures = json.loads(encoded)
        self.assertEqual(len(fixtures), 9)
        for case in fixtures:
            actual = union_intervals(case["sharp"])
            expected = response_intervals(
                case["prior"], case["before"], case["after"], case["budget"], case["drift"]
            )
            self.assertEqual(actual, expected)
        self.assertEqual(union_intervals(fixtures[-1]["sharp"]), [
            (-1000000000, -1000000000), (1000000000, 1000000000)
        ])
