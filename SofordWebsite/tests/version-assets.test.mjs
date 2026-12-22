import test from "node:test";
import assert from "node:assert/strict";
import {appendFileSync,cpSync,mkdtempSync,readFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {versionAssets} from "../scripts/version-assets.mjs";

test("release URLs change only for changed files and keep font URLs under the deployment prefix",t=>{
  const make=()=>{
    const dir=mkdtempSync(join(tmpdir(),"soford-assets-"));
    t.after(()=>rmSync(dir,{recursive:true,force:true}));
    for(const file of ["assets","index.html","products.html","product.html"])
      cpSync(new URL("../"+file,import.meta.url),join(dir,file),{recursive:true});
    return dir;
  };
  const root=make(), modified=make();
  appendFileSync(join(modified,"assets/shop.js"),"\n// test");
  const keys=versionAssets(root), other=versionAssets(modified);
  assert.equal(Object.keys(keys).length,6);
  assert.deepEqual(Object.keys(keys).filter(k=>keys[k]!==other[k]),["shop.js"]);
  for(const file of ["index.html","products.html","product.html"]){
    const html=readFileSync(join(root,file),"utf8");
    for(const [name,key] of Object.entries(keys)){
      const path="assets/v/"+key+"/"+name;
      assert.ok(html.includes(path));
      const data=readFileSync(join(root,path),"utf8");
      if(name==="fonts.css") for(const [,src] of data.matchAll(/url\(([^)]+)\)/g)){
        const url=new URL(src,"https://example.test/soford/"+path);
        assert.ok(url.pathname.startsWith("/soford/assets/fonts/"));
        assert.ok(readFileSync(join(root,url.pathname.slice(8))).length);
      }
    }
  }
});
