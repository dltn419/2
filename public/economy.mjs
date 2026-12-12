import { MONEY_SCALE, moneyText, statNumber } from './units.mjs';

// 이야기의 보상 등급과 실제 현금을 구분합니다. 아래 일회성 금액은 모두 만원 단위입니다.
// 같은 선택지가 다른 이야기의 제목으로 다시 나와도 가격은 선택지 ID를 따라갑니다.
const prices = {
  shift: 45, save: 180, deadline: 240, lead: 480, steady: 300, 'work-more': 210,
  'away-team': 800, 'return-team': 450, market: 25, craft: 40,
  'date-trip': -35, 'date-dinner': -6, 'time-trip': -28, 'care-visit': -9,
  welcome: -4, together: -12, trip: -40, rail: -12, visit: -8, repair: -12, reunion: -7,
  course: -60, relearn: -120, lecture: -18, routine: -24, mural: -40,
  clinic: -16, care: -8, give: -12, master: -120, fund: -500, gather: -40,
  'gift-art': -180, 'gift-money': -2000, operation: -800,
  'train-a': -18, 'late-counter-a': -240, 'late-ladle-a': 180, 'late-orchard-a': -90,
  'late-campus-a': -300, 'late-passport-a': -350, 'late-manual-a': 650, 'late-shift-a': 180,
};

function eventAmount(life, option) {
  const { id, effect: { money: level }, mark } = option;
  if (Object.hasOwn(prices, id)) return prices[id];
  if (id === 'clinic-care') return level === -22 ? -400 : level === -10 ? -150 : -30;
  if (id === 'age-health') return life.age >= 80 ? -360 : life.age >= 72 ? -180 : -120;
  if (id === 'age-comfort') return life.age >= 80 ? -260 : life.age >= 72 ? -160 : -100;
  if (id.startsWith('time-project-')) return -6;
  if (id.startsWith('hobby-')) return life.age < 13 ? -3 : life.age < 19 ? -8 : -20;

  // 근무 수당은 하루 일손을 보태고 받은 돈보다 크고, 연봉과는 별도로 정산됩니다.
  if (option.duty || option.action?.kind === 'work-story') {
    return level > 0 ? (level - 1) * 90 : level * 10;
  }
  if (id.startsWith('life-')) {
    if (level === 3) return option.topic === '아르바이트' ? 12 : 35;
    if (level === -2 && mark === 'book') return -18;
    if (level === -2 && mark === 'link') return -5;
    if (level === -4) return -45;
  }
  if (id.startsWith('late-')) {
    if (level === 4) return 150;
    if (level === -7) return -75;
    if (level === -4 && mark === 'house') return -60;
  }
  // 단발성 재료비, 모임, 소규모 판매 등 공통 등급.
  if (level > 0) return [0, 5, 10, 30, 60, 120][level] ?? 150;
  return -([0, 3, 8, 15, 20, 35, 55, 70][-level] ?? 75);
}

export function priceChoice(life, option) {
  const { effect, action } = option;
  // 이사·학비·자격·결혼·출산·투자·연금과 창업비는 계약과 연결된 원래 금액을 유지합니다.
  if (!effect?.money || option.economic || option.career || option.id === 'fix-home' ||
    (action && action.kind !== 'care' && action.kind !== 'work-story')) return option;
  const money = eventAmount(life, option) / MONEY_SCALE;
  return { ...option, effect: { ...effect, money } };
}

