import { AVATARS, CAREERS } from './content.mjs';
import { appearance } from './portrait.mjs';
import { peopleView } from './relationships.mjs';

// Both the recap and the printable card use the same small, synchronous pixel
// drawing. Only the props visible at the chosen age are sent to the element.
const homes = { own: '내 집', lease: '전셋집', shared: '공유 주택', rent: '월세집' };
const hobbyArt = {
  기타:'guitar', 피아노:'keyboard', 노래:'music', 작곡:'music', 그림:'picture', 사진:'camera',
  공예:'vase', 도예:'vase', 축구:'ball', 수영:'medal', 달리기:'shoe', 등산:'mountain',
  독서:'books', 역사:'scroll', 과학:'flask', 외국어:'globe', 요리:'pot', 원예:'plant',
  여행:'case', 낚시:'fish', 글쓰기:'ink', '영상 제작':'camera', '게임 개발':'game', 바둑:'board',
};
const ink = '#423746', milk = '#fff5d5', peach = '#f9b978', gold = '#ffc358';
const validAvatar = index => Number.isInteger(index) && AVATARS[index] ? index : 0;
function sceneFor(life, options = {}) {
  const p = life.path ?? {};
  const {age = life.age ?? 0, title = ''} = options;
  const avatar = validAvatar(options.avatar ?? life.avatar);
  const career = options.career === undefined && age >= (p.firstJobAge ?? life.age) ? life.career : options.career;
  const inferred = age < 3 ? 'newborn' : age < 19 ? 'child' :
    p.retired != null && age >= p.retired ? 'retire' : career ? 'work' : 'home';
  const kind = options.kind==='child' && age<3 ? 'newborn' : options.kind || inferred;
  const married = p.married != null && age >= p.married && age < (p.romance?.deceasedAt ?? Infinity);
  const family = [];
  const people = peopleView({age,path:p,generation:life.generation});
  if (married) family.push({age:age + (p.romance?.ageOffset ?? 0), avatar:(avatar+3)%6, female:p.sex !== 'female'});
  for (const [i,born] of (p.children ?? []).entries()) {
    if (age >= born) family.push({age:age-born, avatar:(avatar+1+3*i)%6, female:people.find(person=>person.id==='child'+i)?.sex==='female'});
  }
  const hobbies = Object.values(p.hobbies ?? {}).filter(h => h.start <= age)
    .sort((a,b) => b.count-a.count || a.start-b.start);
  const items = [...new Set(hobbies.map(h => hobbyArt[h.name]).filter(Boolean))];
  if (Object.values(p.workStories ?? {}).some(j=>j.record && j.at<=age) ||
      life.history?.some(h=>h.achievement && h.decisionAge<=age)) items.unshift('prize');
  if (p.legacy || p.inheritance) items.push('case');
  if (married || family.length) items.unshift('photo');
  if (!items.length) items.push(age < 7 ? 'bear' : age < 19 ? 'books' : 'plant');
  const home = (kind==='home'||kind==='family') && p.home?.at <= age && homes[p.home.kind] ? p.home.kind : '';
  const visual = kind === 'work' && CAREERS[career] ? appearance({ age: Math.max(19,age), career }, {})
    : kind==='child' && age < 19 ? appearance({age}, {school:p.school,idolSchool:p.idolSchool}) : {};
  return { age, avatar, kind, female:p.sex==='female', family, home, items:items.slice(0,6),
    room: visual.room, color: visual.color, style: visual.outfit, prop: visual.prop, rank: visual.rank,
    featured: Object.entries(hobbyArt).find(([key])=>title.includes(key))?.[1] };
}

const cache = new Map();
function sceneCanvas(scene) {
  const key = JSON.stringify(scene);
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 120;
  draw(canvas.getContext('2d'), scene);
  if (cache.size >= 36) cache.delete(cache.keys().next().value);
  cache.set(key,canvas);
  return canvas;
}
export function paintMemory(ctx, life, options = {}, x=0, y=0, width=240, height=120) {
  const scene = sceneFor(life,options);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (typeof document === 'undefined') {
    ctx.translate(x,y);
    ctx.scale(width/240,height/120);
    ctx.beginPath();
    ctx.rect(0,0,240,120);
    ctx.clip();
    draw(ctx,scene);
  } else {
    const scale = Math.max(width/240,height/120);
    const w = width / scale, h = height / scale;
    ctx.drawImage(sceneCanvas(scene),(240-w)/2,(120-h)*0.6,w,h,x,y,width,height);
  }
  ctx.restore();
}
if (typeof customElements !== 'undefined' && !customElements.get('memory-picture')) {
  customElements.define('memory-picture',class extends HTMLElement {
    connectedCallback() {
      const scene = JSON.parse(decodeURIComponent(this.dataset.scene));
      const original = sceneCanvas(scene);
      const copy = original.cloneNode();
      const ctx = copy.getContext('2d');
      ctx.drawImage(original,0,0);
      this.replaceChildren(copy);
      // Animate only the current slide. Never mutate the cached still used
      // in the recap, printable card, or another view of the same memory.
      if (!this.closest('.life-album.screening')) return;
      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      if (motion.matches) return;
      let tick = 0;
      this.timer = setInterval(()=>{
        if (motion.matches || !this.closest('.life-album.screening')) {
          clearInterval(this.timer);
          ctx.drawImage(original,0,0);
          return;
        }
        if (!document.hidden) draw(ctx,scene,++tick);
      },145);
    }
    disconnectedCallback() {
      clearInterval(this.timer);
    }
  });
}
const picture = scene => '<memory-picture aria-hidden="true" data-scene="' +
  encodeURIComponent(JSON.stringify(scene)) + '"></memory-picture>';
