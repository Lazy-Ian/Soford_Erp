// Offline homepage layout checks. All network requests are intercepted.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
const pw=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const engine=process.argv.includes("--webkit") ? pw.webkit : pw.chromium;
const browser=await engine.launch(engine===pw.chromium ? {channel:process.env.PW_CHANNEL || "msedge"} : {});
const categories=["gym-tiles","rubber-rolls","outdoor-playground","artificial-grass","eva-mats"];
const colors=["484d50","b69a7e","a65042","50753b","457295"];
const origin="http://127.0.0.1:5187";
try {
  const page=await browser.newPage({serviceWorkers:"block"});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  let count=5;
  await page.route("**/*",route=>{
    const req=route.request(), url=new URL(req.url());
    if(req.method()!=="GET") throw Error("Unexpected submission");
    if(url.hostname==="sc04.alicdn.com"){
      const color=colors[Number(url.pathname[1])];
      return route.fulfill({contentType:"image/svg+xml",body:`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="500"><rect width="600" height="500" fill="#${color}"/></svg>`});
    }
    if(url.origin!==origin) return route.abort();
    const path=url.pathname.slice("/soford/".length);
    if(path==="public/site") return route.fulfill({json:{blocks:[{kind:"category",key:"rubber-rolls",lang:"de",title:"Gummibodenbeläge für großflächige Trainingsbereiche"}]}});
    if(path==="public/products") return route.fulfill({json:categories.slice(0,count).map((category,i)=>({
      category,id:String(i+1),title:category,images:["https://sc04.alicdn.com/"+i+".jpg"],
      priceMin:10,priceMax:12,currency:"USD",unit:"Square Meter",moq:100,leadTimeDays:7,
      specs:[["Thickness","20 mm"]],tiers:[],options:[],translations:[],keywords:[]
    }))});
    if(path==="index.html" || /^assets\/(?:fonts\/)?[a-z0-9.-]+\.(js|css|png|woff2)$/i.test(path))
      return route.fulfill({path:fileURLToPath(new URL("../"+path,import.meta.url))});
    return route.abort();
  });
  if(process.argv.includes("--metrics") && engine===pw.chromium){
    await page.addInitScript(()=>{
      window.metrics={lcp:0,cls:0};
      new PerformanceObserver(list=>{
        for(const e of list.getEntries()) metrics.lcp=e.startTime;
      }).observe({type:"largest-contentful-paint",buffered:true});
      new PerformanceObserver(list=>{
        for(const e of list.getEntries()) if(!e.hadRecentInput) metrics.cls+=e.value;
      }).observe({type:"layout-shift",buffered:true});
    });
    for(const width of [390,1440]){
      await page.setViewportSize({width,height:844});
      for(let i=0;i<5;i++){
        await page.goto(origin+"/soford/index.html?lang=en");
        await page.waitForSelector(".hero-categories");
        await page.waitForTimeout(600);
        console.log(width,await page.evaluate(()=>({...window.metrics,requests:performance.getEntriesByType("resource").length})));
      }
    }
  }
  for(const lang of ["en","zh","de","ar"]){
    await page.goto(origin+"/soford/index.html?lang="+lang);
    await page.waitForSelector(".hero-categories");
    await page.waitForFunction(()=>document.querySelector("[data-fonts]").media==="all");
    assert.equal(await page.locator('link[href*="fonts.googleapis.com"],link[href*="fonts.gstatic.com"]').count(),0);
    assert.ok(await page.evaluate(async()=>{
      const loaded=await Promise.all(["700 18px Archivo","400 16px Inter"].map(font=>document.fonts.load(font,"Soford")));
      return loaded.every(faces=>faces.length && faces.every(face=>face.status==="loaded"));
    }));
    assert.equal(await page.locator("html").getAttribute("lang"),lang);
    assert.equal(await page.locator(".cat").count(),5);
    if(lang==="de") assert.equal(await page.locator(".cat").first().getAttribute("data-category"),"rubber-rolls");
    for(const width of [320,375,390,430,600,768,820,821,1024,1025,1366,1440,1920]){
      await page.setViewportSize({width,height:844});
      const issues=await page.evaluate(()=>{
        const failed=[];
        if(document.documentElement.scrollWidth>innerWidth) failed.push("page overflow");
        for(const el of document.querySelectorAll(".hero h1,.hero-actions a,.cat,.cat-body,.stat,.section-head,.hero-categories a")){
          // Font ascenders can exceed line-height on visible headings. Check clipping at the container.
          const clipped=getComputedStyle(el).overflowY!=="visible" && el.scrollHeight>el.clientHeight+1;
          if(el.scrollWidth>el.clientWidth+1 || clipped) failed.push([el.tagName,el.className,el.textContent.slice(0,18),el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight].join("/"));
        }
        const [first,...others]=[...document.querySelectorAll(".cat")].map(el=>el.getBoundingClientRect());
        if(innerWidth>1024 && first.height<others[0].height*1.8) failed.push("feature height");
        if(innerWidth<=1024 && first.width!==document.querySelector(".cats").getBoundingClientRect().width) failed.push("feature width");
        for(const link of document.querySelectorAll(".cat")){
          const params=new URL(link.href).searchParams;
          if(params.get("cat")!==link.dataset.category || params.get("lang")!==document.documentElement.lang) failed.push("link");
        }
        return failed;
      });
      if(issues.length) errors.push(lang+" "+width+" "+issues.join(", "));
      if(process.argv.includes("--screenshots") && lang==="en" && [390,1440].includes(width)){
        for(const selector of [".hero","#products"])
          await page.locator(selector).screenshot({path:".test-results/home-"+width+selector.slice(1)+".png",
            style:".site-header,.dock,.to-top { visibility:hidden !important }"});
        await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
      }
    }
    assert.deepEqual(errors,[]);
    console.log(engine.name(),lang,"13 widths passed");
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin+"/soford/index.html?lang=ar");
  await page.waitForSelector(".hero-categories");
  await page.evaluate(()=>{
    window.entrances=0;
    document.querySelector("#applications").addEventListener("animationstart",e=>{
      if(e.animationName==="section-in") window.entrances++;
    });
  });
  const menu=page.locator(".menu-toggle");
  await menu.hover();
  await page.mouse.down();
  await page.waitForFunction(()=>parseFloat(getComputedStyle(document.querySelector(".menu-toggle")).scale)<1);
  await page.mouse.move(1,1);
  await page.mouse.up();
  await menu.press("Enter");
  assert.equal(await page.locator(".nav").evaluate(el=>getComputedStyle(el).animationName),"menu-in");
  await page.keyboard.press("Escape");
  assert.ok(await menu.evaluate(el=>el===document.activeElement));
  const scrollIn=()=>page.locator("#applications").evaluate(el=>scrollBy({top:el.getBoundingClientRect().top-innerHeight*.8,behavior:"instant"}));
  await scrollIn();
  await page.waitForFunction(()=>window.entrances===1);
  await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
  await page.waitForTimeout(450);
  await scrollIn();
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>window.entrances),1);
  await page.evaluate(()=>document.documentElement.classList.add("light-catalog"));
  await menu.press("Enter");
  assert.equal(await page.locator(".nav").evaluate(el=>getComputedStyle(el).animationName),"none");
  for(count=1;count<=4;count++){
    await page.goto(origin+"/soford/index.html?lang=en");
    await page.waitForSelector(".cat");
    assert.equal(await page.locator(".cat").count(),count);
    assert.equal(await page.locator(".cat").last().evaluate(el=>Math.abs(el.getBoundingClientRect().right-el.parentElement.getBoundingClientRect().right)<1),true);
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
