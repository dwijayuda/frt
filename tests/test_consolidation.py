import itertools
import json
import os
import unittest

from simulations.consolidation import enumerate_latent, fixture, latent_interval, strict_choice


class ConsolidationTests(unittest.TestCase):
    def test_all_small_missing_tables(self):
        count = 0
        for n in range(13):
            for r in range(n + 1):
                for q in range(r + 1):
                    for e in range(r + 2):
                        lo, hi = latent_interval(n, r, q, e)
                        self.assertEqual(enumerate_latent(n, r, q, e), set(range(lo, hi + 1)))
                        count += 1
        self.assertEqual(count, 3640)

    def test_evaluator_identification(self):
        for n in range(1, 31):
            for p, d, a in itertools.product(range(n + 1), (False, True), (False, True)):
                if strict_choice(d, a, n, p):
                    self.assertEqual(a if p > n-p else not a, d)
                    self.assertNotEqual(p, n-p)

    def test_invalid_counts(self):
        for args in ((3, 4, 1, 0), (3, 2, 3, 0), (3, 2, 1, -1)):
            with self.assertRaises(ValueError):
                latent_interval(*args)

    def test_lean_fixture(self):
        if "FRT_CONSOLIDATION_FIXTURES" not in os.environ:
            self.skipTest("Lean fixture not provided")
        self.assertEqual(fixture(), json.loads(os.environ["FRT_CONSOLIDATION_FIXTURES"]))
