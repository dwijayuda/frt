"""Exhaustive small-grid and optional executable Lean comparison."""
from itertools import combinations_with_replacement, product
import json
import os
import unittest

from simulations.attributes import anchored_candidates, moments, pair_dispersion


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
