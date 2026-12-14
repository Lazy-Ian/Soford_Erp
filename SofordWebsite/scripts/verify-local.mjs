// Optional Edge/Playwright regression. Only loopback GETs are permitted.
// SOFORD_PREVIEW must point to an isolated same-origin API and website.
import {createRequire} from "node:module";
import assert from "node:assert/strict";

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const base = new URL(process.env.SOFORD_PREVIEW || "http://127.0.0.1:5187/");
assert.ok(["localhost","127.0.0.1"].includes(base.hostname));
const browser = await chromium.launch({channel:"msedge"});
try {
  const page = await browser.newPage({reducedMotion:"reduce"});
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*", route=>{
    const req = route.request();
    if (req.method() !== "GET") return route.abort();
    if (new URL(req.url()).origin === base.origin) return route.continue();
    if (req.resourceType()==="image") return route.fulfill({
      contentType:"image/svg+xml",
      body:'<svg xmlns="http://www.w3.org/2000/svg" width="680" height="540"><rect width="680" height="540" fill="#454e51"/></svg>'
    });
    return route.abort();
  });
  const home = await fetch(new URL("public/products?view=home",base),{redirect:"error"});
  assert.equal(home.status,200);
  const id = (await home.json()).items[0].id;
  const pages = ["index.html","products.html","product.html?id="+encodeURIComponent(id)];
  const widths = [320,360,390,560,768,820,821,1024,1025,1280,1366,1440,1920,2560,3840];
  let count=0;
  for (const lang of ["en","zh","es","pt","fr","de","ru","ar"]) {
    for (const path of pages) {
      const url = new URL(path,base);
      url.searchParams.set("lang",lang);
      assert.equal((await page.goto(url.href)).status(),200);
      await page.waitForSelector(".compare-bar",{state:"attached"});
      assert.equal(await page.locator("link[hreflang]").count(),8);
      assert.equal(await page.getAttribute("html","dir"),lang==="ar"?"rtl":"ltr");
      for (const width of widths) {
        await page.setViewportSize({width,height:width===820?390:844});
        const fits = await page.evaluate(async()=>{
          await new Promise(requestAnimationFrame);
          return document.documentElement.scrollWidth<=innerWidth &&
            [...document.querySelectorAll(".site-header .wrap > *")].every(el=>{
              const r = el.getBoundingClientRect();
              return !r.width || (r.left>=-1 && r.right<=innerWidth+1 && r.height<=84);
            });
        });
        assert.ok(fits,lang+" "+path+" "+width);
        count++;
      }
    }
  }
  assert.deepEqual(errors,[]);
  console.log(count+" layouts passed");
} finally {
  await browser.close();
}
