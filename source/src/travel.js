const explanations={...visualFoundations,...visualTrade,...visualRights};
const shortNames=[
  ['大陆法系的渊源','普通法系的渊源','两种法律怎么分','衡平法的禁令','普通法的救济','衡平法如何补位','损害赔偿的分类','什么是实际履行','两大法系代表国'],
  ['谁有法人资格','公司的特征','公司的国籍','两类公司怎么分'],
  ['要约与要约邀请','承诺何时生效','承诺改了条件','违约如何补救','实际履行的适用','损害赔偿怎么算','不可抗力','要约何时失效'],
  ['FOB 和 CIF','外贸合同的成立','发价能否撤销','什么是根本违约','卖方违约怎么办','卖方违约的情形'],
  ['什么是产品责任','谁能被起诉','美国的严格责任','原告要证明什么','谁负赔偿责任'],
  ['直接与间接代理','两大法系的代理','代理人的义务','本人的义务','英美法系的代理'],
  ['汇票的当事人','支票和汇票','付款银行的义务'],
  ['知识产权的类型','知识产权的特点','商标的三个作用','中国的保护法律'],
  ['仲裁与调解','仲裁与诉讼','仲裁的特点','仲裁裁决的效力']
];
for(const c of chapters)for(const p of c.points)p.topic=shortNames[c.index][p.n-1];
function picture(k,cl='',alt=''){
  return `<img src="${ART[k]}" alt="${e(alt)}" draggable="false" class="art ${cl}" decoding="async">`;
}
function chapterArt(c,cl=''){return picture('ch'+(c.index+1),'chapter-art '+cl)}
function currentTopic(mid){
  const saved=pm[state.cursor],pool=mid?cm[mid].points:points;
  if(saved&&(!mid||mid===saved.mid))return saved;
  return pool.find(p=>status(p.id)==='fresh')||pool.find(p=>status(p.id)==='weak')||pool[0];
}
function sameDay(t,now=new Date()){
  return !!t&&new Date(t).toDateString()===now.toDateString();
}
function missions(){
  const now=new Date();
  const getCount=list=>list.filter(t=>sameDay(t,now)).length;
  const countCards=getCount(Object.values(state.gap).map(g=>g.at));
  const countQuiz=getCount(Object.values(state.records).map(r=>r.lastAt));
  const countRead=getCount(Object.values(state.read)),r=state.resume;
  const third=!!Object.keys(state.read).length&&Object.keys(state.read).length===sections.length;
  return [
    {title:openDeck()?'继续自测':'翻卡自测',act:'autoDeck',value:countCards,max:3,unit:'项',art:'stack',hint:'今天标记 3 个考点'},
    {title:r?'继续答题':'随机快练',act:r?'go':'quick',id:r?'run':'',value:countQuiz,max:10,unit:'题',art:'pencil',hint:r?`继续答题 ${remainingLabel(r)}`:'随机练 10 题'},
    {title:third?'回顾小节':'读一小节',act:'readNext',value:countRead,max:1,unit:'节',art:'pack',hint:'读完一节，点击标为已读'}
  ];
}
function dailyBoard(){
  const items=missions(),done=items.filter(t=>t.value>=t.max).length;
  return `<section class="daily" aria-label="今日任务">
    <div class="zone-heading"><h2>今日任务</h2>
      <button class="daily-total ${done===3?'won':''}" ${action('missionInfo')} aria-label="今日任务已完成 ${done} 项，共 3 项，查看规则">${picture('cup','tiny-trophy')}<b>${done} / 3</b>${icon('info',15)}</button>
    </div>
    <div class="missions">${items.map(({title,act,id,value,max,unit,art,hint},i)=>{
      const hit=value>=max;
      return `<button class="mission mission-${i}${hit?' achieved':''}" ${action(act,id||'')} title="${e(hint)}" aria-label="${e(title)}，${e(hint)}，今日 ${Math.min(value,max)} / ${max} ${unit}">
        ${picture(art,'mission-art')}<span class="mission-title">${title}</span>
        <span class="mission-score">${hit?`${icon('check',15)}已完成`:`<b>${value}</b> / ${max} ${unit}`}</span>
        ${bar(Math.min(value,max),max)}
      </button>`;
    }).join('')}</div>
  </section>`;
}
function missionHelp(){
  modal('今日任务',`<div class="goal-help">${missions().map((item,i)=>`<div class="goal-row">${picture(item.art)}<div><b>${['标记 3 个考点','练习 10 道题','阅读 1 个小节'][i]}</b><small>${['在图解或翻卡中标记掌握程度。','完成提交，同一道题只计一次。','阅读后点“标为已读”，也可重读。'][i]}</small></div><span>${Math.min(item.value,item.max)} / ${item.max}</span></div>`).join('')}</div>
    <p class="helper">按本机日期统计。每天更新目标，已保存的进度、错题和笔记继续保留。</p>${btn('close','知道了','','solid wide')}`,'compact');
}
function showStats(){
  const {known}=groupCount();
  modal('我的进度',`<div class="star-note">${picture('star','starpop')}<b>已收集 ${known} 颗星</b><p>每个已掌握的考点对应一颗星，共 48 颗。</p></div>${progressPanel()}
    <div class="actions center">${btn('go','各章进度与备份','chart','soft','settings')}${btn('reviewTab','错题重练','refresh','outline','wrong')}</div>`,'compact stats-box');
}
function nextReading(){
  const c=cm[currentTopic().mid],s=c.sections.find(x=>!state.read[x.id])||sections.find(x=>!state.read[x.id])||c.sections[0];
  readChapter(s.mid,s.id);
}
function home(){
  const p=currentTopic(),c=cm[p.mid],g=groupCount(c.points);
  const started=!!state.cursor||Object.keys(state.gap).length>0;
  const all=points.every(t=>status(t.id)==='known');
  return `<div class="wrap main-home">
    <div class="sky-row">
      <section class="journey">
        <div class="journey-caption">
          <button class="chapter-brow" ${action('contents',p.id)}>${icon('flag',15,true)}${c.num}<i></i>${c.name}${icon('down',13)}</button>
          <h1>${p.topic}</h1>
          <div class="scene-progress">${bar(g.known,c.points.length)}<span>${g.known}/${c.points.length} 已掌握</span></div>
          <button class="launch" ${action('learn',p.id)}><svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M4 3.8q0-2.7 2.7-1.25L17 8.5q2.3 1.5 0 3l-10.3 6Q4 19 4 16.1Z"/></svg>${all?'重温考点':started?'继续学习':'开始学习'}</button>
        </div>
      </section>
      ${progressPanel()}
    </div>
    ${dailyBoard()}
    <section class="chapter-board">
      <div class="zone-heading"><div><h2>章节地图</h2><span class="scope-note">9 章 · 48 个考点 · 164 道题</span></div>
        <div class="map-tools">${btn('printMenu','打印','print','link subtle')}${btn('allPoints','全部考点','list','link')}</div>
      </div>
      <div class="island-grid">${chapters.map(ch=>island(ch,c.id)).join('')}</div>
    </section></div>`;
}
function island(c,active){
  const n=c.points.length,{known}=groupCount(c.points);
  const cleared=n===known;
  return `<button class="island zone-${c.index}${active===c.id?' current':''}${cleared?' clear':''}" ${action('chapter',c.id)}
    aria-label="${c.title}，已掌握 ${known}/${n}，${c.questions.length} 道题">
    <span class="island-scene">${chapterArt(c)}<i class="glimmer"></i><i class="glimmer second"></i></span>
    <span class="island-num">${c.num}</span>
    ${cleared?`<span class="level-star">${picture('star')}</span>`:''}
    <span class="island-title">${c.name}</span>
    <span class="island-meta"><span>${n} 个考点</span><i></i>${c.questions.length} 道题</span>
    <span class="island-progress">${bar(known,n)}<span>${known}/${n}</span></span>
  </button>`;
}
function milestone(){
  const known=groupCount().known;
  return `<button class="star-score" ${action('progressInfo')} aria-label="学习进度，已掌握 ${known} / 48 个考点">${picture('star')}<b>${known}<span>/48</span></b></button>`;
}
function celebrate(host){
  if(!host||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const overlay=document.createElement('span');overlay.className='burst';overlay.setAttribute('aria-hidden','true');
  overlay.innerHTML=Array.from({length:9},(_,i)=>`<i style="--a:${i*40}deg;--d:${30+(i%3)*13}px;--delay:${(i%2)*45}ms"></i>`).join('');
  host.append(overlay);setTimeout(()=>overlay.remove(),850);
}
