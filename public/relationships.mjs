// The same seed is used in classroom, solo play and replays. Nothing is drawn
// during rendering from a source of changing random numbers.
import { CAREERS, pick } from './content.mjs';
import { draw } from './variety.mjs';

const daonJobs = ['baker','teacher','developer','photographer','nurse','designer','farmer','staff'];
const newJobs = ['studio','sales','care','shop','creator','farmer'];
const childNames = [['나래','하람','윤슬','서우','은결','시온'],['민솔','가람','지오','도하','한별','수현']];
const tracks = [
  ['그림 그리기', 'webtoon', 'designer', '시각디자인과', '미술'],
  ['실험하기', 'lab', 'developer', '자연과학대', '과학'],
  ['오븐 앞에서 기다리기', 'baker', 'cook', '조리 전공', '요리'],
  ['길 찾기', 'architect', 'photographer', '건축학과', '공간'],
  ['이야기 들려주기', 'teacher', 'producer', '교육대', '이야기'],
  ['동작 따라 하기', 'coach', 'physicalTherapist', '체육 전공', '운동'],
];
function suffix(word, particle) {
  const final = (word.charCodeAt(word.length-1) - 0xac00) % 28;
  if (final <= 0) return particle;
  if (particle==='예요') return '이에요';
  if (particle==='와는') return '과는';
  if (particle==='로' && final!==8) return '으로';
  return particle;
}
const jobTitle = key => CAREERS[key]?.title ?? '진로 탐색 중';
const roll = (life, key) => draw([life.path.romanceSeed ?? 0, life.generation ?? 1,'people',key].join('/'));
const sample = (life,key,values) => values[Math.floor(roll(life,key) * values.length)];
const nextJob = (life,id,job) => sample(life,id+'-move',newJobs.filter(key=>key!==job));
const jobLabel = (career, age) => age >= 65 ? '은퇴 · '+jobTitle(career) : jobTitle(career);
const childKey = (parent, id) => Math.floor(roll(parent,id+'-interest') * tracks.length);
const withPerson = (p, identity) => ({ ...identity, deceased: p?.deceasedAt != null,
  ...(p?.deceasedAt != null ? {label: '기억 속의 '+identity.name, detail: p.deceasedAt+'살 때 떠나보냈어요.'} : {}) });

function childView(life,born,index) {
  const id='child'+index, age=life.age-born;
  const state=life.path.people?.[id] ?? {};
  const [hobby,dream,,,field]=tracks[childKey(life,id)];
  const career=state.career ?? null;
  const role=index ? '둘째' : '첫째';
  const label=career ? jobLabel(career,age) : age<3?'아기':age<7?'어린이':age<13?'초등학생':age<16?'중학생':
    age<19?'고등학생':state.study ?? '진로 탐색 중';
  const detail=age<3?'처음 만난 날부터 함께 자라고 있어요.':age<10?'요즘 좋아하는 일 · '+hobby:
    age<19?'장래희망 · '+jobTitle(dream):career ? '어릴 적 꿈 · '+jobTitle(dream) : '관심 분야 · '+field;
  return {id, role, age, name:sample(life,id+'-name',childNames[index]), sex:sample(life,id+'-sex',['female','male']),
    career,label,detail,deceased:false};
}

export function peopleView(life) {
  const {age,path}=life;
  const people=[];
  const friend=path.people?.daon;
  if(age>=7) {
    const years=friend?.deceasedAt ?? age;
    const career=friend?.career ?? null;
    const label=career ? jobLabel(career,years) :
      years<13?'초등학교 친구':years<16?'중학생':years<19?'고등학생':'진로 탐색 중';
    const detail=friend?.parentAt!=null ? '아이를 키우고 있어요.' : friend?.marriedAt!=null?'가정을 꾸렸어요.':
      friend?.last!=null ? friend.last+'살에 함께한 기억이 있어요.' : '학교에서 처음 만났어요.';
    people.push(withPerson(friend,{id:'daon',name:'다온',role:'친구',age:years,
      sex:sample(life,'daon-sex',['female','male']),career,label,detail}));
  }
  const p=path.romance;
  if(p) {
    const years=(p.deceasedAt ?? age)+(p.ageOffset ?? 0);
    const role=path.married!=null?'배우자':'연인';
    const detail=p.previousCareer?'이전 일 · '+jobTitle(p.previousCareer):p.metAge!=null?p.metAge+'살에 만났어요.':'함께 지내고 있어요.';
    people.push(withPerson(p,{id:'partner',name:p.name??role,role,age:years,
      sex:path.sex==='female'?'male':'female',career:p.career??null,label:jobLabel(p.career,years),detail}));
  }
  for(const [index,born] of (path.children ?? []).entries()) if(age>=born) people.push(childView(life,born,index));
  return people;
}

// Each child's first preference and eventual decision are independent. Helping
// prepare makes the original course more likely, but the child has the last word.
function growChild(life, state, index, age) {
  const id='child'+index, name=sample(life,id+'-name',childNames[index]);
  const [,dream,other,study,field]=tracks[childKey(life,id)];
  if (age===10) return name+'의 첫 장래희망은 '+jobTitle(dream)+suffix(jobTitle(dream),'예요')+'.';
  if (age>=19 && !state.study) {
    const chance = Math.min(85, 52 + (state.practice ?? 0)*13);
    const direct = roll(life,id+'-course')*100<chance;
    state.study=direct ? study : field+' 분야 진로 체험';
    state.direct=direct;
    if(age===19) return name+'의 선택 · '+state.study;
  }
  if (age>=24 && !state.career) {
    const chance=Math.min(92,(state.direct?72:24)+(state.practice ?? 0)*7);
    state.career=roll(life,id+'-career')*100<chance ? dream : other;
    if(age===24) return name+'의 첫 직업 · '+jobTitle(state.career);
  }
  if (age===34 && roll(life,id+'-move')<0.35) {
    state.previousCareer=state.career;
    state.career=state.career===dream ? other : dream;
    return name+'의 새 직업 · '+jobTitle(state.career);
  }
  if (age===65) return name+'의 마지막 출근길을 배웅했어요.';
}

function growFriend(life, friend, age) {
  if(age>=24 && !friend.career) {
    friend.career=sample(life,'daon-work',daonJobs);
    if(age===24) return '다온의 첫 직업 · '+jobTitle(friend.career);
  }
  if(age===32 && roll(life,'daon-married')<0.62) {
    friend.marriedAt=age;
    return '다온이 결혼 소식을 전해 왔어요.';
  }
  if(age===36 && friend.marriedAt!=null && roll(life,'daon-family')<0.72) {
    friend.parentAt=age;
    return '다온에게 아기가 생겼어요. 손가락을 꼭 쥔 사진이 왔어요.';
  }
  if(age===42 && roll(life,'daon-change')<(friend.advice==='a'?0.88:friend.advice==='b'?0.22:0.52)) {
    friend.previousCareer=friend.career;
    friend.career=nextJob(life,'daon',friend.career);
    return '다온의 새 직업 · '+jobTitle(friend.career);
  }
  if(age===65) return '다온이 퇴직했어요. 평일 낮에 만나자고 하네요.';
}

function growPartner(life,person,age) {
  const years=age-(person.metAge ?? life.path.partner ?? age);
  const ownAge=age+(person.ageOffset??0);
  if(ownAge===65) return person.name+'의 마지막 출근이 끝났어요. 이제 아침을 천천히 먹어요.';
  if(ownAge>=65) return;
  if(years===8 && roll(life,'partner-change-'+age)<(person.advice==='a'?0.9:person.advice==='b'?0.15:0.48)) {
    person.previousCareer=person.career;
    person.career=nextJob(life,'partner',person.career);
    return person.name+'의 새 직업 · '+jobTitle(person.career);
  }
  if(years===13) {
    const promotion=Object.keys(CAREERS).find(key=>{
      const job=CAREERS[key];
      return job.promotionFrom===person.career && !job.legacyPromotion && job.routeType!=='전직' &&
        job.wage>CAREERS[person.career].wage && ownAge<(job.retireAt??65);
    });
    if(promotion) {
      person.previousCareer=person.career;
      person.career=promotion;
      return person.name+'의 승진 소식 · '+jobTitle(promotion);
    }
  }
}

function lossAge(life,key) {
  // Some lives end before either of these events. Prevent two losses in a year.
  const friend = 75+Math.floor(roll(life,'daon-goodbye')*31);
  if (key==='daon') return friend;
  const partner=76+Math.floor(roll(life,'partner-goodbye')*30);
  return Math.abs(friend-partner)<3 ? friend+3 : partner;
}

export function updateRelationships(life, option, bonus) {
  if(bonus || life.age<6) return '';
  const {path,age}=life, next=age+1;
  const people=path.people ??= {};
  const friend=people.daon ??= {};
  const partner=path.romance;
  for(const [i] of (path.children??[]).entries()) people['child'+i] ??= {};
  if(option.relationship) {
    const {id,key,side}=option.relationship;
    const target=id==='partner'?partner:people[id];
    if(target && target.deceasedAt==null) {
      target.last=age;
      if(key==='change') target.advice=side;
      if(id.startsWith('child') && (key.startsWith('field') || ['dream','school','course','intern'].includes(key)) && side==='a')
        target.practice=(target.practice ?? 0)+1;
    }
  }
  const notices=[];
  if(friend.deceasedAt==null) {
    if(next===lossAge(life,'daon')) {
      friend.deceasedAt=next;
      notices.push('오랜 친구 다온을 떠나보냈어요. 처음 만난 교실이 생각났어요.');
    } else notices.push(growFriend(life,friend,next));
  }
  if(partner && partner.deceasedAt==null) {
    if(next===lossAge(life,'partner')) {
      partner.deceasedAt=next;
      notices.push(partner.name+'에게 마지막 인사를 했어요. 함께한 날들이 한참 떠올랐어요.');
    } else notices.push(growPartner(life,partner,next));
  }
  for(const [index,born] of (path.children??[]).entries()) {
    notices.push(growChild(life,people['child'+index],index,next-born));
  }
  return notices.filter(Boolean).join(' ');
}

