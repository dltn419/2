import { annualTrends } from './wellbeing.mjs';
import { MONEY_SCALE, moneyText, statText, statNumber, roundMoney } from './units.mjs';
import { careerExpertise, careerTraitLabel, newTraits } from './traits.mjs';
import { holiday, holidays } from './memories.mjs';
import { variedDate } from './chapters.mjs';
import { CAREER_CREDENTIALS, CAREER_GROWTH, CAREERS, HABITS, STATS, isStartingCareer, pick } from './content.mjs';
import { finishCare, illnessCare } from './health.mjs';
import { recordWorkStory } from './work-stories.mjs';

export const SEXES = { male: '남자', female: '여자' };
export const SCHOOLS = { general: '일반고', science: '과학고', gifted: '영재학교', vocational: '직업계고',
  arts: '예술고', idolArts: '공연예술학교(연습생 과정)', outside: '학교 밖 진로' };
export const DREAMS = {
  science: { label: '과학과 연구', title: '궁금한 것을 알아봐요.', mark: 'book' },
  biology: { label: '생명과학', title: '동물, 식물, 우리 몸을 연구해요.', mark: 'leaf' },
  art: { label: '그림과 음악', title: '작품을 만들고 보여 줘요.', mark: 'spark' },
  media: { label: '영상과 방송', title: '재미있는 영상을 만들어 나눠요.', mark: 'play' },
  sports: { label: '운동과 스포츠', title: '훈련하고 경기에 나가요.', mark: 'flag' },
  tech: { label: '기술과 만들기', title: '손으로 고치고 만들어요.', mark: 'settings' },
  people: { label: '돌봄과 봉사', title: '도움이 필요한 이웃과 함께해요.', mark: 'link' },
  medical: { label: '보건과 의료', title: '아픈 사람의 몸을 살피고 도와요.', mark: 'heart' },
  education: { label: '학교와 교육', title: '아이들이 배우도록 가르쳐요.', mark: 'board' },
  office: { label: '회사와 사무', title: '문서와 일정을 정리해요.', mark: 'book' },
  public: { label: '주민을 돕는 일', title: '동네를 더 살기 좋게 만들어요.', mark: 'house' },
  sales: { label: '판매와 서비스', title: '사람을 만나 물건을 소개해요.', mark: 'link' },
  food: { label: '음식과 조리', title: '사람들에게 맛있는 음식을 만들어요.', mark: 'sun' },
  farm: { label: '농사와 자연', title: '작물을 심고 돌봐요.', mark: 'sprout' },
  business: { label: '가게 운영', title: '내 가게를 꾸려요.', mark: 'coin' },
  explore: { label: '아직 모르겠어요', title: '더 알아본 뒤에 정해요.', mark: 'leaf' },
};

// 장래희망은 관심 분야만 넓게 기록하고, 대학 전공과 직업 자격은 별도로 결정합니다.
// 이전 버전의 세부 장래희망(DREAMS)은 기존 기록을 위해 그대로 유지합니다.
export const DREAM_OPTIONS = {
  stem: { label: '과학·기술·자연', title: '연구, 기술, 생명과 자연이 궁금해요.', mark: 'book',
    fields: ['science', 'biology', 'tech', 'medical', 'farm'] },
  society: { label: '사람·사회·경제', title: '사람을 돕거나 사회와 경제를 움직이고 싶어요.', mark: 'link',
    fields: ['people', 'medical', 'education', 'office', 'public', 'sales', 'business'] },
  creative: { label: '예술·체육·창작', title: '예술, 방송, 운동, 요리로 나를 표현하고 싶어요.', mark: 'spark',
    fields: ['art', 'media', 'sports', 'food'] },
  explore: { label: '아직 모르겠어요', title: '다양한 일을 알아보고 나중에 정해요.', mark: 'leaf', fields: [] },
};

// 초기 창의력 70점에서 일반고 경로를 택한 뒤 매년 가장 창의적인 활동을 골랐을 때의
// 졸업 직전 기본 합계입니다. 취미나 개인차에 관계없이 아래 오디션 기준은 고정됩니다.
export const IDOL_GRADUATION_ART_MAX = Object.freeze({ 12: 31.8, 15: 39.8, 18: 47 });
export const IDOL_GRADUATION_ART_MIN = Object.freeze({ 12: 28, 15: 36, 18: 45 });
const IDOL_AUDITION_HEALTH_COST = 1;
const ENLISTED_NCO_NEED = { sport: 20, learning: 19, health: 48 };
const SERVICE_LIMIT = 28;
const COMMUNITY_HEALTH = 40;
const CAREER_BY_TITLE = new Map(Object.entries(CAREERS).map(([id, job]) => [job.title, id]));
// 저장된 이전 버전의 학급 연대기에 있는 명칭도 같은 교사 직업으로 복구합니다.
CAREER_BY_TITLE.set('초등교사', 'teacher');
// 이전 버전에서 사용한 직업명은 저장된 연대기·경력 복구 시 그대로 인식합니다.
for (const [oldTitle, id] of Object.entries({
  '창작자': 'studio',
  '현장 기술자': 'tech',
  '연구원': 'lab',
  '운동 지도자': 'coach',
  '운동팀 감독': 'headCoach',
  '스포츠 총감독': 'chiefSportsDirector',
  '부동산 중개사': 'realtor',
  '가수': 'singer',
  '배우': 'actor',
  '조연 배우': 'supportingActor',
  '주연 배우': 'leadActor',
  '정식 데뷔 가수': 'debutSinger',
  '솔로 아티스트': 'soloArtist',
})) CAREER_BY_TITLE.set(oldTitle, id);

const PROGRAMS = {
  college: { label: '전문대', years: 2, familyCopay: 0.24 },
  university: { label: '대학', years: 4, familyCopay: 0.48 },
  graduate: { label: '대학원', years: 2, cost: 0.8 },
  medicine: { label: '의대', years: 6, familyCopay: 0.8, lastAge: 38 },
  nursing: { label: '간호학과', years: 4, familyCopay: 0.48, lastAge: 50 },
  pharmacy: { label: '약학과', years: 6, familyCopay: 0.75, lastAge: 38 },
  dentistry: { label: '치의학과', years: 6, familyCopay: 0.8, lastAge: 38 },
  physicalTherapy: { label: '물리치료학과', years: 4, familyCopay: 0.48, lastAge: 45 },
  teaching: { label: '교육대', years: 4, familyCopay: 0.36, lastAge: 38 },
  academy: { label: '육군사관학교', years: 4, familyCopay: 0 },
  academy3: { label: '육군3사관학교', years: 2, familyCopay: 0 },
  training: { label: '직업훈련', years: 1, cost: 0.12 },
  caregiving: { label: '돌봄 교육', years: 1, cost: 0.14 },
};

const LICENSES = {
  medicine: { title: '의사', choice: 'doctor-license', record: 'licenseAge', need: { learning: 70 } },
  nursing: { title: '간호사', choice: 'nurse-license', record: 'nursingLicenseAge', need: { learning: 46, bond: 23 } },
  pharmacy: { title: '약사', choice: 'pharmacist-license', record: 'pharmacyLicenseAge', need: { learning: 64 } },
  dentistry: { title: '치과의사', choice: 'dentist-license', record: 'dentistLicenseAge', need: { learning: 67, tech: 22 } },
  physicalTherapy: { title: '물리치료사', choice: 'physical-therapist-license', record: 'physicalTherapyLicenseAge', need: { learning: 40, sport: 24 } },
};

const QUALIFICATION_EXAMS = {
  realtor: { title: '공인중개사', record: 'realtorCertificationAge', need: { learning: 40, bond: 25 }, fee: 0.02 },
  taxation: { title: '세무사', record: 'taxCertificationAge', need: { learning: 65 }, fee: 0.04 },
  sportsCoach: { title: '스포츠지도사', record: 'sportsCoachCertificationAge', need: { sport: 38, bond: 22, health: 40 }, fee: 0.08 },
};

const PARTNER_NAMES = {
  male: ['철수', '민수', '영수', '준호', '지훈'],
  female: ['영희', '지영', '수진', '민지', '지은'],
};
const PARTNER_CAREERS = [
  'crew', 'staff', 'factory', 'care', 'farmer', 'studio', 'cook', 'caregiver', 'sales',
  'marketing', 'tech', 'creator', 'civil', 'teacher', 'nurse', 'lab', 'developer', 'shop', 'restaurant',
];
const RETIREMENT_YEARS = 10;
const SAVINGS_RATE = 0.04;
const LUMP_TAX = 0.25;
const PENSION_TAX = 0.05;
const IDOL_CAREERS = ['idol','rookieIdol','popularIdol','soloArtist'];
const isIdolCareer = (career) => IDOL_CAREERS.includes(career);
export const retirementAge = (career) => {
  const job = CAREERS[career];
  return job?.retireAt ?? (job?.promotionFrom ? retirementAge(job.promotionFrom) : 65);
};
export const careerGrowth = (career) => CAREER_GROWTH[CAREERS[career]?.growth ?? 'stable'];


// 중·노년의 단발성 투자. 직업 연봉과 기존 노후 적금은 이 상품들에 영향받지 않습니다.
// 동일한 캐릭터·투자 시기·상품이면 새로고침해도 결산 결과가 바뀌지 않습니다.
const INVESTMENT_AGES = [40, 50, 60, 70, 76];
const INVESTMENT_PRODUCTS = {
  bond: { label: '안정형 국채', multipliers: [1.1] },
  fund: { label: '분산형 펀드', multipliers: [0.75, 1.1, 1.2, 1.35, 1.45] },
  stocks: { label: '성장주 투자', multipliers: [0.4, 0.8, 1.35, 1.8, 2] },
};
export function investmentPayout(investment, seed = 0) {
  const product = INVESTMENT_PRODUCTS[investment?.kind];
  if (!product || !Number.isFinite(investment?.amount) || investment.amount <= 0) return 0;
  const key = `${seed}:${investment.boughtAt}:${investment.kind}`;
  let hash = 2166136261;
  for (const letter of key) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  const multiple = product.multipliers[(hash >>> 0) % product.multipliers.length];
  return roundMoney(investment.amount * multiple);
}

export function newPath(sex = null) {
  return { sex, stress: 15, connection: 55, joySum: 0, joyYears: 0, traits: newTraits(),
    dreams: [], school: null, diploma: false, program: null, degree: null, training: false,
    service: null, partner: null, romance: null, romanceSeed: 0, married: null, children: [],
    retired: null, savings: null, savingsReview: null, investments: [], promotionOffers: [], workYears: {},
    home: null, illness: null, recoveredAt: null, habit: null,
    nursingTeachingDecision: null, militaryRoute: null, militaryTraining: null,
    realtorCertificationAge: null, taxCertificationAge: null, sportsCoachCertificationAge: null,
    pharmacyLicenseAge: null, dentistLicenseAge: null, physicalTherapyLicenseAge: null,
    idolJoinedAt: null, idolDebutAge: null, idolExitAt: null, idolSchool: false,
    idolExitPending: null };
}

const EMPTY_PATH = newPath();
export const pathOf = (life) => life.path ?? EMPTY_PATH;
const mostRecentDream = (path) => path.dreams.at(-1)?.field ?? 'explore';
const dreamFields = (field) => DREAM_OPTIONS[field]?.fields ?? [field];
const dreamIncludes = (dream, field) => dreamFields(dream).includes(field);
const studyFieldFor = (dream) => ({ stem: 'science', society: 'people', creative: 'art' })[dream] ?? dream;
const fieldLabel = (field) => DREAM_OPTIONS[field]?.label ?? DREAMS[field]?.label ?? DREAMS.explore.label;
const isStem = (field) => ['science', 'tech', 'stem'].includes(field);
const degreesOf = (path) => [...(path.previousDegrees ?? []), ...(path.degree ? [path.degree] : [])];
const undergraduate = (degrees) => degrees.findLast(({ kind }) => kind !== 'college' && kind !== 'graduate');
const jobFields = (job) => [job?.field, ...(job?.related ?? [])].filter(Boolean);
const promotionTenure = (path, career) => {
  const parent = CAREERS[career]?.promotionFrom;
  return (path.workYears?.[career] ?? 0) + (parent ? promotionTenure(path, parent) : 0);
};

function encounter(life) {
  const path = pathOf(life);
  const seed = ((path.romanceSeed ?? 0) ^ Math.imul(life.age, 2654435761)) >>> 0;
  const sex = path.sex === 'female' ? 'male' : 'female';
  const names = PARTNER_NAMES[sex];
  const age = Math.max(19, life.age + (seed % 7) - 3);
  const career = PARTNER_CAREERS[Math.floor(seed / 7) % PARTNER_CAREERS.length];
  return { name: names[Math.floor(seed / 31) % names.length], career,
    ageOffset: age - life.age, metAge: life.age, affection: 55 };
}

export const partnerAge = (life) => life.age + (pathOf(life).romance?.ageOffset ?? 0);

function spouseContribution(life) {
  const person = pathOf(life).romance;
  if (!person) return 0;
  const age = partnerAge(life);
  if (age >= 65) return 1.8;
  const base = CAREERS[person.career]?.wage ?? 3;
  const growth = Math.min(2, Math.floor(Math.max(0, life.age - (person.metAge ?? life.age)) / 10));
  return roundMoney(base * 0.7 + growth);
}

// 게임 속 세금은 수령 방식에 따라 한 번만 계산하고, 납부액과 수령액의 합을 잔액과 맞춥니다.
const savingsBalance = (savings) => roundMoney(Math.max(0, savings?.balance ?? 0));
const paidYears = path => Object.entries(path.workYears ?? {})
  .reduce((years, [career, count]) => years + (CAREERS[career]?.wage > 0 ? count : 0), 0);

// 활동을 마친 뒤 다른 직업을 택하지 않은 경우도 노후 저축을 찾을 수 있어야 합니다.
function retiredSince(life) {
  const path = pathOf(life);
  if (path.retired !== null || life.career || life.age < 65) return path.retired;
  return savingsBalance(path.savings) || paidYears(path) ? 65 : null;
}

const afterTax = (savings, rate) => {
  const amount = statNumber('money', savingsBalance(savings));
  return Math.round(amount * (100 - rate * 100) / 100) / MONEY_SCALE;
};
export const retirementLumpSum = savings => afterTax(savings, LUMP_TAX);
export const retirementNetPension = savings => afterTax(savings, PENSION_TAX);
export const retirementPayout = (savings, yearIndex = 0) => {
  if (yearIndex < 0 || yearIndex >= RETIREMENT_YEARS) return 0;
  // 10등분하고 남는 금액은 첫해부터 1만원씩 나눕니다.
  const net = statNumber('money', retirementNetPension(savings));
  const annual = Math.floor(net / RETIREMENT_YEARS);
  return (annual + (yearIndex < net % RETIREMENT_YEARS ? 1 : 0)) / MONEY_SCALE;
};
export const retirementTax = (savings, mode = savings?.payoutMode === 'lump' ? 'lump' : 'pension') =>
  roundMoney(savingsBalance(savings) - (mode === 'lump' ? retirementLumpSum(savings) : retirementNetPension(savings)));
const scene = (title, detail, choices, after = '') => ({ title, detail, choices, after });
const rest = (title = '쉬어 가기', detail = '잠시 숨을 고르고 쉬어요.', effect = { health: 3, joy: 1 }) => pick('rest', title, detail, 'leaf', effect);
const option = (id, title, detail, mark, effect, kind, value, after, extra = {}) =>
  pick(id, title, detail, mark, effect, { action: { kind, value }, after, ...extra });

const CHILDHOOD = [
  scene('세상에 온 첫해', '누군가 나를 꼭 안아 줘요.', [
    pick('birth-voice', '목소리 듣기', '내 이름을 불러 줘요.', 'link', { bond: 1, joy: 1 }, {
      narration: '가족이 처음 이름을 불러 주자 작은 눈을 떴어요.',
      after: '그날 가족이 가장 많이 한 말은 내 이름이었대요.',
    }),
    pick('birth-light', '햇빛 바라보기', '벽에 비친 빛을 봐요.', 'sun', { learning: 1, art: 1 },
      { narration: '벽을 따라 움직이는 햇빛을 눈으로 좇았어요.' }),
    rest('품에서 잠들기', '따뜻한 품에서 스르르 잠들어요.', { health: 2 }),
  ]),
  scene('첫걸음', '누군가 두 팔을 벌리고 기다려요.', [
    pick('first-steps', '한 발 내딛기', '소파를 잡은 손을 놓아요.', 'heart', { health: 2, joy: 1 },
      { narration: '소파에서 손을 떼고 처음으로 혼자 한 걸음을 내디뎠어요.' }),
    pick('first-reach', '손잡고 걷기', '한 발씩 함께 걸어요.', 'link', { bond: 2, health: 1 }),
    { ...rest('공 굴리기', '공을 따라 손을 뻗어요.', { art: 1, learning: 1 }), narration:'손끝으로 밀어낸 공이 돌아오자 소리 내어 웃었어요.' },
  ]),
  scene('말을 배우는 날', '아는 말이 하나씩 늘어요.', [
    pick('first-word', '이름 따라 말하기', '컵, 문, 우산을 말해요.', 'book', { learning: 2, bond: 1 }),
    pick('little-song', '노래 따라 부르기', '좋아하는 부분을 불러요.', 'spark', { art: 2, joy: 1 }),
    rest('그림책 보기', '좋아하는 그림을 다시 봐요.', { art: 1, learning: 1 }),
  ]),
  scene('혼자 해 볼래', '이제는 내가 해 보고 싶은 게 생겨요.', [
    pick('try-socks', '양말 신어 보기', '뒤집어 신어도 다시 해요.', 'heart', { health: 1, learning: 2 }),
    pick('try-together', '블록 집 만들기', '무너지면 함께 쌓아요.', 'spark', { art: 2, bond: 1 }),
    rest('도움받기', '어려운 건 손을 빌려요.', { joy: 1, bond: 1 }),
  ]),
  scene('새로운 신발장', '작은 신발장에 내 이름이 있어요.', [
    pick('new-room', '친구에게 인사하기', '친구 옆에서 같이 놀아요.', 'link', { bond: 2, joy: 1 }),
    pick('small-drawing', '크레파스로 그리기', '살고 있는 집을 그려요.', 'spark', { art: 2, learning: 1 },
      { narration: '크레파스로 집을 그리고 창문마다 좋아하는 색을 칠했어요.' }),
    rest('손잡고 들어가기', '마음의 준비를 하고 들어가요.', { health: 1, joy: 1 }),
  ]),
  scene('가게 놀이', '종이돈과 빈 상자로 가게를 만들어요.', [
    pick('play-store', '가게 주인 되기', '손님에게 무엇이 필요한지 물어요.', 'coin', { learning: 2, bond: 1 }),
    pick('play-stage', '가게 간판 그리기', '상자에 그림을 그려요.', 'spark', { art: 2, joy: 1 }),
    rest('친구와 놀이터 가기', '함께 미끄럼틀을 타요.', { health: 2, bond: 1 }),
  ]),
  scene('새 가방', '내년에는 초등학교에 가요.', [
    pick('name-tag', '이름표 쓰기', '공책에 이름을 써요.', 'book', { learning: 2, joy: 1 }),
    pick('school-route', '학교 가는 길 걷기', '학교까지 함께 걸어 봐요.', 'heart', { health: 2, bond: 1 }),
    rest('친구와 한 번 더 놀기', '저녁까지 신나게 놀아요.', { health: 1, joy: 2 }),
  ], '가방이 내 등보다 커 보이던 때는 금세 지나갔어요.'),
];

