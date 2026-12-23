/* Preview and exported reader run exactly the same function. */
(function(root, factory){
  if(typeof module==="object"&&module.exports)module.exports=factory(require("./book.js"));
  else root.RailReader=factory(root.Rail);
})(globalThis,function(R){
  "use strict";
  const style=`
    :host{display:block}
    *{box-sizing:border-box}
    html,body{margin:0;min-height:100%;background:#ede9da;color:#252f2e}
    .rail-read{--accent:#ab3f24;max-width:770px;margin:auto;background:#fffdf5;color:#27332f;
      font:16px/1.6 system-ui,"Microsoft YaHei",sans-serif}
    body>.rail-read{min-height:100svh;box-shadow:0 0 54px #322d2219}
    .rail-read *{overflow-wrap:anywhere}
    .rail-read header{padding:18px clamp(18px,5vw,42px);display:flex;justify-content:space-between;gap:24px;
      color:#45594f;font:650 14px/1.5 system-ui,sans-serif}
    .rail-read header span:last-child{flex:none;align-self:center;font:14px/1.3 monospace;letter-spacing:.04em}
    .rail-read svg{display:block;width:100%;height:auto}
    .rail-read section{padding:24px clamp(18px,6vw,54px) 32px}
    .rail-read h1{margin:0 0 15px;color:#243e35;font:600 clamp(26px,5vw,38px)/1.3 Georgia,"Songti SC","SimSun",serif}
    .rail-read h1:focus{outline:none}
    .rail-read p{font:19px/1.9 Georgia,"Songti SC","Microsoft YaHei",serif;white-space:pre-wrap;margin:14px 0 28px}
    .rail-read button{font:inherit;cursor:pointer;border:0;color:#274136;background:none}
    .rail-read article{display:grid;gap:10px}
    .rail-read article button{display:flex;align-items:center;text-align:start;padding:13px 17px;gap:14px;
      border:1px solid #c6cbbb;border-radius:7px;font-weight:600;transition:background .15s}
    .rail-read article button:hover{background:#ebeddf}
    .rail-read button:focus-visible{outline:3px solid #bc4a31;outline-offset:2px}
    .rail-read b{font:700 14px monospace;color:var(--accent)}
    .rail-read i{font-style:normal;margin-inline-start:auto;color:#ab3f24}
    .rail-read footer{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:26px;
      padding-top:16px;border-top:1px dashed #b7b7a1}
    .rail-read footer button{font-size:14px;min-height:42px}
    .rail-read button:disabled{opacity:.4;cursor:default}
    .rail-read em{color:var(--accent);font:700 17px Georgia,serif;letter-spacing:.18em;text-align:center}
    @media(max-width:480px){.rail-read p{font-size:17px}.rail-read header{gap:12px}}
    @media print{.rail-read footer{display:none}.rail-read button{break-inside:avoid}}
  `;
  const landscape=`<svg viewBox="0 0 770 155" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="#e2ceae"/><stop offset="1" stop-color="#f6d09a"/>
    </linearGradient></defs>
    <path d="M0 0H770V155H0Z" fill="url(#sky)"/>
    <circle cx="564" cy="68" r="53" fill="#e16549"/>
    <g fill="#f6e5c3">
      <path d="M36 47H248L188 42 154 42 132 36 95 39Z"/>
      <path d="M481 30H671L636 26 617 27 579 23 540 26Z"/>
      <path d="M300 21H394L357 17Z"/>
    </g>
    <path d="M0 72L66 58 92 66 130 62 204 89 276 81 344 50 381 68 408 63 430 75 480 65 589 99 714 68 770 61V155H0" fill="#8a9d88"/>
    <path d="M0 79L61 68 155 85 210 80 310 96 432 74 477 80 544 99 596 93 652 69 687 71 770 50V155H0" fill="#516f61"/>
    <path d="M0 84L73 56 109 74 235 109 440 104 575 120 709 76 770 71V155H0" fill="#2b5046"/>
    <path d="M220 120H620V155H220Z" fill="#91aa9e"/>
    <path d="M178 131H449M308 140H652M312 150H515" fill="none" stroke="#d7c69c" stroke-width="3"/>
    <g fill="#193d36">
      <path d="M0 97L118 111 256 116 337 155H0ZM770 76L580 112 527 155H770Z"/>
      <path d="M25 115L49 43 73 115M60 124L96 27 122 124M108 121L143 55 175 121M666 127L694 41 723 127M697 106L740 12 768 106"/>
      <path d="M166 114H627V123H166ZM274 120H287V155H274ZM371 120H384V155H371ZM468 120H481V155H468ZM565 120H578V155H565Z"/>
    </g>
    <path d="M214 111V92Q214 87 221 87H514Q525 87 534 98L545 111Z" fill="#e86c46" stroke="#213832" stroke-width="3"/>
    <path d="M214 106H539M214 96H528" stroke="#ffe4ad" stroke-width="4"/>
    <path d="M227 96H519" stroke="#23443a" stroke-width="8" stroke-dasharray="14 8"/>
    <path d="M308 88V112M414 88V112" stroke="#233d33" stroke-width="6"/>
    <g fill="none" stroke="#264538" stroke-width="2.5" stroke-linecap="round">
      <path d="M462 48Q468 45 473 50Q478 44 483 46M409 26Q417 23 423 29Q429 22 437 24"/>
    </g>
  </svg>`;
  function play(root,book,panorama){
    "use strict";
    const cn=book.lang==="zh",pages=new Map(book.pages.map(p=>[p.id,p]));
    const choose=(zh,en)=>cn?zh:en;
    const trail=[book.start];
    const host=document.createElement("main");
    host.className="rail-read";
    host.lang=cn?"zh-CN":"en";
    root.append(host);
    function add(parent,tag,text,action){
      const el=document.createElement(tag);
      if(text!==undefined)el.textContent=text;
      if(action)el.onclick=action;
      parent.append(el);return el;
    }
    function render(focus=true){
      const current=pages.get(trail[trail.length-1]);
      host.replaceChildren();
      const header=add(host,"header");
      add(header,"span",book.name);
      add(header,"span",choose("第 ","STOP ")+String(trail.length).padStart(2,"0")+(cn?" 站":""));
      // Only the bundled static illustration is markup. All story fields go through textContent.
      host.insertAdjacentHTML("beforeend",panorama);
      const section=add(host,"section");
      const heading=add(section,"h1",current.title);
      heading.tabIndex=-1;
      add(section,"p",current.text);
      const area=add(section,"article");
      current.choices.forEach((link,index)=>{
        const button=add(area,"button",undefined,()=>{trail.push(link.to);render()});
        add(button,"b",String(index+1).padStart(2,"0"));
        add(button,"span",link.label);add(button,"i","→");
      });
      if(!current.choices.length)add(area,"em",choose("终点 · 完","THE END"));
      const nav=add(section,"footer");
      const back=add(nav,"button",choose("← 上一站","← Back"),()=>{trail.pop();render()});
      back.disabled=trail.length===1;
      add(nav,"button",choose("从头阅读 ↺","Restart ↺"),()=>{trail.splice(1);render()});
      if(focus){
        heading.focus({preventScroll:true});
        host.scrollIntoView({block:"start",behavior:"instant"});
      }
    }
    render(false);
  }
  function published(b) {
    const report=R.scan(b);
    if(!report.valid)throw Error("diagnostics");
    return {...b,pages:b.pages.filter(p=>report.dist.has(p.id))};
  }
  function attach(element,b){
    const book=published(b);
    const target=element.shadowRoot||element.attachShadow({mode:"open"});
    const sheet=document.createElement("style");sheet.textContent=style;
    target.replaceChildren(sheet);play(target,book,landscape);
  }
  function html(b){
    const book=published(b);
    const notice="MIT License · Copyright (c) 2026 LoreRail contributors\n\n"+
      "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the Software), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\n"+
      "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\n"+
      "THE SOFTWARE IS PROVIDED AS IS, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.";
    const name=book.name.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
    const data=JSON.stringify(book).replaceAll("<","\\u003c").replaceAll(">","\\u003e").replaceAll("&","\\u0026");
    return `<!doctype html>
<!-- Reader software only; the author retains their rights in the story.\n${notice}\n-->
<html lang="${book.lang==="zh"?"zh-CN":"en"}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name}</title><style>${style}</style></head>
<body><noscript>Enable JavaScript to read this story. 请启用 JavaScript 阅读故事。</noscript>
<script type="application/json" id="book">${data}</script>
<script>
(${play.toString()})(document.body,JSON.parse(document.getElementById("book").textContent),${JSON.stringify(landscape)});
</script>
</body></html>\n`;
  }
  function markdownText(value) {
    return String(value).split(/\r?\n/).map(line => {
      let text = line.replace(/[\\`*_[\]<>]/g, "\\$&");
      return text.replace(/^(\s*)([#>*+-]|\d+\.)\s/, "$1\\$2 ");
    }).join("\n");
  }
  function markdown(b) {
    const book = published(b), lines = ["# " + markdownText(book.name), ""];
    lines.push(book.lang === "zh" ? "> 由 LoreRail 导出；仅包含从起点可达的场景。" :
      "> Exported by LoreRail; only scenes reachable from the opening are included.", "");
    const code = id => String(book.pages.findIndex(page => page.id === id) + 1).padStart(2, "0");
    for (const page of book.pages) {
      lines.push(`<a id="${page.id}"></a>`, `## ${code(page.id)} · ${markdownText(page.title)}`, "",
        markdownText(page.text), "");
      if (page.choices.length) {
        for (const choice of page.choices)
          lines.push(`- [${markdownText(choice.label)}](#${choice.to})`);
      } else {
        lines.push(book.lang === "zh" ? "*终点 · 完*" : "*THE END*");
      }
      lines.push("");
    }
    return lines.join("\n");
  }
  return Object.freeze({attach,html,markdown,published});
});
