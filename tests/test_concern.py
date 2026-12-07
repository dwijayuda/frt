from itertools import product
import json
import os
import unittest

from simulations.concern import response_bounds, sharp_set


class ConcernTests(unittest.TestCase):
    def test_sharp_interval_against_witness_enumeration(self):
        costs = list(product(range(-2, 3), (False, True)))
        records = [()] + [(record,) for record in costs] + list(product(costs, repeat=2))
        priors = [(-1, 1), (0, 0), (1, -1)]
        for prior, before, after, drift in product(priors, records, records, range(3)):
            bounds = response_bounds(prior, before, after, drift)
            expected = [] if bounds is None else list(range(bounds[0], bounds[1] + 1))
            actual = sharp_set(prior, before, after, drift)
            if actual != expected:
                self.fail((prior, before, after, drift, expected, actual))

    def test_lean_fixtures(self):
        encoded = os.environ.get("FRT_CONCERN_FIXTURES")
        if encoded is None:
            self.skipTest("export the JSON from tests/Concern.lean to compare Lean fixtures")
        fixtures = json.loads(encoded)
        self.assertEqual(len(fixtures), 8)
        for case in fixtures:
            values = sharp_set(case["prior"], case["before"], case["after"], case["drift"])
            self.assertEqual(case["sharp"], [values[0], values[-1]] if values else None)
