"""Isolated state and journal tests. No production requests."""
import io
import json
import runpy
import tempfile
import unittest
from contextlib import redirect_stderr
from pathlib import Path

monitor = runpy.run_path(str(Path(__file__).with_name("monitor-catalog.py")))


class AlertTests(unittest.TestCase):
    def setUp(self):
        self.report = {k: dict(status=200, valid=True, totalMs=30, dnsMs=5)
                       for k in monitor["BUDGET"]}
        self.report["utc"] = "2026-12-22T00:00:00+00:00"
        self.state = {}

    def tick(self):
        self.state, events = monitor["update_alerts"](self.report, self.state)
        return events

    def test_failure_dedup_and_recovery(self):
        self.report["cdn"]["valid"] = False
        self.assertEqual(self.tick(), [("ALERT", "cdn", "failed")])
        self.assertEqual(self.tick(), [])
        self.report["cdn"]["valid"] = True
        self.assertEqual(self.tick(), [])
        self.assertEqual(self.tick(), [("RECOVERED", "cdn", "failed")])
        self.assertEqual(self.tick(), [])

    def test_slow_then_hard_failure(self):
        self.report["origin"]["totalMs"] = 510
        self.assertEqual(self.tick(), [])
        self.assertEqual(self.tick(), [])
        self.assertEqual(self.tick(), [("ALERT", "origin", "slow")])
        self.report["origin"] = {"curlError": 28}
        self.assertEqual(self.tick(), [("ALERT", "origin", "failed")])
        self.assertEqual(self.tick(), [])

    def test_dns_persistence_and_gap(self):
        self.report["document"].update(dnsMs=300, totalMs=400)
        with tempfile.TemporaryDirectory() as temp, redirect_stderr(io.StringIO()) as output:
            for minute in (0, 15, 60, 75, 90, 105):
                self.report["utc"] = f"2026-12-22T0{minute//60}:{minute%60:02}:00+00:00"
                monitor["record_alerts"](self.report, temp)
            status = json.loads((Path(temp)/"status.json").read_text())
            self.assertEqual(status["checks"]["document"]["active"], "dns")
            self.assertEqual(output.getvalue().count("ALERT document dns"), 1)
            self.assertIn("MONITOR_GAP", output.getvalue())


if __name__ == "__main__":
    unittest.main()