// Each option has its own immediate effect, and can open a later invitation.
// Keep effects in the same units as other annual cards. No extra age or fee.
const rewards={
  talk:['link',{bond:3.1,joy:1},-3,7],
  listen:['heart',{bond:1.5,joy:3},-4,9],
  play:['sun',{joy:4,sport:1},-7,4],
  draw:['spark',{art:3.2,joy:2},-2,3],
  write:['book',{learning:2.2,art:1.8},-3,4],
  plan:['book',{learning:3,bond:1.5},2,3],
  make:['settings',{tech:2.8,art:1.3},2,5],
  walk:['leaf',{health:2,sport:2.1,joy:1},-6,4],
  help:['house',{tech:1.7,bond:2.4},4,9],
  space:['leaf',{health:1,joy:3},-10,1],
  share:['board',{bond:2.4,art:1.9},1,6],
  move:['sprout',{sport:3,health:1},-4,5],
};
const decks={daon:[],partner:[],child:[],memory:[]};
// Ages are the person's own (or years since meeting / parting for special rows).
function add(group, data) {
  for(const row of data.trim().split('\n')) {
    const [range,key,title,detail,left,a,first,right,b,second,requires]=row.split('|');
    const [min,max]=range.split('-').map(Number);
    if(!rewards[a] || !rewards[b] || !second || !first || a===b) throw Error('관계 이야기 확인 · '+key);
    decks[group].push({key,min,max:max??min,title,detail,requires,
      sides:[[left,a,first],[right,b,second]]});
  }
}

function eligible(row,person,life,past) {
  const {key,requires,min,max}=row, {id,age,deceased}=person;
  const state=id==='partner'?life.path.romance:life.path.people?.[id];
  const sinceMet=id==='partner' && (key.startsWith('years') || key==='change');
  const time=deceased?life.age-state.deceasedAt:sinceMet
    ? life.age-(state.metAge??life.path.partner??life.age) : age;
  if(time<min || time>max || id==='partner' && key==='change' && age>=64) return false;
  if(!requires) return true;
  if(requires==='parent') return state?.parentAt!=null;
  if(requires==='married') return state?.marriedAt!=null;
  if(requires==='single') return state?.marriedAt==null;
  if(requires==='moved') return state?.previousCareer!=null;
  if(requires==='kept') return state?.career && !state.previousCareer;
  if(requires==='spouse') return life.path.married!=null;
  if(requires==='together') return life.path.married==null;
  if(requires==='daon' || requires==='partner') return id===requires;
  if(requires==='fulfilled' || requires==='detour') return state?.career &&
    (state.career===tracks[childKey(life,id)][1]) === (requires==='fulfilled');
  if(requires.startsWith('track')) return childKey(life,id)===Number(requires.slice(5));
  if(requires==='@child-note') return life.history?.some(h=>h.choiceId==='child-note' && h.decisionAge===life.age-age+7);
  if(requires.startsWith('@')) return past.has(requires.slice(1));
  return past.has('rel-'+id+'-'+requires);
}

function present(life,person,row) {
  const {id,name,career,role}=person;
  const track=tracks[childKey(life,id)];
  const words={name,role,job:jobTitle(career),next:jobTitle(nextJob(life,id,career)),dream:jobTitle(track[1]),hobby:track[0]};
  const say=text=>text.replace(/\{(\w+)\}(예요|와는|로)?/g,(_,key,particle='')=>words[key]+suffix(words[key],particle));
  const heading=say(row.title);
  const detail=say(row.detail);
  const choices=row.sides.map(([title,kind,outcome],index)=>{
    const side=index?'b':'a';
    const [mark,effect,stress,connection]=rewards[kind];
    const partner=id==='partner' && !person.deceased;
    return pick('rel-'+id+'-'+row.key+'-'+side,say(title),detail,mark,{...effect},{
      topic:id==='daon'?'친구':id==='partner'?'사랑':'가족',
      narration:say(outcome),once:true,stress,connection,
      ...(partner && {affection:connection>=7?6:connection>=4?3:1}),
      relationship:{id,key:row.key,side},continuation:Boolean(row.requires),
    });
  });
  return {title:heading,detail,choices};
}

export function relationshipScene(life) {
  if(life.age<7 || life.end || life.path.militaryTraining || life.path.service?.status==='serving') return null;
  const seen=new Set(),past=new Set(), names=new Set();
  let previous=-10;
  for(const entry of life.history ?? []) {
    past.add(entry.choiceId);
    names.add(entry.title);
    for(const id of [entry.choiceId,...(entry.page?.offers??[])]) {
      if(!id?.startsWith('rel-')) continue;
      seen.add(id.slice(0,-2));
      previous=Math.max(previous,entry.decisionAge);
    }
  }
  if(life.age-previous<3) return null;
  let best=null,weight=-1;
  for(const person of peopleView(life)) {
    const {id,deceased}=person;
    const deck=decks[deceased?'memory':id.startsWith('child')?'child':id];
    for(const row of deck) {
      if(seen.has('rel-'+id+'-'+row.key) || !eligible(row,person,life,past))continue;
      if(deceased && seen.has('rel-'+(id==='daon'?'partner':'daon')+'-'+row.key))continue;
      if(id.startsWith('child') && seen.has('rel-'+(id==='child0'?'child1':'child0')+'-'+row.key))continue;
      if(row.sides.some(([title])=>names.has(title)))continue;
      const importance=(deceased?3:0)+(row.requires?1:0)+(row.key.startsWith('field') || ['dream','change','course','intern'].includes(row.key)?2:0);
      const score=importance+3*roll(life,id+'/'+row.key+'/'+life.age);
      if(score>weight) { weight=score; best={person,row}; }
    }
  }
  return best ? present(life,best.person,best.row) : null;
}

export const relationshipCounts = () => Object.fromEntries(Object.entries(decks).map(([key,rows])=>[key,rows.length*2]));

