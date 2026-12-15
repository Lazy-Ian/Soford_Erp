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
  for (const width of [1851,390]) {
    await page.setViewportSize({width,height:858});
    await page.goto(new URL("products.html?cat=gym-tiles",base).href);
    await page.waitForSelector("[data-grid] .card");
    const stable = await page.evaluate(async()=>{
      const header = document.querySelector(".site-header");
      const height = header.offsetHeight;
      window.scrollTo({top:12,behavior:"instant"});
      for (let frame=0;frame<30;frame++) {
        await new Promise(requestAnimationFrame);
        if (scrollY!==12 || header.offsetHeight!==height) return false;
      }
      return true;
    });
    assert.ok(stable,"Header moved after small scroll at "+width);
  }
  await page.setViewportSize({width:1440,height:900});
  await page.goto(new URL("products.html?lang=en",base).href);
  await page.locator(".mega-line").first().waitFor({state:"attached"});
  for (const link of await page.locator(".mega a").all()) {
    await page.locator(".nav-products > a").hover();
    const box = await link.boundingBox();
    await page.mouse.move(box.x + box.width/2, box.y + box.height/2, {steps:12});
    assert.ok(await link.evaluate(a=>a.matches(":hover")), "Products menu lost pointer");
    await page.mouse.move(10,800);
    await page.locator(".mega").waitFor({state:"hidden"});
  }
  for (const width of [320,390,844]) {
    await page.setViewportSize({width,height:width===844?390:720});
    await page.goto(new URL("products.html?lang=en",base).href);
    const open=page.locator(".filter-open");
    await open.waitFor();
    const height=(await open.boundingBox()).height;
    const input=page.locator("[data-search]");
    await input.fill("rubber");
    await page.waitForSelector("#term-0");
    assert.ok(Math.abs((await open.boundingBox()).height-height)<=2);
    await input.press("Escape");
    assert.equal(await input.inputValue(),"rubber");
    await open.click();
    const done=page.locator("dialog .filter-done");
    await done.waitFor();
    const panel=await page.locator("dialog .filter-panel").boundingBox();
    assert.ok(panel.y+panel.height <= (await done.boundingBox()).y+1);
    for (const selector of ["dialog .dismiss","dialog .filter-done"]) {
      assert.ok(await page.locator(selector).evaluate(el=>{
        const r=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      }),selector+" "+width);
    }
    await done.click();
  }
  await page.goto(new URL(pages[2],base).href);
  await page.waitForSelector(".pd-nav");
  for (const width of [390,1366]) {
    await page.setViewportSize({width,height:844});
    for (const link of await page.locator(".pd-nav a").all()) {
      await link.click();
      await page.waitForFunction(hash=>document.querySelector(".pd-nav .current")?.hash===hash,await link.getAttribute("href"));
    }
  }
  await page.goto(new URL("index.html?lang=zh",base).href);
  const category=page.locator(".hero-categories a").first();
  await category.click();
  await page.waitForSelector(".compare-bar",{state:"attached"});
  const canonical=new URL(await page.getAttribute('link[rel="canonical"]',"href"));
  assert.ok(canonical.searchParams.get("cat"));
  assert.equal(canonical.searchParams.get("lang"),"zh");
  assert.equal(await page.locator('script[type="application/ld+json"]').count(),2);
  await page.goto(new URL(pages[2],base).href);
  await page.waitForSelector(".pd-nav");
  if(await page.locator(".area-tool").count()){
    await page.click(".area-tool summary");
    await page.fill(".area-tool input","3,500");
    await page.selectOption(".area-tool select","ft²");
    await page.click(".area-tool button");
    const qty=page.locator("#inquiry .basket-row input[type=number]");
    const expected=Math.max(326,Number(await qty.getAttribute("min")));
    assert.equal(Number(await qty.inputValue()),expected);
    await page.fill('.basket-row [maxlength="300"]',"blue only");
    await page.click(".pd-actions [data-add]");
    assert.equal(Number(await page.inputValue('dialog .basket-row [type="number"]')),expected);
    assert.equal(await page.inputValue('dialog .basket-row [maxlength="300"]'),"blue only");
    await page.keyboard.press("Escape");
    await page.locator("dialog.comparison").waitFor({state:"detached"});
    await qty.fill("");
    if (await page.locator("#inquiry .form-actions a").count()) {
      await page.click("#inquiry .form-actions a");
      assert.equal(await page.locator("dialog[open]").count(),0);
    }
    await qty.fill(String(expected));
  }
  await page.evaluate(()=>{window.print=()=>{};});
  await page.locator(".pd-actions + button").click();
  assert.equal(await page.locator(".spec-print input,.spec-print textarea").count(),0);
  assert.equal(await page.locator(".spec-print .pd-buy").count(),1);
  await page.evaluate(()=>window.dispatchEvent(new Event("afterprint")));
  assert.equal(await page.locator(".spec-print").count(),0);
  await page.setViewportSize({width:844,height:390});
  await page.goto(new URL("products.html?lang=en",base).href);
  for(const i of [0,1]) await page.locator("[data-grid] [data-pick]").nth(i).check();
  await page.locator(".compare-bar button").first().click();
  await page.waitForSelector(".compare-scroll");
  await page.keyboard.press("Escape");
  for(const [width,height,lang] of [[320,640,"de"],[390,844,"ar"],[1366,720,"en"]]){
    await page.setViewportSize({width,height});
    await page.goto(new URL(pages[2]+"&lang="+lang,base).href);
    await page.waitForSelector(".inline-compare");
    assert.ok(await page.evaluate(()=>{
      const bar=document.querySelector(".inline-compare").getBoundingClientRect();
      return [...document.querySelectorAll(".pd-info h1,.pd-buy,.pd-actions")].every(el=>{
        const r=el.getBoundingClientRect();
        return bar.bottom<=r.top || r.bottom<=bar.top;
      });
    }));
    if(width===1366) assert.ok(await page.locator(".pd-actions .btn-primary").evaluate(el=>{
      const r=el.getBoundingClientRect();
      return r.bottom<=innerHeight && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }));
  }
  assert.deepEqual(errors,[]);
  console.log(count+" layouts passed");
} finally {
  await browser.close();
}
