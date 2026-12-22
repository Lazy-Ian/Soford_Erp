"""Read-only deployment assertions, plus a honeypot POST that never creates an inquiry."""
import hashlib
import json
import re
import sys
import urllib.error
import urllib.request

revision = sys.argv[1]
assert re.fullmatch(r"[a-f0-9]{40}", revision)
base = "https://stepnex.cn"


def read(path, payload=None):
    request = urllib.request.Request(
        base + path,
        data=json.dumps(payload).encode() if payload is not None else None,
        headers={"Origin": base, "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        assert response.status == 200, (path, response.status)
        return response.read()


for path in ("/erp/", "/soford/", "/soford/products.html"):
    assert b"<!doctype html>" in read(path).lower(), path
for path in ("/erp/release.json", "/soford/release.json"):
    assert json.loads(read(path))["Release"]["Revision"] == revision, path
health = json.loads(read("/erp/api/health"))
assert health["status"] == "ok" and health["revision"] == revision
products = json.loads(read("/soford/public/products"))
assert isinstance(products, list) and products, "Expected the existing catalog"
assert all("currency" in product and "leadTimeDays" in product for product in products)
detail = json.loads(read("/soford/public/products/" + products[0]["id"]))
assert isinstance(detail["description"], str)
product_id = products[0]["id"]
page = read("/soford/product.html?id=" + product_id)
assert b"application/ld+json" in page and b'hreflang="ar"' in page
assets = json.loads(read("/soford/release.json"))["Release"]["Assets"]
assert set(assets) >= {"shop.js", "site.js", "site.css", "fonts.css", "i18n.js", "i18n-extra.js"}
home, listing = read("/soford/"), read("/soford/products.html")
for name, key in assets.items():
    assert re.fullmatch(r"[a-z0-9-]+\.(css|js)", name) and re.fullmatch(r"[a-f0-9]{24}", key)
    path = f"assets/v/{key}/{name}"
    assert all(path.encode() in html for html in (page, home, listing)), name
    with urllib.request.urlopen(base + "/soford/" + path, timeout=15) as response:
        assert "immutable" in response.headers.get("Cache-Control", ""), name
        assert hashlib.sha256(response.read()).hexdigest()[:24] == key, name
assert ("product.html?id=" + product_id + "</loc>").encode() in read("/soford/sitemap.xml")
assert len(json.loads(read("/soford/public/products?view=list&limit=1"))["items"]) == 1
try:
    read("/soford/product.html")
except urllib.error.HTTPError as error:
    assert error.code == 404 and b"noindex" in error.read()
else:
    raise AssertionError("Expected a missing product to return 404")
profile = json.loads(read("/soford/public/site"))
assert isinstance(profile["contacts"], list) and isinstance(profile["revision"], int)
assert json.loads(read("/soford/public/inquiries", {"website": "deployment-honeypot"}))["received"] is True
print(json.dumps({"revision": revision, "products": len(products), "contacts": len(profile["contacts"]), "publicEndpoints": "passed"}))
