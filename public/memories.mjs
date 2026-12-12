import { statText } from './units.mjs';
import { vocations } from './vocations.mjs';
import { context, eligible, ranked } from './variety.mjs';
import { schoolEvents } from './school-events.mjs';
import { dailyStories, recentInvitations } from './chapters.mjs';
import { hobbyOptions } from './hobbies.mjs';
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
// One set per free weekend. Leaving a project on the shelf is a choice too.
outings.push(
 ['철새 도래지 가기','날개가 한꺼번에 펴지자 하늘빛이 바뀌었어요.'],
 ['근교 목장 방문하기','어린 양이 돌아가는 길까지 따라왔어요.'],
 ['인형극 보러 가기','커튼 뒤에서 인형들이 한 번 더 인사했어요.'],
 ['수상 버스 타기','물 위에서 처음으로 다리 밑 그림을 봤어요.'],
 ['박물관 야간 개장 가기','낮에 지나쳤던 유물이 조명 아래서 반짝였어요.'],
 ['과수원에서 배 따기','둘이 고른 배 중 작은 쪽이 더 달았어요.'],
 ['옛 성곽 한 바퀴 돌기','마지막 성문에서 해가 넘어갔어요.'],
 ['낯선 역에서 내려 보기','우연히 내린 곳에서 장날을 만났어요.'],
 ['발레 공연 관람하기','커튼이 닫혀도 박수가 멈추지 않았어요.'],
 ['강변 유람선 타기','물결에 흔들리는 도시의 불빛을 오래 바라봤어요.'],
 ['한옥에서 하룻밤 묵기','마루가 삐걱대는 소리에 같이 잠이 깼어요.'],
 ['자개 공방 찾아가기','빛의 방향에 따라 무늬가 달라졌어요.'],
 ['바닷가 수족관 관람하기','작은 물고기 떼가 머리 위를 지나갔어요.'],
 ['차밭에서 찻잎 고르기','한 잔의 향을 서로 다른 말로 표현했어요.'],
 ['케이블카로 정상에 오르기','발아래로 구름이 흘러갔어요.'],
 ['라디오 공개 방송 가기','관객석의 우리 웃음도 방송을 탔어요.'],
 ['온실 정원에서 하루 보내기','한겨울인데도 초록 냄새가 가득했어요.']);
projects.push(
 ['우체통','둘이 처음으로 서로에게 편지를 부쳤어요.'],['손바느질 가방','삐뚤어진 땀이 손잡이에 남았어요.'],
 ['새 모이통','사흘 만에 첫 손님이 날아왔어요.'],['계절 요리책','같은 국에도 서로 다른 비법이 있었어요.'],
 ['그림 연하장','우체국에서 서로 몰래 한 장씩 보냈어요.'],['골목 사진집','앳된 시절 살던 골목도 한 쪽을 차지했어요.'],
 ['창가 모빌','창문을 열 때마다 작은 배들이 돌아갔어요.'],['라디오 드라마','한 사람이 세 역할을 맡느라 웃음이 터졌어요.'],
 ['친구들 주소록','오랜만에 전화하고 싶은 이름이 보였어요.'],['유리 구슬 팔찌','빛을 비추자 손등에 무지개가 맺혔어요.'],
 ['여행 스크랩북','입장권 한 장에서 반나절 이야기가 나왔어요.'],['천 조각 방석','익숙한 셔츠 무늬가 방석 한가운데 남았어요.'],
 ['푸른색 찻잔','서로의 손 크기에 맞는 잔을 골랐어요.'],['조각 나무 액자','유난히 웃는 사진을 넣어 두었어요.'],
 ['손그림 지도','잊고 있던 지름길이 되살아났어요.'],['사연 담은 노래 모음','마지막 곡은 서로 같은 노래를 골랐어요.'],
 ['작은 향 주머니','옷장을 열 때마다 그날의 향이 났어요.'],['말린 꽃 책갈피','책 속에 봄이 남았어요.']);