export function memoryView(life, options) {
  return picture(sceneFor(life, options));
}
// Draw only the scenery during play. The animated, full-size character cast
// is layered above it by the village view, including each relative's outfit.
export function stageView(life, look, mode) {
  const { room, prop, rank } = look;
  if (['classroom','lab','campus','camp'].includes(room)) return '';
  const kind = mode==='spirit' ? 'spirit' : life.end ? 'farewell' :
    room==='sunset' ? 'retire' : room==='nursery' ? 'newborn' : room==='park' ? 'child' : 'work';
  return picture({kind,room,prop,rank,background:true,age:kind==='newborn'?0:kind==='child'?4:25,
    home:'',items:kind==='newborn'?['bear','books','ball']:['plant']});
}
export function keepsakeView(life, avatar) {
  const scene = sceneFor(life, { kind:'home', avatar });
  const label = homes[scene.home] ?? (life.age < 3 ? '아기방' : '나의 방');
  return '<figure class="keepsake-room">' + picture(scene) +
    '<figcaption>' + label + ' · ' + Number(scene.age) + '살의 풍경</figcaption></figure>';
}
function draw(ctx,scene,tick=0) {
  const box = (x,y,w,h,c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  const oval = (x,y,w,h,c) => {
    for(let j=-h;j<=h;j++) {
      const d=Math.round(w*Math.sqrt(1-j*j/((h+.25)*(h+.25))));
      box(x-d,y+j,2*d+1,1,c);
    }
  };
  const line = (x,y,u,v,c,size=1) => {
    const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
    for(let i=0;i<=n;i++) box(x+i*(u-x)/n,y+i*(v-y)/n,size,size,c);
  };
  const kit = {box,oval,line,tick};
  const {kind,age} = scene;
  const night = kind==='spirit';
  const outside = night || kind==='farewell' || kind==='retire' ||
    kind==='child' && age<7 || (kind==='work'||kind==='child') && ['city','camp','farm','sports'].includes(scene.room);
  if (outside) garden(kit,scene);
  else room(kit,scene);
  if (scene.background) return;
  const cast = [scene,...(kind==='family'||kind==='home' ? scene.family : [])];
  cast.forEach((person,i) => {
    const step = cast.length > 3 ? 32 : 37;
    const x=120 + (i-(cast.length-1)/2)*step;
    const y=105 + (i>1 ? 5:0);
    if (night || kind==='farewell') oval(x,y-31,24,35,'#ffedba29');
    personArt(kit,x,y,person,night,i);
  });
}

// Small, hand-pixelled objects that fit in a 13 × 12 shelf cell. Transparent
// columns use dots. All share the same palette as the portrait and interiors.
const palette = { K:ink, B:'#70434d', b:'#b97050', T:'#e49b62', P:peach,
  R:'#c3474a', r:'#f07657', W:milk, w:'#fffef2', G:gold, Y:'#ffe78e', g:'#8fcc6c',
  h:'#55945d', t:'#337166', L:'#9ad6db', A:'#509dae', D:'#43567a', N:'#2c3857', V:'#826588' };
const objects = {
  photo:['BBBBBBBBBBBBB','bWWWWWWWWWWWb','bWLLLLLLLLLWb','bWLKKLLbbbLWb','bWKPPKbbTPbWb','bWKPPLbPPPWWb','bWLrrKKKttLWb','bWRRRPPTThtWb','bWgggDDDAghWb','bWWWWWWWWWWWb','BBBBBBBBBBBBB'],
  prize:['...GGGGGGG','GGGYWYGGGGGGG','G..YWWYGGG..G','G..YWYGGGT..G','.GGGYGGGTGGG','....YGGT','.....GG','.....GT','....GGGG','...BKKKKB','..BBGGGTBB','..KKKKKKKK'],
  guitar:['........BB','.......bGb','......bbB','.....bbB','..GGGbB','..GgbGG','.GGKKGG','GGYKKGG','GYYGGGG','GGGtTGG','.TGGGT','..bbb'],
  keyboard:['NNNNNNNNNNNNN','NVNNNNNRRGNNN','NNNNNNNNNNNNN','NwNwNwwNwNwNN','NwNwNwwNwNwNN','NwwwwwwwwwwWN','NDWDWDWDWDWDN','NNNNNNNNNNNNN'],
  music:['..NNNNNNNNN','..NAALLLAAN','..NNDNNNNNN','..N.......N','..N.......N','..N.......N','..N.....NNN','NNN....NNNN','NNN....NNN','NN'],
  picture:['..BBBBBBBBBBB','..bLLLLLLYYLb','..bLwwLLYYYYb','..bLLLLDLYYLb','..bLLLDwwDLLb','..bLhDDAAAggb','..bDtttAghhhb','..bhttthhhttb','..BBBBBBBBBBB'],
  camera:['..R.KKKKK','NNNNDDDDDNNNN','DwwDDNNNNDDDN','NKKKNWWWWNKKK','NKKNDLDDDDNKK','NKKNDLNNVDNKK','NKKNDNNNVDNKK','NKKKNDVVVNKKK','DNNNNNNNNNNND'],
  vase:['....VVVVV','.....AAW','.....LLL','....AWLLA','...LWWLLAA','..LLWLLLLAA','..AYYYGGGAA','..AAAtAtAtt','..LLWLLLAAA','...LLLAAAt','....ttttt'],
  ball:['....KKKK','..KWWKKWWK','.KWWWKKWWWK','.KKWKKKKWKK','KWWWWKKWWWWK','KWWWWWWWWWWK','KWWWKKKKWWWK','KWWKKKKKKWWK','.KKLKKKKLKK','.KLLLKKLLLK','..KLLLLLLK','....KKKK'],
  medal:['.RRR....DDD','..rrR..DDA','...rrRDDD','....rrDD','....GGGG','...GYWWGG','..GYWGGGGT','..GYGYGGGT','..GGGYYGGT','..TGGGGGGT','...TTGGTT','....TTTT'],
  shoe:['..NNN','..DRRWW','..DrRWWW','..DrrRWGG','..DrrrWGGGG','..DWWWWWWWW','..NNNNNNNNN'],
  mountain:['.....AW','....AWWD','...AWWWWD','..ADWDDWDD','..ADDDDADD','gADDDgADgDDg','hggggghhgggh','tttttttttttt'],
  books:['.NNN...RRR','NLLN...RYR','NAAN.DDRTR','NAAN.DDRTR.GG','NAAN.WWRTR.GG','NWWN.WWRTR.WW','NAAN.DDRYR.TT','NAAN.DDRTR.TT','NttN.DDRBR.bb'],
  scroll:['..TTTTTTTTT','.TPYYYYYYGPb','.bTwwwwwwbPb','..TwwwWWWT','..TBbbbbbT','..TWwwWWWT','..TbbbTTWT','..TWWWWWWT','..RrrRrrRR','..TTTTYTTT'],
  flask:['...AAAAAA','....LWWA','....LWWA','....LWWA','...AWwwLA','...LwrrLL','..ALWWWWLA','.ALhhhhhhLA','.LgWggghhhA','ALgggghhhhhA','ALhhhhhhhhtA','.AAAAAAAAAA'],
  globe:['....BBBB','.BBBAhhABB','.BAAghhgABB','BALLAAhAAAA','BAggAAALhAA','BAghhhALhAA','BAAAhgAAAAA','.BAAhhAAABB','..BBBAABB','....BBB','.....B','...BBBBB'],
  pot:['.....KKK','..LLLLLLLLL','.NDDDDDDDDDN','NKKKKKKKKKKKN','..RrWrRRRRR','..RrWrRRRRR','..RrWrRRRRR','...RRRRRRR'],
  plant:['......ggg','...g.hhhg','.ggghhth...g','..ghhht..ggg','...hhttgghh','....htgttt','.g...tt','.ghh.tt','..ttttt','..rrrRRRRR','...rTRRRR','...RRRRRB'],
  case:['....BBBBB','....b...b','.BBBBBBBBBBB','BTPBTPTPTBTPB','BTBPTTTTTBTbB','BTBBTGYTTBTbB','BTBBTTTTTBTbB','BTBBTTTTTBTbB','BbbBbbbbbBbbB','.BBBBBBBBBBB'],
  fish:['....GGG','..ARrrrrrr..A','.ARrRrWKKrAA','AArrrrwwrrrrA','.AWwWWWWWWAA','..AWwwWWWA..A','....AAA'],
  ink:['..........ww','.........wGW','........wGGW','.......wwGW','......wwGW','.....wGGW','....WGWW','...NNNN','..NAAANN','.NAALLANN','.NNNNNNNN'],
  game:['..NNNNNNNNN','.NWWWWWWWLLN','.NWNNNNNNNLN','.WNNggghhNLN','.WNhhhthhNLN','.WNNNNNNNNLN','.WWWWWWWWLLN','.WWNWWWWRWLLN','.WNNNWWRWWLLN','.WWNWWWWWWLLN','.WLLLLLLLLLAN','..NNNNNNNNNN'],
  board:['.TTTTTTTTTTTB','.TPBPBPBPBPPB','.TTNTTTTTTTTB','.TPBBBBBWBPPB','.TTNTWTTTTTTB','.TPBBBBBBBPPB','.TTTTTTTTTTTB','.BBBBBBBBBBBB'],
  bear:['.bbb....bbb','bPPbBbbBbPPb','.bTTPPTTTbb','..TKTPTKTT','..TTWWWTTT','..bTWKWTTb','.bbTTTTTTbb','bTPbTTTTbPTb','bPPTWWWWTPPb','.bbTTTTTTbb','..TPPTTTPPT','..bbB..Bbb'],
};
function object({box},key,x,y,z=1) {
  const rows=objects[key]??objects.books;
  const width=Math.max(...rows.map(r=>r.length));
  const left=x-Math.floor(width*z/2);
  rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++) {
      const color=palette[row[i]];
      if(color) box(left+i*z,y+(j-rows.length)*z,z,z,color);
    }
  });
}
function flower({box},x,y,c) {
  box(x,y,1,4,'#457665');
  box(x-1,y,3,1,c); box(x,y-1,1,3,c); box(x,y,1,1,'#ffce61');
}
function cloud({box},x,y,c) {
  box(x,y,30,2,c); box(x+3,y-2,23,2,c); box(x+8,y-5,12,3,c); box(x+10,y-6,7,1,c);
}
function ridge({box},x,y,width,depth,c) {
  for(let i=0;i<width;i+=2) {
    const offset=3*Math.sin((i+x)*0.19)+8*Math.sin((i+x)*0.053);
    box(x+i,y+Math.round(offset),2,depth+12,c);
  }
}
function tree(k,x,y,h,colors) {
  const {box,line,oval}=k;
  const [dark,mid,light,dot]=colors;
  box(x-3,y-h,7,h,'#694047');
  box(x-3,y-h,2,h,'#bd6b53');
  line(x-2,y-h/2,x-15,y-h+2,'#694047',3);
  line(x,y-h*.6,x+13,y-h+1,'#694047',3);
  for(const [dx,dy,w] of [[-11,1,12],[7,2,14],[0,-7,17],[-11,-7,9],[10,-10,9],[-4,-16,10]]) {
    const a=x+dx,b=y-h+dy;
    oval(a,b,w,w-2,dark);
    oval(a,b-3,w-1,w-3,mid);
    oval(a-2,b-7,w-4,Math.max(3,w-8),light);
    for(let i=0;i<8;i++) box(a-w+2+(i*11)%Math.max(4,2*w-4),b-9+(i*i+dx+30)%10,2,1,i%2?light:dot);
  }
}
function garden(k,s) {
  const t=k.tick;
  const {box,oval,line}=k;
  const night=s.kind==='spirit', day=s.kind==='child'||s.kind==='work';
  const sky=night?['#302c57','#483e74','#685894','#9f7ba5','#d9979d']:
    day?['#6cc4dc','#7ed3e5','#9bdee8','#c6ede9','#f9f2ce']:
    ['#a786ac','#d88891','#ed9782','#ffb478','#ffdf94'];
  sky.forEach((c,i)=>box(0,i*13,240,14,c));
  const light=night?'#d8eafa':milk;
  if(night) {
    for(let i=0;i<61;i++) {
      const x=(47*i)%240,y=(i*i+9*i)%53;
      box(x,y,1,1,i%2?milk:'#94cbde');
      if(i%9===0) {box(x-1,y,3,1,milk);box(x,y-1,1,3,milk);}
    }
  } else {
    for(let i=0;i<7;i++) cloud(k,(i*43+Math.floor(t/3))%301-12,10+(i*13)%38,day?'#f9f8ed':'#ffceb6');
    for(let i=0;i<3;i++) {
      const x=124+9*i-Math.floor(t/2),y=21-(i%2)*5;
      const wing=y+((t+i)%5>2?3:0);
      line(x,wing,x+2,y+2,ink); line(x+2,y+2,x+4,wing,ink);
    }
  }
  if(!night) oval(169,33,22,22,'#fff9af42');
  oval(169,33,13,13,light);
  if(night) {
    for(let dy=-10;dy<=10;dy++) {
      const d = Math.round(Math.sqrt(102-dy*dy));
      box(173-d,29+dy,2*d+1,1,sky[Math.floor((29+dy)/13)]);
    }
  }
  ridge(k,0,55,240,24,day?'#83b699':night?'#534977':'#c27773');
  ridge(k,0,62,240,20,day?'#4d907e':night?'#373d69':'#925c74');
  if (s.room==='city' || s.room==='camp') {
    for(let i=0;i<17;i++) {
      const x=i*15,y=30+(i*11)%22;
      box(x,y,14,74-y,'#6391a4'); box(x,y,10,74-y,'#97bcbf');
      for(let j=0;j<3;j++) for(let a=0;a<2;a++) box(x+2+a*4,y+4+j*6,3,4,milk);
    }
  }
  box(0,71,240,27,day?'#66b5ba':night?'#484c80':'#cc8180');
  for(let i=0;i<66;i++) box((i*41)%240,71+(i*9)%23,3+i%11,1,i%3?'#fff0be48':'#ffffff56');
  for(let i=0;i<14;i++) box(169-(i*3)%11+2*Math.sin(t*.55+i),72+i,2+(i*7)%16,1,night?'#bcd8e8':'#fff3bb');
  if(s.room==='sports') {
    box(0,75,240,30,'#93c477'); box(0,82,240,2,milk);
    box(148,50,44,2,milk); box(148,51,2,27,milk); box(190,51,2,27,milk);
    for(let i=0;i<9;i++) box(151+i*5,52,1,26,'#ffffff80');
    for(let i=0;i<5;i++) box(149,53+i*5,42,1,'#ffffff80');
  }
  if(s.room==='farm') {
    box(41,48,52,29,'#d26a55');
    for(let i=0;i<21;i++) box(67-i*1.4,30+i,1+i*2.8,1,'#775262');
    box(60,55,14,22,ink);box(47,53,7,8,milk);box(80,53,7,8,milk);
  }
  const field=day?'#8bb75b':night?'#34365e':'#ad5e59';
  box(0,90,240,30,field);
  for(let j=0;j<28;j++) box(89-2*j,92+j,61+4*j,1,day?'#f3cf8e':night?'#615577':'#eea870');
  const colors=night?['#2d3158','#38436c','#4a5783','#657aa0']:
    day?['#336560','#468864','#79b55d','#c0d96d']:['#833d50','#b74846','#e76544','#ffac53'];
  for(const [x,y,h] of [[3,92,50],[51,93,38],[221,90,55],[19,104,72],[238,104,75]]) tree(k,x,y,h,colors);
  for(let i=0;i<51;i++) {
    const x=(i*47)%240, y=91+(i*13)%29;
    if(Math.abs(x-120)>77 || y>113) {
      box(x-1,y,4,2,colors[0]);
      box(x+1,y-2,1,2,colors[1]);
      if(i%2) flower(k,x,y-4,i%3?milk:gold);
    }
  }
  if(s.kind==='retire'||s.kind==='farewell') {
    for(const x of [64,96]) box(x,84,3,19,ink);
    for(const y of [83,88,94]) {box(60,y,43,4,'#79404b');box(60,y,43,1,peach);}
  }
  for(let i=0;i<38;i++) {
    const x=(i*21)%240,y=(i*47)%107;
    box(x,y,night?1:2,1,i%2?gold:milk);
    if((i+Math.floor(t/3))%6===0) {box(x-1,y,3,1,milk);box(x,y-2,1,5,milk);}
  }
}