const SCHOOL_YEARS = {
  7: scene('초등학교 첫날', '새 교실에 내 자리가 생겼어요.', [
    pick('first-desk', '짝에게 인사하기', '짝의 이름을 물어봐요.', 'link', { bond: 3, joy: 1 }),
    pick('first-class', '교실 살펴보기', '책과 색연필이 어디 있는지 봐요.', 'book', { learning: 3, art: 1 }),
    rest('학교에 익숙해지기', '하루씩 천천히 적응해요.'),
  ]),
  8: scene('쉬는 시간', '종이 치자 친구들이 달려 나가요.', [
    pick('playground-team', '운동장에서 뛰기', '친구와 공놀이를 해요.', 'heart', { health: 3, bond: 2 }),
    pick('school-library', '책 한 권 빌리기', '도서실에서 마음에 드는 책을 골라요.', 'book', { learning: 3, art: 1 }),
    rest('친구 옆에서 쉬기', '같이 앉아 이야기를 해요.'),
  ]),
  9: scene('우리 반 첫 발표', '친구들에게 좋아하는 것을 소개해요.', [
    pick('class-talk', '앞에서 말하기', '떨려도 천천히 말해요.', 'book', { learning: 3, bond: 2 }),
    pick('class-picture', '발표 그림 그리기', '말로 어려운 부분은 그림으로 보여 줘요.', 'spark', { art: 3, joy: 2 }),
    rest('친구 발표 듣기', '다음에 소개할 것을 생각해요.'),
  ]),
  10: scene('우리 반 작은 전시', '교실 벽에 친구들의 작품을 걸어요.', [
    pick('class-display', '작품 만들기', '올해 기억하고 싶은 일을 그려요.', 'spark', { art: 4, joy: 1 }),
    pick('class-guide', '작품 소개하기', '친구들에게 작품 이야기를 들려줘요.', 'book', { learning: 3, bond: 2 }),
    rest('친구 작품 보기', '마음에 드는 작품에 쪽지를 남겨요.'),
  ]),
  11: scene('내가 잘하는 일', '친구가 어떻게 하는지 물어봐요.', [
    pick('class-share', '친구에게 알려 주기', '먼저 배운 방법을 보여 줘요.', 'link', { bond: 3, learning: 2 }),
    pick('class-practice', '좋아하는 것 연습하기', '방과 후에 조금 더 해 봐요.', 'spark', { art: 4, health: -1 }),
    rest('하루 쉬기', '집에 일찍 가서 쉬어요.'),
  ]),
  12: scene('초등학교 졸업', '사물함 바닥에 내 이름을 쓴 지우개가 남았어요.', [
    pick('primary-letter', '친구에게 편지 쓰기', '같이 웃었던 날을 한 줄 적어요.', 'link', { bond: 4, joy: 2 }, {
      narration: '친구에게 함께 웃었던 날을 적어 졸업 편지를 건넸어요.',
      after: '친구는 나중에도 그 편지를 필통에 넣어 뒀대요.',
    }),
    pick('primary-drawing', '교실 그림 그리기', '잊기 전에 창가와 책상을 그려요.', 'spark', { art: 4, learning: 1 }),
    rest('교실 한 바퀴 돌기', '내 자리에서 보던 풍경을 다시 봐요.'),
  ]),
  13: scene('중학교 첫날', '수업마다 다른 선생님이 들어와요.', [
    pick('middle-club', '동아리 구경하기', '새 친구를 만나요.', 'link', { bond: 3, joy: 2 }),
    pick('middle-notes', '공부 방법 찾기', '친구가 필기한 노트를 보고 배워요.', 'book', { learning: 4, health: -1 }),
    rest('새 시간표 익히기', '다음 수업을 차근차근 준비해요.'),
  ]),
  14: scene('동아리 발표회', '올해 함께 배운 걸 보여 줄 시간이에요.', [
    pick('club-show', '무대에 오르기', '친구와 연습한 걸 보여 줘요.', 'spark', { art: 4, bond: 2 }),
    pick('club-plan', '발표 준비 돕기', '해야 할 일과 순서를 정해요.', 'book', { learning: 4, bond: 2 }),
    rest('객석에서 응원하기', '친구들에게 박수를 보내요.'),
  ]),
  15: scene('고등학교 알아보기', '학교마다 어떤 걸 배우는지 살펴봐요.', [
    pick('high-explore', '학교 설명회 가기', '수업과 동아리가 궁금해요.', 'book', { learning: 4, bond: 1 }),
    pick('high-workshop', '직업 체험하기', '관심 있는 일을 직접 해 봐요.', 'settings', { learning: 2, art: 3 }),
    rest('천천히 생각하기', '좋아하는 일부터 하나씩 떠올려요.'),
  ]),
  16: scene('고등학교 첫해', '새 학교에서 내게 맞는 일을 찾아봐요.', [
    pick('high-first', '새 과목에 도전하기', '모르는 것은 질문해요.', 'book', { learning: 4, health: -1 }),
    pick('high-friends', '친구와 동아리 하기', '같이 하고 싶은 활동을 골라요.', 'link', { bond: 4, art: 2 }),
    rest('새 생활에 적응하기', '무리하지 않고 하루씩 지내요.'),
  ]),
  17: scene('내가 좋아하는 과목', '이제는 더 배우고 싶은 것이 있어요.', [
    pick('high-project', '탐구 주제 정하기', '궁금한 걸 자료에서 찾아봐요.', 'book', { learning: 5, health: -1 }),
    pick('high-team', '친구와 작품 만들기', '할 일을 나누고 하나씩 완성해요.', 'spark', { art: 4, bond: 2 }),
    rest('운동하며 쉬기', '친구와 가볍게 몸을 움직여요.'),
  ]),
  18: scene('고등학교 마지막 해', '졸업 뒤에 할 일을 하나씩 준비해요.', [
    pick('high-applications', '대학과 전공 알아보기', '무엇을 배우고 싶은지 찾아봐요.', 'book', { learning: 5, health: -1 }),
    pick('high-portfolio', '내가 만든 것 모으기', '일터나 학교에 보여 줄 작품을 골라요.', 'settings', { learning: 3, art: 4 }),
    rest('졸업 사진 남기기', '늘 보던 친구들과 사진을 찍어요.'),
  ]),
};

function schoolYear(life, path) {
  const age = life.age;
  const entry = SCHOOL_YEARS[age];
  // 공연예술학교는 일반 학교 선택지의 능력치 상승량을 그대로 사용합니다.
  // 추가 훈련 효과는 yearlySources에서 별도로 계산합니다.
  if (path.idolSchool && ['idol','rookieIdol','popularIdol','soloArtist'].includes(life.career)) {
    return { ...entry, title: `공연예술학교 · ${entry.title}`,
      detail: '학교 수업과 기획사 보컬·안무 훈련을 함께 이어가요. ' + entry.detail };
  }
  if (age < 16) return entry;
  if (path.school === 'outside') {
    const [title,show,learn,pause,a,b,c]=[
      ['학교 밖의 첫해','작업 과정 사진 남기기','도서관에서 주제 고르기','내 생활 리듬 찾아보기','같은 자리에서 찍은 사진을 넘기니 변화가 보였어요.','책 한 권을 펼쳤다가 옆 칸 책까지 빌렸어요.','내가 가장 집중이 잘되는 시간을 찾았어요.'],
      ['나만의 공부 계획','작업에 설명 붙이기','동네 배움터 수업 듣기','하루 시간표 조정하기','설명을 쓰다 보니 고치고 싶은 부분이 생겼어요.','나랑 같은 질문을 품은 친구와 연락처를 나눴어요.','빽빽한 계획표에서 빈칸 두 개를 만들었어요.'],
      ['다음 길을 준비하는 해','내 작업물로 소개서 만들기','관심 분야 선배 만나기','가고 싶은 길 적어 보기','내가 만든 것을 보여 주니 이야기할 용기가 났어요.','선배 수첩의 첫 쪽에도 내 고민이 적혀 있었어요.','주변의 기대를 지우자 내 생각이 남았어요.'],
    ][age-16];
    return scene(title,'학교 밖에서 직접 배울 길을 찾아요.', [
      pick('outside-portfolio',show,'직접 해 본 일을 정리해요.','settings',{learning:3,art:3},{narration:a}),
      pick('outside-learn',learn,'궁금한 것을 직접 알아봐요.','book',{learning:4,bond:1},{narration:b}),
      {...rest(pause,'무리하지 않고 다음 일을 생각해요.'),narration:c},
    ]);
  }
  const [first, ...others] = entry.choices;
  if (path.school === 'science' || path.school === 'gifted') {
    return { ...entry, choices: [
      pick(first.id, (path.school === 'gifted' ? ['연구 질문 좁히기','연구 자료 직접 모으기','연구 발표에 도전하기'] : ['과학 실험 설계하기','실험 오차 찾아보기','과학 실험 결과 발표하기'])[age-16],
        '어려운 문제를 풀고 실험 결과를 정리해요.', 'book', { learning: path.school === 'gifted' ? 7 : 6, health: -2 }),
      ...others,
    ] };
  }
  if (path.school === 'vocational') {
    const [activity, breakChoice] = others;
    return { ...entry, choices: [
      pick(first.id, ['공구 사용 기술 익히기','가공 기술로 부품 만들기','현장 기술 시연하기'][age-16], '공구나 장비를 써 보고 만든 것을 기록해요.', 'settings', { learning: 3, art: 3 }),
      age === 18 ? { ...activity, effect: { learning: 1, art: 5 } } : activity,
      breakChoice,
    ] };
  }
  if (path.school === 'arts') {
    return { ...entry, choices: [
      pick(first.id, ['작품 소재 찾기','작품 표현 방식 바꿔 보기','졸업 작품 마무리하기'][age-16], '연습하고 고쳐서 새로운 작품을 완성해요.', 'spark', { art: 6, health: -2 }),
      ...others,
    ] };
  }
  return entry;
}

function idolAudition(life) {
  const minimum = IDOL_GRADUATION_ART_MIN[life.age];
  if (!minimum || life.career || life.stats.art < minimum || Number.isInteger(pathOf(life).idolJoinedAt)) return null;
  const place = life.age === 12 ? '중등 예술교육 과정'
    : life.age === 15 ? '공연예술고 과정' : '연예기획사 전문 교육 과정';
  const audition = {12:'기획사 어린이 오디션 보기',15:'공연예술고 연계 오디션 보기',18:'전속 연습생 공개 오디션 보기'}[life.age];
  return option('idol-audition', audition,
    `창의력 ${statText('art', minimum)} 이상이면 지원할 수 있어요. 합격하면 ${place}에서 노래와 안무를 배워요. 데뷔 전에는 수입이 없어요.`,
    'spark', { health: -IDOL_AUDITION_HEALTH_COST, art: 1 }, 'idol-trainee', life.age,
    '오디션에 합격해 기획사 연습생이 되었어요.', {
      narration: `연예기획사 오디션에 합격했어요. ${place}에 들어가 학교 수업과 연습생 생활을 시작했어요.`,
    });
}

function dreamSurvey(life) {
  const path = pathOf(life);
  const label = life.age === 10 ? '초등학교' : life.age === 14 ? '중학교' : path.school === 'outside' ? '학교 밖' : '고등학교';
  const old = mostRecentDream(path);
  const detail = old === 'explore' ? '어떤 일이 궁금해요? 나중에 전공과 일자리를 고를 때 기억해요.'
    : `지난번에는 ‘${fieldLabel(old)}’를 골랐어요. 지금은 어때요?`;
  return scene(`${label} 장래희망`, detail, Object.entries(DREAM_OPTIONS).map(([field, dream]) =>
    option(field === 'explore' ? 'rest' : `dream-${field}`, dream.label, dream.title, dream.mark, {}, 'dream', field,
      field === 'explore' ? '천천히 찾아보기로 했어요.' : '오늘 고른 꿈을 기록장에 적었어요.',
      { narration: field === 'explore' ? '어떤 일이 마음에 드는지 조금 더 알아보기로 했어요.'
        : `장래희망 칸에 ‘${dream.label}’라고 또박또박 적었어요.` })));
}

function highSchool(life) {
  const dream = mostRecentDream(pathOf(life));
  const scienceInterest = isStem(dream) || ['medical', 'biology'].some((field) => dreamIncludes(dream, field));
  return scene('고등학교 고르기', '어디에서 무엇을 배우고 싶어요?', [
    option('high-general', '일반고 가기', '여러 과목을 배우고 진로를 찾아요.', 'book', {}, 'school', 'general',
      '새 교복을 입고 거울 앞에 한참 서 있었어요.', { narration: '새 교복을 입고 일반고의 첫 수업을 맞았어요.' }),
    option('high-science', '과학고 가기', '수학과 과학 실험을 깊이 배워요.', 'book', {}, 'school', 'science',
      '궁금한 걸 새 공책에 적었어요.', {
        need: { learning: scienceInterest ? 31 : 34 }, conditions: [], narration: '과학고 실험실에서 새 실험 노트를 펼쳤어요.',
      }),
    option('high-gifted', '영재학교 가기', '어려운 연구 과제를 해요. 지식 기준이 가장 높아요.', 'spark', {}, 'school', 'gifted',
      '몇 번씩 고친 실험 노트를 새 가방에 넣었어요.', {
        need: { learning: scienceInterest ? 39 : 43 }, conditions: [], narration: '영재학교에서 오래 품었던 질문을 첫 연구 주제로 적었어요.',
      }),
    option('high-vocational', '직업계고 가기', '직접 만들고 고치는 기술을 배워요.', 'settings', {}, 'school', 'vocational',
      '처음으로 내 손으로 기계를 움직였어요.', { narration: '직업계고 실습실에서 처음 장갑을 끼고 공구를 잡았어요.' }),
    option('high-arts', '예술고 가기', '그림이나 음악을 깊이 배워요.', 'spark', {}, 'school', 'arts',
      '좋아하던 일을 학교에서도 하게 됐어요.', {
        need: { art: dreamIncludes(dream, 'art') ? 27 : 31 }, conditions: [], narration: '예술고에 들어가 첫 작품을 준비하기 시작했어요.',
      }),
    option('rest', '학교 밖에서 배우기', '나만의 길을 찾아봐요. 나중에 검정고시도 볼 수 있어요.', 'leaf', {}, 'school', 'outside',
      '친구들과 다른 곳에서 새 학년을 맞았어요.', { narration: '학교 밖에서 배우고 싶은 일을 하나씩 찾아보기로 했어요.' }),
  ]);
}

function examChoice() {
  return option('equivalency', '고졸 검정고시 보기', '시험을 보고 고등학교를 마친 것과 같은 자격을 얻어요.', 'book', { learning: 2 },
    'diploma', true, '혼자 공부해 온 시간이 새 길을 열어 줬어요.', {
      need: { learning: 16 }, narration: '검정고시를 통과하고 오래 쓰던 공부 노트를 덮었어요.',
    });
}

// 첫 진학과 실무 교육은 본인 부담액을 내고도 50만 원이 남도록 부족분을 지원합니다.
const supportedFee = (life, amount) => roundMoney(Math.min(amount, Math.max(0, life.stats.money - 0.1)));

function universityChoice(kind, life, major = null) {
  const path = pathOf(life);
  const dream = mostRecentDream(path);
  const engineering = major === 'tech';
  const science = major === 'science';
  let field = { medicine: 'medical', nursing: 'medical', pharmacy: 'medical', dentistry: 'medical',
    physicalTherapy: 'medical', teaching: 'education', caregiving: 'people', academy: 'public', academy3: 'public' }[kind]
    ?? major ?? studyFieldFor(dream);
  if (kind === 'graduate') {
    const major = undergraduate(degreesOf(path))?.field;
    field = major && major !== 'explore' ? major : CAREERS[life.career]?.field ?? studyFieldFor(dream);
  }
  const data = PROGRAMS[kind];
  const title = { university: engineering ? '공학 계열 대학 가기' : science ? '자연과학 계열 대학 가기' : '4년제 대학 가기', nursing: '간호학과 가기',
    pharmacy: '약학과 진학하기', dentistry: '치의학과 진학하기', physicalTherapy: '물리치료학과 진학하기',
    academy: '육군사관학교 지원하기', academy3: '육군3사관학교 지원하기',
    training: '일할 기술 배우기', caregiving: '돌봄 교육과 시험 준비하기' }[kind] ?? `${data.label} 가기`;
  const scienceSchool = path.school === 'gifted' ? 5 : path.school === 'science' ? 3 : 0;
  const medical = dreamIncludes(dream, 'medical');
  const need = {
    university: field === 'tech' ? { learning: 26 - scienceSchool, tech: 16 }
      : field === 'science' ? { learning: 28 - scienceSchool } : { learning: field === 'explore' ? 22 : 19 },
    medicine: { learning: 55 - scienceSchool - (medical ? 3 : 0) },
    nursing: { learning: medical ? 32 : 35, bond: 20 },
    pharmacy: { learning: 52 - scienceSchool - (medical ? 3 : 0) },
    dentistry: { learning: 53 - scienceSchool - (medical ? 3 : 0), tech: 16 },
    physicalTherapy: { learning: medical ? 28 : 31, sport: 18 },
    teaching: { learning: dreamIncludes(dream, 'education') ? 38 : 42, bond: 22 },
    academy: { learning: 36, sport: 22, health: 52, bond: 20 },
    academy3: { learning: 34, sport: 22, health: 52, bond: 20 },
    caregiving: { bond: 18 },
  }[kind];
  const scholarship = kind === 'medicine' && life.stats.learning >= need.learning + 5;
  const familySupported = data.familyCopay !== undefined;
  const fee = scholarship ? data.familyCopay / 2 : (data.familyCopay ?? data.cost);
  const cost = kind === 'graduate' ? fee : supportedFee(life, fee);
  const detail = kind === 'medicine' ? `6년을 배우고 의사 시험에 도전해요.${scholarship ? ' 장학금을 받아요.' : ''}`
    : { training: '작업장에서 도구 사용법을 배워요.', nursing: '4년 동안 간호를 배우고 간호사 시험을 준비해요.',
      pharmacy: '6년 동안 약학을 공부하고 약사 국가시험을 준비해요.',
      dentistry: '6년 동안 치의학을 배우고 치과의사 국가시험을 준비해요.',
      physicalTherapy: '4년 동안 물리치료를 배우고 국가시험을 준비해요.',
      teaching: '4년 동안 아이들을 가르치는 법을 배워요.',
      academy: '4년간 생도교육과 군사훈련을 받고 졸업하면 소위로 임관해요.',
      academy3: '전문대 졸업 뒤 2년간 생도교육을 받고 소위로 임관해요.',
      caregiving: '1년 동안 어르신을 돌보는 법을 배우고 시험을 봐요.' }[kind]
      ?? (field !== 'explore' && kind !== 'training' ? `${data.years}년 동안 ‘${fieldLabel(field)}’를 배워요.`
        : `${data.years}년 동안 새로 배우고 싶은 것을 공부해요.`);
  const narration = {
    university: engineering ? '두근거리는 마음으로 이공계 대학의 첫 실험 수업에 갔어요.'
      : '설레는 마음으로 대학교의 첫 강의실에 들어갔어요.',
    college: '전문대에 들어가 그동안 궁금했던 기술을 직접 배워 보기로 했어요.',
    graduate: '대학원에 들어가 더 오래 붙들고 싶던 질문을 연구 노트에 적었어요.',
    medicine: '의대에 들어가 사람의 몸을 배우는 첫 수업을 들었어요.',
    nursing: '간호학과에 들어가 아픈 사람을 돌보는 법을 배우기 시작했어요.',
    pharmacy: '약학과에 들어가 약의 성분과 안전한 조제를 배우기 시작했어요.',
    dentistry: '치의학과에 들어가 치아와 구강을 치료하는 법을 배웠어요.',
    physicalTherapy: '물리치료학과에서 재활과 신체 움직임을 배우기 시작했어요.',
    teaching: '교육대에 들어가 아이들에게 어떤 선생님이 될지 생각했어요.',
    academy: '육군사관학교 선발에 합격해 생도 생활을 시작했어요.',
    academy3: '육군3사관학교에 합격해 2년간 생도교육을 시작했어요.',
    training: '직업훈련을 시작하며 처음 쓸 도구를 하나씩 익혔어요.',
    caregiving: '돌봄 수업에 들어가 어르신의 하루를 돕는 법부터 배웠어요.',
  }[kind];
  return option(engineering ? 'study-engineering' : science ? 'study-science' : `study-${kind}`, title,
    detail + (cost < fee ? ' 부족한 비용은 지원받아요.' : ''),
    kind === 'training' ? 'settings' : field === 'medical' || kind === 'caregiving' ? 'heart' : 'book', cost ? { money: -cost } : {}, 'study', kind,
    field === 'explore' ? '처음 보는 시간표를 받아 들었어요.' : `시간표에서 ‘${fieldLabel(field)}’와 이어지는 수업을 찾았어요.`,
    { studyField: field, need, narration,
      educationGroup: ['medicine', 'nursing', 'pharmacy', 'dentistry', 'physicalTherapy'].includes(kind)
        ? 'medical' : familySupported ? 'college' : 'further',
      ...(need ? { conditions: [] } : {}) });
}

