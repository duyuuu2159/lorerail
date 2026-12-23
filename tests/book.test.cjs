"use strict";
const {test}=require("node:test");
const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const R=require("../src/book.js"),F=require("../src/reader.js");
const publish=require("../tools/publish.cjs"),os=require("node:os");
function fixture(t,content) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"rail-test-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const file=path.join(dir,"draft.json"),out=path.join(dir,"story.html");
  fs.writeFileSync(file,content);
  const logs=[],errors=[],output={log:text=>logs.push(text),error:text=>errors.push(text)};
  return {file,out,logs,errors,run:(...args)=>publish(args,output)};
}
test("headless publisher emits the exact same portable reader",t=>{
  const b=R.sample(),job=fixture(t,R.serialize(b));
  a.equal(job.run(job.file,job.out),0);
  a.equal(JSON.parse(job.logs[0]).endings.length,2);
  a.equal(fs.readFileSync(job.out,"utf8"),F.html(b));
});
test("headless publisher refuses to overwrite an existing file",t=>{
  const job=fixture(t,R.serialize(R.sample()));
  fs.writeFileSync(job.out,"keep me");
  a.equal(job.run(job.file,job.out),2);
  a.equal(fs.readFileSync(job.out,"utf8"),"keep me");
});
test("draft with a closed loop returns status 1 without writing",t=>{
  const job=fixture(t,R.serialize(story([[1]])));
  a.equal(job.run(job.file,job.out),1);a.equal(fs.existsSync(job.out),false);
  a.equal(JSON.parse(job.logs[0]).issues[0].kind,"trapped");
});
test("invalid files and bad usage return status 2; --help returns 0",t=>{
  const job=fixture(t,"[not JSON]");
  a.equal(job.run(job.file),2);a.equal(job.run(),2);a.equal(job.run("--help"),0);
  a.equal(job.logs.length,2);a.equal(job.errors.length,1);
});
function story(rows){
  const b=R.create();
  b.pages=rows.map((ends,i)=>R.scene("s"+(i+1),"Title "+i,"Passage "+i,
    ends.map((target,j)=>R.choice("Link "+j,"s"+target))));
  return b;
}
const kinds=b=>R.scan(b).issues.map(i=>i.kind);
for(const lang of ["en","zh"]){
  test(lang+": checked-in sample is exactly reproducible",()=>{
    const expected=fs.readFileSync(path.resolve(__dirname,"../examples/last-train-"+lang+".json"),"utf8");
    const b=R.sample(lang);
    a.deepEqual(R.parse(expected),b);
    a.equal(R.serialize(b),expected);
  });
  test(lang+": both sample endings are reachable from the opening",()=>{
    const s=R.scan(R.sample(lang));
    a.ok(s.valid);
    a.deepEqual(s.ends,["s7","s8"]);
    a.equal(s.dist.size,8);a.equal(s.finish.size,8);
    a.equal(s.pathTo("s7").length,4);
    a.equal(s.pathTo("s8").length,4);
    a.deepEqual(s.issues,[]);
  });
}
test("a draft with no passage is saved but cannot play",()=>{
  const b=R.create();
  a.deepEqual(R.parse(R.serialize(b)),b);
  a.deepEqual(kinds(b),["noText"]);a.throws(()=>F.html(b),/diagnostics/);
});
test("a single nonempty page is a complete story",()=>{
  const b=story([[]]);
  a.ok(R.scan(b).valid);a.equal(R.scan(b).finish.get("s1"),0);
  a.deepEqual(R.scan(b).pathTo("s1"),["s1"]);
});
test("a choice leading straight back to itself is not an ending",()=>{
  const b=story([[1]]);
  a.deepEqual(kinds(b),["trapped"]);a.deepEqual(R.scan(b).ends,[]);
});
test("a cycle with an exit is valid",()=>{
  const b=story([[2],[3],[1,4],[]]);
  const s=R.scan(b);
  a.deepEqual(s.pathTo("s4"),["s1","s2","s3","s4"]);
  a.equal(s.finish.get("s1"),3);a.equal(s.valid,true);
});
test("a reachable closed pocket blocks export even with another ending",()=>{
  const s=R.scan(story([[2,3],[4],[],[2]]));
  a.deepEqual(s.issues.map(i=>i.id),["s2","s4"]);
  a.equal(s.valid,false);
});
test("reported route length is minimal, not the first deep branch",()=>{
  const s=R.scan(story([[2,4],[3],[5],[5],[]]));
  a.deepEqual(s.pathTo("s5"),["s1","s4","s5"]);
  a.equal(s.finish.get("s1"),2);
});
test("unlinked scenes are flagged but not included in reader HTML",()=>{
  const b=story([[2],[],[3]]);
  b.pages[2].text="notes for the author only";
  const s=R.scan(b);
  a.deepEqual(kinds(b),["orphan"]);a.equal(s.valid,true);a.equal(s.pathTo("s3"),null);
  a.equal(F.published(b).pages.length,2);
  a.ok(!F.html(b).includes(b.pages[2].text));
  a.ok(R.serialize(b).includes(b.pages[2].text));
});
test("broken links keep an addressable diagnostic, not an implicit ending",()=>{
  const b=story([[2,99],[]]);
  const s=R.scan(b);
  a.deepEqual(s.issues,[{id:"s1",kind:"broken",index:1,severity:"error"}]);
  a.throws(()=>F.html(b));a.equal(R.add(b),"s3");
});
test("new IDs never recycle unresolved destinations",()=>{
  const b=story([[2,3],[]]);
  a.equal(R.add(b),"s4");
  a.equal(R.scan(b).issues[0].kind,"broken");
});
test("same destination with different labels is allowed",()=>{
  const b=story([[2,2],[]]);a.deepEqual(kinds(b),[]);
  a.equal(R.scan(b).back.get("s2").length,2);
});
test("duplicate labels are trimmed and folded",()=>{
  const b=story([[2,3],[],[]]);b.pages[0].choices[1].label="  LINK 0  ";
  a.deepEqual(kinds(b),["sameLabel"]);
});
test("whitespace never counts as author text",()=>{
  const b=story([[2],[]]);
  Object.assign(b.pages[0],{title:"   ",text:"\t\n"});b.name=" ";
  b.pages[0].choices[0].label="  ";
  a.deepEqual(kinds(b),["noName","noTitle","noText","noLabel"]);
});
test("delete removes all inbound links, preserves other destinations",()=>{
  const b=story([[2,3,2],[3],[2,4],[]]);R.remove(b,"s2");
  a.deepEqual(b.pages.map(p=>p.choices.map(c=>c.to)),[["s3"],["s4"],[]]);
  a.deepEqual(kinds(b),[]);
});
test("opening scene cannot be removed before assigning another",()=>{
  const b=story([[2],[]]);
  a.throws(()=>R.remove(b,"s1"));b.start="s2";R.remove(b,"s1");
  a.deepEqual(kinds(b),[]);
});
test("new branch links from owner, isolated add does not",()=>{
  const b=story([[]]);const id=R.add(b,"s1");
  a.equal(id,"s2");a.equal(b.pages[0].choices[0].to,id);
  R.add(b);a.equal(b.pages[0].choices.length,1);
});
test("ninth choice is refused without appending a page",()=>{
  const b=story([[2,2,2,2,2,2,2,2],[]]),snapshot=R.serialize(b);
  a.throws(()=>R.add(b,"s1"));a.equal(R.serialize(b),snapshot);
});
test("160-scene chain keeps exact depths and rejects scene 161",()=>{
  const b=story(Array.from({length:160},(_,i)=>i===159?[]:[i+2]));
  const s=R.scan(b);
  a.equal(s.dist.get("s160"),159);a.equal(s.finish.get("s1"),159);
  a.equal(s.ranks.length,160);a.throws(()=>R.add(b));
});
test("UTF-8 BOM, emoji and multi-line prose round trip",()=>{
  const b=story([[]]);b.pages[0].text="夜行列车 🚃\r\n\n A & B";
  a.deepEqual(R.parse("\uFEFF"+R.serialize(b)),b);
});
const invalid=[
  ["bad format",b=>b.format="unknown"],["unknown property",b=>b.extra=123],
  ["language",b=>b.lang="xx"],["newline in heading",b=>b.pages[1].title="two\nlines"],
  ["duplicate page",b=>b.pages[1].id=b.pages[0].id],["no start",b=>b.start="s777"],
  ["oversize body",b=>b.pages[0].text="x".repeat(12001)],["bad target",b=>b.pages[0].choices[0].to="url"],
  ["invalid choice object",b=>b.pages[0].choices[0]=null],["empty pages",b=>b.pages=[]],
  ["unknown field on page",b=>b.pages[0].markup=true],["control characters",b=>b.name="a\u0000"],
  ["bad ID type",b=>b.pages[0].id=12]
];
for(const [name,mutate] of invalid)test("reject "+name,()=>{
  const b=R.sample();mutate(b);a.throws(()=>R.parse(JSON.stringify(b)));
});
test("aggregate size is checked separately from individual passages",()=>{
  const b=story(Array.from({length:50},()=>[]));
  for(const p of b.pages)p.text="y".repeat(10500);
  a.throws(()=>R.validate(b),/size/);
});
test("the exported reader escapes source text in both title and embedded JSON",()=>{
  const b=story([[]]);b.name='&</title><b>A</b>';b.pages[0].text='</script><em>B</em>';
  const html=F.html(b);
  a.ok(html.includes("&amp;&lt;/title&gt;"));a.ok(!html.includes("<em>B</em>"));
  const value=html.match(/id="book">([\s\S]+?)<\/script>/)[1];
  a.deepEqual(R.parse(value),b);a.equal(html.match(/<script/g).length,2);
});
test("markdown export keeps reachable routes and escapes author markup",()=>{
  const b=R.sample("en");
  const md=F.markdown(b);
  a.match(md,/^# The Last Train to Yesterday/m);
  a.match(md,/\[Ask about the fare\]\(#s2\)/);
  a.match(md,/\*THE END\*/);
  a.equal((md.match(/<a id=/g)||[]).length,8);
  const unsafe=story([[]]);
  unsafe.name="# title <script>";
  unsafe.pages[0].title="<b>heading</b>";
  unsafe.pages[0].text="[choice]\n# not a heading";
  const safe=F.markdown(unsafe);
  a.doesNotMatch(safe,/<script>|<b>/);
  a.match(safe,/\\# not a heading/);
});
test("history batches typing but not cross-field edits",()=>{
  const b=story([[]]),h=R.timeline(b);
  h.change(s=>s.book.name="a","name",1000);h.change(s=>s.book.name="ab","name",1750);
  h.change(s=>s.book.pages[0].text="new","text",1800);
  a.ok(h.undo());a.equal(h.state.book.name,"ab");
  a.ok(h.undo());a.deepEqual(h.state.book,b);a.equal(h.canUndo,false);
  h.redo();a.equal(h.state.book.name,"ab");a.equal(h.canRedo,true);
});
test("inactivity splits history even on the same field",()=>{
  const h=R.timeline(story([[]]));
  h.change(s=>s.book.name="a","name",0);h.change(s=>s.book.name="b","name",801);
  h.undo();a.equal(h.state.book.name,"a");
});
test("undo restores the deleted scene and the current selection",()=>{
  const h=R.timeline(story([[2],[]]));h.select("s2");
  h.change(s=>{R.remove(s.book,"s2");s.id="s1"});
  h.undo();a.equal(h.state.id,"s2");a.equal(h.state.book.pages.length,2);
});
test("a fresh edit after undo clears the future",()=>{
  const h=R.timeline(story([[]]));h.change(s=>R.add(s.book));h.undo();
  h.change(s=>s.book.name="new");
  a.equal(h.redo(),false);a.equal(h.state.book.name,"new");
});
test("failed validation leaves both contents and history unchanged",()=>{
  const b=story([[]]),h=R.timeline(b);
  a.throws(()=>h.change(s=>s.book.start="s666"));
  a.deepEqual(h.state.book,b);a.equal(h.canUndo,false);
});
test("history is bounded at sixty operations",()=>{
  const h=R.timeline(story([[]]));
  for(let i=0;i<100;i++)h.change(s=>s.book.name="v"+i);
  let count=0;while(h.undo())count++;
  a.equal(count,60);a.equal(h.state.book.name,"v39");
});
test("300 seeded graphs agree with independent all-pairs distance calculation",()=>{
  let seed=684;
  function roll(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  for(let k=0;k<300;k++){
    const n=2+roll(13),rows=Array.from({length:n},()=>Array.from({length:roll(5)},()=>1+roll(n)));
    const matrix=rows.map((row,i)=>Array.from({length:n},(_,j)=>i===j?0:row.includes(j+1)?1:Infinity));
    for(let v=0;v<n;v++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)
      matrix[i][j]=Math.min(matrix[i][j],matrix[i][v]+matrix[v][j]);
    const graph=R.scan(story(rows));
    for(let i=0;i<n;i++){
      const id="s"+(i+1);
      const distance=Math.min(Infinity,...matrix[i].filter((_,j)=>rows[j].length===0));
      a.equal(graph.dist.get(id)??Infinity,matrix[0][i]);
      a.equal(graph.finish.get(id)??Infinity,distance);
    }
  }
});
