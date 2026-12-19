/* A plain data model, no author-supplied markup or expressions. */
(function(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Rail = api;
})(globalThis, function() {
  "use strict";
  const cap = Object.freeze({pages:160, choices:8, name:80, title:64, label:120, text:12000, total:500000});
  const clone = book => JSON.parse(JSON.stringify(book));
  function scene(id,title="",text="",choices=[]) {
    return {id,title,text,choices};
  }
  function choice(label,to) {return {label,to}}
  function create(lang="zh"){
    return {format:"lorerail/1",lang,name:lang==="zh"?"未命名故事":"Untitled story",start:"s1",
      pages:[scene("s1",lang==="zh"?"开场":"Opening")]};
  }
  function sample(lang="zh"){
    const b=create(lang), cn=lang==="zh";
    const take=(zh,en)=>cn?zh:en;
    b.name=take("末班车开往昨天","The Last Train to Yesterday");
    const named=[
      ["第十三站台","Platform Thirteen"],
      ["车长的灯","The guard’s lamp"],
      ["空座上的信","The envelope"],
      ["过站不停","Along for the ride"],
      ["失物处","Lost and found"],
      ["迟到的回信","A late reply"],
      ["今天的车票","A ticket for today"],
      ["开往明天","On to tomorrow"]
    ];
    const texts=[
      ["午夜过了三分钟。雨把站牌上的墨水洗得只剩下一个字：昨。\n\n一列没有时刻表的绿皮车驶进站台。车长提着一盏旧灯，隔着雨幕喊出了你的名字。", "Three minutes past midnight. Rain has washed away all but the first letter of the destination: Y.\n\nAn unscheduled train rolls in. The guard raises a brass lamp and calls your name."],
      ["「我只收一种票。」车长翻开一本皱巴巴的册子。每一页都写着一个没能当面说出口的句子。\n\n他递给你一支笔。","“We take one kind of fare.” Each page in the guard’s notebook holds something a passenger never said out loud.\n\nHe offers you a pen."],
      ["信封里是你十岁那年写的信。背面画着两根铁轨，一根通到海边，一根在纸的折痕处断了。", "The letter is in your ten-year-old handwriting. On the back are two tracks. One runs to the sea. The other breaks where the paper was folded."],
      ["窗外是一片在夜里发亮的麦田。玻璃映着你小时候的脸。有人从邻座轻轻敲了两下车窗。","Wheat glows in the dark outside. Your childhood face floats in the glass. From the next seat, someone taps twice on the window."],
      ["失物架上摆满了一只只走慢的钟。柜台后的小孩抬起头，手里捏着和你一模一样的车票。\n\n「你后来，真的去看海了吗？」","Rows of slow clocks fill the lost-property office. Behind the counter a child holds a ticket just like yours.\n\n“Did you ever get to see the sea?”"],
      ["你在信的背面补上了断掉的铁轨。再抬头，孩子已经跑远，柜台上多了一枚还带着潮气的贝壳。","You draw in the missing track. When you look up, the child is gone. On the counter rests a shell still damp with sea spray."],
      ["清晨的车站开始卖热豆浆。你掏出口袋里的车票，背面多了一行新字：今天也不晚。","Morning light finds the station coffee cart opening for business. On the back of your ticket, a fresh line of ink: Today is soon enough."],
      ["列车越过了地图的边缘。你推开窗，海风涌进车厢，把那本记满遗憾的小册子一页一页翻到空白处。","The train passes the edge of the map. You slide open the window. A sea breeze turns the notebook of regrets, page by page, until it reaches a blank one."]
    ];
    const links=[
      [[2,"问他车票多少钱","Ask about the fare"],[3,"上车，找个靠窗的位置","Find a window seat"]],
      [[5,"写下那句道歉","Write the apology"],[4,"把笔还给他","Give the pen back"]],
      [[4,"看向窗外","Look out of the window"],[5,"去找写信的人","Find the writer"]],
      [[5,"回头看是谁","Look behind you"],[7,"在下一站下车","Leave at the next stop"]],
      [[6,"在纸上画出答案","Draw an answer"],[8,"邀请他一起去","Invite the child along"]],
      [[7,"把贝壳装进口袋","Pocket the shell"]],[],[]
    ];
    b.pages=named.map((title,i)=>scene("s"+(i+1),take(...title),take(...texts[i]),
      links[i].map(([n,zh,en])=>choice(take(zh,en),"s"+n))));
    return b;
  }
  function requireFields(obj,fields){
    if(!obj||typeof obj!=="object"||Array.isArray(obj)||
      Object.keys(obj).length!==fields.length||fields.some(k=>!Object.hasOwn(obj,k)))throw Error("shape");
  }
  function string(v,limit,multiline=false){
    if(typeof v!=="string"||v.length>limit||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v)||
      (!multiline&&/[\r\n\t]/.test(v)))throw Error("text");
  }
  function checkId(id){
    if(typeof id!=="string"||!/^s[1-9]\d{0,7}$/.test(id))throw Error("id");
  }
  function validate(b){
    requireFields(b,["format","lang","name","start","pages"]);
    if(b.format!=="lorerail/1"||!["zh","en"].includes(b.lang))throw Error("format");
    string(b.name,cap.name);checkId(b.start);
    if(!Array.isArray(b.pages)||!b.pages.length||b.pages.length>cap.pages)throw Error("size");
    const ids=new Set();
    let total=b.name.length;
    for(const p of b.pages){
      requireFields(p,["id","title","text","choices"]);
      checkId(p.id);
      if(ids.has(p.id))throw Error("duplicateId");
      ids.add(p.id);string(p.title,cap.title);string(p.text,cap.text,true);
      total+=p.title.length+p.text.length;
      if(!Array.isArray(p.choices)||p.choices.length>cap.choices)throw Error("size");
      for(const c of p.choices){
        requireFields(c,["label","to"]);
        checkId(c.to);string(c.label,cap.label);total+=c.label.length;
      }
    }
    if(!ids.has(b.start))throw Error("start");
    if(total>cap.total)throw Error("size");
    return b;
  }
  function parse(raw){
    if(typeof raw!=="string"||raw.length>3400000)throw Error("size");
    return validate(JSON.parse(raw.replace(/^\uFEFF/,"")));
  }
  const serialize=b=>JSON.stringify(validate(b),null,2)+"\n";
  function page(b,id){
    const p=b.pages.find(p=>p.id===id);
    if(!p)throw Error("missing");
    return p;
  }
  function add(b,source=null){
    if(b.pages.length>=cap.pages)throw Error("size");
    const parent=source?page(b,source):null;
    if(parent&&parent.choices.length>=cap.choices)throw Error("size");
    const ids=new Set(b.pages.flatMap(p=>[p.id,...p.choices.map(c=>c.to)]));
    let n=b.pages.length+1;
    while(ids.has("s"+n))n++;
    const id="s"+n;
    b.pages.push(scene(id,(b.lang==="zh"?"场景 ":"Scene ")+n));
    if(parent)parent.choices.push(choice(b.lang==="zh"?"继续":"Continue",id));
    return id;
  }
  function remove(b,id){
    page(b,id);
    if(b.pages.length<=1||id===b.start)throw Error("start");
    b.pages=b.pages.filter(p=>p.id!==id);
    for(const p of b.pages)p.choices=p.choices.filter(c=>c.to!==id);
  }
  function scan(book){
    validate(book);
    const {pages,start}=book,ids=new Set(pages.map(p=>p.id));
    const forward=new Map(),back=new Map(),ends=[],issues=[];
    for(const p of pages){forward.set(p.id,[]);back.set(p.id,[])}
    const issue=(id,kind,index=null,severity="error")=>issues.push({id,kind,index,severity});
    if(!book.name.trim())issue(start,"noName");
    for(const p of pages){
      if(!p.title.trim())issue(p.id,"noTitle");
      if(!p.text.trim())issue(p.id,"noText");
      if(!p.choices.length)ends.push(p.id);
      const labels=new Set();
      p.choices.forEach(({label,to},index)=>{
        const key=label.trim().toLowerCase();
        if(!key)issue(p.id,"noLabel",index);
        else if(labels.has(key))issue(p.id,"sameLabel",index);
        labels.add(key);
        if(!ids.has(to)){issue(p.id,"broken",index);return}
        forward.get(p.id).push(to);back.get(to).push(p.id);
      });
    }
    function bfs(roots,adj){
      const queue=[...roots],dist=new Map(roots.map(k=>[k,0])),prev=new Map();
      for(let i=0;i<queue.length;i++){
        const k=queue[i];
        for(const next of adj.get(k)){
          if(dist.has(next))continue;
          queue.push(next);dist.set(next,dist.get(k)+1);prev.set(next,k);
        }
      }
      return {dist,prev};
    }
    const {dist,prev}=bfs([start],forward);
    const finish=bfs(ends,back).dist;
    for(const id of ids){
      if(!dist.has(id))issue(id,"orphan",null,"warning");
      else if(!finish.has(id))issue(id,"trapped");
    }
    const ranks=[];
    const last=1+Math.max(...dist.values());
    for(const id of ids){
      const n=dist.get(id)??last;
      (ranks[n]??=[]).push(id);
    }
    function pathTo(id){
      if(!dist.has(id))return null;
      const path=[id];
      while(prev.has(path[0]))path.unshift(prev.get(path[0]));
      return path;
    }
    return {ends,issues,dist,finish,forward,back,ranks,pathTo,valid:!issues.some(i=>i.severity==="error")};
  }
  // History snapshots coalesce adjacent edits in the same field only. Selection is
  // part of each snapshot so undoing a deletion focuses the restored scene.
  function timeline(initial) {
    const past=[],future=[];
    let state={book:clone(validate(initial)),id:initial.start},lastKey="",lastTime=0;
    function select(id){page(state.book,id);state={...state,id};lastKey=""}
    function change(fn,key="",time=Date.now()){
      const copy=clone(state);
      fn(copy);
      validate(copy.book);page(copy.book,copy.id);
      if(!key||key!==lastKey||time-lastTime>800||time<lastTime){
        past.push(state);
        if(past.length>60)past.shift();
      }
      lastKey=key;lastTime=time;future.length=0;state=copy;
    }
    function move(src,dst){
      if(!src.length)return false;
      lastKey="";
      dst.push(state);state=src.pop();return true;
    }
    return {select,change,undo:()=>move(past,future),redo:()=>move(future,past),
      get canUndo(){return !!past.length},get canRedo(){return !!future.length},
      get state(){return state}};
  }
  return Object.freeze({cap,create,scene,choice,sample,clone,page,add,remove,scan,parse,serialize,validate,timeline});
});