function room(k,s) {
  const {box,oval,line}=k;
  const school=s.room==='classroom';
  const work=s.kind==='work'||s.kind==='child'&&!school;
  const dark=s.room==='stage'||s.room==='studio';
  const tint=dark?'#5e507b':s.room==='clinic'?'#b9dfd3':s.kind==='newborn'?'#f8c6a8':
    s.home==='own'?'#a2c7ad':s.home==='lease'?'#b4d7d7':s.home==='shared'?'#e8b28f':'#f6d9a8';
  box(0,0,240,120,tint);
  for(let x=4;x<240;x+=11) {
    box(x,0,2,76,'#fffad725');
    for(let y=5;y<77;y+=13) box(x+6,y+x%3,1,2,'#78434227');
  }
  box(0,0,240,4,'#77454a'); box(0,4,240,2,'#b97b59');
  box(0,63,240,21,'#c48963');box(0,60,240,4,'#895347');
  for(let x=0;x<240;x+=8) box(x,64,1,20,'#a36f56');
  box(0,82,240,38,'#a76855');
  for(let i=0;i<6;i++) for(let x=-50+(i%2)*23;x<240;x+=50) {
    box(x,85+i*6,49,5,i%2?'#d89163':'#e8a86e');
    box(x+1,85+i*6,47,1,'#f5be7e');
    box(x+6,88+i*6,19+(x+50)%7,1,'#ca815e');
  }
  const curtain=dark?'#ab586b':s.home==='own'?'#3f7c72':s.home==='shared'?'#5b7490':'#bc5853';
  if(!dark){
    box(10,11,63,47,'#8c5451'); box(12,13,59,43,milk);
    box(14,15,55,39,'#8cd5e1'); box(14,27,55,27,'#ace5e6'); box(14,40,55,14,'#fff4ca');
    oval(54,24,6,6,'#fffaac'); cloud(k,24,30,milk);
    if(s.home==='own'||s.age<19) {
      for(let i=0;i<5;i++) oval(23+9*i,49,9,6+i%3*2,i%2?'#408570':'#91ba5e');
    } else {
      for(let i=0;i<6;i++) {
        const y=33+(i*7)%12;
        box(15+9*i,y,8,54-y,'#68a1af');
        for(let j=0;j<3;j++) box(17+9*i,y+3+j*4,4,2,'#fef4be');
      }
    }
    box(40,13,3,42,milk);box(13,33,58,2,milk); box(6,56,71,4,'#74494b');box(6,56,71,2,'#d69160');
    for(let i=0;i<42;i++) {
      const width=6+Math.floor(Math.abs(26-i)/3);
      box(7,12+i,width,1,curtain);box(76-width,12+i,width,1,curtain);
      box(10,12+i,2,1,'#fff2d533'); box(70,12+i,2,1,'#fff2d533');
    }
    box(6,37,9,3,gold); box(68,37,9,3,gold);
    box(4,9,75,3,ink);
    for(let i=0;i<67;i++) box(20+i*.65,42+i,46,1,'#fff2b923');
  } else {
    for(let i=0;i<3;i++) for(let t=0;t<88;t++) box(i*72+40-t/3,t,9+2*t/3,1,'#ffebbc33');
    for(let i=0;i<42;i++) box(10+(31*i)%215,12+(11*i)%44,1,1,milk);
  }
  if(school) {
    box(81,13,81,46,'#754943');box(83,15,77,42,'#336258');box(78,57,87,3,'#c9824d');
    box(140,55,10,2,milk);
    for(const x of [91,147]) {
      line(x,24,x+4,19,milk); line(x+4,19,x+8,24,milk);
      box(x,25,9,7,'#ffffff7d'); box(x+3,28,2,4,'#386456');
      for(let i=0;i<3;i++) box(x,38+4*i,10-i*2,1,'#fff4d7bf');
    }
  } else {
    if(!s.background) {
      line(120,0,120,10,ink,2); oval(121,16,6,6,'#fff8c3');
      for(let i=0;i<8;i++) box(114-i,8+i,14+i*2,1,'#bd5e48');
      box(107,16,28,2,'#713e42');
    }
    if(!dark && !s.background) {
      oval(144,26,10,10,'#93564c'); oval(144,26,8,8,milk);
      line(144,26,144,20,ink);line(144,26,148,28,ink);
    }
  }
  const mat=s.home==='own'?'#497c72':'#bf5956';
  oval(120,104,82,11,'#804448'); oval(120,103,81,11,mat);
  oval(120,103,76,9,'#ffd881'); oval(120,103,73,8,mat);
  for(let i=0;i<19;i++) box(56+i*7,108+Math.round(Math.sin(i/18*Math.PI)*3),3,1,milk);
  const frame=s.home==='lease'?'#4c6870':'#70454a';
  box(168,15,65,73,frame);box(171,18,59,65,'#8d5750');
  box(167,14,67,3,peach);box(167,17,67,1,'#bf7352');
  const display = school ? ['books','globe','books',null,'prize','scroll','books','books','plant'] :
    (s.room==='clinic'||s.room==='lab') ? ['flask','books','flask','books','flask','plant','flask','flask','books'] :
    (s.room==='stage'||s.room==='studio') ? ['music','prize','music','case','camera','books','keyboard','books','music'] :
    s.room==='art' ? ['picture','vase','picture','ink','books','camera','plant','books','vase'] :
    s.room==='code' ? ['game','books','camera','case','game','plant','books','books','keyboard'] :
    s.room==='kitchen'||s.room==='shop' ? ['pot','plant','pot','vase','books','pot','case','plant','case'] :
    s.room==='workshop'||s.room==='warehouse'?['case','case','case','books','scroll','case','case','case','plant']:
    ['books','plant','vase','scroll','books','books','case','books','plant'];
  for(let j=0;j<3;j++) {
    const y=36+j*20;
    box(171,y-17,59,3,'#663c44');
    box(169,y,63,3,'#bf7352');box(169,y,63,1,peach);
    for(let i=0;i<3;i++){
      const index=i+3*j;
      const key=work||school ? display[index] : s.items[index] ?? (index===2?'books':index===4?'plant':null);
      if(key) object(k,key,181+i*19,y);
    }
  }
  for(let i=0;i<2;i++) {
    box(171+i*30,78,29,8,'#c78159'); box(182+i*30,80,7,2,gold);
  }
  if (work && s.room==='shop') {
    for(let i=0;i<8;i++) {
      box(163+i*9,6,9,12,i%2?milk:'#d85946');
      oval(167+i*9,17,4,4,i%2?milk:'#d85946');
    }
  } else if(work && s.room==='clinic') {
    box(83,18,18,6,'#d55651'); box(89,12,6,18,'#d55651');
    box(78,34,28,13,milk);
    line(80,41,85,41,'#33948c'); line(85,41,88,36,'#33948c'); line(88,36,91,44,'#33948c');
    line(91,44,94,39,'#33948c'); line(94,39,103,39,'#33948c');
  } else if(work&&s.room==='art') {
    object(k,'picture',87,53,3);
    line(82,53,72,86,ink,2);line(99,53,104,86,ink,2); box(67,53,43,3,'#754643');
  } else if(work && s.room==='kitchen') {
    box(79,22,27,2,ink);
    for(let i=0;i<3;i++) {
      const x=84+8*i;
      box(x,24,1,15,ink);oval(x,40,3,5,'#475876');oval(x-1,39,2,3,'#94bcc2');
    }
  } else if(work && s.room==='workshop') {
    box(78,20,27,34,'#72534e');box(79,21,25,32,'#b3805f');
    for(let i=0;i<4;i++) for(let j=0;j<6;j++) box(82+i*6,25+j*5,1,1,ink);
    for(const x of [84,95]) {
      box(x,29,4,17,'#465572');box(x+1,29,2,14,'#adc1c8');
      box(x-2,26,8,5,'#e4e0d4');box(x+1,26,2,3,'#b3805f');
    }
  }
  // A compact desk, a lamp, and an object specific to the remembered activity.
  box(10,72,55,17,frame);box(14,73,47,16,'#ad664a');
  box(8,69,59,4,'#704347');box(8,69,59,2,peach);
  for(let i=0;i<2;i++) {box(15,74+7*i,45,6,'#d58c56');box(35,75+7*i,5,2,ink);}
  if(work&&['code','office'].includes(s.room)) {
    box(19,43,35,22,ink);box(21,45,31,18,'#294864');
    for(let i=0;i<6;i++) {
      if(s.room==='code') box(24+3*(i%3),47+i*2,9+i*2,1,[gold,milk,'#82d2a7'][i%3]);
      else box(24+4*i,58-i*2,3,4+i*2,i%2?gold:'#82d2a7');
    }
    if (s.room==='code' && k.tick%6>2) box(24,59,2,2,milk);
    box(34,64,5,4,ink);box(28,68,17,1,ink);
  } else {
    const prop = {chart:'scroll',flask:'flask',palette:'picture',mic:'music',box:'case',book:'books',
      wrench:'case',cup:'pot',ladle:'pot',camera:'camera',sprout:'plant',laptop:'game',ball:'ball'};
    object(k,s.featured ?? prop[s.prop] ?? (s.age<7?'bear':s.items[0]),37,69,2);
  }
  object(k, 'plant',215,98,2);
  if (s.kind==='newborn') for(let x=81;x<=156;x+=25) {
    const swing = Math.round(4*Math.sin(k.tick*.29))*(x%2?1:-1);
    line(x,1,x+swing,23+x%7,milk);
    oval(x+swing,23+x%7,4,4,x%2?'#d66068':'#4d8793');
  }
  if(s.home==='shared') object(k,'case',66,95,2);
  if(s.home==='own') {
    object(k,'plant',11,97,3);
    for(let i=0;i<26;i++) box(176+i*2,6+(i*9)%8,3,3,i%3?'#358069':'#69a163');
  }
}

