/* Prompts conceal the answers contained in the original outline.
   The outline, answer key and textbook references stay in bank.json. */
const guides = {
  m1: [
    ['大陆法系以什么为主要渊源？它承袭了哪一法律传统？',2,[3,13]],
    ['普通法系最重视哪类法律渊源？遵循什么原则？',2,[14]],
    ['普通法和衡平法在起源、程序和救济方式上有何区别？',2,[4]],
    ['衡平法可以发出什么命令作为救济？',2,[4]],
    ['普通法的两种传统救济方法是什么？',2,[4]],
    ['衡平法与普通法是什么关系？',2,[4,15]],
    ['普通法系以哪种救济为主？教材列出了哪两类？',2,[4,'m3-q8']],
    ['大陆法系更重视哪种违约救济？',2,[4]],
    ['分别列举大陆法系和英美法系的两个典型国家。',2,[13,14]]
  ],
  m2: [
    ['哪些企业具有法人资格？个人独资企业的责任由谁承担？',1,[1,4,13]],
    ['公司有哪些主要特征？公司与股东各承担什么责任？',2,[4,5,6,13]],
    ['怎样判定公司的国籍？我国采用什么标准？',2,[]],
    ['有限责任公司与股份有限公司有哪些联系和区别？',2,[5,7,20]]
  ],
  m3: [
    ['怎么区分要约和要约邀请？请分别举例。',2,[2,15]],
    ['承诺何时生效？投邮主义与到达主义有何区别？',2,[7,'m4-q6']],
    ['受要约人对要约内容作出实质性变更，会产生什么后果？',2,[5,6,'m4-q5']],
    ['发生违约时，守约方可以寻求哪些救济？',3,[8,9,10,18]],
    ['实际履行在哪个法系更受重视？在另一个法系中有何限制？',3,['m1-q4']],
    ['损害赔偿是哪个法系的主要救济？怎样分类？',3,[8,9]],
    ['哪些情形可能构成不可抗力？当事人还要做什么？',4,[19,'m4-q20']],
    ['按照我国《民法典》，哪些情形会导致要约失效？',2,[4,5,6]]
  ],
  m4: [
    ['FOB 与 CIF 分别是什么意思？运输、保险和风险如何分配？',5,[13,14]],
    ['中国外贸业务中，双方通常如何达成协议并确认交易条件？',2,['m3-q13','m3-q14']],
    ['《公约》下，发价可以在何时撤销？有哪些例外？',2,[4,5,'m3-q4']],
    ['如何判断是否构成根本违反合同？',4,[9,10]],
    ['卖方违约时，买方可以采取哪些救济办法？',4,[10,17,18]],
    ['卖方违约常见的三种情形是什么？',3,[7,15,16,17]]
  ],
  m5: [
    ['什么是产品责任？它有哪些特征？',1,[1,11,17]],
    ['产品责任立法有何目的？哪些人可以成为被告？',1,[8,11,18]],
    ['美国产品责任法中的严格责任原则是什么？',2,[4,5]],
    ['适用严格责任时，原告还需要证明哪些事实？',2,[5]],
    ['在中国，生产者和销售者分别适用什么归责原则？',3,[6,7,8,10,14,18]]
  ],
  m6: [
    ['大陆法系通常把代理分为哪两类？各以谁的名义行为？',3,[8,11]],
    ['两大法系在代理制度的分类标准上有什么不同？',3,[8,9]],
    ['代理人对本人负有哪些义务？',4,[6,18]],
    ['本人对代理人负有哪些义务？',4,[19]],
    ['英美法系有哪些代理制度？本人和第三人分别享有哪些权利？',3,[4,9,15]]
  ],
  m7: [
    ['汇票的基本当事人有哪些？流通中还可能涉及哪些人？',3,[8,13,14]],
    ['支票和汇票有何区别？支票必须承兑吗？',3,[8,10,15,17]],
    ['付款银行审查票据时负有哪些义务？',3,[10,14,17]]
  ],
  m9: [
    ['知识产权保护主要涉及哪些权利？',1,[1,8]],
    ['知识产权有哪些主要特点？',1,[2,3,6,7]],
    ['商标的三个主要作用是什么？',2,[5]],
    ['中国保护知识产权的主要专门法律有哪些？',2,[4]]
  ],
  m8: [
    ['仲裁和调解有哪些相同点与不同点？',1,[3]],
    ['从机构、审理范围、效力和自主权四个方面比较仲裁与诉讼。',1,[1,2,6,9,12]],
    ['国际商事仲裁有哪些特点？',1,[2,12,13,14]],
    ['仲裁裁决有何法律效力？一方不履行时该怎么办？',3,[6,7,8,14,15,16]]
  ]
};
// Question number -> a section within its own module, in original question order.
const sectionOf = {
  m1:[1,1,2,2,3,3,4,4,4,4,4,1,2,2,2,3,3,4,4,1],
  m2:[1,1,1,2,2,2,3,3,4,4,1,3,2,4,3,3,2,1,5,5],
  m3:[1,2,2,2,2,2,2,3,3,3,4,4,5,1,2,2,1,3,4,4,5],
  m4:[1,1,1,2,2,2,3,3,4,4,5,5,5,5,4,3,4,4,5,4,1,5],
  m5:[1,1,1,2,2,3,3,3,3,3,1,2,3,3,3,1,1,3],
  m6:[1,1,1,2,2,4,3,3,3,4,5,5,1,1,2,2,3,4,4,3],
  m7:[1,1,2,2,1,2,2,3,3,3,4,1,2,2,4,4,3,3,4],
  m9:[1,1,1,2,2,1,1,2],
  m8:[2,1,1,2,2,3,3,3,1,2,2,1,1,3,3,3]
};
const chapterIcons = ['book','building','contract','ship','shield','people','ticket','bulb','gavel'];
const chapters = BANK.cards.map(({title,moduleId,items},i)=>{
  const mod = BANK.data.modules.find(m=>m.id===moduleId);
  const [num,name] = title.split('　');
  const points = items.map((p,j)=>{
    const [ask,sec,links] = guides[moduleId][j];
    return {...p,mid:moduleId,n:j+1,ask,sec,links:links.map(a=>typeof a==='number'?`${moduleId}-q${a}`:a)};
  });
  const questions = mod.questions.map((q,j)=>({...q,mid:moduleId,sec:sectionOf[moduleId][j]}));
  const sections = mod.sections.map((s,j)=>({...s,mid:moduleId,n:j+1,id:`${moduleId}-s${j+1}`,points:s.points.slice(),ids:questions.filter(q=>q.sec===j+1).map(q=>q.id)}));
  // The original 4.4 and 4.5 tips, and two sets of bullets, were put under the opposite headings.
  if(moduleId==='m4'){
    const fourth=sections[3],fifth=sections[4];
    [fourth.focus,fifth.focus]=[fifth.focus,fourth.focus];
    const shipping=fourth.points.splice(4,1);
    fourth.points.splice(1,0,fifth.points.pop());
    fifth.points.unshift(...shipping);
  }
  return {id:moduleId,num,name,title,mod,points,questions,sections,index:i,icon:chapterIcons[i]};
});
const lessons=BANK.data.coverage.items;
const points=chapters.flatMap(c=>c.points);
const questions=chapters.flatMap(c=>c.questions);
const sections=chapters.flatMap(c=>c.sections);
const indexById=arr=>Object.fromEntries(arr.map(v=>[v.id,v]));
const cm=indexById(chapters), pm=indexById(points), qm=indexById(questions),sm=indexById(sections);
const ids=arr=>arr.map(q=>q.id);
const shorthand=s=>s.replace(/^第[一二三四五六七八九十]+节\s*/,'');
const types={single:'单选题',multiple:'多选题',judge:'判断题'};
const typeNames={known:'已掌握',weak:'还不熟',fresh:'未自测'};
const related=Object.fromEntries(questions.map(q=>[q.id,points.filter(p=>p.links.includes(q.id))]));
