// Cold synthetic samples only. No writes, third-party scripts or service workers.
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const live=process.argv.includes("--live");
const constrained=process.argv.includes("--slow-mobile");
const base=new URL(live?"https://stepnex.cn/soford/":"http://127.0.0.1:5187/soford/");
const browser=await chromium.launch({channel:process.env.PW_CHANNEL || "msedge"});
const p95=values=>values.length ? values.sort((a,b)=>a-b)[Math.ceil(values.length*.95)-1] : null;
try {
  for(const width of constrained?[390]:[390,1440]){
    const samples=[];
    for(let run=0;run<5;run++){
      const utc=new Date().toISOString();
      const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390,
        deviceScaleFactor:constrained?3:width===390?2:1,hasTouch:width===390,serviceWorkers:"block"});
      if(constrained){
        const client=await page.context().newCDPSession(page);
        await client.send("Network.enable");
        await client.send("Network.emulateNetworkConditions",{offline:false,latency:180,
          downloadThroughput:200000,uploadThroughput:75000,connectionType:"cellular3g"});
        await page.addInitScript(()=>Object.defineProperty(navigator,"connection",{value:{effectiveType:"3g"}}));
      }
      await page.route("**/*",route=>{
        const req=route.request(),url=new URL(req.url());
        const allowed=url.origin===base.origin && url.pathname.startsWith(base.pathname)
          || req.resourceType()==="image" && url.origin==="https://sc04.alicdn.com";
        return req.method()==="GET" && allowed ? route.continue() : route.abort();
      });
      await page.addInitScript(()=>{
        const seen=new Set(),fallback=new Set();
        window.sample={first:null,lcp:null,seen,fallback,longTasks:[]};
        new PerformanceObserver(list=>{
          for(const task of list.getEntries()) window.sample.longTasks.push([task.startTime,task.duration]);
        }).observe({type:"longtask",buffered:true});
        new PerformanceObserver(list=>{
          window.sample.lcp=Math.round(list.getEntries().at(-1).startTime);
        }).observe({type:"largest-contentful-paint",buffered:true});
        for(const event of ["load","error"]) document.addEventListener(event,e=>{
          const img=e.target;
          if(!img.matches?.("[data-grid] .card-img > img:first-child")) return;
          seen.add(img);
          if(event==="error" && img.dataset.fallback && img.src!==img.dataset.fallback) fallback.add(img);
          if(event==="load" && img===document.querySelector("[data-grid] .card-img > img:first-child")) {
            const loaded=performance.now();
            const resource=performance.getEntriesByName(img.currentSrc,"resource").at(-1);
            img.decode().then(()=>{
              if(window.sample.first!==null) return;
              const first=performance.now();
              Object.assign(window.sample,{photo:resource,first:Math.round(first),decodeWait:Math.round(first-loaded),
                imageStart:resource ? Math.round(resource.startTime) : null,
                imageDuration:resource ? Math.round(resource.duration) : null,
                loadDelay:resource ? Math.round(loaded-resource.responseEnd) : null});
            }).catch(()=>{});
          }
        },true);
      });
      try {
        await page.goto(new URL("products.html?cat=gym-tiles&lang=en",base).href,{waitUntil:"domcontentloaded",timeout:45000});
        await page.waitForFunction(()=>window.sample.first!==null,null,{timeout:15000}).catch(()=>{});
        await page.waitForTimeout(2000);
        samples.push(await page.evaluate(utc=>{
          const {first,lcp,seen,fallback,imageStart,imageDuration,loadDelay,decodeWait}=window.sample;
          const api=performance.getEntriesByType("resource").filter(r=>new URL(r.name).pathname.endsWith("/public/products") && new URL(r.name).searchParams.get("view")==="list");
          const nav=performance.getEntriesByType("navigation")[0];
          const assets=performance.getEntriesByType("resource").filter(r=>{
            const url=new URL(r.name);
            return url.origin===location.origin && /\/assets\/(?:v\/[a-f0-9]{24}\/)?(site\.css|i18n-extra\.js|i18n\.js|shop\.js|site\.js)$/.test(url.pathname);
          }).map(r=>({file:new URL(r.name).pathname.split("/").pop(),bytes:r.encodedBodySize,start:Math.round(r.startTime),
            end:Math.round(r.responseEnd),status:r.responseStatus}));
          const cutoff=api[0]?.startTime ?? nav.domContentLoadedEventEnd;
          const longTaskMs=Math.round(window.sample.longTasks.reduce((total,[start,duration])=>
            total+Math.max(0,Math.min(duration,cutoff-start)),0));
          const timing=r=>r?.requestStart ? {
            dns:Math.round(r.domainLookupEnd-r.domainLookupStart),
            connect:Math.round(r.connectEnd-r.connectStart),
            tls:r.secureConnectionStart?Math.round(r.connectEnd-r.secureConnectionStart):0,
            wait:Math.round(r.responseStart-r.requestStart),download:Math.round(r.responseEnd-r.responseStart),
            bytes:r.encodedBodySize,protocol:r.nextHopProtocol
          } : null;
          return {documentTiming:timing(nav),imageTiming:timing(window.sample.photo),
            catalogMs:api[0]?.serverTiming.find(t=>t.name==="catalog")?.duration??null,
            assets,longTaskMs,documentEnd:Math.round(nav.responseEnd),domReady:Math.round(nav.domContentLoadedEventEnd),
            utc,first,lcp,imageStart,imageDuration,loadDelay,decodeWait,
            apiStart:api.length ? Math.round(api[0].startTime) : null,
            apiEnd:api.length ? Math.round(api[0].responseEnd) : null,
            apiWait:api.length ? Math.round(api[0].responseStart-api[0].requestStart) : null,
            apiDownload:api.length ? Math.round(api[0].responseEnd-api[0].responseStart) : null,
            apiBytes:api[0]?.encodedBodySize,apiDecoded:api[0]?.decodedBodySize,
            status:api[0]?.responseStatus,images:seen.size,fallback:fallback.size,list:api.map(r=>Math.round(r.duration))};
        },utc));
      } catch(error) {
        if(error.name!=="TimeoutError") throw error;
        samples.push({utc,error:"navigation-timeout",list:[]});
      } finally {
        await page.close();
      }
    }
    console.log(JSON.stringify({base:base.href,width,profile:constrained?"simulated-3g":"unthrottled",samples,listP95:p95(samples.flatMap(s=>s.list))}));
    if(samples.some(s=>!s.first || !s.lcp || s.list.length!==1 || s.status!==200 || s.imageDuration==null || s.assets.length!==5 || s.assets.some(a=>a.status!==200))) process.exitCode=1;
  }
} finally { await browser.close(); }
