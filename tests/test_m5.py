from unittest import TestCase

from simulations.m5 import (
    difference_ci, fitted_scores, holdout, missing_bounds, reports, trial,
)


class TestM5SyntheticDesign(TestCase):
    def test_holdout_discards_same_dyad_and_time_leakage(self):
        rows = [(0, 0, False, False, True), (1, 0, True, True, False),
                (0, 1, False, False, False), (1, 1, True, False, True)]
        self.assertEqual(holdout(rows, 1, 1),
                         ([(False, False, True)], [(True, False, True)]))

    def test_action_dependent_reporting_mimics_transformation(self):
        changing = list(reports(13, 12, 6, 0.2, 0.1, "transformation"))
        reporting = list(reports(13, 12, 6, 0.2, 0.1, "reporting_shift"))
        self.assertEqual(changing, reporting)
        train, test = holdout(changing, 6, 4)
        self.assertEqual(fitted_scores(train, test, "transformation"),
                         fitted_scores(train, test, "reporting_shift"))

    def test_zero_overrides_gives_same_data_and_scores(self):
        args = (7, 12, 6, 0, 0.4)
        self.assertEqual(list(reports(*args, "transformation")), list(reports(*args, "discovery")))
        train, test = holdout(reports(*args, "discovery"), 6, 4)
        self.assertEqual(fitted_scores(train, test, "discovery"),
                         fitted_scores(train, test, "transformation"))

    def test_dyad_bounds_and_seed_repeatability(self):
        self.assertEqual(missing_bounds([0.5], [1.0], 2), (-0.25, 0.75))
        self.assertIsNone(difference_ci([], [0.0]))
        self.assertEqual(trial(19, 80, 0.1, 0.2, "mnar"), trial(19, 80, 0.1, 0.2, "mnar"))
        (_, lower, upper), bounds = trial(19, 80, 0.1, 0.2, "none")
        self.assertLessEqual(lower, bounds[0])
        self.assertGreaterEqual(upper, bounds[1])
        self.assertEqual(bounds[0], bounds[1])