// Daon has a life of their own. Some memories depend on the original school,
// map and reunion choices, and do not assume the player followed the whole arc.
add('daon',`
7-9|crayon|반으로 부러진 크레파스|다온이 내 파란 크레파스를 빌려 갔다가 두 조각으로 돌려줬어요.|파란 조각으로 바다 이어 그리기|draw|책상 사이의 틈을 건너 두 바다가 이어졌어요.|속상한 마음을 다온에게 말하기|talk|다온이 다음부터는 쓰기 전에 꼭 물어보겠대요.
9-12|ocean|그림 맨 끝에 쓴 주소|다온이 둘이 그린 바다를 학급 신문에 싣고 싶대요.|바다에 가상 섬을 하나 그려 넣기|draw|섬의 주소는 우리 반 맨 뒷자리였어요.|바닷가에 사는 친구에게 신문 보내기|write|답장에 작은 조개껍데기가 들어 있었어요.|crayon-a
9-12|leaf|별표 아래에 놓인 것|다온이 지도 속 나무 밑에서 빨간 잎을 하나 주웠어요.|빨간 잎을 지도에 대고 그리기|draw|내 손보다 작은 잎에도 길이 참 많았어요.|잎이 떨어진 가지 찾아보기|walk|다온을 따라가니 운동장이 단풍 너머로 보였어요.|@desk
10-12|relay|마지막 주자는 누구|다온이 계주에서 바통을 떨어뜨릴까 봐 걱정해요.|쉬는 시간마다 바통 주고받기|move|둘이 연습하다 쉬는 시간이 다 갔어요.|다온의 응원 구호 먼저 정하기|share|이름 뒤에 붙인 우스운 말 덕분에 긴장이 풀렸대요.
11-13|note|답이 안 오는 쪽지|다온에게 보낸 쪽지가 그대로 돌아왔어요.|돌아온 쪽지에 작은 문 그리기|draw|문을 열어 보니 다온이 그린 의자가 두 개 있었어요.|쉬는 시간에 못 들은 말 묻기|listen|다온도 내 쪽지를 어떻게 받아야 할지 몰랐대요.
13-15|different|다른 반이 된 두 사람|다온과 교실이 멀어졌어요. 점심시간도 다르대요.|집에 가는 길에 만날 표지판 정하기|walk|먼저 도착한 사람이 표지판 그림자를 밟기로 했어요.|하루 한 문장 교환 일기 쓰기|write|답이 늦게 오는 날엔 전날 글을 한 번 더 읽었어요.
15-17|diary|한 권이 다 찼어|다온과 번갈아 쓴 일기장에 마지막 한 장이 남았어요.|서로 몰래 마지막 줄 쓰기|write|똑같이 ‘다음 권은 네가 사’라고 써 놓았어요.|두 권째 공책에 표지 붙이기|make|일기장 모서리에 우리가 고른 천이 붙었어요.|different-b
14-17|train|동아리의 빈자리|다온이 혼자 신청하기 망설이는 동아리가 있어요.|다온의 첫 발표를 들어 주기|listen|발표 끝에 객석에서 나만 알아볼 손짓을 했어요.|같이 동아리 체험 날 구경하기|play|들어갈 땐 내 뒤에 있던 다온이 나올 땐 앞장섰어요.
16-18|future|장래희망 칸의 물음표|다온이 꿈을 적으라는 종이를 세 번이나 접었어요.|서로 잘하는 일 세 가지 적기|talk|내가 별로라고 생각한 일이 다온의 첫 줄에 있었어요.|모르는 직업 하나씩 조사하기|plan|우리가 모르는 일만으로 한 장을 다 채웠어요.
18-22|platform|처음 타는 먼 거리 버스|다온이 다른 도시에서 공부를 시작해요.|빈 좌석에서 보일 풍경 그리기|draw|저녁에 다온이 보내온 사진에 내가 그린 산이 있었어요.|터미널까지 가방 들어 주기|help|가방을 놓을 때가 되니 할 말이 더 생겼어요.
21-24|call|다른 도시의 소리|다온이 멀리서 밤 기차 소리를 녹음해 보냈어요.|우리 동네 마지막 버스 소리 답장하기|make|시동 소리 뒤로 익숙한 기사님 목소리도 담겼어요.|수화기 너머로 같이 야식 먹기|listen|한쪽에서 국수 먹는 소리가 나자 둘 다 웃었어요.|platform-b
24-26|firstjob|다온의 첫 출근|다온이 첫 일터 얘기를 꺼냈어요. 하는 일은 {job}예요.|다온의 첫 월급으로 얻어먹기|play|작은 식당에서 한참 메뉴를 고르던 다온이 둘 다 시켰어요.|첫날 가장 어려웠던 일 묻기|listen|가장 어려운 건 점심시간에 어디 앉을지였대요.
26-31|gap|기다리다 식은 만두|두 번이나 약속에 늦은 다온이 오늘도 뛰어왔어요.|늦으면 먼저 먹겠다고 이야기하기|talk|다음 약속엔 내가 한 접시를 비울 때쯤 오겠다며 다온이 웃었어요.|다온의 퇴근길을 같이 걸어 보기|walk|버스에서 내려 얼마나 더 걸어야 하는지 이제 알아요.
29-35|table|다온이 먼저 시킨 메뉴|먼저 먹겠다고 했던 그날 이후 이번에는 다온이 일찍 왔어요.|두 사람의 만두 접시 맞바꾸기|play|다온은 김치, 나는 고기만두인 걸 또 거꾸로 외웠어요.|기다려 준 날들에 대해 말하기|talk|먼저 먹으라던 말에 담긴 마음을 이제 알겠대요.|gap-a
32-35|newhome|둘이 살게 된 집|결혼한 다온이 새집에 초대했어요. 아직 의자가 없어요.|다온의 식탁 의자 조립하기|make|나사를 하나씩 조일 때마다 사람이 앉을 자리가 생겼어요.|집들이 음식을 바닥에 펴 놓기|play|의자가 와도 가끔 이렇게 먹자고 했어요.|married
32-38|own|혼자 고른 소파|다온이 혼자 사는 집에 큰 소파를 들였어요.|소파 옆에 읽을 책 골라 주기|plan|소파 한쪽이 작은 도서관이 됐어요.|다온 집에서 무성 영화 보기|play|영화가 끝날 때까지 서로 대사를 지어냈어요.|single
36-41|baby|친구의 아이와 눈을 맞추는 법|다온이 아이에게 나를 소개하고 싶대요.|어린 다온의 별명 알려 주기|talk|다온이 그 별명은 우리끼리만 쓰자며 손가락을 입에 댔어요.|무릎으로 기어 다니며 놀기|move|내가 멈추자 작은 손이 내 등을 밀었어요.|parent
38-41|thirdmap|우리의 세 번째 약속|스무 해 만에 나무 아래서 만난 다온이 달력을 또 꺼냈어요.|다음에 만날 곳을 지도에 표시하기|draw|이번에는 나무에서 서로의 집까지 선을 그었어요.|아무 약속 없이도 종종 들르기|walk|날짜를 안 정한 해에 오히려 자주 만났어요.|@reunion
39-41|change|다온이 내민 두 장의 명함|다온이 하던 일과 {next} 사이에서 고민하고 있어요.|다온과 새 일터 견학하기|plan|다온이 현관 앞에서 일하는 사람들을 오래 지켜봤어요.|지금 일에서 좋아하는 점 묻기|listen|다온은 익숙한 사람들의 이름부터 꺼냈어요.
42-47|again|낯선 명함의 익숙한 이름|다온이 직업을 바꿨어요. 새 직업은 {job}예요.|다온의 새 명함 첫 장 받아 두기|share|다온이 내 것만은 이름을 손으로 써 줬어요.|새 일터 근처 점심집 찾기|walk|결국 제일 가까운 분식집에서 천천히 식사를 했어요.|moved
42-48|steady|오래된 명찰|다온이 오래 같은 일을 해 온 비결을 들려준대요.|다온에게 첫 실수를 배워 보기|plan|처음부터 잘했던 줄 알았는데 실수담이 끝나지 않았어요.|낡은 명찰에 새 끈 달기|make|바랜 이름과 새 끈이 의외로 잘 어울렸어요.|kept
48-54|silence|저장만 해 둔 연락처|다온의 이름을 눌렀다가 망설였어요. 별일 없는데 전화해도 될까요?|별일 없다고 먼저 전화하기|talk|“나도 별일 없어.” 그리고 한 시간이나 더 얘기했어요.|다온에게 오늘 저녁 하늘 보내기|draw|몇 분 뒤 같은 달이 다른 지붕 위에 떴어요.
53-60|moon|달 뜨는 시각|하늘 사진을 나눈 다온이 보름날을 기다려요.|다온과 각자 뜬 달의 시간 재기|plan|산에 가린 달이 서로 다른 시간에 떠올랐어요.|보름달 아래 같은 노래 불러 보기|play|전화기 너머의 노래가 한 박자 늦게 따라왔어요.|silence-b
53-59|help|도와줄까, 들어줄까|다온이 집안일을 혼자 떠맡게 됐대요.|다온 집 냉동실에 국 채워 두기|help|그릇마다 적은 데우는 법을 보고 다온이 웃었어요.|힘든 얘기 끝까지 끊지 않고 듣기|listen|다온이 다 말하고 나니 무엇부터 할지 알겠다고 했어요.
58-64|travel|서로 다른 속도|다온은 산을 넘고 싶고 나는 바다를 보고 싶어요.|산 아래 바닷길을 찾아가기|walk|언덕을 하나 넘자 둘이 찾던 풍경이 동시에 보였어요.|여행 날짜를 둘로 나누기|plan|하루씩 맡아 준비하니 서로를 기다리는 재미가 있었어요.
65-69|retire|평일 낮의 자유|은퇴한 다온이 처음 맞는 한가한 수요일이에요.|다온과 평일 조조 영화 보기|space|엔딩 자막이 끝나도 아직 오전이었어요.|다온에게 새 모임 소개하기|talk|다온이 내 소개보다 먼저 옆사람에게 말을 건넸어요.
69-73|school|남아 있는 발자국|다온과 다니던 학교 운동장에 작은 정원이 생겼어요.|정원의 가장 구석진 길 찾기|move|운동장 한 바퀴가 예전보다 훨씬 짧게 느껴졌어요.|후배들 앞에서 옛 교가 불러 보기|share|후렴 가사가 달라서 아이들이 그 부분만 다시 가르쳐 줬어요.
73-78|doctor|친구의 정기 검진|병원에 갈 일이 생긴 다온이 버스 노선을 물어봐요.|다온의 진료실 앞에서 기다리기|listen|내 이름을 부르는 다온에게 손을 높이 들어 보였어요.|병원에서 집까지 갈아탈 곳 표시하기|plan|혼자 돌아왔다며 다온이 내 지도에 동그라미를 쳐 왔어요.
78-84|card|친구의 여든 무렵|다온이 서로의 생일에 해 주고 싶은 일을 묻네요.|어린 날의 다온에게 생일 카드 쓰기|write|나이 칸에 일곱 살이라고 썼더니 큼직한 답장이 왔어요.|두 사람의 생일을 중간 날에 함께 보내기|play|케이크 위에 쓴 숫자는 나이를 더한 값이었어요.
84-91|coat|겨울 외투의 반쪽|다온이 새 장갑 한 쌍을 사 왔는데 한 짝만 주네요.|서로 빈손을 잡고 골목 걷기|walk|내 왼손과 다온의 오른손만 장갑이 필요 없었어요.|장갑마다 두 사람의 이름 수놓기|make|다음에 만나면 한 짝씩 바꿔 끼기로 했어요.
92-104|bench|오늘도 만나는 벤치|다온과 같은 벤치에 앉았어요. 할 말은 마땅히 생각나지 않아요.|다온과 아이들 뛰어노는 모습 보기|space|저녁이 되어서야 다온이 우리도 참 잘 뛰었다고 했어요.|다온이 웃던 순간 세 가지 들려주기|talk|세 번째는 오늘로 하자며 다온이 내 무릎을 쳤어요.
`);

