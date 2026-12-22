"""Read-only synthetic checks. Emit one journal record, never HTML, URLs or visitor data."""
import json
import re
import subprocess
import sys
from datetime import datetime, timezone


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
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