function personArt(k,x,y,s,ghost,index) {
  const {box,oval,line}=k;
  const avatar=AVATARS[s.avatar];
  const {skin,shirt}=avatar;
  const baby=s.age<3, child=s.age<13, old=s.age>=65;
  const style=s.style, female=s.female;
  const hair=s.age>=78?'#f0e2cb':s.age>=63?'#b9a6a0':s.age>=50?'#78626a':avatar.hair;
  const color=ghost?'#bfe7ee':s.color??shirt;
  const u=baby?10:child?17+Math.floor(s.age/2):s.age<19?25:old?27:30;
  const t=k.tick+index*5;
  const breath=k.tick && Math.sin(t*(baby ? .58 : old ? .26 : .39))>.35 ? 1:0;
  const blink=k.tick && t%(old?20:16)===8;
  const waving=old && s.kind==='farewell' && k.tick>4;
  const b=y-u-breath;
  oval(x,y,15,3,'#3a2f5055');
  if(!baby) {
    for(const side of [-1,1]) {
      box(x+(side<0?-8:1),y-12,7,11,ink);box(x+(side<0?-7:2),y-11,5,7,'#546180');
      box(x+(side<0?-9:1),y-3,8,4,ink);box(x+(side<0?-8:2),y,6,1,milk);
    }
  }
  const base=y-(baby?0:8);
  box(x-10,b,21,base-b+1,ink);box(x-9,b,19,base-b,color);
  box(x-9,base-3,19,3,'#53314a33');
  for(const side of [-1,1]) {
    if (side===1 && waving) continue;
    const a=x+side*11;
    box(a-2,b+2,5,base-b-4,ink);box(a-1,b+2,3,base-b-4,color);
    oval(a,base-2,2,3,ink);oval(a,base-2,1,2,skin);
  }
  if(!baby) {
    line(x-6,b+2,x,b+8,milk,2);line(x+6,b+2,x,b+8,milk,2);
    if(style==='suit'||style==='school') {box(x-1,b+7,3,7,'#c95750');box(x,b+14,1,1,'#c95750');}
    if(style==='doctor'||style==='scrubs') {box(x+3,b+11,5,1,'#d04b44');box(x+5,b+9,1,5,'#d04b44');}
    if(s.rank) for(let i=0;i<Math.min(3,s.rank);i++) box(x+3,b+9+i*2,5,1,gold);
    if(style==='apron'||style==='overalls') box(x-4,b+12,9,5,milk);
    if(style==='pack'||style==='knit') object(k,'scroll',x+8,base+1);
    if(s.kind==='retire') {
      box(x-9,b+2,19,4,'#e96150');box(x-7,b+5,4,9,'#bf4747');
      box(x-7,b+11,4,1,gold);
    }
  } else if(s.age===0) {
    oval(x,b+3,13,9,ink);oval(x,b+3,12,8,'#9cded8');
    line(x-10,b+5,x+7,b,milk,3);oval(x,b+4,2,2,gold);
  }
  const cy=b-(baby?9:12);
  const r=baby?12:14;
  oval(x,cy-1,r+1,r+1,ink); oval(x,cy-1,r,r,hair);
  if(female&&!baby) for (const sign of [-1,1]){
    oval(x+12*sign,cy+4,3,10,ink);oval(x+12*sign,cy+4,2,9,hair);
  }
  oval(x,cy+3,r-1,r-3,ink);oval(x,cy+3,r-2,r-4,skin);
  for(let i=-r+1;i<r;i++) {
    const height=4+Math.round(4*Math.abs(i)/r)+((i+16)%7<3?2:0);
    if(Math.abs(i)<r-1) box(x+i,cy-7,1,height,hair);
  }
  box(x-8,cy-10,6,1,'#ffffff45');box(x+1,cy-11,3,1,'#ffffff45');
  if(female) {box(x+7,cy-6,5,2,gold);box(x+9,cy-8,1,6,gold);}
  const glasses=old||s.prop==='book'&&s.kind==='work';
  for(const side of [-1,1]) {
    const a=x+6*side;
    if(glasses) {box(a-4,cy,9,7,ink);box(a-3,cy+1,7,5,skin);}
    if(s.age===0 || blink) {
      box(a-2,cy+3,5,1,ink); box(a-1,cy+4,3,1,ink);
    } else {
      box(a-1,cy+1,3,4,ink);box(a-1,cy+1,1,1,milk);
    }
    box(a-2,cy+7,4,2,'#d5625888');
  }
  if(glasses) box(x-2,cy+2,5,1,ink);
  box(x-1,cy+8,3,1,'#9b4a4c');box(x-2,cy+7,1,1,'#9b4a4c');box(x+2,cy+7,1,1,'#9b4a4c');
  if(['helmet','uniform','cap','straw','chef'].includes(style)){
    const cap=style==='helmet'||style==='straw'?gold:color;
    oval(x,cy-10,13,8,ink);oval(x,cy-10,12,7,cap);box(x-15,cy-7,31,3,ink);box(x-15,cy-7,31,2,cap);
    box(x-1,cy-13,3,4,milk);
  }
  if(waving) {
    const dx=Math.round(2*Math.sin((k.tick-4)*.65));
    line(x+8,b+8,x+18+dx,b+1,ink,5);
    line(x+9,b+9,x+19+dx,b+2,color,3);
    oval(x+20+dx,b+1,3,4,ink);oval(x+20+dx,b+1,2,3,skin);
  }
  if(ghost) {
    oval(x,cy-21,10,3,gold);oval(x,cy-21,8,2,'#594875');
  }
}