add('partner',`
1-3|yearsone|한 사람의 오랜 습관|{name}에게는 중요한 일이 있는 날 꼭 먹는 음식이 있대요.|중요한 날의 아침상 함께 차리기|help|같은 냄새가 나니 긴장이 조금 풀렸대요.|행운의 음식이 생긴 사연 묻기|listen|어릴 적 시험 보는 날마다 먹던 국이었어요.
2-5|yearscool|반나절 뒤에 오는 답장|{name}의 답장을 기다리다 서운한 티를 냈어요.|기다릴 수 있는 시간을 솔직하게 말하기|talk|두 사람의 휴식 시간이 다르다는 걸 알았어요.|대신 퇴근 후 통화 시간 정하기|plan|짧은 통화를 기다리는 동안 내 일에 집중할 수 있었어요.
3-6|yearsgift|포장지에 쓴 약속|{name}에게서 뜻밖의 선물을 받았어요. 비싼 선물은 조금 부담스러워요.|선물 대신 같이 보내는 하루 부탁하기|play|그날은 목적지도 정하지 않고 아무 버스나 탔어요.|서로의 선물 예산을 정해 두기|plan|가격 안에서 마음에 드는 물건을 찾는 놀이가 생겼어요.
5-7|change|두 번째 직업|{name}의 고민이 깊어졌어요. {next}에 도전하면 어떨까요?|새 일에 필요한 공부 나눠 맡기|plan|우리 둘의 저녁 식탁에 문제집이 한 권 올라왔어요.|하던 일을 더 이어 가는 방법 찾기|talk|일을 바꾸고 싶은 이유와 출근길을 바꾸고 싶은 이유가 달랐어요.
8-12|yearsstart|다시 신입이 된 사람|{name}의 새 직업은 {job}예요. 익숙했던 하루가 달라졌어요.|바뀐 퇴근길 중간에서 만나기|walk|한 정거장 먼저 내리니 나무가 긴 길이 있었어요.|시작한 날을 기념하는 사진 찍기|draw|둘 다 처음이라 어려웠던 시절의 사진을 나란히 놓았어요.|moved
8-12|yearsstay|남기로 한 이유|{name}의 선택은 익숙한 일터였어요. 요즘은 새 동료를 가르쳐요.|신입 역할로 질문 쏟아내기|talk|어려운 말 대신 쉬운 설명을 찾다가 둘 다 배가 고파졌어요.|동료를 위한 첫 주 안내서 만들기|write|마지막 칸에는 힘들면 잠깐 숨을 돌리라고 썼어요.|kept
10-15|yearsmemory|처음 만난 계절|{name}에게 처음 만난 날을 물었더니 서로 기억하는 날씨가 달라요.|그날의 기상 기록 찾아보기|plan|아침엔 비가 왔고 오후엔 맑게 갰대요. 둘 다 맞았어요.|서로 다른 날씨로 만화 그리기|draw|우산 속엔 햇살을, 햇살 밑엔 빗방울을 그렸어요.
14-20|yearswork|그날의 저녁 식탁|{name}의 예전 일 이야기가 나왔어요. 그때 저녁마다 같이 공부했었죠.|공부하던 책에서 서로 쓴 메모 찾기|write|한 페이지에 풀이보다 야식 주문이 더 많았어요.|처음 풀었던 문제 다시 내 보기|play|풀이보다 당시 먹었던 과자가 먼저 떠올랐어요.|change-a
24-39|week|만나는 날의 차이|{name}의 쉬는 날과 내 일정이 좀처럼 맞지 않아요.|바쁜 주엔 짧은 아침 약속 잡기|walk|바쁘게 걷던 출근길에서 처음 보는 가게를 발견했어요.|다음 만남까지 각자 일에 집중하기|space|오랜만에 만난 날엔 할 이야기가 많았어요.|together
29-44|keys|집 열쇠 두 개|{name}의 열쇠와 내 열쇠가 자꾸 뒤바뀌어요.|열쇠에 서로의 얼굴 그려 주기|draw|얼굴은 안 닮았는데 자꾸 보고 싶어서 잃어버리지 않게 됐어요.|현관에 둘만의 열쇠걸이 달기|make|두 개가 다 걸린 저녁이면 마음이 놓였어요.|spouse
31-48|meals|말로 하지 않아도|{name}의 한마디에 설거지하다 말고 다퉜어요. 먼저 알아주길 바랐대요.|내가 못 알아챈 일부터 묻기|listen|저녁마다 정리돼 있던 식탁이 눈에 들어왔어요.|이번 주 식사 준비를 맡아 보기|help|한 끼 차리는 것보다 뭘 먹을지 정하는 게 더 어려웠어요.|spouse
34-52|market|냉장고 속 작은 메모|{name} 대신 식사를 맡았던 주에 쓴 장보기 목록이 나왔어요.|그 주에 망쳤던 반찬 다시 만들기|make|간이 딱 맞았는데 둘 다 예전 게 더 기억에 남는대요.|메뉴를 하나씩 정하는 날 만들기|plan|번갈아 메뉴를 고르니 처음 먹는 음식이 늘었어요.|meals-b
35-49|chance|떨어져 지낼 기회|{name}에게 먼 곳에서 두 달 동안 배울 기회가 생겼어요.|두 달 동안 보낼 소포 계획하기|help|한 상자씩 열 때마다 집 냄새가 난다고 했어요.|짧은 과정도 있는지 함께 알아보기|plan|더 가까운 곳에서 비슷한 배움을 나눌 사람을 만났어요.
38-50|ill|먼저 드러난 피곤함|{name}의 눈 밑이 유난히 어두워요. 잠들 때까지 걱정이 많대요.|잠들기 전 같이 머리를 비우는 시간 갖기|space|서로 떠오른 걱정 하나씩을 종이에 놓고 잠들었어요.|산책길에서 쉬고 싶은 이유 묻기|listen|잡은 손에 조금씩 힘이 풀렸어요.
41-56|try|미뤄 둔 꿈의 이름|{name}의 서랍에서 오래전 배우려던 악기의 광고지를 봤어요.|중고 악기 구경하러 동행하기|walk|악기를 한 번 안아 보고 싶었다며 한참을 내려놓지 않았어요.|둘이서 저녁 음악 수업 들어 보기|play|맨 뒷자리 두 사람이 제일 먼저 박수를 놓쳤어요.
45-61|concert|우리 집의 짧은 연주회|{name}의 저녁 음악 수업이 끝났어요. 둘이 같은 곡을 연주해 보자고 해요.|틀릴 때마다 바꿔 연주하기|play|마지막 소절은 둘 다 새로 만들어 버렸어요.|둘의 연주를 녹음해 선물하기|make|웃음소리가 너무 커서 곡 제목도 웃음으로 정했어요.|try-b
46-57|fight|각자의 방|{name}의 책과 내 물건으로 빈 곳이 없어요. 누구의 공간을 줄일까요?|서로 방해받지 않을 시간을 나누기|talk|한 사람씩 혼자 쓸 수 있는 저녁이 생겼어요.|내 물건부터 골라 동네에 나누기|share|지나간 계절의 옷이 새 이웃을 데려왔어요.|spouse
50-62|parents|낡은 가족 앨범|{name}의 어린 시절 사진을 처음 봐요. 내게도 저런 시절이 있었어요.|서로의 어린 시절 인터뷰하기|listen|처음 듣는 이야기가 한 권이나 남아 있었어요.|같은 나이의 사진을 붙여 보기|draw|한 사람은 바닷가에서, 한 사람은 학교 운동장에서 뛰고 있었어요.
55-63|retire|그만두면 뭘 하지|{name}의 은퇴 뒤 계획을 처음 들어요. 마음속 시간표가 나와 꽤 달라요.|서로 원하는 평일을 하루씩 적기|write|같이 먹는 점심 한 칸은 같은 색이었어요.|둘이 함께 배울 수업 체험하기|share|내가 못 따라간 동작을 옆에서 천천히 보여 줬어요.
65-68|lastwork|마지막 명함 한 장|{name}의 명함이 한 장 남았어요. 직함을 빼고 뭘 적을까요?|명함 뒷면에 좋아하는 일 적어 주기|draw|앞면보다 뒷면에 적은 글자가 훨씬 많았어요.|새로 소개하고 싶은 모습 물어보기|listen|이제 이름만 말해도 충분할 것 같다는 답을 들었어요.
66-74|morning|점심 한 칸|{name}의 은퇴 계획에 함께 적었던 점심 약속을 꺼냈어요.|서로의 동네 맛집을 번갈아 안내하기|walk|몇 골목만 건너도 모르는 식당이 많았어요.|점심시간에는 서로의 책 읽어 주기|write|한 사람이 읽으면 다른 사람이 다음 장을 넘겨 줬어요.|retire-a
68-75|class|새 교실의 짝꿍|{name}에게서 동네 수업 신청서가 왔어요. 두 칸이 비어 있어요.|같은 교실에서 일부러 다른 모둠 고르기|talk|수업이 끝나자 서로 소개할 친구가 생겼어요.|같은 모둠에서 역할 나눠 맡기|help|나는 만들고 옆에서는 설명하니 찰떡같이 맞았어요.
72-80|echo|잘 들리지 않는 말|{name}의 목소리가 전보다 작게 들려요. 자꾸 되물으면 둘 다 지쳐요.|얼굴을 보고 천천히 말하기로 하기|listen|말끝마다 달라지는 표정까지 보게 됐어요.|손으로 보일 신호 세 가지 익히기|make|가장 먼저 익숙해진 건 차 마시자는 손짓이었어요.
76-85|road|두 사람의 귀갓길|{name}의 보폭과 내 보폭이 달라졌어요. 길 건너는 불빛이 금방 바뀌어요.|다음 신호를 기다리며 쉬어 가기|space|건너편 가로수에 작은 새집이 보였어요.|더 천천히 걸어도 되는 골목 찾기|walk|조금 먼 길에 이웃이 내어 놓은 의자가 있었어요.
80-89|hands|주름이 늘어난 손등|{name}의 손을 잡고 앉았어요. 내 손도 참 많이 달라졌어요.|서로의 손을 종이에 대고 본뜨기|draw|손끝에 닿은 연필이 간지러워 선이 들쭉날쭉했어요.|따뜻한 수건으로 손 감싸 주기|help|내 손 위로도 따뜻한 수건이 한 번 더 덮였어요.
89-100|station|같이 지나온 계절|{name}의 옷깃을 여며 주며 문득 처음 만난 시절을 생각해요.|처음 들었던 목소리 흉내 내기|play|서로 상대를 너무 점잖게 흉내 내서 웃었어요.|오래 지켜 준 작은 습관 말해 주기|listen|매일 건네던 물 한 잔이 참 고마웠다고 했어요.
`);

