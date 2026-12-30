function reviewRow(q,selection,n){
  const id=q.id,w=state.wrong[id],result=typeof n==='number';
  const right=isRight(q,selection),picked=Array.isArray(selection)&&selection.length>0;
  const key=(result?'a-':'r-')+id;
  return `<details id="${key}" data-detail="revOpen" ${ui.revOpen.has(key)?'open':''}>
    <summary>
      <span class="item-copy"><span class="item-meta">${result?`第 ${n} 题 · `:''}${e(topicLine(q))} · ${types[q.type]}${!result&&w?` · 错 ${w.count} 次`:''}</span>${e(q.stem)}</span>
      ${result?badge(right?'正确':'错误',right?'known':'bad'):state.favs[id]?icon('star',18,true):''}${icon('down',18)}
    </summary>
    <div class="detail-body">
      ${!result&&w?`<p class="wrong-info">最近答错　${dateText(w.lastAt)}${w.mastered?'　·　已重练答对':''}</p>`:''}
      ${options(q,selection||[],true,false)}
      ${picked?solution(q,selection):`<div class="answer-box"><b>正确答案　${letters(q.answer)}</b><p>${e(q.explanation)}</p><div class="source">${e(q.source)} · ${e(q.section)}</div></div>${myNote(id)}<div class="actions rel">${btn('readSection','复习相关小节','book','link',`${q.mid}-s${q.sec}`)}${editNote(id)}</div>`}
      <div class="actions apart"><div class="actions">${btn('one','练习此题','pen','soft',id)}${favButton(id)}</div>
      ${w&&!result?btn('forget','移出错题本','','link subtle',id):''}</div>
    </div></details>`;
}
function revGroups(){
  return {wrong:activeWrong().sort((a,b)=>state.wrong[b.id].count-state.wrong[a.id].count||state.wrong[b.id].lastAt-state.wrong[a.id].lastAt),
    mastered:questions.filter(q=>state.wrong[q.id]?.mastered),
    fav:favorite().sort((a,b)=>state.favs[b.id]-state.favs[a.id]),
    notes:Object.keys(state.notes).map(id=>pm[id]||qm[id]||sm[id]).filter(Boolean)};
}
const quizMatch=(q,v)=>matches(v,q.stem,q.section,q.options?.join(' '),q.source,q.explanation,cm[q.mid].title,state.notes[q.id]);
function listReview(){
  return chapterFilter(revGroups()[ui.rev],ui.revMid).filter(q=>ui.rev==='notes'?matches(ui.revQuery,noteTitle(q.id),state.notes[q.id],cm[q.mid].title):quizMatch(q,ui.revQuery));
}
function openReview(kind){
  ui.rev=kind;ui.revQuery='';ui.revMid='all';ui.revOpen.clear();go('review');
}
function reviewView(){
  const g=revGroups();
  return `<div class="wrap narrow">${heading('错题与收藏','错得多的题排在前面，重练答对后转入已掌握。')}
    <div class="panel filters">
    ${segment('reviewTab',[['wrong','待重练',g.wrong.length],['mastered','已掌握',g.mastered.length],['fav','收藏',g.fav.length],['notes','笔记',g.notes.length]],ui.rev,'review-tabs')}
    <div class="filter-line">${select('revMid','筛选章节',chapterOptions(),ui.revMid)}${inputFilter('revQuery',ui.revQuery,ui.rev==='notes'?'搜索笔记':'搜索题干、选项或解析')}</div></div>
    <div id="reviewRows">${reviewRows()}</div></div>`;
}
function reviewRows(){
  const rows=listReview();
  if(!rows.length){
    if(ui.revMid!=='all'||ui.revQuery)return empty('没有匹配的内容','请更换关键词或章节。',btn('reviewTab','清除筛选','','outline',ui.rev),'search');
    const msg={wrong:['当前没有待重练的错题','做题时答错的题会出现在这里。'],mastered:['还没有重练答对的题','错题重新答对后，可以在这里回顾。'],fav:['还没有收藏','在题目右上角点星标，方便集中练习。'],notes:['还没有笔记','在考点、知识节或题目解析旁点“记笔记”。']}[ui.rev];
    return empty(...msg,btn('go',ui.rev==='notes'?'去复习':'去练习','','solid',ui.rev==='notes'?'book':'quiz'),ui.rev==='notes'?'note':'bookmark');
  }
  if(ui.rev==='notes')return `<div class="group-head"><h2>${rows.length} 条笔记</h2></div>${rows.map(({id,mid})=>`<div class="panel notebook"><div class="row"><span class="source">${cm[mid].name} · ${pm[id]?'考点':sm[id]?'知识节':'题目'}</span>${editNote(id)}</div><h3>${e(noteTitle(id))}</h3><p>${e(state.notes[id])}</p>${btn('origin','回到原文','book','link',id)}</div>`).join('')}`;
  return `<div class="row group-head"><h2>共 ${rows.length} 道题</h2>${btn('practiceReview',ui.rev==='fav'?'练习收藏':'重练这组题','refresh','solid')}</div>
    <div class="panel rows">${rows.map(q=>reviewRow(q,ui.rev==='fav'?state.records[q.id]?.last:state.wrong[q.id]?.last)).join('')}</div>`;
}
const dialog=$('#dialog');
let confirmTask=null;
function modal(title,body,cls=''){
  dialog.className=cls;
  dialog.innerHTML=`<div class="modal-top row"><h2 id="dialogTitle">${e(title)}</h2>${ib('close','关闭窗口','close')}</div><div class="modal-body">${body}</div>`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  document.body.classList.add('has-dialog');
  const el=dialog.querySelector('[autofocus]')||dialog.querySelector('button');
  el?.focus({preventScroll:true});
}
function closeModal(){
  if(dialog.open)dialog.close();
  dialog.innerHTML='';document.body.classList.remove('has-dialog');confirmTask=null;
}
function confirmBox(title,description,ok,callback,no='取消',more=''){
  modal(title,`<p class="dialog-desc">${e(description)}</p><div class="actions end">${btn('close',no,'','outline')}${more}${btn('confirm',ok,'',ok.includes('清空')?'danger':'solid')}</div>`,'compact');
  confirmTask=callback;
}
function showNote(id){
  const note=state.notes[id];
  modal(note?'编辑笔记':'记笔记',`<p class="dialog-desc">${e(noteTitle(id))}</p>
    <textarea id="noteText" autofocus aria-label="我的笔记" rows="6" maxlength="2000" placeholder="写下容易混淆的地方，或用自己的话总结…">${e(note)}</textarea>
    <div class="actions apart"><small class="subtle">仅保存在本机</small><div class="actions">${note?btn('deleteNote','删除','','link danger-link',id):''}${btn('saveNote','保存笔记','check','solid',id)}</div></div>`,'compact');
}
function saveNote(id,text){
  if(text)state.notes[id]=text.slice(0,2000);else delete state.notes[id];
  save();closeModal();draw();toast(text?'笔记已保存':'笔记已删除');
}
function questionPreview(q){
  modal('题库原题',`<div class="actions">${badge(types[q.type],'known')}<span class="source">${e(topicLine(q))}</span></div>
  <h3 class="preview-title">${e(q.stem)}</h3>
  ${options(q,[],false,false)}
  <details class="preview-detail"><summary>查看答案和解析${icon('down',18)}</summary>
  <div class="answer-box"><b>正确答案　${letters(q.answer)}</b><p>${e(q.explanation)}</p><div class="source">${e(q.source)} · ${e(q.section)}</div></div></details>
  ${myNote(q.id)}<div class="actions apart">${btn('readSection','相关小节','book','link',`${q.mid}-s${q.sec}`)}<div class="actions">
  ${btn('one','练习此题','pen','solid',q.id)}${favButton(q.id)}</div></div>`);
}
function toOrigin(id){
  if(pm[id])return setPoints(pm[id].mid,'all',id);
  if(sm[id])return readChapter(sm[id].mid,id);
  if(qm[id])return questionPreview(qm[id]);
  if(id.startsWith('lesson-')){ui.lessonOpen.add(id);go('lessons');focusRow(id,true)}
}
function searchModal(){
  modal('搜索复习内容',`<div class="search-modal">${inputFilter('globalQuery','','输入考点、题目、笔记或教材页码')}</div>
    <div id="searchHits" aria-live="polite">${searchResults('')}</div>`,'global-search');
  $('[data-input="globalQuery"]').focus();
}
function searchResults(word){
  const v=word.trim();
  if(!v)return `<p class="search-tip">可以试试</p><div class="actions">${['要约','衡平法','CISG','FOB','仲裁','p129'].map(s=>btn('sample',s,'','outline small',s)).join('')}</div>`;
  const groups=[
    ['考点',points.filter(p=>cardMatch(p,v)).map(p=>[p.id,p.ask,cm[p.mid].name+' · '+p.page])],
    ['知识节',sections.filter(s=>matches(v,s.title,s.focus,s.lessons,s.points.join(' '),state.notes[s.id],cm[s.mid].title)).map(s=>[s.id,s.title,cm[s.mid].name+' · '+s.lessons])],
    ['课次',lessons.filter(l=>matches(v,l.title,l.points.join(' '),'第'+l.lesson+'次课')).map(l=>['lesson-'+l.lesson,l.title,'第'+l.lesson+'次课'])],
    ['练习题',questions.filter(q=>quizMatch(q,v)).map(q=>[q.id,q.stem,cm[q.mid].name+' · '+q.section])]
  ];
  if(!groups.some(([,rows])=>rows.length))return '<p class="search-tip">没有匹配的内容，请换个关键词。</p>';
  return groups.filter(([,rows])=>rows.length).map(([name,rows])=>`<section class="hits"><h3>${name} · ${rows.length}</h3>
    ${rows.map(([id,label,meta])=>`<button ${action('origin',id)}><span>${e(label)}</span><small>${e(meta)}${state.notes[id]?' · 有笔记':''}</small></button>`).join('')}</section>`).join('');
}
function downloads(offline=false){
  if(document.body.dataset.edition!=='web')return '';
  return `<div class="direct-downloads">
    <div class="actions">
    ${offline?`<a class="btn soft" href="handbook.html" download="国际商法复习手册.html">${icon('save',18)}离线手册</a>`:''}
    <a class="btn outline" href="outline.pdf" download="国际商法九章考点清单.pdf">${icon('file',18)}考点清单 PDF</a>
    <a class="btn outline" href="recall.pdf" download="国际商法九章默写自测.pdf">${icon('file',18)}默写自测 PDF</a>
    </div></div>`;
}
function printMenu(){
  modal('打印考试范围',`<p class="dialog-desc">按九章顺序整理 48 个考点和教材页码。可以打印，也可以在浏览器打印窗口另存为 PDF。</p>
    <div class="actions">${btn('print','自测留白版','pen','outline','blank')}${btn('print','原文和答案版','book','solid','full')}</div>${downloads()}`,'compact');
}
function settingsView(){
  const r=report(),g=groupCount();
  return `<div class="wrap narrow">${heading('学习设置','查看详细进度、调整阅读习惯或迁移本机学习记录。',btn('go','返回首页','home','outline','home'))}
    <div class="panel block">
      <h2>学习统计</h2>
      <div class="numbers four">${info('累计答题',r.total)}${info('累计答对',r.right)}${info('正确率',r.rate)}${info('已掌握考点',`${g.known}<small> / 48</small>`)}</div>
      <details class="stats-detail"><summary>查看各章进度${icon('down',18)}</summary>
        <table><thead><tr><th>章节</th><th>已掌握</th><th>已读</th><th>已练</th><th>正确率</th></tr></thead>
        <tbody>${chapters.map(c=>{
          const results=report(state,c.questions);
          return `<tr><td>${c.name}</td><td>${groupCount(c.points).known}/${c.points.length}</td><td>${c.sections.filter(s=>state.read[s.id]).length}/${c.sections.length}</td><td>${results.done}/${c.questions.length}</td><td>${results.rate}</td></tr>`;
        }).join('')}</tbody></table></details>
      <div class="setting-line row"><b>${icon('sun')}外观</b>${segment('theme',[['light','浅色'],['dark','深色']],state.prefs.theme)}</div>
      <div class="setting-line row"><b>${icon('text')}阅读字号</b>${segment('size',[['normal','标准'],['large','大字']],state.prefs.large?'large':'normal')}</div>
    </div>
    ${document.body.dataset.edition==='web'?`<div class="panel block"><h2>离线使用</h2><p class="helper">离线手册可以在浏览器中直接打开。下载文件不含个人记录，如需接着学，请先导出备份并在离线版导入。</p>${downloads(true)}</div>`:''}
    <div class="panel block" id="backup">
      <h2>备份与导入</h2>
      <p class="helper">学习记录保存在当前浏览器中。更换设备、浏览器或打开方式前，请先导出备份。这里也可以导入原豆包页面“我的”里的同步码或 JSON 文件。</p>
      <div class="actions">${btn('export','导出备份','save','solid')}${btn('importFile','导入备份','load','outline')}${btn('generate','生成同步码','copy','outline')}</div>
      <textarea id="sync" aria-label="同步码或备份内容" placeholder="在此粘贴原版或新版同步码…" rows="3" maxlength="5000000" spellcheck="false"></textarea>
      <div class="actions apart">${btn('importCode','导入同步码','','soft')}<span class="source">${blocked||corrupt?'暂时无法自动保存':state.lastSavedAt?'上次保存　'+dateText(state.lastSavedAt):'开始学习后自动保存'}</span></div>
      ${recovery()?`<div class="recovery">${btn('recover','撤销上一次导入或清空','refresh','link')}</div>`:''}
    </div>
    <div class="panel block"><h2>关于本手册</h2><p class="helper">按《国际商法总结》九章复习。图解和白话摘要用于帮助理解，点开“考试答案”可查清单原文、速记答案和教材出处。具体分类以教材与课堂要求为准。</p>
      <div class="row setting-line"><b>本机学习记录</b>${btn('reset','清空记录','','link danger-link')}</div>
    </div></div>`;
}
async function generateCode(){
  const box=$('#sync');box.value=base64Encode(JSON.stringify(state));
  box.focus();box.select();
  try{await navigator.clipboard.writeText(box.value);toast('同步码已复制，请妥善保存')}
  catch{box.setSelectionRange(0,box.value.length);toast('同步码已选中，请手动复制')}
}
function offerImport(txt,title='导入学习记录'){
  try{
    const {next,legacy}=parseBackup(txt);
    const r=report(next),g=Object.keys(next.gap).length;
    const memo=`备份含 ${g} 个考点标记、${r.done} 道已做题、${r.wrong} 道待练错题、${r.favs} 道收藏和 ${Object.keys(next.notes).length} 条笔记。${legacy?'原版仅保存答题位置，将从当前题接着练，过往成绩纳入累计统计。':''}导入会替换当前记录，可撤销最近一次操作。`;
    confirmBox(title,memo,'确认恢复',()=>{restoreState(next);go('settings',true);toast('已恢复学习记录')});
  }catch(err){
    modal('未能导入',`<p class="dialog-desc">${e(err.message)} 当前记录未变动。</p><div class="actions end">${btn('close','知道了','','solid')}</div>`,'compact');
  }
}