function qualificationChoice(kind, life) {
  const { title, need, fee } = QUALIFICATION_EXAMS[kind];
  const detail = kind === 'sportsCoach'
    ? '필기·실기와 연수 과정을 마치고 생활체육을 지도할 자격을 얻어요.'
    : kind === 'realtor'
      ? '법과 거래 지식을 시험으로 확인해 중개사 자격을 얻어요.'
      : '세무 지식을 평가하는 자격시험에 합격해요.';
  return option(`qualify-${kind}`, `${title} 자격 도전하기`, detail,
    kind === 'sportsCoach' ? 'flag' : 'book', { money: -fee },
    'qualification', kind, `${title} 자격을 취득해 새로운 진로가 열렸어요.`,
    { need, conditions: [], strictNeed: true, educationGroup: 'qualifications',
      narration: `${title} 자격시험과 필요한 절차를 마쳤어요.` });
}

function licensePlan(kind, life) {
  const { title, choice, need } = LICENSES[kind];
  const cost = supportedFee(life, 0.06);
  return scene(`${title} 시험에 도전할까요?`, '공부를 마쳤어요. 시험을 통과하면 일할 면허를 얻어요.', [
    option(choice, `${title} 시험 보기`, cost < 0.06 ? '응시료를 지원받아 국가시험에 도전해요.' : '국가시험을 보고 면허를 받아요.', 'book', cost ? { money: -cost } : {},
      'license', kind, '결과를 확인하고 곁에 있던 사람에게 먼저 소식을 전했어요.', {
        need, strictNeed: true, conditions: [], narration: `${title} 면허를 받고 기다려 준 사람에게 먼저 소식을 전했어요.`,
      }),
    rest('조금 더 준비하기', '부족한 과목을 준비해서 다음에 다시 도전해요.', {}),
  ]);
}

function finishedSchool(path) {
  return path.school !== 'outside' || path.diploma;
}

// 진행표와 실제 지원 판정에 같은 정수 단위를 씁니다.
function statCheck(life, stat, minimum) {
  const current = statNumber(stat, life.stats[stat] ?? 0);
  const required = statNumber(stat, minimum);
  return { id: stat, label: STATS[stat].label, current, required,
    unit: STATS[stat].unit ?? '점', met: current >= required };
}

const needText = need => Object.entries(need)
  .map(([stat, minimum]) => `${STATS[stat].label} ${statText(stat, minimum)}`).join(' · ');

const isAthlete = career => CAREERS[career]?.growth === 'athlete';
const athleteYears = path => Object.entries(path.workYears ?? {})
  .reduce((years, [id, count]) => years + (isAthlete(id) ? count : 0), 0);

// 주전·스타로 승급한 뒤에도 선수로 뛴 전체 기간을 지도자 전직에 인정합니다.
function tenureCheck(life, career, minimum) {
  const path = pathOf(life);
  const coaching = career === 'coach' && isAthlete(life.career);
  const years = coaching ? athleteYears(path) : (path.workYears?.[life.career] ?? 0);
  const label = coaching ? '운동선수 합산 경력' : `${CAREERS[life.career].title} 경력`;
  return { id: 'years', label, current: years, required: minimum, unit: '년', met: years >= minimum };
}

// 현재 직위에서 바로 도전할 수 있는 승진·전직 목표와 달성 상태입니다.
// 직업 선택 화면과 동일하게 승진에는 조건 완화 없이 원래 능력치를 요구합니다.
export function careerGoals(life) {
  if (!life?.career || life.end || pathOf(life).retired !== null) return [];
  const path = pathOf(life);
  const current = CAREERS[life.career];
  if (!current) return [];
  const targets = Object.entries(CAREERS)
    .filter(([, job]) => job.promotionFrom === life.career && !job.legacyPromotion)
    .map(([career, job]) => ({ career, job,
      type: job.routeType === '전직' ? '전직' : job.routeType === '성장' ? '성장' : '승진',
      minYears: job.minYears ?? 0 }));
  if (isAthlete(life.career) && life.age <= retirementAge('athlete')) {
    targets.push({ career: 'coach', job: CAREERS.coach, type: '전직', minYears: 3 });
  }
  return targets.filter(({ career }) => life.age < retirementAge(career)).map(({ career, job, type, minYears }) => {
    const checks = [tenureCheck(life, career, minYears),
      ...Object.entries(job.need ?? {}).map(([stat, minimum]) => statCheck(life, stat, minimum))];
    if (job.requiresGraduate) {
      const fields = jobFields(job);
      const graduated = degreesOf(path).some(({ kind, field }) => kind === 'graduate' && fields.includes(field));
      checks.push({ id: 'graduate', label: '관련 대학원 수료', met: graduated });
    }
    if (job.requiresNursingTeaching) {
      checks.push({ id: 'nursingTeaching', label: '간호학과 교직이수', met: path.nursingTeachingDecision === true });
    }
    if (job.requiresNurseLicense) {
      checks.push({ id: 'nursingLicense', label: '간호사 면허', met: Number.isInteger(path.nursingLicenseAge) });
    }
    if (career === 'coach') {
      checks.push({ id: 'sportsCoachCertification', label: '스포츠지도사 자격', met: Number.isInteger(path.sportsCoachCertificationAge) });
    }
    return { career, title: job.title, type, checks,
      met: checks.filter((item) => item.met).length, total: checks.length,
      ready: checks.every((item) => item.met) };
  });
}

function careerWindow(life, path) {
  // 아이돌 전용 심사와 일반 직업 이벤트를 중복 노출하지 않습니다.
  if (isIdolCareer(life.career)) return false;
  const age = life.age;
  return path.retired === null && ([19, 26, 34, 42, 50, 56].includes(age) ||
    (!life.career && [21, 23, 27, 30, 38, 46, 54, 59].includes(age)) ||
    path.degree?.age === age || path.idolExitAt === age ||
    Object.values(LICENSES).some(({ record }) => path[record] === age) ||
    path.trainingAge === age || path.caregivingAge === age || path.service?.endedAt === age ||
    Object.values(QUALIFICATION_EXAMS).some(({ record }) => path[record] === age));
}

function careerCredentials(path, degrees) {
  return {
    school: finishedSchool(path),
    skill: path.school === 'vocational' || path.training || degrees.length > 0,
    bachelor: degrees.some(({ kind }) => kind !== 'college'),
    stem: degrees.some(({ kind, field }) => kind !== 'college' && isStem(field)),
    biology: degrees.some(({ kind, field }) => kind !== 'college' && ['biology', 'science'].includes(field)),
    teaching: degrees.some(({ kind }) => kind === 'teaching'),
    doctor: Number.isInteger(path.licenseAge) && degrees.some(({ kind }) => kind === 'medicine'),
    nursing: Number.isInteger(path.nursingLicenseAge) && degrees.some(({ kind }) => kind === 'nursing'),
    caregiving: Number.isInteger(path.caregivingAge),
    sports: (path.sportYears ?? 0) >= 2,
    sportsCoach: Number.isInteger(path.sportsCoachCertificationAge),
    pharmacy: Number.isInteger(path.pharmacyLicenseAge) && degrees.some(({ kind }) => kind === 'pharmacy'),
    dentistry: Number.isInteger(path.dentistLicenseAge) && degrees.some(({ kind }) => kind === 'dentistry'),
    physicalTherapy: Number.isInteger(path.physicalTherapyLicenseAge) && degrees.some(({ kind }) => kind === 'physicalTherapy'),
    realtor: Number.isInteger(path.realtorCertificationAge),
    taxation: Number.isInteger(path.taxCertificationAge),
  };
}

function officerDegree(degrees) {
  return degrees.some(({ kind }) => ['university', 'teaching', 'nursing', 'medicine', 'pharmacy',
    'dentistry', 'physicalTherapy', 'academy', 'graduate'].includes(kind));
}

const CAREER_STUDIES = {
  teaching: 'teaching', doctor: 'medicine', nursing: 'nursing', pharmacy: 'pharmacy',
  dentistry: 'dentistry', physicalTherapy: 'physicalTherapy',
};

export function careerInterestGoals(life, interests) {
  const path = pathOf(life);
  const degrees = degreesOf(path);
  const credentials = careerCredentials(path, degrees);
  const currentTrack = new Set();
  for (let id = life.career; id; id = CAREERS[id]?.promotionFrom) currentTrack.add(id);
  return interests.filter(isStartingCareer).map((career) => {
    const job = CAREERS[career];
    const active = currentTrack.has(career) && path.retired === null;
    let limit = job.latestStart ?? retirementAge(career) - 1;
    let need = { ...job.need };
    let strict = job.militaryProfessional || (career === 'coach' && isAthlete(life.career));
    const checks = [];
    const notes = [];
    let preparationNeed;

    if (career === 'idol') {
      const auditions = Object.entries(IDOL_GRADUATION_ART_MIN);
      const next = auditions.find(([age]) => Number(age) >= life.age);
      limit = Number(auditions.at(-1)[0]);
      need = next ? { art: next[1] } : {};
      strict = true;
      notes.push(`졸업 오디션 · ${auditions.map(([age, art]) => `${age}살 창의력 ${statText('art', art)}`).join(' · ')}`);
    } else if (career === 'militaryNco') {
      limit = 26;
      const enlisted = path.service?.status === 'serving' && path.service.kind === 'military';
      if (enlisted) need = ENLISTED_NCO_NEED;
      else checks.push({ label: CAREER_CREDENTIALS.school, met: life.age >= 18 && credentials.school });
      notes.push(enlisted ? '현역부사관 지원 기준 · 병 복무 중 21~26살' : '민간부사관 지원 기준 · 19~26살');
    } else if (career === 'militaryOfficer') {
      limit = 28;
      checks.push({ label: CAREER_CREDENTIALS.bachelor, met: officerDegree(degrees) });
      notes.push('학사사관 지원 기준 · 20~28살. 사관학교·학군사관을 통해서도 임관할 수 있어요.');
    } else if (job.education) {
      const met = Boolean(credentials[job.education]) && (job.education !== 'school' || life.age >= 18);
      checks.push({ label: CAREER_CREDENTIALS[job.education], met });
      const program = CAREER_STUDIES[job.education];
      if (program && !met && path.program?.kind !== program && !degrees.some(({ kind }) => kind === program)) {
        const entry = universityChoice(program, life);
        preparationNeed = entry.need;
        const { label, lastAge } = PROGRAMS[program];
        notes.push(`${label} 진학 기준 · ${needText(entry.need)} · ${lastAge}살까지`);
        if (life.age > lastAge) limit = lastAge;
      }
      if (!met && LICENSES[program]) {
        preparationNeed ??= LICENSES[program].need;
        notes.push(`졸업 후 면허 시험 · ${needText(LICENSES[program].need)}`);
      }
      const exam = QUALIFICATION_EXAMS[job.education];
      if (!met && exam) {
        preparationNeed = exam.need;
        notes.push(`고졸 이후 자격시험 · ${needText(exam.need)} · 응시료 ${moneyText(exam.fee)}`);
      }
      if (!met && job.education === 'sports') {
        const sessions = [11, 13, 15, 17, 18].filter(age => age >= life.age);
        notes.push(`팀 훈련 ${path.sportYears ?? 0}/2회 · 11·13·15·17·18살에 참여할 수 있어요.`);
        if (sessions.length + (path.sportYears ?? 0) < 2) limit = life.age - 1;
      }
    }
    if (career === 'coach' && isAthlete(life.career)) checks.push(tenureCheck(life, career, 3));
    if (job.latestStart) notes.push(`${job.latestStart}살까지 지원할 수 있어요.`);
    if (job.startup) {
      need.money = Math.max(need.money ?? 0, job.startup);
      notes.push(`시작 비용 ${moneyText(job.startup)}`);
    }
    const reductions = [];
    for (const [stat, minimum] of Object.entries(need)) {
      const required = careerStatMinimum(life, strict ? null : career, stat, minimum);
      checks.push(statCheck(life, stat, required));
      if (required < minimum) reductions.push(`${STATS[stat].label} ${statText(stat, minimum - required)}`);
    }
    if (reductions.length && !active) {
      const experience = careerExpertise(life, career) ? ` · ${careerTraitLabel(career)} 경험 포함` : '';
      notes.push(`지원 기준 완화 · ${reductions.join(' · ')}${experience}`);
    }
    const closed = life.age > limit || path.retired !== null || (career === 'idol' && Number.isInteger(path.idolJoinedAt));
    // 다음 준비 단계는 채용 조건에 중복해서 세지 않고, 활동 추천에만 씁니다.
    const preparation = Object.entries(preparationNeed ?? {}).map(([stat, minimum]) => statCheck(life, stat, minimum));
    return { career, title: job.title, checks, preparation, notes, active, closed };
  });
}

function careerPlan(life, path) {
  const degrees = degreesOf(path);
  const credentials = careerCredentials(path, degrees);
  const schoolField = { science: 'science', gifted: 'science', vocational: 'tech', arts: 'art' }[path.school];
  const interests = [schoolField, ...path.dreams.flatMap(({ field }) => dreamFields(field)), ...degrees.map(({ field }) => field)];
  const current = CAREERS[life.career];
  const choices = [rest(current ? '지금 일 계속하기' : '이번에는 건너뛰기',
    current ? `지금의 직업인 ${current.title} 일을 이어가요.` : '나중에 일자리를 다시 살펴볼 수 있어요.', {})];
  const dream = mostRecentDream(path);
  for (const [career, job] of Object.entries(CAREERS)) {
    // 연습생은 졸업 시 12·15·18세 오디션으로만 시작할 수 있습니다.
    if (['militaryNco', 'militaryOfficer', 'idol'].includes(career)) continue;
    if (career === life.career || job.legacyPromotion || life.age > (job.latestStart ?? Infinity) ||
      life.age >= retirementAge(career) ||
      (job.promotionFrom && job.promotionFrom !== life.career)) continue;
    const fields = jobFields(job);
    const credential = job.education &&
      { label: CAREER_CREDENTIALS[job.education], met: credentials[job.education] };
    const explored = interests.some((field) => fields.includes(field)) || (career === 'athlete' && path.sportYears > 0);
    const readyWithoutDegree = !credential && Object.entries(job.need ?? {})
      .every(([stat, minimum]) => statCheck(life, stat, careerStatMinimum(life, career, stat, minimum)).met);
    const advancement = Boolean(job.promotionFrom) || (career === 'coach' && isAthlete(life.career));
    if (job.specialty && !advancement && !credential?.met && !explored && !readyWithoutDegree) continue;
    const followsDream = fields.some((field) => dreamIncludes(dream, field));
    const tenure = advancement && tenureCheck(life, career, job.minYears ?? 3);
    const conditions = [
      ...(credential ? [credential] : []),
      ...(tenure ? [{ label: `${tenure.label} ${tenure.required}년 이상`, met: tenure.met }] : []),
      ...(job.requiresGraduate ? [{
        label: '관련 대학원 수료',
        met: degreesOf(path).some(({ kind, field }) => kind === 'graduate' && fields.includes(field)),
      }] : []),
      ...(job.requiresNursingTeaching ? [{
        label: '간호학과 교직이수 수료', met: path.nursingTeachingDecision === true,
      }] : []),
      ...(job.requiresNurseLicense ? [{
        label: '간호사 면허', met: Number.isInteger(path.nursingLicenseAge),
      }] : []),
    ];
    choices.push(pick(`work-${career}`, job.title, job.detail, job.mark, job.startup ? { money: -job.startup } : {}, {
      career, need: job.need, opportunity: Boolean(followsDream), careerGroup: advancement ? 'advancement' : 'other',
      strictNeed: advancement, conditions,
      narration: advancement ? `경력을 인정받고 ${job.title} 일을 맡았어요.`
        : followsDream ? `어릴 적 꿈을 떠올리며 ${job.title} 일을 시작했어요.`
        : `${job.title} 일을 시작하고 새 일터에서 첫날을 보냈어요.`,
      after: advancement ? `그동안 쌓은 경력을 살려 ${job.title} 일을 시작했어요.`
        : followsDream ? `어릴 때 고른 꿈을 떠올리며 ${job.title} 일을 시작했어요.`
        : `${job.title} 일을 시작했어요. 첫날은 누구나 떨려요.`,
    }));
  }
  if (!CAREERS[life.career]?.militaryProfessional && !path.militaryTraining && !path.program) {
    if (life.age >= 19 && life.age <= 26) {
      choices.push(pick('apply-military-nco', '육군 민간부사관 지원',
        '고졸 이상 · 남녀 지원 가능 · 운동 능력과 지식, 건강 기준을 통과하고 1년의 양성교육을 거쳐 하사로 임관해요.',
        'flag', {}, {
          action: { kind: 'military-recruit', value: 'nco-public' },
          need: CAREERS.militaryNco.need, strictNeed: true, careerGroup: 'other',
          conditions: [{ label: CAREER_CREDENTIALS.school, met: finishedSchool(path) }],
          narration: '부사관 선발에 합격해 양성교육에 들어갔어요.',
        }));
    }
    if (life.age >= 20 && life.age <= 28) {
      choices.push(pick('apply-military-ocs', '육군 학사사관 지원',
        '4년제 대학 졸업 이상 · 남녀 지원 가능 · 선발과 양성교육을 거쳐 소위로 임관해요.',
        'flag', {}, {
          action: { kind: 'military-recruit', value: 'officer-ocs' },
          need: CAREERS.militaryOfficer.need, strictNeed: true, careerGroup: 'other',
          conditions: [{ label: CAREER_CREDENTIALS.bachelor, met: officerDegree(degrees) }],
          narration: '학사사관 선발에 합격해 장교 양성교육을 받기로 했어요.',
        }));
    }
  }
  return scene(current ? '승진하거나 다른 직업을 찾을까요?' : '어떤 일을 할까요?',
    current ? '경력과 능력치 조건을 갖추면 승급할 수 있어요. 승진·전직 기회를 먼저 살펴보고, 다른 직업은 아래에서 펼쳐 볼 수 있어요.'
      : '지원 조건과 해마다 버는 돈을 보고 골라요. 꿈이나 전공과 맞으면 지원하기 쉬워요.', choices);
}

function promotionOffer(life, path) {
  if (isIdolCareer(life.career) || life.age >= retirementAge(life.career)) return null;
  const targets = new Set(careerGoals(life)
    .filter(({ ready, type, career }) => ready && type !== '전직' && !path.promotionOffers?.includes(career))
    .map(({ career }) => career));
  if (!targets.size) return null;
  const choices = careerPlan(life, path).choices.filter(({ career }) => targets.has(career));
  if (!choices.length) return null;
  return scene('승진 조건을 갖췄어요', '지금 지원하면 올해부터 새 직급으로 일해요.', [
    rest('나중에 지원하기', '지금 일을 계속하고 다음 직업 선택 때 지원할 수 있어요.', {}),
    ...choices,
  ]);
}