// Both children can grow into different adults. A family sees a given dilemma
// once, even if the other child reaches the same age a few years later.
add('child',`
0-2|sleep|깬 줄 알았는데|{role}의 작은 손가락이 내 소매를 꼭 쥐고 있어요.|손을 잡힌 채로 자장가 바꿔 부르기|play|같은 곡을 열 번쯤 부르자 내 눈도 감겼어요.|잠든 얼굴을 연필로 남기기|draw|완성할 즈음 눈을 떠서 마지막엔 눈을 다시 그렸어요.
2-4|talk|처음 듣는 낱말|{role}의 말을 알아듣기 어려워요. 자꾸 창밖을 가리키네요.|창밖에서 가리킨 것 함께 찾기|walk|아이의 눈높이에서 보니 창틀에 무당벌레가 앉아 있었어요.|아이가 만든 말 받아 적기|write|첫 장에 내가 알아듣지 못했던 소리를 썼어요.
4-6|floor|거실에 생긴 작은 길|{role}의 장난감이 온 바닥에 늘어서 있어요. 아직 끝이 아니래요.|장난감 길의 마지막 역 만들기|make|도착역은 내가 앉아 있던 방석이었어요.|장난감마다 어디로 가는지 묻기|listen|작은 자동차에 타고 있던 건 전부 우리 가족이었어요.
5-7|playground|미끄럼틀 맨 위|{role}의 차례예요. 한참을 망설이며 아래를 내려다봐요.|내려올 때까지 두 팔 벌리고 기다리기|listen|계단으로 다시 내려온 아이가 그대로 품에 안겼어요.|더 작은 언덕에서 함께 연습하기|move|마지막엔 아이가 내게 미끄러지는 법을 알려 줬어요.
8-10|bag|가방 속 쪽지의 답장|등교 날 챙겨 준 쪽지를 {role}의 가방에서 또 봤어요.|가방에 새 비밀 봉투 달기|make|다음 날 봉투에는 답장 대신 예쁜 돌이 있었어요.|등굣길에서 그날 얘기 다시 듣기|walk|내가 돌아서자마자 쪽지를 읽었다고 했어요.|@child-note
8-11|friend|교문 앞에 선 아이|{role}의 친한 친구가 다른 학교로 간대요. 속상해서 밥맛이 없대요.|두 아이가 편지 보낼 주소 바꾸기 돕기|help|봉투에 우표 두 장을 붙여 한 장은 답장에 쓰게 했어요.|나도 친구와 멀어진 날 이야기하기|talk|아이가 처음으로 내 어린 시절 친구 이름을 물었어요.
9-12|field0|공책 밖으로 나온 그림|{role}의 공책 모서리에 만화가 한 편씩 있어요.|공책 모서리를 넘겨서 만화 상영하기|draw|고양이가 한 칸씩 걸어 나와 내 무릎으로 올라왔어요.|주인공의 다음 대사 물어보기|listen|마지막 말풍선은 내 대답을 기다리느라 비워 뒀대요.|track0
9-12|field1|창가의 실험실|{role}의 컵마다 자라는 콩나물의 길이가 달라요.|아이와 물의 양을 달리해 실험하기|plan|어떤 숫자를 기록할지 아이가 스스로 정했어요.|뿌리에 붙은 작은 털 확대해 그리기|draw|작은 뿌리 하나가 도화지를 다 채웠어요.|track1
9-12|field2|오븐 앞의 의자|{role}의 과자가 자꾸 한쪽만 타요. 이유를 알고 싶대요.|과자판의 방향을 바꿔 굽기|make|아이의 비법 노트에 커다란 화살표가 생겼어요.|가장 맛있는 귀퉁이 고르기|play|서로 좋아하는 쪽이 달라서 한 조각도 안 남았어요.|track2
9-12|field3|빈 상자로 지은 마을|{role}의 작은 도시에 집은 많은데 길이 없어요.|상자 사이로 골목 내기|make|작은 길이 생기자 아이가 집집마다 현관을 그렸어요.|내가 살고 싶은 집 설명하기|talk|내 집 창문이 아이의 집 쪽으로 났어요.|track3
9-12|field4|베개가 앉은 교실|{role}의 학생은 전부 베개예요. 아무도 대답이 없다고 해요.|앞줄에 앉아 엉뚱한 질문하기|talk|대답을 몰라도 같이 찾아보면 된다며 아이가 책을 가져왔어요.|베개들에게 표정 그려 주기|draw|모르는 표정의 베개부터 아이가 다시 가르쳤어요.|track4
9-12|field5|자꾸 엉키는 줄넘기|{role}의 발에 줄이 걸려요. 그래도 하나만 더 하겠대요.|아이 손에 줄을 맡기고 내가 먼저 뛰기|move|내가 더 많이 걸리자 아이가 줄을 천천히 돌려 줬어요.|새 기록 대신 가장 즐거운 동작 묻기|play|우리는 뛰지 않고 줄을 흔드는 놀이도 만들었어요.|track5
10-13|dream|처음 적은 장래희망|{role}의 종이에 ‘{dream}’이라고 적혀 있어요. 계기가 궁금해요.|아이의 꿈과 닮은 체험 찾아보기|plan|아이와 함께 신청서에 궁금한 일을 세 개 적었어요.|아이 이야기를 가족 앞에서 들려주게 하기|share|말하던 아이가 갑자기 일어나서 몸으로 설명했어요.
12-15|tour|꿈의 뒷모습|체험을 다녀온 {role}의 표정이 심각해요. 생각과 달랐대요.|일하는 사람을 다시 만나 질문하기|talk|멋져 보이는 장면 뒤의 반복 연습도 보여 주셨어요.|꿈이 바뀌어도 괜찮다고 말하기|listen|아이가 접어 둔 두 번째 희망을 보여 줬어요.|dream-a
12-15|family|내가 먼저 말할게|꿈을 들려줬던 {role}에게 다시 발표할 일이 생겼어요.|가족 앞에서 발표 연습 도와주기|help|이번엔 내가 말을 끊지 않도록 손바닥에 별을 그렸어요.|아이의 발표 자료에 삽화 그려 주기|draw|내 그림보다 아이가 직접 고친 부분이 더 멋졌어요.|dream-b
13-16|door|닫힌 방문|{role}의 문에 ‘먼저 두드려 주세요’라는 종이가 붙었어요.|들어가도 좋다는 대답 기다리기|space|한참 뒤에 아이가 내 방으로 찾아왔어요.|혼자 있고 싶은 시간 서로 정하기|talk|종이 뒷면에는 내가 조용히 지낼 시간도 적었어요.
14-17|test|성적표 뒤의 낙서|{role}의 성적표 뒷면에 하고 싶은 일 목록이 있어요.|직접 해 본 일에 동그라미 치기|plan|점수 옆에 적지 못했던 변화가 꽤 많았어요.|내 성적표에 얽힌 실수 털어놓기|talk|아이가 내 학창 시절 얘기를 더 해 달라고 했어요.
15-17|school|먼 학교, 가까운 학교|{role}에게 {dream}의 일과 닿아 있는 수업을 고를 기회가 왔어요.|관심 분야의 공개 수업 신청하기|share|가장 늦게 나오는 아이의 손에 안내지가 가득했어요.|다른 분야 수업도 한 번씩 둘러보기|walk|처음 듣는 과목 앞에서 아이가 걸음을 멈췄어요.
16-18|course|꿈이 꼭 하나여야 하나요|{role}의 진로 계획서에 화살표가 둘 있어요. 어릴 적 꿈도 남아 있네요.|오래된 꿈을 준비할 시간을 함께 찾기|plan|아이 스스로 가장 바쁜 요일부터 한 칸 비워 뒀어요.|두 번째 진로의 장점부터 물어보기|listen|내가 몰랐던 아이의 관심사가 식탁을 가득 채웠어요.
17-18|job|내가 하던 일을 해 본다면|{role}의 과제는 가까운 어른이 하는 일을 관찰하는 거예요.|내가 보낸 하루를 시간표로 그리기|write|별일 없었다고 생각한 날도 빈칸이 몇 개 없었어요.|아이가 내 일을 대신 정리하도록 두기|share|아이는 내가 언제 가장 잘 웃는지부터 이야기했어요.
19-22|keys|조금 멀어진 집|{role}의 첫 독립 생활에 필요한 것이 생각보다 많아요.|첫 달 생활비 계획 함께 세워 보기|plan|빠뜨린 세제와 휴지를 아이가 먼저 찾아냈어요.|아이에게 두 가지 집밥 요리 가르치기|help|며칠 뒤 조금 다른 재료로 만든 한 끼 사진이 왔어요.
20-23|intern|처음 만나는 일의 세계|{role}의 관심은 아직도 {dream} 쪽에 조금 남아 있대요.|관심 직업의 실습 자리 찾아 주기|plan|아이가 궁금한 것을 질문지 끝까지 써 갔어요.|지금 배우는 일의 좋은 점 들어 보기|listen|내가 생각하지 못한 길을 오래 전부터 고민했더라고요.
21-24|recipe|간이 왜 다르지|{role}의 전화예요. 가르쳐 준 대로 했는데 집에서 먹던 맛이 안 난대요.|화면을 보며 같이 국 끓여 보기|make|각자 다른 냄비로 끓인 국을 같은 시각에 먹었어요.|아이만의 새 요리에 이름 붙이기|draw|예전 맛을 찾다 아이 이름이 붙은 새 메뉴가 탄생했어요.|keys-b
24-29|fulfilled|꿈에 닿은 날|{role}의 첫 직업은 어릴 적 종이에 적었던 {job}예요.|어릴 적 꿈을 액자에 담아 주기|make|어린 글씨와 어른의 명함이 같은 자리에 놓였어요.|처음 해 본 일에서 어려웠던 점 듣기|listen|꿈을 이룬 뒤의 고민도 이야기할 수 있어 다행이래요.|fulfilled
24-29|detour|다른 길의 첫날|{role}의 첫 직업은 {job}예요. 어릴 적에 적었던 {dream}와는 달라요.|새 직업을 고른 이유부터 들어 보기|listen|내가 바랐던 길보다 아이가 오래 생각한 길을 알게 됐어요.|첫 월급을 받을 날 기념 달력 만들기|draw|첫 월급 다음 칸에 나와의 저녁 약속을 꼭 적어 주었어요.|detour
27-32|sofa|혼자 쉬는 날|{role}에게 이번 휴일엔 혼자 있고 싶다는 연락이 왔어요.|아이의 휴식 시간을 그대로 지켜 주기|space|쉬고 나서 먼저 연락한 목소리가 한결 밝았어요.|내가 혼자 있을 때 하는 일 공유하기|talk|우리 둘 다 먹고 싶은 것부터 고른다는 걸 알았어요.
30-35|life|어른이 된 아이의 선택|{role}의 친구들이 결혼을 많이 한대요. 정작 아이는 다른 계획이 있어요.|하고 싶은 일을 자세히 물어보기|listen|눈치를 보던 사람이 지도까지 펴 놓고 계획을 말했어요.|내가 서른에 고민하던 일 나누기|talk|우리가 비슷하게 두려워한 일이 하나 있었어요.
35-40|again|다음 직업|{role}의 명함 속 직업이 {job}로 바뀌었어요. 처음부터 다시 배운대요.|아이의 두 번째 출발 축하하기|play|첫 출근 때처럼 손을 흔들었더니 아이가 크게 웃었어요.|다시 공부하는 사람의 동료 되기|plan|서로 다른 문제를 펴 놓고 앉아 같은 시간에 쉬었어요.|moved
36-42|career|내 아이가 누군가의 선배|{role}의 일터에 후배가 왔어요. 어떻게 가르쳐야 좋을지 묻네요.|아이가 배웠던 친절한 말 떠올리기|talk|잊고 있었던 내 말을 아이가 한 문장 그대로 들려줬어요.|신입에게 보여 줄 일의 순서 그리기|draw|보기 편한 순서로 바꾸느라 아이가 화살표 몇 개를 옮겼어요.|kept
40-46|return|손이 바뀌는 때|{role}에게서 앞으로 어떤 도움을 받으면 좋겠냐는 질문을 들었어요.|도움이 필요한 일 한 가지만 부탁하기|listen|내가 할 일과 같이 할 일을 처음 나눴어요.|아직 내가 더 잘하는 일 도와주기|help|아이도 내게 부탁하고 싶은 게 하나 남아 있었어요.
45-49|hill|예전의 내 나이|{role}의 옆모습에서 예전의 내가 보여요. 걸음걸이까지 닮았네요.|거울처럼 서로 걸음 흉내 내기|move|먼저 웃느라 누가 더 비슷했는지 가릴 수 없었어요.|같은 나이의 우리에게 한 줄씩 쓰기|write|서로의 손글씨에는 닮은 부분이 하나도 없었어요.
50-55|box|남겨 둔 신발|{role}의 어린 신발이 상자에 남았어요. 버리기 전에 물어봐야겠어요.|아이의 뜻에 따라 상자 정리하기|space|남기고 싶은 것이 서로 달라서 물어보길 잘했어요.|신발 밑창을 종이에 찍어 남기기|draw|손바닥보다 작았던 발을 아이가 오래 들여다봤어요.
56-64|slow|아이의 흰 머리|{role}의 머리에도 하얀 가닥이 보여요. 우리도 참 오래 살았어요.|서로 처음 흰머리를 본 날 얘기하기|talk|아이에게도 몰래 머리카락을 뽑던 날이 있었대요.|흰머리가 잘 보이는 햇살에서 사진 찍기|draw|같은 쪽으로 고개를 기울인 사진이 한 장 남았어요.
65-74|older|두 사람이 맞는 평일|{role}도 이제 일터를 떠났어요. 하루를 어떻게 보내볼까요?|아이와 함께 동네 수업 알아보기|plan|배우고 싶은 일을 서로 골라 주기로 했어요.|아무 계획 없이 함께 늦은 아침 먹기|space|밥을 다 먹고도 오래 식탁에 앉아 있었어요.
`);

