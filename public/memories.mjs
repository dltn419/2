import { duties } from './trades.mjs';
import { CAREERS, STATS, pick } from './content.mjs';
import { workStoryStatus } from './work-stories.mjs';

export const holidays = [25,26,29,31,32,36,39,43,47,51,55,59,62,66,70,74,78,82,86,90,94,98,102,106];
const outings = [
  ['섬에서 하룻밤 보내기','첫 배를 타러 나오니 수평선이 분홍빛이었어요.'],
  ['도자기 공방 빌리기','서툰 손자국이 남은 그릇이 제일 마음에 들었어요.'],
  ['밤 기차 타기','눈을 뜨니 창밖에 바다가 펼쳐졌어요.'],
  ['야외 공연 보러 가기','돌아오는 길에도 마지막 곡을 흥얼거렸어요.'],
  ['산장 예약하기','불을 끄자 지붕에 떨어지는 빗소리만 들렸어요.'],
  ['고향에서 주말 보내기','기억 속 커다란 문이 어깨 높이였어요.'],
  ['열기구 타기','우리 동네가 손바닥 안에 쏙 들어왔어요.'],
];
const projects = [
  ['사진 달력','12월에 넣을 사진을 고르다가 한참 웃었어요.'],
  ['작은 텃밭','첫 수확은 딱 한 입 분량이었어요.'],
  ['동네 맛 지도','제일 작은 가게에 별을 세 개나 그렸어요.'],
  ['소리 일기','녹음을 다시 들으니 말보다 웃음이 더 길었어요.'],
  ['나무 의자','흔들리던 다리 하나를 고치자 창가에 내 자리가 생겼어요.'],
  ['그림 동화','마지막 장에는 다음 이야기를 그릴 자리를 남겼어요.'],
];
const free = [
  ['예전 사진처럼 포즈 잡기','표정은 똑같은데 웃음 주름이 조금 달라졌어요.'],
  ['냉장고 속 재료로 요리하기','다시 만들려고 재료를 적어 뒀어요.'],
  ['좋아했던 노래 들어 보기','잊은 줄 알았던 가사가 입에서 술술 나왔어요.'],
  ['해 뜰 때 옥상에 오르기','가로등이 하나씩 꺼지는 모습을 처음 봤어요.'],
  ['단골집 주인과 수다 떨기','늘 먹는 메뉴에 얽힌 사연을 들었어요.'],
];
const card=(id,title,detail,effect,narration,mark='link')=>pick(id,title,detail,mark,effect,{narration});
export function holiday(life) {
  const {age,path,history=[]}=life, i=holidays.indexOf(age);
  const [trip,end]=outings[i%outings.length], [goal,result]=projects[i%projects.length], [day,line]=free[i%free.length];
  const spouse=path.married!==null, child=path.children.length ? i%path.children.length : -1;
  const person=child>=0 && i%3!==0 && age-path.children[child]>=5 ? (age-path.children[child])+'살 '+(child?'둘째':'첫째') : spouse ? path.romance?.name??'배우자' : '오랜 친구 다온';
  const last=history.findLast(h=>h.choiceId?.startsWith('time-project-'));
  const cards=[
    card('time-trip',trip,person+'에게 여행 계획을 보여 줘요.',{money:-5,joy:5},end,'sun'),
    card('time-project-'+i,goal+' 만들기','같이 한 가지를 완성해 봐요.',{money:-2,joy:3,bond:1},result,'spark'),
    card('time-free',day,'돈을 쓰지 않고 하루를 즐겨요.',{joy:2},line),
    card('time-alone',['읽다 만 책과 하루 보내기','늦잠 자고 느긋하게 쉬기','혼자 동네 한 바퀴 돌기','방 안에서 음악 듣기'][i%4],'약속을 다음으로 미뤄요.',{joy:3,bond:-1},'혼자만의 시간이 반가웠어요. 미뤄 둔 약속이 조금 마음에 걸렸어요.','leaf'),
  ];
  if(last && !history.some(h=>h.choiceId==='share-'+last.choiceId)) cards.unshift(card('share-'+last.choiceId,'그때 만든 작품 꺼내기',last.decisionAge+'살의 ‘'+last.title+'’ 이야기를 들려줘요.',{bond:3,art:2},person+'의 기억에는 내가 깜빡한 장면까지 남아 있었어요.'));
  return {key:'time',title:person+'의 빈 주말',detail:spouse?'가족 달력에 빈칸이 생겼어요. 어떻게 보낼까요?':'다온에게서 “이번 주말에 시간 돼?” 하고 연락이 왔어요.',choices:cards,fallback:'time-free'};
}