free.push(
 ['장기 한 판 두기','막판에 승부가 뒤집히자 다시 두자는 말이 나왔어요.'],['즐겨 읽던 책 바꿔 읽기','같은 페이지를 접어 둔 게 신기했어요.'],
 ['어릴 적 별명 맞히기','한동안 잊었던 이름이 간만에 입에 붙었어요.'],['초상화 바꿔 그리기','서로 그린 얼굴에 똑같은 웃음이 있었어요.'],
 ['근처 냇가에서 물수제비 뜨기','가장 납작한 돌이 다섯 번이나 튀었어요.'],['장롱 속 옷 바꿔 입기','거울 앞에서 한참 서로 흉내를 냈어요.'],
 ['밤하늘에 이름 붙이기','작은 별 셋이 오늘부터 우리 별이 됐어요.'],['동네 도서관 신간 살피기','한 권을 동시에 집었다가 손이 부딪혔어요.'],
 ['눈 감고 음식 맞히기','늘 먹는 반찬인데 이름이 떠오르지 않았어요.'],['공원 벤치에서 새소리 세기','같은 나무에서 세 가지 소리를 들었어요.'],
 ['끝말잇기 기록 세우기','몇 번째인지 잊어버릴 만큼 길게 이어졌어요.'],['옛 일기 한 쪽 읽어 주기','그 시절엔 그렇게 중요하던 고민이 이제는 작아 보였어요.'],
 ['종이비행기 날려 보기','제일 멀리 간 건 대충 접은 비행기였어요.'],['둘만의 암호 만들기','그 뒤로 시장에서도 눈빛만으로 통했어요.'],
 ['마음에 든 문장 베껴 쓰기','한 문장 아래 서로 다른 이유를 적었어요.'],['서로의 소원 세 개 맞히기','마지막 소원을 듣고 손가락을 걸었어요.'],
 ['옛 동요 이어 부르기','한쪽이 막히면 다른 쪽이 뒷소절을 받았어요.'],['기억에 남는 날 이야기하기','같은 날의 주인공이 서로 달랐어요.'],
 ['서로에게 고마운 일 말하기','내가 기억도 못 하는 작은 일을 고마워했어요.']);