function educationPlan(life, path) {
  const eligible = finishedSchool(path);
  const options = [];
  const degrees = degreesOf(path);
  const dream = mostRecentDream(path);
  const completed = (kind) => degrees.some((degree) => degree.kind === kind);
  if (eligible && !degrees.some(({ kind }) => kind !== 'college')) {
    options.push(universityChoice('university', life));
    if (!completed('college')) options.push(universityChoice('college', life));
    // 졸업 때의 꿈은 기본 전공만 정합니다. 다른 꿈을 기록했어도 연구 진로가 열려 있습니다.
    if (studyFieldFor(dream) !== 'tech') options.push(universityChoice('university', life, 'tech'));
    if (studyFieldFor(dream) !== 'science') options.push(universityChoice('university', life, 'science'));
  } else if (!eligible) options.push(examChoice());
  if (eligible && life.age === 19 && !life.career) options.push(universityChoice('academy', life));
  if (eligible && life.age >= 21 && life.age <= 24 &&
    degrees.some(({ kind }) => kind === 'college') && !life.career) {
    options.push(universityChoice('academy3', life));
  }
  for (const kind of Object.values(CAREER_STUDIES)) {
    if (eligible && life.age <= PROGRAMS[kind].lastAge && !completed(kind)) {
      options.push(universityChoice(kind, life));
    }
  }
  if (undergraduate(degrees) && !completed('graduate')) options.push(universityChoice('graduate', life));
  if (eligible && life.age >= 19) {
    for (const [kind, exam] of Object.entries(QUALIFICATION_EXAMS)) {
      if (!Number.isInteger(path[exam.record])) options.push(qualificationChoice(kind, life));
    }
  }
  if (!path.training) options.push(universityChoice('training', life));
  if (!Number.isInteger(path.caregivingAge)) options.push(universityChoice('caregiving', life));
  if (!options.length) return null;
  const title = life.age === 19 ? '학교 다음에는?' : path.service?.endedAt === life.age ? '복무를 마친 뒤' :
    path.degree?.age === life.age ? '졸업했어요' : '더 배울까요?';
  const lookForWork = careerWindow(life, path);
  const detail = life.age === 19 && path.sex === 'male' ? '계속 배울지, 일할지 골라요. 복무 시기는 스무 살부터 정해요.'
    : '배울지, 지금의 생활을 이어갈지 골라요.';
  options.unshift(rest(lookForWork ? '일자리 살펴보기' : '지금 생활 이어가기',
    lookForWork ? '어떤 직업이 있는지 보고 골라요.' : '해 오던 일상을 이어가요.', {}));
  return scene(title, detail, options);
}

function militaryPlan(life, path) {
  const age = life.age;
  const detail = path.program ? '학교는 잠시 쉬고 2년 복무해요.' : life.career ? '일은 잠시 쉬고 2년 복무해요.' : '군대에서 2년을 보내요.';
  const choices = [option('enlist', '올해 입영하기', detail, 'flag', {},
    'service', 'start', '짐을 싸며 돌아와서 할 일을 적었어요.', { narration: '작은 짐을 챙겨 복무를 시작했어요.' })];
  choices.push(option('service-community', '마을에서 복무하기', '몸 상태에 맞춰 2년 동안 마을 일을 도와요.', 'house', {},
    'service', 'community', '마을에서 할 수 있는 일을 한 가지씩 배웠어요.',
    { conditions: [{ label: `건강 ${COMMUNITY_HEALTH}점 이하`, met: life.stats.health <= COMMUNITY_HEALTH }],
      narration: '몸에 맞는 마을 일을 도우며 복무를 시작했어요.' }));
  choices.push(option('service-exempt', '몸 상태로 복무 면제 받기', '몸이 많이 약해서 치료와 일상을 이어가요.', 'heart', {},
    'service', 'exempt', '몸을 돌보며 지금의 생활을 이어가기로 했어요.',
    { conditions: [{ label: '건강 20점 이하', met: life.stats.health <= 20 }],
      narration: '몸을 돌보며 익숙한 일상을 이어가기로 했어요.' }));
  const graduation = age + (path.program?.remaining ?? 0);
  if (graduation > age + 1 && graduation <= SERVICE_LIMIT) {
    choices.push(option('service-after-study', '졸업하고 복무하기', '지금 다니는 학교를 마치고 복무해요.', 'book', {},
      'service', graduation, '졸업할 때까지 지금의 시간표를 이어가요.',
      { narration: '졸업한 뒤에 복무하기로 하고 이번 학기 책을 챙겼어요.' }));
  }
  if (age < SERVICE_LIMIT) {
    choices.push(option('rest', '내년에 다시 정하기', `학교나 일을 이어가요. 게임에서는 ${SERVICE_LIMIT}살에 복무를 시작해요.`, 'leaf', {},
      'service', age + 1, '내년 달력에 복무 일정을 적었어요.',
      { narration: '복무를 한 해 미루고 지금 하던 일을 이어가기로 했어요.' }));
  }
  const prompt = age < SERVICE_LIMIT ? '지금 갈지, 학교나 일을 더 이어갈지 정해요.' : '게임에서 복무를 시작할 마지막 해예요.';
  const fallback = choices.find((choice) => choice.id === 'service-after-study')?.id ??
    (age < SERVICE_LIMIT ? 'rest' : life.stats.health <= 20 ? 'service-exempt' : life.stats.health <= COMMUNITY_HEALTH ? 'service-community' : 'enlist');
  return { ...scene('복무 시기 정하기', prompt, choices), fallback };
}

function serving(life, path) {
  const last = path.service.until === life.age + 1;
  const community = path.service.kind === 'community';
  const title = `${community ? '마을 복무' : '복무'} ${last ? '마지막 해' : '첫해'}`;
  if (last) {
    const wrote = life.history?.some(h=>h.decisionAge===life.age-1 && h.choiceId==='service-letter');
    return scene(title, '떠나기 전, 이곳에 두고 갈 것과 가져갈 것을 골라요.', [
      pick('service-letter', community ? '이웃에게 작별 인사 건네기' : wrote ? '첫 편지의 답장 다시 읽기' : '집으로 돌아갈 날짜 알리기',
        community ? '매일 얼굴을 마주치던 이웃에게 인사해요.' : '집을 떠날 때보다 내 마음이 얼마나 바뀌었는지 적어요.',
        'link',{bond:2,joy:2},{narration:community ? '다음에는 일하러 말고 놀러 오라는 말을 들었어요.' : '돌아가면 첫 끼에 뭐가 먹고 싶냐는 답이 왔어요.'}),
      pick('service-study','다음 사람에게 남길 안내서 쓰기','처음 와서 헤맸던 일을 떠올리며 요령을 적어요.',
        'book',{learning:3,bond:2},{narration:'처음 온 동료가 내 공책을 펼쳐 들고 일을 시작했어요.',stress:2,connection:4}),
      {...rest('마지막 저녁에 함께 사진 찍기','서로의 연락처를 교환하고 기념사진을 남겨요.'),
        connection:6,narration:'사진을 보내자마자 누가 눈을 감았는지 두고 한참 웃었어요.'},
    ]);
  }
  return scene(title,
    last ? '복무를 마치고 다시 내 일상으로 돌아가요.' : '새로운 생활에 익숙해지는 중이에요.', [
      pick('service-letter', community ? '이웃과 이야기 나누기' : '가족에게 편지 쓰기',
        community ? '함께 일하는 사람의 이야기를 들어요.' : '기다려 줘서 고맙다고 써요.', 'link', { bond: 4, joy: 2 }),
      pick('service-study', '틈틈이 공부하기', '학교나 일터로 돌아갈 준비를 해요.', 'book', { learning: 4, health: -2 }),
      rest('동료와 시간 보내기', '같이 밥을 먹고 쉬어요.'),
    ]);
}

function studying(life, path) {
  const program = path.program;
  const data = PROGRAMS[program.kind];
  const year = data.years - program.remaining + 1;
  const finalYear = program.remaining === 1;
  const tasks = {
    teaching: ['교실 뒤에서 수업 관찰하기', '그림책으로 질문 만들기', '모의 수업 녹화하기', '공개 수업 이끌기'],
    medicine: ['환자 역할극에 참여하기', '몸의 구조를 그림으로 설명하기', '모의 진료 기록 쓰기', '진료실 대화 연습하기', '병동 회진 참관하기', '실습 사례 발표하기'],
    nursing: ['병동 하루 일정 그리기', '모의 환자와 대화하기', '병동 인수인계 연습하기', '퇴원 안내 자료 만들기'],
    pharmacy: ['약국의 하루 관찰하기', '약 이름 분류표 만들기', '약 봉투 글씨 비교하기', '복약 안내문 만들기', '모의 상담 진행하기', '약국 실습 발표하기'],
    dentistry: ['치아 모형 빚기', '치아 발달 그림책 만들기', '치과 진료실 견학하기', '어린이 안내판 그리기', '모의 환자 상담하기', '구강 보건 수업 열기'],
    physicalTherapy: ['동작을 연속 그림으로 그리기', '보행 관찰 일지 쓰기', '재활 운동 시범 보이기', '실습 과정 영상으로 엮기'],
    graduate: ['연구 계획 공개하기', '연구 결과 발표하기'],
    academy: ['동기 소개 영상 찍기', '단체 체육 행사 맡기', '조별 과제 이끌기', '후배 환영식 준비하기'],
    academy3: ['팀 일정 조율하기', '동기들과 수료 앨범 만들기'],
    college: ['현장 실습 나가기', '현장 개선안 발표하기'],
    training: ['작업대 조립하기'],
    caregiving: ['돌봄 일지 쓰기'],
    university: ['전공 체험 부스 준비하기', '선배의 작업실 찾아가기', '전공 소모임 이끌기', '졸업 전시 준비하기'],
  };
  const [project, question, answer, practiceLine, pause, pauseLine] = [
    ['첫 과제에 도전하기', '강의 노트에서 낯선 말을 골라요.', '수업이 끝나고 물어본 한마디가 과제의 첫 줄이 됐어요.', '처음 만난 짝과 역할을 바꾸니 어려웠던 부분이 보였어요.', '빈 강의실에서 숨 돌리기', '조용한 창가에 앉아 새 시간표를 천천히 펼쳤어요.'],
    ['서로의 과제 읽어 주기', '친구와 초안을 바꿔 읽어요.', '당연하다고 넘긴 부분에 친구가 물음표를 그려 줬어요.', '같이 준비한 동료가 다음에도 한 조가 되자고 했어요.', '점심시간 길게 잡기', '시계를 보지 않고 밥을 먹으니 오후가 한결 가벼웠어요.'],
    ['의견이 갈린 자료 대조하기', '서로 다른 설명의 근거를 찾아요.', '두 자료가 서로 다른 시기를 다뤘다는 걸 알아냈어요.', '다 끝난 줄 알았는데 뒷줄에서 날카로운 질문이 나왔어요.', '일찍 돌아가 저녁 챙기기', '해가 지기 전에 집에 도착해 오랜만에 따뜻한 밥을 지었어요.'],
    ['어려운 개념 한 장에 정리하기', '빽빽한 노트를 핵심만 남기고 줄여요.', '빈칸이 하나 남아 그 부분을 다시 찾아봤어요.', '처음 보는 사람도 이해할 수 있게 순서를 바꿔 봤어요.', '주말 하루 비워 두기', '책상 위 종이를 치우고 햇빛을 쬐다가 잠들었어요.'],
    ['실습에서 생긴 질문 파고들기', '강의에서 배운 것과 현장을 비교해요.', '실습 담당자와 이야기하다 교재에 없는 예외를 적었어요.', '긴장한 나를 보고 선배가 자기 첫날 이야기를 들려줬어요.', '실습 뒤 잠깐 눈 붙이기', '알람이 울리기도 전에 가벼운 몸으로 일어났어요.'],
    ['마지막 과제 완성하기', '수료 전에 한 번 더 검토해요.', '마지막 장에 내 이름을 쓰고 마감 직전에 제출했어요.', '수업이 끝난 뒤에도 동료들이 내 자료를 빌려 갔어요.', '동기들과 마지막 점심 먹기', '수업 내내 못 물어본 서로의 다음 계획을 들었어요.'],
  ][finalYear ? 5 : year - 1];
  const title = tasks[program.kind][year - 1];
  const detail = finalYear ? '이번 해를 보내면 과정을 마쳐요.' : '올해는 어떤 경험을 쌓을까요?';
  const subject = program.kind === 'university' && program.field && program.field !== 'explore'
    ? fieldLabel(program.field) : data.label;
  return scene(`${data.label} ${year}년차`, path.service?.endedAt === life.age ? `학교로 돌아왔어요. ${detail}` : detail, [
    pick('study-project', project, question, 'book', { learning: 6, health: -2 }, { narration: answer }),
    pick('study-experience', title, `${subject}에서 배운 걸 직접 써 봐요.`, 'settings',
      { learning: 3, art: 3, bond: 1 }, { narration: practiceLine }),
    { ...rest(pause, '배움도 잠시 멈추고 몸을 쉬게 해요.'), narration: pauseLine },
  ]);
}

function relationships(life) {
  if (life.path?.romance?.deceasedAt != null) return null;
  const age = life.age;
  const path = pathOf(life);
  if (path.partner === null && path.married === null && [24, 27, 30, 35, 41, 52].includes(age)) {
    const candidate = encounter(life);
    const job = CAREERS[candidate.career]?.title ?? '회사원';
    const [headline,where,ask,friend,solo,answer]={
      24:['또 만나고 싶은 사람','친구의 소개로','연애 시작하기','친구로 지내기','혼자만의 시간 보내기','다음에는 소개해 준 친구까지 셋이 보기로 했어요.'],
      27:['비를 피하던 책방','책방에서 같은 책을 집다가','다음 만남에 고백하기','독서 친구가 되기','혼자 책 마저 읽기','서로 좋아할 것 같은 책을 한 권씩 골라 줬어요.'],
      30:['한 테이블에 앉은 두 사람','지인의 결혼식에서','둘이 따로 만나 마음 전하기','여럿이 다시 모이기','먼저 자리에서 일어나기','결혼식 사진을 함께 보며 한참 웃었어요.'],
      35:['같은 조가 된 날','동네 요리 교실에서','저녁 식사에 초대해 고백하기','요리 친구로 남기','혼자 먹을 저녁 준비하기','서로 실패한 요리 사진도 보내 주는 사이가 됐어요.'],
      41:['우연히 맞춘 걸음','여행길에서','돌아와서 교제 신청하기','여행 소식만 나누기','남은 길 혼자 가기','가끔 낯선 도시에서 찍은 사진이 도착해요.'],
      52:['공연이 끝난 뒤','작은 공연장에서','함께하고 싶다고 말하기','공연 친구가 되기','혼자 여운 즐기기','보고 싶은 공연이 생기면 먼저 연락하는 친구가 됐어요.'],
    }[age];
    return scene(headline,
      `${where} ${candidate.name}(${age + candidate.ageOffset}세, ${job})을 만났어요. 다시 만나고 싶은 마음이 생겼어요.`, [
        option('date', ask, `${candidate.name}에게 마음을 전해요.`, 'heart', { bond: 4, joy: 5 },
          'partner', 'start', '돌아가는 길에 이미 했던 이야기를 두어 번 떠올렸어요.',
          { partnerInfo: candidate, narration: `${candidate.name}와 연애를 시작했어요.` }),
        pick('stay-friends', friend, '연애 대신 친구로 지내요.', 'link', { bond: 5, joy: 2 },{narration:answer}),
        rest(solo, '만남을 이어 가지 않고 나를 위한 시간을 보내요.'),
      ]);
  }
  if (path.partner !== null && path.married === null && (path.romance?.affection ?? 55) <= 20) {
    return scene('멀어진 마음', `${path.romance?.name ?? '연인'}와 요즘 대화가 줄었어요. 관계를 돌아볼 때예요.`, [
      pick('make-up', '솔직하게 대화하기', '마음에 담아 둔 이야기를 나눠요.', 'heart', { bond: 2, joy: 1 },
        { affection: 12, narration: '서운했던 일을 꺼내고 서로의 말을 들었어요.' }),
      option('part', '멀어진 마음을 인정하고 헤어지기', '각자의 길로 돌아가기로 해요.', 'leaf', { joy: -2 },
        'partner', 'end', '함께한 날들에 고마움을 전했어요.'),
    ]);
  }
  if (path.partner !== null && path.married === null && age - path.partner >= 2 && [29, 32, 36, 43, 55].includes(age)) {
    const loved = path.romance?.name ?? '연인';
    const [headline,talk,wait,line]={
      29:['함께 살까?','둘이 살 집을 그려 봤어요.','지금처럼 만나기','서두르지 않고 다음에 만날 날부터 정했어요.'],
      32:['서로의 집 열쇠','집에 돌아갈 때마다 헤어지기 아쉽대요.','주말에 번갈아 초대하기','주말마다 서로의 식탁에 수저가 두 벌씩 놓였어요.'],
      36:['둘의 생활비','같이 살면 지출을 어떻게 나눌지 얘기했어요.','데이트 통장부터 만들기','첫 지출은 작은 빵집에서 산 간식이었어요.'],
      43:['서로 다른 하루','하루를 시작하는 시간이 달라요. 함께 살면 어떨까요?','각자의 생활 리듬 지키기','서로의 일정표에 둘만의 저녁을 먼저 표시했어요.'],
      55:['오래 함께할 방식','앞으로 어디서 누구와 늙어 갈지 생각해요.','각자 살며 곁을 지키기','서로의 연락처에 가장 먼저 전화할 사람으로 이름을 올렸어요.'],
    }[age];
    const [wedding, vow, part, goodbye] = {
      29:['결혼하고 살림 합치기','식탁에 둘이 고른 그릇을 나란히 올렸어요.','함께 살기 전 헤어지기','집을 보러 다니며 바라는 삶이 많이 다르다는 걸 알았어요.'],
      32:['결혼하고 집 열쇠 나누기','같은 열쇠를 서로의 고리에 달아 줬어요.','열쇠를 돌려주고 헤어지기','현관에 남은 내 슬리퍼만 가방에 넣었어요.'],
      36:['생활비를 합치고 결혼하기','결혼식 날, 첫 공동 지출은 돌아가는 길에 산 아이스크림이었어요.','함께 쓰던 돈을 정리하고 헤어지기','둘이 다녔던 가게 이름이 줄줄이 나왔어요. 마지막 계산은 천천히 했어요.'],
      43:['둘만의 약속을 정하고 결혼하기','일정이 달라도 일주일에 한 번은 같이 아침을 먹기로 했어요.','각자의 일상으로 돌아가 헤어지기','서로 쉬는 날을 맞추느라 동그라미 쳐 둔 달력을 한참 봤어요.'],
      55:['앞으로의 삶을 함께하기로 하고 결혼하기','서로의 젊은 시절 사진까지 한 앨범에 모았어요.','오랜 연애를 마치고 헤어지기','함께 늙어 갈 약속은 못 했지만 그동안의 고마움은 꼭 전했어요.'],
    }[age];
    return scene(headline, `${loved}와 만난 지 ${age-path.partner}년. ${talk} 결혼에는 1,500만원이 필요해요.`, [
      option('marry', wedding, '결혼식과 새 살림에 1,500만원을 써요. 결혼 후 맞벌이 가계를 꾸려요.', 'heart',
        { bond: 6, joy: 6, money: -3 }, 'marry', true,
        `${loved}와 함께 살아갈 약속을 했어요.`, {
          conditions: [{ label: '애정이 다정함 이상', met: (path.romance?.affection ?? 70) >= 65 }],
          affection: 5, narration: `${loved}와 결혼했어요. ${vow}`,
        }),
      pick('keep-dating', wait, '결혼을 미루고 계속 만나요.', 'heart', { bond: 4, joy: 3 },
        { affection: 4,narration:line }),
      option('part', part, '함께한 시간을 기억하고 각자의 길을 가요.', 'leaf', { health: 2, joy: -2 },
        'partner', 'end', '헤어지고도 그 사람이 집에 잘 닿았으면 했어요.',
        { narration: goodbye }),
    ]);
  }
  if (path.married !== null && path.children.length < 2 && [31, 34, 37, 40].includes(age) &&
    age - Math.max(path.married, path.children.at(-1) ?? path.married) >= 2) {
    const second = path.children.length === 1;
    const [topic, later, plan, pause, weekend] = {
      31: ['아이를 돌볼 시간', '돌봄 시간표부터 짜기', '겹치는 일정에 표시를 하니 서로 양보할 시간이 보였어요.', '둘이 쉬는 주말 보내기', '아무 계획도 없이 늦은 아침을 함께 먹었어요.'],
      34: ['집 안의 빈자리', '살림 정리부터 해 보기', '묵은 짐을 빼니 작은 방에 햇볕이 들었어요.', '익숙한 동네에서 쉬기', '늘 지나치던 벤치에 앉아 해가 질 때까지 이야기했어요.'],
      37: ['함께 쓸 생활비', '가계부 같이 적어 보기', '각자 적어 본 예상 비용이 달라 한참 이야기를 나눴어요.', '가족 소풍 다녀오기', '빈 도시락을 베개 삼아 나무 그늘에서 낮잠을 잤어요.'],
      40: ['앞으로의 가족 모습', '서로의 바람 듣기', '말없이 고민하던 이유를 알자 어깨에 들어간 힘이 풀렸어요.', '지금의 일상 기념하기', '평범한 아침에 찍은 가족사진을 식탁 옆에 걸었어요.'],
    }[age];
    const waited = life.history?.some(h => h.choiceId === 'later-family' && h.decisionAge > (path.children[0] ?? path.married));
    const [birthTitle, birthDetail, birthLine] = {
      31:['첫아이 맞이하기','번갈아 쉴 시간을 정하고 아기를 맞아요.','내 첫 당번에 아이가 내내 깨어 있었어요. 아침이 다 돼서야 내 품에서 잠들었어요.'],
      34:[second?'첫째와 함께 동생 맞이하기':'아기 방을 꾸리고 첫아이 맞이하기','방 하나를 비우고 아기 이불을 펴요.',second?'첫째가 동생 옆에 자기 인형을 살짝 놓았어요.':'작은 이불 가운데 아기를 눕히고 우리도 양옆에 나란히 누웠어요.'],
      37:[second?'둘째를 위해 살림 다시 짜기':'육아비를 마련하고 첫아이 맞이하기','생활비에서 아이를 위해 쓸 돈을 따로 떼어 두었어요.',second?'첫째가 물려준 옷을 입히니 그때도 이렇게 작았나 싶었어요.':'가계부 첫 장에 아기 이름을 쓰다가 글씨가 살짝 번졌어요.'],
      40:[second?'둘째와 네 식구 되기':'첫아이와 세 식구 되기','둘이 오래 나눈 이야기를 뒤로하고 아이를 맞아요.',second?'새 가족사진을 찍는데 첫째가 동생 손부터 잡았어요.':'처음 셋이서 찍은 사진이 흔들렸어요. 그래도 그 사진을 골라 걸었어요.'],
    }[age];
    return scene(topic, (waited ? '미뤄 뒀던 이야기를 꺼내요. ' : '') +
      (second ? '첫째에게 동생이 생긴다면 우리 하루가 어떻게 달라질까요?' : '우리 둘이 아이를 맞이할 준비가 됐을까요?'), [
      option('have-child', birthTitle, birthDetail, 'sprout',
        { money: -0.5, health: -3, bond: 6, joy: 5 }, 'child', true,
        second ? '첫째가 동생 옆에 자기 인형을 살짝 놓았어요.' : '작은 손이 내 손가락을 꼭 붙들었어요.',
        { narration: birthLine }),
      pick('later-family', later, '아이를 맞을지 결정은 미루고 준비부터 해요.', 'clock',
        { health: 2, bond: 3 }, { narration: plan }),
      { ...rest(pause, '지금 곁에 있는 가족과 시간을 보내요.'), narration: weekend },
    ]);
  }
  const index = path.children.findIndex(birth => [7, 19].includes(age - birth));
  if (index >= 0) {
    const birth = path.children[index];
    const school = age - birth === 7;
    const who = index ? '둘째' : '첫째';
    const firstDay = !school && life.history?.find(h => h.decisionAge === birth + 7 &&
      ['child-sendoff', 'child-note'].includes(h.choiceId));
    const memory = firstDay?.choiceId === 'child-note'
      ? index ? '첫 등교 날 서로 얼굴을 그렸던 종이가 필통에서 나왔어요. ' : '첫 등교 날 내가 써 준 응원 쪽지가 공책에 아직 붙어 있어요. '
      : firstDay ? '처음 교문 앞까지 같이 걸었던 날이 떠올라요. ' : '';
    const [detail, send, sendLine, note, noteLine, pause, pauseLine] = school
      ? index
        ? ['둘째가 신발끈을 혼자 묶겠다고 현관에 앉았어요.', '둘째 발걸음에 맞춰 걷기', '교문 앞에서 둘째가 “이번엔 내가 먼저 갈게!” 하고 뛰어갔어요.', '둘째 필통에 웃는 얼굴 그려 넣기', '집에 온 둘째가 필통 속 종이 뒷면에 내 얼굴을 그려 줬어요.', '현관에서 손뼉 쳐 주기', '스스로 매듭을 지은 둘째가 신발을 자랑하며 나섰어요.']
        : ['첫째가 커다란 가방을 메고 문 앞에서 나를 기다려요.', '첫째 손잡고 교문까지 가기', '교문이 보이자 아이가 먼저 내 손을 놓고 친구에게 달려갔어요.', '첫째 가방에 응원 쪽지 넣기', '아이가 쪽지를 공책 첫 장에 붙여 왔어요.', '창가에서 손 흔들기', '모퉁이를 돌던 첫째가 뒤돌아 두 손을 번쩍 들었어요.']
      : index
        ? ['둘째가 마지막 상자에 뭘 넣을지 고민해요.', '둘째와 새집까지 짐 나르기', '둘이서 처음 조립한 선반에 가족사진을 올렸어요.', '둘째에게 집밥 조리법 써 주기', '며칠 뒤 둘째가 직접 차린 저녁상 사진이 왔어요.', '빈방 정리는 내일로 미루기', '불을 끄려다 빈 책상에 앉아 한참 창밖을 봤어요.']
        : ['첫째가 챙긴 큰 가방이 현관에 놓여 있어요.', '첫째와 정류장까지 걷기', '버스에 오른 첫째가 창문에 입김을 불어 하트를 그렸어요.', '첫째에게 첫 독립 축하 편지 쓰기', '밤늦게 “짐 풀고 제일 먼저 읽었어”라는 문자가 왔어요.', '첫째가 떠난 뒤 차 한 잔 마시기', '습관처럼 꺼낸 아이의 컵을 가만히 찬장에 돌려놨어요.'];
    return scene(who + (school ? ' 아이의 첫 등교' : ' 아이가 집을 떠나는 날'), memory + detail, [
      pick('child-sendoff', send, '아이의 새 출발에 동행해요.', 'link', { bond: 5, joy: 3 }, { narration: sendLine }),
      pick('child-note', note, '혼자서도 꺼내 볼 작은 선물을 남겨요.', 'spark', { art: 4, bond: 3 }, { narration: noteLine }),
      { ...rest(pause, '집에서 아이를 배웅해요.'), narration: pauseLine },
    ]);
  }
  return null;
}

