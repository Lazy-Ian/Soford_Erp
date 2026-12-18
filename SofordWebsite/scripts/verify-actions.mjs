// Local browser regression: no browser request may write to a server.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const engines = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const base = new URL(process.env.SOFORD_PREVIEW || "http://127.0.0.1:5187/");
assert.ok(["localhost","127.0.0.1"].includes(base.hostname));
const engine = process.argv.includes("--webkit") ? engines.webkit : engines.chromium;
const browser = await engine.launch(engine === engines.webkit ? {} : {channel:"msedge"});

async function checkList(page) {
  const first=page.locator("[data-grid] .card").first();
  await first.locator("[data-pick]").check();
  const overlaps=await page.evaluate(async()=>{
    const targets=[...document.querySelectorAll("[data-grid] :is(.card-actions a,.card-tools button,.pick input,[data-open-compare])")];
    const frame=()=>new Promise(requestAnimationFrame);
    const failures=[];
    for(let y=0;y<=1600;y+=40) {
      window.scrollTo({top:y,behavior:"instant"});
      await frame();await frame();await frame();
      const dock=document.querySelector(".dock").getBoundingClientRect();
      const header=document.querySelector(".site-header").getBoundingClientRect();
      for(const target of targets) {
        const r=target.getBoundingClientRect();
        if(!r.width || r.top<Math.max(0,header.bottom) || r.bottom>innerHeight) continue;
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if(!target.contains(hit) || (dock.width && r.bottom>dock.top && r.top<dock.bottom))
          failures.push([y,target.outerHTML.slice(0,48),hit?.className,dock.top]);
      }
    }
    return failures;
  });
  assert.deepEqual(overlaps.slice(0,3),[],"Controls obstructed at "+page.viewportSize().width+" "+JSON.stringify(overlaps.slice(0,3)));
  if(page.viewportSize().width<=1024) {
    await first.locator("[data-open-compare]").click();
    await page.waitForSelector(".compare-scroll");
    await page.click("dialog .dismiss");
  }
  await first.locator("[data-pick]").uncheck();
  await first.locator(".quote").click();
}

async function checkDialog(page) {
  const dialog=page.locator("dialog[open].inquiry-dialog");
  await dialog.waitFor();
  const failures=await dialog.evaluate(async box=>{
    const scroller=box.querySelector(".inquiry-scroll");
    const errors=[];
    const rect=selector=>box.querySelector(selector).getBoundingClientRect();
    for(const y of [0,376,504,680,900,scroller.scrollHeight]) {
      scroller.scrollTop=y;
      await new Promise(requestAnimationFrame);
      const r=scroller.getBoundingClientRect();
      if(r.height<90 || r.top<rect(".inquiry-heading").bottom-1 || r.bottom>rect(".form-actions").top+1 ||
         scroller.scrollWidth>scroller.clientWidth+1) errors.push(["scroll",y,r.height,scroller.scrollWidth,scroller.clientWidth]);
      for(const selector of [".dismiss","[type=submit]",".basket-row select",".basket-row .chip","[name=email]"]) {
        const element=box.querySelector(selector);
        if(!element) continue;
        const a=element.getBoundingClientRect();
        if(!a.width || (scroller.contains(element) && (a.top<r.top || a.bottom>r.bottom))) continue;
        const hit=document.elementFromPoint(a.x+a.width/2,a.y+a.height/2);
        if(!element.contains(hit)) errors.push([selector,y,hit?.className]);
      }
    }
    return errors;
  });
  assert.deepEqual(failures,[]);
  const phone=dialog.locator("[name=phone]");
  await phone.fill("+1------");
  assert.equal(await phone.evaluate(el=>el.checkValidity()),false);
  await phone.fill("+1 202-555-0123");
  assert.equal(await phone.evaluate(el=>el.checkValidity()),true);
  await dialog.locator(".dismiss").click();
}

try {
  for(const [width,height,lang] of [
    [320,568,"de"],[360,740,"zh"],[375,667,"en"],[390,844,"en"],[430,932,"ar"],
    [768,1024,"ru"],[820,1180,"fr"],[821,768,"en"],[844,390,"en"],[1024,768,"en"],
    [1025,720,"es"],[1366,768,"en"],[1440,900,"pt"]
  ]) {
    const page=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900,reducedMotion:"reduce",serviceWorkers:"block"});
    page.setDefaultTimeout(10000);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    let writes=0;
    await page.route("**/*",r=>{
      if(r.request().method()!=="GET") { writes++; return r.abort(); }
      return new URL(r.request().url()).origin===base.origin ? r.continue() : r.abort();
    });
    await page.goto(new URL("products.html?cat=gym-tiles&lang="+lang,base).href);
    await page.waitForSelector(".compare-bar",{state:"attached"});
    await checkList(page);
    await checkDialog(page);
    const url=await page.locator("[data-grid] .card-open").first().getAttribute("href");
    await page.goto(new URL(url,base).href);
    await page.waitForSelector(".compare-bar",{state:"attached"});
    await page.click(".pd-actions [data-add]");
    const file=page.locator("dialog[open] [type=file]");
    await file.setInputFiles({name:"wrong.jpg",mimeType:"image/jpeg",buffer:Buffer.alloc(100)});
    assert.ok(await file.evaluate(el=>{
      const id=el.getAttribute("aria-describedby");
      return document.querySelectorAll("#"+id).length===1 && el.closest("dialog").contains(document.getElementById(id)) && !el.validity.valid;
    }));
    const basket=page.locator("dialog[open] form");
    await basket.locator(".discard-image").click();
    await basket.locator("[name=name]").fill("QA");
    await basket.locator("[name=email]").fill("qa@example.test");
    assert.ok(await basket.evaluate(form=>form.checkValidity()));
    assert.equal(await basket.locator("button").evaluateAll(buttons=>buttons.filter(b=>b.type==="submit").length),1);
    page.once("dialog",prompt=>prompt.dismiss());
    await basket.locator(".inquiry-scroll > .btn-line").click();
    await checkDialog(page);
    assert.equal(writes,0);
    assert.deepEqual(errors,[]);
    console.log(engine.name(),width,height,lang,"passed");
    await page.close();
  }
} finally { await browser.close(); }
