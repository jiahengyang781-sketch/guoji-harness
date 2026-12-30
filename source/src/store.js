const key='ibl.study.v3',oldKey='international_business_law_quiz_v1',undoKey=key+'.recovery';
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const bag=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const count=(v,limit=1e8)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,limit):0;
const time=v=>count(v,8640000000000000);
const dateText=t=>t?new Date(t).toLocaleString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}):'尚无记录';
const pct=(a,b)=>b?Math.round(a/b*100):0;
const letters=a=>a?.length?a.slice().sort((x,y)=>x-y).map(i=>String.fromCharCode(65+i)).join('、'):'未作答';
const isRight=(q,sel)=>Array.isArray(sel)&&q.answer.length===sel.length&&q.answer.every(i=>sel.includes(i));
const uniq=a=>[...new Set(a)];
const pick=(arr,dict)=>Array.isArray(arr)?uniq(arr.filter(id=>typeof id==='string'&&Object.hasOwn(dict,id))):[];
const safeText=(v,n=120)=>typeof v==='string'?v.slice(0,n):'';
const shuffled=arr=>{
  const out=arr.slice();
  for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[j],out[i]]=[out[i],out[j]]}
  return out;
};
function cleanSelection(id,sel){
  const q=qm[id];
  if(!q||!Array.isArray(sel))return [];
  return uniq(sel.filter(n=>Number.isInteger(n)&&n>=0&&n<q.options.length)).sort((a,b)=>a-b).slice(0,q.type==='multiple'?q.options.length:1);
}
function fresh(){
  return {version:3,cursor:null,records:{},wrong:{},favs:{},gap:{},notes:{},read:{},resume:null,last:null,deck:null,prefs:{theme:'light',large:false},lastSavedAt:0};
}
function cleanRound(r,completed=false){
  if(!bag(r))return null;
  let keys=pick(r.ids,qm);
  if(!keys.length)return null;
  // Old backups had a cursor but no submitted answers or session score.
  const legacy=!bag(r.answers);
  let index=count(r.index,keys.length);
  if(legacy){keys=keys.slice(index);index=0}
  if(!keys.length)return null;
  index=Math.min(index,keys.length-1);
  const result={ids:keys,index,mode:r.mode==='exam'?'exam':'practice',label:legacy?'原版剩余练习':(safeText(r.label)||'题库练习'),answers:{},draft:{},flags:{},started:time(r.started)||Date.now(),ended:time(r.ended)};
  for(const id of keys){
    const ans=cleanSelection(id,r.answers?.[id]),draft=cleanSelection(id,r.draft?.[id]);
    if(ans.length&&(result.mode!=='exam'||completed))result.answers[id]=ans;
    else if(draft.length)result.draft[id]=draft;
    if(r.flags?.[id])result.flags[id]=true;
  }
  if(completed&&Object.keys(result.answers).length!==keys.length)return null;
  return result;
}
function cleanDeck(d){
  if(!bag(d))return null;
  const keys=pick(d.ids,pm);
  if(!keys.length)return null;
  const history=[];
  if(Array.isArray(d.history)){
    for(const [i,old] of d.history.slice(0,keys.length).entries()){
      if(old?.id!==keys[i]||!['known','weak'].includes(old.mark))break;
      history.push({id:old.id,mark:old.mark,prev:['known','weak'].includes(old.prev?.status)?{status:old.prev.status,at:time(old.prev.at)}:null,at:time(old.at)});
    }
  }
  return {ids:keys,label:safeText(d.label)||'考点自测',history};
}
function normalize(data,importing=false){
  if(!bag(data)||!bag(data.records))throw new Error('请选择国际商法刷题本导出的备份或同步码。');
  if(importing&&['gap','favs','wrong','notes','read'].some(k=>data[k]!==undefined&&!bag(data[k])))throw new Error('记录格式不完整，请重新导出备份。');
  if(importing&&data.version&&data.version>3)throw new Error('备份来自更新的版本，请使用相应版本打开。');
  const next=fresh();
  for(const id of ids(questions)){
    const r=data.records[id],w=data.wrong?.[id];
    if(bag(r)&&count(r.attempts)){
      const attempts=count(r.attempts),correct=count(r.correct,attempts);
      next.records[id]={attempts,correct,wrong:attempts-correct,lastCorrect:!!r.lastCorrect,lastAt:time(r.lastAt),last:cleanSelection(id,r.last)};
    }
    if(bag(w))next.wrong[id]={count:count(w.count)||1,mastered:!!w.mastered,firstAt:time(w.firstAt),lastAt:time(w.lastAt),lastCorrectAt:time(w.lastCorrectAt),last:cleanSelection(id,w.last)};
    if(data.favs?.[id])next.favs[id]=time(data.favs[id])||Date.now();
  }
  for(const id of ids(points)){
    const g=data.gap?.[id];
    if(['known','weak'].includes(g?.status))next.gap[id]={status:g.status,at:time(g.at)};
  }
  for(const id of ids(sections))if(data.read?.[id])next.read[id]=time(data.read[id])||Date.now();
  for(const id of [...ids(points),...ids(questions),...ids(sections)]){
    const note=safeText(data.notes?.[id],2000).trim();
    if(note)next.notes[id]=note;
  }
  next.resume=cleanRound(data.resume);
  next.last=cleanRound(data.last,true);
  next.deck=cleanDeck(data.deck);
  next.cursor=typeof data.cursor==='string'&&Object.hasOwn(pm,data.cursor)?data.cursor:null;
  next.prefs={theme:data.prefs?.theme==='dark'?'dark':'light',large:!!data.prefs?.large};
  next.lastSavedAt=time(data.lastSavedAt);
  if(importing){
    const fields=['records','wrong','favs','gap','read','notes'];
    if(!fields.slice(1).some(k=>bag(data[k]))&&!Object.keys(data.records).length&&!next.resume&&!next.deck)throw new Error('备份中没有可识别的学习记录。');
    for(const field of fields){
      const before=Object.keys(data[field]||{}).length;
      if(before&&Object.keys(next[field]).length===0&&field!=='gap')throw new Error('备份中包含无法识别的记录，请核对是否来自本题库。');
    }
  }
  return next;
}
let blocked=false,backupFallback=null,corrupt=false;
function read(){
  let raw;
  try{raw=localStorage.getItem(key)??localStorage.getItem(oldKey)}
  catch{blocked=true;return fresh()}
  try{return raw?normalize(JSON.parse(raw)):fresh()}
  catch{corrupt=true;return fresh()}
}
let state=read();
function save(){
  state.lastSavedAt=Date.now();
  if(!corrupt)try{
    localStorage.setItem(key,JSON.stringify(state));
    blocked=false;
  }catch{blocked=true}
  showStorageWarning();
}
function showStorageWarning(){
  const el=$('#storage-warning');
  if(!el)return;
  el.hidden=!(blocked||corrupt);
  if(!el.hidden)el.textContent=corrupt?'本机记录无法读取，原记录暂未覆盖。请在设置中导出或恢复备份。':'浏览器未能保存记录。本次学习仍可继续，请在关闭页面前到设置导出备份。';
}
function recovery(){
  if(backupFallback)return backupFallback;
  try{return localStorage.getItem(undoKey)}catch{return null}
}
function restoreState(next){
  let snapshot=JSON.stringify(state);
  if(corrupt)try{snapshot=localStorage.getItem(key)||snapshot}catch{}
  backupFallback=snapshot;
  try{localStorage.setItem(undoKey,snapshot)}catch{}
  state=next;ui.undoLearn=null;ui.formal.clear();corrupt=false;save();
}
function base64Encode(data){
  const b=new TextEncoder().encode(data);
  let result='';
  for(let i=0;i<b.length;i+=16384)result+=String.fromCharCode(...b.subarray(i,i+16384));
  return btoa(result);
}
function parseBackup(text){
  const s=text.trim();
  if(!s)throw new Error('请先粘贴同步码。');
  if(s.length>5000000)throw new Error('备份过大，请检查文件。');
  let data;
  try{
    const json=s.startsWith('{')?s:new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
    data=JSON.parse(json);
  }catch{throw new Error('无法读取，请检查同步码是否完整，或重新选择 JSON 文件。')}
  return {next:normalize(data,true),legacy:!!data.resume?.ids&&!data.resume.answers};
}
function downloadBackup(){
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=`国际商法_学习备份_${new Date().toISOString().slice(0,10)}.json`;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),4000);
}
const status=id=>state.gap[id]?.status||'fresh';
const groupCount=(a=points)=>Object.fromEntries(['known','weak','fresh'].map(k=>[k,a.filter(p=>status(p.id)===k).length]));
const activeWrong=()=>questions.filter(q=>state.wrong[q.id]&&!state.wrong[q.id].mastered);
const favorite=()=>questions.filter(q=>state.favs[q.id]);
function report(st=state,rows=questions){
  const rec=rows.map(q=>st.records[q.id]).filter(Boolean);
  const total=rec.reduce((n,r)=>n+r.attempts,0),right=rec.reduce((n,r)=>n+r.correct,0);
  return {done:rec.length,total,right,rate:total?pct(right,total)+'%':'—',wrong:Object.values(st.wrong).filter(w=>!w.mastered).length,favs:Object.keys(st.favs).length};
}
function noteTitle(id){return pm[id]?.ask||qm[id]?.stem||sm[id]?.title||''}
function record(id,selection){
  const t=Date.now(),correct=isRight(qm[id],selection);
  const r=state.records[id]||{attempts:0,correct:0,wrong:0};
  r.attempts++;
  if(correct)r.correct++;else r.wrong++;
  Object.assign(r,{last:selection.slice(),lastCorrect:correct,lastAt:t});
  state.records[id]=r;
  if(correct){
    if(state.wrong[id])Object.assign(state.wrong[id],{mastered:true,lastCorrectAt:t});
  }else{
    const w=state.wrong[id]||{count:0,firstAt:t};
    Object.assign(w,{count:w.count+1,mastered:false,lastAt:t,last:selection.slice()});
    state.wrong[id]=w;
  }
}
