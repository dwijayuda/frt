"""Exhaustive small-grid and optional executable Lean comparison."""
from itertools import combinations_with_replacement, product
import json
import os
import unittest

from fractions import Fraction

from simulations.attributes import (
    anchored_candidates, anchored_change_bounds, moments, pair_dispersion, randomized_contrast_bounds,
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

    def test_signed_change_and_sensitivity(self):
        # Every integer interval on the grid is realized by two weak delivered tradeoffs.
        total = 6
        intervals = [(lo, hi) for lo in range(total + 1) for hi in range(lo, total + 1)]
        for (lo, hi), (later_lo, later_hi), drift in product(intervals, intervals, range(3)):
            before = [(total - lo, lo, True), (total - hi, hi, False)]
            after = [(total - later_lo, later_lo, True), (total - later_hi, later_hi, False)]
            lower, upper = anchored_change_bounds(total, before, after, drift)
            possible = {y - x - error for x in range(lo, hi + 1)
                        for y in range(later_lo, later_hi + 1)
                        for error in range(-drift, drift + 1)}
            self.assertEqual(set(range(lower, upper + 1)), possible)
        self.assertIsNone(anchored_change_bounds(total, [(1, 2, True), (2, 1, False)], []))
        with self.assertRaises(ValueError):
            anchored_change_bounds(total, [], [], -1)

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
        base, point = [[(u, v, b) for u, (v, b) in row["menus"]] for row in data["menus"][:2]]
        self.assertEqual(list(anchored_change_bounds(data["total"], base, point)),
                         data["change"]["bounds"])
