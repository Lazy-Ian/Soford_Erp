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
  ctx.navigator.connection = {effectiveType:"2g"};
  assert.equal(ctx.cardImageWidth(),350);
  assert.equal(ctx.thumbUrl("https://example.test/photo.jpg",500),"https://example.test/photo.jpg");
});

test("area estimate rounds to whole square metres and respects MOQ",()=>{
  const {areaQuantity}=setup();
  assert.equal(areaQuantity(1000,"ft²",10),93);
  assert.equal(areaQuantity(4.1,"m²",8),8);
  assert.equal(areaQuantity(10.01,"m²",1),11);
  for(const n of [NaN,Infinity,-1,0,2147483648]) assert.equal(areaQuantity(n,"m²",1),null);
});
