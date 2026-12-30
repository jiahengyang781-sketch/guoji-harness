function flashFor(mid){
  const group=filteredPoints().filter(p=>p.mid===mid);
  startDeck(group,cm[mid].name);
}
function updateSearch(text){
  $('#searchHits').innerHTML=searchResults(text);
  dialog.scrollTop=0;
}
function star(id){
  if(state.favs[id])delete state.favs[id];else state.favs[id]=Date.now();
  save();
  if(dialog.open||page==='run'){
    $$(`[data-act="star"][data-id="${id}"]`).forEach(b=>b.outerHTML=favButton(id));
  }else draw();
  toast(state.favs[id]?'已收藏题目':'已取消收藏');
}
function openSheet(){
  const r=state.resume;
  modal('答题卡',sheet(r)+`<div class="actions end">${btn('close','返回答题','','outline')}${isExam(r)||workDone(r)===r.ids.length?btn('finish',isExam(r)?'交卷':'查看结果','','solid'):''}</div>`,'mobile-sheet');
}
const actions={
  go,close:closeModal,confirm:()=>{const fn=confirmTask;closeModal();fn?.()},
  search:searchModal,sample:s=>{const box=$('[data-input="globalQuery"]');box.value=s;updateSearch(s);box.focus()},
  origin:toOrigin,printMenu,print:doPrint,
  ...visualActions,allPoints:()=>setPoints(),statusLinks:st=>setPoints('all',st),
  pointMode:k=>{ui.pointMode=k;updatePointList()},
  toPoint:id=>toOrigin(id),readChapter,readSection:id=>toOrigin(id),
  mark:(id,el)=>setMark(id,el.dataset.mark),
  autoDeck,filteredDeck:()=>startDeck(filteredPoints(),(cm[ui.pointChapter]?.name||'全部章节')+(ui.pointMode==='all'?'':` · ${typeNames[ui.pointMode]}`)),
  testChapter:flashFor,prevCard:undoCard,cardGrade:markCard,
  flip:()=>{ui.answerShown=!ui.answerShown;ui.formal.clear();draw(true)},
  weakRound:()=>startDeck(state.deck.history.filter(h=>h.mark==='weak').map(h=>pm[h.id]),'本轮薄弱考点'),
  readMode:k=>{ui.readMode=k;draw()},
  expandSections:()=>{
    const shown=chapterFilter(sections,ui.lessonChapter).filter(s=>ui.readMode==='all'||!state.read[s.id]);
    const collapse=shown.every(s=>ui.reading.has(s.id));
    for(const s of shown){if(collapse)ui.reading.delete(s.id);else ui.reading.add(s.id)}
    draw();
  },
  toggleRead:id=>{
    if(state.read[id])delete state.read[id];else state.read[id]=Date.now();
    save();draw();if(ui.readMode==='unread')toast('本节已读');
  },
  quick:()=>startRound(ids(shuffled(questions).slice(0,10)),'随机练习'),
  linked:id=>startRound(pm[id].links,`${cm[pm[id].mid].name} · 关联题`),
  practiceChapter:id=>startRound(ids(cm[id].questions),cm[id].name),
  practiceSection:id=>startRound(sm[id].ids,shorthand(sm[id].title)),
  revisit:id=>modal('相关考点',`<div class="rows">${related[id].map(p=>`<button class="text-row" ${action('toPoint',p.id)}>${e(p.ask)}${icon('more',18)}</button>`).join('')}</div>`),
  one:id=>startRound([id],qm[id].section),
  mode:k=>{ui.quiz.mode=k;draw()},order:k=>{ui.quiz.order=k;draw()},
  clearQuiz:()=>{Object.assign(ui.quiz,{mid:'all',sec:'all',topic:'all',type:'all',pool:'all',num:'10',order:'shuffle'});draw()},
  beginQuiz,choose:i=>choose(Number(i)),submit,jump:i=>jump(Number(i)),next,finish,sheet:openSheet,star,
  flag:id=>{
    const r=state.resume;if(r.flags[id])delete r.flags[id];else r.flags[id]=true;save();draw();
    toast(r.flags[id]?'已在答题卡标记':'已取消标记');
  },
  lastRound:()=>{ui.analysis=mistakes(state.last).length?'errors':'all';go('result')},
  retryMiss:()=>startRound(mistakes(state.last),'错题重练'),
  retryRound:()=>startRound(shuffled(state.last.ids),state.last.label,state.last.mode),
  analysis:k=>{ui.analysis=k;draw()},
  reviewTab:openReview,practiceReview:()=>startRound(ids(listReview()),ui.rev==='fav'?'收藏练习':'错题重练'),
  forget:id=>confirmBox('移出错题本？','会移除本题的错题记录，答题统计、收藏和笔记都会保留。','移出',()=>{delete state.wrong[id];save();draw();toast('已移出错题本')}),
  note:showNote,saveNote:id=>{
    const v=$('#noteText').value.trim();if(!v)return $('#noteText').focus();saveNote(id,v);
  },
  deleteNote:id=>confirmBox('删除这条笔记？','删除后无法恢复这条笔记。','确认删除',()=>saveNote(id,'')),
  theme:k=>{state.prefs.theme=k;save();document.documentElement.dataset.theme=k;updateSetting('theme',k)},
  size:k=>{state.prefs.large=k==='large';save();document.documentElement.classList.toggle('large',state.prefs.large);updateSetting('size',k)},
  export:downloadBackup,importFile:()=>$('#import').click(),generate:generateCode,importCode:()=>offerImport($('#sync').value),
  recover:()=>offerImport(recovery(),'恢复上一次操作前的记录'),
  reset:()=>confirmBox('清空当前学习记录？','考点标记、做题记录、笔记、错题和收藏都会被清空。建议先导出备份，可以撤销最近一次清空。','确认清空',()=>{
    const next=fresh();next.prefs={...state.prefs};restoreState(next);go('settings',true);toast('已清空，可在备份区域撤销');
  })
};
function updateSetting(name,selected){
  $$(`[data-act="${name}"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===selected?'true':'false'));
}
document.addEventListener('click',ev=>{
  const link=ev.target.closest('[data-route]');
  if(link){
    if(!ev.metaKey&&!ev.ctrlKey&&!ev.shiftKey&&!ev.altKey){ev.preventDefault();go(link.dataset.route)}
    return;
  }
  const button=ev.target.closest('[data-act]');
  if(!button||button.disabled)return;
  const {act,id}=button.dataset;
  if(Object.hasOwn(actions,act))actions[act](id||'',act==='mark'?button:undefined);
  if(act==='sheet')trackCurrent(dialog);
});
document.addEventListener('change',ev=>{
  const el=ev.target,t=el.dataset.change,v=el.value;
  if(!t)return;
  if(t.startsWith('q-')){
    const k=t.slice(2);
    ui.quiz[k]=v;
    if(k==='mid'){ui.quiz.sec='all';ui.quiz.topic='all'}
    if(k==='sec')ui.quiz.topic='all';
  }else{
    ui[t]=v;
    if(t==='pointChapter'){ui.pointMode='all';ui.opened.clear()}
  }
  draw();$(`[data-change="${t}"]`)?.focus({preventScroll:true});
});
document.addEventListener('input',ev=>{
  const el=ev.target,t=el.dataset.input;
  if(!t)return;
  if(t==='globalQuery')return updateSearch(el.value);
  ui[t]=el.value;
  if(t==='pointQuery')updatePointList();
  if(t==='revQuery')$('#reviewRows').innerHTML=reviewRows();
});
document.addEventListener('toggle',ev=>{
  const el=ev.target,k=el.dataset?.detail;
  if(!k||!el.isConnected)return;
  if(el.open)ui[k].add(el.id);else ui[k].delete(el.id);
  if(k==='opened'&&el.open){
    const mount=el.querySelector('.topic-body');
    if(mount&&!mount.childElementCount)mount.innerHTML=inlineTopic(pm[mount.dataset.visual]);
  }
  if(k==='reading'&&$('#main [data-act="expandSections"]')){
    const views=$$('details[data-detail="reading"]');
    $('[data-act="expandSections"]').textContent=views.every(n=>n.open)?'全部收起':'全部展开';
  }
},true);
dialog.addEventListener('cancel',ev=>{ev.preventDefault();closeModal()});
dialog.addEventListener('click',ev=>{
  if(ev.target!==dialog||$('#noteText'))return;
  const rect=dialog.getBoundingClientRect();
  if(ev.clientX<rect.left||ev.clientX>rect.right||ev.clientY<rect.top||ev.clientY>rect.bottom)closeModal();
});
$('#import').addEventListener('change',async ev=>{
  const f=ev.target.files?.[0];ev.target.value='';
  if(!f)return;
  if(f.size>5000000)return toast('备份文件过大，请重新选择');
  try{offerImport(await f.text())}catch{toast('没有读到文件，请重新选择')}
});
document.addEventListener('keydown',ev=>{
  if(ev.defaultPrevented||ev.repeat||ev.isComposing||ev.ctrlKey||ev.metaKey||ev.altKey)return;
  if(dialog.open){
    if(ev.key==='Escape'){ev.preventDefault();return closeModal()}
    if(ev.key==='Enter'&&ev.target.dataset.input==='globalQuery')$('#searchHits [data-act="origin"]')?.click();
    return;
  }
  if(ev.target.closest('textarea,input,select,[contenteditable]'))return;
  if(ev.key==='/'){ev.preventDefault();return searchModal()}
  if(page==='run'&&state.resume){
    const r=state.resume;
    if(/^[1-5]$/.test(ev.key)){ev.preventDefault();return choose(Number(ev.key)-1)}
    if(ev.key.toLowerCase()==='f'){ev.preventDefault();return star(currentId(r))}
    if(ev.key==='Enter'&&(!ev.target.closest('a,button,summary')||ev.target.closest('.choice'))){
      ev.preventDefault();
      if(isExam(r)||r.answers[currentId(r)])next();else submit();
    }
  }
  if(page==='learn'){
    if(ev.code==='Space'&&!ev.target.closest('button,a,summary')){ev.preventDefault();$('.exam-reveal summary')?.click()}
    if(ev.key==='1'||ev.key==='2'){ev.preventDefault();markAndLearn(ev.key==='1'?'weak':'known')}
  }
  if(page==='deck'&&openDeck()){
    if(ev.code==='Space'&&!ev.target.closest('button,a')){ev.preventDefault();actions.flip()}
    if(ui.answerShown&&['1','2'].includes(ev.key)){ev.preventDefault();markCard(ev.key==='1'?'weak':'known')}
  }
});
window.addEventListener('hashchange',routeFromAddress);
window.addEventListener('storage',ev=>{
  if(ev.key!==key||!ev.newValue)return;
  try{
    const incoming=normalize(JSON.parse(ev.newValue));
    if(incoming.lastSavedAt<state.lastSavedAt)return;
    state=incoming;
    if(!dialog.open){ui.answerShown=false;draw();toast('已同步其他标签页的进度')}
    else dialog.addEventListener('close',()=>draw(),{once:true});
  }catch{}
});
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'&&page==='home'&&!dialog.open&&document.body.dataset.day!==new Date().toDateString())draw()
});
validateCourse();
window.addEventListener('afterprint',()=>{$('#print').innerHTML=''});
routeFromAddress();
