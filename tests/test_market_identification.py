import unittest
from fractions import Fraction
from simulations.market_identification import contrast, identified_interval


class MarketIdentificationTest(unittest.TestCase):
    def test_opposite_and_neutral(self):
        self.assertEqual([contrast(100, 12, 8, x) for x in (30, 60, 80)],
                         [Fraction(2, 7), Fraction(0), Fraction(-1, 4)])

    def test_exhaustive_small_counts(self):
        for n in range(2, 15):
            for up in range(n + 1):
                for down in range(n + 1):
                    for lo in range(1, n):
                        for hi in range(lo, n):
                            values = [Fraction(up, x) - Fraction(down, n-x)
                                      for x in range(lo, hi+1) if up <= x and down <= n-x]
                            if values:
                                self.assertEqual(identified_interval(n, up, down, lo, hi),
                                                 (min(values), max(values)))
                            else:
                                with self.assertRaises(ValueError):
                                    identified_interval(n, up, down, lo, hi)

    def test_bad_inputs(self):
        for args in [(1, 0, 0), (10, -1, 1), (10, 1, 1, 0), (10, 1, 1, 5, 3), (10, 1.5, 1)]:
            with self.assertRaises(ValueError):
                identified_interval(*args)
