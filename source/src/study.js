const chapterFilter=(arr,mid)=>mid==='all'?arr:arr.filter(x=>x.mid===mid);
function cardMatch(p,query){
  const v=query.normalize('NFKC').trim();
  const page=v.match(/^(?:第\s*|p\.?\s*)?(\d{1,3})\s*页?$/i);
  if(page){
    const n=Number(page[1]);
    return [...p.page.matchAll(/p(\d+)(?:[—–-]p?(\d+))?/gi)].some(m=>n>=Number(m[1])&&n<=Number(m[2]||m[1]));
  }
  return matches(v,p.q,p.a,p.page,p.ask,p.topic,explanations[p.id].brief,explanations[p.id].alt,cm[p.mid].title,state.notes[p.id]);
}
function filteredPoints(){
  return chapterFilter(points,ui.pointChapter).filter(p=>cardMatch(p,ui.pointQuery)&&(ui.pointMode==='all'||status(p.id)===ui.pointMode));
}
function setPoints(mid='all',mode='all',id=''){
  ui.pointChapter=mid;ui.pointMode=mode;ui.pointQuery='';
  ui.opened=new Set(id?[id]:[]);
  go('points');
  if(id)focusRow(id,true);
}
function myNote(id){
  return state.notes[id]?`<div class="my-note"><b>${icon('note',16)}我的笔记</b><p>${e(state.notes[id])}</p></div>`:'';
}
const editNote=id=>btn('note',state.notes[id]?'编辑笔记':'记笔记','note','link subtle',id);
const refTag=p=>`<span class="source">${icon('book',15)}教材 ${e(p.page)}</span>`;
function pointView(){
  const ch=cm[ui.pointChapter];
  return `<div class="wrap narrow">${heading('考点图解','48 个考点 · 点开看图解，也可翻卡自测。',btn('printMenu','打印清单','print','outline'))}
  ${resumeBanner('deck')}
  <div class="panel filters"><div class="filter-line">
    ${select('pointChapter','选择考点章节',chapterOptions(),ui.pointChapter)}
    ${inputFilter('pointQuery',ui.pointQuery,'搜考点、答案或页码')}
    </div><div id="point-tools">${pointTools()}</div></div>
  ${ch?`<div class="row related-links"><span class="subtle">${ch.sections.length} 个知识节 · ${ch.questions.length} 道练习题</span><div class="actions">${btn('readChapter','分节复习','book','link',ch.id)}${btn('practiceChapter','本章练习','pen','link',ch.id)}</div></div>`:''}
  <div id="point-list">${pointList()}</div></div>`;
}
function pointTools(){
  const pool=chapterFilter(points,ui.pointChapter).filter(p=>cardMatch(p,ui.pointQuery));
  const g=groupCount(pool),n=filteredPoints().length;
  return `<div class="row tool-line">${segment('pointMode',[['all','全部',pool.length],['fresh','未自测',g.fresh],['weak','还不熟',g.weak],['known','已掌握',g.known]],ui.pointMode)}
  ${btn('filteredDeck',`翻卡自测 · ${n}`,'cards','solid','',n?'':'disabled')}</div>`;
}
function pointList(){
  const pool=filteredPoints();
  if(!pool.length)return empty('没有符合条件的考点','试试切换章节或清除筛选。',btn('allPoints','查看全部考点','','outline'),'search');
  return chapters.map(c=>{
    const rows=pool.filter(p=>p.mid===c.id);
    if(!rows.length)return '';
    return `<section class="group"><div class="group-head row"><button class="mini-chap" ${action('chapter',c.id)}>${chapterArt(c)}<span>${c.title}</span></button>${btn('testChapter',`自测 ${rows.length} 项`,'cards','link',c.id)}</div>
    <div class="panel rows">${rows.map(pointRow).join('')}</div></section>`;
  }).join('');
}
function pointRow(p){
  const st=status(p.id),opened=ui.opened.has(p.id);
  return `<details data-detail="opened" id="${p.id}" ${ui.opened.has(p.id)?'open':''}>
    <summary><span class="item-no">${String(p.n).padStart(2,'0')}</span><span class="item-copy">${e(p.topic)}${state.notes[p.id]?icon('note',16):''}</span>${badge(typeNames[st],st)}${icon('down',18)}</summary>
    <div class="detail-body">
    <div class="topic-body" data-visual="${p.id}">${opened?inlineTopic(p):''}</div>
    <div class="actions apart">
      <div class="actions">${btn('mark','还不熟','refresh',`small ${st==='weak'?'warm':'outline'}`,p.id,'data-mark="weak"')}${btn('mark','已掌握','check',`small ${st==='known'?'solid':'soft'}`,p.id,'data-mark="known"')}${st!=='fresh'?btn('mark','撤销标记','','link subtle',p.id,'data-mark="fresh"'):''}</div>
      ${editNote(p.id)}
    </div>${myNote(p.id)}
    <div class="actions rel">${btn('readSection','查看相关小节','book','link',`${p.mid}-s${p.sec}`)}
      ${p.links.length?btn('linked',`练相关题 · ${p.links.length}`,'pen','link',p.id):btn('practiceChapter','本章练习','pen','link',p.mid)}</div>
    </div></details>`;
}
function inlineTopic(p){
  return `<div class="inline-start"><span>${e(p.ask)}</span>${btn('learn','逐个学','cards','link',p.id)}</div>${visualLesson(p)}`;
}
function updatePointList(){
  $('#point-tools').innerHTML=pointTools();
  $('#point-list').innerHTML=pointList();
}
function setMark(id,mark){
  if(mark==='fresh')delete state.gap[id];else state.gap[id]={status:mark,at:Date.now()};
  save();
  const row=document.getElementById(id),y=row.getBoundingClientRect().top;
  const prior=filteredPoints().some(p=>p.id===id);
  const next=row.nextElementSibling?.id;
  ui.opened.add(id);
  updatePointList();
  const el=document.getElementById(prior?id:next);
  if(el)window.scrollBy(0,el.getBoundingClientRect().top-y);
  if(!prior)toast(mark==='fresh'?'已撤销标记':`已标为“${typeNames[mark]}”`);
}
function startDeck(arr,label){
  if(!arr.length)return toast('当前没有可自测的考点');
  const start=()=>{
    state.deck={ids:ids(arr),label,history:[]};save();go('deck');
  };
  if(openDeck()&&!state.deck.history.length)return start();
  if(openDeck()){
    if(ids(arr).join(',')===state.deck.ids.join(','))return go('deck');
    confirmBox('开始新的自测？','上一轮自测还没结束。已标记的掌握程度会保留，新一轮会替换原来的翻卡顺序。','开始新一轮',start);
  }else start();
}
function autoDeck(){
  if(openDeck())return go('deck');
  const weak=points.filter(p=>status(p.id)==='weak'),fresh=points.filter(p=>status(p.id)==='fresh');
  if(weak.length)return startDeck(weak,'薄弱考点');
  if(fresh.length)return startDeck(fresh,'未自测考点');
  startDeck(shuffled(points),'随机回顾');
}
function markCard(mark){
  const d=state.deck;
  if(!ui.answerShown||!openDeck())return;
  const id=d.ids[d.history.length],at=Date.now();
  d.history.push({id,prev:state.gap[id]||null,mark,at});state.gap[id]={status:mark,at};
  ui.answerShown=false;save();draw(true);
}
function undoCard(){
  const h=state.deck.history.pop();
  if(!h)return;
  if(state.gap[h.id]?.at===h.at){
    if(h.prev)state.gap[h.id]=h.prev;else delete state.gap[h.id];
  }
  ui.answerShown=false;save();draw(true);
}
function deckView(){
  const d=state.deck,n=d.history.length,total=d.ids.length;
  const prev=btn('prevCard','撤回上一张','refresh','link subtle','',n?'':'disabled');
  if(n===total){
    const weak=d.history.filter(h=>h.mark==='weak');
    return `<div class="wrap focused">${heading('自测完成',`${d.label} · 共 ${total} 个考点`)}
    <div class="panel end-card">${ring(total-weak.length,total,weak.length,'本轮掌握率')}
      <h2>${weak.length?`已掌握 ${total-weak.length} 项，待巩固 ${weak.length} 项`:'本轮考点全部掌握！'}</h2>
      <div class="actions center">${weak.length?btn('weakRound',`重测这 ${weak.length} 项`,'cards','solid'):btn('quick','随机练 10 题','shuffle','solid')}${btn('go','返回考点清单','','outline','points')}${prev}</div></div>
      ${weak.length?`<div class="group-head"><h2>本轮还不熟</h2></div><div class="panel rows">${weak.map(h=>`<button class="text-row" ${action('toPoint',h.id)}>${e(pm[h.id].ask)}${icon('more',18)}</button>`).join('')}</div>`:''}</div>`;
  }
  const p=pm[d.ids[n]],ch=cm[p.mid],show=ui.answerShown;
  return `<div class="wrap focused">
    <div class="round-bar row">${btn('go','暂停自测','pause','link subtle','points')}<b>${e(d.label)}</b><span>${n+1} / ${total}</span></div>
    ${bar(n,total)}
    <article class="panel flash">
      <div class="row"><div class="actions">${badge(ch.num,'soft')}<span class="subtle">${ch.name}</span></div>${show?editNote(p.id):icon('cards',24)}</div>
      <div class="flash-content ${show?'revealed':''}"><h1>${e(p.ask)}</h1>${show?'':'<p>先试着说出答案，再翻卡核对。</p>'}</div>
      ${show?`${visualLesson(p)}${myNote(p.id)}
        <div class="two actions">${btn('cardGrade','还不熟','refresh','warm big','weak')}${btn('cardGrade','记住了','check','solid big','known')}</div>
        <div class="actions apart flash-extra">${btn('flip','再想想','','link subtle')}${p.links.length?btn('linked',`练相关题 · ${p.links.length}`,'pen','link',p.id):btn('practiceChapter','本章练习','pen','link',p.mid)}</div>`:
        btn('flip','查看图解和答案','eye','solid big wide')}
    </article>
    <div class="row under">${prev}<span class="keys">${show?'<kbd>1</kbd> 还不熟　<kbd>2</kbd> 记住了':'<kbd>空格</kbd> 翻卡'}</span>
      ${btn('readSection','相关小节','book','link',`${p.mid}-s${p.sec}`)}</div></div>`;
}
function readChapter(mid='all',sid=''){
  ui.lessonChapter=mid;ui.readMode='all';
  ui.reading=new Set(sid?[sid]:[]);
  go('book');
  if(sid)focusRow(sid,true);
}
function sectionRow(s){
  const yes=!!state.read[s.id];
  const marks=reviewEmphasis[s.id];
  return `<details id="${s.id}" data-detail="reading" ${ui.reading.has(s.id)?'open':''}>
    <summary><span class="item-copy">${e(s.title)}</span>${yes?badge('已读','known'):''}${icon('down',18)}</summary>
    <div class="detail-body prose">
    <div class="row"><span class="source">${icon('book',16)}${e(s.lessons)}</span>${editNote(s.id)}</div>
    <ol>${s.points.map((x,i)=>`<li>${emphasizeText(x,marks.points[i])}</li>`).join('')}</ol>
    <aside class="tip"><b>${icon('bulb',18)}易错提示</b><p>${emphasizeText(s.focus,marks.focus)}</p></aside>
    ${myNote(s.id)}
    ${sectionIllustrations(s)}
    <div class="actions apart"><div class="actions">${btn('toggleRead',yes?'取消已读':'标为已读','check',yes?'soft':'outline',s.id)}
     ${yes&&!sameDay(state.read[s.id])?btn('reread','重读完成','','link',s.id):''}</div>
    ${btn('practiceSection',`练本节 ${s.ids.length} 题`,'pen','solid',s.id)}</div>
    </div></details>`;
}
function sectionIllustrations(s){
  const relatedPoints=cm[s.mid].points.filter(p=>p.sec===s.n);
  if(!relatedPoints.length)return '';
  return `<details class="section-gallery"><summary>${icon('cards',16)}本节图解 · ${relatedPoints.length}${icon('down',16)}</summary><div class="actions">${relatedPoints.map(p=>btn('learn',p.topic,'','soft small',p.id)).join('')}</div></details>`;
}
function bookView(){
  const pool=chapterFilter(sections,ui.lessonChapter);
  const shown=pool.filter(s=>ui.readMode==='all'||!state.read[s.id]);
  return `<div class="wrap narrow">
    ${heading('分节复习',`共 ${sections.length} 节 · 已读 ${Object.keys(state.read).length} 节`,btn('go','看 20 次课','list','outline','lessons'))}
    <div class="panel filters"><div class="row filter-line">
      ${select('lessonChapter','复习章节',chapterOptions(),ui.lessonChapter)}
      ${segment('readMode',[['all','全部',pool.length],['unread','未读',pool.filter(s=>!state.read[s.id]).length]],ui.readMode)}
      ${btn('expandSections',shown.length&&shown.every(s=>ui.reading.has(s.id))?'全部收起':'全部展开','','link','',shown.length?'':'disabled')}
    </div></div>
    ${!shown.length?empty('这些小节都读过了','可以回到考点清单，试着不看答案复述。',btn('readMode','查看全部','','outline','all')):''}
    ${chapters.map(c=>{
      const entries=shown.filter(s=>s.mid===c.id);
      if(!entries.length)return '';
      return `<section class="group"><div class="row group-head"><h2>${c.title}</h2>${btn('chapter','本章考点','cards','link',c.id)}</div>
      <div class="group-sub">${e(c.mod.title)} · ${e(c.mod.lessons)}</div>
      <div class="panel rows">${entries.map(sectionRow).join('')}</div></section>`;
    }).join('')}</div>`;
}
function lessonView(){
  return `<div class="wrap narrow">${heading('20 次课', '按课堂顺序查找内容。知识产权保护法在第八章单列。',btn('go','按章节复习','book','outline','book'))}
    <div class="panel rows">${lessons.map(l=>`<details id="lesson-${l.lesson}" data-detail="lessonOpen" ${ui.lessonOpen.has('lesson-'+l.lesson)?'open':''}><summary><span class="lesson-no">第 ${l.lesson} 课</span><span class="item-copy">${e(l.title)}</span>${icon('down',18)}</summary>
      <div class="detail-body prose"><ul>${l.points.map((x,i)=>`<li>${emphasizeText(x,(lessonEmphasis[l.lesson]||[])[i]||[])}</li>`).join('')}</ul>
      <div class="actions">${l.module.split('/').map(id=>btn('readChapter',cm[id].name,'book','soft',id)).join('')}</div></div></details>`).join('')}</div>
    <div class="actions end">${btn('readChapter','第八章　知识产权保护法','book','link','m9')}</div></div>`;
}