const HOME_NAMES = { rent: '월세집', shared: '공유 주택', lease: '전셋집', own: '내 집' };
const LEASE_DEPOSIT = 36;
const HOUSE_PRICE = 80;
const ANNUAL_RENT = 0.96;
const SHARED_RENT = 0.48;
const RENT_MOVE_FEE = 0.2;
const LEASE_MOVE_FEE = 0.4;

function housing(life, path) {
  const age = life.age;
  const home = path.home;
  const first = !home && [23, 28].includes(age);
  const leaveShared = home?.kind === 'shared' && age === 28;
  const buying = home?.kind !== 'own' && [33, 39, 47].includes(age);
  const moving = [54, 68].includes(age);
  if (!first && !leaveShared && !buying && !moving) return null;
  const refund = home?.deposit ?? 0;
  const move = (id, title, detail, cost, kind, effect, after, narration) =>
    option(id, title, detail, 'house', { money: roundMoney(refund - cost), ...effect }, 'move', kind, after, { narration });
  const choices = home?.kind === 'own' ? [
    move('move-home', '다른 집으로 옮기기', '값이 비슷한 집으로 옮기고 중개비와 이사비를 내요.', 2.6, 'own', { joy: 6, health: 3 },
      '새 집에서 창문을 열었어요. 골목 소리가 예전과 달랐어요.', '이삿짐을 내려놓고 새 집의 창문부터 열었어요.'),
    pick('fix-home', '지금 집 고치기', '오래 산 집을 더 편하게 만들어요.', 'house', { money: -1, joy: 4, health: 2 }),
  ] : [
    move('rent-room', home ? '월세집으로 이사하기' : '월세집 구하기',
      `${refund ? '전세금을 돌려받고 ' : ''}이사비 ${moneyText(RENT_MOVE_FEE)}을 내요. 월세는 매달 ${moneyText(ANNUAL_RENT / 12)}이에요.`,
      RENT_MOVE_FEE, 'rent', { joy: 3, health: 2 },
      '새 집의 첫날 밤엔 커튼을 달아야겠다는 생각이 났어요.', '월세집에 짐을 풀고 창에 달 커튼을 골랐어요.'),
    move('lease-home', home?.kind === 'lease' ? '다른 전셋집으로 옮기기' : '전셋집 구하기',
      `전세금 ${moneyText(LEASE_DEPOSIT)}은 이사할 때 돌려받아요. 이사비는 ${moneyText(LEASE_MOVE_FEE)}이에요.`,
      LEASE_DEPOSIT + LEASE_MOVE_FEE, 'lease', { joy: 5, health: 2 },
      '처음 내 열쇠로 문을 열었어요.', '전셋집 열쇠를 받아 새 현관문을 열었어요.'),
  ];
  // 보증금과 이사비를 한 번에 내기 힘들 때도 독립할 수 있습니다.
  if (!home || home.kind === 'rent') {
    const hasSchoolChild = path.children.some(born => age - born >= 7 && age - born < 19);
    const [title, offer, line] = {
      23: ['친구와 첫 월세 나누기', '친구가 방이 하나 남는대요.',
        '둘이 짐을 다 옮기고 상자를 식탁 삼아 첫 저녁을 먹었어요.'],
      28: ['또래들과 저녁 식탁 나누기', '퇴근 시간이 비슷한 또래들이 요리 당번을 찾고 있어요.',
        '내 첫 요리 당번 날, 서툰 감자볶음까지 싹 비워 줬어요.'],
      33: ['이웃과 마당을 함께 가꾸는 집으로 이사하기', '꽃밭을 돌보는 이웃이 빈방을 보여 줬어요.',
        '이삿날 옆방에서 흙 묻은 장갑 한 켤레와 모종을 건네줬어요.'],
      39: hasSchoolChild
        ? ['등굣길을 함께할 가족 곁에 살기', '같은 학교에 다니는 아이네가 집을 같이 쓰자고 해요.',
          '두 집 아이들이 현관에서 신발을 신으며 서로 기다려 줬어요.']
        : ['정류장 앞에서 이웃과 집 나누기', '늘 같은 버스를 타던 이웃이 방을 소개했어요.',
          '이제 아침 인사는 정류장 대신 부엌에서 해요.'],
      47: ['옥상에 빨래를 널 수 있는 집 고르기', '위층 세입자가 볕이 드는 옥상으로 안내해 줬어요.',
        '갑자기 비가 온 날, 내 빨래까지 걷어 둔 이웃에게 수박을 썰어 갔어요.'],
      54: ['시장 단골들과 공동 부엌 꾸리기', '시장에서 자주 만난 사람들이 한집에 빈방을 냈어요.',
        '콩나물을 한 봉지씩 사던 이웃들이 이제 한 바구니를 나눠 먹어요.'],
      68: ['오랜 이웃과 문턱 없는 집에 살기', '오랜 이웃이 장바구니를 그대로 밀고 들어갈 집을 찾아냈어요.',
        '문 앞에 나란히 세운 장바구니 두 개에 구분하기 좋게 리본을 묶었어요.'],
    }[age];
    choices.push(move('share-home', title,
      `${offer} 보증금과 이사비 없이 매달 ${moneyText(SHARED_RENT / 12)}씩 내요.`,
      0, 'shared', { joy: 2, bond: 3 }, '', line));
  }
  if (buying || (moving && home?.kind !== 'own')) {
    choices.unshift(move('buy-home', '내 집 사기',
      refund ? `집값 ${moneyText(HOUSE_PRICE)}에 돌려받은 전세금 ${moneyText(refund)}을 보태요.` : '오래 모은 돈으로 집을 사요.',
      HOUSE_PRICE, 'own', { joy: 9, bond: 3 },
      '처음으로 벽에 못을 박고, 오래 간직한 사진을 걸었어요.', '오래 모은 돈으로 집을 사고 벽에 아끼던 사진을 걸었어요.'));
  }
  // 같은 이사라도 나이와 가족에 따라 동기가 달라져요.
  const [headline,detail,rent,lease,buy,stay,settled]={
    23:['처음 집 구하기','이제 내 열쇠로 문을 열고 싶어요. 짐이라곤 상자 세 개뿐이에요.','월세집 구하기','전셋집 구하기',null,'지금 집에서 지내기','당장 필요한 살림부터 상자에 하나씩 모았어요.'],
    28:['독립을 다시 생각한 날','밤늦게도 눈치 보지 않고 불을 켤 수 있는 방이 있으면 좋겠어요.','작은 월세방에서 독립하기','방 두 칸 전세 얻기',null,'독립 자금 더 모으기','방을 보러 다닌 덕에 필요한 돈이 얼마인지 알게 됐어요.'],
    33:['내 집을 살까?','살던 동네에 매물이 나왔어요. 익숙한 골목에 오래 살고 싶은지 생각해요.','골목 안쪽 월세방 고르기','옆 동네 전세 알아보기','살던 동네에 집 사기','이사 계획 미루기','집을 보러 갔다가 단골 가게에서 저녁을 먹고 돌아왔어요.'],
    39:['집을 나서면 얼마나 걸릴까?',path.children.length?'아이와 자주 다니는 길에 큰길을 건너야 해요.':'자주 가는 곳마다 버스를 두 번씩 갈아타요.','정류장 앞 월세로 옮기기','큰길 건너편 전세 고르기','생활권 가까이 집 사기','지금 집에서 지름길 찾기','뒷문으로 나가면 골목 하나가 짧아진다는 걸 알았어요.'],
    47:['볕이 드는 방','맑은 날에도 방 한구석이 어두워요. 창이 큰 집을 보러 갈까요?','볕 좋은 월세 알아보기','남향 전셋집으로 옮기기','큰 창이 있는 집 사기','가구 배치만 바꾸기','책상을 창가에 두니 낮에는 등을 켤 필요가 없어졌어요.'],
    54:['오래 머물 동네','이삿짐을 줄여 보려다가 자주 만나는 사람들 얼굴이 떠올랐어요.','시장 옆 월세로 옮기기','친한 이웃 곁에 전세 얻기','마당 있는 작은 집 사기','이웃들과 계속 살기','버릴 짐을 나누다가 이웃들과 해 질 때까지 얘기했어요.'],
    68:['계단을 오르며 든 생각','한 손에 장바구니를 들고도 편히 드나들 집을 생각해요.','낮은 층 월세로 옮기기','승강기 있는 전세 고르기','문턱 낮은 집 사기','익숙한 집에 더 머물기','새 집을 고르는 대신 현관에 신발 신을 의자를 놨어요.'],
  }[age];
  choices.push({...rest(leaveShared ? '친구와 계속 살기' : stay,
    '이사 비용을 쓰지 않고 살던 곳에 남아요.'),
    narration: leaveShared ? '이삿날 상자 위에서 밥을 먹던 친구와 처음으로 식탁을 골랐어요.' : settled});
  const names={'rent-room':rent,'lease-home':lease,'buy-home':buy,
    'move-home':age===68?'계단 적은 집으로 이사하기':'이웃과 가까운 집으로 옮기기',
    'fix-home':age===68?'현관에 경사로 놓기':'지금 집 고치기'};
  const prior=home?.at!=null ? home.at+'살에 고른 '+HOME_NAMES[home.kind]+'에 살고 있어요. ' : '';
  const prompt = leaveShared ? '첫 월세를 반씩 냈던 친구가 새 계약서를 내밀었어요. 이제 혼자 살아 볼까요?' : detail;
  return scene(headline,prior+prompt,choices.map(c=>names[c.id] ? {...c,title:names[c.id],
    ...(c.id!=='buy-home' && {narration:({
      'rent-room':'월세 계약을 마치고 '+['새 동네 지도를 펼쳤어요.','가장 먼저 스탠드를 샀어요.','골목의 고양이에게 인사했어요.','버스 오는 시간을 재 봤어요.','볕 드는 자리에 화분을 놓았어요.','시장까지 장 보러 걸어갔어요.','가볍게 현관을 드나들었어요.'][[23,28,33,39,47,54,68].indexOf(age)],
      'lease-home':['전셋집 현관문을 내 열쇠로 처음 열었어요.','빈 방에 놓을 책장부터 골랐어요.','새 동네까지 짐을 옮기며 골목 이름을 익혔어요.','한결 짧아진 길 덕에 아침에 여유가 생겼어요.','바닥에 길게 드는 볕을 따라 빨래를 널었어요.','옆집에서 이삿짐을 함께 풀어 줬어요.','두 손에 짐을 들고도 편하게 올라왔어요.'][[23,28,33,39,47,54,68].indexOf(age)],
      'fix-home':age===68?'바퀴 달린 장바구니가 문턱에 걸리지 않았어요.':'수리를 마치고 이웃들을 집에 초대했어요.',
      'move-home':age===68?'장 보고 돌아오는 길이 한결 편해졌어요.':'집들이가 끝나고 친구들이 걸어서 돌아갔어요.',
    })[c.id]})} : c));
}

function retirementScene(life, mandatory) {
  const job = CAREERS[life.career];
  const age = retirementAge(life.career);
  const last = life.history?.findLast(h => h.choiceId === 'mentor-work');
  const [title, retire, leave, keep, stay] = {
    35: ['선수 생활의 다음 장', '선수 생활 마무리하기', '운동 가방을 비우다 닳은 신발 한 켤레를 남겨 두었어요.', '다음 시즌에도 뛰기', '후배들과 새 시즌 첫 훈련 날짜를 정했어요.'],
    55: ['출근하지 않는 아침을 그려 보다', '조기 은퇴 시작하기', '매일 울리던 알람을 끄고 첫 평일 아침을 느긋하게 보냈어요.', '지금 일에 더 도전하기', '달력에 올해 꼭 마치고 싶은 일 하나를 적었어요.'],
    60: ['예순에 다시 짜는 시간표', '예순부터 내 시간 갖기', '수첩에서 일정을 지우니 하고 싶던 일이 하나둘 생각났어요.', '일하며 후배와 경험 나누기', '후배가 먼저 자기 방식을 알려 줘서 나도 한 수 배웠어요.'],
    65: ['오래 해 온 일을 더 이어 갈까?', '이제 일터에서 물러나기', '마지막으로 일터의 문을 나서며 한 번 더 뒤를 돌아봤어요.', '내 일의 다음 장 준비하기', '함께 일하는 사람들과 새로 배울 일부터 골랐어요.'],
  }[life.age] ?? [];
  const options = [
    option('retire', mandatory ? job.title + ' 정년 퇴직하기' : retire,
      '직장 수입이 끝나고 기본 은퇴 수입을 받아요. 모아 둔 노후 저축의 수령 방식은 은퇴 후 선택해요.',
      'leaf', { health: 4, joy: 4 }, 'retire', true,
      '일터에 마지막 인사를 건넸어요.',
      { narration: mandatory ? `${job.title} 생활을 마치고 마지막 퇴근길에 올랐어요.` : leave }),
  ];
  if (isAthlete(life.career) && athleteYears(life.path) >= 3) {
    options.push(pick('coach-transition', mandatory ? '은퇴 후 지도자로 새 팀 맡기' : '선수 생활 대신 지도자 도전하기',
      '선수 경험을 살려 다른 사람을 가르쳐요. 운동 지도자는 65세까지 일할 수 있어요.',
      'flag', { bond: 3, joy: 4 },
      { career: 'coach', need: CAREERS.coach.need, strictNeed: true,
        conditions: [{ label: CAREER_CREDENTIALS.sportsCoach, met: Number.isInteger(life.path.sportsCoachCertificationAge) }],
        narration: '선수로 뛰던 곳에서 이제는 후배들을 지도하기 시작했어요.' }));
  }
  if (!mandatory) {
    options.push(pick('mentor-work', keep,
      Number.isFinite(age)
        ? `${age}세에는 정년이 되어 퇴직하게 돼요. 지금은 일을 계속해요.`
        : '정해진 활동 연령 상한이 없어요. 원하는 만큼 무대 활동을 이어갈 수 있어요.',
      'book', { learning: 2, bond: 3 }, { narration: stay }));
  }
  const reminder = last ? `${last.decisionAge}살에는 ‘${last.title}’로 마음을 정했어요. ` : '';
  return scene(mandatory ? `${job.title} 정년의 날` : title,
    mandatory ? `${job.title} 정년인 ${age}세가 되었어요. 은퇴하거나 다른 일을 시작할 준비를 해요.`
      : reminder + '노후 자금과 건강을 살피고 앞으로의 일을 골라요.', options);
}

