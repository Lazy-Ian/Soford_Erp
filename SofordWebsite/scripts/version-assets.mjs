// Run only on the copied website in a release directory. Keep legacy URLs available.
import {createHash} from "node:crypto";
import {mkdirSync,readFileSync,realpathSync,writeFileSync} from "node:fs";
import {join,resolve} from "node:path";
import {pathToFileURL} from "node:url";

export function versionAssets(root) {
  const versions={};
  for(const entry of ["index.html","products.html","product.html"]){
    const html=join(root,entry);
    const source=readFileSync(html,"utf8");
    const updated=source.replace(/assets\/([a-z0-9-]+\.(?:css|js))\?v=[a-z0-9-]+/gi,(_,file)=>{
      if(!versions[file]){
        let data=readFileSync(join(root,"assets",file));
        // Relative font URLs must still resolve under the same site prefix.
        if(file==="fonts.css") data=Buffer.from(data.toString().replaceAll("url(fonts/","url(../../fonts/"));
        const key=createHash("sha256").update(data).digest("hex").slice(0,24);
        const dir=join(root,"assets","v",key);
        mkdirSync(dir,{recursive:true});
        writeFileSync(join(dir,file),data);
        versions[file]=key;
      }
      return "assets/v/"+versions[file]+"/"+file;
    });
    if(updated===source || !updated.includes("assets/v/"+versions["site.js"]+"/site.js"))
      throw Error("Missing versioned website assets in "+entry);
    writeFileSync(html,updated);
  }
  return versions;
}

if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  if(realpathSync(process.argv[2])===realpathSync(new URL("..",import.meta.url)))
    throw Error("Use a release copy, not the source website");
  console.log(JSON.stringify(versionAssets(process.argv[2])));
}
