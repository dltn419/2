import { AVATARS, CAREERS } from './content.mjs';
import { SCHOOLS } from './life.mjs';

// Visual families only. Promotions inherit their original trade unless the work changes.
const roles = {};
function register(ids, place, room, outfit, color, prop = '') {
  for (const id of ids.split(' ')) roles[id] = { place, room, outfit, color, prop };
}
register('crew shop', '상점', 'shop', 'apron', '#34816e', 'box');
register('cleaner', '시설 관리실', 'workshop', 'cap', '#468a9a', 'spray');
register('restaurant', '레스토랑', 'kitchen', 'apron', '#ad5246', 'cup');
register('delivery freightDriver', '물류 센터', 'warehouse', 'cap', '#395d91', 'box');
register('staff hr marketing sales realtor accountant tax banker civil', '사무실', 'office', 'suit', '#354966', 'folder');
register('factory tech mechanic electrician construction mechanicalEngineer architect', '작업장', 'workshop', 'helmet', '#426a83', 'wrench');
register('care counselor', '상담실', 'home', 'knit', '#71885c', 'book');
register('farmer livestock', '농장', 'farm', 'straw', '#527f62', 'sprout');
register('studio designer webtoon productDesigner', '작업실', 'art', 'apron', '#596395', 'palette');
register('cook baker', '주방', 'kitchen', 'chef', '#fff9ec', 'ladle');
register('caregiver nurse physicalTherapist schoolNurse', '간호실', 'clinic', 'scrubs', '#53a69e', 'chart');
register('creator producer photographer', '촬영 스튜디오', 'studio', 'hood', '#8063ac', 'camera');
register('teacher universityProfessor', '교실', 'classroom', 'knit', '#ad643b', 'book');
register('athlete coach fitnessTrainer', '운동장', 'sports', 'sport', '#cd5144', 'ball');
register('lab bio chip', '연구실', 'lab', 'coat', '#f0fbff', 'flask');
register('developer gameDeveloper', '개발실', 'code', 'hood', '#4261a3', 'laptop');
register('doctor dentist', '진료실', 'clinic', 'doctor', '#fcfcff', 'chart');
register('pharmacist', '약국', 'clinic', 'coat', '#fafbff', 'flask');
register('cafe', '카페', 'shop', 'apron', '#326053', 'cup');
register('hairdresser', '미용실', 'studio', 'apron', '#463f51', 'comb');
register('hotel busDriver police prisonOfficer', '근무지', 'city', 'uniform', '#30456c', 'badge');
register('militaryNco militaryOfficer', '부대', 'camp', 'uniform', '#57684c', 'badge');
register('firefighter', '소방서', 'warehouse', 'helmet', '#be4432', 'badge');
register('idol singer actor', '공연장', 'stage', 'star', '#87539c', 'mic');
// Distinguish jobs that share facilities.
Object.assign(roles.banker, {color:'#246758', prop:'laptop'});
Object.assign(roles.accountant, {color:'#56516e', prop:'laptop'});
Object.assign(roles.tax, {color:'#504553', prop:'book'});
Object.assign(roles.sales, {color:'#855344', prop:'box'});
Object.assign(roles.realtor, {color:'#525c49', prop:'chart'});
Object.assign(roles.civil, {color:'#476789', prop:'book'});
Object.assign(roles.hr, {color:'#56516e', prop:'chart'});
Object.assign(roles.marketing, {color:'#784e65', prop:'laptop'});
Object.assign(roles.electrician, {color:'#dd873e'});
Object.assign(roles.architect, {color:'#697069', prop:'folder'});
Object.assign(roles.factory, {color:'#586498', prop:'box'});
Object.assign(roles.mechanic, {color:'#883e3a', outfit:'cap'});
Object.assign(roles.mechanicalEngineer, {color:'#395381', prop:'laptop'});
Object.assign(roles.tech, {color:'#3c705f'});
Object.assign(roles.livestock, {outfit:'cap', prop:'box'});
Object.assign(roles.chip, {prop:'laptop'});
Object.assign(roles.bio, {prop:'sprout'});
Object.assign(roles.baker, {prop:'cup'});
Object.assign(roles.shop, {color:'#8b513c', prop:'folder'});
Object.assign(roles.hotel, {room:'home', outfit:'suit'});
Object.assign(roles.actor, {outfit:'suit', prop:'book'});
Object.assign(roles.photographer, {color:'#37465a'});
Object.assign(roles.producer, {color:'#8b513c', prop:'chart'});
Object.assign(roles.webtoon, {prop:'laptop', room:'code'});
Object.assign(roles.designer, {color:'#d4744a'});
Object.assign(roles.coach, {color:'#305f9b', prop:'chart'});
Object.assign(roles.fitnessTrainer, {color:'#485268'});
Object.assign(roles.dentist, {outfit:'scrubs', color:'#5376a3'});
roles.artTherapist = {...roles.studio, room:'clinic'};
const art = (place, room, outfit = '', prop = '', color) => ({place, room, outfit, prop, color});
const hobbyProps = {
  원예:'sprout', 사진:'camera', '영상 제작':'camera', 그림:'palette', 노래:'mic',
  독서:'book', 역사:'book', 글쓰기:'book', 외국어:'book', '게임 개발':'laptop', 축구:'ball',
};
function walkingProp(life,path) {
  if (life.age >= 80 && (life.stats?.health ?? 0) < 50) return 'cane';
  const hobby = Object.values(path.hobbies ?? {}).filter(h=>hobbyProps[h.name])
    .sort((a,b)=>b.count-a.count)[0];
  return hobbyProps[hobby?.name] ?? 'cup';
}
export function appearance(life, path) {
  const age = life.age;
  if (life.end) return art('추억의 정원', 'sunset');
  if (path.militaryTraining) return roles.militaryNco;
  if (path.service?.status === 'serving') return path.service.kind === 'community'
    ? art('마을 복무', 'city', 'cap', 'folder') : roles.militaryNco;
  const walk = () => art(path.retired != null ? '은퇴 후 산책길' : '산책길', 'sunset', 'scarf', walkingProp(life,path));
  if (path.retired != null) return walk();
  if (age < 3) return art('아기방', 'nursery', 'baby');
  if (age < 7) return art('우리 동네', 'park', 'overalls', 'bear');
  if (path.idolSchool && age < 19) return art('공연예술학교', 'stage', 'star', 'mic');
  if (age < 13) return art('초등학교', 'classroom', 'pack', 'book');
  if (age < 16) return art('중학교', 'classroom', 'school', 'book', '#526c86');
  if (age < 19) {
    const name = SCHOOLS[path.school] || '진로 선택';
    switch (path.school) {
      case 'outside': return art(name, 'city', 'hood', 'folder');
      case 'vocational': return art(name, 'workshop', 'cap', 'wrench');
      case 'gifted': case 'science': return art(name, 'lab', 'school', 'flask', path.school === 'gifted' ? '#604c83' : '#316978');
      case 'arts': return art(name, 'art', 'school', 'palette', '#87485f');
      case 'idolArts': return art(name, 'stage', 'star', 'mic');
      default: return art(name, 'classroom', 'school', 'book', '#313d61');
    }
  }
  const program = path.program?.kind;
  if (program?.startsWith('academy')) return {...roles.militaryOfficer, place:'사관학교'};
  if (program === 'training') return {...roles.tech, place:'직업훈련'};
  if (program === 'caregiving') return {...roles.caregiver, place:'돌봄 교육'};
  if (['medicine','dentistry','nursing','pharmacy','physicalTherapy'].includes(program)) {
    return art('의료 실습실', 'clinic', 'coat', 'book', '#f8ffff');
  }
  if (program === 'teaching') return art('교육대', 'campus', 'knit', 'book');
  if (program) return program === 'graduate'
    ? art('대학원', 'code', 'knit', 'laptop') : art('캠퍼스', 'campus', 'hood', 'book');
  let id = life.career, rank = 0;
  while (CAREERS[id]?.promotionFrom && !roles[id]) {
    id = CAREERS[id].promotionFrom;
    rank++;
  }
  if (!roles[id]) return age >= 65 ? walk() : art('우리 동네', 'city', 'hood');
  return { ...roles[id], rank, place: CAREERS[life.career].title, trade:id };
}

