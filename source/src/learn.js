function openIllustration(id){
  if(!Object.hasOwn(pm,id))return;
  const pl=pm[id];
  closeModal();
  if(state.cursor!==id){
    state.cursor=id;
    save();
  }
  ui.formal.clear();
  if(page!=='learn')go('learn');
  else draw(true);
}
function openChapter(id){
  openIllustration(currentTopic(id).id);
}
function contentsMarkup(p,side=false){
  const c=cm[p.mid],cstats=groupCount(c.points);
  return `<div class="contents-menu">
    <div class="chapter-summary zone-${c.index}">${chapterArt(c)}
      <div><b>${c.num} · ${c.name}</b><div>${cstats.known} / ${c.points.length} 已掌握</div>${bar(cstats.known,c.points.length)}</div></div>
    <div class="content-list">
    ${c.points.map(x=>`<button ${action('learn',x.id)} class="contents-row ${status(x.id)}" ${x===p?'aria-current="step"':''}>
      <span class="node">${status(x.id)==='known'?icon('check',15):x.n}</span><span>${x.topic}</span>${status(x.id)==='weak'?badge('还不熟','weak'):status(x.id)==='known'?picture('star','contents-star'):''}
    </button>`).join('')}</div>
    <div class="chapter-foot">${btn('chapterList','本章考点','list','link',c.id)}${btn('practiceChapter','本章练习','pen','link',c.id)}</div>
    ${side?'':`<div class="actions center">${btn('go','回到章节地图','grid','outline wide','home')}</div>`}
  </div>`;
}
function showContents(id){
  modal('章节目录',contentsMarkup(pm[id]||currentTopic()),'compact contents-modal');
}
function explainFigure(p,zoom=false){
  const item=explanations[p.id];
  const svg=item.svg.replace(/<svg\b/,`<svg aria-hidden="true" focusable="false"`);
  if(zoom)return `<div class="full-figure" role="img" aria-label="${e(item.alt)}">${svg}</div>`;
  return `<button class="diagram" ${action('zoom',p.id)} aria-label="放大图解。${e(item.alt)}">${svg}<span class="zoom-chip" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" width="18" height="18"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/></svg></span></button>`;
}
function zoomTopic(id){
  const p=pm[id];
  modal(p.topic,`<div class="zoom-window">${explainFigure(p,true)}</div><div class="zoom-caption">${e(explanations[id].alt)}</div><div class="actions end">${btn('scaleDiagram','放大一倍','search','outline')}${btn('close','看懂了','check','solid')}</div>`,'diagram-modal');
}
function scaleDiagram(){
  const wide=$('.zoom-window').classList.toggle('closer');
  $('[data-act="scaleDiagram"]').innerHTML=icon('search',18)+(wide?'恢复大小':'放大一倍');
}
function visualLesson(p){
  const item=explanations[p.id];
  return `<div class="explanation">
    <p class="plain">${emphasizeText(item.brief,emphasisMarks[p.id].brief)}</p>
    ${explainFigure(p)}
    <details class="exam-reveal" id="formal-${p.id}" data-detail="formal" ${ui.formal.has('formal-'+p.id)?'open':''}>
      <summary>${icon('book',19)}<b>考试答案</b><span>${e(p.page)}</span>${icon('down',17)}</summary>
      <div class="exam-body"><div class="answer-box"><p>${emphasizeText(p.a,emphasisMarks[p.id].answer)}</p></div><p class="original"><b>清单原文</b>${e(p.q)}</p></div>
    </details>
  </div>`;
}
function lessonTools(p){
  return `<div class="mini-tools">
    ${btn('note',state.notes[p.id]?'编辑笔记':'记笔记','note','link subtle',p.id)}
    ${btn('readSection','相关小节','book','link subtle',`${p.mid}-s${p.sec}`)}
    ${p.links.length?btn('linked',`相关题 ${p.links.length}`,'pen','link',p.id):btn('practiceChapter','本章题','pen','link',p.mid)}
  </div>`;
}
function learnView(){
  const p=currentTopic(),c=cm[p.mid],n=c.points.length,st=status(p.id);
  const index=points.indexOf(p);
  const past=points[index-1],next=points[index+1];
  const back=btn('learn','上一个','','link subtle',past?.id||'',past?'':'disabled');
  const forward=next?btn('learn',p.n===n?'下一章':'下一个','','link',next.id):btn('go','回到首页','','link','home');
  return `<div class="wrap study-wrap">
    <aside class="panel learn-rail">${contentsMarkup(p,true)}</aside>
    <div class="lesson-frame">
      <div class="lesson-nav">
        <button class="crumb" ${action('contents',p.id)}>${icon('list',20)}<span>${c.num} · ${c.name}</span>${icon('down',16)}</button>
        <div>${p.n}<span> / ${n}</span></div>
      </div>
      <div class="lesson-steps" role="group" aria-label="本章考点">${c.points.map(x=>`<button ${action('learn',x.id)} aria-label="第 ${x.n} 个考点，${x.topic}" ${x.id===p.id?'aria-current="step"':''} class="${status(x.id)}"><i></i></button>`).join('')}</div>
      <article class="panel learn-card" data-topic="${p.id}">
        <div class="learn-head"><h1>${p.topic}</h1>${st==='fresh'?'':badge(typeNames[st],st)}</div>
        ${visualLesson(p)}${myNote(p.id)}
        ${lessonTools(p)}
        <div class="learn-actions">
          ${btn('markNext','还不熟','refresh','warm big','weak')}
          ${btn('markNext','记住了','check','solid big','known')}
        </div>
      </article>
      <div class="learn-footer">
        ${back}
        ${ui.undoLearn?btn('undoLearn','撤回标记','refresh','link subtle'):btn('chapterList','本章清单','list','link subtle',c.id)}
        ${forward}
      </div>
      <div class="keys key-guide"><kbd>空格</kbd> 查看答案　<kbd>1</kbd> 还不熟　<kbd>2</kbd> 记住了</div>
    </div>
  </div>`;
}
function markAndLearn(mark){
  const p=currentTopic(),c=cm[p.mid];
  const before=state.gap[p.id]||null,at=Date.now(),first=mark==='known'&&before?.status!=='known';
  ui.undoLearn={id:p.id,before,at};
  state.gap[p.id]={status:mark,at};
  const next=c.points[p.n];
  if(next){
    openIllustration(next.id);
    if(first)celebrate($('.star-score'));
    toast(mark==='known'?(first?'已掌握，获得 1 颗星':'已巩固这个考点'):'已放入“还不熟”，可以集中复习');
    return;
  }
  save();draw(true);
  const summary=groupCount(c.points),cleared=summary.known===c.points.length;
  const following=chapters[c.index+1],weak=c.points.filter(x=>status(x.id)==='weak');
  const left=c.points.find(x=>status(x.id)==='fresh');
  const all=groupCount().known===points.length;
  modal(all?'全部考点已掌握':cleared?'本章已掌握':'本章回顾',
    `<div class="win-dialog">${cleared?picture('cup'):chapterArt(c)}<h3>${c.name}</h3>${bar(summary.known,c.points.length)}
     <div class="summary-mini">${info('已掌握',summary.known)}${info('还不熟',weak.length)}${info('未标记',summary.fresh)}</div>
     <div class="actions center">
     ${left?btn('learn','接着学未标记考点','book','solid wide',left.id):weak.length?btn('chapterWeak',`自测薄弱考点 · ${weak.length}`,'cards','solid wide',c.id):btn('practiceChapter','练本章题目','pen','solid wide',c.id)}
     ${following?btn('chapter','学习下一章','','soft',following.id):''}
     ${btn('go','回到首页','','outline','home')}</div></div>`,'compact');
  if(cleared)celebrate($('.win-dialog'));
}
function undoLearnMark(){
  if(!ui.undoLearn)return;
  const {id,before,at}=ui.undoLearn;
  ui.undoLearn=null;
  if(state.gap[id]?.at!==at){draw();return toast('该考点已更新，保留最新标记')}
  if(before)state.gap[id]=before;else delete state.gap[id];
  state.cursor=id;save();openIllustration(id);toast('已撤回上一次标记');
}
function validateCourse(){
  if(Object.keys(explanations).length!==points.length)throw Error('图解数量不完整');
  for(const p of points)if(!explanations[p.id]?.svg||!explanations[p.id]?.brief||!explanations[p.id]?.alt||!p.topic)throw Error(`缺少图解：${p.id}`);
}
const visualActions={
  learn:openIllustration,chapter:openChapter,chapterList:id=>setPoints(id),
  missionInfo:missionHelp,progressInfo:showStats,readNext:nextReading,contents:showContents,
  markNext:markAndLearn,undoLearn:undoLearnMark,zoom:zoomTopic,scaleDiagram,
  chapterWeak:id=>{closeModal();startDeck(cm[id].points.filter(p=>status(p.id)==='weak'),cm[id].name+' · 还不熟')},
  reread:id=>{state.read[id]=Date.now();save();toast('已记入今天的阅读进度')}
};
