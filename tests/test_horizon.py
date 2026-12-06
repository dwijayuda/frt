import itertools
import json
import os
import unittest

from simulations.horizon import (
    ACTIONS, WORLDS, brute_force_exists, control_fixture, horizon_fixture, solve, stopping_fixture, task
)


class HorizonTests(unittest.TestCase):
    def test_lean_horizon_fixture(self):
        if "FRT_HORIZON_FIXTURES" not in os.environ:
            self.skipTest("Lean fixture not provided")
        self.assertEqual(horizon_fixture(), json.loads(os.environ["FRT_HORIZON_FIXTURES"]))

    def test_lean_stopping_fixture(self):
        if "FRT_STOPPING_FIXTURES" not in os.environ:
            self.skipTest("Lean fixture not provided")
        self.assertEqual(stopping_fixture(), json.loads(os.environ["FRT_STOPPING_FIXTURES"]))

    def test_exact_against_exhaustive_policy_oracle(self):
        # All 4096 deterministic binary-state, binary-action systems:
        # 16 transition tables, 16 guard tables, 4 observation tables, 4 goals.
        binary = (False, True)
        tables = list(itertools.product(binary, repeat=4))
        pairs = list(itertools.product(binary, repeat=2))
        checked = 0
        for transitions, guards, observations, goals in itertools.product(tables, tables, pairs, pairs):
            observe = lambda s: observations[int(s)]
            allowed = lambda s, a: guards[2 * int(s) + int(a)]
            transition = lambda s, a: transitions[2 * int(s) + int(a)]
            goal = lambda s: goals[int(s)]
            for horizon in (0, 1, 2):
                found = solve(binary, binary, observe, allowed, transition, goal, horizon)
                oracle = brute_force_exists(binary, binary, binary, observe, allowed, transition, goal, horizon)
                self.assertEqual(found is not None, oracle)
                checked += 1
        self.assertEqual(checked, 12288)

    def test_invalid_and_terminal(self):
        with self.assertRaises(ValueError):
            solve(WORLDS, ACTIONS, *task(), -1)
        self.assertIsNone(solve((), ACTIONS, *task(), 0))
        self.assertEqual(solve(((False, True, True, True),), (), *task(), 0), {})
        self.assertIsNone(solve(WORLDS, (), *task(), 2))

    def test_bounded_can_stop_differently(self):
        fixture = stopping_fixture()
        self.assertEqual(fixture["mixed_exact"], [False, False])
        self.assertTrue(fixture["mixed_within"])
        self.assertEqual(fixture["bounded"], [False, False, True, True, True])

    def test_lean_control_fixture(self):
        if "FRT_CONTROL_FIXTURES" not in os.environ:
            self.skipTest("Lean fixture not provided")
        self.assertEqual(control_fixture(), json.loads(os.environ["FRT_CONTROL_FIXTURES"]))