const alone=[
 '읽다 만 책과 하루 보내기','방 안에서 음악 듣기','천천히 국수 삶기','창가에서 비 구경하기','낮잠 뒤 일기 쓰기','내일 입을 옷 고르기',
 '혼자 동네 한 바퀴 돌기','작은 방 가구 옮기기','예전 편지 다시 읽기','이어폰 없이 음악 감상하기','화분 잎 닦기','느긋하게 혼자 밥 먹기',
 '오래된 영화 다시 보기','조용한 골목에 앉기','비운 책상에서 차 마시기','고향 풍경 그리기','이른 새벽 신문 펼치기','소파에서 한숨 돌리기',
 '신발 손질하며 생각 정리하기','뜨개질에 집중하기','한낮의 햇살 즐기기','좋아하는 시 외우기','마음 편한 자리에서 눈 감기','긴 하루 돌아보기',
];
export function holiday(life) {
  const {age,path,history=[]}=life, i=holidays.indexOf(age);
  const [trip,end]=outings[i], [goal,result]=projects[i], [day,line]=free[i];
  const friend=path.people?.daon?.deceasedAt==null ? '오랜 친구 다온' : '이웃 친구';
  const spouse=path.married!==null && path.romance?.deceasedAt==null, child=path.children.length ? i%path.children.length : -1;
  const person=child>=0 && i%3!==0 && age-path.children[child]>=5 ? (age-path.children[child])+'살 '+(child?'둘째':'첫째') : spouse ? path.romance?.name??'배우자' : friend;
  const last=history.findLast(h=>h.choiceId?.startsWith('time-project-'));
  const cards=[
    card('time-trip',trip,person+'에게 여행 계획을 보여 줘요.',{money:-5,joy:5},end,'sun'),
    card('time-project-'+i,goal+' 만들기','같이 한 가지를 완성해 봐요.',{money:-2,joy:3,bond:1},result,'spark'),
    card('time-free',day,'돈을 쓰지 않고 하루를 즐겨요.',{joy:2},line),
    card('time-alone',alone[i],'약속을 다음으로 미뤄요.',{joy:3,bond:-1},'‘'+alone[i]+'’ 덕에 마음은 편해졌지만 미룬 약속이 생각났어요.','leaf'),
  ];
  const shareId=last && 'share-'+last.choiceId;
  const deferred=history.filter(h=>h.choiceId?.startsWith('time-project-') &&
    history.some(row=>row.page?.share==='share-'+h.choiceId) &&
    !history.some(row=>row.choiceId==='share-'+h.choiceId)).map(h=>({
      age:h.decisionAge,title:h.title,detail:'그때 만든 작품을 다시 꺼내요.',
      choices:[card('share-'+h.choiceId,h.title.replace(/ 만들기$/,'')+' 함께 보기',person+'에게 만든 날의 이야기를 전해요.',
        {bond:3,art:2},'한동안 잊었던 작품에 새로운 이야기가 덧붙었어요.')]
    }));
  const offer=shareId && !history.some(h=>h.page?.share===shareId || h.choiceId===shareId);
  if(offer) cards.unshift(card(shareId,last.title.replace(/ 만들기$/,'')+' 다시 꺼내기',last.decisionAge+'살에 만든 작품을 보여 줘요.',{bond:3,art:2},person+'의 질문에 그날의 작은 실수까지 떠올랐어요.'));
  return {key:'time',deferred,shareId:offer?shareId:undefined,title:person+'의 빈 주말',detail:spouse?'가족 달력에 빈칸이 생겼어요. 어떻게 보낼까요?':person+'에게서 “이번 주말에 시간 돼?” 하고 연락이 왔어요.',choices:cards,fallback:'time-free'};
}
const gifts=[
  ['health',75,'마을 계주 마지막 주자','결승선 앞에서 뒤처진 친구에게 손을 내밀었어요.',{health:-3,bond:5,joy:4}],
  ['learning',65,'동네 과학관 해설자','어려운 말을 걷어 내니 맨 뒷줄에서도 손이 올라왔어요.',{health:-2,bond:4,joy:4}],
  ['art',55,'첫 개인전','내 그림 앞에서 누군가 오래 멈춰 섰어요.',{money:-3,joy:6,bond:3}],
  ['tech',55,'마을 수리 교실','버리려던 라디오에서 처음으로 노래가 흘러나오자 모두가 따라 불렀어요.',{tech:2,bond:3,joy:4}],
  ['sport',55,'동네 첫 마라톤 길잡이','뒤처진 사람 곁에서 보폭을 맞췄어요. 한 명도 포기하지 않고 끝까지 달렸어요.',{sport:2,health:-2,joy:5}],
  ['bond',55,'사라질 가게를 살린 모임','단골들이 번갈아 가며 가게 일을 돕기로 했어요.',{health:-2,joy:5,learning:3}],
  ['money',50,'동네 장학회 설립','첫 장학생이 보낸 입학식 사진을 책상에 놓았어요.',{money:-12,bond:7,joy:5}],
  ['joy',75,'웃음을 모은 짧은 영화','상영이 끝나자 관객들이 자기 이야기도 찍어 달라고 했어요.',{art:5,bond:3,health:-1}],
];
export function addMemories(life,entry) {
  const {age,path,history,stats}=life;
  if(path.service?.status==='serving' || path.militaryTraining || entry.choices.some(c=>c.id==='retire') && !entry.choices.some(c=>c.id==='mentor-work')) return entry;
  const ctx=context(life);
  const choices=[...entry.choices], past=id=>history.find(h=>h.choiceId===id);
  if(age===9 && path.legacy) choices.push(card('heirloom','물려받은 상자 열기',path.legacy+' 이야기를 읽어요.',{learning:3,art:2},'상자 바닥에 내 이야기를 적을 빈 공책도 있었어요.'));
  if(age===16 && past('heirloom')) choices.push(card('inherit','가족의 기록 이어 쓰기',path.legacy+' 다음 장에 내 꿈을 적어요.',{joy:3,learning:3},'서로 다른 두 사람의 글씨가 한 권에 남았어요.'));
  if(age===8) choices.push(card('desk','짝꿍 다온과 비밀 지도 그리기','학교에서 제일 좋아하는 곳을 표시해요.',{art:2,bond:2},'다온이 운동장 구석 나무에 별을 그렸어요.'));
  if(age===17 && past('desk')) choices.push(card('map','다온과 별표를 따라가기','아홉 해 전 지도를 펼쳐요.',{bond:4,joy:3},'나무 아래에서 스무 해 뒤 다시 만나기로 했어요.'));
  if(age===37 && past('map')) choices.push(card('reunion','스무 해 전 약속 지키기','학교 운동장의 나무를 찾아가요.',{money:-2,bond:5,joy:5},'나보다 먼저 온 다온이 나무에 기대 손을 흔들었어요.'));
  if(age===43 && life.career && path.retired===null && entry.episode){
    // This conflict takes the place of the ordinary pair, leaving those cards unseen.
    choices.splice(0,2);
    const plan=path.children.length?'아이의 발표회':path.married!==null?'결혼기념일 여행':'다온과의 여행';
    entry={...entry,episode:'travel-or-promise',title:'출장과 '+plan,detail:'새 팀을 맡으면 약속한 날에 집을 비워야 해요.'};
    choices.unshift({...card('away-team','다른 지역의 팀 맡기',plan+' 대신 '+CAREERS[life.career].title+' 경력을 살려 새 일을 맡아요.',{money:8,bond:-3,health:-3},'첫 출장은 잘 끝났지만 휴대폰에 부재중 전화가 쌓였어요.'),chapter:entry.episode},
      {...card('kept-promise',plan+' 지키기','새 팀을 맡을 기회는 동료에게 넘겨요.',{joy:4,bond:5},'“진짜 왔네!” 나를 보자마자 환한 얼굴로 뛰어왔어요.'),chapter:entry.episode});
  }
  if(age===47 && past('away-team')) choices.push(card('repair','미뤘던 약속 다시 잡기','출장 때 못 지킨 약속을 꺼내요.',{money:-3,bond:6},'“그날은 서운했어.” 늦게나마 속마음을 들었어요.'));
  if(age===47 && past('kept-promise')) choices.push(card('return-team','그때의 동료와 일하기','4년 전 팀을 맡았던 동료가 함께하자고 해요.',{money:5,health:-2,bond:2},'이번에는 일정을 먼저 조율하고 함께 출발했어요.'));
  const work=workStoryStatus(life);
  const pending=age>=19 && age<60 ? recentInvitations(life,ctx) : [];
  function invite(c, ready){
    if(ctx.chosen.has(c.id))return;
    if(ctx.exposed.has(c.id)){
      const prior=history.find(h=>h.page?.offers?.includes(c.id));
      pending.push({age:prior.decisionAge,title:c.title,choices:[c]});
    } else if(ready) choices.push(c);
  }
  if(work?.record && path.retired===null && age>work.at){
    const id='guide-'+work.career, taught=past(id), next=past(id+'-next');
    const ready=(age-work.at)%5===0;
    const role=CAREERS[work.career]?.title ?? '직장';
    if(!taught) invite(card(id,role+' 시절의 비결을 유진에게 전하기',work.record+' 당시의 노트를 함께 봐요.',{health:-2,bond:5,learning:2},'유진이 내 방식에서 더 편한 방법을 하나 찾아냈어요.'),ready);
    else if(!next) invite(card(id+'-next',role+' 후배 유진에게 다음 일 맡기기',taught.decisionAge+'살에 가르친 후배가 이제 팀을 이끌겠대요.',{health:3,bond:4},'유진이 회의를 마칠 때까지 한 번도 끼어들 필요가 없었어요.'),ready);
    else invite(card(id+'-book','유진과 '+role+' 사례집 펴내기',work.record+' 이후 바뀐 점을 모아요.',{art:4,money:3},'첫 장에는 유진의 첫 실수와 내 첫 실수가 나란히 실렸어요.'),ready);
  }
  let openGift=age>=20 && age%3===2 && choices.some(c=>c.chapter);
  if(age>=20) for(const [k,min,title,line,effect] of gifts){
    const id='gift-'+k;
    if(stats[k]<min || ctx.chosen.has(id))continue;
    const gift={...card(id,title,STATS[k].label+' '+statText(k,min)+' 이상으로 열린 기회예요.',effect,line,STATS[k].mark),achievement:title,offeredGift:k};
    if(ctx.exposed.has(id))invite(gift,false);
    else if(openGift){
      choices.unshift(gift);
      openGift=false;
    }
  }
  if(age>=3 && age<19){
    const pool=ranked(life,ctx,schoolEvents.filter(c=>eligible(c,life,ctx)),'school');
    const next=pool.find(c=>c.requires)??pool[0];
    if(next)choices.push({...next,once:true,continuation:!!next.requires});
  }
  if(age>=19 && age<60 && entry.episode && !choices.some(c=>c.once)){
    choices.push(...dailyStories(life,ctx,'invitation'));
  }
  const daily={...entry,choices};
  const scene=work ? responsibility(life,work,daily) : daily;
  scene.deferred=[...(scene.deferred??[]),...pending];
  const side=hobbyOptions(life);
  const suggestions=ranked(life,ctx,side.filter(c=>!ctx.exposed.has(c.id)),'hobby');
  const interest=suggestions.find(c=>c.continuation)??suggestions[0];
  if(interest && ((scene.episode && scene.choices.length<5) || (age===8 && !scene.episode))){
    scene.choices.push(interest);
  }
  scene.hobbyMenu=side.filter(c=>!scene.choices.includes(c));
  return scene;
}

