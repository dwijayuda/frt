import json
import os
import unittest
from itertools import product

from simulations.run import feedback_paths, finite_fixtures, generate, sweep, trace_weight, wilson

EXPECTED = {
    "attraction": [False, False],
    "mutual_knowledge": [True, True],
    "modal_nested": [True, False],
    "selective_disclosure": [True, False],
    "order": [False, True],
    "mechanisms": [True, False],
    "noisy_trace_weights": [9, 81],
}


class TestSimulation(unittest.TestCase):
    def test_finite_fixtures(self):
        self.assertEqual(finite_fixtures(), EXPECTED)
        lean = os.environ.get("FRT_LEAN_FIXTURES")
        if lean is not None:
            self.assertEqual(finite_fixtures(), json.loads(lean))

    def test_seeded_reference_and_recovery(self):
        self.assertEqual(generate(7, 2000, 0, 0.1, "discovery"),
                         generate(7, 2000, 0, 0.1, "transformation"))
        results = sweep(7, 2000)
        for row in results:
            if row["override_rate"] == 0:
                self.assertEqual(row["selected_mechanism"], "tie")
            elif row["report_error"] <= 0.1:
                self.assertEqual(row["selected_mechanism"], row["truth"])
        self.assertEqual(results, sweep(7, 2000))

    def test_feedback_respects_fixed_baseline_and_changes_ranks(self):
        paths = [dyad["paths"] for dyad in feedback_paths(7)]
        self.assertTrue(all(visit["ranks"] == visit["next_ranks"]
                            for dyad in paths for visit in dyad["fixed_ranks"]))
        self.assertTrue(any(visit["ranks"] != visit["next_ranks"]
                            for dyad in paths for visit in dyad["feedback"]))

    def test_trace_laws_normalize_and_match_only_in_the_stated_cases(self):
        for horizon in range(4):
            traces = tuple(product((False, True), repeat=horizon))
            for match, flip in ((9, 1), (1, 1), (0, 3), (3, 0)):
                laws = {states: tuple(trace_weight(states, r, match, flip) for r in traces)
                        for states in traces}
                for states, law in laws.items():
                    self.assertEqual(sum(law), (match + flip)**horizon)
                    swapped = tuple(trace_weight(tuple(not s for s in states), r, flip, match)
                                    for r in traces)
                    self.assertEqual(law, swapped)
                    for other, other_law in laws.items():
                        self.assertEqual(law == other_law, states == other or match == flip)

    def test_wilson_at_boundaries(self):
        low, high = wilson(0, 100)
        self.assertLessEqual(low, 1e-12)
        self.assertGreater(high, 0)
        low, high = wilson(100, 100)
        self.assertLess(low, 1)
        self.assertAlmostEqual(high, 1)