add('memory',`
0-3|shoe|문 앞의 한 켤레|{name}의 작은 물건을 정리하다 그 사람이 많이 보고 싶어졌어요.|함께 걷던 길의 모퉁이까지 가 보기|walk|천천히 돌아온 길에 꽃이 핀 걸 보았어요.|남겨 둔 물건 하나의 사연 적기|write|가장 먼저 생각난 건 별일 없던 날의 웃음이었어요.|partner
0-4|desk|비어 있는 짝꿍 자리|다온을 떠나보내고 옛 학교의 단체 사진을 꺼냈어요.|사진 속 다온에게 안부 전하기|space|보고 싶다는 말을 소리 내어 하고 나니 조금 편해졌어요.|다온을 기억하는 동창에게 전화하기|listen|다온의 별명을 둘이 동시에 말했어요.|daon
3-7|cup|늘 같은 쪽에 놓인 잔|{name}의 차를 놓던 자리에 햇살이 오래 머물러요.|그 자리에 작은 꽃 한 송이 놓기|draw|컵의 금이 간 쪽을 돌려 놓으니 그럴듯한 꽃병이 됐어요.|가까운 사람을 불러 차 대접하기|talk|익숙한 자리에 앉은 사람에게 그 사람 얘기를 들려줬어요.|partner
4-9|farewell|한 사람 몫의 문장|동창들이 먼저 떠난 다온을 위한 글을 모은대요.|다온이 가르쳐 준 놀이 적어 보내기|write|쓰다 보니 놀이 규칙보다 말투가 더 많이 생각났어요.|우리 반 사진에 아이들 이름 적기|share|사진 한 장을 돌려 보며 빈칸을 함께 채웠어요.|daon
6-12|winter|매일 듣던 말|버스 안에서 {name}의 말투를 닮은 목소리를 들었어요.|그 사람만의 인사말 떠올리기|space|몇 번이고 되풀이하니 말끝의 웃음이 생각났어요.|추억이 담긴 말을 지인과 나누기|talk|다른 사람이 기억하는 그 목소리도 다정했어요.
9-18|date|계절이 돌아올 때마다|{name}의 생일이 다가왔어요. 나만의 방법으로 기념하고 싶어요.|그 사람을 생각하며 꽃씨 뿌리기|walk|씨앗마다 흙을 조금씩 덮으며 한참 머물렀어요.|기억 속 목소리에 보낼 짧은 글 남기기|write|대답이 없는 편지에도 반가운 첫 줄을 썼어요.
14-26|lastleaf|문득 찾아오는 날들|{name}의 웃음이 생각나 나도 모르게 웃었어요.|떠오르는 표정을 그림으로 남기기|draw|눈가부터 그려 보니 입꼬리 모양도 돌아왔어요.|오래 간직한 농담 들려주기|share|말을 다 끝내기 전에 먼저 웃어 버렸어요.
`);

