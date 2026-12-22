import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../assets/shop.js", import.meta.url), "utf8");

function setup() {
  const storage = new Map();
  const context = vm.createContext({
    document: { body: { dataset: { page: "product" } } },
    sessionStorage: {
      getItem: key => storage.get(key),
      setItem: (key,value) => storage.set(key,value),
      removeItem: key => storage.delete(key),
    }
  });
  vm.runInContext(source, context);
  return context;
}

test("drafts survive language switches, stay separated by product and clear on success", () => {
  const context = setup();
  function open(id) {
    const fields = {message:{value:"Default"}, email:{value:""}, product:{tagName:"INPUT"}, website:{value:""}};
    const events = {};
    const form = {
      dataset:{}, elements:fields, querySelectorAll:()=>[], querySelector:()=>null,
      addEventListener:(name,fn)=>{ events[name] = fn; }
    };
    const clear = context.bindDraft(form,{id});
    return {fields, events, clear};
  }
  const first = open("one");
  first.fields.message.value = "My size and delivery address";
  first.fields.email.value = "buyer@example.org";
  first.fields.website.value = "trap";
  first.events.input();
  assert.equal(open("two").fields.email.value,"");
  const restored = open("one");
  assert.equal(restored.fields.message.value,first.fields.message.value);
  assert.equal(restored.fields.email.value,first.fields.email.value);
  assert.equal(restored.fields.website.value,"");
  restored.clear();
  assert.equal(open("one").fields.message.value,"Default");
});

test("optional storage and all eight shopping translations", () => {
  const context = setup();
  context.sessionStorage = null;
  context.save("test",42);
  assert.equal(context.saved("test",0),0);
  assert.ok(vm.runInContext("Object.values(shopLabels).every(values=>values.length===8 && values.every(Boolean))",context));
});

test("tier thresholds never infer prices from ranges or unknown units of money", () => {
  const {tierPrice} = setup();
  const p = {moq:10,currency:"EUR",priceMin:5,priceMax:12,tiers:[{quantity:20,price:12},{quantity:100,price:5}]};
  assert.equal(tierPrice(p,9),null);
  assert.equal(tierPrice(p,10),null);
  assert.equal(tierPrice(p,20),12);
  assert.equal(tierPrice(p,99),12);
  assert.equal(tierPrice(p,100),5);
  assert.equal(tierPrice({...p,currency:""},100),null);
  assert.equal(tierPrice({...p,tiers:[]},100),null);
});

test("translated product does not mutate the published snapshot", () => {
  const context = setup();
  context.document.documentElement = {lang:"zh"};
  const p={title:"Tile",specs:[["Color","Blue"]],translations:[{lang:"zh",field:"Color",value:"蓝色"}]};
  assert.equal(context.localProduct(p).specs[0][1],"蓝色");
  assert.equal(p.specs[0][1],"Blue");
  context.document.documentElement.lang="de";
  assert.equal(context.localProduct(p),p);
});

test("high density cards respect data saver and preserve unrelated image URLs", () => {
  const ctx = setup();
  ctx.devicePixelRatio = 3;
  assert.equal(ctx.cardImageWidth(),500);
  ctx.navigator = {connection:{saveData:true}};
  assert.equal(ctx.cardImageWidth(),350);
  ctx.navigator = {deviceMemory:2};
  assert.equal(ctx.cardImageWidth(),350);
  ctx.navigator = {deviceMemory:8,connection:{effectiveType:"4g"}};
  assert.equal(ctx.lightCatalog(),false);
  ctx.navigator.connection = {effectiveType:"2g"};
  assert.equal(ctx.cardImageWidth(),350);
  assert.equal(ctx.thumbUrl("https://example.test/photo.jpg",500),"https://example.test/photo.jpg");
});

test("two-column thumbnails account for width, density, layout and data saver",()=>{
  const ctx = setup();
  ctx.innerWidth = 390;
  ctx.devicePixelRatio = 1;
  ctx.navigator = {connection:{saveData:true}};
  assert.equal(ctx.catalogImageWidth(),200);
  assert.equal(ctx.cardImageWidth(),350);
  ctx.devicePixelRatio = 2;
  assert.equal(ctx.catalogImageWidth(),350);
  ctx.devicePixelRatio = 1;
  for (const width of [320,445,1440]) {
    ctx.innerWidth = width;
    assert.equal(ctx.catalogImageWidth(),350);
  }
});

