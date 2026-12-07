"""Independent intent assignment oracle for the synthetic relocation model."""
from itertools import product
import json
import os
import unittest

from simulations.persistence_exit import Observation, additional_moves_bounds, synthetic_study


class PersistenceExitTest(unittest.TestCase):
    def test_exhaustive_short_cohorts(self):
        options = tuple(map(lambda bits: Observation(*bits), product((False, True), repeat=3)))
        for size in range(4):
            for records in product(options, repeat=size):
                candidates = set()
                for intentions in product((False, True), repeat=2 * size):
                    pairs = tuple(zip(intentions[::2], intentions[1::2]))
                    actual = [any(w and f for w, f in zip(wants, record[:2]))
                              for wants, record in zip(pairs, records)]
                    if actual == [record.moved for record in records]:
                        candidates.add(sum(any(wants) for wants in pairs) - sum(actual))
                if candidates:
                    lower, upper = additional_moves_bounds(records)
                    self.assertEqual(set(range(lower, upper + 1)), candidates)
                else:
                    with self.assertRaises(ValueError):
                        additional_moves_bounds(records)

    def test_study(self):
        self.assertEqual(synthetic_study(), {
            "cohort_size": 100,
            "observed_physical_moves": 15,
            "additional_moves_after_opening": [0, 35],
            "physical_moves_after_opening": [15, 50],
        })

    @unittest.skipUnless(os.getenv("FRT_PERSISTENCE_FIXTURES"), "requires Lean exporter")
    def test_lean(self):
        for case in json.loads(os.environ["FRT_PERSISTENCE_FIXTURES"]):
            records = [Observation(*o) for o in case["observations"]]
            if case["valid"]:
                self.assertEqual(additional_moves_bounds(records), (0, case["upper"]))
            else:
                with self.assertRaises(ValueError):
                    additional_moves_bounds(records)