function assignment(work,idx,prior){
  const key=work.career, event=vocations[key][idx], id='duty-'+key+'-'+idx;
  const last=prior.at(-1);
  const mentor=prior.some(h=>h.choiceId.startsWith('guide-'));
  const completed=prior.filter(h=>h.duty).length;
  return {id,title:event.title,detail:(last?last.decisionAge+'살의 ‘'+last.title+'’ 경험을 살려요. ':'')+event.detail,
    choices:event.choices.map((c,i)=>{
      const effect={...c.effect};
      // Only real work and mentoring count as experience.
      if(last && i===0) effect.learning=(effect.learning??0)+1;
      if(mentor && i===1) effect.bond=(effect.bond??0)+1;
      return {...c,id:id+(i?'-b':'-a'),effect,duty:id,chapter:id,continuation:!!last,
        ...(completed===2 && {achievement:CAREERS[key].title+' · '+event.title})};
    })};
}
function responsibility(life,work,entry){
  const {age,history}=life;
  if(age<19 || age>=60 || age===43 || !entry.episode || !vocations[work.career])return entry;
  const prefix='duty-'+work.career+'-';
  const past=history.filter(h=>h.duty?.startsWith(prefix)||h.choiceId==='guide-'+work.career);
  const offered=history.filter(h=>h.page?.duty?.startsWith(prefix));
  const pending=offered.filter(h=>!past.some(p=>p.duty===h.page.duty));
  const deferred=pending.map(h=>({...assignment(work,Number(h.page.duty.slice(prefix.length)),past),age:h.decisionAge}));
  const latest=offered.at(-1);
  const years=life.path.workYears?.[life.career]??0;
  if(offered.length>=5 || (latest && age-latest.decisionAge<4) || (!latest && years<2 && !work.record)){
    return {...entry,deferred};
  }
  // The five invitations are independent. Declining never advances a project.
  const task=assignment(work,offered.length,past);
  const rest=entry.choices.find(c=>c.id==='rest');
  const extras=entry.choices.filter(c=>c!==rest && !c.chapter);
  // Keep an ordinary alternative, even when this year's main event is a job.
  const daily=extras.length ? extras : entry.choices.filter(c=>c.once).slice(0,1);
  const choices=[...task.choices,...daily,rest];
  return {...entry,title:task.title,detail:task.detail,episode:task.id,choices,deferred,dutyOffer:task.id};
}
