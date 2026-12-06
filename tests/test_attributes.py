"""Exhaustive small-grid and optional executable Lean comparison."""
from itertools import combinations_with_replacement, product
import json
import os
import unittest

from fractions import Fraction

from simulations.attributes import (
    anchored_candidates, moments, pair_dispersion, randomized_contrast_bounds,
)


class AttributesTest(unittest.TestCase):
    def test_grid(self):
        comparisons = list(product(range(3), range(3), (False, True)))
        for total in range(7):
            for menu in combinations_with_replacement(comparisons, 2):
                ws = anchored_candidates(total, menu)
                if ws:
                    self.assertEqual(ws, list(range(ws[0], ws[-1] + 1)))
                for w in range(total + 1):
                    self.assertEqual(w in ws, all(
                        (u + v) * w >= v * total if left else (u + v) * w <= v * total
                        for u, v, left in menu))

    def test_moment_grid(self):
        for xs in combinations_with_replacement(list(product(range(3), range(4))), 3):
            m = moments(xs, 6)
            self.assertEqual(m[0] * m[2] - m[1]**2, pair_dispersion(xs))
            self.assertEqual(pair_dispersion(xs) > 0, len({r for a, r in xs if a}) > 1)
            self.assertTrue(all(m[k] * m[k + 2] >= m[k + 1]**2 for k in range(4)))

    def test_unrestricted_missing_outcomes(self):
        self.assertEqual(randomized_contrast_bounds((20, 15, 10), (20, 18, 9)),
                         (Fraction(-1, 20), Fraction(3, 10)))
        self.assertEqual(randomized_contrast_bounds((1, 0, 0), (2, 0, 0)),
                         (Fraction(-1), Fraction(1)))
        with self.assertRaises(ValueError):
            randomized_contrast_bounds((0, 0, 0), (1, 1, 1))

    @unittest.skipUnless(os.getenv("FRT_ATTRIBUTES_FIXTURES"), "requires Lean exporter")
    def test_lean(self):
        data = json.loads(os.environ["FRT_ATTRIBUTES_FIXTURES"])
        for row in data["menus"]:
            self.assertEqual(
                anchored_candidates(data["total"], [(u, v, b) for u, (v, b) in row["menus"]]),
                row["candidates"])
        for row in data["mixtures"]:
            self.assertEqual(moments(row["components"], 5), row["moments"])
            self.assertEqual(pair_dispersion(row["components"]), row["dispersion"])
        self.assertEqual(data["scores"], [[2, 3], [4, 3], [4, 3], [2, 3]])
