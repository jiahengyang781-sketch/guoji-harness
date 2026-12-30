'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(__dirname);
const read=n=>fs.readFileSync('src/'+n,'utf8');
const bank=JSON.parse(read('bank.json'));
const jsData=`const BANK=${JSON.stringify(bank).replace(/</g,'\\u003c')};`;
const texts=['guide.js','visuals-foundations.js','visuals-trade.js','visuals-rights.js','travel.js','emphasis.js','emphasis-review.js'].map(read).join('\n;\n');
const values=vm.runInNewContext(`${jsData}\n${texts}\n;({chapters,lessons,points,sections,questions,cm,pm,qm,sm,explanations,emphasisMarks,reviewEmphasis,lessonEmphasis,emphasizeText})`);
const {chapters,lessons,points,sections,questions,cm,pm,qm,sm,explanations,emphasisMarks,reviewEmphasis,lessonEmphasis,emphasizeText}=values;
assert.deepEqual([chapters.length,lessons.length,points.length,sections.length,questions.length],[9,20,48,36,164]);
assert.deepEqual([cm,pm,sm,qm].map(b=>Object.keys(b).length),[9,48,36,164]);
const sorted=a=>JSON.stringify(Array.from(a).sort());
for(const c of chapters){
  assert.equal(c.mod.id,c.id);
  assert.equal(sorted(c.sections.flatMap(s=>s.points)),sorted(c.mod.sections.flatMap(s=>s.points)));
  assert.equal(sorted(c.sections.map(s=>s.focus)),sorted(c.mod.sections.map(s=>s.focus)));
  assert.equal(sorted(c.questions.map(q=>q.id)),sorted(c.sections.flatMap(s=>s.ids)));
}
for(const q of questions){
  assert(q.answer.length&&(q.type==='multiple'||q.answer.length===1)&&q.answer.every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length));
  assert(q.explanation&&q.source&&q.stem&&q.section);
}
for(const p of points){
  assert(p.ask&&p.q&&p.a&&p.page&&sm[`${p.mid}-s${p.sec}`]);
  assert(p.links.every(id=>qm[id])&&new Set(p.links).size===p.links.length);
}
for(const s of sections)assert(s.ids.length);
for(const l of lessons)assert(l.module.split('/').every(id=>cm[id]));
assert.equal(JSON.stringify(Object.keys(emphasisMarks).sort()),JSON.stringify(points.map(p=>p.id).sort()));
for(const p of points){
  const mark=emphasisMarks[p.id];
  for(const [kind,source] of [['brief',explanations[p.id].brief],['answer',p.a]]){
    const terms=Array.from(mark[kind]||[]);
    assert(Array.isArray(terms)&&terms.length,`${p.id} ${kind} needs recall triggers`);
    const html=emphasizeText(source,terms);
    const plain=html.replace(/<[^>]+>/g,'').replace(/&(?:amp|lt|gt|quot|#39);/g,c=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"})[c]);
    assert.equal(plain,source,`${p.id} ${kind} changed the original wording`);
    const hit=[...html.matchAll(/<strong class="key-term">(.*?)<\/strong>/g)].map(m=>m[1]);
    assert.equal(JSON.stringify(hit.slice().sort()),JSON.stringify(terms.slice().sort()),`${p.id} ${kind} rendered terms differ`);
  }
}
const plainText=html=>html.replace(/<[^>]+>/g,'').replace(/&(?:amp|lt|gt|quot|#39);/g,c=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"})[c]);
assert.equal(JSON.stringify(Object.keys(reviewEmphasis).sort()),JSON.stringify(sections.map(s=>s.id).sort()));
let reviewMarks=0;
for(const s of sections){
  const mark=reviewEmphasis[s.id];
  for(const [kind,items,lists] of [['points',s.points,mark.points],['focus',[s.focus],[mark.focus]]]){
    assert(Array.isArray(lists)&&lists.length===items.length,`${s.id} ${kind} needs recall triggers for every paragraph`);
    items.forEach((source,i)=>{
      const terms=lists[i];
      assert(Array.isArray(terms)&&terms.length,`${s.id} ${kind}[${i}] needs recall triggers`);
      const out=emphasizeText(source,terms);
      assert.equal(plainText(out),source,`${s.id} ${kind}[${i}] changed the original wording`);
      const hit=[...out.matchAll(/<strong class="key-term">(.*?)<\/strong>/g)].map(m=>m[1]);
      assert.equal(JSON.stringify(hit.slice().sort()),JSON.stringify(terms.slice().sort()),`${s.id} ${kind}[${i}] rendered terms differ`);
      reviewMarks+=hit.length;
    });
  }
}
assert.equal(JSON.stringify(Object.keys(lessonEmphasis).map(Number).sort((a,b)=>a-b)),JSON.stringify(lessons.map(l=>l.lesson).sort((a,b)=>a-b)));
let lessonMarks=0;
for(const l of lessons){
  const lists=lessonEmphasis[l.lesson];
  assert(Array.isArray(lists)&&lists.length===l.points.length,`lesson-${l.lesson} needs a trigger list for every outline item`);
  l.points.forEach((source,i)=>{
    const terms=lists[i];
    assert(Array.isArray(terms)&&terms.length,`lesson-${l.lesson} point[${i}] needs recall triggers`);
    const out=emphasizeText(source,terms);
    assert.equal(plainText(out),source,`lesson-${l.lesson} point[${i}] changed the original wording`);
    const hit=[...out.matchAll(/<strong class="key-term">(.*?)<\/strong>/g)].map(m=>m[1]);
    assert.equal(JSON.stringify(hit.slice().sort()),JSON.stringify(terms.slice().sort()),`lesson-${l.lesson} point[${i}] rendered terms differ`);
    lessonMarks+=hit.length;
  });
}
console.log('Verified 9 chapters, 48 prompts, 20 lessons ('+lessonMarks+' outline triggers), 36 review sections ('+reviewMarks+' recall triggers), 164 answers and',points.reduce((n,p)=>n+p.links.length,0),'topic links.');
if(process.argv.includes('--check'))process.exit(0);
const js=['guide.js','store.js','icons.js','art.js','visuals-foundations.js','visuals-trade.js','visuals-rights.js','travel.js','emphasis.js','emphasis-review.js','learn.js','layout.js','study.js','quiz.js','tools.js','paper.js','actions.js'].map(read).join('\n;\n');
const script=`(()=>{'use strict';\n${jsData}\n${js}\n})();`;
new vm.Script(script);
const style=['base.css','styles.css','mobile.css','adventure.css','paper.css'].map(read).join('\n');
const html=read('shell.html').replace('/*STYLE*/',()=>style).replace('/*APP*/',()=>script.replace(/<\/script/gi,'<\\/script'));
const webp=fs.readFileSync('src/cover.webp');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',html.replace('<body>','<body data-edition="web">').replaceAll('@@COVER@@','cover.webp?v=2'));
fs.writeFileSync('dist/cover.webp',webp);
const single=html.replaceAll('@@COVER@@','data:image/webp;base64,'+webp.toString('base64'));
fs.writeFileSync('dist/handbook.html',single);
for(const base of ['outline','recall']){
 const src='src/'+base+'.pdf';
 assert(fs.readFileSync(src).subarray(0,5).toString()==='%PDF-');
 fs.copyFileSync(src,'dist/'+base+'.pdf');
}
if(process.argv.includes('--offline')){
 const offline=path.resolve('../../outputs/国际商法复习手册.html');
 fs.writeFileSync(offline,single);
 console.log('Standalone bytes',fs.statSync(offline).size);
}