const gifts=[
  ['health',70,'마을 계주 마지막 주자','결승선 앞에서 뒤처진 친구에게 손을 내밀었어요.',{health:-3,bond:5,joy:4}],
  ['learning',65,'동네 과학관 해설자','어려운 말을 걷어 내니 맨 뒷줄에서도 손이 올라왔어요.',{health:-2,bond:4,joy:4}],
  ['art',55,'첫 개인전','내 그림 앞에서 누군가 오래 멈춰 섰어요.',{money:-3,joy:6,bond:3}],
  ['bond',65,'사라질 가게를 살린 모임','단골들이 번갈아 가며 가게 일을 돕기로 했어요.',{health:-2,joy:5,learning:3}],
  ['money',90,'동네 장학회 설립','첫 장학생이 보낸 입학식 사진을 책상에 놓았어요.',{money:-12,bond:7,joy:5}],
  ['joy',75,'웃음을 모은 짧은 영화','상영이 끝나자 관객들이 자기 이야기도 찍어 달라고 했어요.',{art:5,bond:3,health:-1}],
];
export function addMemories(life,entry) {
  const {age,path,history,stats}=life;
  if(path.service?.status==='serving' || path.militaryTraining || entry.choices.some(c=>c.id==='retire') && !entry.choices.some(c=>c.id==='mentor-work')) return entry;
  const choices=[...entry.choices], past=id=>history.find(h=>h.choiceId===id);
  if(age===9 && path.legacy) choices.push(card('heirloom','물려받은 상자 열기',path.legacy+' 이야기를 읽어요.',{learning:3,art:2},'상자 바닥에 내 이야기를 적을 빈 공책도 있었어요.'));
  if(age===16 && past('heirloom')) choices.push(card('inherit','가족의 기록 이어 쓰기',path.legacy+' 다음 장에 내 꿈을 적어요.',{joy:3,learning:3},'서로 다른 두 사람의 글씨가 한 권에 남았어요.'));
  if(age===8) choices.push(card('desk','짝꿍 다온과 비밀 지도 그리기','학교에서 제일 좋아하는 곳을 표시해요.',{art:2,bond:2},'다온이 운동장 구석 나무에 별을 그렸어요.'));
  if(age===17 && past('desk')) choices.push(card('map','다온과 별표를 따라가기','아홉 해 전 지도를 펼쳐요.',{bond:4,joy:3},'나무 아래에서 스무 해 뒤 다시 만나기로 했어요.'));
  if(age===37 && past('map')) choices.push(card('reunion','스무 해 전 약속 지키기','학교 운동장의 나무를 찾아가요.',{money:-2,bond:5,joy:5},'나보다 먼저 온 다온이 나무에 기대 손을 흔들었어요.'));
  if(age===45 && entry.choices.some(c=>c.id==='care-visit')) entry={...entry,title:'다온에게서 온 전화',detail:past('reunion')?'“그날 나무 앞에서 찍은 사진, 아직 있어?”':'“나 다온이야. 학교 앞 문방구 기억나?”'};
  if(age===53 && entry.choices.some(c=>c.id==='care-visit')) entry={...entry,title:'부모님의 낡은 사진첩',detail:'내 나이였던 부모님의 사진이 나왔어요. 그때는 어떤 꿈이 있었을까요?'};
  if(age===43 && life.career && path.retired===null && !entry.choices.some(c=>c.id==='marry')){
    const plan=path.children.length?'아이의 발표회':path.married!==null?'결혼기념일 여행':'다온과의 여행';
    entry={...entry,title:'출장과 '+plan,detail:'새 팀을 맡으면 약속한 날에 집을 비워야 해요.'};
    choices.unshift(card('away-team','다른 지역의 팀 맡기',plan+' 대신 '+CAREERS[life.career].title+' 경력을 살려 새 일을 맡아요.',{money:8,bond:-3,health:-3},'첫 출장은 잘 끝났지만 휴대폰에 부재중 전화가 쌓였어요.'),
      card('kept-promise',plan+' 지키기','새 팀을 맡을 기회는 동료에게 넘겨요.',{joy:4,bond:5},'“진짜 왔네!” 나를 보자마자 환한 얼굴로 뛰어왔어요.'));
  }
  if(age===47 && past('away-team')) choices.push(card('repair','미뤘던 약속 다시 잡기','출장 때 못 지킨 약속을 꺼내요.',{money:-3,bond:6},'“그날은 서운했어.” 늦게나마 속마음을 들었어요.'));
  if(age===47 && past('kept-promise')) choices.push(card('return-team','그때의 동료와 일하기','4년 전 팀을 맡았던 동료가 함께하자고 해요.',{money:5,health:-2,bond:2},'이번에는 일정을 먼저 조율하고 함께 출발했어요.'));
  const work=workStoryStatus(life);
  if(work?.record && path.retired===null && age>work.at && (age-work.at)%5===0){
    const id='guide-'+work.career, taught=past(id);
    if(!taught) choices.push(card(id,'후배 유진에게 비결 전하기',work.record+' 당시의 노트를 함께 봐요.',{health:-2,bond:5,learning:2},'유진이 내 방식에서 더 편한 방법을 하나 찾아냈어요.'));
    else if(!past(id+'-next')) choices.push(card(id+'-next','유진에게 다음 일 맡기기',taught.decisionAge+'살에 가르친 후배가 이제 팀을 이끌겠대요.',{health:3,bond:4},'유진이 회의를 마칠 때까지 한 번도 끼어들 필요가 없었어요.'));
    else if(!past(id+'-book')) choices.push(card(id+'-book','유진과 사례집 펴내기',work.record+' 이후 바뀐 점을 모아요.',{art:4,money:3},'첫 장에는 유진의 첫 실수와 내 첫 실수가 나란히 실렸어요.'));
  }
  if(age>=20 && age%3===2 && choices.some(c=>c.chapter)){
    const available=gifts.filter(([k,min])=>stats[k]>=min && !past('gift-'+k));
    const gift=available.find(([k])=>!history.slice(-12).some(h=>h.offeredGift===k)) ?? available[0];
    if(gift){
      const [k,min,title,line,effect]=gift;
      choices.unshift({...card('gift-'+k,title,STATS[k].label+' '+min+' 이상으로 열린 기회예요.',effect,line,STATS[k].mark),achievement:title});
      for(const [i,c] of choices.entries()) choices[i]={...c,offeredGift:k};
    }
  }
  return work ? responsibility(life,work,{...entry,choices}) : {...entry,choices};
}