// The friendship can continue through the ordinary things the two once did.
// These callbacks require the particular choice that made the memory possible.
add('daon',`
12-15|blue|다온의 파란색|그날 다온과 나눠 쓰던 크레파스가 이제 손톱만 해요.|마지막 파랑으로 조각배 그리기|draw|바다는 뒤집은 공책의 파란 표지가 맡았어요.|파란 조각을 아끼는 이유 들려주기|talk|다온도 자기 몫을 못 버리고 갖고 있었어요.|crayon-a
15-19|borrow|도서관 대출증|크레파스 이후로 다온은 뭘 빌릴 때마다 꼭 허락을 구해요. 오늘은 내 공책이래요.|다온과 모르는 문제 함께 풀기|plan|둘 다 틀린 답 옆에 작은 별을 달았어요.|마음에 걸렸던 그날 이야기 꺼내기|listen|다온은 내 크레파스보다 내가 울던 얼굴을 기억했어요.|crayon-b
23-29|distance|초대받지 못한 저녁|둘 다 잘 아는 사이인데 다온만 모임에 초대받았어요.|나도 끼고 싶었다고 털어놓기|talk|다온은 내가 여전히 모임을 싫어하는 줄 알았대요.|둘만의 단골집에서 저녁 먹기|space|늘 앉던 자리에서 시시한 얘기를 실컷 했어요.
31-40|address|다온의 이삿짐|다온이 이삿짐을 싸다가 학창 시절 시간표를 찾았대요.|시간표대로 딱 하루 보내 보기|play|체육 시간에 뛰다가 종이 치기도 전에 누웠어요.|시간표에 없던 방과 후 기록하기|write|실은 우리가 제일 열심히 한 건 문방구 구경이었어요.
43-52|short|단답으로 끝난 상담|다온에게 일을 그만두고 싶다는 문자가 왔어요. 내 조언에 답이 뚝 끊겼어요.|조언이 너무 빨랐는지 물어보기|listen|듣고 싶은 말은 오늘도 고생했다는 한마디였대요.|아무 얘기 안 해도 되는 낚시 떠나기|space|입질이 한 번도 없어서 다행이라는 생각이 들었어요.
45-55|teen|친구가 된 아이|다온이 아이와 말다툼을 하고 어릴 적 우리는 어땠는지 물어봐요.|우리도 감췄던 비밀 하나 밝히기|talk|둘 다 같은 날 같은 시험지를 숨겼던 걸 알았어요.|아이의 입장이 되어 답장 써 보기|write|쓰고 나니 그 나이의 내가 선명해졌어요.|parent
51-60|quiet|다온의 휴대폰|다온이 매일 긴 영상을 보내요. 다 보고 답하려니 내 저녁이 없어요.|하루에 제일 좋은 하나만 부탁하기|talk|다음 날은 다온이 직접 찍은 5초짜리 노을이 왔어요.|영상 대신 목소리로 웃긴 얘기 나누기|play|마지막 대사를 듣기도 전에 둘 다 웃음이 터졌어요.
58-66|stand|동네 장날의 작은 자리|다온이 쓰지 않는 물건을 내놓을 자리를 맡았어요. 절반은 내 몫이래요.|각 물건의 내력을 써서 붙이기|write|가격표보다 긴 글을 끝까지 읽고 사 간 사람이 있었어요.|가격 대신 물물교환을 제안하기|share|두꺼운 책 한 권이 싱싱한 깻잎 한 봉지가 됐어요.
66-73|role|우리가 만든 작은 모임|다온에게 모임을 소개하고 나니 이번에는 내게 진행을 맡으래요.|다온이 진행하고 나는 뒤에서 돕기|help|처음 떨리던 목소리가 끝날 무렵에는 또렷해졌어요.|둘의 재주를 반씩 섞은 수업 꾸리기|plan|서로의 설명에 딴지를 거는 시간이 제일 인기였어요.|retire-b
70-80|wrist|다온이 놓친 박자|둘이 탁구를 치는데 다온이 손목을 자꾸 매만져요. 아직 지기 싫다고 하네요.|점수 없이 최대한 오래 주고받기|move|열 번을 넘겼을 때 둘이 한편이 된 기분이었어요.|경기 대신 라이벌 인터뷰하기|play|은퇴 계획을 묻자 내일 복귀하겠다고 했어요.
76-84|bell|우리끼리 정한 안부|다온은 매일 전화하기엔 할 말이 없대요. 그래도 서로 잘 지내는지는 알고 싶어요.|아침마다 창밖 온도만 알려 주기|plan|한파가 온 날 처음으로 숫자 옆에 입김 사진이 붙었어요.|별일 없다는 뜻의 그림 만들기|draw|동그라미에 눈 두 개만 찍었는데 웃는 게 보였어요.
79-88|wrong|기억이 서로 다른 날|학교 소풍 날 도시락을 쏟은 게 나였는지 다온이었는지 의견이 갈려요.|두 가지 버전을 다 구술로 남기기|write|둘의 이야기에 공통으로 남은 건 누군가의 계란말이였어요.|소풍 때 먹었던 도시락 다시 싸기|help|뚜껑을 여는 순간 다온도 나도 김밥부터 집었어요.
83-92|move|낯설어진 정류장|다온이 집 근처로 이사한 뒤 처음 만나는 날이에요. 없어진 정류장에서 기다린대요.|익숙한 가게를 기준으로 길 알려 주기|plan|세탁소 간판이 남아 있어서 다행이었어요.|먼저 나가 다온을 데려오기|walk|돌아오는 길에는 다온이 나보다 앞서 걸었어요.
87-95|story|전화 너머의 관객|다온이 눈이 침침해져 좋아하던 연재물을 놓쳤대요.|한 회를 둘의 목소리로 읽기|share|악당 역할을 맡은 다온의 목소리가 제일 신났어요.|다온이 기억하는 데서 뒷이야기 짓기|write|진짜 결말은 이제 몰라도 좋을 것 같아요.
91-100|pair|닳아 버린 손잡이|다온이 오래 쓰던 지팡이의 손잡이가 닳았어요. 같은 걸 다시 찾기 어렵대요.|익숙한 손잡이 모양을 본떠 주기|make|가게에 그림을 가져가니 꼭 맞는 걸 찾아 줬어요.|새 손잡이에 남기고 싶은 글자 묻기|listen|자기 이름보다도 집 전화번호를 적고 싶다고 했어요.
96-105|nickname|성을 뺀 이름|어른들이 붙여 준 별명을 부르는 사람은 우리 둘뿐이라고 다온이 말해요.|그때처럼 멀리서 별명으로 불러 보기|play|다온이 손을 번쩍 들어 대답하는 폼은 그대로였어요.|별명이 생긴 사연을 동네 아이에게 전하기|share|아이 하나가 우리에게 새 별명을 하나씩 더 붙여 줬어요.
`);

add('partner',`
3-9|yearsmeal|비밀 재료|{name}에게 중요한 날 끓여 줬던 국의 맛을 따라 하기가 어려워요.|고향에서 먹던 맛에 대해 더 물어보기|listen|국보다 국을 덜어 주던 사람 얘기를 많이 들었어요.|우리 식으로 새 아침 메뉴 정하기|make|후추를 조금 더 넣은 달걀 요리가 새로운 행운이 됐어요.|yearsone-a
9-18|yearsnight|둘만의 휴일|선물 대신 하루를 함께 보내자던 약속이 슬슬 흐려져요.|각자 하고 싶었던 일을 반나절씩 맡기기|plan|아침엔 야외 농구장에, 저녁엔 작은 극장에 있었어요.|밤늦게라도 처음 만난 곳에 들르기|walk|문 닫은 가게 유리창에 비친 지금의 우리도 꽤 괜찮았어요.|yearsgift-a
30-45|news|기쁜 소식이 겹친 저녁|내 얘기를 하느라 {name}의 좋은 소식을 흘려들었어요.|아까의 이야기를 처음부터 청하기|listen|그 얘기를 할 상대가 나였으면 좋겠다는 말이 남았어요.|기쁜 일 두 개를 담은 축하상 차리기|help|초를 둘 꽂고 한 사람씩 소원을 빌었어요.
36-49|inside|다른 사람 앞에서|{name}에게만 했던 개인적인 얘기가 친구들 웃음거리가 됐어요.|그 자리에서 불편한 마음 밝히기|talk|웃음이 멎고 한 사람이 먼저 미안하다고 했어요.|둘이 있을 때 서로 지킬 선 정하기|plan|다음부터는 얘기를 꺼내기 전에 눈을 맞추기로 했어요.
42-55|letters|두 달치 소포|멀리 지내던 동안 보낸 상자들이 납작하게 접혀 돌아왔어요.|상자 안쪽에 그동안의 소식 그리기|draw|두 장을 붙이니 각자 보던 창밖 풍경이 이어졌어요.|가장 반가웠던 물건 하나씩 뽑기|play|포장지에 묻은 우리 집 냄새가 뜻밖의 일등이었어요.|chance-a
50-62|empty|빈 방에서 무얼 할까|한 사람씩 혼자 보내기로 한 저녁이 요즘은 조금 쓸쓸해요.|따로 보낸 시간에 읽던 책 바꿔 보기|share|같은 문장에 상반된 밑줄을 그은 이유를 들었어요.|한 달에 하루만 서로를 방에 초대하기|talk|첫 초대장을 책상 위에 세워 두고 오래 봤어요.|fight-a
57-68|bicycle|한 대 남은 자전거|{name}에게 자전거를 배울 기회가 생겼어요. 넘어질까 봐 망설여요.|차 없는 운동장에서 뒤를 잡아 주기|move|손을 놓으라는 목소리에 두 팔을 높이 들었어요.|동네의 초보 교실을 함께 찾아보기|plan|제일 나이가 많을 줄 알았는데 또래가 여럿이었어요.
66-77|radio|아침 방송 두 개|나는 뉴스를 듣고 싶은데 {name}의 아침은 노래로 시작해요.|작은 수신기에 이어폰 연결하기|make|같은 방에서 각자의 아침을 갖게 됐어요.|서로에게 들려줄 첫 곡 고르기|share|내가 좋아하는 가수가 부른 모르는 노래를 들었어요.
74-86|signal|두 손가락의 뜻|차 마시자는 손짓을 하던 {name}에게 이웃이 무슨 뜻인지 물었어요.|둘만 아는 몸짓 사전 그리기|draw|그리다 보니 투정 부릴 때의 표정까지 들어갔어요.|이웃을 불러 손짓으로 차 주문받기|play|새로 배운 손짓만으로도 한 상을 다 차렸어요.|echo-b
81-92|season|겨울마다 찾는 옷|{name}의 묵은 외투 주머니 안에서 기다란 종이가 나왔어요. 예전 영화표예요.|그 영화의 제목으로 말놀이하기|play|줄거리는 잊어도 제목은 한 글자도 안 틀렸어요.|지금 다시 보면 어떨지 물어보기|talk|이번에는 주인공의 부모가 눈에 들어올 것 같대요.
90-101|side|어느 쪽에 앉을까|{name}의 곁에 앉는 게 늘 편했는데 요즘은 마주 봐야 표정이 잘 보여요.|작은 식탁을 창가로 옮기기|help|아침에는 눈이 부셔서 둘이 똑같이 찡그렸어요.|좋아하는 표정을 서로 그려 주기|draw|내가 웃을 때 가장 먼저 움직이는 곳이 눈썹인 줄 처음 알았어요.
`);

