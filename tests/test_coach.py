"""WarmCheck Python coach tests. Run: python3 -m unittest discover -s tests -v"""

import os
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "api"))

import coach  # noqa: E402

SEVERE = {
    "kind": "plan", "roomName": "Bedroom", "heaterType": "kerosene",
    "roomSqFt": 110, "distanceFeet": 1.5, "smokeAlarm": "untested",
    "coAlarm": "none", "occupants": "both", "overnight": "nightly",
    "ventilation": "sealed",
}
CALM = {
    "kind": "plan", "roomName": "Living room", "heaterType": "oil",
    "roomSqFt": 300, "distanceFeet": 6, "smokeAlarm": "working",
    "coAlarm": "working", "occupants": "adults", "overnight": "never",
    "ventilation": "good",
}


class AssessTests(unittest.TestCase):
    def test_severe_demo_setup(self):
        report = coach.assess(coach.normalize(SEVERE))
        self.assertGreaterEqual(report["score"], 75)
        self.assertEqual(report["band"], "severe")
        self.assertIn("3 feet", report["saferSetup"])

    def test_calm_setup_is_low(self):
        report = coach.assess(coach.normalize(CALM))
        self.assertLess(report["score"], 25)
        self.assertEqual(report["band"], "low")

    def test_clearance_ordering(self):
        near = coach.assess(coach.normalize({**CALM, "distanceFeet": 1}))["score"]
        far = coach.assess(coach.normalize({**CALM, "distanceFeet": 7}))["score"]
        self.assertGreater(near, far)

    def test_normalize_rejects_garbage(self):
        setup = coach.normalize({"heaterType": "laser", "roomSqFt": "huge", "distanceFeet": 999})
        self.assertEqual(setup["heaterType"], "electric")
        self.assertEqual(setup["roomSqFt"], 180)
        self.assertEqual(setup["distanceFeet"], 12)


class CoachTests(unittest.TestCase):
    def test_demo_without_key(self):
        with patch.dict(os.environ, {}, clear=True):
            result = coach.coach(SEVERE)
        self.assertEqual(result["source"], "demo")
        self.assertIn("of 100", result["message"])
        self.assertTrue(any("emergency services" in tip for tip in result["tips"]))

    def test_message_and_checklist_kinds(self):
        with patch.dict(os.environ, {}, clear=True):
            note = coach.coach({**CALM, "kind": "message"})
            checklist = coach.coach({**CALM, "kind": "checklist"})
        self.assertIn("3 foot zone", note["message"])
        self.assertIn("At night", checklist["message"])

    def test_live_failure_falls_back_to_demo(self):
        with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key-not-real"}):
            with patch.object(coach, "live_coach", side_effect=ValueError("boom")):
                result = coach.coach(CALM)
        self.assertEqual(result["source"], "demo")


if __name__ == "__main__":
    unittest.main()
