// Exercise the loading path against a local preview only. Hold the profile instead of timing the network.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const pw=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const base=new URL(process.env.SOFORD_PREVIEW || "http://127.0.0.1:5187/");
assert.ok(["localhost","127.0.0.1"].includes(base.hostname));
// CI serves synthetic cards and checked-in assets entirely inside the browser router.
const fixture=process.argv.includes("--fixture");
const items=Array.from({length:24},(_,index)=>({
  id:String(1000+index),category:"gym-tiles",title:"Rubber floor "+index,
  images:["https://sc04.alicdn.com/qa/"+index+(index===1 || index===2?".png":".jpg")],currency:"USD",unit:"Square Meter",
  priceMin:10,priceMax:12,moq:100,leadTimeDays:7,specs:[["Thickness","20 mm"]],
  tiers:[],options:[],translations:[],keywords:[]
}));
const engine=process.argv.includes("--webkit") ? pw.webkit : pw.chromium;
const browser=await engine.launch(engine===pw.chromium ? {channel:process.env.PW_CHANNEL || "msedge"} : {});
try {
  for(const width of [390,1440]) {
    const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:width===390?2:1,
      isMobile:width===390,hasTouch:width===390,serviceWorkers:"block",reducedMotion:"reduce"});
    page.setDefaultTimeout(6000);
    const errors=[];
    const capture=async name=>{
      if(!fixture || !process.argv.includes("--screenshots")) return;
      await page.screenshot({path:".test-results/catalog-"+width+"-"+name+".png"});
    };
    page.on("pageerror",e=>errors.push(e.message));
    const pngRequests=[], failedPng=[];
    let releasePage, rejectColor=true;
    let pending=new Promise(resolve=>{releasePage=resolve;});
    const photos=[];
    let resume, failed=true, originals=0, thumbs=0, blocked=0;
    const hold=new Promise(resolve=>{resume=resolve;});
    let releaseOld;
    const slowSearch=new Promise(resolve=>{releaseOld=resolve;});
    const lists=[];
    let releaseScripts;
    let scriptsReady=new Promise(resolve=>{releaseScripts=resolve;});
    await page.route("**/*",async route=>{
      const request=route.request(), url=new URL(request.url());
      if(request.method()!=="GET") { blocked++; return route.abort(); }
      if(url.origin===base.origin) {
        if(fixture && url.pathname.endsWith("/assets/shop.js")) await scriptsReady;
        if(url.searchParams.get("view")==="list") lists.push(url.searchParams);
        if(url.pathname.endsWith("/public/site")) {
          if(fixture && request.frame().url().includes("slow-profile")) {
            await pending;
            return route.fulfill({json:{}});
          }
          if(fixture && request.frame().url().includes("index.html"))
            return route.fulfill({json:{heroImage:"https://sc04.alicdn.com/unused.jpg",
              blocks:[{kind:"banner",key:"hero",lang:"en",title:"QA banner",
                image:"https://sc04.alicdn.com/desktop.jpg",mobile:"https://sc04.alicdn.com/mobile.jpg"}]}});
          if(fixture && request.frame().url().includes("product.html")) await pending;
          await hold;
          return route.fulfill({json:{company:"QA",contacts:[{name:"QA",whatsapp:"+12025550123"}],
            blocks:[{kind:"category",key:"gym-tiles",title:"QA tiles",lang:"en",text:"QA category"}]}});
        }
        if(url.searchParams.get("view")==="suggest")
          return route.fulfill({json:{suggestions:[url.searchParams.get("q")]}});
        if(url.searchParams.get("view")==="list" && url.searchParams.get("q")) {
          const term=url.searchParams.get("q");
          if(term==="older") await slowSearch;
          return route.fulfill({json:{items:[{...items[0],title:term}],total:1}});
        }
        if(fixture) {
          const path=url.pathname.slice(base.pathname.length);
          if(path==="public/products") {
            if(rejectColor && url.searchParams.get("color")==="blue" && width===390) {
              rejectColor=false;
              return route.fulfill({status:503,body:""});
            }
            if(url.searchParams.get("view")==="list") assert.equal(url.searchParams.get("cards"),"1");
            if(url.searchParams.get("view")!=="product" && !request.frame().url().includes("slow-profile")) await pending;
            const multi=url.searchParams.get("view")==="product" && url.searchParams.get("id")==="1001";
            const rows=multi ? items.map((p,i)=>i===1?{...p,images:[...p.images,items[3].images[0],items[4].images[0]]}:p) : items;
            return route.fulfill({json:{items:rows,description:"QA description",extra:[],total:items.length,size:items.length,
              groups:[{id:"gym-tiles",first:items[0],count:items.length}],
              counts:{"gym-tiles":items.length},bases:["USD/Square Meter"]}});
          }
          if(["products.html","index.html","product.html"].includes(path) || /^assets\/(?:fonts\/)?[a-z0-9.-]+\.(?:js|css|png|woff2)$/i.test(path)) {
            const {fileURLToPath}=await import("node:url");
            return route.fulfill({path:fileURLToPath(new URL("../"+path,import.meta.url))});
          }
          return route.abort();
        }
        return route.continue();
      }
      if(request.resourceType()!=="image") return route.abort();
      photos.push(url.pathname);
      if(url.pathname.endsWith(".webp")) thumbs++; else originals++;
      if(url.pathname.includes("/qa/1.png")) pngRequests.push(url.pathname);
      if(url.pathname.includes("/qa/2.png")) failedPng.push(url.pathname);
      if(failed && !url.pathname.endsWith("/qa/1.png_200x200.jpg_.webp")) return route.abort();
      return route.fulfill({contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250"><rect width="400" height="250"/></svg>'});
    });
    const catalog=new URL("products.html?lang=en&cat=gym-tiles",base);
    if(fixture){
      const early=page.waitForRequest(r=>new URL(r.url()).searchParams.get("view")==="list");
      await page.goto(catalog.href,{waitUntil:"commit"});
      const params=new URL((await early).url()).searchParams;
      assert.equal(params.get("lang"),"en");
      assert.equal(params.get("cat"),"gym-tiles");
      releaseScripts();
      await page.waitForLoadState("domcontentloaded");
    } else await page.goto(catalog.href,{waitUntil:"domcontentloaded"});
    const placeholder=fixture ? await page.locator("[data-grid] .skeleton").first().boundingBox() : null;
    releasePage();
    const card=page.locator("[data-grid] .card").first();
    await card.locator(".image-retry").waitFor();
    assert.equal(lists.length,1,"initial list request must be reused");
    assert.ok(thumbs>0 && originals>0);
    if(fixture) {
      const box=await card.boundingBox();
      console.log(width,"catalog placeholder → card",placeholder,box);
      assert.ok(Math.abs(box.width-placeholder.width)<2);
      assert.ok(Math.abs(box.y-placeholder.y)<12 && Math.abs(box.height-placeholder.height)<16);
      assert.equal(await page.locator(".skeleton").count(),0);
      await page.waitForFunction(()=>document.querySelector("[data-grid] .card:nth-child(2) img")?.naturalWidth===400);
      await page.locator("[data-grid] .card").nth(2).locator(".image-retry").waitFor();
      assert.deepEqual(failedPng,["/qa/2.png_350x350.jpg_.webp","/qa/2.png_200x200.jpg_.webp","/qa/2.png"]);
      assert.equal(pngRequests.length,2);
      assert.ok(pngRequests[0].endsWith("_350x350.jpg_.webp"));
      assert.ok(pngRequests[1].endsWith("_200x200.jpg_.webp"));
    }
    assert.ok(await page.locator(".mega-line img[data-menu-src]").count());
    assert.equal(await card.locator(".card-id b").innerText(),"SOFORD");
    const remaining=await page.locator("[data-grid] img[data-card-src]").count();
    assert.ok(remaining>0);
    failed=false;
    await card.locator(".image-retry").click();
    await page.waitForFunction(()=>document.querySelector("[data-grid] img").naturalWidth===400);
    assert.equal(await card.locator("img").first().evaluate(i=>getComputedStyle(i).objectFit),"contain");
    await card.locator("[data-add]").click();
    const dialog=page.locator("dialog[open]");
    await dialog.locator("textarea").fill("Keep this draft");
    assert.equal(await dialog.locator(".form-actions a").count(),0);
    resume();
    await dialog.locator(".form-actions a").waitFor();
    assert.equal(await dialog.locator("textarea").inputValue(),"Keep this draft");
    await dialog.locator(".dismiss").click();
    assert.equal(await page.locator("[data-heading]").textContent(),"QA tiles");
    assert.ok((await card.locator(".card-tag").textContent()).includes("QA tiles"));
    await page.locator("[data-grid] [data-add]").nth(1).click();
    await dialog.locator(".jump-contact").click();
    assert.ok(await dialog.locator("[name=name]").evaluate(el=>el===document.activeElement));
    await dialog.locator(".dismiss").click();
    const last=page.locator("[data-grid] .card").last();
    await last.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>document.querySelector("[data-grid] .card:last-child img").naturalWidth===400);
    const search=page.locator("[data-search]");
    const oldRequest=page.waitForRequest(r=>{
      const params=new URL(r.url()).searchParams;
      return params.get("view")==="list" && params.get("q")==="older";
    });
    await search.fill("older");
    await oldRequest;
    await search.fill("latest");
    await page.waitForFunction(()=>document.querySelector("[data-grid] h3")?.textContent==="latest");
    releaseOld();
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.equal(await card.locator("h3").textContent(),"latest");
    if(fixture) {
      assert.equal(await card.locator(".card-thickness").innerText(),"20 mm");
      await page.locator("[data-clear=q]").click();
      await page.waitForFunction(()=>!document.querySelector("[data-grid]").hasAttribute("aria-busy"));
      assert.equal(await search.inputValue(),"");
      await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
      await page.waitForFunction(()=>document.querySelector("[data-grid] img")?.naturalWidth===400);
      await capture("grid");
      await card.locator("[data-preview]").click();
      await page.locator(".preview-box .dismiss").click();
      await card.locator("[data-pick]").check();
      assert.equal(await page.locator(".compare-bar:visible").count(),1);
      await card.locator("[data-pick]").uncheck();
      if(width===390) {
        const trigger=page.locator(".filter-open");
        await trigger.click();
        const sheet=page.locator(".filter-sheet[open]");
        await sheet.locator("[data-facet=color]").fill("blue");
        await sheet.locator(".filter-done").filter({hasText:"Try again"}).click();
        await page.waitForFunction(()=>location.search.includes("color=blue"));
        await capture("filters");
        const panel=await sheet.locator(".filter-panel").boundingBox();
        for(const selector of ["footer .btn-line",".filter-done"]) {
          const rect=await sheet.locator(selector).boundingBox();
          assert.ok(rect.y>=panel.y+panel.height-1 && rect.y+rect.height<=844);
        }
        await sheet.locator("footer .btn-line").click();
        await sheet.locator(".filter-done").click();
        await page.waitForFunction(()=>document.activeElement===document.querySelector(".filter-open"));
        assert.equal(await page.locator("[data-clear]").count(),0);
      } else {
        await page.locator("[data-facet=color]").fill("blue");
        await page.locator("[data-clear=color]").waitFor();
        await page.locator(".reset-filters").click();
      }
      await page.waitForFunction(()=>!document.querySelector("[data-grid]").hasAttribute("aria-busy"));
      assert.ok(!new URL(page.url()).searchParams.has("color"));
      await page.locator("[data-sort]").selectOption("moq");
      await page.waitForFunction(()=>location.search.includes("sort=moq"));
      const link=page.locator("[data-grid] .card-open").nth(12);
      await link.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
      const scroll=await page.evaluate(()=>scrollY);
      await link.click();
      await page.locator(".pd-zoom").waitFor();
      await page.goBack({waitUntil:"domcontentloaded"});
      await page.waitForFunction(()=>document.querySelector("[data-grid] .card:nth-child(13)"));
      assert.equal(await page.locator("[data-sort]").inputValue(),"moq");
      await page.waitForFunction(y=>Math.abs(scrollY-y)<5,scroll);
      pending=new Promise(resolve=>{releasePage=resolve;});
      photos.length=0;
      await page.goto(new URL("index.html?lang=en",base).href,{waitUntil:"domcontentloaded"});
      await page.waitForFunction(()=>document.querySelector(".hero-main")?.naturalWidth===400);
      assert.equal(await page.locator("[data-featured] .skeleton").count(),4);
      const hero=await page.locator(".hero-main").boundingBox();
      releasePage();
      await page.locator("[data-featured] .card").first().waitFor();
      assert.deepEqual(await page.locator(".hero-main").boundingBox(),hero);
      assert.deepEqual(photos.filter(p=>/^\/(mobile|desktop|unused)\.jpg$/.test(p)),[width===390?"/mobile.jpg":"/desktop.jpg"]);
      assert.ok(!photos.includes("/qa/1.png"));
      assert.equal(await page.locator("[data-scene] img:not([loading=lazy])").count(),0);
      pending=new Promise(resolve=>{releasePage=resolve;});
      await page.goto(new URL("index.html?lang=en&slow-profile",base).href,{waitUntil:"domcontentloaded"});
      await page.waitForFunction(()=>document.querySelector(".hero-preview")?.naturalWidth===400);
      releasePage();
      await page.waitForFunction(()=>document.querySelector(".hero-main")?.naturalWidth===400 && !document.querySelector(".hero-preview"));
      assert.equal(await page.locator(".category-reserve").count(),0);
      pending=new Promise(resolve=>{releasePage=resolve;});
      photos.length=0;
      await page.goto(new URL("product.html?id=1000&lang=en",base).href,{waitUntil:"domcontentloaded"});
      await page.waitForFunction(()=>document.querySelector(".pd-zoom img")?.naturalWidth===400);
      assert.equal(await page.locator(".product-placeholder").count(),0);
      assert.equal(photos.filter(p=>p==="/qa/0.jpg").length,1);
      assert.equal(await page.locator(".pd-main .next,.pd-thumbs:visible").count(),0);
      await page.locator(".pd-zoom").click();
      assert.equal(await page.locator(".viewer .prev").count(),0);
      await page.keyboard.press("Escape");
      releasePage();
      await page.locator(".dock .chat-link").waitFor({state:"attached"});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      await page.goto(new URL("product.html?id=1001&lang=en",base).href);
      await page.locator(".pd-zoom").waitFor();
      await capture("detail");
      const thumbs=page.locator(".pd-thumbs button");
      await thumbs.first().press("End");
      assert.equal(await thumbs.last().getAttribute("aria-current"),"true");
      await thumbs.last().press("ArrowLeft");
      assert.equal(await page.locator(".pd-main output").innerText(),"2 / 3");
      await page.locator(".pd-zoom").click();
      const zoom=page.locator(".zoom-toggle");
      await zoom.click();
      assert.equal(await zoom.getAttribute("aria-pressed"),"true");
      await page.locator(".viewer .next").click();
      assert.equal(await zoom.getAttribute("aria-pressed"),"false");
      await page.keyboard.press("Escape");
      assert.equal(await page.locator(".pd-main output").innerText(),"3 / 3");
      if(process.argv.includes("--layouts")) {
        for(const lang of ["zh","de","ar"]) {
          const widths=width===390 ? [320,360,390,768] : [1024,1025,1366,1920];
          for(const path of ["products.html?cat=gym-tiles","product.html?id=1001"]) {
            await page.goto(new URL(path+"&lang="+lang,base).href);
            await page.waitForSelector(path.startsWith("products")?"[data-grid] .card":".pd-zoom");
            for(const w of widths) {
              await page.setViewportSize({width:w,height:w===320?568:844});
              const issue=await page.evaluate(()=>{
                if(document.documentElement.scrollWidth>innerWidth) return "document";
                for(const el of document.querySelectorAll(".card-facts,.card-tools,.card-actions,.pd-actions,.pd-buy,.specs,.toolbar"))
                  if(el.scrollWidth>el.clientWidth+1) return el.className;
              });
              assert.ok(!issue,[lang,path,w,issue].join(" "));
              if(w<=1024 && path.startsWith("products")) {
                await page.locator(".filter-open").click();
                assert.ok(await page.locator(".filter-sheet footer").evaluate(el=>el.scrollWidth<=el.clientWidth && el.getBoundingClientRect().bottom<=innerHeight));
                await page.keyboard.press("Escape");
                await page.waitForSelector(".filter-sheet",{state:"detached"});
              }
            }
          }
        }
        console.log(engine.name(),width,"24 translated layouts passed");
      }
      // A saved selection must be included in the only request, even at a clean URL.
      await page.evaluate(()=>{
        sessionStorage.setItem("soford.compare",JSON.stringify(["1001"]));
        localStorage.setItem("soford.lang","ar");
      });
      lists.length=0;
      await page.goto(new URL("products.html",base).href);
      await card.waitFor();
      assert.equal(lists.length,1);
      assert.equal(lists[0].get("lang"),"ar");
      assert.ok(lists[0].get("ids").split(",").includes("1001"));
      if(width===390) {
        await page.evaluate(()=>sessionStorage.clear());
        await page.setViewportSize({width:390,height:844});
        await page.addInitScript(()=>{
          Object.defineProperty(window,"devicePixelRatio",{value:3});
          Object.defineProperty(navigator,"connection",{value:{effectiveType:"3g"}});
        });
        photos.length=0;
        lists.length=0;
        scriptsReady=new Promise(resolve=>{releaseScripts=resolve;});
        const firstPhotos=["/qa/0.jpg","/qa/1.png"].map(path=>path+"_350x350.jpg_.webp");
        const earlyImages=firstPhotos.map(path=>page.waitForRequest(r=>new URL(r.url()).pathname===path));
        await page.goto(catalog.href,{waitUntil:"commit"});
        await Promise.all(earlyImages);
        releaseScripts();
        await page.waitForFunction(()=>document.querySelector("[data-grid] .card:nth-child(2) img")?.naturalWidth===400);
        assert.equal(lists.length,1);
        for(const path of firstPhotos) assert.equal(photos.filter(p=>p===path).length,1,path);
        assert.equal(await card.locator("img").first().getAttribute("src"),"https://sc04.alicdn.com"+firstPhotos[0]);
        const lastCard=page.locator("[data-grid] .card").last();
        await lastCard.scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>document.querySelector("[data-grid] .card:last-child img").naturalWidth===400);
      }
    }
    assert.deepEqual(errors,[]);
    assert.equal(blocked,0);
    console.log(engine.name(),width,remaining,"deferred cards, retry, late profile, contact jump, stale search passed");
    await page.close();
  }
} finally { await browser.close(); }
