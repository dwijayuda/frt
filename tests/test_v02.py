import json
import os
import unittest

from simulations.v02 import exhaustive_intervals, fixtures, law, mixture_weight, results


class TestV02(unittest.TestCase):
    def test_shared_fixtures(self):
        reference = os.environ.get("FRT_V02_FIXTURES")
        expected = {"feedback": [36, 36], "seed_aware": [1, 0], "anchor": [2, 1],
                    "mix": [21, 29], "prevalence_endpoints": [5, 7]}
        self.assertEqual(fixtures(), expected)
        if reference is not None:
            self.assertEqual(fixtures(), json.loads(reference))

    def test_public_equivalence_and_anchor_separation(self):
        for policy in ("constant", "feedback"):
            for n in range(5):
                self.assertEqual(law("transformation", n, 9, 1, policy),
                                 law("reporting_shift", n, 9, 1, policy))
            self.assertNotEqual(law("transformation", 2, 9, 1, policy, True),
                                law("reporting_shift", 2, 9, 1, policy, True))

    def test_trace_mixture_and_sharp_bounds(self):
        self.assertEqual(exhaustive_intervals(8), 90)
        a = {(False, True): 1}
        b = {(True, False): 1}
        self.assertNotEqual(mixture_weight(a, (False, True), 9, 1),
                            mixture_weight(b, (False, True), 9, 1))
        self.assertEqual(mixture_weight(a, (False, True), 1, 1),
                         mixture_weight(b, (False, True), 1, 1))

    def test_archive_reproducible(self):
        self.assertEqual(results(7), results(7))
