import itertools
import json
import os
import unittest

from simulations.consolidation import (enumerate_latent, fixture, latent_interval, strict_choice,
    paired_counts, enumerate_pairs, dynamics_fixture)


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


    def test_paired_change_bounds(self):
        for n in range(13):
            for p,q in itertools.product(range(n+1), repeat=2):
                actual = enumerate_pairs(n,p,q)
                self.assertEqual(actual, paired_counts(n,p,q))
                self.assertEqual(min(actual),abs(p-q))
                self.assertEqual(max(actual),min(p+q,2*n-p-q))

    def test_marginal_interval_minimum(self):
        for n in range(7):
            intervals = [(l,u) for l in range(n+1) for u in range(l,n+1)]
            for (l0,u0),(l1,u1) in itertools.product(intervals,repeat=2):
                actual = min(min(paired_counts(n,p,q))
                             for p in range(l0,u0+1) for q in range(l1,u1+1))
                self.assertEqual(actual,max(0,l0-u1,l1-u0))

    def test_calibrated_distance(self):
        for n in range(11):
            for s,f,p,q in itertools.product(range(11),range(11),range(n+1),range(n+1)):
                self.assertEqual(abs(s*p+f*(n-p)-s*q-f*(n-q)),abs(s-f)*abs(p-q))

    def test_lean_dynamics_fixture(self):
        if "FRT_PAIRED_FIXTURES" not in os.environ:
            self.skipTest("Lean fixture not provided")
        self.assertEqual(dynamics_fixture(), json.loads(os.environ["FRT_PAIRED_FIXTURES"]))
