// Synthetic touch and viewport resize. No request body leaves the browser.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
const fixture=process.argv.includes("--fixture");
const motion=process.argv.includes("--motion");
const attachment=fileURLToPath(new URL("../assets/favicon.png",import.meta.url));
const items=Array.from({length:120},(_,i)=>({
  id:String(1000+i),title:"Rubber gym floor tiles · "+(i+1),category:"gym-tiles",
  images:["https://sc04.alicdn.com/test/"+i+".jpg"],unit:"Square Meter",currency:"USD",
  priceMin:9,priceMax:12,moq:100,leadTimeDays:7,specs:[["Thickness","20 mm"]],
  keywords:[],tiers:[],translations:[],options:[{name:"Blue 20 mm",image:1}]
}));
if(fixture) items[0].images.push("https://sc04.alicdn.com/test/second.jpg");
const {chromium,webkit}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const base="http://127.0.0.1:5187/soford/";
for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{channel:process.env.PW_CHANNEL||"msedge"}:{});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,
      hasTouch:true,deviceScaleFactor:2,serviceWorkers:"block",reducedMotion:motion?"no-preference":"reduce"});
    const animation=async (node,name)=>assert.equal(await node.evaluate(el=>getComputedStyle(el).animationName),motion?name:"none");
    page.setDefaultTimeout(12000);
    const errors=[],ids=[];
    const capture=async name=>{
      if(fixture && process.argv.includes("--screenshots") && engine===chromium)
        await page.screenshot({path:".test-results/inquiry-"+name+".png",scale:"css"});
    };
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/*",async route=>{
      const req=route.request();
      if(req.method()==="POST" && req.url()===base+"public/inquiries"){
        const body=req.postDataJSON();
        assert.ok(body.image && body.lines.length===2);
        ids.push(body.requestId);
        if(ids.length===1) return route.abort("failed");
        return route.fulfill({json:{received:true,number:"QA"}});
      }
      if(req.method()!=="GET") return route.abort();
      if(req.resourceType()==="image"){
        await new Promise(resolve=>setTimeout(resolve,250));
        return route.fulfill({contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="350" height="350"/>'});
      }
      if(!req.url().startsWith(base)) return route.abort();
      if(fixture) {
        const url=new URL(req.url()), path=url.pathname.slice(new URL(base).pathname.length);
        if(path==="public/site") return route.fulfill({json:{contacts:[{name:"QA",whatsapp:"+12025550123"}]}});
        if(path==="public/products") {
          const start=Number(url.searchParams.get("offset")),limit=Number(url.searchParams.get("limit"))||24;
          return route.fulfill({json:{total:items.length,size:items.length,items:items.slice(start,start+limit),
            extra:items.filter(p=>url.searchParams.get("ids")?.split(",").includes(p.id)),
            counts:{"gym-tiles":120},groups:[{id:"gym-tiles",first:items[0],count:120}],bases:["USD/Square Meter"]}});
        }
        if(["index.html","products.html","product.html"].includes(path) || /^assets\/(?:fonts\/)?[a-z0-9.-]+\.(js|css|woff2)$/i.test(path))
          return route.fulfill({path:fileURLToPath(new URL("../"+path,import.meta.url))});
        return route.abort();
      }
      if(req.url().includes("/public/")) await new Promise(resolve=>setTimeout(resolve,500));
      return route.continue();
    });
    await page.goto(base+"products.html?lang=en");
    const cards=page.locator("[data-grid] .card");
    for(let n=24;n<120;n+=24){
      await cards.nth(n-1).waitFor();
      await page.locator("[data-more] button").tap();
    }
    await cards.nth(119).scrollIntoViewIfNeeded();
    assert.equal(await cards.count(),120);
    const box=page.locator("dialog[open]");
    await cards.nth(119).locator("[data-add]").tap();
    await animation(box,"sheet-in");
    await box.locator("textarea").fill("Synthetic private draft");
    await box.locator(".dismiss").tap();
    await page.locator("dialog").waitFor({state:"detached"});
    await cards.nth(118).locator("[data-add]").tap();
    await box.locator(".jump-contact").tap();
    await page.setViewportSize({width:390,height:430});
    const name=box.locator("[name=name]");
    assert.ok(await name.evaluate(el=>el===document.activeElement));
    await page.waitForFunction(()=>{
      const r=document.activeElement.getBoundingClientRect();
      return document.activeElement===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    });
    await capture("keyboard");
    await name.pressSequentially("QA");
    assert.ok(await name.evaluate(el=>{
      const r=el.getBoundingClientRect();
      return el===document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    }));
    await box.locator("[name=email]").fill("qa@example.test");
    await box.locator("textarea").fill("Synthetic private draft");
    await box.locator("[type=file]").setInputFiles(attachment);
    await page.setViewportSize({width:844,height:390});
    const send=box.locator("[type=submit]");
    await send.tap();
    await page.waitForSelector('dialog form[aria-busy="false"]');
    assert.ok(await box.locator(".form-note[data-error]").isVisible());
    assert.equal(ids.length,1);
    assert.equal(await box.locator("textarea").inputValue(),"Synthetic private draft");
    await page.setViewportSize({width:390,height:844});
    await send.tap();
    await box.locator("[data-confirm]").waitFor();
    await animation(box.locator(".form-confirm"),"panel-in");
    await capture("received");
    assert.ok(ids[0] && ids.length===2 && ids[0]===ids[1]);
    const counts=await page.evaluate(()=>Object.fromEntries(Object.entries(sessionStorage)
      .filter(([k])=>k.startsWith("soford.metrics.")).map(([k,v])=>[k.slice(15),v])));
    assert.deepEqual(counts,{"other.started":"1","other.interrupted":"1","multi.started":"1",
      "other.message":"1","other.left_message":"1","multi.contact":"1","multi.message":"1",
      "multi.attachment":"1","multi.attempt":"2","multi.network":"1","multi.retry":"1","multi.received":"1"});
    assert.equal(await page.evaluate(()=>inquirySummary().multi.confirmationRate),1);
    await box.locator(".dismiss").tap();
    await page.locator("dialog").waitFor({state:"detached"});

    // Simulate a discarded document. A restored draft must not silently lose its file.
    await cards.nth(117).locator("[data-add]").tap();
    await name.fill("QA restore");
    await box.locator("textarea").fill("Restored message");
    const file=box.locator("[type=file]");
    const choose=async()=>{
      const chooser=page.waitForEvent("filechooser");
      await file.tap();
      await (await chooser).setFiles(attachment);
    };
    await choose();
    assert.equal(await page.evaluate(()=>clearInquiryMetrics()),false);
    await page.goto(base+"index.html?lang=en",{waitUntil:"domcontentloaded"});
    await page.goBack({waitUntil:"domcontentloaded"});
    await page.reload();
    await page.locator(".collection button:last-child").tap();
    assert.equal(await name.inputValue(),"QA restore");
    assert.equal(await box.locator("textarea").inputValue(),"Restored message");
    assert.ok(await file.evaluate(el=>!el.files.length && !el.validity.valid));
    await file.setInputFiles({name:"invalid.png",mimeType:"image/png",buffer:Buffer.from("invalid")});
    await page.waitForFunction(()=>!document.querySelector("dialog [type=file]").validity.valid);
    await choose();
    assert.ok(await file.evaluate(el=>el.files.length===1 && el.validity.valid));
    if(fixture) {
      await box.locator(".dismiss").tap();
      await cards.nth(116).locator("[data-add]").tap();
      const row=box.locator(".basket-row").first();
      const qty=row.locator("[type=number]");
      await row.locator(".quantity-control button").last().tap();
      assert.equal(await qty.inputValue(),"101");
      await row.locator(".quantity-control button").first().tap();
      assert.equal(await qty.inputValue(),"100");
      assert.ok(await row.locator(".quantity-control button").first().isDisabled());
      await row.locator(".quantity-control button").last().tap();
      await row.locator("select").first().selectOption("Blue 20 mm");
      await row.locator(".line-note").fill("Include this note");
      await row.locator(".remove-row").tap();
      assert.equal(await box.locator(".basket-row").count(),1);
      await box.locator(".undo-row").tap();
      assert.equal(await qty.inputValue(),"101");
      assert.equal(await row.locator("select").first().inputValue(),"Blue 20 mm");
      assert.equal(await row.locator(".line-note").inputValue(),"Include this note");
      await box.locator(".inquiry-scroll").evaluate(el=>el.scrollTop=0);
      await capture("basket");
      await box.locator(".chat-action").tap();
      const chat=page.locator(".chat-preview");
      const message=chat.locator("textarea");
      assert.match(await message.inputValue(),/Blue 20 mm .*101/);
      assert.doesNotMatch(await message.inputValue(),/Include this note|Restored message|QA restore|@/);
      await chat.locator(".chip").tap();
      assert.match(await message.inputValue(),/Include this note/);
      await capture("whatsapp");
      await message.fill("Edited & checked");
      const link=new URL(await chat.locator("footer a").getAttribute("href"));
      assert.equal(link.origin,"https://wa.me");
      assert.equal(link.searchParams.get("text"),"Edited & checked");
      await chat.locator(".dismiss").tap();
      assert.equal(await box.locator("textarea").inputValue(),"Restored message");
      page.once("dialog",d=>d.accept());
      await box.locator(".inquiry-scroll > .btn-line").tap();
      await box.getByText("Restore quote list and draft").tap();
      assert.equal(await qty.inputValue(),"101");
      for(const [width,height] of [[320,568],[375,430],[844,390],[768,1024]]) {
        await page.setViewportSize({width,height});
        await box.locator(".jump-contact").tap();
        await page.waitForFunction(()=>document.activeElement.name==="name");
        await page.waitForFunction(()=>{
          const field=document.activeElement;
          const scroll=field.closest(".inquiry-scroll");
          return scroll && scroll.scrollWidth<=scroll.clientWidth+1 &&
            [field,document.querySelector("dialog [type=submit]"),document.querySelector("dialog .chat-action")].every(node=>{
              const r=node.getBoundingClientRect();
              return node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
            });
        });
        await name.press("Enter");
        assert.ok(await box.locator("[name=email]").evaluate(el=>el===document.activeElement));
        await box.locator("[name=email]").blur();
        await box.locator(".inquiry-scroll").evaluate(el=>el.scrollTop=0);
      }
      await box.locator(".dismiss").tap();
      for(const lang of ["zh","de","ar"]) {
        await page.setViewportSize({width:360,height:640});
        await page.goto(base+"index.html?lang="+lang);
        await page.locator("#inquiry .chat-action").waitFor();
        await page.locator("#inquiry [name=quantity]").fill("500 m²");
        await page.locator("#inquiry [name=email]").fill("private@example.test");
        await page.locator("#inquiry .chat-action").tap();
        assert.match(await message.inputValue(),/500 m²/);
        assert.doesNotMatch(await message.inputValue(),/private@example.test/);
        await chat.locator(".dismiss").tap();
        await chat.waitFor({state:"detached"});
        const field=page.locator("#inquiry [name=name]");
        await field.fill("");
        await page.locator("#inquiry [type=submit]").tap();
        await page.locator('#inquiry [name=name][aria-invalid="true"]').waitFor();
        await field.fill("QA");
        assert.equal(await field.getAttribute("aria-invalid"),"false");
        await page.goto(base+"product.html?lang="+lang+"&id=1000");
        await page.locator(".pd-zoom").waitFor();
        const photo=page.locator(".pd-zoom img");
        assert.equal(await photo.evaluate(el=>getComputedStyle(el).animationName),"none");
        await page.locator(".pd-main .next").evaluate(btn=>{btn.click();btn.click();btn.click();});
        await page.waitForFunction(()=>document.querySelector(".pd-zoom img").classList.contains("photo-changed"));
        assert.match(await photo.getAttribute("src"),/second\.jpg/);
        await animation(photo,"photo-in");
        await page.locator(".pd-zoom").focus();
        await page.keyboard.press("Enter");
        await animation(page.locator(".viewer"),"panel-in");
        await page.keyboard.press("Escape");
        await page.locator(".viewer").waitFor({state:"detached"});
        assert.ok(await page.locator(".pd-zoom").evaluate(el=>el===document.activeElement));
        await page.locator(".dock .chat-link").tap();
        assert.match(await message.inputValue(),/SOFORD #1000/);
        await chat.locator(".dismiss").tap();
        await page.locator(".collection button:last-child").tap();
        assert.ok(await box.locator(".inquiry-scroll").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await box.locator(".dismiss").tap();
      }
    }
    assert.equal(ids.length,2);
    assert.deepEqual(errors,[]);
    console.log(engine.name(),120,counts);
  } finally { await browser.close(); }
}
