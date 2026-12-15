"""Independent intent assignment oracle for the synthetic relocation model."""
from itertools import product
import json
import os
import unittest

from engine import RequestError, analyze
from simulations.persistence_exit import (
    Observation, SelectiveOpening, additional_moves_bounds, selective_additional_moves_bounds, synthetic_study,
)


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

    def test_selective_opening_matches_fixed_intent_oracle(self):
        for bits in product((False, True), repeat=5):
            left, right, moved, left_after, right_after = bits
            before, after = (left, right), (left_after, right_after)
            opening = SelectiveOpening(Observation(left, right, moved), left_after, right_after)
            if any(prior and not later for prior, later in zip(before, after)):
                with self.assertRaises(ValueError):
                    selective_additional_moves_bounds([opening])
                continue
            possible = set()
            for intents in product((False, True), repeat=2):
                if any(want and feasible for want, feasible in zip(intents, before)) == moved:
                    possible.add(any(want and feasible for want, feasible in zip(intents, after)) - moved)
            if not possible:
                with self.assertRaises(ValueError):
                    selective_additional_moves_bounds([opening])
            else:
                lower, upper = selective_additional_moves_bounds([opening])
                self.assertEqual(set(range(lower, upper + 1)), possible)

    def test_relocation_query_distinguishes_selective_opening_and_inconsistency(self):
        blocked = {"feasible_left": False, "feasible_right": False, "moved": False,
                   "feasible_left_after": False, "feasible_right_after": False}
        opened = dict(blocked, feasible_left=True, feasible_left_after=True, feasible_right_after=True)
        already_moved = dict(blocked, feasible_left=True, moved=True, feasible_left_after=True)
        request = {"version": 1, "mode": "synthetic", "operation": "relocation_bounds",
                   "data": {"pairs": [blocked, opened, already_moved]}}
        result = analyze(request)["result"]
        self.assertEqual(result["additional_moves"], [0, 1])
        self.assertEqual(result["moves_after"], [1, 2])
        universal = additional_moves_bounds(
            Observation(row["feasible_left"], row["feasible_right"], row["moved"])
            for row in request["data"]["pairs"]
        )
        self.assertEqual([result["observed_moves"] + bound for bound in universal], [1, 3])
        self.assertEqual(result["verdict"], "conditional")
        self.assertEqual(result["conditions"], ["fixed_intentions", "access_only_opens", "no_cross_record_constraints"])
        request["data"]["pairs"] = [dict(blocked, moved=True)]
        result = analyze(request)["result"]
        self.assertEqual(result["verdict"], "inconsistent")
        self.assertIsNone(result["moves_after"])
        request["data"]["pairs"] = [dict(blocked, feasible_left=1)]
        with self.assertRaises(RequestError):
            analyze(request)

    @unittest.skipUnless(os.getenv("FRT_PERSISTENCE_FIXTURES"), "requires Lean exporter")
    def test_lean(self):
        for case in json.loads(os.environ["FRT_PERSISTENCE_FIXTURES"]):
            records = [Observation(*o) for o in case["observations"]]
            if case["valid"]:
                self.assertEqual(additional_moves_bounds(records), (0, case["upper"]))
            else:
                with self.assertRaises(ValueError):
                    additional_moves_bounds(records)
            for opening_case in case["selective"]:
                plans = [SelectiveOpening(Observation(*row[:3]), *row[3:]) for row in opening_case["plans"]]
                if opening_case["valid"]:
                    self.assertEqual(selective_additional_moves_bounds(plans), (0, opening_case["upper"]))
                else:
                    with self.assertRaises(ValueError):
                        selective_additional_moves_bounds(plans)
