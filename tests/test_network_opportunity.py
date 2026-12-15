import json
import unittest
from itertools import combinations, product
from pathlib import Path

from simulations.network_opportunity import bridge_counterfactuals, bridge_example, edge, opportunities, step


class NetworkOpportunityTest(unittest.TestCase):
    def test_bridge(self):
        self.assertEqual(bridge_example(),[[0,0,0,0],[0,1,5,9]])

    def test_bridge_counterfactual_registry(self):
        path = Path(__file__).resolve().parents[1] / "research" / "relationship-benchmarks.json"
        benchmarks = json.loads(path.read_text(encoding="utf-8"))["benchmarks"]
        expected = next(row["expected"] for row in benchmarks if row["id"] == "RB56")
        self.assertEqual(bridge_counterfactuals(), expected)

    def test_no_approval_no_formation(self):
        ties={edge(0,1),edge(1,2)}
        self.assertEqual(opportunities(range(3),ties),{edge(0,2)})
        self.assertEqual(step(range(3),ties,approvals={(0,2)}),ties)
        both={(0,2),(2,0)}
        self.assertEqual(step(range(3),ties,approvals=both),ties|{edge(0,2)})
        self.assertEqual(step(range(3),ties,approvals=both,blocked={edge(0,2)}),ties)
        self.assertEqual(step(range(3),ties,approvals=both,removed={edge(0,2)}),ties)

    def test_partition_invariant(self):
        nodes=set(range(4))
        pairs=list(combinations(nodes,2))
        approvals={(a,b) for a in nodes for b in nodes if a!=b}
        for labels in product((0,1),repeat=4):
            valid=[edge(a,b) for a,b in pairs if labels[a]==labels[b]]
            for flags in product((False,True),repeat=len(valid)):
                ties={e for e,keep in zip(valid,flags) if keep}
                contexts=tuple({a for a in nodes if labels[a]==i} for i in (0,1))
                for ctx in ((),contexts):
                    self.assertTrue(opportunities(nodes,ties,ctx)<=set(valid))
                    for remove in ((),ties):
                        self.assertTrue(step(nodes,ties,ctx,approvals,remove)<=set(valid))

    def test_input(self):
        with self.assertRaises(ValueError):
            opportunities({0,1},{edge(0,2)})
        with self.assertRaises(ValueError):
            opportunities({0,1},set(),({0,2},))
        with self.assertRaises(ValueError):
            step({0,1},set(),approvals={(0,2)})