function responsibility(life,work,entry) {
  const {age,history,career}=life;
  const name=duties[work.career];
  if(!name || age===43 || age<29 || age>=60 || !entry.choices.some(c=>c.chapter)) return entry;
  const id='duty-'+work.career+'-';
  const last=history.findLast(h=>h.choiceId?.startsWith(id));
  const prior=history.findLast(h=>h.duty?.startsWith(id));
  if(prior && age-prior.decisionAge<3) return entry;
  const step=prior ? Number(prior.duty.slice(id.length))+1 : 0;
  const stages=[
    ['처음 맡은 일','예정보다 시작이 빨라졌어요. 누구와 준비할까요?','내가 먼저 시작하기','동료에게 도움 청하기','남들보다 하루 먼저 문제를 발견했어요.','유진이 일을 반씩 나눠 맡자고 했어요.'],
    ['첫 고비','일정이 밀려 쉬는 날까지 써야 할 것 같아요.','추가 근무 맡기','유진과 일정 다시 짜기','일은 제때 끝났지만 저녁 약속을 놓쳤어요.','서로 바쁜 날을 바꿔 둘 다 주말을 지켰어요.'],
    ['뜻밖의 항의','현장 사정을 더 들어 달라는 의견이 왔어요.','직접 찾아가 듣기','익명 의견함 열기','한 시간의 대화 끝에 가장 불편한 점을 알아냈어요.','말수가 적던 동료도 긴 편지를 남겼어요.'],
    ['다른 지역의 제안','옆 도시에서도 같은 일을 시작한대요.','한 달 출장 가기','우리 일터로 초청하기','낯선 곳에서 첫 주를 버틴 뒤 내 방식이 통했어요.','손님이 오히려 우리에게 새 요령을 가르쳐 줬어요.'],
    ['남은 예산','마지막 한 번의 기회예요. 어느 쪽에 힘을 쓸까요?','외부 발표 준비하기','동료들의 연수 맡기','발표를 들은 다른 팀이 협업을 제안했어요.','동료들이 돌아가며 자신의 실수담을 털어놨어요.'],
    ['책임자가 비는 날','팀에서 다음 책임자를 찾고 있어요.','책임자 겸임하기','유진을 추천하기','명패가 하나 늘고 퇴근이 늦어졌어요.','유진이 첫 회의에서 내 아이디어를 소개했어요.'],
    ['십 년 넘게 쌓인 기록','초창기 자료를 찾는 사람이 있어요.','자료를 묶어 출간하기','옛 동료 초대하기','첫 독자는 한때 함께 일했던 신입이었어요.','다들 같은 실수를 아직 기억하고 있었어요.'],
    ['마지막 인수인계','새 팀이 우리 일을 이어받아요.','현장에서 끝까지 돕기','다음 팀에 맡기기','마지막 날 내 자리에 감사 편지가 쌓였어요.','새 팀이 처음부터 자기 방식대로 해냈어요.'],
  ];
  if(!stages[step]) return entry;
  const [title,detail,a,b,x,y]=stages[step];
  const chapter=id+step, skill=CAREERS[career].payStat??'learning';
  const mentored=last?.choiceId.endsWith('-b');
  const previous=last && last.decisionAge===prior?.decisionAge?last.decisionAge+'살에 ‘'+last.title+'’ 선택. '+(mentored?'함께 만든 기록이 남았어요. ':'직접 쌓은 경험이 있어요. '):'';
  const left={health:-2,money:[2,5,1,6,3,6,4,2][step],joy:1};
  if(previous && !mentored) left.health++;
  if([1,3,5].includes(step)) left.bond=-2;
  const right={bond:previous && mentored?5:3,joy:2,money:[0,0,-1,-2,-2,0,-2,0][step]};
  const gain=skill==='money'?'learning':skill;
  right[gain]=(right[gain]??0)+2;
  const options=[card(chapter+'-a',name+' · '+a,name,left,x,'book'),
    card(chapter+'-b',b,'동료와 함께 방법을 찾아요.',right,y)];
  options[0].detail=['초반 준비를 혼자 맡아요.','저녁 약속을 미뤄요.','현장에 시간을 써요.','집을 오래 비워요.','발표 자료를 직접 만들어요.','맡은 일이 두 배가 돼요.','원고를 마감해요.','마지막 근무까지 함께해요.'][step];
  return {...entry,title:name+' · '+title,detail:previous+detail,choices:[...options.map(c=>({...c,chapter})),...entry.choices].map(c=>({...c,duty:chapter}))};
}
