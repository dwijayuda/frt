"""Tiny independent checks for temporal features and proper scoring."""
from collections import Counter
import unittest

from simulations.contact_baselines import read_contacts, score_models, transition_cells


class ContactBaselinesTest(unittest.TestCase):
    def test_parser_counts_windows_and_normalizes_pair_order(self):
        classes, events = read_contacts(b"100 1 2 A B\n120 2 1 B A\n86500 1 2 A B\n")
        self.assertEqual(classes, {b"1": b"A", b"2": b"B"})
        self.assertEqual(events, {"1970-01-01": {(b"1", b"2"): 2}, "1970-01-02": {(b"1", b"2"): 1}})
        with self.assertRaisesRegex(ValueError, "Repeated"):
            read_contacts(b"100 1 2 A B\n100 2 1 B A\n")

    def test_common_neighbor_uses_only_previous_day(self):
        classes = {1: "A", 2: "B", 3: "A"}
        cells = transition_cells(classes, classes, {(1, 2), (2, 3)}, {(1, 3)})
        self.assertEqual(cells, Counter({((True, False, True), True): 1, ((False, True, False), False): 2}))
        cells = transition_cells(classes, classes, set(), {(1, 3)})
        self.assertEqual(cells[((True, False, False), True)], 1)
        cells = transition_cells({1, 3}, classes, {(1, 2), (2, 3)}, {(1, 3)})
        self.assertEqual(cells[((True, False, False), True)], 1)

    def test_rank_ties_and_training_probabilities(self):
        train = Counter({((True, False, False), True): 1, ((False, False, False), False): 3})
        test = Counter({((True, False, False), True): 1, ((False, False, False), False): 1})
        scores = score_models(train, test)
        self.assertAlmostEqual(scores["prevalence"]["brier"], (0.7**2 + 0.3**2) / 2)
        self.assertEqual(scores["prevalence"]["average_precision"], 0.5)
        self.assertEqual(scores["same_class"]["average_precision"], 1)
        self.assertLess(scores["same_class"]["log_loss"], scores["prevalence"]["log_loss"])