test("attachment metadata matches the server size limits",()=>{
  const ctx=setup();
  for (const size of [45,524288]) assert.equal(ctx.validFileMetadata({type:"image/png",size}),true);
  for (const size of [0,44,524289]) assert.equal(ctx.validFileMetadata({type:"image/png",size}),false);
  assert.equal(ctx.validFileMetadata({type:"image/jpeg",size:100}),false);
});

test("area estimate rounds to whole square metres and respects MOQ",()=>{
  const {areaQuantity}=setup();
  assert.equal(areaQuantity(1000,"ft²",10),93);
  assert.equal(areaQuantity(4.1,"m²",8),8);
  assert.equal(areaQuantity(10.01,"m²",1),11);
  for(const n of [NaN,Infinity,-1,0,2147483648]) assert.equal(areaQuantity(n,"m²",1),null);
});

test("area parsing follows the chosen language and rejects malformed groups",()=>{
  const {parseArea}=setup();
  for (const [value,lang] of [["3,500.5","en"],["3.500,5","de"],["3 500,5","fr"],["٣٬٥٠٠٫٥","ar"],["3500,5","pt"]])
    assert.equal(parseArea(value,lang),3500.5);
  for (const invalid of ["35,00","3,,500","3,500,","0,005","1.2.3","-5","1e9"])
    assert.ok(Number.isNaN(parseArea(invalid,"en")));
});

test("tab recovery retains only digest, time and ID and honors expiry",async()=>{
  const ctx=setup();
  let cache=null, n=0;
  ctx.SITE={inquiryEndpoint:"/public/inquiries"};
  ctx.crypto={randomUUID:()=>String(++n)};
  ctx.localStorage={getItem:()=>cache,setItem:(_,v)=>{cache=v;}};
  const first=await ctx.reserveInquiry("digest",null,false);
  const shared=await ctx.reserveInquiry("digest",null,false);
  assert.equal(first.entry.id,shared.entry.id);
  assert.equal(shared.shared,true);
  assert.deepEqual(Object.keys(JSON.parse(cache)[0]).sort(),["at","fingerprint","id"]);
  const fresh=await ctx.reserveInquiry("digest",null,true);
  assert.notEqual(fresh.entry.id,shared.entry.id);
  cache=JSON.stringify([{...fresh.entry,at:1}]);
  assert.notEqual((await ctx.reserveInquiry("digest",null,false)).entry.id,fresh.entry.id);
  ctx.localStorage.getItem=()=>{throw Error("private")};
  assert.equal((await ctx.reserveInquiry("digest",fresh.entry,false)).entry.id,fresh.entry.id);
});

test("optional international phone numbers match server limits", () => {
  const ctx=setup();
  for (const value of ["","  ","+1234567"," +1 202-555-0123 ","+123456789012345"])
    assert.equal(ctx.validPhone(value),true,value);
  for (const value of ["+0123456789","+1234567890123456","+1------","+123456","123456789","+1(23)4567"])
    assert.equal(ctx.validPhone(value),false,value);
});

test("high density phone cards avoid oversizing images and preserve list quality",()=>{
  const ctx=setup();
  ctx.innerWidth=390;
  ctx.devicePixelRatio=2;
  assert.equal(ctx.catalogImageWidth(),350);
  ctx.save("list",true);
  assert.equal(ctx.catalogImageWidth(),500);
  ctx.save("list",false);
  ctx.devicePixelRatio=3;
  assert.equal(ctx.catalogImageWidth(),500);
  ctx.navigator={connection:{effectiveType:"3g"}};
  assert.equal(ctx.catalogImageWidth(),350);
  ctx.save("list",true);
  assert.equal(ctx.catalogImageWidth(),500);
  ctx.save("list",false);
  ctx.innerWidth=430;
  ctx.devicePixelRatio=1;
  assert.equal(ctx.catalogImageWidth(),200);
});
