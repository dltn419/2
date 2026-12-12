// Record complete years only. Extra decisions are part of the story, but do not
// get a second vote in the happiness average or duplicate a salary.
import { CAREERS, pick, spiritChoices } from './content.mjs';
import { assets, DREAM_OPTIONS, DREAMS, familyDream } from './life.mjs';
import { statNumber } from './units.mjs';
import { meanJoy } from './wellbeing.mjs';
import { workplaceMemory } from './turning.mjs';

export function yearRecord(life, salary) {
  return [life.stats.health, life.stats.joy, statNumber('money',assets(life).total), statNumber('money',salary)];
}

// Gross household inflow. Moving a deposit, withdrawing savings and
// recovering invested principal merely change the form of existing assets.
export function householdIncome(life,option,sources=[],event) {
  const amount = effect=>Math.max(0,statNumber('money',effect?.money??0));
  let total = amount(event?.effect);
  if (!['move','savings-payout'].includes(option.action?.kind)) total+=amount(option.effect);
  for(const {id,effect} of sources) {
    if(id==='retirement-payout') continue;
    const principal=id.startsWith('investment-') ? life.path.investments?.[Number(id.slice(11))]?.amount ?? 0 : 0;
    total+=Math.max(0,amount(effect)-statNumber('money',principal));
  }
  return total;
}

function extremes(years) {
  const size = Math.min(5, years.length);
  if (!size) return {};
  let best, hardest;
  for (let i = 0; i <= years.length - size; i++) {
    const window = years.slice(i,i+size);
    const total = window.reduce((n,h) => n+h.snapshot[1],0);
    const span = {start:window[0].age, end:window.at(-1).age, total};
    if (!best || total > best.total) best=span;
    if (!hardest || total < hardest.total) hardest=span;
  }
  return {best, hardest: best.total === hardest.total ? null : hardest};
}

export function ledger(life) {
  const history = life.history.filter(h=>h.choiceId && h.type!=='child');
  const years = history.filter(h=>h.snapshot);
  const points = years.map(h=>[h.age,...h.snapshot.slice(0,3)]);
  const jobs = [];
  const hobbies = new Map();
  for (const h of history) {
    if (h.career && jobs.at(-1)?.id!==h.career) jobs.push({id:h.career,age:h.decisionAge});
    if (h.hobby) {
      const item=hobbies.get(h.hobby) ?? {name:h.hobby,start:h.decisionAge,count:0};
      item.last=h.decisionAge;
      item.count++;
      hobbies.set(h.hobby,item);
    }
  }
  const careers = Object.entries(life.path.workYears??{}).filter(([id,n])=>n && CAREERS[id])
    .sort(([a,x],[b,y])=>y-x || a.localeCompare(b));
  const dream = life.path.dreams.find(d=>d.field!=='explore') ?? life.path.dreams[0];
  const track = DREAM_OPTIONS[dream?.field] ?? DREAMS[dream?.field];
  const fields = track?.fields ?? [dream?.field];
  const match = jobs.find(({id})=>[CAREERS[id]?.field,...CAREERS[id]?.related??[]].some(f=>fields.includes(f)));
  return {
    points, jobs, ...extremes(years), average:meanJoy(life),
    dream:track ? {age:dream.age,label:track.label,match:match?.id} : null,
    choices:history.length, achievements:history.filter(h=>h.achievement).length,
    income:history.reduce((sum,h)=>sum+(h.income??0),0),
    wages:years.reduce((sum,h)=>sum+h.snapshot[3],0),
    peak:points.reduce((top,p)=>p[3]>top[3]?p:top,points[0]??[life.age,0,0,0]),
    longest:careers[0], hobbies:[...hobbies.values()].sort((a,b)=>(b.last-b.start)-(a.last-a.start)||b.count-a.count)
  };
}

export function spiritMenu(life, visits) {
  const visited = id=>visits.some(v=>v.id===id);
  const cards = spiritChoices(life,visits);
  const extra = (id,title,detail,mark) => {
    if (!visited(id)) cards.push(pick(id,title,detail,mark,{}));
  };
  if(!life.career && life.end?.ledger?.longest) extra('workplace','예전 일터 둘러보기','오래 머물렀던 곳에서 나의 흔적을 찾아요.','house');
  if(life.path.people?.daon?.deceasedAt!=null) extra('tree','나무 아래에서 다온 만나기','아주 오래전의 운동장에 함께 서요.','leaf');
  if(life.path.romance?.deceasedAt!=null) extra('meeting',life.path.romance.name+' 곁에 앉기','한동안 못 나눈 안부가 있어요.','heart');
  const hobby = life.end?.ledger?.hobbies[0];
  if(hobby) extra('hobby-place',hobby.name+'의 흔적 찾기',hobby.start+'살에 시작한 취미를 돌아봐요.','spark');
  if(life.history.some(h=>h.choiceId?.startsWith('guide-'))) extra('pupil','후배 유진을 만나러 가기','일을 전해 주던 날의 기록을 찾아봐요.','book');
  cards.push(pick('successor','다음 세대로 이어 살기','지금까지의 방문 기록은 앞 세대의 기록장에 남아요.','sprout',{}));
  return cards;
}

