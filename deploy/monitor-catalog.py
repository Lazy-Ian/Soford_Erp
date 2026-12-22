"""Read-only synthetic checks. Emit one journal record, never HTML, URLs or visitor data."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from datetime import datetime, timezone


# Initial synthetic budgets in ms, measured from the production host.
BUDGET = {"origin": 500, "document": 1500, "catalog": 1500, "cdn": 2000}


def update_alerts(report, previous):
    """One incident per check. Escalate hard failures even during slowdowns."""
    events, checks = [], {}
    for name, limit in BUDGET.items():
        sample = report[name]
        old = previous.get("checks", {}).get(name, {})
        active = old.get("active")
        failed = sample.get("status") != 200 or not sample.get("valid")
        reason = ("failed" if failed else "slow" if sample["totalMs"] > limit
                  else "dns" if sample["dnsMs"] > 250 else None)
        streak = old.get("bad", 0) + 1 if reason else 0
        good = 0 if reason else old.get("good", 0) + 1
        if (failed and active != "failed") or (not active and streak >= 3):
            active = reason
            events.append(("ALERT", name, reason))
        elif active and good >= 2:
            events.append(("RECOVERED", name, active))
            active = None
        checks[name] = {"active": active, "bad": streak, "good": good, "current": reason}
    return {"utc": report["utc"], "checks": checks}, events


def record_alerts(report, directory):
    path = Path(directory) / "status.json"
    previous = {}
    if path.exists():
        try:
            previous = json.loads(path.read_text())
            gap = datetime.fromisoformat(report["utc"]) - datetime.fromisoformat(previous["utc"])
            if gap.total_seconds() > 30*60:
                print("<4>MONITOR_GAP " + report["utc"], file=sys.stderr)
                for check in previous["checks"].values():
                    check["good"] = check["bad"] = 0
        except (ValueError, KeyError, TypeError, AttributeError):
            print("<3>MONITOR_STATE_INVALID", file=sys.stderr)
            previous = {}
    state, events = update_alerts(report, previous)
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(state, indent=2)+"\n")
    temporary.replace(path)
    for event, name, reason in events:
        priority = 3 if event == "ALERT" else 5
        print(f"<{priority}>{event} {name} {reason} {report['utc']}", file=sys.stderr)


def measure(url):
    headers = ["-H", "Host: stepnex.cn"] if url.startswith("http://127.0.0.1:5153/") else []
    fmt = "\n%{http_code} %{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total} %{size_download}"
    result = subprocess.run([
        "/usr/bin/curl", "-q", "-s", "--compressed", "--max-time", "12",
        "--connect-timeout", "5", "--max-filesize", "2097152", *headers, "-w", fmt, url
    ], capture_output=True, timeout=15)
    if result.returncode:
        return {"curlError": result.returncode}, b""
    body, stats = result.stdout.rsplit(b"\n", 1)
    code, dns, connect, tls, first, total, size = map(float, stats.split())
    return {
        "status": int(code), "bytes": int(size), "dnsMs": round(dns*1000, 2),
        "tcpMs": round((connect-dns)*1000, 2), "tlsMs": round(max(0,tls-connect)*1000, 2),
        "waitMs": round((first-max(tls,connect))*1000, 2), "totalMs": round(total*1000, 2)
    }, body


def main():
    query = "/public/products?cat=gym-tiles&limit=24&offset=0&id=&ids=&view=list&cards=1&lang=en"
    base = "https://stepnex.cn/soford"
    report = {"utc": datetime.now(timezone.utc).isoformat()}
    source = None
    for name, url in [("origin", "http://127.0.0.1:5153"+query),
                      ("document", base+"/products.html"), ("catalog", base+query)]:
        report[name], body = measure(url)
        if name == "document":
            report[name]["valid"] = b'data-page="catalog"' in body
        else:
            try:
                image = json.loads(body)["items"][0]["images"][0]
                if isinstance(image, str) and re.fullmatch(r"https://sc04\.alicdn\.com/[\w./-]+\.(jpg|png)", image, re.I):
                    source = image
                report[name]["valid"] = bool(image)
            except (ValueError, KeyError, IndexError, TypeError):
                report[name]["valid"] = False
    if source:
        report["cdn"], body = measure(source+"_350x350.jpg_.webp")
        report["cdn"]["valid"] = body[:4] == b"RIFF" and body[8:12] == b"WEBP"
    else:
        report["cdn"] = {"valid": False}
    report["ok"] = all(report[k].get("status")==200 and report[k]["valid"]
                       for k in ("origin","document","catalog","cdn"))
    print(json.dumps(report, separators=(",",":")))
    if os.environ.get("STATE_DIRECTORY"):
        record_alerts(report, os.environ["STATE_DIRECTORY"])
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
