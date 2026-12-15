"""Independent outcome arithmetic and evidence witnesses for the factorial model."""

from itertools import product
import json
import os
import unittest

from engine import RequestError, analyze
from simulations.commitment_interaction import interaction_witnesses


def compatible_scores(record):
    options = set()
    for f0, f1, w0, w1 in product(range(2), repeat=4):
        if f1 < f0:
            continue
        outcomes = (f0 * w0, f1 * w0, f0 * w1, f1 * w1)
        if all(observed is None or observed == actual for observed, actual in zip(record, outcomes)):
            baseline, access, option, both = outcomes
            options.add((both - option) - (access - baseline))
    return options


class CommitmentInteractionTest(unittest.TestCase):
    def test_all_two_record_cohorts_against_intent_oracle(self):
        records = tuple(product((None, False, True), repeat=4))
        scores = {record: compatible_scores(record) for record in records}
        for left, right in product(records, repeat=2):
            expected = {a + b for a, b in product(scores[left], scores[right])}
            witnesses = interaction_witnesses([left, right])
            if not expected:
                self.assertIsNone(witnesses)
                continue
            for cohort in witnesses:
                for record, world in zip((left, right), cohort, strict=True):
                    self.assertLessEqual(world.access_before, world.access_after)
                    for seen, predicted in zip(record, world.outcomes(), strict=True):
                        self.assertTrue(seen is None or seen == predicted)
            lower, upper = (sum(world.interaction() for world in cohort) for cohort in witnesses)
            self.assertEqual(set(range(lower, upper + 1)), expected)

    def test_worked_example_and_schema(self):
        first = {"baseline": False, "access_only": None, "option_only": False, "both": True}
        second = dict(first, access_only=True, both=False)
        request = {"version": 1, "mode": "synthetic", "operation": "commitment_interaction",
                   "data": {"records": [first, second]}}
        result = analyze(request)["result"]
        self.assertEqual(result["interaction_counts"], [-1, 0])
        self.assertEqual(result["direction"], "underdetermined")
        self.assertTrue(result["witnesses"]["lower"][0]["intent_before"])
        self.assertFalse(result["witnesses"]["upper"][0]["intent_before"])
        request["data"]["records"] = [first]
        self.assertEqual(analyze(request)["result"]["interaction_counts"], [0, 1])
        request["data"]["records"] = [second]
        self.assertEqual(analyze(request)["result"]["interaction_counts"], [-1, -1])
        request["data"]["records"] = [dict(first, access_only=False)]
        self.assertEqual(analyze(request)["result"]["direction"], "positive")
        request["data"]["records"] = [dict(first, baseline=True, access_only=False)]
        self.assertEqual(analyze(request)["result"]["verdict"], "inconsistent")
        request["data"]["records"] = [dict(first, access_only=1)]
        with self.assertRaises(RequestError):
            analyze(request)
        request["data"]["records"] = []
        self.assertEqual(analyze(request)["result"]["interaction_counts"], [0, 0])

    @unittest.skipUnless(os.getenv("FRT_COMMITMENT_INTERACTION_FIXTURES"), "requires Lean exporter")
    def test_lean(self):
        cases = json.loads(os.environ["FRT_COMMITMENT_INTERACTION_FIXTURES"])
        self.assertEqual(len(cases), 85)
        for case in cases:
            witnesses = interaction_witnesses(case["records"])
            bounds = None if witnesses is None else [
                sum(world.interaction() for world in cohort) for cohort in witnesses
            ]
            self.assertEqual(bounds, case["bounds"], case["records"])
