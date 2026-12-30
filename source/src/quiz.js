const qpool=cfg=>chapterFilter(questions,cfg.mid).filter(q=>
  (cfg.sec==='all'||`${q.mid}-s${q.sec}`===cfg.sec)&&
  (cfg.topic==='all'||cfg.topic===q.section)&&
  (cfg.type==='all'||cfg.type===q.type)&&
  (cfg.pool==='all'||cfg.pool==='unseen'&&!state.records[q.id]||
   cfg.pool==='wrong'&&state.wrong[q.id]&&!state.wrong[q.id].mastered||
   cfg.pool==='fav'&&state.favs[q.id]||cfg.pool==='linked'&&related[q.id].length));
function configCount(f,pool){
  return f.num==='all'?pool.length:Math.min(pool.length,Number(f.num));
}
function quizSetup(){
  const f=ui.quiz,pool=qpool(f),size=configCount(f,pool);
  const all=chapterFilter(questions,f.mid);
  const possible=all.filter(q=>f.sec==='all'||`${q.mid}-s${q.sec}`===f.sec);
  const topics=uniq(possible.map(q=>q.section));
  return `<div class="wrap narrow">
    ${heading('题库练习','164 道原题 · 单选 111　多选 29　判断 24',state.last?btn('lastRound','上次结果','chart','outline'):'')}
    ${resumeBanner('run')}
    <section class="panel block">
      <h2>答题方式</h2>
      <div class="modes">${[['practice','pen','逐题练习','每题即看解析'],['exam','clock','整组自测','交卷后统一核对']].map(([id,ic,t,desc])=>`<button ${action('mode',id)} aria-pressed="${f.mode===id}"><span>${icon(ic,22)}${t}${f.mode===id?icon('check',19):''}</span><p>${desc}</p></button>`).join('')}</div>
      <div class="row form-head"><h2>选择题目</h2>${btn('clearQuiz','重置筛选','refresh','link subtle')}</div>
      <div class="quiz-fields">
        <div><b>题目来源</b>${select('q-pool','题目来源',[['all','全部题库'],['linked','仅考点关联题'],['unseen','仅未做题'],['wrong','待练错题'],['fav','我的收藏']],f.pool)}</div>
        <div><b>题型</b>${select('q-type','题型',[['all','全部题型'],...Object.entries(types)],f.type)}</div>
        <div><b>章节</b>${select('q-mid','练习章节',chapterOptions(),f.mid)}</div>
        <div><b>知识节</b>${select('q-sec','知识节',[['all','全部知识节'],...chapterFilter(sections,f.mid).map(s=>[s.id,(f.mid==='all'?cm[s.mid].num+' · ':'')+s.title])],f.sec)}</div>
        <div><b>细分考点</b>${select('q-topic','细分考点',[['all','全部细分考点'],...topics.map(t=>[t,`${t}（${possible.filter(q=>q.section===t).length}）`])],f.topic)}</div>
        <div><b>每组题量</b>${select('q-num','每组题量',[['5','5 题'],['10','10 题'],['20','20 题'],['30','30 题'],['50','50 题'],['all','全部符合条件的题目']],f.num)}</div>
      </div>
      <div class="row order"><b>出题顺序</b>${segment('order',[['shuffle','随机'],['ordered','顺序']],f.order)}</div>
      <div class="form-footer row">
      <p>${size?`匹配 ${pool.length} 道，本组练习 <b>${size}</b> 道。`:'没有匹配的题目，请调整筛选条件。'}</p>
      ${btn('beginQuiz',f.mode==='exam'?'开始自测':'开始练习','pen','solid big','',size?'':'disabled')}
      </div>
    </section></div>`;
}
function beginQuiz(){
  const f=ui.quiz,pool=qpool(f),n=configCount(f,pool);
  const arr=f.order==='shuffle'?shuffled(pool):pool;
  const label=f.topic!=='all'?f.topic:f.sec!=='all'?shorthand(sm[f.sec].title):f.mid!=='all'?cm[f.mid].name:({all:'综合练习',linked:'考点关联题',wrong:'错题重练',fav:'收藏练习',unseen:'未做题练习'})[f.pool];
  startRound(ids(arr.slice(0,n)),label,f.mode);
}
function startRound(keys,label,mode='practice'){
  if(!keys.length)return toast('这里还没有可练习的题目');
  const start=()=>{
    state.resume={ids:keys.slice(),index:0,mode,label,answers:{},draft:{},flags:{},started:Date.now(),ended:0};
    save();go('run');
  };
  const r=state.resume;
  if(r&&r.ids.join(',')===keys.join(',')&&r.mode===mode)return go('run');
  if(r&&(Object.keys(r.answers).length||Object.keys(r.draft).length||Object.keys(r.flags).length||r.index)){
    return confirmBox('要换一组题吗？',`“${r.label}”还没完成。新练习会替换本组进度，已提交的题目保留在累计统计中，未提交的选项会丢失。`,'换一组',start,'取消',btn('go','继续原练习','','soft','run'));
  }
  start();
}
const isExam=r=>r.mode==='exam';
const currentId=r=>r.ids[r.index];
const roundAnswers=r=>isExam(r)&&!r.ended?r.draft:r.answers;
const workDone=r=>r.ids.filter(id=>roundAnswers(r)[id]?.length).length;
const mistakes=r=>r.ids.filter(id=>!isRight(qm[id],r.answers[id]));
const topicLine=q=>`${cm[q.mid].num} · ${cm[q.mid].name}`;
function favButton(id){
  return ib('star',state.favs[id]?'取消收藏':'收藏题目','star',id,!!state.favs[id],'fav-btn');
}
function solution(q,selection,detail=true){
  const right=isRight(q,selection);
  return `<section class="feedback ${right?'right':'incorrect'}" aria-label="答案解析">
    <div class="feedback-heading"><b>${icon(right?'check':'close',19)}${right?'回答正确':'回答错误'}</b>
    <span>正确答案 <strong>${letters(q.answer)}</strong></span><span>你的选择 <strong>${letters(selection)}</strong></span></div>
    <p>${e(q.explanation)}</p><div class="source">${icon('book',15)}${e(q.source)} · ${e(q.section)}</div>
    </section>${detail?`<div class="actions rel">${btn('readSection','复习相关小节','book','link',`${q.mid}-s${q.sec}`)}${related[q.id].length?btn('revisit','查看相关考点','cards','link',q.id):''}${editNote(q.id)}</div>${myNote(q.id)}`:''}`;
}
function options(q,sel,graded,interactive=true){
  return `<div class="options" role="group" aria-label="${types[q.type]}选项">${q.options.map((opt,i)=>{
    const on=sel.includes(i),right=q.answer.includes(i);
    const cls=graded?(right?'correct':on?'bad':''):on?'selected':'';
    const inner=`<span class="letter">${String.fromCharCode(65+i)}</span><span class="opt-copy">${e(opt)}</span>${graded&&(on||right)?icon(right?'check':'close',20):!graded&&on?icon('check',19):''}`;
    return interactive?`<button class="choice ${cls}" ${action('choose',i)} aria-pressed="${on}" ${graded?'disabled':''}>${inner}</button>`:`<div class="choice ${cls}">${inner}</div>`;
  }).join('')}</div>`;
}
function sheet(r){
  const answers=roundAnswers(r);
  return `<div class="sheet-grid">${r.ids.map((id,i)=>{
    const cls=answers[id]?.length?(isExam(r)?'done':isRight(qm[id],answers[id])?'right':'incorrect'):'';
    return `<button ${action('jump',i)} aria-label="第 ${i+1} 题${cls?'，已答':''}${r.flags[id]?'，有标记':''}" class="spot ${cls} ${r.flags[id]?'flagged':''}" ${i===r.index?'aria-current="true"':''}>${i+1}</button>`;
  }).join('')}</div>
  <div class="legend-inline"><span><i class="dot fresh"></i>未答</span>${isExam(r)?'<span><i class="dot known"></i>已答</span>':'<span><i class="dot known"></i>正确</span><span><i class="dot bad"></i>错误</span>'}<span><i class="dot weak"></i>标记</span></div>`;
}
function roundView(){
  const r=state.resume,id=currentId(r),q=qm[id],total=r.ids.length,index=r.index;
  const exam=isExam(r),submitted=!!r.answers[id],sel=r.answers[id]||r.draft[id]||[],done=workDone(r);
  const end=total===done;
  const last=index===total-1;
  const decision=exam?btn(end&&last?'finish':'next',last?(end?'交卷':'回到未答题'):'下一题','','solid big'):
    submitted?btn(end?'finish':'next',end?'查看结果':last?'回到未答题':'下一题','','solid big'):btn('submit','提交答案','','solid big','',sel.length?'':'disabled');
  return `<div class="wrap running">
    <div class="round-bar row">${btn('go','暂停练习','pause','link subtle','quiz')}<b>${e(r.label)}</b>
    ${btn('sheet',`答题卡 ${done}/${total}`,'grid','link sheet-link')}</div>
    ${bar(done,total)}
    <div class="run-grid">
      <div>
        <article class="panel question">
          <div class="row"><div class="actions q-top">${badge(types[q.type],'known')}<span class="subtle">${e(topicLine(q))}</span></div>
          <div class="actions q-tools">${ib('flag',r.flags[id]?'取消标记':'标记本题','flag',id,!!r.flags[id])}${favButton(id)}</div></div>
          <h1><span>${index+1}.</span>${e(q.stem)}</h1>
          <div class="q-desc">${exam?'交卷后统一解析':'提交后查看解析'}${q.type==='multiple'?' · 请选出所有正确选项':''}</div>
          ${options(q,sel,submitted)}
          ${submitted?`<div id="feedback">${solution(q,sel)}</div>`:''}
          <div class="actions quiz-controls apart">${btn('jump','上一题','','outline',index-1,index===0?'disabled':'')}
          <div class="actions">${!exam&&!submitted&&!last?btn('next','先跳过','','link subtle'):''}
          ${exam&&end&&!last?btn('finish','交卷','','soft'):''}${decision}</div></div>
        </article>
        <div class="keys key-guide"><kbd>1</kbd> – <kbd>4</kbd> 选择　<kbd>Enter</kbd> ${exam?'下一题或交卷':'提交或下一题'}　<kbd>F</kbd> 收藏</div>
      </div>
      <aside class="panel sheet"><div class="row"><h2>答题卡</h2><span>${done} / ${total}</span></div>${sheet(r)}
      ${exam?btn('finish','交卷','','solid wide'):end?btn('finish','查看结果','','soft wide'):''}</aside>
    </div></div>`;
}
function choose(i){
  const r=state.resume,id=currentId(r),q=qm[id];
  if(r.answers[id]||q.options[i]===undefined)return;
  let arr=r.draft[id]||[];
  if(q.type==='multiple')arr=arr.includes(i)?arr.filter(n=>n!==i):arr.concat(i);
  else arr=[i];
  if(arr.length)r.draft[id]=arr;else delete r.draft[id];
  save();draw();
  $(`.choice[data-id="${i}"]`)?.focus({preventScroll:true});
}
function submit(){
  const r=state.resume,id=currentId(r);
  if(isExam(r)||r.answers[id])return;
  if(!r.draft[id]?.length)return toast('请先选择答案');
  r.answers[id]=r.draft[id];delete r.draft[id];
  record(id,r.answers[id]);save();draw();
  const feedback=$('#feedback');
  if(feedback?.getBoundingClientRect().bottom>innerHeight-65)feedback.scrollIntoView({block:'nearest'});
}
function jump(i){
  const r=state.resume;
  if(i<0||i>=r.ids.length)return;
  closeModal();r.index=i;save();draw(true);
}
function next(){
  const r=state.resume;
  if(!isExam(r)&&r.answers[currentId(r)]&&workDone(r)===r.ids.length)return finish();
  if(r.index<r.ids.length-1)return jump(r.index+1);
  const idx=r.ids.findIndex(id=>!roundAnswers(r)[id]?.length);
  if(idx===-1)return finish();
  jump(idx);toast(`已回到第 ${idx+1} 题`);
}
function finish(){
  const r=state.resume;
  if(!r)return;
  const n=workDone(r);
  if(n<r.ids.length){
    const first=r.ids.findIndex(id=>!roundAnswers(r)[id]?.length);
    return confirmBox(`还有 ${r.ids.length-n} 道题未完成`,'答完所有题目后即可查看本组结果。','继续作答',()=>jump(first));
  }
  const commit=()=>{
    if(state.resume!==r)return;
    if(isExam(r))for(const id of r.ids){r.answers[id]=r.draft[id];record(id,r.answers[id])}
    r.ended=Date.now();r.draft={};
    state.last=r;state.resume=null;ui.analysis=mistakes(r).length?'errors':'all';
    save();go('result',true);
  };
  if(isExam(r)){
    const flagged=Object.keys(r.flags).length;
    confirmBox('确认交卷？',`共 ${r.ids.length} 道题，已全部作答。${flagged?`其中 ${flagged} 道有标记。`:''}交卷后会显示成绩和解析，不能再修改本组答案。`,'确认交卷',commit,'再检查一下');
  }else commit();
}
function resultView(){
  const r=state.last,total=r.ids.length,miss=mistakes(r),correct=total-miss.length;
  const marked=r.ids.filter(id=>r.flags[id]);
  let filter=ui.analysis;
  if(filter==='errors'&&!miss.length||filter==='flags'&&!marked.length)filter='all';
  const list=filter==='errors'?miss:filter==='flags'?marked:r.ids;
  return `<div class="wrap narrow">
    ${heading('练习结果',`${r.label} · ${dateText(r.ended)}`,btn('go','新建练习','pen','outline','quiz'))}
    <div class="panel result-top">${ring(correct,total,0,'正确率')}<div>
      <h2>共 ${total} 题，答对 ${correct} 题</h2>
      <p>${miss.length?`${miss.length} 道答错的题已收录到错题本。`:'这一组全部答对了。'}</p>
      <div class="actions">${miss.length?btn('retryMiss',`重练错题 · ${miss.length}`,'refresh','solid'):''}${btn('retryRound','再练本组','shuffle',miss.length?'outline':'solid')}${btn('reviewTab','错题本','','link','wrong')}</div>
    </div></div>
    <div class="analysis-tabs">${segment('analysis',[['all','全部',total],...(miss.length?[['errors','本组错题',miss.length]]:[]),...(marked.length?[['flags','已标记',marked.length]]:[])],filter)}</div>
    <div class="panel rows">${list.map(id=>reviewRow(qm[id],r.answers[id],r.ids.indexOf(id)+1)).join('')}</div></div>`;
}