function laterLife(life, path) {
  const age = life.age;
  if (age === 45) {
    const met = life.history?.some(h => h.choiceId === 'reunion');
    return scene('다온에게서 온 전화', met ? '“그날 나무 앞에서 찍은 사진, 아직 있어?”' : '“나 다온이야. 학교 앞 문방구 기억나?”', [
      pick('care-visit', met ? '다온과 나무 앞에서 다시 사진 찍기' : '다온과 학교 앞 골목 찾아가기',
        '차비를 내고 고향으로 가요.', 'link', { bond: 6, joy: 3, money: -2 },
        { narration: met ? '두 사진을 포개 보니 우리보다 나무가 더 많이 자랐어요.' : '문방구는 없어졌지만 다온은 그 앞 계단 수까지 기억했어요.' }),
      pick('care-record', '다온과 어린 시절 기억 맞춰 쓰기', '서로 기억하는 장면을 한 줄씩 적어요.', 'spark', { art: 5, learning: 2, bond: 2 },
        { narration: '내가 잊은 반 친구들의 별명을 다온이 빈칸에 채워 줬어요.' }),
      { ...rest('다온과 밤늦도록 통화하기', '소파에 기대 서로의 근황을 들어요.'), narration: '끊으려 할 때마다 다온이 “아, 맞다!” 하며 새 이야기를 꺼냈어요.' },
    ]);
  }
  if (age === 53) {
    const wrote = life.history?.some(h => h.decisionAge === 45 && h.choiceId === 'care-record');
    return scene('부모님의 낡은 사진첩', '내 나이였던 부모님의 사진이 나왔어요. 그때는 어떤 꿈이 있었을까요?', [
      pick('care-visit', '사진 속 동네 찾아가기', '사진첩을 들고 옛 주소를 찾아가요.', 'link', { bond: 6, joy: 3, money: -2 },
        { narration: '동네 어르신이 사진을 보더니 부모님의 옛 별명을 들려주셨어요.' }),
      pick('care-record', wrote ? '어린 시절 기록에 부모님 사진 더하기' : '부모님 사진에 짧은 글 붙이기',
        '사진 뒷면의 날짜와 장소를 옮겨 적어요.', 'spark', { art: 5, learning: 2, bond: 2 },
        { narration: wrote ? '다온과 쓴 공책 옆에 그 시절 우리 가족의 모습도 남겼어요.' : '같은 여름에 찍은 사진들이 한 편의 여행기가 됐어요.' }),
      { ...rest('부모님과 닮은 표정 찾아보기', '내 사진과 나란히 놓고 천천히 넘겨요.'), narration: '웃을 때 살짝 찡그리는 콧등이 꼭 닮았어요.' },
    ]);
  }
  if (life.career && path.retired === null &&
    ([55, 60, 65].includes(age) || (isAthlete(life.career) && age === 35))) {
    if (age < retirementAge(life.career)) return retirementScene(life, false);
  }
  if ([52, 62, 72, 80, 88].includes(age)) {
    const plans = {
      62: ['앞으로의 하루를 바꾼다면?', '운동 교실 등록하기', '집에 취미 공간 만들기', '익숙한 일과 이어가기'],
      72: ['내 발에 맞는 생활', '맞춤 운동 지도 받기', '문턱 없애고 손잡이 달기', '집에서 가볍게 몸 풀기'],
      80: ['아침을 더 편하게', '정기 건강 관리 신청하기', '욕실 바닥 새로 깔기', '여유 있게 하루 시작하기'],
      88: ['내게 맞는 도움 고르기', '방문 건강 관리 받기', '침대와 의자 높이 맞추기', '지금 방식대로 지내기'],
    };
    const [headline, health, home, pause] = plans[age] ?? ['앞으로의 생활에 투자할까?', '건강 관리에 투자하기', '생활 공간 정비하기', '지금 생활 유지하기'];
    const senior = age >= 72;
    const cost = age >= 80 ? 18 : age >= 62 ? 12 : 8;
    return scene(headline,
      '살기 편한 환경과 건강에 돈을 쓸 수도 있고 지금처럼 지낼 수도 있어요.', [
        pick('age-health', health,
          '검진과 관리를 받으며 몸을 돌봐요.', 'heart', { money: -cost, health: senior ? 10 : 7, joy: 2 }),
        pick('age-comfort', home,
          '더 편안하게 살 수 있도록 환경을 바꿔요.', 'house', { money: -Math.max(5, cost - 4), joy: 7, health: 3 }),
        rest(pause, '큰돈을 쓰지 않고 무리하지 않아요.', { health: 2, joy: 1 }),
      ]);
  }
  if (age === 82 || age === 93) {
    const memory = life.history?.findLast(h=>['memory-share','memory-note'].includes(h.choiceId));
    const prompt = memory ? memory.decisionAge+'살에 고른 ‘'+memory.title+'’이 떠올랐어요. ' : '';
    const shared = memory?.choiceId === 'memory-share';
    return scene(age === 82 ? '마을 기록관에서 온 전화' : '다음 세대에게 남길 한 가지',
      prompt+(age === 82 ? '기록관에서 내 삶의 한 장면을 찾고 있어요.' : '어린 친구들이 내 인생에서 제일 궁금한 일을 써 왔어요.'), [
        pick('memory-note', age === 93 ? '내 인생을 네 컷으로 그리기' : shared ? '함께 나눈 이야기 글로 옮기기' : '기억에 남은 하루를 녹음하기',
          '내가 기억하는 장면을 내 방식으로 남겨요.', 'spark', { art: 5, joy: 4 }),
        pick('memory-share', age === 93 ? '아이들의 질문에 직접 답하기' : shared ? '그날 함께한 사람과 인터뷰하기' : '소중한 기록을 기증하기',
          '다른 사람들과 그 시절을 나눠요.', 'link', { bond: 5, joy: 3 }),
        rest(age === 93 ? '가장 좋은 추억 하나 떠올리기' : '내 기록은 간직하기', '나만 알고 싶은 이야기도 있어요.'),
      ]);
  }
  if (age === 70) {
    const first = path.dreams.find((entry) => entry.field !== 'explore');
    const detail = first ? `공책에 ${first.age}살의 꿈 ‘${fieldLabel(first.field)}’이 적혀 있어요.`
      : '서랍에서 오래된 공책이 나왔어요.';
    return scene('옛 공책을 펼친 저녁', detail, [
      pick('memory-note', '어린 나에게 편지 쓰기', '좋았던 날과 힘들었던 날을 적어요.', 'spark', { art: 5, joy: 4 }, { after: '마지막엔 “생각보다 좋은 날이 많았어”라고 썼어요.' }),
      pick('memory-share', '가까운 사람에게 보여 주기', '공책에 적힌 이야기를 들려줘요.', 'link', { bond: 5, joy: 3 }),
      rest('공책 덮고 쉬기', '차가 식을 때까지 옛날을 생각해요.'),
    ]);
  }
  return null;
}

function dateActivities(life) {
  const name = pathOf(life).romance?.name ?? '연인';
  return scene(`${name}와 보내는 시간`, '올해는 어떤 추억을 만들까요? 쉬기만 하면 애정이 떨어질 수 있어요.', [
    pick('date-trip', '여행 가기', '함께 새로운 곳을 여행해요.', 'spark', { money: -5, joy: 5 },
      { affection: 12, narration: '길을 잘못 들었지만 함께 웃으며 새로운 풍경을 만났어요.' }),
    pick('date-dinner', '맛집 가기', '맛있는 음식을 먹으며 이야기를 나눠요.', 'sun', { money: -2, joy: 3 },
      { affection: 7, narration: '맛집에서 나눈 작은 이야기가 오래 기억에 남았어요.' }),
    pick('date-walk', '동네 산책하기', '돈을 들이지 않고 함께 시간을 보내요.', 'leaf', { joy: 2 },
      { affection: 4, narration: '익숙한 길을 천천히 걷다 서로의 이야기를 더 알게 되었어요.' }),
    pick('date-alone', '혼자 쉬기', '혼자서 편안히 쉬지만 함께할 시간은 줄어요.', 'heart', { joy: 3 },
      { affection: -5, narration: '하루 푹 쉬었지만 서로 만나지 못해 조금 서운했어요.' }),
  ]);
}

function investmentOffer(life) {
  const amount = life.age < 65 ? 12 : 8;
  const returns = kind => {
    const { multipliers } = INVESTMENT_PRODUCTS[kind];
    const min = moneyText(amount * Math.min(...multipliers));
    const max = moneyText(amount * Math.max(...multipliers));
    return `${moneyText(amount)} 투자 · 2년 뒤 ${min === max ? min : min + '~' + max} 수령`;
  };
  const options = [
    option('invest-bond', '안정형 국채에 투자하기',
      `${returns('bond')} · 게임 내 원금 보장`,
      'coin', { money: -amount }, 'investment', { kind: 'bond', amount },
      '안정적인 투자를 선택하고 2년 뒤 받을 돈을 기다리기로 했어요.'),
    option('invest-fund', '분산형 펀드에 투자하기',
      `${returns('fund')} · 손실 가능`,
      'book', { money: -amount }, 'investment', { kind: 'fund', amount },
      '여러 자산에 나누어 투자하고 2년 뒤 결과를 기다리기로 했어요.'),
    option('invest-stocks', '성장주에 투자하기',
      `${returns('stocks')} · 큰 손실도 가능`,
      'spark', { money: -amount }, 'investment', { kind: 'stocks', amount },
      '위험을 감수하고 성장주에 투자했어요. 2년 뒤 결과를 기다리기로 했어요.'),
    option('rest', '현금으로 보유하기', '돈을 투자하지 않고 그대로 보유해요.',
      'leaf', {}, 'investment', null, '당장 투자하지 않고 현금으로 남겨 두었어요.'),
  ];
  return scene(life.age < 65 ? '중년의 재테크 선택' : '노후 자금 관리하기',
    '노후 저축과 별도로 2년만 투자해요. 수익이나 손실은 만기 때 자금에 반영돼요.', options);
}

function savingsOffer(life, shortfall = false) {
  const { savings, savingsReview: review } = pathOf(life);
  const current = savings?.annual ?? 0;
  const raise = review && life.age >= review.at;
  const lower = current > 1 ? Math.floor(current / 2) : 0;
  const amounts = !current ? [0, 1, 2, 4] : shortfall
    ? [...new Set([current, lower, 1, 0])]
    : [current, current + 1, current + 2, current + 4, ...(lower ? [lower] : []), 0];
  const title = shortfall ? '올해도 같은 금액을 저축할까?'
    : raise ? `연봉이 ${moneyText(review.from)}에서 ${moneyText(review.to)}으로 올랐어요. 노후 적금은?`
      : '노후 적금 가입 안내';
  const detail = shortfall
    ? `생활비를 빼면 올해 목표인 ${moneyText(current)}을 다 넣기 어려워요. 납입을 쉬어도 모아 둔 돈에는 이자가 붙어요.`
    : current ? `매년 ${moneyText(current)}을 저축하고 있어요. 앞으로는 얼마씩 모을까요?`
      : '매년 얼마씩 모을까요? 은퇴 전까지 쌓인 돈에 연 4% 복리가 붙어요.';
  return scene(title, detail, amounts.map(amount => {
    const pause = !amount && (current || savings?.balance);
    const label = amount === 0 ? (pause ? '납입 잠시 멈추기' : '이번에는 저축하지 않기')
      : amount === current ? `현재 금액 유지 (연 ${moneyText(amount)})`
      : current ? `매년 ${moneyText(amount)}으로 ${amount < current ? '감액' : '증액'}`
      : `매년 ${moneyText(amount)} 저금`;
    const explanation = amount ? '생활비와 올해 쓴 돈을 뺀 뒤 남은 자금 안에서만 납입해요. 기존 잔액은 그대로 쌓여요.'
      : pause ? '기존 잔액은 연 4% 복리로 유지돼요. 다음에 연봉이 오르면 다시 납입할 수 있어요.'
      : '당장은 저축하지 않아도 다음에 연봉이 오르면 다시 선택할 수 있어요.';
    const after = amount ? `해마다 ${moneyText(amount)}씩 적금에 넣기로 했어요.`
      : pause ? '모아 둔 돈은 그대로 두고 새 납입만 멈췄어요.' : '이번에는 저축을 하지 않기로 했어요.';
    return option(amount ? `save-${amount}` : 'save-none', label, explanation, amount ? 'coin' : 'leaf',
      {}, 'saving', amount, after, shortfall ? { budgetReview: true } : {});
  }));
}

function retirementPaymentChoice(life) {
  const account = pathOf(life).savings;
  const lump = retirementLumpSum(account);
  const annuity = retirementPayout(account);
  const finalYear = retirementPayout(account, RETIREMENT_YEARS - 1);
  return scene('모아 둔 노후 저축을 어떻게 받을까?',
    `총 ${moneyText(savingsBalance(account))}이 모였어요. 게임에서 일시금은 25%, 연금은 5%를 세금으로 내요.`, [
      option('savings-lump', '한꺼번에 받기',
        `지금 ${moneyText(lump)} 수령 · 세금 ${moneyText(retirementTax(account, 'lump'))} 공제`,
        'coin', { money: lump }, 'savings-payout', 'lump', '모은 돈을 한 번에 찾아 앞으로의 생활을 준비했어요.'),
      option('savings-pension', '10년 동안 나눠 받기',
        `매년 ${annuity === finalYear ? moneyText(annuity) : `${moneyText(finalYear)}~${moneyText(annuity)}`} · 총세금 ${moneyText(retirementTax(account, 'pension'))}`,
        'coin', {}, 'savings-payout', 'pension', '노후 저축을 10년 동안 나누어 받기로 했어요.'),
    ]);
}

