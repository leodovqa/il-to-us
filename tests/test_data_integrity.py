#!/usr/bin/env python3
"""Regression & verified-data integrity tests for il-to-us (v1.2.0)."""

from __future__ import annotations

import json
import subprocess
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "client" / "public" / "data"


class TestVerifiedDataIntegrity(unittest.TestCase):
    def _load(self, name: str) -> dict:
        path = DATA_DIR / name
        self.assertTrue(path.exists(), f"Missing static bundle: {path}")
        return json.loads(path.read_text(encoding="utf-8"))

    def test_all_seven_static_bundles_present(self) -> None:
        expected = [
            "overview.json",
            "locations.json",
            "niche-db.json",
            "visas.json",
            "diabetes.json",
            "practical.json",
            "stories.json",
        ]
        for fname in expected:
            data = self._load(fname)
            self.assertIsInstance(data, dict)
            self.assertGreater(len(data), 0)

    def test_ohio_2026_flat_tax_and_municipal_rates(self) -> None:
        expected_local = {
            "mason-oh": 1.12,
            "perrysburg-oh": 1.50,
            "madeira-oh": 1.00,
            "mariemont-oh": 1.25,
        }
        niche = self._load("niche-db.json")["places"]
        oh_places = [p for p in niche if p["state_code"] == "OH"]
        self.assertGreaterEqual(len(oh_places), 4)
        for p in oh_places:
            self.assertEqual(p["state_income_tax_pct"], 2.75, f"{p['slug']} stale OH state tax")
            self.assertEqual(p["local_income_tax_pct"], expected_local[p["slug"]])
            self.assertAlmostEqual(
                p["combined_tax_pct"],
                2.75 + expected_local[p["slug"]],
                places=2,
            )

        locs = self._load("locations.json")["locations"]
        for loc in locs:
            if loc["state_code"] == "OH":
                self.assertEqual(loc["state_tax_pct"], 2.75)
                self.assertEqual(loc["local_tax_pct"], 2.0)

    def test_pa_local_eit_rates(self) -> None:
        expected_eit = {
            "cranberry-township-pa": 1.0,
            "hampton-township-pa": 1.0,
            "hershey-pa": 1.0,
            "upper-st-clair-pa": 1.3,
        }
        niche = self._load("niche-db.json")["places"]
        for p in niche:
            if p["state_code"] == "PA":
                self.assertEqual(p["state_income_tax_pct"], 3.07)
                self.assertEqual(p["local_income_tax_pct"], expected_eit[p["slug"]])
                self.assertAlmostEqual(p["combined_tax_pct"], 3.07 + expected_eit[p["slug"]], places=2)

    def test_cranberry_cross_page_consistency(self) -> None:
        locs = {l["slug"]: l for l in self._load("locations.json")["locations"]}
        niche = {p["slug"]: p for p in self._load("niche-db.json")["places"]}
        self.assertIn("cranberry-township", locs)
        self.assertIn("cranberry-township-pa", niche)
        loc = locs["cranberry-township"]
        ndb = niche["cranberry-township-pa"]
        self.assertEqual(loc["rent_min"], ndb["rent_3br_min"])
        self.assertEqual(loc["rent_max"], ndb["rent_3br_max"])
        self.assertEqual(loc["total_monthly_min"], ndb["total_monthly_min"])
        self.assertEqual(loc["total_monthly_max"], ndb["total_monthly_max"])
        self.assertAlmostEqual(loc["state_tax_pct"] + loc["local_tax_pct"], ndb["combined_tax_pct"], places=2)

    def test_new_safe_low_and_zero_tax_cities_exist(self) -> None:
        locs = {l["slug"]: l for l in self._load("locations.json")["locations"]}
        niche = {p["slug"]: p for p in self._load("niche-db.json")["places"]}
        self.assertEqual(len(locs), 11)
        self.assertEqual(len(niche), 12)
        for slug, state, tax in [("merrimack-nh", "NH", 0.0), ("cary-nc", "NC", 3.99)]:
            self.assertIn(slug, locs)
            self.assertIn(slug, niche)
            self.assertEqual(locs[slug]["state_code"], state)
            self.assertEqual(locs[slug]["state_tax_pct"], tax)
            self.assertEqual(niche[slug]["state_income_tax_pct"], tax)
        self.assertEqual(locs["houston"]["weather_risk_tier"], "high_reference")
        self.assertEqual(locs["dallas"]["weather_risk_tier"], "high_reference")

    def test_dv_fees_car_budget_and_hershey_accuracy(self) -> None:
        prac = self._load("practical.json")
        joined_details = " ".join(i["details"] for i in prac["landingBudget"])
        self.assertIn("$565", joined_details)
        self.assertNotIn("$560", joined_details)
        self.assertNotIn("$26K לרכב", joined_details)

        niche = {p["slug"]: p for p in self._load("niche-db.json")["places"]}
        self.assertNotEqual(niche["hershey-pa"]["niche_crime_grade"], "A")
        self.assertEqual(niche["perrysburg-oh"]["home_buy_median"], 335000)

        visas = self._load("visas.json")["visaPaths"]
        dv = next(v for v in visas if v["code"] == "DV_LOTTERY")
        self.assertIn("2026", dv["ukraine_israel_note"])

    def test_overview_dynamic_totals_and_exchange_rate(self) -> None:
        overview = self._load("overview.json")
        self.assertIn("landingBudgetTotals", overview)
        self.assertGreater(overview["landingBudgetTotals"]["min"], 0)
        self.assertGreater(overview["landingBudgetTotals"]["max"], overview["landingBudgetTotals"]["min"])
        self.assertEqual(overview["profile"]["capital_usd"], 150150)

    def test_tax2026_js_calculations(self) -> None:
        script = (
            "import('./client/src/utils/tax2026.js').then(m => {"
            "const nh = m.estimateHouseholdMonthlyNet({primaryGross:120000,spouseMonthlyNet:0,stateCode:'NH',localRatePct:0,children:2});"
            "const ga = m.calcStateLocalTax(100000,'GA',0);"
            "const mason = m.calcStateLocalTax(100000,'OH',1.12);"
            "const pa = m.calcStateLocalTax(100000,'PA',1.0);"
            "const nc = m.calcStateLocalTax(100000,'NC',0);"
            "console.log(JSON.stringify({nh,ga,mason,pa,nc}));"
            "});"
        )
        res = subprocess.run(["node", "-e", script], cwd=REPO_ROOT, capture_output=True, text=True, check=True)
        out = json.loads(res.stdout.strip())
        self.assertEqual(out["nh"]["stateLocalTax"], 0)
        self.assertEqual(out["nh"]["fica"], 9180)
        self.assertEqual(out["nh"]["federalTax"], 5640)
        self.assertEqual(out["ga"], 3493)
        self.assertEqual(out["mason"], 3154)
        self.assertEqual(out["pa"], 4070)
        self.assertEqual(out["nc"], 2973)


if __name__ == "__main__":
    unittest.main()
