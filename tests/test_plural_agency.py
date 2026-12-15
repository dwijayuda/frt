import json
from itertools import combinations, pairwise, permutations, product
from pathlib import Path
import unittest

from simulations.plural_agency import diagnose, library_scenarios, memorial_scenarios


def subsets(items):
    return [set(subset) for size in range(len(items) + 1) for subset in combinations(items, size)]


def strict_order(rel, actions):
    return all((a, a) not in rel for a in actions) and all(
        (a, c) in rel or (a, b) not in rel or (b, c) not in rel
        for a, b, c in product(actions, repeat=3)
    )


def connects(edges, menu, source, destination):
    interior = menu - {source, destination}
    return any(
        all(edge in edges for edge in pairwise((source, *path, destination)))
        for count in range(len(interior) + 1)
        for path in permutations(interior, count)
    )


class PluralAgencyTests(unittest.TestCase):
    def test_all_three_action_graphs_and_menus(self):
        actions = (0, 1, 2)
        orders = [
            rel for rel in subsets(list(permutations(actions, 2))) if strict_order(rel, actions)
        ]
        for edges, menu in product(subsets(list(product(actions, repeat=2))), subsets(actions)):
            in_menu = {(a, b) for a, b in edges if a in menu and b in menu}
            expected_extension = any(in_menu <= order for order in orders)
            expected_retained = sorted(
                a for a in menu
                if all(
                    not connects(in_menu, menu, b, a) or connects(in_menu, menu, a, b)
                    for b in menu - {a}
                )
            )
            result = diagnose(sorted(menu), edges)
            self.assertEqual(result["preserves_all"], expected_extension, (edges, menu))
            self.assertEqual(result["retained"], expected_retained, (edges, menu))
            self.assertEqual(bool(menu), bool(result["retained"]), (edges, menu))

    def test_conflict_and_revoked_contact(self):
        self.assertEqual(library_scenarios(), {
            "initial": {"preserves_all": False, "retained": ["repair", "keep-promise", "urgent-shift"]},
            "recipient_withdraws": {"preserves_all": True, "retained": ["keep-promise"]},
            "no_eligible_action": {"preserves_all": True, "retained": []},
        })

    def test_unavailable_act_does_not_mediate_a_comparison(self):
        judgments = [("a", "denied"), ("denied", "b")]
        self.assertEqual(diagnose(["a", "b"], judgments), {
            "preserves_all": True, "retained": ["a", "b"],
        })

    def test_memorial_benchmark_registry(self):
        path = Path(__file__).resolve().parents[1] / "research" / "relationship-benchmarks.json"
        catalog = json.loads(path.read_text(encoding="utf-8"))["benchmarks"]
        expected = next(row["expected"] for row in catalog if row["id"] == "RB57")
        self.assertEqual(memorial_scenarios(), expected)
