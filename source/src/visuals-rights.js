const visualRights = (()=>{
  const ink='#173957',teal='#087D75',blue='#4372D8',sun='#F3AB32',pink='#F67E65';
  const darkBlue='#2357AF',rust='#A9422B',brown='#97520B',mint='#D9F5EB',sky='#E1EEFF',cream='#FFF0CA',rose='#FFE2D9',paper='#FFFDF7',peach='#FFD5A6';
  const box=(x,y,w,h,f,r=8,s='none',z=1.7)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${z}"/>`;
  const dot=(x,y,r,f,s='none',w=1.7)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const oval=(x,y,rx,ry,f,s='none',w=1.5)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const p=(d,f='none',s=ink,w=2)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const text=(x,y,t,size=15.5,c=ink,b=600,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-weight="${b}" font-size="${size}" stroke="none" fill="${c}">${t}</text>`;
  const at=(x,y,art,ratio=1,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${ratio})">${art}</g>`;
  const card=(height,bg,body)=>`<svg viewBox="0 0 340 ${height}" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',sans-serif" stroke-linejoin="round" stroke-linecap="round">${box(0,0,340,height,bg,17)}${body}</svg>`;
  const arrow=(x,y,u,v,c=teal,w=2.6)=>{
    const a=Math.atan2(v-y,u-x);
    return p(`M${x} ${y}L${u} ${v}`, 'none', c, w)+at(u,v,p('M-7 -4.6L0 0-7 4.6','none',c,w),1,a*180/Math.PI);
  };
  const call=(d,x,y,c)=>p(d,'none','#FFF',5.2)+p(d,'none',c,2.2)+dot(x,y,4,c,'white',1.8);
  const twinkle=(x,y,k=1,c=sun)=>at(x,y,p('M0-7Q1-1 6 0Q1 1 0 7Q-1 1-6 0Q-1-1 0-7Z',c,c,.8),k);
  const tick=(x,y,r=1,color=teal)=>at(x,y,dot(0,0,10,color,'white',1.4)+p('M-4.7 0L-1 3.6 5-4','none','white',2.4),r);
  const face=(x,y,coat,kind=0,scale=1)=>{
    const hair=[
      p('M-15-8Q-16-22-3-22Q11-25 15-11L14-5Q7-6 2-13Q-3-6-14-6Z',ink),
      p('M-14-5Q-18-17-11-19Q-7-25 5-22Q14-21 14-13L15-9L12-6L9-13Q0-9-10-11L-12-5Z','#614035'),
      p('M-15-4Q-17-20-3-21Q13-24 15-10L14-5L10-6L8-13Q3-7-12-8L-13-4Z','#334B65')
    ][kind];
    return at(x,y,
      (kind===0?box(-18,-22,36,34,ink,16):'')+
      p('M-23 25Q-23 8-8 7L8 7Q23 8 23 25Z',coat)+
      p('M-12 8L0 22 12 8',paper,ink,1.6)+
      box(-5,2,10,11,peach,4,ink,1.4)+
      (kind===2?p('M-3 15L0 12 3 15 1 17 3 25H-3L-1 17Z',pink,ink,1.3):'')+
      dot(-13,-3,4,peach,ink,1.5)+dot(13,-3,4,peach,ink,1.5)+
      box(-13,-17,26,25,peach,11,ink,1.6)+hair+
      dot(-5,-3,1.3,ink)+dot(5,-3,1.3,ink)+
      (kind===2?box(-10,-6.5,8,6.5,'none',2,ink,1.35)+box(2,-6.5,8,6.5,'none',2,ink,1.35)+p('M-2-4H2','none',ink,1.4):'')+
      p('M-3 2Q0 5 3 2','none',ink,1.5)+oval(-8,1,2,.95,'#F09376')+oval(8,1,2,.95,'#F09376')+
      p('M-16 20V25M16 20V25','none',ink,1.7),scale);
  };
  const bank=(x,y,k=1,c=blue)=>at(x,y,
    box(-21,-11,42,25,'#B6D9FA',3,ink)+p('M-26-9L0-23 26-9V-6H-26Z',c)+
    dot(0,-13,3.7,cream,ink,1.6)+[-17,-6,5,16].map(i=>box(i-3,-6,6,21,paper,1,ink,1.65)).join('')+
    box(-23,14,46,4,'#DAE8FF',1,ink)+box(-26,18,52,4,c,1,ink),k);
  const slip=(x,y,k=1,c=blue,a=-8)=>at(x,y,
    box(-23,-14,46,28,paper,3,ink,1.8)+p('M-22-7V-11Q-22-13-20-13H20Q22-13 22-11V-7Z',c,'none')+
    p('M-17-2H-6M-17 3H3M-17 8H-9M0 9Q4 2 6 7T12 5','none',ink,1.45)+dot(15,3,5,'#FFF4EB',pink,1.8)+p('M-10 3H6','none',c,1.45),k,a);
  const coins=(x,y,k=1)=>at(x,y,
    [-1,-7,-13].map(y=>box(-20,y+10,25,7,sun,3,ink,1.65)).join('')+oval(-7.5,-3,12.5,4.7,'#FFE078',ink,1.6)+
    dot(9,1,14,'#FFD665',ink,2)+dot(9,1,10,'#FFA939','#D37B1C',1.3)+p('M9-6L14 1 9 8 4 1Z','#FFF1AB','none')+twinkle(-9,-14,.72),k);
  const calendar=(x,y,k=1)=>at(x,y,
    box(-20,-16,40,34,'white',4,ink,2)+p('M-20-6V-12Q-20-16-16-16H16Q20-16 20-12V-6Z',pink)+
    p('M-10-20V-12M10-20V-12','none',ink,3)+p('M-13 0H-10M-4 0H-1M5 0H8M-13 7H-10M-4 7H-1','none','#6785A8',2.6)+tick(12,10,1),k);
  const stamp=(x,y,k=1)=>at(x,y,
    p('M-4-2C-4-11-12-9-10-17Q-7-24 0-23Q11-24 10-14C9-9 4-11 4-2Z',pink)+
    box(-14,-3,28,7,'#FFBA77',2,ink,1.8)+box(-19,4,38,7,sun,2,ink,2)+box(-17,11,34,4,ink,1)+p('M-18 19H18','none',pink,3.5),k);
  const sealDoc=(x,y,k=1)=>at(x,y,
    box(-17,-21,34,42,'white',3,ink,2)+p('M-10-13H8M-10-7H4M-10-1H11M-10 6H-5','none',blue,2.8)+
    p('M6 13L3 25 9 22 14 25 14 14Z',pink,ink,1.5)+dot(10,9,8,sun,ink,1.5)+dot(10,9,4,'#FFE28B'),k);
  const emblem=(x,y,k=1)=>at(x,y,dot(0,0,11,teal,'white',1.6)+p('M0-7L2.2-2.5 7-2 3.6 1.6 4.5 6 0 3.8-4.5 6-3.6 1.6-7-2-2.2-2.5Z','#FFE085','none'),k);
  const drawing=(x,y,k=1)=>at(x,y,box(-20,-17,40,34,'#FFFDF4',4,ink,1.8)+box(-16,-13,32,26,'#C9EEFA',1)+dot(7,-6,4,sun)+p('M-16 9L-9-4 4 13H-16Z','#41B3A4','none')+p('M-6 13L6 1 16 10V13Z',blue,'none'),k);
  const lock=(x,y,k=1)=>at(x,y,p('M-11-1V-9A11 11 0 0 1 11-9V-1','none',ink,7)+p('M-11-1V-9A11 11 0 0 1 11-9V-1','none','#ADCCE8',3.5)+box(-17,-5,34,26,sun,5,ink,2)+box(-12,-1,24,4,'#FFD96E',2)+dot(0,7,3.2,ink)+p('M0 8V14','none',ink,3.6),k);
  const light=(x,y,k=1)=>at(x,y,p('M-7 9Q-7 4-12-1A15 15 0 1 1 12-1Q7 4 7 9Z','#FFD664')+p('M-8-9Q-8-15-2-15','none','white',2.6)+p('M-4 9L-6-2-1 1 4-2 3 9','none',brown,1.6)+box(-8,9,16,10,'#C2D8F4',3,ink,1.8)+p('M-7 14H7M-2 21H2','none',ink,2)+p('M-24-10L-21-9M-19-23L-17-21M23-10L20-9M19-23L17-21','none','#D98A1C',2.7),k);
  const award=(x,y,k=1)=>at(x,y,p('M-17 3L-28 22-16 19-11 30-3 10M17 3L28 22 16 19 11 30 3 10',pink)+dot(0,0,21,sun,ink,2.3)+dot(0,0,16,'#FFE17C','#CD7617',1.5)+p('M-8-1L-2 6 10-6','none',ink,4),k);

  const bills={
    'file-g7-1':{
      brief:'店主开一张汇票，委托银行给供货商付款。三方依次是出票人、付款人和收款人。汇票流通时还可能有其他人参与。',
      alt:'店主开出汇票并交给供货商，委托银行向供货商付款。店主是出票人，银行是付款人，供货商是收款人。',
      svg:card(205,'#EAF5FF',
        p('M0 125Q44 95 118 139T244 131Q292 102 340 117V171H0Z','#DBEDFE','none')+
        dot(58,39,31,'#CCEFE5')+dot(282,39,31,'#FFEDC9')+dot(170,112,32,'#D1E1FF')+
        face(58,37,'#44C4AA',0,1.04)+bank(282,38,1.03,blue)+face(170,110,'#7199FF',1,1.05)+
        text(58,84,'店主 · 出票人',15,ink,700)+text(282,84,'银行 · 付款人',15,ink,700)+text(170,160,'供货商 · 收款人',15.5,ink,700)+
        arrow(98,44,241,44,teal)+text(170,31,'委托付款',16,teal,700)+
        arrow(58,94,130,134,darkBlue)+slip(93,113,.81,blue,13)+text(53,145,'交付汇票',14.5,darkBlue)+
        arrow(282,94,210,134,brown)+coins(247,112,.83)+text(281,145,'付款',14.5,brown)+
        box(13,171,314,26,'white',12)+text(170,189,'流通中还可能有背书人、保证人等',14.5,ink,500))
    },
    'file-g7-2':{
      brief:'支票一般见票即付，无须先承兑。远期汇票常需付款人先承兑，承兑人到期再付款。',
      alt:'支票从银行见票到即付，一般无须承兑。远期汇票通常先由付款人承兑，等到约定日期再付款。',
      svg:card(202,'#EBF3FF',
        box(8,8,324,89,'white',13)+box(8,105,324,89,'white',13)+
        box(12,12,75,81,mint,10)+text(49.5,34,'支票',16.5,teal,700)+slip(49,64,1.13,'#3BB79F',-8)+
        bank(126,41,.84,'#39B39D')+arrow(159,49,255,49,teal)+text(207,36,'一般无须承兑',14.5,teal,700)+coins(291,42,1.1)+
        text(126,82,'银行见票',15.5,ink,600)+text(291,82,'即付',15.5,ink,700)+
        box(12,109,75,81,cream,10)+text(49.5,131,'远期汇票',16,brown,700)+slip(49,160,1.13,pink,6)+
        stamp(126,140,.94)+p('M159 146H255','none','#AD6631',2.4)+[168,185,202,219,236].map(x=>p(`M${x} 142V150`,'none','#AD6631',1.7)).join('')+
        p('M248 141L255 146 248 151','none','#AD6631',2.6)+text(207,131,'等到约定日期',14.5,brown,700)+calendar(291,139,.99)+
        text(129,180,'通常先承兑',14.5,ink,600)+text(291,180,'到期付款',15.5,ink,700))
    },
    'file-g7-3':{
      brief:'银行要查票据形式、背书是否连续、提示期限和签章等，再按规定善意、及时付款。明知有错或因重大过失付错款，可能要担责。',
      alt:'票样上的四处标注提醒银行核对形式、提示期限、背书连续性与签章，再按规定善意、及时付款。',
      svg:card(204,'#EFF8F8',
        box(70,45,205,91,'#CEE6E5',9)+box(67,41,205,91,paper,9,ink,2.1)+box(74,48,191,77,'none',4,'#8AC1C4',1.4)+
        p('M82 59H107M82 64H97M81 78H177M81 87H154M191 80H255','none','#94BECD',3)+
        text(155,67,'票据',15,ink,700)+box(215,54,40,15,cream,3)+p('M220 61H227M232 61H236M242 61H251','none',brown,1.8)+
        p('M91 108H137','none',teal,2)+[91,113,135].map(x=>tick(x,108,.86)).join('')+
        p('M164 108Q181 97 168 113Q190 91 185 107T205 107','none','#7694A0',2.3)+
        dot(237,104,15,'#FFEAE4','#ED6C57',2.3)+dot(237,104,10,'none','#ED6C57',1.3)+p('M231 102H243M231 107H243M237 98V110','none','#ED6C57',1.8)+
        call('M41 33V59H78',78,59,blue)+text(55,24,'票据形式',16,darkBlue,700)+
        call('M299 33V61H256',256,61,'#CB7B1A')+text(282,24,'提示期限',16,brown,700)+
        call('M41 139V108H81',81,108,teal)+text(63,157,'背书连续性',15.5,teal,700)+
        call('M299 139V104H252',252,104,'#DA5948')+text(296,157,'签章',16,rust,700)+
        box(22,168,296,29,'#D3F2E6',14)+tick(57,182,.96)+text(184,188,'按规定善意、及时付款',15.5,teal,700))
    }
  };

  const lamp=oval(83,160,63,8,'#B7DADA')+
    p('M70 50L30 137 108 137 95 54Z','#FFE8A8','none')+
    p('M79 145L107 91 79 31','none',ink,13)+p('M79 145L107 91 79 31','none','#65C3B4',8.2)+
    dot(107,91,10,ink)+dot(107,91,7,sun)+dot(107,91,2.5,paper)+
    p('M37 158Q36 141 51 141H95Q112 141 113 158Z',teal,ink,2.2)+box(54,137,15,4,pink,1.8,ink,1.5)+
    at(69,44,dot(0,10,13,'#FFE870',ink,2)+box(-9,-30,18,16,'#FFBA62',5,ink,2)+
      p('M-29 11L-17-18Q-15-22-10-22H11Q16-22 18-17L30 11Z',sun,ink,2.5)+
      p('M-23 6L-13-15','none','#FFE491',5)+box(-34,7,69,8,'#FFBE5A',3,ink,2.4)+emblem(8,-6,.78),1.03,22)+
    at(132,136,p('M-20-17L-9-24H29L20-17Z','#FFE8AC')+p('M20-17L29-24V15L20 23Z','#F3AC63')+box(-20,-17,40,40,paper,2,ink,1.9)+drawing(0,3,.81))+
    twinkle(27,97,.92)+twinkle(52,83,.63,'#FFA539');
  const globe=dot(170,98,60,'#CDE8FF')+dot(170,98,50.5,'#87C5F1',ink,2.2)+
    p('M132 69Q142 76 150 68L162 75 165 85 153 90 151 96 142 95 133 88 133 80Z M154 105L165 101 181 112 176 122 167 129 163 139 157 131 158 119 150 112Z M192 58L207 75 200 82 190 78 193 90 183 87 177 75 182 67Z M202 93L214 99 209 117 197 129 190 112 196 107 191 101Z','#4FB79D','#29887D',1.4)+
    oval(170,98,28,50,'none','#DAF3FF',1.25)+p('M120 98H220M127 75Q171 85 213 75M127 121Q171 112 213 121','none','#DAF3FF',1.2)+
    p('M120 96Q123 62 152 53','none','#FFF',1.8)+
    p('M150 104C151 90 172 90 172 104Q172 111 161 122Q150 111 150 104Z',pink,ink,2)+dot(161,103,4,'white');
  const shop=(x,y)=>at(x,y,
    box(-38,-19,76,55,'#FFE9AA',5,ink,1.9)+box(-30,-3,31,26,'#A7D7F5',3,ink)+p('M-27 12L-16 1M-21 16L-10 5','none','#FFFEF1',3.4)+
    box(9,-4,20,40,'#6FBAA6',2,ink)+dot(15,16,2.1,paper)+
    box(-38,-41,76,19,teal,4,ink,2)+
    p('M-38-27H38L44-17H-44Z',pink,ink,1.9)+
    [-44,-33,-22,-11,0,11,22,33].map((a,i)=>p(`M${a}-17H${a+11}V-11Q${a+5.5}-3 ${a}-11Z`,i%2?paper:pink,ink,1.25)).join('')+
    p('M-27-27H-18L-22-17H-33ZM-9-27H0V-17H-11ZM9-27H18L22-17H11ZM27-27H37L44-17H33Z',paper,ink,1.1)+
    emblem(0,-36,1.36)+box(-39,35,78,5,'#6EB8A9',2,ink,1.8),.89);
  const product=(x,y,c,tag=false)=>at(x,y,
    box(-10,-14,20,27,c,2.4,ink,1.4)+p('M-8-9H8','none','white',2.4)+(tag?emblem(0,3,.75):dot(0,3,5,'white')));
  const books=(x,y,label,c,depth,color,bookmark)=>at(x,y,
    p('M-84 7L-73-7H86L76 7Z',depth,ink,1.9)+
    p('M76 8L86-6V28L76 43Z',paper,ink,1.8)+p('M80 9V29M83 6V23','none','#B9C4CC',1.25)+
    box(-84,6,161,37,c,4,ink,2)+p('M-77 8H72','none','white',1.3)+
    p('M-70 7V42M-64 7V42M55 7V42M60 7V42','none',depth,2.5)+
    (bookmark?p('M58 7L73 7V29L65 23 58 29Z','#FFD264',ink,1.4):'')+
    text(-5,31,label,16,color,700));
  const property={
    'file-g8-1':{
      brief:'拿一盏台灯来说，品牌标志看商标权，符合条件的技术方案看专利权，包装上的原创插画看著作权。',
      alt:'图中台灯的品牌标志、符合条件的技术方案和原创包装插画，分别对应商标权、专利权和著作权。',
      svg:card(197,'#E5F6F4',
        dot(82,95,75,'#D2EEEB')+lamp+
        box(189,9,140,54,'white',12)+box(189,71,140,54,'white',12)+box(189,133,140,54,'white',12)+
        call('M88 42H147L157 36H195',88,42,teal)+call('M118 91H157L169 98H195',118,91,blue)+call('M145 144H171L181 160H195',145,144,'#D27B1A')+
        text(260,30,'品牌标志',14.5,ink,500)+text(260,52,'商标权',17,teal,700)+
        text(260,92,'技术方案',14.5,ink,500)+text(260,114,'专利权',17,darkBlue,700)+
        text(260,154,'原创包装插画',14.5,ink,500)+text(260,176,'著作权（版权）',16,brown,700)+
        text(84,185,'以台灯为例',14.5,ink,500))
    },
    'file-g8-2':{
      brief:'知识产权保护的是无形成果。再问自己，谁可以排他地享有权利？在哪儿受保护？保护到什么时候？',
      alt:'灯泡代表无形成果，锁代表专有和排他，地图定位代表地域范围，日历代表保护期限。',
      svg:card(194,'#F0F6FF',
        globe+dot(129,44,26,'white')+dot(210,44,26,'white')+dot(212,147,26,'white')+
        p('M82 43H105M235 43H256M83 151H104L125 123 146 110M236 147H259','none','#7394B6',1.9)+
        light(129,45,.87)+lock(210,43,.85)+calendar(212,146,.87)+
        text(49,35,'无形性',16,teal,700)+text(49,58,'如作品内容',14.5,ink,500)+
        text(292,35,'专有性',16,brown,700)+text(292,58,'可依法排他',14.5,ink,500)+
        text(49,143,'地域性',16,darkBlue,700)+text(49,166,'在哪儿保护',14.5,ink,500)+
        text(292,139,'时间性',16,rust,700)+text(292,162,'能保护多久',14.5,ink,500)+
        twinkle(167,32,.8)+twinkle(146,165,.83))
    },
    'file-g8-3':{
      brief:'逛店时，商标让你认出谁家的货，方便你比较和选择。它也促使商家保证商品和服务质量、维护商誉，让市场竞争更有序。',
      alt:'小店招牌、货架商品与顾客的购物袋印有同一颗星，分别说明商标标明来源、维护质量与商誉、帮助选择并维护市场竞争秩序。',
      svg:card(185,'#FFF7E6',
        box(8,9,102,167,'#FFFDF8',11)+box(119,9,102,167,'#FFFDF8',11)+box(230,9,102,167,'#FFFDF8',11)+
        dot(59,65,42,sky)+dot(170,65,42,cream)+dot(281,65,42,mint)+
        shop(59,65)+
        at(170,67,
          box(-36,-37,72,72,'#FFE5B7',4,ink,1.8)+box(-32,-33,64,64,paper,2)+
          product(-22,-18,'#F7AD79')+product(0,-18,'#FFCC5A',true)+product(22,-18,'#99D9D7')+
          product(-22,16,'#F7AD79')+product(0,16,'#FFCC5A',true)+product(22,16,'#99D9D7')+
          box(-39,-4,78,6,'#EDA959',1.5,ink,1.5)+box(-39,30,78,6,'#EDA959',1.5,ink,1.5)+tick(29,-34,1.43))+
        face(275,62,'#74A6F9',0,1.36)+at(298,88,p('M-10-8V-15A10 10 0 0 1 10-15V-8','none',ink,3)+p('M-17-11H17L21 17H-21Z','#FFCF65',ink,2)+emblem(0,3,.9),1,7)+
        twinkle(308,40,.9)+twinkle(316,56,.56)+
        text(59,135,'识别来源',15.5,teal,700)+text(59,158,'认出谁的货',14,ink,500)+
        text(170,135,'保证质量',15.5,brown,700)+text(170,158,'维护商誉',14,ink,500)+
        text(281,135,'便于选择',15.5,darkBlue,700)+text(281,158,'维护竞争秩序',14,ink,500))
    },
    'file-g8-4':{
      brief:'记这三部专门法律，可以把三种权利名称末尾的“权”换成“法”，就得到《商标法》《专利法》和《著作权法》。',
      alt:'商标权、专利权、著作权三项权利依次指向《商标法》《专利法》《著作权法》三部专门法律。',
      svg:card(185,'#EDF5FF',
        p('M0 158H340V164Q340 185 320 185H20Q0 185 0 164Z','#D7E5F7','none')+
        oval(228,159,95,6,'#C2DCF3')+
        books(228,115,'《著作权法》','#FFC26C','#EA9142',ink,false)+
        books(234,73,'《专利法》','#95BDF9','#608DE3',ink,true)+
        books(227,31,'《商标法》','#6AD0B5','#28A993',ink,false)+
        emblem(28,56,1.5)+light(28,99,.75)+drawing(28,140,.77)+
        text(77,61,'商标权',15.5,teal,700)+text(77,103,'专利权',15.5,darkBlue,700)+text(77,145,'著作权',15.5,brown,700)+
        arrow(109,56,134,56,teal,2.3)+arrow(109,98,140,98,darkBlue,2.3)+arrow(109,140,135,140,brown,2.3)+
        twinkle(303,18,1.15)+twinkle(285,13,.57,blue))
    }
  };

  const meeting=(x,y,decision=false)=>at(x,y,
    p('M-61 23V-19Q-61-33-48-33H48Q61-33 61-19V23Z',decision?'#D6E7FF':'#CFF2E7','none')+
    face(0,-17,decision?'#435F8C':'#3FB69E',2,.94)+face(-48,5,'#FFAA59',1,.92)+face(48,5,'#739FFE',0,.92)+
    p('M-34 9H34L64 32H-64Z','#F2BD82',ink,1.9)+box(-64,32,128,7,'#D89156',2,ink,1.85)+
    (decision?sealDoc(0,14,.69):at(0,21,p('M-15-9H15L20 9H-20Z',paper,ink,1.4)+p('M-8-4H8M-9 0H9','none','#8FA6BC',1.4)+p('M-13 5Q-7 1-8 5L-3 4M3 5Q7 1 8 6L13 4','none',teal,1.4)))+
    (decision?twinkle(16,-1,.75):tick(-43,-30,1.02)+tick(43,-30,1.02)));
  const chamber=(x,y)=>at(x,y,
    box(-48,-52,96,93,'#EBBE83',11,ink,2.1)+box(-40,-44,80,78,'#FFE8C3',5,ink,1.5)+
    face(0,-13,'#5078BC',2,1.04)+p('M-40 8H40V36H-40Z','#B86B48',ink,1.9)+
    box(-44,5,88,7,'#F0A968',3,ink)+box(-5,-1,10,5,sun,1.4,ink,1.1)+
    p('M-40-44L-19-31V28L-40 35ZM40-44L19-31V28L40 35Z','#5EAE9F',ink,2)+
    p('M-34-34L-25-28V20L-34 24ZM34-34L25-28V20L34 24Z','none','#B9E9DB',1.6)+
    dot(-23,-1,2.7,sun,ink,1.25)+dot(23,-1,2.7,sun,ink,1.25)+
    box(-56,35,112,9,'#76BDB1',3,ink,1.8)+
    lock(-27,31,.75)+award(26,28,.8));
  const arbitration={
    'file-g9-1':{
      brief:'两种方式都有第三方参与。调解靠双方自愿谈妥，协议一般没有仲裁裁决那样的强制执行力。有效仲裁裁决对双方有约束力。',
      alt:'调解时，第三方帮助双方达成自愿协议。仲裁时，仲裁庭作出对当事人有约束力的有效裁决。两种方式都有第三方参与。',
      svg:card(200,'#EAF4FA',
        text(170,25,'都有第三方参与，程序较灵活',15.5,ink,650)+
        box(8,37,158,154,'white',13)+box(174,37,158,154,'white',13)+
        meeting(87,89)+meeting(253,89,true)+
        text(87,151,'调解',17.5,teal,750)+text(87,175,'双方自愿协商',15.5,ink,500)+
        text(253,151,'仲裁',17.5,darkBlue,750)+text(253,175,'有效裁决有约束力',15.5,ink,500))
    },
    'file-g9-2':{
      brief:'仲裁凭有效协议，当事人可选仲裁机构、仲裁员、地点和程序规则，通常一裁终局。诉讼由法院依法管辖，可以依法上诉。',
      alt:'从机构、审理范围、裁决效力和自主权四方面比较仲裁与诉讼。仲裁由协议授权，诉讼依法管辖。',
      svg:card(204,'#EEF5FA',
        box(9,8,322,188,'white',12)+box(74,9,125,186,'#E1F6EE',11)+box(204,9,126,186,'#E6EFFF',11)+
        sealDoc(106,32,.78)+text(153,39,'仲裁',17,teal,700)+bank(235,32,.71)+text(282,39,'诉讼',17,darkBlue,700)+
        [55,89,123,157].map(y=>p(`M15 ${y}H325`,'none','#C1D6DA',1.1)).join('')+
        [['机构','仲裁机构','法院'],['范围','看有效仲裁协议','依法管辖'],['效力','通常一裁终局','可依法上诉'],['自主权','可选仲裁员等','依照法定程序']].map(([head,a,b],i)=>
          text(41,78+i*34,head,14.7,ink,650)+text(136,78+i*34,a,14.8,i===2?teal:ink,i===2?700:500)+text(267,78+i*34,b,14.8,i===2?darkBlue:ink,i===2?700:500)
        ).join(''))
    },
    'file-g9-3':{
      brief:'双方自愿选择仲裁，可请专业人士处理，程序灵活，解决争议比较快。尤其要记住保密性和一裁终局。',
      alt:'自愿、专业、灵活和快捷分列仲裁庭两侧。下方用锁和勋章突出保密性及一裁终局这两个高频考点。',
      svg:card(193,'#E8F6F1',
        dot(170,75,67,'#D2EDE4')+p('M91 40H107L127 62M91 94H107L124 81M249 40H233L213 62M249 94H233L216 81','none','#55A99B',2.1)+
        [13,246].map(x=>box(x,23,81,34,'white',14)+box(x,77,81,34,'white',14)).join('')+
        text(54,46,'自愿性',16,teal,650)+text(54,100,'灵活性',16,teal,650)+text(286,46,'专业性',16,teal,650)+text(286,100,'快捷性',16,teal,650)+
        chamber(170,71)+twinkle(112,20,.9)+twinkle(230,112,.8)+
        p('M142 119L118 143M198 119L222 143','none','#B66A1D',2.2)+
        box(10,141,320,42,'#FFE9B2',14,'#E6BB6D',1.2)+text(47,168,'高频',15.8,brown,650)+
        p('M79 151V173','none','#DCAB64',1.6)+text(131,168,'保密性',16.6,ink,750)+text(185,168,'＋',16,brown,700)+text(252,168,'一裁终局',16.6,ink,750))
    },
    'file-g9-4':{
      brief:'有效仲裁裁决必须履行。一方不履行，另一方可依法申请法院执行。只有符合法定情形，法院才可能撤销裁决或不予执行。',
      alt:'有效裁决约束双方。履行时按裁决办，一方不履行时另一方可申请法院执行。撤销或不予执行须有法定事由。',
      svg:card(204,'#EFF4FF',
        box(74,8,192,44,'white',16)+sealDoc(100,29,.74)+text(184,36,'有效仲裁裁决',17,ink,700)+
        p('M170 52V62M77 62H242','none','#647CA5',2)+arrow(77,62,77,75,teal,2.35)+arrow(242,62,242,75,rust,2.35)+
        box(9,79,137,78,'#D9F4EB',12)+text(77.5,102,'按裁决履行',15.8,teal,700)+coins(71,130,1.08)+tick(93,136,.98)+
        box(154,79,177,78,'#FFE9DE',12)+text(242,102,'一方不履行',15.8,rust,700)+bank(182,129,.75,'#D9745E')+
        text(263,124,'另一方可依法',14.6,ink,550)+text(263,145,'申请法院执行',14.6,ink,550)+
        box(10,165,320,30,'white',13)+text(170,186,'撤销或不予执行须有法定事由',15.2,darkBlue,650))
    }
  };
  return {...bills,...property,...arbitration};
})();