// 생활비가 부족한 해에만 열리는 단기 일거리. 정기 직업·근속 연수와는 별개입니다.
// 활동, 배울 기술, 총수당(만원), 제목, 제안, 결과, 앞서 선택한 일의 순서입니다.
const students = [
  ['lab', 'tech', 540, '실습실 대여 장부 맡기', '수업이 끝나면 반납대에 줄이 길게 늘어서요.', '내가 만든 번호표 덕에 다음 수업 전에 장비가 다 돌아왔어요.'],
  ['notes', 'learning', 620, '강의 자막 교정하기', '수업 녹화본에 엉뚱한 단어가 자꾸 나와요.', '어려웠던 단원을 몇 번이고 돌려 듣다가 뜻까지 알게 됐어요.'],
  ['newcomer', 'bond', 480, '새내기 길잡이로 일하기', '낯선 건물 앞에서 길을 묻는 신입생이 많아요.', '입학 첫날 내가 헤맸던 갈림길에 안내판을 세웠어요.'],
];
const early = [
  ['oven', 'tech', 760, '빵집 첫 오븐 맡기', '아침마다 일찍 와 줄 사람을 구한대요.', '첫 손님이 문을 열 때 내 손으로 구운 빵을 꺼냈어요.'],
  ['bread', 'bond', 920, '빵집 단체 주문 받기', '그때 함께 일한 제빵사가 새 매장을 열었어요.', '개업 첫 주 단체 주문을 제시간에 보내고 둘이 나란히 식빵을 뜯었어요.', 'oven'],
  ['stage', 'sport', 680, '공연장 무대 전환 돕기', '공연 사이에 세트를 옮길 일손이 부족하대요.', '암전된 무대에서 동료와 딱 한 번 눈을 맞추고 계단을 옮겼어요.'],
  ['subtitle', 'learning', 820, '짧은 영상 자막 감수하기', '수업 자막을 맡겼던 조교가 제작사를 소개해 줬어요.', '처음으로 영상 끝에 내 이름이 올라갔어요.', 'notes'],
  ['binding', 'art', 710, '제본소에서 표지 맞추기', '졸업철을 앞두고 주문이 한꺼번에 들어왔어요.', '마지막 한 권까지 책등의 글자가 나란히 맞았어요.'],
  ['archive', 'learning', 850, '헌책방 온라인 목록 만들기', '가게에 수십 년 묵은 책이 쌓여 있어요.', '목록을 올린 날 절판된 책을 찾던 손님이 전화를 걸어 왔어요.'],
  ['tutor', 'bond', 900, '지역 공부방 숙제 지도하기', '저녁 수업에 아이들과 앉아 줄 선생님을 구해요.', '안 풀린다던 아이가 친구에게 답을 설명하는 모습이 보였어요.'],
  ['edit', 'tech', 800, '사진관 보정 작업 배우며 일하기', '낮에 찍은 사진을 저녁에 정리하는 일이에요.', '단체 사진에서 눈을 감았던 친구까지 웃게 만들었어요.'],
  ['pool', 'sport', 660, '수영장 개장 준비 돕기', '새벽반이 시작하기 전 물품을 채워 두는 일이에요.', '늘 마지막에 도착하던 회원에게 오늘은 내가 먼저 인사했어요.'],
];
const middle = [
  ['bread-class', 'tech', 860, '빵 굽는 주말 수업 돕기', '단체 주문을 맡았던 빵집에서 체험 교실을 연대요.', '첫 수업을 마치고 제빵사가 남은 반죽으로 내 몫을 구워 줬어요.', 'bread'],
  ['radio', 'learning', 960, '지역 방송 사연 정리하기', '새 코너에 쓸 편지와 녹음을 골라요.', '내가 고른 편지 속 주인공이 다음 방송에 직접 나왔어요.'],
  ['voice', 'bond', 1100, '동네 방송 전화 인터뷰 맡기', '사연을 골라 주던 작가가 진행도 해 보래요.', '긴장해 떨리던 목소리가 두 번째 통화부터는 제자리를 찾았어요.', 'radio'],
  ['returns', 'tech', 1080, '작은 창고 반품 확인하기', '하루 네 시간씩 반품 사유를 기록해요.', '비슷한 반품이 반복된다는 걸 알아내 포장 순서를 바꿨어요.'],
  ['fair', 'art', 840, '장터 매대 꾸미는 일 맡기', '작은 가게들이 모여 매달 장터를 열어요.', '평범한 나무 상자가 채소를 한눈에 볼 수 있는 진열대가 됐어요.'],
  ['tickets', 'bond', 920, '소극장 저녁 매표 맡기', '공연 날에만 일할 사람을 찾고 있어요.', '마지막 손님을 들여보내고 객석 뒤에서 첫 대사를 들었어요.'],
  ['survey', 'sport', 1040, '골목길 실태 조사에 참여하기', '주소와 실제 출입구가 다른 건물을 찾아요.', '배달하는 분이 내 표시 덕분에 길을 바로 찾았다며 웃었어요.'],
  ['accounts', 'learning', 980, '시장 영수증 정리 맡기', '가게 여러 곳이 장부를 함께 정리해 줄 사람을 구해요.', '손으로 더하던 사장님이 내 표와 합계가 딱 맞자 박수를 쳤어요.'],
  ['clothes', 'tech', 950, '공연 의상 손질하기', '공연 뒤 작은 뜯김을 찾아 고치는 일이에요.', '꼼꼼하게 단 단추가 마지막 공연까지 버텼어요.'],
  ['orchard', 'sport', 840, '수확철 선별장 일 맡기', '농가 여러 곳에서 과일 꾸러미를 함께 보내요.', '손이 익자 상자를 열지 않고도 무게를 맞힐 수 있었어요.'],
  ['window', 'art', 880, '계절마다 가게 유리창 그리기', '가게 주인이 계절 메뉴를 창문에 그리고 싶대요.', '버스에서 내 그림을 보고 내렸다는 첫 손님이 왔어요.'],
  ['front', 'bond', 1050, '문화센터 접수대 지키기', '오전 강좌를 신청하는 사람을 맞아요.', '수강생들이 처음으로 내 이름을 불러 인사했어요.'],
];
const later = [
  ['host', 'bond', 440, '주말 전시관 안내 맡기', '입구에서 손님을 맞고 전시 순서를 알려 줘요.', '한 번 더 보러 온 관람객이 내 설명을 기억했어요.'],
  ['display', 'art', 520, '전시관 어린이 코너 꾸미기', '전시관에서 만난 가족들이 어린이용 그림 설명을 부탁했어요.', '아이들이 그림 속 작은 동물을 먼저 찾아냈어요.', 'host'],
  ['scan', 'tech', 480, '오래된 사진을 파일로 옮기기', '도서관에서 동네 사진을 모으고 있어요.', '사진을 크게 띄우자 사라진 골목의 간판까지 읽을 수 있었어요.'],
  ['reading', 'learning', 360, '오디오북 대본 확인하기', '책과 녹음이 다른 부분을 표시해요.', '한 줄 빠졌던 문장이 녹음에 돌아와 이야기가 이어졌어요.'],
  ['gate', 'bond', 420, '동네 체육관 아침 접수 돕기', '새벽 운동을 시작하는 회원들에게 열쇠를 나눠 줘요.', '늘 말없이 지나가던 회원이 먼저 안부를 물었어요.'],
  ['beds', 'sport', 400, '공원 모종밭 돌보기', '집 근처 작은 온실에서 오전 일손이 필요해요.', '앙상하던 모종밭이 눈에 띄게 푸르러졌어요.'],
  ['stamp', 'art', 340, '가게 포장지 도안 맡기', '동네 떡집에서 명절 포장지를 새로 만들어요.', '명절에 받은 선물에도 익숙한 무늬가 찍혀 있었어요.'],
  ['catalog', 'learning', 380, '자료실 신문 색인 만들기', '날짜별로 지역 기사에 제목을 달아요.', '누군가 오래 찾았다는 가게 소식을 색인 첫 장에서 찾았어요.'],
];
const elder = [
  ['dialect', 'bond', 140, '우리 동네 말 녹음에 참여하기', '집에서 편한 시간에 평소 쓰던 말을 들려줘요.', '내 목소리가 지역 말 사전의 한 꼭지가 됐어요.'],
  ['verse', 'learning', 180, '큰 글씨 시집 교정하기', '천천히 읽으며 행이 바뀔 곳을 표시해요.', '새 책에서는 한숨에 읽을 수 있는 만큼씩 줄이 나뉘었어요.'],
  ['post', 'art', 120, '계절 엽서에 문구 써 주기', '꽃집에서 계절에 맞는 짧은 인사를 찾고 있어요.', '내 문구가 꽃다발 사이에 꽂혀 여행을 떠났어요.'],
  ['audio', 'tech', 160, '음성 안내 시험해 보기', '집에서 안내 기기의 목소리를 듣고 불편한 점을 적어요.', '내 의견을 듣고 숫자를 읽는 속도를 조금 늦췄대요.'],
  ['street', 'learning', 130, '옛 거리 이름 확인해 주기', '지도를 만드는 팀이 옛 지명을 물어요.', '지도의 작은 각주에 내가 기억하는 이름이 들어갔어요.'],
  ['colors', 'art', 110, '전통 무늬 색 조합 고르기', '작은 공방에서 천 조각 견본을 보내왔어요.', '내가 고른 두 색이 한 장의 보자기가 되어 돌아왔어요.'],
  ['page', 'bond', 160, '그림책 소리 내어 읽어 주기', '아이들이 들을 짧은 이야기를 녹음해요.', '친구의 손주가 같은 장면을 열 번이나 돌려 들었대요.'],
  ['menu', 'tech', 140, '배달 메뉴판 가독성 살펴보기', '글씨가 잘 보이는지 몇 가지 예시를 비교해요.', '다음 메뉴판에는 주문 번호가 크게 인쇄됐어요.'],
  ['clock', 'learning', 120, '마을 연표 초안 검토하기', '옛 신문과 내 기억을 맞춰 보는 일이에요.', '날짜가 뒤바뀐 두 사건을 바로잡았어요.'],
  ['quote', 'art', 130, '달력에 들어갈 짧은 글 짓기', '열두 달에 어울리는 말 한 줄씩을 골라요.', '내 생일이 있는 달에 가장 아끼는 한 줄이 실렸어요.'],
  ['garden', 'bond', 100, '씨앗 이름에 얽힌 이야기 들려주기', '지역 씨앗 보관소에서 옛 별명을 수집해요.', '씨앗 봉투 뒷면에 어릴 때 부르던 이름이 남았어요.'],
];

