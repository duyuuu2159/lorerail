"use strict";
const path=require("node:path"),fs=require("node:fs"),a=require("node:assert/strict");
const {pathToFileURL}=require("node:url"),{chromium}=require("playwright-core");
const R=require("../src/book.js"),F=require("../src/reader.js");
const where=file=>pathToFileURL(path.resolve(file)).href;
const entry=where(process.env.STUDIO_PATH||"index.html");
const dest=path.resolve(process.env.QA_OUT||"dist/qa");
fs.mkdirSync(dest,{recursive:true});
const shot=(p,name)=>p.screenshot({path:path.join(dest,name+".png"),fullPage:true});
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE,headless:true});
  try{
    const network=[],errors=[];
    async function open(url,opts={},nostore=false){
      const p=await browser.newPage({viewport:{width:1440,height:910},locale:"zh-CN",acceptDownloads:true,...opts});
      p.setDefaultTimeout(5000);
      p.on("pageerror",e=>errors.push(e.message));
      p.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
      await p.context().setOffline(true);
      if(nostore)await p.addInitScript(()=>Object.defineProperty(window,"localStorage",{get(){throw Error("off")}}));
      await p.goto(url);return p;
    }
    const p=await open(entry);
    const click=key=>p.click("#"+key),field=key=>p.inputValue("#"+key);
    const action=index=>p.locator("#panel .action").nth(index).click();
    const text=key=>p.innerText("#"+key);
    async function save(i,name){
      await click("export");const wait=p.waitForEvent("download");await action(i);
      const file=path.join(dest,name);await (await wait).saveAs(file);return file;
    }
    a.equal(await p.locator(".stop").count(),8);a.equal(await text("audit"),"校对通过");
    await shot(p,"studio");
    const saved=await save(0,"story.json");
    a.deepEqual(R.parse(fs.readFileSync(saved,"utf8")),R.sample("zh"));
    const html=await save(1,"last-train.html");
    a.equal(fs.readFileSync(html,"utf8"),F.html(R.sample("zh")));
    const reader=await open(where(html),{viewport:{width:1024,height:810}});
    await shot(reader,"reader");
    for(const i of [1,1,1])await reader.locator("article button").nth(i).click();
    a.match(await reader.locator("h1").innerText(),/开往明天/);
    await reader.locator("footer button").last().click();
    for(const i of [0,1,1])await reader.locator("article button").nth(i).click();
    a.match(await reader.locator("h1").innerText(),/今天的车票/);
    await reader.locator("footer button").first().click();
    a.match(await reader.locator("h1").innerText(),/过站不停/);
    await reader.close();
    await click("play");
    await p.locator(".viewer article button").first().click();
    a.match(await p.locator(".viewer h1").innerText(),/车长的灯/);
    await p.keyboard.press("Escape");
    await click("branch");
    a.equal(await p.locator(".stop").count(),9);
    a.match(await text("audit"),/1/);
    await click("play");a.match(await text("panel"),/正文为空/);
    await action(0);
    await p.fill("#title","下雨天");await p.fill("#text","窗外响起了雨声。");
    a.equal(await text("audit"),"校对通过");
    await click("link");await p.fill("#panel input","下雨天");await action(0);
    await click("audit");a.match(await text("panel"),/无法到达/);await click("close");
    await click("undo");a.equal(await text("audit"),"校对通过");
    await click("redo");await p.selectOption("#connections select","s7");
    a.equal(await text("audit"),"校对通过");
    await click("editMenu");await action(1);await action(1);
    a.equal(await p.locator(".stop").count(),8);
    await click("undo");
    a.equal(await field("title"),"下雨天");
    await click("add");await p.fill("#text","不要出现在阅读版。");
    await click("audit");a.match(await text("panel"),/不可达/);await click("close");
    const partial=await save(1,"partial.html");a.ok(!fs.readFileSync(partial,"utf8").includes("不要出现在阅读版"));
    await p.reload();a.equal(await p.locator(".stop").count(),10);
    await p.setInputFiles("#file",{name:"bad.json",mimeType:"application/json",buffer:Buffer.from("{}")});
    await p.waitForSelector("#modal[open]");a.match(await text("panel"),/无法导入/);
    await click("close");a.equal(await p.locator(".stop").count(),10);
    await p.setInputFiles("#file",saved);await action(0);
    a.equal(await p.locator(".stop").count(),8);
    await click("find");await p.fill("#panel input","纸的折痕");await action(0);
    a.equal(await field("title"),"空座上的信");
    await click("larger");await click("smaller");await click("fit");
    await p.click('[data-id="s2"]');
    a.equal(await field("title"),"车长的灯");
    await click("language");
    await click("new");await action(2);
    a.equal(await field("title"),"Platform Thirteen");
    await shot(p,"studio-en");
    const sizes=[320,350,375,390,412,480,600,699,700,701,768,900,901,980,1024,1280,1440,1920];
    for(const lang of ["en","zh"]){
      if(lang==="zh")await click("language");
      for(const width of sizes){
        await p.setViewportSize({width,height:width<500?812:850});
        const issues=await p.evaluate(()=>{
          const errs=[];
          if(document.documentElement.scrollWidth>innerWidth)errs.push("page");
          for(const el of document.querySelectorAll(".mast button,.commands button,.tools button,.sheet button,.switch button")){
            if(!el.clientWidth)continue;
            const r=el.getBoundingClientRect();
            if(r.right>innerWidth+1||r.left<0||el.scrollWidth>el.clientWidth+2||r.width<27)errs.push(el.id||el.className);
          }
          return errs;
        });
        a.deepEqual(issues,[],lang+" "+width+" "+issues);
      }
    }
    const q=await open(entry,{hasTouch:true,viewport:{width:390,height:844}},true);
    a.match(await q.innerText("#save"),/导出/);await q.tap("#graphView");await q.tap('[data-id="s4"]');
    a.equal(await q.inputValue("#title"),"过站不停");
    await shot(q,"mobile");
    await q.tap("#play");await q.locator(".viewer article button").first().tap();
    a.match(await q.locator(".viewer h1").innerText(),/车长的灯/);
    a.deepEqual(errors,[]);a.deepEqual(network,[]);
    console.log("PASS: "+(2*sizes.length)+" language/viewport combinations; two standalone endings, editor preview, undo, map, cycle detection, exports, import protection, excluded draft, no-storage touch, no HTTP or page errors.");
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