export function spiritStory(life, id) {
  const {path, history} = life;
  const chose = k=>history.some(h=>h.choiceId===k);
  const hobby = life.end?.ledger?.hobbies[0];
  const remembered = history.findLast(h=>h.achievement)?.achievement;
  const friendLost = path.people?.daon?.deceasedAt!=null;
  const partner = path.romance?.deceasedAt==null && path.romance?.name;
  switch (id) {
    case 'family-dream':
      if (partner && !path.children.length) return partner+'의 꿈에 잠깐 들렀어요. 둘이서 나란히 설거지를 했어요. 다 씻은 그릇을 한 번 더 헹구는 사이 아침이 왔어요.';
      if (!path.children.length && !partner) return '나를 가족처럼 여기던 사람의 꿈에 다녀왔어요. 골목이 너무 짧아 우리는 한 바퀴 더 돌았어요.';
      return '가족의 꿈에 잠시 머물렀어요. '+familyDream(life);
    case 'funeral':
      if(chose('talent-back-to-class')) return '한 선생님이 접은 종이를 펴 놓고 갔어요. 아이들이 직접 그린 게임판이었어요. 틀린 답에서 시작하는 길이 가장 길었어요.';
      if(chose('repair') && path.children.length) return '아이가 한참 사진을 고르더니 내 옆에 앉았어요. “그날 얘기를 다시 꺼내 줘서 고마웠어.”';
      if(remembered) return '누군가 ‘'+remembered+'’ 이야기를 꺼냈어요. 내 사진 앞에 모인 사람들은 저마다 기억하는 장면이 조금씩 달랐어요.';
      if(hobby) return '빈소 한편에서 '+hobby.name+' 이야기가 들려왔어요. 내가 처음 시작한 게 '+hobby.start+'살 때였다는 걸 기억하는 사람이 있었어요.';
      if(partner) return partner+'의 손이 액자를 두 번 닦았어요. 이미 먼지 한 톨 없었지만 이번에는 잠시 내 뺨에 손이 머물렀어요.';
      return '오래된 사진 한 장을 두고 누가 찍어 준 사진인지 다들 기억을 더듬었어요. 내 웃음소리를 흉내 내는 바람에 한 사람씩 따라 웃었어요.';
    case 'workplace': return workplaceMemory(life) || '늘 서 있던 자리에서 오늘 일을 막 배운 사람이 첫인사를 건넸어요.';
    case 'tree': return chose('map') ? '운동장 끝에서 다온이 지도를 접으며 말했어요. “이번에는 네가 좀 늦었네.” 우리는 키가 나무 밑동만 하던 그때로 돌아갔어요.' :
      '운동장에서 다온이 가방을 흔들었어요. 내 걸음이 어느새 그때처럼 폴짝폴짝 빨라졌어요.';
    case 'meeting': return path.romance.name+' 옆에 앉자 빈자리만큼 담요가 펼쳐졌어요. 어디부터 얘기할지 생각하다가 둘이 동시에 웃었어요.';
    case 'pupil': return history.some(h=>/^guide-.+-book$/.test(h.choiceId)) ?
      '유진과 펴낸 사례집 모서리가 너덜너덜해졌어요. 첫 장에 실린 우리 둘의 실수 옆에, 연필로 세 번째 실수가 적혀 있어요.' :
      '유진이 새로 온 사람 옆에 의자를 끌어다 앉았어요. 내가 알려 준 방법에 자기가 찾은 방법을 하나 더 보태서요.';
    case 'hobby-place': {
      const last = history.findLast(h=>h.hobby===hobby.name);
      return '‘'+last.title+'’이라고 적어 둔 '+last.decisionAge+'살의 기록을 찾았어요. '+(hobby.count>1?'처음 시작한 날의 서툰 글씨와 나란히 펼쳐 보았어요.':'처음 해 보던 그날이 어제 일처럼 또렷했어요.');
    }
    case 'neighborhood':
      if (chose('reunion')) return friendLost ? '운동장 구석 나무 그늘이 두 사람 자리만큼 길어졌어요. 지도에 별을 그려 둔 자리에 새 잎이 났어요.' :
        '다온이 운동장 나무 아래에서 오래된 지도를 펴고 있었어요. 별표 옆에 아주 작은 별을 하나 더 그려 넣었어요.';
      if (path.home?.kind==='own') return '내가 살던 집에 다른 색 커튼이 걸렸어요. 볕이 잘 드는 창가만큼은 새로 이사 온 사람도 금방 알아챘나 봐요.';
      if (path.children.length) return '아이와 보폭을 맞추느라 천천히 건너던 길이에요. 신호가 바뀌자 작은 손 두 개가 서로를 꼭 잡고 건너가요.';
      return '늘 걷던 골목의 낡은 보도블록 하나가 새것으로 바뀌었어요. 나도 모르게 예전처럼 거기만 살짝 건너뛰었어요.';
  }
}
