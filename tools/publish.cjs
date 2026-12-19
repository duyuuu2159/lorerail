#!/usr/bin/env node
"use strict";
const fs=require("node:fs"),path=require("node:path"),R=require("../src/book.js"),F=require("../src/reader.js");

function publish(args,output=console) {
  function usage() {
    output.log("Usage: node tools/publish.cjs story.json [new-reader.html]\nReport story diagnostics; optionally create an offline reader. Exit 0 ready, 1 blocked, 2 invalid input or I/O error.");
  }
  if(args.length===1&&["-h","--help"].includes(args[0])){usage();return 0}
  if(args.length<1||args.length>2){usage();return 2}
  const [file,out]=args;
  try{
    if(!fs.statSync(file).isFile()||fs.statSync(file).size>3600000)throw Error("Choose a JSON file of 3,600,000 bytes or less.");
    const b=R.parse(new TextDecoder("utf-8",{fatal:true}).decode(fs.readFileSync(file)));
    const s=R.scan(b);
    const endings=s.ends.filter(id=>s.dist.has(id)).map(id=>({id,shortest:s.pathTo(id)}));
    const report={ready:s.valid,scenes:b.pages.length,reachable:s.dist.size,endings,issues:s.issues};
    output.log(JSON.stringify(report,null,2));
    if(!s.valid)return 1;
    if(out){
      if(path.extname(out).toLowerCase()!==".html")throw Error("Choose a new .html file.");
      const text=F.html(b);
      fs.writeFileSync(out,text,{flag:"wx"});
    }
    return 0;
  }catch(err){
    output.error("LoreRail: "+err.message);
    return 2;
  }
}
if(require.main===module)process.exitCode=publish(process.argv.slice(2));
module.exports=publish;