export function economicOpportunity(life, entry, yearly) {
  const { age, career, path, stats, history = [] } = life;
  if (entry.bonus || age < 19 || stats.money >= 0.2 || (career && path.retired === null) ||
    path.service?.status === 'serving' || path.militaryTraining || path.illness?.serious ||
    entry.choices.some(c => c.effect?.money >= 3)) return null;

  const seen = new Set(), done = new Map();
  for (const h of history) {
    if (h.choiceId?.startsWith('paid-')) done.set(h.choiceId.slice(5), h.decisionAge);
    for (const id of h.page?.offers ?? []) {
      if (!id.startsWith('paid-')) continue;
      if (age - h.decisionAge < (age < 31 ? 2 : 3)) return null;
      seen.add(id.slice(5));
    }
  }
  const band = age < 31 ? early : age < 60 ? middle : age < 80 ? later : elder;
  const pool = path.program ? [...students, ...band] : band;
  const available = pool.filter(([key, , , , , , prior]) =>
    !seen.has(key) && !done.has(key) && (!prior || done.has(prior)));
  if (!available.length) return null;
  const follow = available.find(row => row[6]);
  const campus = path.program && available.find(row => students.includes(row));
  const [key, skill, amount, title, reason, narration, prior] = follow ?? campus ??
    available[((path.romanceSeed ?? 0) + age) % available.length];
  // 일한 만큼 현금이 늘도록, 지원금을 줄이더라도 수당 절반을 넘지 않게 합니다.
  const aid = yearly.find(source => source.id === 'living-aid')?.effect.money ?? 0;
  const offset = Math.min(statNumber('money', aid), amount / 2);
  const detail = (prior ? `${done.get(prior)}살에 한 일 덕분에 연락이 왔어요. ` : '') + reason +
    (offset ? ` 수당 ${moneyText(amount / MONEY_SCALE)}에서 생계 지원 감소분 ${moneyText(offset / MONEY_SCALE)}을 뺐어요.` : '');
  return {
    id: 'paid-' + key, title, detail, narration, mark: 'coin', once: true, economic: true,
    continuation: Boolean(prior), stress: age < 60 ? 7 : age < 80 ? 4 : 2, connection: skill === 'bond' ? 5 : 2,
    effect: { [skill]: age < 60 ? 1.8 : 1.2, money: (amount - offset) / MONEY_SCALE },
  };
}
