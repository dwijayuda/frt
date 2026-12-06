import json
import os
import unittest

from simulations.communication import fibres, observations


class CommunicationTest(unittest.TestCase):
    def test_full_interface_has_three_fibres(self):
        groups = fibres(range(32))
        self.assertEqual(sorted(map(len, groups)), [3, 4, 9])
        self.assertEqual(sum(len(group) for group in groups), 16)
        self.assertTrue(any((True, False, False, True) in group
                            and (False, True, True, False) in group for group in groups))

    @unittest.skipUnless(os.getenv("FRT_COMMUNICATION_FIXTURES"), "requires Lean exporter")
    def test_exact_fixture(self):
        fixture = json.loads(os.environ["FRT_COMMUNICATION_FIXTURES"])
        self.assertEqual(len(fixture["rows"]), 16)
        for row in fixture["rows"]:
            self.assertEqual(row["observations"], observations(row["bits"]))
        runs = fixture["runs"]
        self.assertEqual(runs[0], runs[1])
        self.assertEqual([r and r["disclosed"] for r in runs[0]], [False, True, None])
