function makePaper(mode){
  const full=mode==='full';
  return chapters.map(c=>{
    const n=c.points.length;
    const title=full?'九章考点清单':'九章默写自测';
    const words=full?'速记答案':'回忆要点';
    const lines=Array.from({length:n>7?2:n>5?3:n>4?4:n>3?5:7},()=>'<i></i>').join('');
    const memorise=full&&n<=5;
    const practice=memorise?`<div class="memory-space"><div class="paper-section"><strong>合书自测</strong><span>遮住上方答案，写出关键词</span></div>${c.points.map(p=>`<div class="memory-line"><b>${e(p.ask)}</b><i></i>${n===3?'<i></i>':''}</div>`).join('')}</div>`:'';
    return `<section class="paper ${full?'keypaper':'blankpaper'} ${n>=8?'dense':''} ${memorise?'with-recall':''}" data-count="${n}">
      <div class="paper-top"><div>${icon('scale',21)}<b>国际商法</b><span>${title}</span></div><span>《国际商法总结》</span></div>
      <div class="paper-title">
        <h1>${e(c.num)}　${e(c.name)}</h1>
        <span>${n} 个考点</span>
      </div>
      <div class="paper-main">
        ${c.points.map(p=>`<article class="paper-item">
          <div class="paper-n">${String(p.n).padStart(2,'0')}</div><div class="paper-content">
          <div class="paper-q"><b>${e(full?p.q:p.ask)}</b><small>${e(p.page)}</small><i class="checkbox"></i></div>
          ${full?`<p>${e(p.a)}</p>`:`<div class="writelines">${lines}</div>`}
          </div></article>`).join('')}
      </div>
      ${practice}
      <div class="paper-bottom"><span>${full?'原清单与速记答案':'根据原清单改写的自测题'}　·　${full?'掌握后在右侧方框打勾':'可按教材页码核对'}</span><b>${String(c.index+1).padStart(2,'0')} / 09</b></div>
    </section>`;
  }).join('');
}
function fitPaper(){
  for(const sheet of $$('#print .paper')){
    for(let i=0;i<7;i++){
      const group=sheet.querySelector('.paper-main');
      const items=Array.from(group.children);
      const tail=sheet.querySelector('.memory-space')||sheet.querySelector('.paper-bottom');
      const y=items.at(-1).getBoundingClientRect().bottom;
      const limit=tail.getBoundingClientRect().top;
      const crowded=items.some((entry,j)=>j&&(entry.getBoundingClientRect().top-items[j-1].getBoundingClientRect().bottom<3));
      if(!crowded&&y<=limit+1&&sheet.scrollHeight<=sheet.clientHeight+1)break;
      sheet.style.setProperty('--compact-factor',String(1-(i+1)*.035));
    }
  }
}
function doPrint(mode){
  closeModal();
  $('#print').innerHTML=makePaper(mode);
  window.print();
}
window.addEventListener('beforeprint',()=>{
  if(!$('#print').childElementCount)$('#print').innerHTML=makePaper('full');
  fitPaper();
});
