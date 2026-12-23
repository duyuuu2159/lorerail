(function(){
  "use strict";
  const R=globalThis.Rail,F=globalThis.RailReader;
  const $=id=>document.getElementById(id),dom=(tag,cls="",text="")=>{
    const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
  };
  const dict={
    new:["新建","New"],import:["导入","Import"],export:["导出","Export"],play:["试玩","Play"],
    undo:["撤销","Undo"],redo:["重做","Redo"],write:["场景编辑","Write"],graph:["故事地图","Story map"],
    body:["正文","Passage"],title:["场景标题","Scene title"],name:["故事标题","Story title"],
    insertText:["在这里写下这个场景。换行会原样保留。","Write the scene. Line breaks are preserved."],
    branch:["新建分支","New branch"],link:["连接已有场景","Link scene"],add:["独立场景","New scene"],
    info:["使用说明","Help"],close:["关闭","Close"],previous:["上一场景","Previous scene"],
    following:["下一场景","Next scene"],find:["查找场景","Find a scene"],editMenu:["场景设置","Scene options"],
    smaller:["缩小","Zoom out"],larger:["放大","Zoom in"],fit:["适应窗口","Fit to window"],
    start:["起点","Start"],end:["结局","End"],go:["前往","Go to"],orph:["未连接","Unlinked"],
    target:["目标场景","Destination"],label:["选项文字","Choice label"],remove:["移除选项","Remove choice"],
    clean:["校对通过","All clear"],audit:["校对","Review"],chars:["字","chars"],choices:["选项","Choices"],
    scenes:["个场景","scenes"],ends:["个结局","endings"],links:["条连线","links"],
    begin:["设为起点","Make opening scene"],delete:["删除场景","Delete scene"],
    confirmDelete:["确认删除场景及所有指向它的选项？可以撤销。","Delete this scene and all choices leading to it? You can undo."],
    confirm:["确认","Confirm"],keep:["取消","Cancel"],move:["向上移动选项","Move choice up"],
    saved:["已保存在本机","Saved locally"],offline:["请导出存档","Export to save"],
    empty:["空白故事","Blank story"],example:["载入原创示例","Load example"],change:["当前故事将被替换，建议先导出 JSON 备份。","This replaces your story. Export a JSON copy first."],
    replace:["替换当前故事","Replace current story"],owned:["本机只有一份自动存档。请下载 JSON 保留其他版本。","One draft is stored locally. Export JSON to keep other versions."],
    json:["编辑存档 · JSON","Editable JSON"],moreJson:["保留全部场景，包括未连接的草稿。","Includes every scene, even unlinked drafts."],
    reader:["独立阅读版 · HTML","Standalone reader · HTML"],moreReader:["双击即可阅读。仅导出可从起点到达的场景。","Double-click to play. Only reachable scenes are included."],
    markdown:["故事稿 · Markdown","Story script · Markdown"],moreMarkdown:["纯文本场景稿，保留选项链接，适合评审、版本控制和发布说明。","Plain-text scene script with choice links for review, version control and release notes."],
    blocked:["请先修复下列问题，再试玩或导出阅读版。","Resolve the errors before publishing or playing."],
    noName:["缺少故事标题","Missing story title"],noTitle:["缺少场景标题","Missing scene title"],noText:["正文为空","Empty passage"],
    noLabel:["选项缺少文字","Empty choice label"],sameLabel:["选项文字重复","Duplicate choice label"],
    broken:["目标不存在","Missing destination"],trapped:["从这里无法到达任何结局","No path from here to an ending"],
    orphan:["从起点不可达，阅读版将略过","Unreachable; omitted from the reader"],
    invalid:["无法导入：请使用符合格式和大小限制的 LoreRail JSON。现有故事未更改。","Can't import. Use a valid LoreRail JSON file within the size limits. No changes made."],
    tooBig:["已达到容量限制：160 个场景，每场景最多 8 个选项，全文总长最多 50 万个 UTF-16 单元。","Limit: 160 scenes, 8 choices per scene and 500,000 total UTF-16 units."],
    proof:["每个可达场景都至少有一条通往结局的路径。点击下方结局可定位。","Every reachable scene has a path to an ending. Select an ending to locate it."],
    shortest:["最短路线","Shortest path"],search:["按编号、标题或正文查找","Find by number, title or text"],none:["没有匹配的场景","No matching scenes"],
    tips:[
      ["直接编辑故事名、场景标题和正文。新建分支会自动连接到当前场景，独立场景不会。","Edit titles and passages in place. New branch links a new scene automatically. New scene leaves it unlinked."],
      ["点击故事地图跳转。拖动空白处平移，百分比按钮自动适应窗口。窄屏请切换到故事地图。","Click a stop to edit it. Drag the map background to pan. The percentage button fits the map. Narrow screens have a separate map tab."],
      ["没有选项的场景就是结局。循环可以保留，但读者必须有路可走到某个结局。","A scene without choices is an ending. Cycles are welcome as long as a reader can still reach an ending."],
      ["所有文本都按纯文字处理。导出 JSON 继续编辑，或导出不需要网络和服务器的 HTML 给朋友阅读。","All text is plain text. Save JSON for editing and share the offline HTML with readers."],
      ["Ctrl / ⌘ + S 导出存档，Ctrl / ⌘ + Enter 试玩，Ctrl / ⌘ + Z 撤销，Shift + Z 配合修饰键重做。","Ctrl / ⌘ + S exports the draft. Ctrl / ⌘ + Enter plays. Ctrl / ⌘ + Z undoes and Shift + Z with the modifier redoes."]
    ]
  };
  const icons={
    plus:"M12 5V19M5 12H19",minus:"M5 12H19",
    folder:"M3 19V5H10L12 8H21V19ZM3 11H21",down:"M12 3V15M7 10L12 15 17 10M4 16V20H20V16",
    play:"M7 4L20 12 7 20Z",undo:"M9 5L3 11 9 17M4 11H14Q21 11 21 19",redo:"M15 5L21 11 15 17M20 11H10Q3 11 3 19",
    check:"M4 12L10 18 20 6",pen:"M4 15L16 3 21 8 9 20 3 21ZM13 6L18 11",
    graph:"M9 3H15V8H9ZM3 16H9V21H3ZM15 16H21V21H15ZM12 8V12M6 16V12H18V16",
    more:"M5 12H5.5M12 12H12.5M19 12H19.5",left:"M15 5L8 12 15 19",right:"M9 5L16 12 9 19",
    link:"M8 7H7A5 5 0 0 0 7 17H9M16 7H17A5 5 0 0 1 17 17H15M8 12H16",
    search:"M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10M15 15L21 21",close:"M5 5L19 19M5 19L19 5",
    help:"M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M9 9A3 3 0 1 1 13 12Q12 12 12 14M12 17H12.1",
    turn:"M5 5V14H19M14 9L19 14 14 19"
  };
  function icon(key){
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");svg.setAttribute("class","icon");
    const p=document.createElementNS(svg.namespaceURI,"path");
    for(const [k,v] of Object.entries({d:icons[key],stroke:"currentColor","stroke-width":key==="more"?4:1.85,fill:key==="play"?"currentColor":"none","stroke-linecap":"round","stroke-linejoin":"round"}))p.setAttribute(k,v);
    svg.append(p);return svg;
  }
  const local="lorerail.draft.v1";
  const linkedLocale = new URLSearchParams(location.search).get("lang")?.toLowerCase();
  const linkedLanguage = ["zh", "zh-cn", "zh-hans"].includes(linkedLocale) ? "zh"
    : linkedLocale === "en" ? "en" : null;
  let session,lang=linkedLanguage==="en"?1:0,available=true,dirtyTab=false;
  try{
    const last=localStorage.getItem(local);
    if(!linkedLanguage)lang=localStorage.getItem("lorerail.ui")==="en"?1:0;
    session=R.timeline(last?R.parse(last):R.sample(lang?"en":"zh"));
  }catch{available=false;session=R.timeline(R.sample(lang?"en":"zh"))}
  const t=k=>dict[k][lang],state=()=>session.state,book=()=>state().book;
  const current=()=>R.page(book(),state().id);
  const index=id=>book().pages.findIndex(p=>p.id===id);
  const code=id=>String(index(id)+1).padStart(2,"0");
  const where=p=>code(p.id)+" · "+(p.title||t("noTitle"));
  const save=()=>{
    try{if(available&&!dirtyTab)localStorage.setItem(local,R.serialize(book()))}catch{available=false}
    $("save").className=available&&!dirtyTab?"":"alert";
    $("save").textContent=t(available&&!dirtyTab?"saved":"offline");
    if(dirtyTab)label($("save"),lang?"Another tab changed the draft. Export your copy before reloading.":"其他标签页已更改草稿，请先导出您的版本，再刷新页面。");
  };
  addEventListener("storage",e=>{if(e.key===local||e.key===null){dirtyTab=true;save()}});
  let scan,zoom=null,locations={},areaW,areaH;
  const box=$("canvas"),work=document.querySelector(".work");
  const modal=$("modal"),panel=$("panel");
  function label(el,text){el.setAttribute("aria-label",text);el.title=text}
  function language(){
    document.documentElement.lang=lang?"en":"zh-CN";
    document.title=lang?"LoreRail · Story workshop":"LoreRail · 故事工坊";
    document.querySelectorAll("[data-i],[data-t]").forEach(el=>{
      el.replaceChildren();
      if(el.dataset.i)el.append(icon(el.dataset.i));
      if(el.dataset.t)el.append(dom("span","",t(el.dataset.t)));
      if(el.tagName==="BUTTON"&&dict[el.id])label(el,t(el.id));
    });
    $("language").textContent=lang?"中文":"EN";
    label($("language"),lang?"切换成中文":"Switch to English");
    for(const key of ["name","title","text"]){
      const term=t(key==="text"?"insertText":key);
      label($(key),term);$(key).placeholder=term;
    }
    label(box,t("graph"));save();
  }
  function mode(view){
    work.dataset.view=view;
    $("editView").setAttribute("aria-pressed",view==="write");
    $("graphView").setAttribute("aria-pressed",view==="map");
    if(view==="map"){layout();focusNode()}
  }
  function select(id){
    session.select(id);mode("write");render(true);$("editor").scrollTop=0;
  }
  function commit(fn,key=""){
    try{session.change(fn,key)}
    catch{message(t("tooBig"));render();return}
    save();if(key)refresh();else render(true);
  }
  function updateField(node,key,set){
    node.addEventListener("input",()=>{
      const value=node.value;
      commit(s=>set(s.book,R.page(s.book,s.id),value),key);
    });
  }
  updateField($("name"),"name",(b,p,v)=>b.name=v);
  updateField($("title"),"title",(b,p,v)=>p.title=v);
  updateField($("text"),"text",(b,p,v)=>p.text=v);
  function editList(){
    const p=current(),list=$("connections");list.replaceChildren();
    p.choices.forEach((c,i)=>{
      const row=dom("div","row");
      const labelBox=dom("input","opt");labelBox.value=c.label;labelBox.maxLength=R.cap.label;
      labelBox.placeholder=t("label");label(labelBox,t("label")+" "+(i+1));
      updateField(labelBox,"label"+i,(b,p,v)=>p.choices[i].label=v);
      const target=dom("select");label(target,t("target")+" "+(i+1));
      for(const link of book().pages)target.add(new Option(where(link),link.id));
      const missing=index(c.to)<0;
      if(missing)target.add(new Option(t("broken")+" · "+c.to,c.to));
      target.value=c.to;
      target.onchange=()=>commit(s=>R.page(s.book,s.id).choices[i].to=target.value);
      const remove=dom("button","remove");remove.append(icon("close"));label(remove,t("remove")+" "+(i+1));
      remove.onclick=()=>commit(s=>R.page(s.book,s.id).choices.splice(i,1));
      const open=dom("button","jump");open.append(icon("right"));label(open,t("go")+" "+c.to);
      open.disabled=missing;open.onclick=()=>select(target.value);
      row.append(dom("b","",String(i+1).padStart(2,"0")),labelBox,remove,icon("turn"),target,open);
      list.append(row);
    });
  }
  function render(focus=false){
    $("name").value=book().name;$("title").value=current().title;
    $("text").value=current().text;
    editList();refresh();
    if(focus)focusNode();
  }
  function refresh(){
    const b=book(),p=current(),n=p.choices.length;
    scan=R.scan(b);
    $("position").textContent=(b.start===p.id?t("start")+"  ·  ":"")+"N° "+code(p.id);
    $("previous").disabled=index(p.id)===0;$("following").disabled=index(p.id)===b.pages.length-1;
    $("undo").disabled=!session.canUndo;$("redo").disabled=!session.canRedo;
    $("branch").disabled=n>=R.cap.choices||b.pages.length>=R.cap.pages;
    $("link").disabled=n>=R.cap.choices;$("add").disabled=b.pages.length>=R.cap.pages;
    $("length").textContent=p.text.length+" / "+R.cap.text;
    $("choiceCount").textContent=t("choices")+" · "+n;
    $("ending").textContent=n?"":t("end");
    for(const sel of $("connections").querySelectorAll("select")){
      const option=Array.from(sel.options).find(v=>v.value===p.id);
      if(option)option.textContent=where(p);
    }
    const audit=$("audit");
    audit.className=scan.valid?(scan.issues.length?"warn":""):"fail";
    audit.replaceChildren(icon(scan.issues.length?"search":"check"),
      dom("span","",scan.issues.length?t("audit")+" · "+scan.issues.length:t("clean")));
    label(audit,audit.textContent);
    $("sceneTotal").textContent=b.pages.length+" "+t("scenes");
    $("endTotal").textContent=scan.ends.length+" "+t("ends");
    $("routeTotal").textContent=b.pages.reduce((s,p)=>s+p.choices.length,0)+" "+t("links");
    map();
  }
  function map(){
    const b=book(),ranks=scan.ranks;
    const width=Math.max(...ranks.map(row=>row.length));
    areaW=width*222+64;areaH=ranks.length*139+10;
    const nodes=$("stops"),links=$("edges");
    nodes.replaceChildren();links.replaceChildren();
    locations={};
    const problems=new Set(scan.issues.filter(x=>x.severity==="error").map(x=>x.id));
    ranks.forEach((row,y)=>row.forEach((id,i)=>{
      const cx=areaW/2+(i-(row.length-1)/2)*222,cy=74+y*139;
      locations[id]={x:cx,y:cy};
      const p=R.page(b,id),node=dom("button","stop"),name=p.title||t("noTitle");
      node.dataset.id=id;
      node.style.left=(cx-91)+"px";node.style.top=(cy-39)+"px";
      const type=!scan.dist.has(id)?"orphan":id===b.start?"start":!p.choices.length?"end":"plain";
      node.dataset.type=type;
      const line=dom("span","id"),tag=({orphan:t("orph"),start:t("start"),end:t("end")})[type]||("↗ "+p.choices.length);
      line.append(dom("span","","N° "+code(id)),dom(problems.has(id)?"strong":"span","tag",(problems.has(id)?"! ":"")+tag));
      node.append(line,dom("span","text",name));
      if(id===state().id)node.setAttribute("aria-current","true");
      node.onclick=()=>select(id);label(node,where(p)+" · "+tag);
      nodes.append(node);
    }));
    const selected=state().id;
    const lines=[];
    for(const p of b.pages){
      const src=locations[p.id];
      const targets=scan.forward.get(p.id).slice().sort((a,b)=>locations[a].x-locations[b].x);
      const ordinal=new Map();
      targets.forEach((dest,i)=>{
        const target=locations[dest],hot=selected===p.id||selected===dest;
        const x=src.x+(i-(targets.length-1)/2)*Math.min(32,134/targets.length);
        const y=src.y+40,endY=target.y-43;
        const heads=scan.back.get(dest).slice().sort((a,b)=>locations[a].x-locations[b].x);
        const slot=heads.indexOf(p.id)+(ordinal.get(dest)||0);
        ordinal.set(dest,(ordinal.get(dest)||0)+1);
        const endX=target.x+(slot-(heads.length-1)/2)*Math.min(30,130/heads.length);
        let d;
        if(target.y>src.y){
          const lane=endX-x>25?-8:endX-x< -25?8:0;
          const mid=(y+endY)/2+lane,m1=mid-12,m2=mid+12,k=Math.sign(endX-x);
          if(Math.abs(x-endX)>25)d=`M${x} ${y}V${m1}Q${x} ${mid} ${x+k*12} ${mid}H${endX-k*12}Q${endX} ${mid} ${endX} ${m2}V${endY}`;
          else d=`M${x} ${y}C${x} ${mid} ${endX} ${mid} ${endX} ${endY}`;
        }else{
          const bend=target.y===src.y?src.x+110+Math.min(i*3,14):areaW-12-(i*2);
          const lo=y+17,hi=endY-14;
          d=`M${x} ${y}V${lo}H${bend}V${hi}H${endX}V${endY}`;
        }
        lines.push({hot,d,endX,endY});
      });
    }
    for(const {d,hot,endX,endY} of lines.sort((a,b)=>Number(a.hot)-Number(b.hot))){
      const color=hot?"#b85b33":"#719584";
      const path=document.createElementNS(links.namespaceURI,"path");
      path.setAttribute("d",d);path.setAttribute("fill","none");path.setAttribute("stroke",color);
      path.setAttribute("stroke-width",hot?3.5:2.4);path.setAttribute("stroke-linejoin","round");
      const head=document.createElementNS(links.namespaceURI,"path");
      head.setAttribute("d",`M${endX-5} ${endY-5}h10l-5 8Z`);
      head.setAttribute("fill",color);links.append(path,head);
    }
    links.setAttribute("width",areaW);links.setAttribute("height",areaH);layout();
  }
  let scale=1;
  function layout(){
    if(!box.clientWidth||!areaW)return;
    scale=zoom??Math.max(.68,Math.min(1.12,box.clientWidth/areaW,box.clientHeight/areaH));
    $("fit").textContent=Math.round(scale*100)+"%";
    $("smaller").disabled=scale<=.45;$("larger").disabled=scale>=1.65;
    const w=Math.max(box.clientWidth,areaW*scale),h=Math.max(box.clientHeight,areaH*scale);
    const inner=$("network");
    Object.assign($("bounds").style,{width:w+"px",height:h+"px"});
    Object.assign(inner.style,{width:areaW+"px",height:areaH+"px",left:(w-areaW*scale)/2+"px",top:(h-areaH*scale)/2+"px",transform:"scale("+scale+")"});
  }
  function focusNode(){
    if(!box.clientWidth)return;
    const node=$("stops").querySelector("[aria-current]");
    if(!node)return;
    const r=node.getBoundingClientRect(),v=box.getBoundingClientRect();
    if(r.left<v.left||r.right>v.right)box.scrollLeft+=r.left+r.width/2-v.left-v.width/2;
    if(r.top<v.top||r.bottom>v.bottom)box.scrollTop+=r.top+r.height/2-v.top-v.height/2;
  }
  new ResizeObserver(()=>{layout();focusNode()}).observe(box);
  let drag=null;
  box.addEventListener("pointerdown",e=>{
    if(e.target.closest("button")||e.button!==0||e.pointerType!=="mouse")return;
    drag=[e.clientX+box.scrollLeft,e.clientY+box.scrollTop];
    box.setPointerCapture(e.pointerId);box.classList.add("dragging");
  });
  box.addEventListener("pointermove",e=>{
    if(!drag)return;
    box.scrollLeft=drag[0]-e.clientX;box.scrollTop=drag[1]-e.clientY;
  });
  box.addEventListener("lostpointercapture",()=>{drag=null;box.classList.remove("dragging")});
  function zoomBy(delta){
    zoom=delta?Math.max(.45,Math.min(1.65,scale+delta)):null;
    layout();focusNode();
  }
  function dialog(title,reading=false){
    modal.classList.toggle("read",reading);
    $("modalTitle").textContent=title;
    panel.replaceChildren();if(!modal.open)modal.showModal();modal.scrollTop=0;
  }
  const line=(text,cls="")=>panel.append(dom("p",cls,text));
  function message(text){dialog(t("info"));line(text,"error")}
  function action(text,callback,sub="",parent=panel){
    const btn=dom("button","action");
    const desc=dom("span","",text);
    if(sub)desc.append(dom("small","",sub));
    btn.append(desc,icon("right"));
    btn.onclick=()=>{modal.close();callback()};parent.append(btn);return btn;
  }
  function audit(){
    dialog(t("audit"));line(t(scan.valid?"proof":"blocked"),scan.valid?"":"error");
    for(const {id,kind,index:i} of scan.issues){
      const p=R.page(book(),id);
      action(t(kind),()=>select(id),where(p)+(i!==null?" · "+t("choices")+" "+(i+1):""));
    }
    for(const id of scan.ends){
      const path=scan.pathTo(id);
      if(path)action(t("end")+" · "+where(R.page(book(),id)),()=>select(id),t("shortest")+"  "+path.map(code).join(" → "));
    }
  }
  function download(content,name,type){
    const href=URL.createObjectURL(new Blob([content],{type}));
    const a=dom("a");a.href=href;a.download=name;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),15000);
  }
  const json=()=>download(R.serialize(book()),"story.lorerail.json","application/json");
  const markdown=()=>download(F.markdown(book()),"story.md","text/markdown;charset=utf-8");
  const publish=()=>{
    if(!scan.valid)return audit();
    download(F.html(book()),"story.html","text/html;charset=utf-8");
  };
  function play(){
    if(!scan.valid)return audit();
    dialog(t("play"),true);
    const viewer=dom("div","viewer");panel.append(viewer);F.attach(viewer,book());
  }
  function replace(b){
    session=R.timeline(b);zoom=null;save();mode("write");render(true);
  }
  function find(link){
    dialog(t(link?"link":"find"));
    const search=dom("input");search.type="search";search.placeholder=t("search");label(search,t("search"));
    const list=dom("div","list");panel.append(search,list);
    function filter(){
      list.replaceChildren();
      const q=search.value.trim().toLowerCase();
      for(const p of book().pages){
        if(q&&!(where(p)+" "+p.text).toLowerCase().includes(q))continue;
        action(where(p),()=>{
          if(link){
            commit(s=>R.page(s.book,s.id).choices.push(R.choice(s.book.lang==="zh"?"继续":"Continue",p.id)));
            mode("write");const last=$("connections").querySelector(".row:last-child input");last?.select();
          }else select(p.id);
        },p.text.slice(0,63),list);
      }
      if(!list.children.length)list.append(dom("p","",t("none")));
    }
    search.oninput=filter;filter();search.focus();
  }
  function add(link){
    commit(s=>{s.id=R.add(s.book,link?s.id:null)});
    mode("write");$("title").select();
  }
  function options(){
    const id=state().id,p=current();
    dialog(t("editMenu"));line(where(p));
    if(id!==book().start){
      action(t("begin"),()=>commit(s=>s.book.start=s.id));
      action(t("delete"),()=>{
        dialog(t("delete"));line(t("confirmDelete"),"error");
        action(t("keep"),()=>{});
        action(t("confirm"),()=>commit(s=>{R.remove(s.book,s.id);s.id=s.book.start}));
      });
    }
    for(let i=1;i<p.choices.length;i++){
      action(t("move")+"  "+(i+1)+" → "+i,()=>commit(s=>{
        const list=R.page(s.book,s.id).choices;
        [list[i-1],list[i]]=[list[i],list[i-1]];
      }),p.choices[i].label);
    }
    if(panel.children.length===1)line(t("start"));
    action(t("find"),()=>find(false));
  }
  function history(redo){
    if(redo?session.redo():session.undo()){save();render(true)}
  }
  $("new").onclick=()=>{
    dialog(t("new"));line(t("change"));
    action(t("empty"),()=>replace(R.create(lang?"en":"zh")));
    for(const l of ["zh","en"]){
      const b=R.sample(l);action(t("example")+" · "+(l==="zh"?"中文":"EN"),()=>replace(b),b.name);
    }
    action(t("json"),json);
  };
  $("import").onclick=()=>$("file").click();
  $("file").onchange=async()=>{
    const file=$("file").files[0];if(!file)return;$("file").value="";
    try{
      if(file.size>3600000)throw Error("size");
      const b=R.parse(new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer()));
      dialog(t("import"));line(t("change"));line(b.name+" · "+b.pages.length+" "+t("scenes"));
      action(t("replace"),()=>replace(b));action(t("keep"),()=>{});
    }catch{message(t("invalid"))}
  };
  $("export").onclick=()=>{
    dialog(t("export"));line(t("owned"));
    action(t("json"),json,t("moreJson"));
    action(t("markdown"),markdown,t("moreMarkdown"));
    action(t("reader"),publish,t("moreReader"));
  };
  $("info").onclick=()=>{dialog(t("info"));dict.tips.forEach(pair=>line(pair[lang]))};
  $("play").onclick=play;$("undo").onclick=()=>history(false);$("redo").onclick=()=>history(true);
  $("audit").onclick=audit;$("editMenu").onclick=options;$("close").onclick=()=>modal.close();
  $("language").onclick=()=>{
    lang=1-lang;try{localStorage.setItem("lorerail.ui",lang?"en":"zh")}catch{}
    language();render();
  };
  $("previous").onclick=()=>select(book().pages[index(state().id)-1].id);
  $("following").onclick=()=>select(book().pages[index(state().id)+1].id);
  $("add").onclick=()=>add(false);$("link").onclick=()=>find(true);$("branch").onclick=()=>add(true);
  $("find").onclick=()=>find(false);$("editView").onclick=()=>mode("write");$("graphView").onclick=()=>mode("map");
  $("smaller").onclick=()=>zoomBy(-.16);$("larger").onclick=()=>zoomBy(.16);$("fit").onclick=()=>zoomBy(0);
  document.addEventListener("keydown",e=>{
    if(modal.open||e.isComposing||!(e.ctrlKey||e.metaKey)||e.altKey)return;
    const k=e.key.toLowerCase();
    if(k==="z"||k==="y"){e.preventDefault();history(e.shiftKey||k==="y")}
    else if(k==="s"){e.preventDefault();json()}
    else if(k==="enter"){e.preventDefault();play()}
  });
  language();render(true);
})();