add('child',`
2-5|rain|빗속에서 보내는 신호|{role}의 작은 장화가 물웅덩이 앞에서 멈췄어요. 눈치를 살피네요.|먼저 장화로 물결 만들기|play|자기 발에서 물이 멀리까지 가는 걸 한참 구경했어요.|빗물이 흘러가는 길 따라가기|walk|길 끝에 달팽이 하나가 있어서 둘 다 엎드렸어요.
5-8|lost|사라진 인형|{role}의 잠자리 인형이 보이지 않아요. 새것은 싫다고 해요.|기억하는 마지막 장소부터 되짚기|plan|유치원 그림 속 자동차를 보고 뒷좌석에서 찾아냈어요.|돌아올 인형을 위한 작은 이불 짓기|make|천 조각을 고르다가 수건 사이에 낀 인형을 찾았어요.
7-10|question|교문에서 한 걸음 뒤로|{role}도 친구들처럼 혼자 교문을 지나고 싶대요.|집으로 오는 길의 표지판 익히기|walk|돌아오는 길은 아이가 나를 안내해 줬어요.|멀어져도 보이는 작별 인사 만들기|draw|두 손을 머리 위로 올리면 안녕이라는 약속이 생겼어요.
11-14|partner|번갈아 드는 가방|{role}의 가방 안에 친구 물건이 잔뜩 있어요. 당번이라고 둘러대요.|둘 사이에 있었던 일 차분히 듣기|listen|싫다고 말해도 친구가 남을지 걱정하고 있었어요.|거절하는 말 역할 바꿔 연습하기|talk|목소리가 작아도 끝까지 말할 수 있게 기다렸어요.
14-18|photo|내가 허락한 사진|{role}의 어릴 적 사진을 친척에게 보여 줬더니 아이가 화났어요.|보여 주기 전에 묻겠다고 약속하기|talk|내 사진도 아이가 먼저 허락을 구하기 시작했어요.|공개해도 좋을 앨범을 같이 만들기|make|아이의 선택에는 늘 친구와 함께한 모습이 있었어요.
18-23|quiet|탈락한 날의 저녁|{role}에게 기다리던 결과가 나왔어요. 불합격이래요. 방문이 닫혀 있어요.|대답을 재촉하지 않고 간식 놓기|help|문이 열리고 둘이 먹자며 접시를 내밀었어요.|내가 떨어졌던 날의 편지 써 주기|write|편지 아래에 아이가 오늘 날짜만 조그맣게 적었어요.
21-26|budget|첫 예산의 허점|처음 독립할 때 같이 짰던 예산표를 {role}에게서 다시 받았어요.|빠뜨린 항목을 함께 찾아보기|plan|선물과 경조사라는 칸이 따로 생겼어요.|첫 독립을 준비하는 이웃과 표 나누기|share|모르는 사람을 위해 아이가 주의 사항까지 적었어요.|keys-a
24-30|doorstep|자주 내려오라는 말|{role}에게 명절마다 집에 와 달라는 말이 부담스럽대요.|올해는 내가 먼저 아이 동네에 가기|walk|두 정거장마다 갈아타야 하는 이유를 몸으로 알았어요.|서로 오고 싶은 때를 따로 이야기하기|listen|북적이는 날보다 조용한 평일에 만나고 싶다고 했어요.
28-36|detourmap|두 번째 길에 선 이정표|{role}에게 어릴 적 꿈을 따랐으면 어땠을지 물었어요. 지금 하는 일도 꽤 좋대요.|두 직업에서 닮은 부분 짚어 보기|plan|아이에게는 두 길이 갈라진 적이 한 번도 없었대요.|그날 아이가 들려준 이유 되짚어 보기|talk|예전에 못 알아들은 말이 이제야 이해됐어요.|detour-a
31-39|map|접었던 지도|{role}에게서 여행 사진이 왔어요. 서른 즈음 식탁에 펼쳤던 그 지도의 끝이래요.|아이의 사진을 지도에 붙여 놓기|draw|한쪽 귀퉁이를 더 펴니 다음 목적지가 나왔어요.|그동안 생각한 새로운 계획부터 듣기|listen|이제는 익숙한 동네도 제대로 보고 싶다고 했어요.|life-a
34-43|shift|주말이 서로 다를 때|{role}에게 쉬는 날이 언제냐고 물을 때마다 답이 달라요.|쉬는 날 아침에만 짧게 연락하기|space|점심때 느긋하게 답장이 오기 시작했어요.|아이의 근무표 읽는 법 익히기|plan|색깔로 칠해 놓으니 이틀 연속 쉬는 날이 얼마나 드문지 알았어요.
39-48|own|물어보기 전에|{role}에게 일 걱정을 꺼내자 대뜸 해결 방법부터 얘기해요. 어딘가 익숙해요.|내가 똑같이 굴었던 적 물어보기|listen|아이도 내 표정을 보고 그때의 자기를 알아봤대요.|듣기와 돕기 중 원하는 쪽 정해 말하기|talk|다음 통화는 둘 다 듣는 사람이 필요하다는 말로 시작했어요.
43-52|carry|같이 하기로 한 일|도움이 필요하다고 꺼냈던 그 일을 요즘 {role} 혼자 처리하고 있어요.|내 몫을 다시 나누자고 제안하기|talk|다시 내가 맡은 작은 부분이 생각보다 반가웠어요.|시간을 아끼는 도구 함께 만들어 보기|make|매번 찾던 종이들을 한 번에 꺼낼 수 있게 됐어요.|return-a
47-56|trip|아이가 안내하는 하루|{role}의 단골집에 처음 들어섰어요. 주인이 내 얼굴을 알아봐요.|평소 내 얘기를 어떻게 했는지 듣기|listen|내가 늘 잊는 생일을 이 집에서는 꼬박 챙겨 줬대요.|우리 집 방식으로 한 접시 나누기|share|주인은 두 사람의 젓가락질이 아주 똑같다고 했어요.
51-60|voice|닮아 가는 목소리|{role}의 전화 목소리를 듣고 누군가 나인 줄 알았대요.|같은 글을 번갈아 읽어 녹음하기|make|숨을 멈추는 위치가 놀랄 만큼 비슷했어요.|전화로 서로의 말버릇 흉내 내기|play|내가 그런가, 하고 동시에 되묻다가 웃었어요.
56-65|room|오래 빈 책상|오랫동안 보관한 {role}의 책상을 이제 다른 곳으로 보내려고 해요.|서랍에 새긴 이름을 종이에 떠 두기|draw|지우려다 만 이름 아래 작은 하트까지 묻어났어요.|책상이 필요한 어린이에게 건네기|help|아이가 앉자마자 두 다리를 흔드는 걸 같이 봤어요.
61-68|things|아이의 정리 목록|{role}의 퇴직 무렵에 남기고 싶은 일 목록을 읽었어요. 내 이름이 있어요.|함께해 보고 싶은 일에 별표 달기|plan|그중 하나는 오늘 당장 할 수 있는 일이었어요.|내가 아직 해 보지 못한 일 털어놓기|talk|아이도 똑같이 무서워서 못 해 본 게 있다네요.
66-75|lunch|둘 다 어르신|{role}에게도 경로 우대를 해 준대요. 아이는 아직도 내 표부터 사려고 해요.|각자 표를 사고 가장 먼 역까지 가기|walk|도착해서야 서로의 표에 찍힌 숫자를 보고 웃었어요.|표 두 장으로 오늘의 기념품 만들기|draw|작은 종이 두 장 사이에 우리가 함께한 햇수가 들어갔어요.
70-81|list|내가 기억하는 네 첫말|{role}도 오래전 말투를 잘 떠올리지 못해요. 내가 기억하는 얘기가 있어요.|첫말부터 지금까지 작은 사전 만들기|write|잘못 발음한 말 하나가 아직도 우리 집에서 쓰여요.|요즘 아이가 즐겨 쓰는 말 새로 배우기|listen|어려운 말은 아니었는데 오늘 같이 들으니 더 좋았어요.
`);

add('memory',`
2-8|leaflet|한 장 남은 파란 종이|다온과 같이 그린 바다를 보니 책상을 맞붙이던 소리까지 들리는 듯해요.|옛 그림의 끝에 지금 사는 집 더하기|draw|창문 하나는 꼭 바다를 향하도록 그렸어요.|그 바다를 교실 아이들에게 보여 주기|share|두 장이 왜 붙어 있는지 궁금하다는 손이 제일 먼저 올라왔어요.|crayon-a
3-10|film|수요일의 빈 좌석|다온과 은퇴 뒤 처음 영화를 보러 갔던 극장이 문을 닫는대요.|마지막 상영 날 뒷자리에 앉기|space|영화가 끝나고도 한참 자막을 읽었어요.|그날 다온이 했던 평을 적어 보내기|write|직원이 매표소 옆에 작은 종이를 붙여 줬어요.|retire-a
4-14|music|아직 남아 있는 두 번째 소리|{name}의 악기 소리가 든 우리 연주를 오랜만에 들어요.|녹음에 맞춰 내 부분 다시 연주하기|play|박자를 놓쳤는데 그 사람도 같은 곳에서 틀렸어요.|당시 녹음 선물을 받은 사람 찾아가기|walk|그 집에도 소중한 이름으로 같은 소리가 남아 있었어요.|concert-b
8-16|namecard|명함 뒷면의 글씨|{name}의 마지막 명함 뒤에 내가 써 준 말이 보여요. 종이 끝이 다 닳았어요.|작은 투명 봉투에 명함 넣어 두기|make|둘 다 읽히도록 뒤가 비치는 것을 골랐어요.|지금 더 덧붙이고 싶은 말 적어 보기|write|나를 웃게 하던 일이라는 한 줄이 늘었어요.|lastwork-a
12-24|ordinary|뜻밖에 돌아온 물건|{name}의 오래된 우산이 이웃집에 있었대요. 손잡이에 이름표가 남았어요.|우산을 빌려주던 날 이야기 듣기|listen|쏟아지던 비를 맞으면서도 웃고 있었대요.|다시 필요한 사람이 빌리게 두기|help|비 오는 날마다 그 우산은 현관을 떠났다가 돌아왔어요.
20-35|addressbook|덮어 둔 주소록|{name}의 옛 주소가 적힌 수첩이 나왔어요. 집은 사라지고 지명도 바뀌었어요.|기억나는 집 앞의 골목 그려 보기|draw|아무리 생각해도 틀림없는 가게 하나부터 그렸어요.|같은 동네에 살던 사람과 기억 나누기|talk|서로 반씩 기억하던 가게 이름이 비로소 완성됐어요.
`);