export function bonusScene(life, done) {
  const age = life.age;
  const path = pathOf(life);
  if (path.illness && !done.includes('illness')) return { ...illnessCare(path), key: 'illness', fallback: 'rest' };
  if (retiredSince(life) !== null && path.savings?.balance > 0 &&
    !path.savings.payoutMode && !done.includes('savings-payout')) {
    return { ...retirementPaymentChoice(life), key: 'savings-payout', fallback: 'savings-pension' };
  }
  // 간호학과 재학 중 한 번만 교직이수 선발에 도전할 수 있습니다.
  // 졸업 후 새로 조건을 충족해도 당시 교직이수를 소급 취득할 수 없습니다.
  if (isIdolCareer(life.career) &&
    (path.idolExitPending || age >= retirementAge(life.career) ||
      (life.career === 'idol' && (path.workYears?.idol ?? 0) >= 6)) && !done.includes('idol-exit')) {
    const reason = path.idolExitPending?.reason ??
      (life.career === 'idol' ? '연습생 계약 기간이 끝났어요.'
        : '공연 활동을 마칠 시기가 되었어요. 새로운 진로도 열려 있습니다.');
    const savingText = path.savings?.annual === 0 && savingsBalance(path.savings) > 0
      ? `납입을 멈춘 노후 적금 ${moneyText(savingsBalance(path.savings))}은 그대로 남아요.`
      : path.savings?.annual > 0
      ? `노후 적금 ${moneyText(savingsBalance(path.savings))}은 계속 유지돼요.`
      : '가입된 노후 적금이 없어요. 이후 다른 직업을 시작하면 가입할 기회가 있어요.';
    return { ...scene('마지막 무대 · 다음 길 고르기',
      `${reason} 인생 전체의 은퇴가 아니에요. 활동을 정리하면 학교와 새 직업을 선택할 수 있어요. ${savingText}`, [
        option('idol-farewell-show', '마지막 무대에서 인사하기',
          '팬들과 추억을 만들고 활동을 마무리해요.', 'spark', { art: 2, joy: 4, bond: 2 },
          'idol-exit', 'farewell', '팬들에게 마지막 인사를 한 뒤 새로운 시작을 준비했어요.'),
        option('idol-farewell-study', '다음 진로를 준비하기',
          '자격증, 대학, 새로운 직업을 알아봐요.', 'book', { learning: 3, joy: 1 },
          'idol-exit', 'study', '학교와 직업에 관한 정보를 모으며 새 꿈을 찾아봤어요.'),
        option('idol-farewell-rest', '쉬면서 마음 정리하기',
          '바쁜 활동을 마친 뒤 몸과 마음을 추슬러요.', 'leaf', { health: 4, joy: 2 },
          'idol-exit', 'rest', '연습실을 정리하고 천천히 다음 일을 준비했어요.'),
      ]), key: 'idol-exit', fallback: 'idol-farewell-rest' };
  }
  // 연습생은 3년 뒤부터 데뷔 심사를 받을 수 있습니다.
  if (life.career === 'idol' && (path.workYears?.idol ?? 0) >= 3 &&
    age >= 15 && age < retirementAge('idol') && !done.includes('idol-debut')) {
    return { ...scene('연습생 데뷔 심사', '무대 준비가 되었는지 확인해요. 기준을 넘으면 신인 아이돌로 데뷔할 수 있어요.', [
      option('idol-debut-now', '신인 아이돌로 데뷔하기', '연습생으로 3년을 채우고 무대와 팀 활동을 준비해요.',
        'spark', {}, 'idol-promotion', 'rookieIdol', '정식 그룹으로 데뷔했어요.',
        { need: CAREERS.rookieIdol.need, strictNeed: true,
          conditions: [{ label: '연습생 경력 3년', met: (path.workYears?.idol ?? 0) >= 3 }] }),
      rest('연습 더 이어가기', '이번 심사는 건너뛰고 다음 해를 준비해요.', {}),
    ]), key: 'idol-debut', fallback: 'rest' };
  }
  // 신인 그룹은 3년을 버틴 뒤 인지도 상승이나 솔로 진출을 선택해야 살아남기 쉽습니다.
  if (life.career === 'rookieIdol' && (path.workYears?.rookieIdol ?? 0) >= 3 &&
    !done.includes('idol-breakthrough')) {
    return { ...scene('신인 그룹 재계약 심사', '데뷔 초반 성적에 따라 계약이 연장되거나 활동이 끝날 수 있어요.', [
      option('idol-grow-popular', '인기 아이돌로 성장하기', '함께해 온 멤버들과 더 큰 무대에 도전해요.',
        'spark', {}, 'idol-promotion', 'popularIdol', '더 큰 무대에서 활동하게 되었어요.',
        { need: CAREERS.popularIdol.need, strictNeed: true,
          conditions: [{ label: '신인 아이돌 경력 3년', met: (path.workYears?.rookieIdol ?? 0) >= 3 }] }),
      option('idol-go-solo', '솔로 아티스트로 전향하기', '팀 활동을 바탕으로 내 음악을 직접 선보여요.',
        'spark', {}, 'idol-promotion', 'soloArtist', '솔로 데뷔를 확정했어요.',
        { need: CAREERS.soloArtist.need, strictNeed: true,
          conditions: [{ label: '신인 아이돌 경력 3년', met: (path.workYears?.rookieIdol ?? 0) >= 3 }] }),
      rest('신인 활동 더 이어가기', '재계약이 보장되지는 않지만 다음 활동을 준비해요.', {}),
    ]), key: 'idol-breakthrough', fallback: 'rest' };
  }
  if (path.program?.kind === 'nursing' && path.program.remaining <= 3 &&
    path.nursingTeachingDecision !== true && path.nursingTeachingDecision !== false &&
    !done.includes('nursing-teaching')) {
    return { ...scene('간호학과 교직이수 신청', '재학 중 교직과정을 이수하면 나중에 보건교사에 지원할 수 있어요.', [
      option('nursing-teaching-apply', '교직이수 신청하기',
        '학업과 교직과정을 함께 준비해요.', 'board', {}, 'nursing-teaching', true,
        '교직이수에 선발되어 수업과 실습을 병행했어요.', {
          need: { learning: 46, bond: 24 }, conditions: [], narration: '교직과정을 이수하며 보건교사의 꿈을 준비했어요.',
        }),
      option('rest', '간호 전공에 집중하기', '교직이수 없이 간호사 진로에 집중해요.', 'book', {},
        'nursing-teaching', false, '병원 간호 분야에 집중하기로 했어요.'),
    ]), key: 'nursing-teaching', fallback: 'rest' };
  }
  if ([10, 14, 17].includes(age) && !isIdolCareer(life.career) &&
    !path.dreams.some((entry) => entry.age === age)) {
    return { ...dreamSurvey(life), key: 'dream', fallback: 'rest' };
  }
  if (age === 16 && !path.school) return { ...highSchool(life), key: 'school', fallback: 'high-general' };
  if (age === 18 && path.school === 'outside' && !path.diploma && !done.includes('education')) {
    return { ...scene('검정고시를 볼까?', '이 시험을 통과하면 대학에도 지원할 수 있어요.', [
      examChoice(), rest('조금 더 공부하기', '시험은 나중에 볼 수 있어요.', {}),
    ]), key: 'education', fallback: 'rest' };
  }
  if (path.sex === 'male' && !CAREERS[life.career]?.militaryProfessional &&
    !path.militaryTraining && !path.militaryRoute && !['academy', 'academy3'].includes(path.program?.kind) &&
    age >= 20 && age <= SERVICE_LIMIT && !done.includes('military') &&
    (!path.service || (path.service.status === 'planned' && age >= Math.min(path.service.at, SERVICE_LIMIT)))) {
    return { ...militaryPlan(life, path), key: 'military' };
  }
  if (path.program?.kind === 'university' && path.service?.status !== 'serving' &&
    !path.militaryRoute && !path.militaryTraining && age >= 20 && age <= 24 &&
    [2, 3].includes(path.program.remaining) && !done.includes('rotc')) {
    return { ...scene('학군사관(ROTC) 지원',
      '대학 1~2학년 때 지원하고, 선발되면 대학 공부와 군사교육을 병행해 졸업 후 소위로 임관해요.', [
        option('rotc-apply', 'ROTC 선발에 도전하기',
          '남녀 모두 지원 가능 · 체력과 학업성적, 리더십 조건을 확인해요.', 'flag', {},
          'rotc', true, '대학 수업과 ROTC 후보생 훈련을 병행하기로 했어요.',
          { need: { health: 52, learning: 40, bond: 23, sport: 20 }, strictNeed: true,
            narration: '학군사관 후보생으로 선발됐어요.' }),
        rest('이번에는 지원하지 않기', '나중에 학군사관에 다시 도전할 수 있어요.', {}),
      ]), key: 'rotc', fallback: 'rest' };
  }
  if (path.program?.kind === 'university' && path.service?.status !== 'serving' &&
    !path.militaryRoute && !path.militaryTraining && age >= 21 && age <= 24 &&
    path.program.remaining === 2 && !done.includes('academy3-transfer')) {
    return { ...scene('육군3사관학교 편입',
      '4년제 대학을 2년 정도 다닌 뒤 3사관학교에 지원할 수 있어요.', [
        option('academy3-transfer', '육군3사관학교 지원하기',
          '2년간 생도교육을 마치면 소위로 임관해요.', 'flag', {},
          'academy3-transfer', true, '육군3사관학교로 진학했어요.',
          { need: { health: 55, learning: 45, bond: 24, sport: 22 }, strictNeed: true }),
        rest('현재 대학교 계속 다니기', '4년제 대학 과정을 이어가요.', {}),
      ]), key: 'academy3-transfer', fallback: 'rest' };
  }
  if (path.service?.status === 'serving' && path.service.kind === 'military' &&
    age >= 21 && age <= 26 && !path.militaryTraining && !done.includes('military-nco')) {
    return { ...scene('현역병에서 부사관으로 지원',
      '병 복무 경험을 살려 부사관 선발에 도전해요. 임관하면 의무복무를 중복하지 않아요.', [
        option('military-nco-service', '현역부사관 전환 지원',
          '체력·학습 능력 조건을 갖추고 간부 양성교육을 받아요.', 'flag', {},
          'military-recruit', 'nco-enlisted', '부사관 지원서를 내고 선발됐어요.',
          { need: ENLISTED_NCO_NEED, strictNeed: true }),
        rest('병 복무 마무리하기', '남은 병 복무를 마치고 전역하기로 해요.', {}),
      ]), key: 'military-nco', fallback: 'rest' };
  }
  const continuing = path.program || path.militaryTraining || path.service?.status === 'serving';
  // 첫 취업 후 1~3년 또는 연봉 인상 다음 해에 적금 가입·증액 기회를 엽니다.
  const firstJob = path.firstJobAge;
  const offerAge = Number.isInteger(firstJob) ? firstJob + 1 + ((path.romanceSeed ?? 0) % 3) : Infinity;
  const paidIdol = ['rookieIdol', 'popularIdol', 'soloArtist'].includes(life.career);
  // 12세 입사한 무급 연습생도 성인이 되어 유급 아이돌이 되면 적금 안내를 받습니다.
  // 이전 버전에서 가입 기회를 놓친 저장 데이터도 구제합니다.
  const firstOffer = path.savings === null &&
    (paidIdol && age >= 19 || age >= offerAge && age <= Math.max(offerAge, firstJob + 5));
  const raisedOffer = path.savingsReview && age >= path.savingsReview.at;
  if (!continuing && age >= 19 && life.career && life.career !== 'idol' &&
    path.retired === null && age < retirementAge(life.career) && !done.includes('saving')) {
    // 같은 목표로 납입이 부족한 해가 이어져도 감액 제안은 한 번만 엽니다.
    const account = path.savings;
    const shortfall = !raisedOffer && account?.annual > 0 && !account.budgetReviewed &&
      yearlySources(life).some(s => s.id === 'retirement-saving' && -s.effect.money < account.annual);
    if (firstOffer || raisedOffer || shortfall) {
      return { ...savingsOffer(life, shortfall), key: 'saving',
        fallback: account?.annual ? `save-${account.annual}` : 'save-none' };
    }
  }
  if (INVESTMENT_AGES.includes(age) && !done.includes('investment')) {
    return { ...investmentOffer(life), key: 'investment', fallback: 'rest' };
  }
  if (holidays.includes(age) && path.romance?.deceasedAt == null && path.partner !== null && path.married === null && !done.includes('dating')) {
    return { ...variedDate(life, dateActivities(life), holidays.indexOf(age)), key: 'dating', fallback: 'date-alone' };
  }
  const license = degreesOf(path).findLast(({ kind, age: graduatedAt }) =>
    LICENSES[kind] && !Number.isInteger(path[LICENSES[kind].record]) &&
    (graduatedAt === age || path.service?.endedAt === age || [26, 30, 34, 38, 42, 50, 56].includes(age)));
  if (!continuing && license && !done.includes('license')) {
    return { ...licensePlan(license.kind, life), key: 'license', fallback: 'rest' };
  }
  const planning = [19, 22, 26, 38, 50].includes(age) || path.idolExitAt === age || path.degree?.age === age ||
    path.diplomaAge === age - 1 || (!life.career && path.trainingAge === age) ||
    (path.service?.endedAt === age && (!life.career || path.degree));
  if (!continuing && !isIdolCareer(life.career) && planning && !done.includes('education')) {
    const entry = educationPlan(life, path);
    if (entry) return { ...entry, key: 'education', fallback: 'rest' };
  }
  if (!continuing && !done.includes('career')) {
    if (careerWindow(life, path)) return { ...careerPlan(life, path), key: 'career', fallback: 'rest' };
    if (!done.includes('promotion')) {
      const offer = promotionOffer(life, path);
      if (offer) return { ...offer, key: 'promotion', fallback: 'rest' };
    }
  }
  if (holidays.includes(age) && (path.partner === null || path.married !== null || path.romance?.deceasedAt != null) && !done.includes('time')) return holiday(life);
  return null;
}

export function annualScene(life) {
  const age = life.age;
  const path = pathOf(life);
  if (life.career && path.retired === null && age >= retirementAge(life.career)) {
    return retirementScene(life, true);
  }
  if (age < CHILDHOOD.length) return CHILDHOOD[age];
  if (age < 19) {
    const school = schoolYear(life, path);
    let choices = school.choices;
    if (age === 12) {
      // 초등 졸업 화면도 4개의 기본 선택지를 제공하고 오디션은 항상 다섯 번째에 둡니다.
      choices = [...choices, pick('graduation-performance', '졸업식 무대 준비하기',
        '친구들과 함께 공연을 연습해요.', 'spark', { art: 3, bond: 1 })];
    }
    if ([11, 13, 15, 17, 18].includes(age)) {
      const outside = path.school === 'outside';
      const [training, result] = {
        11: ['기초 훈련 체험하기', '처음엔 벅찼던 운동장 한 바퀴를 친구와 나란히 마쳤어요.'],
        13: ['짝 훈련 참가하기', '친구가 불러 준 박자에 맞추자 발이 한결 가벼워졌어요.'],
        15: ['기록 측정에 도전하기', '마지막 시도에서 오늘 기록을 조금 더 줄였어요.'],
        17: ['연습 경기 뛰기', '처음엔 긴장했지만 동료가 내 이름을 부르자 제 속도를 찾았어요.'],
        18: ['선발전 대비 훈련하기', '동료와 연습을 마치고 각자 잘한 점을 하나씩 말해 줬어요.'],
      }[age];
      const count = path.sportYears ?? 0;
      const sport = option('sports-team', (outside ? '동네 운동팀 ' : '운동부 ') + training,
        `운동선수에 필요한 팀 경험을 쌓아요. 현재 경력 ${count}년.`, 'flag',
        { health: 5, learning: -1, bond: 1 }, 'sport', 1, count === 1 ? '팀 경험 2년을 채웠어요.' : '',
        { narration: result });
      choices = [...choices, sport];
    }
    const audition = idolAudition(life);
    if (audition) choices = [...choices, audition];
    return choices === school.choices ? school : { ...school, choices };
  }
  if (path.service?.status === 'serving') return serving(life, path);
  if (path.militaryTraining) return scene('군 간부 양성교육',
    '지원에 합격했어요. 기본 군사교육과 리더십 훈련을 받은 뒤 임관해요.', [
      pick('military-drill', '체력과 전술 훈련하기', '기초체력과 전술을 익혀요.', 'flag', { health: 3, learning: 1 }),
      pick('military-lead', '지휘·리더십 배우기', '동료를 이끄는 방법을 배워요.', 'link', { learning: 2, bond: 2 }),
      rest('훈련 중 휴식하기', '몸을 회복하며 다음 교육을 준비해요.', { health: 1, joy: 1 }),
    ]);
  if (path.program && (age === 19 || path.service?.endedAt === age)) return studying(life, path);
  const milestone = relationships(life) ?? housing(life, path);
  if (milestone) return milestone;
  if (path.firstJobAge === age) {
    return scene('일터에서 보낸 첫해', '새 일터에서 내 자리를 찾아요.', [
      pick('work-learn', '일을 배우기', '모르는 것을 동료에게 물어요.', 'book', { learning: 5, bond: 2 }),
      pick('work-more', '일을 더 맡아 저축하기', '바쁘지만 돈을 더 모아요.', 'coin', { money: 3, health: -2 }),
      rest('퇴근 뒤 시간 챙기기', '일이 끝나면 몸과 마음을 쉬게 해요.'),
    ]);
  }
  return path.program ? studying(life, path) : laterLife(life, path);
}

export function applyPath(life, age, choice) {
  const path = life.path ??= newPath();
  if (choice.habit) path.habit = { kind: choice.habit, until: age + 1 + HABITS[choice.habit].years };
  if (choice.affection && path.romance && path.romance.deceasedAt == null) {
    path.romance.affection = Math.max(0, Math.min(100, (path.romance.affection ?? 55) + choice.affection));
  }
  const action = choice.action;
  switch (action?.kind) {
    case 'dream': path.dreams.push({ age, field: action.value }); break;
    case 'school': path.school = action.value; break;
    case 'idol-trainee':
      path.idolJoinedAt = age;
      path.idolSchool = true;
      path.school = 'idolArts';
      life.career = 'idol';
      // 연습생은 무급이라 첫 유급 취업과 구별합니다.
      path.firstJobAge = null;
      break;
    case 'idol-promotion':
      life.career = action.value;
      if (action.value === 'rookieIdol') {
        path.idolDebutAge = age;
        path.firstJobAge = age;
      }
      break;
    case 'idol-exit':
      path.idolExitAt = age;
      path.idolExitPending = null;
      path.idolSchool = false;
      if (age < 19 && path.school === 'idolArts') path.school = 'general';
      life.career = null;
      path.firstJobAge = null;
      // 아이돌 활동 종료는 일반 정년 퇴직·연금 개시가 아닙니다.
      break;
    case 'diploma':
      path.diploma = true;
      path.diplomaAge = age;
      break;
    case 'study':
      path.program = { kind: action.value, field: choice.studyField ?? mostRecentDream(path), remaining: PROGRAMS[action.value].years };
      break;
    case 'military-recruit':
      path.militaryTraining = { route: action.value, readyAt: age + 1 };
      // 양성교육 기간에는 기존 민간 직업의 연봉을 받지 않습니다.
      life.career = null;
      break;
    case 'rotc':
      path.militaryRoute = { kind: 'rotc', selectedAt: age };
      break;
    case 'academy3-transfer':
      path.program = { kind: 'academy3', field: 'public', remaining: 2 };
      break;
    case 'qualification':
      path[QUALIFICATION_EXAMS[action.value].record] = age;
      break;
    case 'nursing-teaching': path.nursingTeachingDecision = action.value; break;
    case 'license': path[LICENSES[action.value].record] = age; break;
    case 'sport': path.sportYears = (path.sportYears ?? 0) + action.value; break;
    case 'service':
      if (typeof action.value === 'number') path.service = { status: 'planned', at: action.value };
      else if (action.value === 'exempt') path.service = { status: 'exempt', endedAt: age };
      else path.service = { status: 'serving', kind: action.value === 'community' ? 'community' : 'military', until: age + 2 };
      break;
    case 'partner':
      if (action.value === 'start') {
        path.partner = age;
        path.romance = { ...(choice.partnerInfo ?? encounter(life)), metAge: age, affection: 55 };
      } else {
        path.partner = null;
        path.romance = null;
      }
      break;
    case 'marry': path.married = age; break;
    case 'saving': {
      const annual = Math.max(0, Math.floor(action.value));
      path.savings = {
        ...(path.savings ?? { balance: 0, chosenAt: age }),
        annual, interestRate: SAVINGS_RATE,
        budgetReviewed: Boolean(choice.budgetReview || (path.savings?.budgetReviewed && annual <= path.savings.annual)),
      };
      path.savings.balance = savingsBalance(path.savings);
      path.savingsReview = null;
      break;
    }
    case 'investment': {
      if (action.value) {
        (path.investments ??= []).push({
          kind: action.value.kind, amount: action.value.amount,
          boughtAt: age, maturityAge: age + 2,
        });
      }
      break;
    }
    case 'savings-payout':
      if (path.savings && !path.savings.payoutMode) {
        path.retired = retiredSince(life);
        path.savings.payoutMode = action.value;
        path.savings.payoutStart = age;
      }
      break;
    case 'child': path.children.push(age); break;
    case 'retire': path.retired = age; break;
    case 'move':
      path.home = { kind: action.value, at: age, deposit: action.value === 'lease' ? LEASE_DEPOSIT : 0 };
      break;
    case 'work-story': recordWorkStory(path, age, action.value, choice.mark); break;
    case 'care': return [choice.after, finishCare(path, age, action.value, choice.id)].filter(Boolean).join(' ');
  }
  return choice.after ?? '';
}

export function advancePath(life) {
  const path = life.path;
  path.retired = retiredSince(life);
  if (path.habit && life.age >= path.habit.until) path.habit = null;
  if (path.service?.status === 'serving') {
    if (life.age < path.service.until) return '';
    path.service = { status: 'complete', kind: path.service.kind ?? 'military', endedAt: life.age };
    if (!path.militaryTraining) {
      return path.program ? '복무를 마쳤어요. 다니던 학교로 돌아가요.' : '복무를 마치고 집으로 돌아와요.';
    }
  }
  if (path.militaryTraining) {
    if (life.age < path.militaryTraining.readyAt) return '';
    const route = path.militaryTraining.route;
    path.militaryTraining = null;
    path.militaryRoute = { kind: route, selectedAt: life.age - 1 };
    life.career = route === 'officer-ocs' ? 'militaryOfficer' : 'militaryNco';
    path.firstJobAge = life.age;
    if (path.sex === 'male') path.service = { status: 'complete', kind: 'professional', endedAt: life.age };
    return `${life.career === 'militaryOfficer' ? '소위' : '하사'}로 임관해 군 생활을 시작했어요.`;
  }
  if (!path.program) return '';
  path.program.remaining -= 1;
  if (path.program.remaining > 0) return '';
  const { kind, field } = path.program;
  if (kind === 'training') {
    path.training = true;
    path.trainingAge = life.age;
  } else if (kind === 'caregiving') {
    path.caregivingAge = life.age;
  } else {
    if (path.degree) (path.previousDegrees ??= []).push(path.degree);
    path.degree = { kind, field, age: life.age };
  }
  path.program = null;
  if (kind === 'academy' || kind === 'academy3' ||
    (kind === 'university' && path.militaryRoute?.kind === 'rotc')) {
    const route = kind === 'university' ? 'rotc' : kind;
    path.militaryRoute = { kind: route, commissionedAt: life.age };
    life.career = 'militaryOfficer';
    path.firstJobAge = life.age;
    if (path.sex === 'male') path.service = { status: 'complete', kind: 'professional', endedAt: life.age };
    return `${PROGRAMS[kind].label} 과정을 마치고 육군 소위로 임관했어요.`;
  }
  if (kind === 'training') return '기술을 배우는 과정을 마쳤어요.';
  if (kind === 'caregiving') return '돌봄 교육과 시험을 마치고 요양보호사 자격을 얻었어요.';
  return `${PROGRAMS[kind].label}을 마쳤어요. 처음 메던 가방이 많이 해졌어요.`;
}

export function careerPay(life) {
  const job = CAREERS[life?.career];
  if (!job) return null;
  const path = pathOf(life);
  const years = path.workYears?.[life.career] ?? 0;
  if (life.career === 'idol') return {
    base: 0, years, transfer: 0, track: '데뷔 준비', experience: 0,
    stat: 'art', skill: 0, education: 0, total: 0,
  };
  // 승진은 동일 경력 사다리 전체를 이어받습니다. 일반 이직은 최대 10년까지 절반 인정합니다.
  const fields = jobFields(job);
  const previous = Object.entries(path.workYears ?? {}).filter(([id]) =>
    id !== life.career && jobFields(CAREERS[id]).some((field) => fields.includes(field)));
  const transfer = job.promotionFrom
    ? promotionTenure(path, job.promotionFrom)
    : Math.min(10, Math.floor(Math.max(0, ...previous.map(([, value]) => value)) / 2));
  const effectiveYears = years + transfer;
  const track = careerGrowth(life.career);
  const experience = track.steps.filter((step) => effectiveYears >= step).length * track.raise;
  // 같은 분야에서 승진해도 이미 받은 실력 수당을 잃지 않도록 입직 기준을 유지합니다.
  const stat = job.payStat;
  let entry = job;
  while (entry.promotionFrom) entry = CAREERS[entry.promotionFrom];
  const skillBase = Math.min(60, Math.max(35, entry.need?.[stat] ?? 0));
  const skill = Math.max(0, Math.min(2, Math.floor(((life.stats[stat] ?? 0) - skillBase) / 20)));
  const education = degreesOf(path).some(({ kind, field }) => kind === 'graduate' && fields.includes(field)) ? 2 : 0;
  return { base: job.wage, years, transfer, track: track.label, experience, stat, skill, education,
    total: job.wage + experience + skill + education };
}