const ink = '#392e38', milk = '#fffaf0', gold = '#ffca58';
const p = (d, fill='none', stroke=ink, width=2) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const oval = (x,y,rx,ry,c,stroke='none') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}"/>`;
const rect = (x,y,w,h,c,r=2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const props = {
  book: rect(0,0,20,25,'#9f4036')+rect(2,2,18,20,milk)+rect(0,0,18,21,'#dc6349')+rect(4,5,11,4,milk),
  chart: rect(0,0,21,26,'#568293')+rect(2,3,17,21,milk)+rect(6,-1,9,5,'#92b8c6')+p('M10 8v8m-4-4h8','none','#d8585a',3),
  flask: p('M6 0h10v3h-2v7l7 12q1 4-4 4H4q-5 0-3-5l7-11V3H6Z','#f2ffff')+p('M7 15h7l4 8H3Z','#26b9b1','none')+oval(10,19,2,2,milk),
  cup: rect(10,4,12,11,milk,5)+rect(12,6,7,7,ink)+rect(0,2,17,18,milk,5)+oval(8,4,7,2,'#805236')+p('M6 -2q-4-4 0-8m5 8q-3-3 0-6','none',milk),
  mic: p('M7 1l4 23','none',ink,7)+oval(6,1,8,9,'#4a495e',ink)+p('M0 2l12-2','none','#bfa8dc'),
  laptop: rect(-7,0,32,21,'#3a495d')+rect(-6,0,30,18,'#adbdd0')+oval(9,9,3,3,milk),
  camera: rect(-4,1,28,19,ink,4)+rect(3,-3,12,6,ink)+oval(10,11,8,8,'#a9bfc9')+oval(10,11,6,6,'#24324a')+oval(8,9,2,2,milk),
  box: rect(-3,0,28,23,'#ad6c3f')+rect(-3,0,27,20,'#edb56c')+rect(7,0,6,10,'#ffe4ac'),
  sprout: p('M10 11V-2Q-3-2-1-12Q10-13 10-4Q12-14 22-12Q22-2 10-2','#78bb56','#386747')+p('M0 6h21l-3 16H3Z','#da744b'),
  ball: oval(10,10,14,14,'#f68a44',ink)+p('M-3 10h26M10-4v28M1 0q10 10 0 20M19 0q-10 10 0 20'),
  wrench: p('M10 1v24','none','#34455a',8)+p('M10 1v22','none','#b2c4d1',5)+p('M3-9v8q7 9 14 0v-8','none','#a6bac4',5),
  ladle: p('M10 0v23','none',ink,5)+oval(10,-3,8,10,'#bcccd1',ink)+oval(8,-5,3,5,milk),
  folder: rect(-2,0,12,8,gold)+rect(-2,4,26,19,'#d58e38')+rect(0,5,24,15,gold)+rect(3,8,11,3,milk),
  palette: oval(9,9,14,12,'#ffdfaf',ink)+[gold,'#d45b4b','#4c97bd','#509458'].map((c,i)=>oval(i*6,9-5*Math.sin(i),2.8,3,c)).join(''),
  cane: p('M0 10Q0 0 8 0T16 10V54','none','#684632',5),
  comb: rect(6,-5,5,30,ink)+Array.from({length:6},(_,i)=>rect(0,i*3-5,9,1.6,ink)).join(''),
  spray: rect(1,5,15,19,'#88e4ed')+rect(5,-2,8,10,milk)+rect(5,-3,15,6,'#da7050'),
  bear: oval(3,0,5,5,'#ae6d43')+oval(17,0,5,5,'#ae6d43')+oval(10,15,9,10,'#b87143')+oval(10,7,11,9,'#e7a468')+oval(6,6,1,2,ink)+oval(14,6,1,2,ink)+oval(10,10,3,2,milk),
};

function headwear(style, color) {
  if (style==='chef') return p('M20 29L17 18C1 11 20-4 30 4Q40-6 52 4C70-2 77 15 64 19L61 29Z',milk)+p('M30 22l-2-9m20 8 3-9','none','#e3d9cb',3);
  if (style==='straw') return oval(40,25,39,9,'#cb8c3a',ink)+p('M11 21Q18-15 57 3Q66 9 69 21Z',gold)+p('M16 16Q40 9 64 16','none','#c96938',5);
  if (style==='helmet') return p('M7 28Q9-2 40 0Q71-2 73 28Z',gold)+rect(35,0,10,23,'#ffde81')+rect(3,22,74,7,'#df9026',4);
  if (['cap','uniform'].includes(style)) return p('M8 26Q10-2 40 0Q70 0 72 26Z',color)+p('M8 23Q39 17 72 23Q63 37 8 23',ink)+oval(40,14,6,6,gold);
  return '';
}

export function portrait(index, sex, age=22, look={}, mini=false) {
  const {skin,hair,shirt} = AVATARS[index] ?? AVATARS[0];
  const {outfit:s, color=shirt, prop, rank=0} = look;
  const baby=age<3, long=sex==='female'&&!baby;
  const grey=Math.min(1,Math.max(0,(age-42)/37));
  const locks=grey ? `color-mix(in srgb, ${hair}, #e1dcd4 ${grey*100}%)` : hair;
  const scale=mini ? 1 : Math.min(1,.53+age*.025) - Math.max(0,age-70)*.003;
  const top=132-57*scale;
  const suit=['school','suit','doctor','knit','coat'].includes(s);
  const bib=['apron','overalls','straw'].includes(s);
  const glasses=age>=58 || s==='coat' || look.trade==='teacher';
  const fringe=[
    'M10 51Q2 12 35 9Q67 4 70 47L62 40Q45 36 39 22Q32 38 14 40Z',
    'M10 51Q0 14 33 8Q68 4 70 49L60 39L53 29L51 39L36 38L34 29L30 39L14 40Z',
    'M9 51Q1 30 12 21L6 19L22 14L20 6L34 10Q67 1 71 47L57 35L55 40L47 31Q35 39 14 41Z'
  ][index%3] || '';
  const backHair = p(long?'M6 80Q1 64 6 33C8-4 73-5 74 35Q73 69 79 78Q54 89 40 78Q16 89 6 80Z':'M10 55Q-1 34 12 18Q38-7 65 15Q82 32 69 56Z',locks);
  const face = `
    ${mini ? backHair : ''}
    ${[11,69].map(x=>oval(x,53,7,8,skin,ink)).join('')}
    ${p('M11 44Q11 16 40 17Q69 16 69 46V54C69 83 11 83 11 54Z',skin)}
    ${p('M13 52Q16 73 43 72Q66 69 68 53C67 84 10 81 13 52Z','#a8563a55','none')}
    ${p('M13 48Q23 45 38 33Q55 46 67 45V30H14Z','#a8563a40','none')}
    ${p(baby?'M10 46Q4 14 34 8Q64 4 70 44Q58 25 43 25Q54 35 39 38Q42 30 32 26Q18 30 10 46Z':fringe,locks)}
    ${p('M17 25Q22 17 31 16M37 14l4-1M54 19l5 4','none','#ffffff32',4)}
    ${baby&&sex==="female"?p("M54 19l9 7m-12-4 9 7","none",gold,3):""}
    ${long?p('M10 40L15 36L14 61Q8 56 10 40M70 40L65 36L66 61Q72 56 70 40',locks)+p('M56 27l7 6m-10-3 7 6','none',gold,2.5):''}
    ${[26,54].map(x=>`<g transform="translate(${x} 51)">
      ${oval(x<40?-5:5,7,6,3,'#ef746985')}
      ${p('M-5 -9q4-3 9-1','none',hair,1.7)}
      <g class="life-eyes">${age===0 ? p('M-5 0q5 5 10 0','none',ink,2.5) : oval(0,0,4.2,6,ink)+oval(-1,-2,1.6,1.9,milk)+oval(1,3,1.5,1,'#986449')}</g>
      ${glasses?oval(0,1,10,9,'#ffffff13',ink):''}
      ${age>65?p('M-4 12l6 1','none','#9d614a',1):''}</g>`).join('')}
    ${age>=72?p('M14 37l-1 14m53-14 1 14','none','#f7eee0',3)+p('M30 64l-1 3m21-3 1 3','none','#ac7058',1.4):''}
    ${glasses?p('M36 51q4-3 8 0'):''}
    ${p('M35 62Q40 68 45 62','none','#773e38',2.2)}
    ${headwear(s,color)}`;
  return `<pixel-art class="life-figure" ${mini?"mini":""} aria-hidden="true"><svg preserveAspectRatio="xMidYMax meet" viewBox="${mini?'0 0 80 83':'-6 -5 92 146'}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
    ${mini?face:`
    <g transform="translate(0 ${top-75})"><g class="life-head">${backHair}</g></g>
    ${oval(40,133,34,5,'#312c4d38')}
    ${age===0 ? p('M11 98Q40 74 69 98L63 120C57 140 23 140 17 120Z','#9cded8')+
      p('M12 99Q33 113 60 122L68 99Z','#4ca6a5')+
      p('M15 111L65 101L61 116L24 127Z',milk)+oval(40,113,5,5,gold,ink) : `
    <g transform="translate(0 132) scale(${.72+.28*scale} ${scale}) translate(${(1/(.72+.28*scale)-1)*40} -132)">
    ${p('M21 103H59L57 129H43L40 113L37 129H23Z','#38435c')}
    ${[19,42].map(x=>rect(x,123,19,10,ink,5)+rect(x,127,19,4,milk)).join('')}
    ${s==='pack'?rect(9,75,62,33,'#df673c',9):''}
    ${p('M19 109L20 93L16 104L5 100Q10 68 31 68H49Q70 68 75 100L64 104L60 93L61 109Z',bib?milk:color)}
    ${p('M21 103Q43 109 59 98V108H21ZM16 86L16 100L8 98ZM60 85L67 102L62 101Z','#31295326','none')}
    ${bib?p('M24 72L30 71V83H50V71L56 72L59 109H21Z',color)+rect(30,91,20,11,'#ffffff42'):''}
    ${suit?p('M26 71L40 98L54 71Z',milk)+p('M36 75H44L42 79L44 88L40 95L36 88L38 79Z',s==='school'?'#ad3841':'#437b96','none'):''}
    ${s==='scrubs'?p('M27 72L40 86L53 72',milk)+rect(24,88,14,11,milk)+p('M31 90v7m-3-3h6','none','#d95654',2.5):''}
    ${s==='scarf'?p('M26 77L21 101L32 104L37 79Z','#bb4746')+p('M17 72Q40 82 63 72L60 81Q40 91 20 81Z','#e96150')+p('M23 96l9 2m-8-7 9 2','none',gold):''}
    ${s==='doctor'?p('M24 74V88Q30 99 35 88V81M53 74L57 93','none','#344358',3)+oval(56,94,5,5,'#8cc4cf',ink):''}
    ${s==='hood'?p('M20 72Q40 94 60 72M35 82V95M45 82V91','none',milk,3):''}
    ${s==='pack'?p('M23 75L26 102M57 75L54 102','none',gold,6):''}
    ${s==='chef'?p('M23 74L40 89L57 74','#d84c39')+oval(36,96,2,2,ink)+oval(44,96,2,2,ink):''}
    ${s==='sport'?p('M27 74L40 83L53 74M36 90H44L39 102','none',milk,4):''}
    ${s==='star'||baby?p('M40 81L44 89L53 90L46 96L47 105L40 101L32 105L34 96L27 90L36 89Z',gold):''}
    ${s==='uniform'||s==='helmet'?rect(20,98,40,5,ink)+rect(36,98,8,5,gold)+rect(24,82,11,8,gold):''}
    ${rank?oval(26,82,5,5,gold,ink)+oval(25,81,2,2,milk)+Array.from({length:Math.min(4,rank)},(_,i)=>rect(9+i,94-4*i,9,2,gold)).join(''):''}
    ${oval(11,104,6,7,skin,ink)}
    <g transform="translate(57 80) rotate(${prop==='cane'?0:10} 10 12)">${props[prop]||''}</g>
    ${oval(prop?61:69,104,6.5,6.5,skin,ink)}
    </g>`}
    <g transform="translate(0 ${top-75})"><g class="life-head">${face}</g></g>`}
  </svg></pixel-art>`;
}

const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
const at = (x,y,art,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const tree = (x,y,c) => at(x,y,rect(-4,-40,8,45,'#915d48')+oval(0,-54,31,38,c)+oval(-15,-58,20,24,'#ffffff22')+p('M0-20v-23m0 15-10-10','none','#915d48',4));
const books = repeat(9,i=>rect(i*8,4*(i%3),7,26-4*(i%3),['#578995','#de825a','#efbb5c','#9eb773'][i%4],1));
const stand = rect(0,0,91,46,'#a56549')+rect(3,4,85,32,'#cd9164')+rect(-4,-5,99,9,'#ffda9a');
const screen = rect(0,0,86,55,'#48536a',5)+rect(4,4,78,46,'#263854')+rect(39,54,8,9,'#48536a')+rect(25,60,36,4,'#48536a');
function furniture(room) {
  switch(room) {
    case 'clinic': return rect(0,0,85,106,'#81bdbd')+rect(4,4,77,96,'#f2fffa')+repeat(3,j=>at(8,10+j*29,repeat(5,i=>rect(14*i,4,10,16,i%2?'#81bdc6':'#f2ae79')+rect(14*i,0,10,5,'#667e90'))+rect(-4,21,77,3,'#98c6cc')))+p('M42-30v25m-12-13h24','none','#db665b',8);
    case 'code': case 'office': return at(0,63,stand)+screen+(room==='code'?repeat(7,i=>rect(10+i%3*7,9+5*i,17+(i*7)%29,3,['#ee927e','#8be1c3',gold][i%3])):rect(4,4,78,46,'#f8f3df')+repeat(6,i=>rect(i*11+10,35-4*i,7,9+4*i,i%2?'#5b9d9b':'#ed9361')));
    case 'kitchen': return rect(0,37,94,66,'#687384')+rect(7,55,80,38,'#34394d')+repeat(4,i=>oval(12+i*19,45,4,4,milk))+rect(9,14,52,23,'#9bb6c0',8)+rect(4,10,62,6,'#627585')+rect(29,4,13,7,'#627585');
    case 'shop': return at(0,61,stand)+rect(0,0,91,62,'#ffe7b7')+repeat(3,i=>at(8+i*28,22,props.cup,1.1))+repeat(6,i=>rect(i*16-3,-18,16,26,i%2?milk:'#dc6650',6));
    case 'workshop': case 'warehouse': return at(0,63,stand)+rect(0,-5,90,61,'#8d7768')+repeat(5,i=>repeat(8,j=>oval(8+j*10,3+i*11,1.6,1.6,'#59493f')))+(room==='warehouse'?at(9,14,props.box,2)+at(57,29,props.box,1.4):at(5,12,props.wrench,1.7)+at(49,12,props.wrench,1.3));
    case 'studio': return p('M41 37L11 104M41 37L72 104M41 37V105','none','#41475b',5)+at(10,0,props.camera,3);
    case 'art': return p('M46-17L10 105M46-17L78 105','none','#a66b45',7)+rect(4,0,82,73,milk)+rect(9,5,72,62,'#9cd4dc')+oval(59,21,10,10,gold)+p('M9 55L34 22L60 54L81 39V67H9Z','#5b9580','none')+rect(-2,72,96,6,'#a66b45');
    case 'nursery': return at(0,60,stand)+at(8,6,props.bear,2.4)+rect(61,36,23,20,gold)+rect(61,14,23,20,'#83b7c3');
    default: return rect(-5,0,90,106,'#a96b4c')+repeat(3,i=>rect(0,5+i*33,80,29,'#795341')+at(4,8+i*33,books));
  }
}
export function landscape({room}) {
  if (room==='lab'||room==='classroom') return `<img src="/art/${room}.webp" alt="" width="384" height="216">`;
  const dusk=room==='sunset', stage=room==='stage';
  const outside=['city','sports','farm','park','sunset','camp','campus'].includes(room);
  const sky = rect(-260,0,880,200,'url(#life-sky)')+oval(257,42,23,23,'#fff4b7')+
    repeat(6,i=>at(i*123-170,27+17*(i%3),oval(0,0,33,8,'#fff9eb')+oval(-6,-7,17,11,'#fff9eb')))+
    repeat(9,i=>oval(i*110-260,150,111,55+(i%3)*13,dusk?'#ba8185':'#90bdac'));
  const buildings = repeat(12,i=>at(i*62-190,49+(i*17)%42,rect(0,0,56,103,i%2?'#bad2d6':'#a1bec9')+repeat(12,j=>rect(7+j%3*16,10+Math.floor(j/3)*18,10,12,'#e8f2e8'))));
  const ground = rect(-260,142,880,65,dusk?'#d99a64':'#9bc66c')+p('M-250 176Q90 133 620 172V200H-250Z',dusk?'#ffcf91':'#f4d899','none');
  const school = rect(72,68,216,74,'#cd7a59')+repeat(12,i=>rect(81+i%6*34,77+32*Math.floor(i/6),23,24,'#f9e9c9')+rect(84+i%6*34,79+32*Math.floor(i/6),17,19,'#6e9eab'))+rect(65,62,230,7,'#645267')+p('M142 66L180 32L218 66Z','#ffe6b5','#645267',5)+oval(180,53,8,8,milk);
  const scenery = sky+(room==='city'?buildings:'')+ground+
    (room==='campus'?school:'')+
    (room==='farm'?rect(207,87,87,56,'#bb5841')+p('M197 90L249 47L304 90Z','#735061','none')+rect(238,104,30,39,milk):'')+
    (room==='sports'?rect(-260,141,880,59,'#78bd80')+p('M218 151V86H321V151M-260 171H620','none',milk,5)+repeat(9,i=>rect(224+i*11,88,1,61,milk)):'')+
    [14,72,303,356].map((x,i)=>tree(x,151-i%2*15,dusk?['#d45e47','#f49542'][i%2]:['#448970','#70ac66'][i%2])).join('')+
    repeat(25,i=>oval(i*19-48,149+(i*11)%48,4,1.5,'#ffedb5'));
  const indoor = rect(-260,0,880,200,room==='clinic'?'#c0e5df':room==='code'?'#9daec9':'#f1d9ad')+
    rect(-260,114,880,38,'#bf8d69')+rect(-260,110,880,6,'#99674e')+
    rect(-260,151,880,60,'#e9b87f')+repeat(4,i=>rect(-260,153+13*i,880,2,'#cf986c'))+
    rect(7,10,112,92,milk)+rect(12,15,102,81,'url(#life-sky)')+oval(44,44,13,13,'#fff3ae')+oval(66,96,53,20,'#82b99c')+
    rect(60,14,5,85,milk)+rect(11,54,104,4,milk)+rect(1,97,122,7,'#aa7959')+
    p('M12 14h85l-127 175h-95Z','#fff9cb40','none')+at(42,109,props.sprout,2.4)+at(236,50,furniture(room));
  const concert=rect(-260,0,880,200,'#362957')+repeat(7,i=>p(`M${i*78-37} 0l-64 177h128Z`,i%2?'#f995d838':'#85dcff36','none'))+repeat(25,i=>oval(i*17,(i*31)%142,2,2,milk))+rect(-260,156,880,44,'#725687')+rect(-260,166,880,3,'#ffd6eb');
  return `<pixel-art class="life-world" aria-hidden="true"><svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs><linearGradient id="life-sky" x2="0" y2="1"><stop stop-color="${dusk?'#e88a80':'#87cee8'}"/><stop offset="1" stop-color="${dusk?'#ffdc92':'#fff9d8'}"/></linearGradient></defs>
    ${stage?concert:outside?scenery:indoor}</svg></pixel-art>`;
}
