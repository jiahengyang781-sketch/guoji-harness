const navs=[
  ['home','学习首页','首页','home'],['points','考点图解','考点','cards'],
  ['book','分节复习','复习','book'],['quiz','题库练习','练习','pen'],['review','错题收藏','复盘','bookmark']
];
const titles={...Object.fromEntries(navs.map(([id,n])=>[id,n])),settings:'学习设置',learn:'图解学习',deck:'翻卡自测',run:'答题',result:'练习结果',lessons:'按课次复习'};
const ui={
  pointChapter:'all',pointMode:'all',pointQuery:'',opened:new Set(),
  lessonChapter:'all',reading:new Set(),readMode:'all',lessonOpen:new Set(),
  quiz:{mode:'practice',mid:'all',sec:'all',topic:'all',type:'all',pool:'all',num:'10',order:'shuffle'},
  rev:'wrong',revMid:'all',revQuery:'',revOpen:new Set(),answerShown:false,analysis:'errors',
  formal:new Set(),undoLearn:null,lastFocus:null
};
function action(name,id=''){
  return `data-act="${e(name)}" data-id="${e(id)}"`;
}
function btn(name,label,ico='',kind='',id='',attrs=''){
  return `<button type="button" ${action(name,id)} class="btn ${kind}" ${attrs}>${ico?icon(ico,18):''}${e(label)}</button>`;
}
function ib(name,label,ico,id='',isOn=false,kind=''){
  return `<button type="button" class="icon-btn ${isOn?'on':''} ${kind}" title="${e(label)}" aria-label="${e(label)}" ${action(name,id)}>${icon(ico,20,isOn&&['star','bookmark','flag'].includes(ico))}</button>`;
}
function info(label,value){return `<div class="metric"><b>${value}</b><span>${e(label)}</span></div>`}
function select(key,caption,values,sel,attrs=''){
  return `<label class="select"><span class="sr">${e(caption)}</span><select data-change="${e(key)}" ${attrs}>${values.map(([v,name])=>`<option value="${e(v)}" ${String(v)===String(sel)?'selected':''}>${e(name)}</option>`).join('')}</select>${icon('down',16)}</label>`;
}
const chapterOptions=(all='全部章节')=>[['all',all],...chapters.map(c=>[c.id,c.title])];
function segment(name,items,active,kind=''){
  return `<div class="seg ${kind}">${items.map(([v,l,n])=>`<button ${action(name,v)} aria-pressed="${v===active}">${e(l)}${n===undefined?'':`<span>${n}</span>`}</button>`).join('')}</div>`;
}
function inputFilter(key,value,placeholder){
  return `<label class="field">${icon('search',18)}<input type="search" placeholder="${e(placeholder)}" data-input="${key}" aria-label="${e(placeholder)}" maxlength="90" value="${e(value)}"></label>`;
}
function bar(a,b){return `<span class="bar" aria-hidden="true"><i style="width:${pct(a,b)}%"></i></span>`}
function empty(title,detail='',buttons='',ico='book'){
  return `<div class="empty panel">${icon(ico,34)}<h3>${e(title)}</h3>${detail?`<p>${e(detail)}</p>`:''}${buttons?`<div class="actions center">${buttons}</div>`:''}</div>`;
}
function heading(title,sub='',tools=''){
  return `<div class="page-head"><div><h1>${e(title)}</h1>${sub?`<p>${e(sub)}</p>`:''}</div>${tools?`<div class="actions">${tools}</div>`:''}</div>`;
}
function badge(label,cls=''){return `<span class="badge ${cls}">${e(label)}</span>`}
function ring(a,b,weak=0,label='掌握率'){
  const p=a/b*100,w=weak/b*100;
  return `<div class="ring" style="--p:${p}%;--w:${p+w}%"><div><strong>${pct(a,b)}<small>%</small></strong><span>${e(label)}</span></div></div>`;
}
function chapterMark(c,size=26){
  return `<span class="stamp color-${c.index}">${icon(c.icon,size)}</span>`;
}
const navLink=(id,txt,ico,active)=>`<a href="#${id}" data-route="${id}" ${active===id?'aria-current="page"':''}>${ico?icon(ico,22):''}<span>${txt}</span></a>`;
function chrome(){
  const active=({learn:'points',run:'quiz',result:'quiz',deck:'points',lessons:'book'})[page]||page;
  document.documentElement.dataset.theme=state.prefs.theme;
  document.documentElement.classList.toggle('large',state.prefs.large);
  document.title=(page==='home'?'国际商法 · 复习手册':`${titles[page]} · 国际商法`);
  $('#header').innerHTML=`<div class="wrap header-in">
    <a href="#home" class="brand" data-route="home" aria-label="国际商法首页">${picture('mascot','brand-panda')}国际商法</a>
    <nav class="desknav" aria-label="主导航">${navs.map(([id,n])=>navLink(id,n,'',active)).join('')}</nav>
    <div class="utility">
      ${milestone()}
      <button ${action('search')} class="search-btn" aria-label="全局搜索">${icon('search',19)}<span>搜索考点、题目</span><kbd>/</kbd></button>
      ${ib('go','学习设置与备份','settings','settings',page==='settings')}
    </div></div>`;
  $('#mobile').innerHTML=navs.map(([id,n,t,i])=>navLink(id,t,i,active)).join('');
  $('#footer').innerHTML=`<div class="wrap foot">${icon('archive',16)}<span>${blocked||corrupt?'当前页面暂存':'学习记录保存在本机'}</span>${btn('go','备份与导入','','link','settings')}</div>`;
  $('meta[name="theme-color"]').content=state.prefs.theme==='dark'?'#142537':'#ffffff';
  showStorageWarning();
}
function progressPanel(){
  const {known,weak,fresh}=groupCount(),r=report();
  return `<aside class="panel overview"><div class="row"><h2>学习进度</h2>${btn('go','查看详情','','link','settings')}</div>
    <div class="overview-main">${ring(known,points.length,weak)}
      <div class="legend">${[['known',known],['weak',weak],['fresh',fresh]].map(([k,n])=>`<button ${action('statusLinks',k)}><i class="dot ${k}"></i>${typeNames[k]}<b>${n}</b></button>`).join('')}</div></div>
    <div class="numbers">
      <button ${action('go','quiz')}>${info('已做题目',`${r.done}<small> / ${questions.length}</small>`)}</button>
      <button ${action('go','settings')}>${info('正确率',r.rate)}</button>
      <button ${action('reviewTab','wrong')}>${info('待练错题',r.wrong)}</button>
    </div></aside>`;
}
function openDeck(){return state.deck&&state.deck.history.length<state.deck.ids.length}
function remainingLabel(r){return `${r.index+1} / ${r.ids.length}`}
function resumeBanner(which){
  const card=which==='deck';
  if(card?!openDeck():!state.resume)return '';
  const r=card?state.deck:state.resume;
  return `<div class="resume panel"><div class="row"><span class="stamp">${icon(card?'cards':'pen',22)}</span><div><strong>${e(r.label)}</strong><small>${card?`已自测 ${r.history.length} / ${r.ids.length} 个考点`:`第 ${remainingLabel(r)} 题 · ${r.mode==='exam'?'交卷后解析':'逐题解析'}`}</small></div></div>${btn('go',card?'继续自测':'继续答题','','solid',which)}</div>`;
}
let page='home',toastTimer;
function toast(msg){
  clearTimeout(toastTimer);
  const box=$('#toast');
  box.textContent=msg;box.classList.add('show');
  toastTimer=setTimeout(()=>box.classList.remove('show'),2800);
}
function trackCurrent(container){
  if(!container)return;
  const active=container.querySelector('[aria-current="true"]');
  if(!active)return;
  const grid=active.closest('.sheet-grid');
  const offset=active.getBoundingClientRect().top-grid.getBoundingClientRect().top;
  if(offset+active.offsetHeight>grid.clientHeight-2||offset<0)
    grid.scrollTop+=offset-grid.clientHeight/2+active.offsetHeight/2;
}
function draw(reset=false){
  if(page==='run'&&!state.resume)page='quiz';
  if(page==='result'&&!state.last)page='quiz';
  if(page==='deck'&&!state.deck)page='points';
  const views={home,learn:learnView,points:pointView,book:bookView,lessons:lessonView,quiz:quizSetup,run:roundView,result:resultView,review:reviewView,settings:settingsView,deck:deckView};
  chrome();
  const main=$('#main');
  main.innerHTML=views[page]();
  document.body.dataset.page=page;
  if(page==='home')document.body.dataset.day=new Date().toDateString();
  if(page==='run')trackCurrent($('.sheet'));
  if(reset){
    main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
  }
}
function go(to,replace=false){
  if(!Object.hasOwn(titles,to))to='home';
  closeModal();
  page=to;ui.answerShown=false;
  draw(true);
  if(location.hash!=='#'+page){
    try{history[replace?'replaceState':'pushState']({page},'','#'+page)}
    catch{location.hash=page}
  }
}
function routeFromAddress(){
  const to=location.hash.slice(1);
  closeModal();
  page=Object.hasOwn(titles,to)?to:'home';ui.answerShown=false;
  draw(true);
}
function focusRow(key,recenter=false){
  const row=document.getElementById(key);
  if(!row)return;
  const rect=row.getBoundingClientRect();
  if(recenter||rect.top<75||rect.top>innerHeight-140)row.scrollIntoView({block:'start',behavior:'instant'});
  row.querySelector('summary,button')?.focus({preventScroll:true});
}
const fold=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s，。·、？：,?：:]/g,'');
function matches(query,...parts){
  if(!query.trim())return true;
  const all=fold(parts.join(' '));
  return query.trim().split(/\s+/).every(x=>all.includes(fold(x)));
}