// 신인 그룹은 데뷔 3년 차에 성장 기회를 확인하고, 이후 계약 갱신에 실패할 수 있습니다.
// 연습생·아이돌의 활동 종료는 인생 전체의 은퇴가 아닌 전직 기회로 이어집니다.
export function settleIdolCareer(life, roll = 100) {
  if (life.career !== 'rookieIdol') return '';
  const path = pathOf(life);
  if (path.idolExitPending) return '';
  const years = path.workYears?.rookieIdol ?? 0;
  if (years < 4) return '';
  // 데뷔 4년차: 기본 25%, 5년차: 기본 45%, 6년차에는 재계약 종료 확정
  const resilience = (life.stats.art >= 68 ? 10 : 0) + (life.stats.bond >= 32 ? 10 : 0);
  const risk = years === 4 ? 25 : 45;
  if (years < 6 && roll % 100 >= Math.max(5, risk - resilience)) return '';
  path.idolExitPending = { reason: `데뷔 ${years}년 만에 그룹 재계약이 불발되었어요.`, notifiedAt: life.age };
  return `신인 그룹의 ${years}년 차 계약이 마무리됩니다. 다음 해에 작별 무대와 이후 진로를 고를 수 있어요.`;
}

export function creditWorkYear(life) {
  const { workYears = {} } = life.path;
  life.path.workYears = { ...workYears, [life.career]: (workYears[life.career] ?? 0) + 1 };
}

export function restoreWorkYears(life) {
  const path = life.path ??= newPath();
  if (path.workYears) return;
  const workYears = {};
  let career = null;
  let serviceUntil = 0;
  for (const entry of life.history ?? []) {
    if (entry.type === 'bonus') {
      career = CAREER_BY_TITLE.get(entry.title) ?? career;
      if (entry.title === '올해 입영하기' || entry.title === '마을에서 복무하기') serviceUntil = entry.decisionAge + 2;
    }
    if (entry.type === 'life' && career && entry.decisionAge >= serviceUntil &&
      (path.retired === null || entry.decisionAge <= path.retired)) {
      workYears[career] = (workYears[career] ?? 0) + 1;
    }
  }
  path.workYears = workYears;
}

export function yearlySources(life) {
  const { age } = life;
  const path = pathOf(life);
  const retired = retiredSince(life);
  const serving = path.service?.status === 'serving';
  const career = CAREERS[life.career];
  const sources = [];
  for (const grant of path.grants ?? []) {
    if (grant.at === age && grant.won) sources.push({ id: 'grant-' + grant.name,
      label: grant.name + ' 활동 지원금', years: 1, effect: { money: 0.3 } });
  }
  if (serving) {
    sources.push({ id: 'service', label: '복무 중 받는 돈', years: path.service.until - age, effect: { money: 1.8 } });
  } else if (retired !== null) {
    const pension = retired >= 65 ? 2.4 : retired >= 60 ? 2.1 : 1.8;
    const years = paidYears(path);
    if (career || years) {
      const brief = !career && years < 10;
      sources.push({ id: 'pension', label: '기본 은퇴 수입',
        term: brief ? `근무 ${years}년 · 10년 미만 절반 지급` : `${retired}살 은퇴`,
        effect: { money: brief ? pension / 2 : pension } });
    }
  } else if (career) {
    const pay = careerPay(life);
    sources.push({ id: `job-${life.career}`, label: `${career.title} 수입`, term: `경력 ${pay.years}년`,
      effect: { money: pay.total } });
    // 게임 속 연봉 구간별 공제율은 2천만원까지 7%, 5천만원까지 16%, 그 초과분은 27%입니다.
    const deduction = roundMoney(Math.min(pay.total, 4) * 0.07 +
      Math.min(Math.max(pay.total - 4, 0), 6) * 0.16 + Math.max(pay.total - 10, 0) * 0.27);
    if (deduction) sources.push({ id: 'job-deductions', label: '소득세와 보험료',
      term: '연봉에 따라 변동', effect: { money: -deduction } });
    if (life.career === 'idol' || life.career === 'rookieIdol') {
      sources.push({ id: 'idol-practice', label: life.career === 'idol'
        ? '연습생 보컬·안무 훈련' : '신인 아이돌 무대 준비',
        effect: { art: life.career === 'idol' ? 2 : 3, health: -1, bond: life.career === 'idol' ? 1 : 2 } });
    }
    if (path.savings?.annual > 0) {
      sources.push({ id: 'retirement-saving', label: '노후 저축', term: '은퇴할 때까지',
        target: path.savings.annual, effect: { money: -path.savings.annual } });
    }
  }
  if (retired !== null && path.savings?.payoutMode === 'pension') {
    const start = path.savings.payoutStart ?? retired + 1;
    if (age >= start && age < start + RETIREMENT_YEARS) {
      const payout = retirementPayout(path.savings, age - start);
      if (payout > 0) sources.push({ id: 'retirement-payout', label: '모아 둔 노후 저축 연금',
        term: `${age - start + 1}/10년차`, years: start + RETIREMENT_YEARS - age, effect: { money: payout } });
    }
  }
  // 투자 원금은 선택 당시 차감됐으므로 결산 때에는 만기 수령액만 한 번 지급합니다.
  for (const [index, investment] of (path.investments ?? []).entries()) {
    if (!investment.settledAt && age >= investment.maturityAge) {
      const payment = investmentPayout(investment, path.romanceSeed ?? 0);
      const gain = roundMoney(payment - investment.amount);
      sources.push({ id: `investment-${index}`,
        label: `${INVESTMENT_PRODUCTS[investment.kind]?.label ?? '투자'} 만기`,
        term: `원금 ${moneyText(investment.amount)} · ${gain >= 0 ? '수익 +' : '손실 '}${moneyText(Math.abs(gain))}`,
        effect: { money: payment } });
    }
  }
  if (!serving && path.program) {
    const { kind, remaining } = path.program;
    if (career && path.retired===null) sources.push({id:'night-school',label:'일과 공부 병행',years:remaining,term:'피로가 더 쌓여요',effect:{}});
    const field = path.program.field;
    const practical = kind === 'training' || field === 'tech' ? {tech:1.5} :
      field === 'science' || field === 'biology' ? {tech:1} :
      field === 'education' || field === 'people' ? {bond:0.8} :
      field === 'art' || field === 'media' ? {art:1} : field === 'sports' ? {sport:1} : {};
    sources.push({ id: `study-${kind}`, label: `${PROGRAMS[kind].label}에서 배우기`, years: remaining,
      effect: { learning: kind === 'graduate' || kind === 'medicine' ? 2 : 1, ...practical } });
  }
  // 19살까지 가정에서, 복무 중에는 부대에서 기본 생활비를 부담합니다.
  if (!serving && age >= 20) {
    const monthly = age >= 85 ? 150 : age >= 75 ? 120 : age >= 65 ? 100 : age >= 50 ? 75 : 60;
    sources.push({ id: 'age-living', label: age >= 65 ? '생활비와 건강 관리비' : '기본 생활비',
      term: `월 ${moneyText(monthly / MONEY_SCALE)}`, effect: { money: -monthly * 12 / MONEY_SCALE } });
  }
  if (path.home && (age-path.home.at)%3===2) sources.push({id:'settled',label:'익숙해진 동네',term:'3년마다',effect:{joy:path.home.kind==='own'?3:2}});
  if (path.home?.kind === 'shared') {
    sources.push({ id: 'shared-rent', label: '나눠 내는 월세', term: `월 ${moneyText(SHARED_RENT / 12)}`,
      effect: { money: -SHARED_RENT } });
  } else if (path.home?.kind === 'rent') {
    sources.push({ id: 'rent', label: '월세', term: `월 ${moneyText(ANNUAL_RENT / 12)}`, effect: { money: -ANNUAL_RENT } });
  } else if (path.home?.kind === 'own' && age >= 55) {
    sources.push({ id: 'home-maintenance', label: '오래된 집 관리비', term: '55세부터',
      effect: { money: age >= 75 ? -0.7 : -0.4 } });
  }
  if (path.married !== null && path.romance?.deceasedAt == null) {
    const contribution = spouseContribution(life);
    if (contribution) sources.push({ id: 'spouse-income', label: `${path.romance?.name ?? '배우자'}의 가계 소득`,
      effect: { money: contribution } });
    sources.push({ id: 'household', label: '함께 쓰는 생활비', effect: { money: -1.6 } });
  }
  for (const [index, born] of path.children.entries()) {
    const childAge = age - born;
    if (childAge < 0 || childAge >= 19) continue;
    const cost = childAge < 7 ? 0.9 : childAge < 13 ? 1.2 : 1.6;
    sources.push({ id: `child-${index}`, label: index === 0 ? '첫째 돌봄' : '둘째 돌봄',
      term: `${childAge}살 · 19살 전까지`, effect: { money: -cost } });
  }
  if (path.habit && age < path.habit.until) {
    const { kind, until } = path.habit;
    const { label, effect } = HABITS[kind];
    sources.push({ id: `habit-${kind}`, label, years: until - age, effect });
  }
  // 필수 지출의 부족분만 지원합니다. 희망 저축액이나 여가 비용은 지원 대상이 아닙니다.
  const remaining = roundMoney(sources.reduce((sum, source) =>
    source.id === 'retirement-saving' ? sum : sum + (source.effect.money ?? 0), life.stats.money));
  if (remaining < 0) sources.push({ id: 'living-aid', label: '생계비 지원',
    term: '필수 지출 부족분', effect: { money: -remaining } });
  const aging = age >= 83 ? -3 : age >= 72 ? -2 : age >= 58 ? -1 : 0;
  if (aging) sources.push({ id: 'aging', label: '나이가 들며', effect: { health: aging } });
  if (path.illness?.serious) sources.push({ id: 'illness', label: '큰 병으로 지침', term: '치료하는 동안', effect: { health: -2 } });
  const savings = sources.find(item => item.id === 'retirement-saving');
  if (savings && remaining < savings.target) {
    savings.effect.money = remaining > 0 ? -remaining : 0;
    savings.term = `목표 ${moneyText(savings.target)} · 생활비를 뺀 잔액까지만 저축`;
  }
  return annualTrends(life,sources);
}

export function updateLifePath(life) {
  const path = life.path ??= newPath();
  const program = path.program;
  if (program && !Number.isInteger(program.remaining)) {
    const leave = path.service?.status === 'serving' ? Math.max(0, path.service.until - life.age) : 0;
    program.remaining = Math.max(1, Math.min(PROGRAMS[program.kind].years, program.until - life.age - leave));
    delete program.until;
  }
  for (const stat of Object.keys(life.stats)) life.stats[stat] = Math.max(1, life.stats[stat]);
}

export function upgradeLifePath(life, seed = 0) {
  const path = life.path ??= newPath();
  if (!path.romanceSeed) path.romanceSeed = seed;
  path.savings ??= null;
  path.savingsReview ??= null;
  path.investments ??= [];
  if (path.savings) {
    path.savings.balance = savingsBalance(path.savings);
    path.savings.annual = Math.floor(Math.max(0, path.savings.annual ?? 0));
    path.savings.interestRate = SAVINGS_RATE;
  }
  if ((path.partner !== null && path.partner !== undefined || path.married !== null && path.married !== undefined) && !path.romance) {
    const at = Number.isInteger(path.partner) ? path.partner : path.married;
    const candidate = encounter({ ...life, age: at, path });
    path.romance = { ...candidate, metAge: at };
  }
  if (!Number.isInteger(path.firstJobAge) && life.career && path.workYears) {
    const years = path.workYears[life.career] ?? 0;
    if (years > 0) path.firstJobAge = Math.max(19, life.age - years);
  }
}

export function chanceDiscount(life, career, stat) {
  if (!career || !['learning', 'art', 'tech', 'bond', 'sport'].includes(stat)) return 0;
  const job = CAREERS[career];
  if (!job || job.militaryProfessional || job.promotionFrom || career === 'idol') return 0;
  if (career === 'coach' && isAthlete(life.career)) return 0;
  const path = pathOf(life);
  const fields = jobFields(job);
  const dreamBoost = Math.max(0, ...path.dreams.map(({ field }) =>
    dreamFields(field).some((interest) => fields.includes(interest)) ? (DREAM_OPTIONS[field] ? 3 : 5) : 0));
  const degree = degreesOf(path).some(({ field }) => fields.includes(field)) ? 6 : 0;
  const vocational = stat === 'tech' && job.education === 'skill' &&
    (path.training || path.school === 'vocational') ? 5 : 0;
  // 같은 기술을 학교와 훈련에서 배웠다면 더 높은 쪽만 인정합니다.
  return dreamBoost + Math.max(degree, vocational) + careerExpertise(life, career);
}

export function careerStatMinimum(life, career, stat, minimum) {
  const discount = chanceDiscount(life, career, stat);
  return discount ? Math.max(Math.ceil(minimum * 0.6), minimum - discount) : minimum;
}

export function lifeBadges(life) {
  const path = pathOf(life);
  return [
    SEXES[path.sex],
    life.age < 19 && SCHOOLS[path.school],
    path.program && `${PROGRAMS[path.program.kind].label} · ${path.program.remaining}년 남음`,
    path.service?.status === 'serving' && (path.service.kind === 'community' ? '마을 복무 중' : '복무 중'),
    path.retired !== null ? '은퇴' : CAREERS[life.career]?.title,
    path.home && HOME_NAMES[path.home.kind],
    path.illness && '치료 중',
  ].filter(Boolean);
}

export function pathNotes(life) {
  const path = pathOf(life);
  return [
    ...path.dreams.map(({ age, field }) => `${age}살 희망 · ${fieldLabel(field)}`),
    path.school && SCHOOLS[path.school],
    path.diploma && '고졸 검정고시',
    ...degreesOf(path).map(({ age, kind }) => `${age}살에 ${PROGRAMS[kind].label} 마침`),
    ...Object.values(LICENSES).filter(({ record }) => Number.isInteger(path[record]))
      .map(({ record, title }) => `${path[record]}살에 ${title} 면허 취득`),
    ...(path.investments ?? []).map((investment) => {
      const name = INVESTMENT_PRODUCTS[investment.kind]?.label ?? '재테크';
      const payment = investmentPayout(investment, path.romanceSeed ?? 0);
      return investment.settledAt
        ? `${investment.boughtAt}살 ${name} ${moneyText(investment.amount)} 투자 · ${investment.settledAt}살에 ${moneyText(payment)} 수령`
        : `${investment.boughtAt}살 ${name} ${moneyText(investment.amount)} 투자 · ${investment.maturityAge}살 만기 예정`;
    }),
    path.training && '직업훈련 수료',
    Number.isInteger(path.caregivingAge) && `${path.caregivingAge}살에 요양보호사 자격 취득`,
    path.nursingTeachingDecision === true && '간호학과 교직이수 수료',
    path.nursingTeachingDecision === false && '간호학과에서 교직이수를 선택하지 않음',
    path.sportYears && `운동부·운동팀 훈련 ${path.sportYears}년`,
    path.service?.status === 'complete' && `${path.service.endedAt}살에 복무 마침`,
    path.service?.status === 'exempt' && '건강 사유로 복무 면제',
    path.home && `${path.home.at}살에 ${HOME_NAMES[path.home.kind]}`,
    path.partner !== null && path.romance && `${path.partner}살에 ${path.romance.name}와 연애 시작`,
    path.married !== null && `${path.married}살에 ${path.romance?.name ?? '배우자'}와 결혼`,
    path.savings && (path.savings.annual ? `노후 저축 · 연 4% 복리, 매년 ${moneyText(path.savings.annual)}, 누적 ${moneyText(savingsBalance(path.savings))}` : savingsBalance(path.savings) > 0 ? `노후 저축 납입 중지 · 잔액 ${moneyText(savingsBalance(path.savings))}` : '노후 저축 선택하지 않음'),
    path.savings?.payoutMode === 'lump' && `노후 저축 일시금 ${moneyText(retirementLumpSum(path.savings))} 수령`,
    path.savings?.payoutMode === 'pension' && `노후 저축 연금 · 10년간 총 ${moneyText(retirementNetPension(path.savings))}`,
    ...path.children.map((age) => `${age}살에 아이를 맞이함`),
  ].filter(Boolean);
}

export function assets(life) {
  const {home,savings,investments=[],retired}=pathOf(life);
  const cash=life.stats.money;
  const house=home?.kind==='own'?HOUSE_PRICE:home?.deposit??0;
  const invested=investments.reduce((sum,item)=>sum+(item.settledAt?0:item.amount),0);
  let saved=savingsBalance(savings);
  if(savings?.payoutMode==='lump') saved=0;
  if(savings?.payoutMode==='pension'){
    saved=0;
    const start=savings.payoutStart??retired+1;
    for(let i=Math.max(0,life.age-start);i<RETIREMENT_YEARS;i++) saved+=retirementPayout(savings,i);
  }
  return {cash,house,invested:roundMoney(invested),saved:roundMoney(saved),total:roundMoney(cash+house+invested+saved)};
}

export function keepsake(life) {
  const last=life.history?.findLast(h=>h.achievement) ?? life.history?.findLast(h=>h.chapter && h.choiceId!=='rest');
  return last ? last.decisionAge+'살의 ‘'+(last.achievement??last.title)+'’' : CAREERS[life.career]?.title ?? '어린 시절';
}

export function farewell(life, finalChoice) {
  const path = pathOf(life);
  const record=finalChoice?.achievement ?? finalChoice?.action?.value?.record ?? life.history?.findLast(h=>h.achievement)?.achievement;
  const job=CAREERS[life.career]?.title;
  const family=path.children.map((birth,i)=>(life.age-birth)+'살 '+(i?'둘째':'첫째')).join(', ');
  const partner=path.romance?.name;
  const person=[partner,family].filter(Boolean).join(', ');
  const hobby=Object.values(path.hobbies??{}).sort((a,b)=>b.count-a.count)[0];
  const detail=[hobby?.count>=2 && hobby.start+'살에 시작한 '+hobby.name+' 취미가 오래 곁에 남았어요.',job && job+' 시절의 일들이 떠올랐어요.',record ? '가장 또렷한 기억은 ‘'+record+'’였어요.' :
    life.history?.length ? '오래된 기록 한쪽에 '+keepsake(life)+' 이야기가 남았어요.' : '',
    person && '마지막으로 떠올린 얼굴은 '+person+'였어요.',
    life.history?.some(h=>h.choiceId==='reunion') && '다온과 다시 만났던 나무도 눈에 선했어요.'].filter(Boolean);
  if(detail.length) return detail.join(' ');
  if (path.children.length) return '작은 손을 처음 잡던 날이 생각났어요. 그 손은 이제 나보다 큰 사람의 손이 되었어요.';
  if (path.married !== null) return '한 사람이 내게 늘 하던 인사를 떠올렸어요. 다시 들을 수 있다면 아주 평범한 그 말을 듣고 싶었어요.';
  const dream = path.dreams.find((entry) => entry.field !== 'explore');
  if (dream) return `${dream.age}살에 적었던 꿈을 한 번 더 떠올렸어요. 그때는 알 수 없었던 좋은 날들도 제법 많았어요.`;
  return '잊었다고 생각했던 작은 일들이 떠올랐어요. 누가 내 이름을 불렀고, 나는 돌아보았어요.';
}

export function familyDream(life) {
  const path = pathOf(life);
  if (path.children.some(b=>life.age-b<19)) return '꿈속에서 아이의 작은 손을 잡고 집으로 돌아왔어요.';
  if (path.children.length) return '꿈속 아이는 다 자란 모습으로 내 옆에 앉았어요. 밥은 잘 먹고 있다고, 그 말부터 해 주었어요.';
  if (path.married !== null) return '가족의 꿈에 오래 살던 집이 나왔어요. 우리는 여느 아침처럼 식탁에 앉아 식기 부딪히는 소리를 들었어요.';
  return '나를 가족으로 기억하는 사람의 꿈에 함께 걷던 길이 나타났어요. 이번에는 헤어지기 전에 한 번 더 인사했어요.';
}
