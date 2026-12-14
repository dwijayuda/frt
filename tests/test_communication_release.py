import json
import os
import subprocess
import sys
import unittest
from fractions import Fraction
from itertools import product
from pathlib import Path

from engine import RequestError, analyze
from simulations.communication_release import (
    expected_brier, mass_from_flags, origin_flags, results, schedule, support_comparison, visible_links,
)


def request(operation, data):
    return {"version": 1, "mode": "synthetic", "operation": operation, "data": data}


class CommunicationReleaseTest(unittest.TestCase):
    def test_support_comparison_registry(self):
        path = Path(__file__).resolve().parents[1] / "research" / "relationship-benchmarks.json"
        records = json.loads(path.read_text(encoding="utf-8"))["benchmarks"]
        benchmark = next(row for row in records if row["id"] == "RB42")
        self.assertEqual(support_comparison(), benchmark["supportComparison"])

    def test_annotated_synthetic_archive(self):
        annotations = json.loads(Path("research/communication-annotation-fixtures.json")
                                 .read_text(encoding="utf-8"))
        score = results(annotations)["annotation_screen"]
        self.assertEqual(score["uncertain"], 2)
        self.assertEqual(score["labelled"], 8)
        self.assertLess(score["nearest_visible_hits"], score["labelled"])
        self.assertEqual(expected_brier(True, True), Fraction(3, 16))
        self.assertEqual(expected_brier(True, False) - expected_brier(True, True), Fraction(9, 400))
        self.assertEqual(expected_brier(False, True), Fraction(3, 20))

    def test_engine_abstention_and_scope(self):
        claim = {"sent": True, "reply_chosen": True, "evidence": "delayed",
                 "query": "initialAttraction"}
        result = analyze(request("response_claim", claim))["result"]
        self.assertEqual((result["verdict"], result["compatible_count"]), ("ambiguous", 9))
        explanation = analyze(request("response_explanation", claim))["result"]
        self.assertEqual({field: explanation[field] for field in result}, result)
        self.assertEqual(explanation["observed"], {"evidence": "delayed"})
        self.assertEqual(explanation["conditions"], {"sent": True, "reply_chosen": True})
        self.assertEqual({row["claim_value"] for row in explanation["witnesses"]}, {False, True})
        self.assertEqual(len(explanation["witnesses"]), 2)
        for row in explanation["witnesses"]:
            state = row["state"]
            self.assertEqual(state["initialAttraction"], row["claim_value"])
            self.assertTrue(state["initialAttraction"] or state["friendliness"])
            self.assertFalse(state["available"] and state["comfortable"])
        claim["reply_chosen"] = False
        self.assertEqual(analyze(request("response_claim", claim))["result"]["verdict"], "inconsistent")
        self.assertEqual(analyze(request("response_explanation", claim))["result"]["witnesses"], [])
        claim.update(reply_chosen=True, query="inclination")
        self.assertEqual(analyze(request("response_claim", claim))["result"]["verdict"], "supported")
        witnesses = analyze(request("response_explanation", claim))["result"]["witnesses"]
        self.assertEqual([row["claim_value"] for row in witnesses], [True])
        claim.update(query="readiness")
        self.assertEqual(analyze(request("response_claim", claim))["result"]["verdict"], "excluded")
        witnesses = analyze(request("response_explanation", claim))["result"]["witnesses"]
        self.assertEqual([row["claim_value"] for row in witnesses], [False])
        with self.assertRaises(RequestError):
            analyze(request("response_explanation", dict(claim, message="private")))
        source = {"roster": [0], "copies": [
            {"source": 0, "channel": "text", "bit": True},
            {"source": 0, "channel": "inPerson", "bit": False},
        ]}
        report = analyze(request("provenance", source))["result"]
        self.assertEqual((report["verdict"], report["conflicts"], report["mass"]),
                         ("abstain", [0], None))
        missing = analyze(request("provenance", {"roster": [0], "copies": []}))["result"]
        self.assertEqual((missing["verdict"], missing["mass"]), ("abstain", None))
        source["roster"] = [0, 0]
        with self.assertRaises(RequestError):
            analyze(request("provenance", source))
        scheduling = {"active": [True, True], "credits": [1, 1],
                      "offers": [{"left": 0, "right": 1, "window": 3}],
                      "grants": [{"agent": 0, "left": 0, "right": 1, "window": 3},
                                 {"agent": 1, "left": 0, "right": 1, "window": 4}]}
        self.assertEqual(analyze(request("scheduling", scheduling))["result"]["accepted_pairs"], [])
        scheduling["grants"][1]["window"] = 3
        self.assertEqual(analyze(request("scheduling", scheduling))["result"]["accepted_pairs"], [[0, 1]])
        scheduling["active"][1] = False
        self.assertEqual(analyze(request("scheduling", scheduling))["result"]["accepted_pairs"], [])

    def test_scheduler_exhaustive_small_ledger(self):
        offers = [(0, 1, 0), (0, 2, 0), (1, 2, 1)]
        permissions = [(agent, *offer) for offer in offers for agent in offer[:2]]
        for marks in product((False, True), repeat=len(permissions)):
            grants = {grant for grant, marked in zip(permissions, marks) if marked}
            for active in product((False, True), repeat=3):
                for caps in product((0, 1, 2), repeat=3):
                    chosen, remaining = schedule(offers, active, grants, caps)
                    self.assertTrue(all(active[agent] for pair in chosen for agent in pair))
                    for left, right in chosen:
                        key = next(offer for offer in offers if offer[:2] == (left, right))
                        self.assertIn((left, *key), grants)
                        self.assertIn((right, *key), grants)
                    for agent in range(3):
                        self.assertEqual(remaining[agent] + sum(agent in pair for pair in chosen),
                                         caps[agent])
                        self.assertGreaterEqual(remaining[agent], 0)

    def test_cli_rejects_private_input_and_duplicate_json(self):
        document = request("graph", {"visible": [], "links": [], "message": "private"})
        for invalid in [json.dumps(document), '{"version": 1, "version": 1}', "{" * 1000, "1" * 5000]:
            run = subprocess.run([sys.executable, "-m", "engine"], input=invalid, text=True,
                                 capture_output=True, check=False)
            self.assertEqual(run.returncode, 2)
            self.assertNotIn("private", run.stdout)
        run = subprocess.run([sys.executable, "-m", "engine"],
                             input=json.dumps(request("graph", {"visible": [0], "links": []})),
                             text=True, capture_output=True, check=True)
        self.assertEqual(json.loads(run.stdout)["result"], {"links": []})

    @unittest.skipUnless(os.getenv("FRT_COMMUNICATION_RELEASE_FIXTURES"), "requires Lean export")
    def test_lean_export(self):
        fixture = json.loads(os.environ["FRT_COMMUNICATION_RELEASE_FIXTURES"])
        proposed = [{"parent": parent, "child": child} for parent in range(4) for child in range(4)]
        for row in fixture["graphs"]:
            self.assertEqual(visible_links(row["visible"], proposed), row["links"])
        for row in fixture["provenance"]:
            computed = origin_flags([0, 1], row["copies"])
            self.assertEqual(computed, row["flags"])
            self.assertEqual(mass_from_flags(computed), row["mass"])
        offers = [(0, 1, 0), (0, 2, 0), (1, 3, 0)]
        for row in fixture["scheduling"]:
            grants = {(i, *offer) for offer in offers for i in offer[:2]}
            if row["withdraw"]:
                grants.remove((2, *offers[1]))
            actual = schedule([offers[i] for i in row["order"]],
                              [not row["leave"], True, True, True], grants, [1] * 4)
            self.assertEqual(actual, (row["accepted"], row["remaining"]))
        catalog_path = Path(__file__).resolve().parents[1] / "research" / "relationship-benchmarks.json"
        catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
        care_cases = next(row["expected"]["cases"] for row in catalog["benchmarks"] if row["id"] == "RB55")
        configurations = {(tuple(case["order"]), case["leave"], case["withdraw"]) for case in care_cases}
        self.assertEqual((len(care_cases), len(configurations)), (4, 4))
        for case in care_cases:
            self.assertIn(case, fixture["scheduling"])
