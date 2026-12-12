import { CAREERS, STATS, pick } from './content.mjs';
import { draw } from './variety.mjs';
import { ABILITIES, roundScore } from './units.mjs';

// Only lived years count. Opening a menu, accepting a job or declaring a dream
// cannot create practice. A field remembers both time spent and active choices.
export function newTraits() {
  return { fields: {}, recent: [], disposition: null };
}

// Name, preferred ability, disposition, icon. Keep related careers together,
// but, for instance, distinguish making a game from maintaining machinery.
const fields = {
  writing: ['읽기와 글쓰기', 'learning', 'curious', 'book'],
  strategy: ['전략과 수읽기', 'learning', 'curious', 'board'],
  science: ['과학 탐구', 'learning', 'curious', 'book'],
  software: ['프로그래밍', 'tech', 'curious', 'settings'],
  medical: ['보건과 의료', 'learning', 'careful', 'heart'],
  education: ['가르치기', 'bond', 'together', 'board'],
  people: ['돌봄과 상담', 'bond', 'together', 'link'],
  community: ['이웃과 협력', 'bond', 'together', 'link'],
  public: ['공공 서비스', 'bond', 'careful', 'house'],
  art: ['그림과 디자인', 'art', 'creative', 'spark'],
  stage: ['음악과 공연', 'art', 'creative', 'play'],
  media: ['사진과 영상', 'art', 'creative', 'play'],
  sports: ['스포츠', 'sport', 'active', 'flag'],
  farm: ['동식물 돌보기', 'tech', 'careful', 'sprout'],
  food: ['요리와 제빵', 'tech', 'careful', 'sun'],
  tech: ['제작과 정비', 'tech', 'careful', 'settings'],
  transit: ['길 찾기와 운송', 'tech', 'active', 'flag'],
  office: ['기획과 사무', 'learning', 'careful', 'book'],
  sales: ['판매와 응대', 'bond', 'together', 'coin'],
  business: ['가게 운영', 'tech', 'active', 'coin'],
};
const dispositions = {
  curious: ['호기심 많은 사람', '자료를 찾고 원리를 알아낼 때 더 잘 배워요.'],
  creative: ['표현을 즐기는 사람', '그림, 공연, 영상에 내 생각을 담을 때 실력이 더 늘어요.'],
  together: ['함께하는 사람', '다른 사람을 돕거나 가르칠 때 더 잘 배워요.'],
  careful: ['꼼꼼한 사람', '순서를 정하고 손으로 다듬는 일에 강해요.'],
  active: ['발로 뛰는 사람', '몸을 움직이거나 낯선 곳을 찾아갈 때 더 잘 배워요.'],
};
const careerFields = {
  crew: 'sales', cleaner: 'tech', developer: 'software', gameDeveloper: 'software',
  singer: 'stage', actor: 'stage', idol: 'stage', photographer: 'media',
  delivery: 'transit', freightDriver: 'transit', busDriver: 'transit',
  bio: 'science', care: 'community', hr: 'office', productDesigner: 'art',
  universityProfessor: 'education', schoolNurse: 'medical', farmBrand: 'business',
};
function careerField(id) {
  if (!Object.hasOwn(CAREERS, id)) return null;
  while (CAREERS[id].promotionFrom && !careerFields[id]) id = CAREERS[id].promotionFrom;
  return careerFields[id] ?? CAREERS[id].field;
}

function grade(record) {
  const n = record?.experience ?? 0;
  return n >= 20 ? 3 : n >= 11 ? 2 : n >= 5 ? 1 : 0;
}

export function careerTraitLabel(career) {
  return fields[careerField(career)]?.[0] ?? '';
}

export function careerExpertise(life, career) {
  return grade(life.path?.traits?.fields[careerField(career)]);
}

const hobbyFields = {
  기타: 'stage', 피아노: 'stage', 노래: 'stage', 작곡: 'stage', 그림: 'art', 사진: 'media',
  공예: 'tech', 도예: 'tech', 축구: 'sports', 수영: 'sports', 달리기: 'sports', 등산: 'sports',
  독서: 'writing', 역사: 'writing', 과학: 'science', 외국어: 'writing', 요리: 'food',
  원예: 'farm', 여행: 'transit', 낚시: 'farm', 글쓰기: 'writing', '영상 제작': 'media',
  '게임 개발': 'software', 바둑: 'strategy',
};
const topics = {
  미술: 'art', 그림: 'art', 창작: 'art', 음악: 'stage', 공연: 'stage', 영상: 'media', 사진: 'media',
  동물: 'farm', 자연: 'farm', 원예: 'farm', 요리: 'food', 운동: 'sports', 등산: 'sports', 자전거: 'sports',
  독서: 'writing', 글쓰기: 'writing', 언어: 'writing', 탐구: 'science', 관찰: 'science', 배움: 'writing',
  수선: 'tech', 공예: 'tech', 장터: 'sales', 아르바이트: 'sales', 교통: 'transit', 여행: 'transit',
  이웃: 'community', 나눔: 'community', 지역: 'community', 봉사: 'community', 자치: 'public',
  육아: 'people', 돌봄: 'people',
};
const actions = {
  'little-song': 'stage', 'small-drawing': 'art', 'play-stage': 'art', 'play-store': 'business',
  'first-desk': 'community', 'school-library': 'writing', 'playground-team': 'sports',
  'class-talk': 'education', 'class-picture': 'art', 'class-display': 'art', 'class-guide': 'education',
  'class-share': 'education', 'class-practice': 'art', 'primary-letter': 'writing', 'primary-drawing': 'art',
  'middle-notes': 'writing', 'club-show': 'stage', 'club-plan': 'office', 'high-workshop': 'tech',
  'high-team': 'art', 'high-portfolio': 'art', 'outside-learn': 'writing', 'outside-portfolio': 'tech',
  'sports-team': 'sports', 'graduation-performance': 'stage', 'idol-audition': 'stage',
  'service-study': 'writing', 'service-letter': 'writing', 'military-lead': 'public',
  'military-drill': 'sports', 'care-record': 'writing', 'memory-note': 'writing', 'child-note': 'writing',
  desk: 'art', map: 'transit', heirloom: 'writing', inherit: 'writing',
  course: 'tech', trip: 'transit', portfolio: 'art', routine: 'sports', lead: 'office',
  teach: 'education', mural: 'art', letter: 'writing', garden: 'farm', craft: 'tech',
  mentor: 'education', lecture: 'writing', rail: 'transit', photo: 'media', market: 'sales',
  listen: 'community', 'team-b': 'sports', 'repair-a': 'tech', 'sound-a': 'tech',
  'sound-b': 'media', 'flea-a': 'sales', 'flea-b': 'writing', 'cinema-a': 'art',
  'youth-cooking': 'food', 'youth-oldcook': 'food', 'youth-chalk': 'art',
  'youth-photowalk': 'media', 'youth-mentoring': 'education', 'youth-garden': 'farm',
  'life-photo': 'media', 'life-diary': 'writing', 'life-toy': 'tech', 'life-mentor': 'education',
  'life-tutor': 'education', 'life-kitchen': 'food', 'life-lesson': 'education', 'life-kite': 'sports',
};
// In many late chapters either choice practises the same skill. In the others
// classify the alternatives separately rather than equating both with the topic.
const seniorActions = {
  counter: ['food', 'sales'], ladle: ['food', 'education'], dig: ['art', 'writing'],
  boxes: ['sales', 'community'], forest: 'farm', sewing: 'tech', hem: ['tech', 'education'],
  desk: ['sales', 'art'], language: ['writing', 'art'], songs: ['stage', 'writing'],
  villain: ['writing', 'stage'], curtain: ['sales', 'media'], paper: 'writing', chess: 'strategy',
  board: 'strategy', class: 'media', clips: 'media', palette: 'art', bird: 'science', frog: 'science',
  piano: 'stage', duet: 'stage', draft: ['writing', 'art'], wool: 'tech', spring: 'farm',
  bud: ['art', 'farm'], wisdom: 'education',
};
const schools = { science: 'science', gifted: 'science', vocational: 'tech', arts: 'art', idolArts: 'stage' };
const programs = {
  medicine: 'medical', pharmacy: 'medical', nursing: 'medical', dentistry: 'medical', physicalTherapy: 'medical',
  teaching: 'education', academy: 'public', academy3: 'public', training: 'tech', caregiving: 'people',
};
function studying(path, age) {
  if (path.service?.status === 'serving' || path.militaryTraining) return null;
  if (age >= 16 && age <= 18) return schools[path.school];
  const p = path.program;
  if (!p) return null;
  return programs[p.kind] ?? (p.field === 'biology' ? 'science' : fields[p.field] ? p.field : 'writing');
}
function working(life) {
  const p = life.path;
  if (p?.retired != null || p?.service?.status === 'serving' || p?.militaryTraining) return null;
  return careerField(life.career);
}

function practice(life, option) {
  const { id = '', topic, action, hobby, duty } = option;
  if (id === 'rest') return null;
  if (option.talent) return option.specialty;
  if (hobby) return hobbyFields[hobby.name];
  if (action?.kind === 'work-story') return careerField(action.value.career);
  if (duty) return careerField(duty.split('-')[1]);
  if (id.startsWith('guide-') || id.startsWith('project-')) return careerField(id.split('-')[1]);
  if (id.startsWith('late-')) {
    const [, chapter, side] = id.split('-');
    const field = seniorActions[chapter];
    if (field) return Array.isArray(field) ? field[side === 'a' ? 0 : 1] : field;
  }
  if (['life-break', 'life-leave', 'life-week', 'life-restday'].includes(id)) return null;
  if (['work-learn', 'work-more', 'mentor-work', 'away-team', 'return-team'].includes(id) || topic === '직장') return working(life);
  if (['study-project', 'study-experience', 'high-first', 'high-project', 'high-applications'].includes(id)) {
    return studying(life.path, life.age) ?? 'writing';
  }
  return actions[id] ?? topics[topic];
}

// Recent choices can change a disposition. Preserve it in a tie so the
// character doesn't alternate between two labels every other birthday.
function personality(traits, kind) {
  const recent = traits.recent;
  recent.push(kind);
  if (recent.length > 12) recent.shift();
  const votes = key => recent.filter(v => v === key).length;
  if (votes(kind) >= 4 && votes(kind) > votes(traits.disposition)) traits.disposition = kind;
}
function consistent(record) {
  return record?.count >= 3 && record.last - record.first >= 4;
}

export function rememberTraits(life, option, bonus = false) {
  if (bonus) return '';
  const { age, path } = life;
  const traits = path.traits ??= newTraits();
  let message = '';
  function credit(key, points, action) {
    if (!fields[key]) return;
    const record = traits.fields[key] ??= { experience: 0, count: 0 };
    const previous = grade(record);
    const [name, , kind] = fields[key];
    record.experience += points;
    if (action) {
      const steady = consistent(record);
      record.first ??= age;
      record.last = age;
      record.count++;
      const prior = traits.disposition;
      personality(traits, kind);
      if (prior !== traits.disposition) message = '나의 성향 · ' + dispositions[kind][0];
      if (!steady && consistent(record)) message = '꾸준히 이어 온 특기 · ' + name;
      if (record.count === 2 && age >= 7) message = '특기 발견 · ' + name;
    }
    if (!message && previous < grade(record) && grade(record) >= 2) {
      message = (grade(record) === 3 ? '오랜 경력 · ' : '숙련된 분야 · ') + name;
    }
  }
  if (age >= 7) {
    credit(working(life), 1, false);
    credit(studying(path, age), 2, false);
    credit(practice(life, option), 3, true);
  } else if (age >= 3) {
    // Childhood play is an early interest, never enough on its own for a job advantage.
    credit(practice(life, option), 1, false);
  }
  return message;
}

// Add only to a positive ability already being practised. Prices, health,
// happiness, requirements and drawbacks always stay as printed.
export function traitBonus(life, option) {
  if (option.talent || option.traitNote || !life.path?.traits) return option;
  const key = practice(life, option);
  const field = fields[key];
  if (!field) return option;
  const traits = life.path.traits;
  const record = traits.fields[key];
  const experienced = grade(record);
  const match = traits.disposition === field[2];
  const talent = record?.count >= 2;
  const steady = consistent(record);
  if (!experienced && !match && !talent) return option;
  const effect = { ...option.effect };
  const stat = [field[1], ...ABILITIES].find(k => effect[k] > 0 && (life.stats?.[k] ?? 0) + effect[k] < 100);
  if (!stat) return option;
  const amount = roundScore(Math.min(100 - (life.stats?.[stat] ?? 0) - effect[stat], effect[stat] * .15,
    .1 * Math.min(5, experienced + Number(talent) + Number(match) + Number(steady))));
  if (amount <= 0) return option;
  effect[stat] = roundScore(effect[stat] + amount);
  const reason = steady ? '꾸준한 ' + field[0] : talent ? field[0] + ' 특기' : experienced ? field[0] + ' 경험' : dispositions[field[2]][0];
  return { ...option, effect, traitNote: reason + ' · ' + STATS[stat].label + ' 성장' };
}

export function traitsView(life) {
  const traits = life.path?.traits;
  if (!traits) return [];
  const rows = [];
  if (traits.disposition) {
    const [label, detail] = dispositions[traits.disposition];
    rows.push({ label, detail });
  }
  const ranked = Object.entries(traits.fields)
    .filter(([key, rec]) => fields[key] && grade(rec))
    .sort(([, a], [, b]) => b.experience - a.experience || (b.last ?? 0) - (a.last ?? 0));
  for (const [key, record] of ranked) {
    const label = fields[key][0];
    const badge = consistent(record) ? '꾸준한 특기' : record.count >= 2 ? '특기' : '경험';
    const detail = record.count ? record.first + '살부터 이어 온 경험이 관련 활동의 성장을 도와요.' : '학교나 일터에서 배운 덕에 관련 활동에 익숙해요.';
    rows.push({ label: label + ' · ' + ['', badge, '숙련', '전문'][grade(record)], detail });
    if (rows.length === 5) break;
  }
  return rows;
}

// A card is a single invitation. Only accepting it can start its sequel.
// These effects already use the engine's internal scale.
function invitation(id, field, when, title, detail, narration, effect, stress, connection) {
  return { id: 'talent-' + id, field, when, title, detail, narration, effect, stress, connection };
}

const echoes = [
  invitation('back-to-class', 'education', s => s.since('chalk-game') >= 12,
    '제자의 게임에서 첫 판 지기', '예전에 함께 게임을 만든 반 아이가 새 선생님이 됐대요. 첫 수업에 초대받았어요.',
    '“틀리면 길이 하나 더 생겨요.” 오래전 교실에서 내가 했던 말을 그 아이가 들려줬어요.',
    { joy: 5, bond: 2.4, art: 1.2 }, -5, 8),
  invitation('replay', 'software', s => s.since('bus-game') >= 10,
    '사라진 노선을 게임에 남기기', '예전에 만든 버스 게임 속 종점이 사라져요. 마지막 운행에 맞춰 옛 지도를 복원해요.',
    '그 정류장에서 처음 만났다는 두 분이 나란히 앉아 종점까지 가셨어요.',
    { tech: 3.2, art: 1.8, joy: 2 }, 3, 5),
  invitation('borrowed', 'writing', s => s.age >= 30 && s.since('book-voices') >= 10,
    '도서실에서 내 옛 목소리 듣기', '학창 시절 녹음한 책이 아직 대출된대요. 마지막 장을 지금 목소리로 다시 읽어요.',
    '어린 내 목소리가 막힌 단어를 어른이 된 내가 자연스럽게 이어 읽었어요.',
    { joy: 4, learning: 1.6, bond: 1.5 }, -4, 4),
  invitation('mended', 'tech', s => s.since('fix-toys') >= 16,
    '장난감 수리점에 손님으로 가기', '내가 고쳐 준 장난감을 기억하는 아이가 어른이 돼 수리점을 열었대요.',
    '서랍에서 가져온 고장 난 시계를 내밀었더니 내게 배운 대로 작은 나사부터 세어 봐요.',
    { joy: 4.2, bond: 2.4, tech: 1 }, -6, 6),
  invitation('postscript', 'media', s => s.since('portraits') >= 12,
    '사진의 빈자리에 내 얼굴 넣기', '가게 주인들을 찍은 사진이 전시된대요. 그때 카메라 뒤에 있던 나도 초대받았어요.',
    '단골들이 나를 가운데 앉히고 각자 휴대폰을 꺼냈어요. 사진마다 웃는 얼굴이 달랐어요.',
    { joy: 4, art: 2.4 }, -4, 7),
  invitation('new-soil', 'farm', s => s.since('rain') >= 8,
    '씨앗을 남의 동네로 보내기', '빗물을 모아 키운 화단의 씨앗을 다른 동네에서도 구한대요. 실패했던 기록도 같이 보내요.',
    '가장 먼저 온 답장은 새싹 사진이었어요. 흙이 달라 싹이 한 달 늦게 났대요.',
    { learning: 2.3, tech: 1.5, joy: 2 }, -2, 5),
  invitation('last-call', 'stage', s => s.age >= 60 && s.since('kitchen-song') >= 8,
    '노래에 사라진 가게 이름 넣기', '부엌 소리로 만든 노래에 문 닫은 가게의 종소리가 있어요. 옛 주인과 마지막 절을 녹음해요.',
    '마지막 마디가 끝나고도 한참 녹음기를 끄지 않았어요. “또 오세요.” 하던 목소리를 담고 싶었어요.',
    { art: 2.6, joy: 3, bond: 1.5 }, 1, 7),
  invitation('debut', 'sports', s => s.since('bench') >= 9,
    '후보였던 선수의 첫 해설 듣기', '내가 벤치에서 경기 기록을 맡겼던 아이가 해설을 시작해요. 첫 방송을 같이 봐요.',
    '화면에 잡히지 않는 벤치의 몸짓을 설명하는 순간 아이의 목소리에서 떨림이 사라졌어요.',
    { joy: 4, bond: 2, learning: 1 }, -4, 6),
  invitation('second-verse', 'stage', s => s.age >= 23 && s.since('interval') >= 6,
    '그때 빠졌던 친구에게 독주 맡기기', '학교에서 쉬는 시간에 연주하던 곡을 다시 맞춰요. 그때 악기가 없던 친구가 베이스를 배웠대요.',
    '친구의 독주가 끝난 뒤 아무도 다음 소절을 못 쳤어요. 손뼉을 치느라 두 손이 바빴거든요.',
    { art: 3.1, bond: 1.8, joy: 2.5 }, -3, 7),
  invitation('table-return', 'food', s => s.age >= 55 && s.since('half-table') >= 7,
    '빈 식탁에 오늘은 손님으로 앉기', '혼자 오는 사람을 위해 내놨던 식탁이 아직 남아 있대요. 이번엔 차려 주는 한 끼를 받아요.',
    '내가 늘 앉던 자리는 신입이 차지했어요. 건너편에서 보니 창가의 나무가 훨씬 잘 보였어요.',
    { joy: 4.3, health: 2, bond: 1.4 }, -7, 5),
];

const schoolDays = [
  invitation('mural', 'art', s => s.practised('art') && (s.chose('class-picture') || s.chose('class-display')),
    '친구의 목소리로 벽화 그리기', '교실에 걸린 내 그림을 본 친구가 색을 고르는 대신 이야기를 들려준대요.',
    '친구가 말한 냄새를 노란색으로 그렸더니 “맞아, 우리 집이야!” 하고 외쳤어요.',
    { art: 3.2, bond: 1.9, joy: 1 }, 2, 4),
  invitation('book-voices', 'writing', s => s.practised('writing') && (s.chose('school-library') || s.hobby('독서')),
    '도서실에서 소리책 녹음하기', '빌려 읽던 책 한 권을 골라요. 글자를 막 배우는 아이도 이야기를 듣게 해요.',
    '목소리가 갈라져 다시 읽으려는데 옆에서 그 대목이 제일 재미있었대요.',
    { learning: 2.9, bond: 2.1, joy: 1 }, 3, 4),
  invitation('interval', 'stage', s => s.practised('stage') && (s.hobby('기타', '피아노', '작곡', '노래') || s.chose('club-show')),
    '쉬는 시간에 한 곡만 연주하기', '공연을 함께할 친구를 모아 복도 끝에서 쉬는 시간만큼만 연주해요.',
    '다음 수업 종이 마지막 음과 꼭 맞았어요. 창문 너머 반에서도 박수가 났어요.',
    { art: 3.4, joy: 2.4 }, 2, 5),
  invitation('relay', 'sports', s => s.practised('sports') && s.chose('sports-team'),
    '계주 순서를 거꾸로 짜 보기', '운동부에서 호흡을 맞춰 봤어요. 결승선을 지나고 싶다는 친구에게 마지막 주자를 맡겨요.',
    '순위는 한 칸 밀렸지만 그 친구가 결승선을 지날 때 우리 반이 가장 크게 소리쳤어요.',
    { sport: 2.7, bond: 2.5, joy: 1.2 }, 3, 5),
  invitation('sounds', 'science', s => s.experienced('science') && (s.chose('high-first') || s.hobby('과학')),
    '빈 교실의 메아리 재 보기', '실험 기록을 보던 친구가 같은 방에서 자리를 바꿔 보자고 해요.',
    '커튼 한 장을 닫자 박수 소리가 달라졌어요. 노트 한쪽에 친구의 가설을 적었어요.',
    { learning: 3.8, tech: 1.8 }, 3, 3),
  invitation('workbench', 'tech', s => s.experienced('tech') && (s.school === 'vocational' || s.chose('outside-portfolio')),
    '왼손잡이용 작업대 만들기', '직접 만들어 본 물건을 보여 줬더니 동네 공방에서 왼손으로 쓰기 편한 도구함을 부탁했어요.',
    '내게는 불편했던 서랍을 친구가 한 번에 열었어요. 그 자리에서 자리를 바꿔 앉아 봤어요.',
    { tech: 3.7, learning: 1.3, bond: 1 }, 4, 3),
  invitation('pair', 'education', s => s.experienced('education') && s.chose('class-share'),
    '내가 가르친 친구에게 배우기', '내 설명을 듣고 문제를 푼 친구가 더 짧은 풀이를 찾아냈대요.',
    '내가 막힌 곳을 친구가 단번에 알아챘어요. 예전에 자기도 거기서 멈췄대요.',
    { learning: 3.2, bond: 1.9 }, -2, 5),
];

// Unusual combinations take precedence over a general invitation in the same
// profession. A first encounter with a hobby can be enough in a skilled job.
const crossovers = [
  invitation('chalk-game', 'education', s => s.job === 'education' && s.hobby('게임 개발'),
    '교실을 작은 게임판으로 바꾸기', '게임을 만들던 솜씨로 수업을 짜요. 문제를 틀릴 때마다 다른 길이 열려요.',
    '늘 답을 지우던 아이가 “이번에는 일부러 틀려 봐도 돼요?” 하며 손을 들었어요.',
    { tech: 2.4, art: 2.3, bond: 1.4 }, 4, 5),
  invitation('bus-game', 'software', s => s.job === 'software' && s.hobby('게임 개발', '여행', '역사'),
    '동네 버스 한 바퀴를 게임으로 만들기', '개발 실력을 살려 옛 종점을 찾아가는 게임을 만들어요. 실제 승객들에게 지름길을 물어요.',
    '제일 먼저 끝낸 사람은 매일 그 버스를 타고 등교하는 아이였어요.',
    { tech: 3.3, art: 2.1 }, 4, 3),
  invitation('comic', 'medical', s => s.job === 'medical' && s.practised('art'),
    '어린이의 눈높이로 병원 그리기', '예전에 그리던 만화를 떠올리며 아이가 접수부터 귀가까지 만나는 사람들을 그려요.',
    '아이 손에 들린 안내도에 말풍선이 하나 생겼어요. “나 혼자서도 길을 알아요.”',
    { art: 3.1, bond: 2.2, joy: 1 }, 2, 4),
  invitation('bench', 'sports', s => s.job === 'sports' && (s.hobby('영상 제작', '사진') || s.practised('media')),
    '벤치에서 경기의 빈틈 찍기', '촬영 실력을 살려 출전 기회를 놓친 아이와 경기를 기록해요. 공을 따라가지 않고 빈 곳을 찍어요.',
    '다 같이 영상을 돌려 봤어요. 득점할 길이 열린 건 화면 구석의 동료 덕이었어요.',
    { sport: 2.9, tech: 1.9, bond: 1.4 }, 3, 5),
  invitation('half-table', 'food', s => s.job === 'food' && (s.practised('community') || s.practised('people')),
    '혼자 오는 손님끼리 반찬 나누기', '이웃을 만나던 자리에서 나온 부탁이에요. 가게 한쪽에 혼자 와도 같이 먹을 수 있는 식탁을 내요.',
    '시끌벅적한 날보다 아무 말 없이 둘이 국을 비운 날이 오래 기억에 남았어요.',
    { tech: 2, bond: 2.4, joy: 2.4 }, 2, 6),
  invitation('kitchen-song', 'stage', s => (s.job === 'food' && s.practised('stage')) || (s.job === 'stage' && s.practised('food')),
    '부엌 소리만으로 노래 만들기', '음악과 요리를 함께 해 본 내게 시장 축제에서 쓸 노래를 부탁했어요.',
    '도마 소리에 맞춰 손뼉 치던 사람들이 가게 종이 울리자 한꺼번에 “어서 오세요!” 하고 외쳤어요.',
    { art: 3.1, tech: 1.7, joy: 1.6 }, 3, 4),
  invitation('recipe', 'people', s => s.job === 'people' && s.hobby('요리'),
    '한 사람의 입맛을 요리책으로 남기기', '돌봄 일을 하며 만난 분이 자기 요리를 남기고 싶대요. 평소 쓰던 내 계량스푼을 가져가요.',
    '“한 숟갈쯤”은 늘 달랐어요. 결국 마지막 줄에는 “옆 사람한테 먼저 한입 줘 보기”라고 썼어요.',
    { bond: 2.6, tech: 1.8, joy: 2 }, -3, 6),
  invitation('animation', 'art', s => s.job === 'art' && s.hobby('게임 개발'),
    '손으로 그린 길을 화면에서 걷기', '그림과 게임을 만들던 경험을 살려 그림 속 골목에 들어가는 전시를 열어요.',
    '내가 그린 막다른 길에서 관객 한 명이 화면의 창을 열었어요. 그게 새 출구가 됐어요.',
    { tech: 2.6, art: 2.8 }, 5, 3),
  invitation('captions', 'media', s => s.job === 'media' && s.hobby('외국어'),
    '두 언어로 같은 농담 살리기', '배운 외국어로 상영회 자막을 맡아요. 말장난을 옮기는 데 오후를 다 써요.',
    '객석 양쪽에서 한 박자 차이로 웃음이 났어요. 두 번째 상영부터는 같은 순간이었어요.',
    { learning: 2.9, art: 1.7, bond: 1.2 }, 4, 3),
  invitation('orchard', 'farm', s => s.job === 'farm' && s.hobby('사진', '영상 제작'),
    '농장의 같은 자리에서 사계절 찍기', '일터에 카메라를 들고 가요. 매일 보느라 놓친 변화를 한 화면에 모아요.',
    '마지막 장을 첫 장에 겹치자 나도 모르게 매일 돌아서 다닌 길 하나가 나타났어요.',
    { art: 2.8, learning: 2.2, joy: 1.1 }, 1, 2),
  invitation('goban', 'office', s => s.job === 'office' && s.hobby('바둑'),
    '멈춰 선 회의를 바둑판에 옮기기', '수읽기를 하듯 동료들과 일정표를 다시 짜요. 각자의 일이 밀리면 누가 기다리게 되는지 봐요.',
    '모두가 손을 놓고 기다리던 일 하나에 흰 돌이 잔뜩 모였어요. 마감을 그 일부터 다시 정했어요.',
    { learning: 2.7, bond: 1.8, tech: 1.1 }, 3, 4),
  invitation('audio-route', 'transit', s => s.job === 'transit' && s.practised('writing'),
    '길 위에서 들리는 지명 사전 쓰기', '매일 지나가는 곳의 옛 이름을 글로 남겨요. 길을 잘 아는 동료들이 발음을 맡아요.',
    '지도에서 없어진 동네 이름을 녹음하자 어릴 때 들었다는 목소리가 여기저기서 모였어요.',
    { learning: 2.6, art: 1.8, joy: 1.5 }, 1, 4),
  invitation('phrase', 'sales', s => s.job === 'sales' && s.hobby('외국어'),
    '손님이 가르쳐 준 말로 안내하기', '외국어 공부 노트에 손님들이 실제로 자주 묻는 말을 적어 안내판을 고쳐요.',
    '어제 길을 묻던 손님이 오늘은 다른 손님을 데려왔어요. 안내판 한 귀퉁이에 새 말도 적어 줬어요.',
    { bond: 2.9, learning: 2.3 }, 1, 5),
  invitation('sign', 'business', s => s.job === 'business' && (s.chose('play-stage') || s.hobby('그림')),
    '옛 그림을 간판으로 하루 장사하기', '예전에 그린 그림을 가게 간판으로 옮겨요. 단골들이 직접 칠할 자리를 남겨 둬요.',
    '처음 온 손님이 가게 이름은 못 읽겠다면서도 자기 아이에게 붓 한 자루를 부탁했어요.',
    { art: 2.8, bond: 1.8, joy: 1.7 }, 2, 5),
  invitation('rain', 'farm', s => s.job === 'community' && s.hobby('원예'),
    '빗물 따라 화단 자리 정하기', '화분을 돌보다 배운 걸 마을 사람들과 나눠요. 비 오는 날 우산을 쓰고 물이 고이는 곳을 찾아요.',
    '처음 심은 곳은 너무 축축했어요. 두 집 옆으로 옮기고서야 잎이 펼쳐졌어요.',
    { tech: 2.3, learning: 1.7, bond: 1.6 }, 3, 5),
  invitation('course', 'public', s => s.job === 'public' && s.hobby('달리기', '등산', '여행'),
    '동네 행사 길을 가장 느리게 돌아보기', '익숙한 길이라 행사 안내를 맡았어요. 걸음이 가장 느린 주민과 나란히 표지판을 살펴요.',
    '표지판이 끊기는 곳마다 의자가 필요했어요. 쉬는 자리부터 새 지도에 표시했어요.',
    { sport: 2.1, bond: 2.2, learning: 1.4 }, 2, 5),
  invitation('fix-toys', 'tech', s => s.job === 'tech' && (s.hobby('공예', '도예') || s.practised('education')),
    '장난감 수리점 하루 열기', '공구 쓰는 법을 동네 아이들에게 보여 줘요. 고치기 전에 가장 아끼는 부분부터 물어봐요.',
    '곰 인형의 삐뚤어진 귀는 그냥 두기로 했어요. 그게 자기 곰인 줄 알아보는 표식이래요.',
    { tech: 3.1, bond: 2.3 }, 3, 6),
  invitation('lab-score', 'science', s => s.job === 'science' && s.practised('stage'),
    '연구 결과를 음악으로 들어 보기', '취미로 배운 음정을 빌려 실험 수치의 높낮이를 소리로 바꿔요.',
    '그래프에서는 지나친 반복이 귀에 또렷이 들렸어요. 동료와 처음부터 기록을 다시 봤어요.',
    { learning: 2.8, art: 2.4 }, 4, 3),
];

// Skilled work leaves opportunities even without a separate hobby. The
// workplace must be real and the field developed, not just a chosen dream.
const trades = [
  invitation('wrong-answer', 'education', s => s.job === 'education',
    '틀린 답만 모아 시험 다시 내기', '채점하다 눈에 밟힌 풀이가 있어요. 학생들에게 문제가 잘못된 곳을 찾아보라고 해요.',
    '학생이 물음을 고치자 틀렸던 답이 맞았어요. 빨간 펜은 내 시험지에 썼어요.',
    { learning: 2.8, bond: 2.1, art: 1.1 }, 3, 4),
  invitation('short-line', 'software', s => s.job === 'software',
    '후배의 코드로 내 기능 바꾸기', '내가 오래 다듬은 화면을 후배가 한 줄로 줄였어요. 둘이 나란히 앉아 새로 시험해요.',
    '고장 난 곳 하나를 찾고 수정했어요. 배포 기록의 맨 앞에는 후배 이름을 적었어요.',
    { tech: 3.2, learning: 1.4, bond: 1 }, 3, 4),
  invitation('silent-room', 'medical', s => s.job === 'medical',
    '말하지 못한 질문 받기', '시간이 모자라 돌아가는 손에 질문 쪽지를 건네요. 다음에 올 때 가장 궁금했던 것부터 들어요.',
    '가장 오래 망설인 질문은 “저번에 들은 말, 한 번 더 물어봐도 될까요?”였어요.',
    { bond: 3.2, learning: 2.1 }, 2, 5),
  invitation('retrace', 'transit', s => s.job === 'transit',
    '길을 처음 외우던 날로 돌아가기', '새로 온 동료가 길을 자꾸 헷갈린대요. 내가 첫날 알아본 간판부터 순서대로 적어 봐요.',
    '간판 중 절반은 벌써 사라졌어요. 동료가 찍어 온 사진에 새 이름을 붙였어요.',
    { learning: 2.3, tech: 1.9, bond: 1.2 }, 2, 4),
  invitation('proof', 'science', s => s.job === 'science',
    '결론이 안 난 기록도 발표하기', '해마다 남겨 온 실험 노트 한 권이 통째로 빈칸이에요. 발표에서 그 이유를 이야기해요.',
    '질문 시간 내내 손이 하나도 안 올라왔어요. 돌아오는 기차에서 같은 일을 겪었다는 메일 세 통을 받았어요.',
    { learning: 3.4, bond: 1.7 }, 5, 3),
  invitation('measured', 'tech', s => s.job === 'tech',
    '내 손에만 맞던 도구 바꾸기', '오래 쓴 도구에 손자국이 났어요. 새 동료의 손이 닿는 곳에 맞춰 손잡이를 다시 만들어요.',
    '같은 작업을 번갈아 맡게 됐어요. 내 손목에 파랗게 들던 멍도 사라졌어요.',
    { tech: 2.9, health: 1.8, bond: 1.4 }, 2, 3),
  invitation('clock', 'office', s => s.job === 'office',
    '아무도 읽지 않는 보고서 없애기', '처음 입사했을 때부터 이어 온 보고서예요. 받는 사람 한 명씩 찾아가 용도를 물어요.',
    '마지막 한 사람은 표 하나만 필요했대요. 다음 월요일은 모두 그 표 한 장으로 시작했어요.',
    { tech: 2.1, bond: 2.4, joy: 1.2 }, -3, 4),
  invitation('recipe-error', 'food', s => s.job === 'food',
    '처음 실패한 맛을 정식 메뉴로 내기', '배울 때 비율을 틀린 요리가 가끔 생각나요. 이유를 찾아 다시 만들어 봐요.',
    '두 번 만에 같은 맛이 났어요. 단골은 어릴 때 먹던 맛이라며 하나 더 포장해 갔어요.',
    { tech: 3, art: 2, joy: 1.5 }, 3, 3),
  invitation('pause', 'people', s => s.job === 'people',
    '오늘은 기다리는 일을 맡기', '내가 대신하던 일을 혼자 마치고 싶대요. 동료와 일정을 조정해 그 시간만큼 자리를 비워 둬요.',
    '손을 보태고 싶은 순간이 세 번 왔어요. 끝까지 혼자 해낸 얼굴을 보니 기다리길 잘했어요.',
    { bond: 3.2, joy: 2.5 }, 1, 6),
  invitation('vacant', 'community', s => s.job === 'community',
    '마을 회의에 빈 의자 하나 두기', '늘 오던 얼굴만 보여요. 밤에 일하는 사람들에게 먼저 안건을 들려주고 의견을 가져와요.',
    '비워 둔 의자 위로 쪽지가 수북했어요. 다음 회의를 낮에 해 보자는 게 첫 번째 안건이 됐어요.',
    { bond: 3, learning: 1.6, joy: 1 }, 3, 5),
  invitation('turn', 'public', s => s.job === 'public',
    '내가 만든 안내문을 들고 줄 서기', '오랫동안 해 온 일을 처음 찾아오는 사람의 눈으로 다시 봐요. 안내문대로 직접 길을 찾아가요.',
    '안내문에만 있고 건물에는 없는 부서 이름을 찾았어요. 그 앞에서 기다리던 분과 함께 고쳤어요.',
    { learning: 2.6, bond: 1.7, tech: 1.2 }, 2, 4),
  invitation('palette', 'art', s => s.job === 'art',
    '한 가지 색을 빼고 다시 만들기', '언제부턴가 내 작품이 다 비슷해졌대요. 제일 많이 쓰던 색을 치워 봐요.',
    '새 작품을 본 사람이 손끝의 작은 무늬를 가리켰어요. 색이 없어도 내 작품인 줄 알았대요.',
    { art: 3.7, learning: 1.5 }, 4, 2),
  invitation('silent', 'stage', s => s.job === 'stage',
    '마지막 소절을 객석에 맡기기', '익숙한 무대에서 늘 내가 끝맺던 부분이 왔어요. 마이크를 내려놓고 관객을 바라봐요.',
    '앞줄에 앉은 한 사람이 아주 작게 시작했어요. 그날 내 목소리가 안 들어간 부분이 가장 길었어요.',
    { art: 2.7, bond: 1.9, joy: 1.8 }, 2, 6),
  invitation('rushes', 'media', s => s.job === 'media',
    '촬영이 끝난 뒤의 웃음 담기', '일하면서 늘 잘라 냈던 표정들이 있어요. 출연한 분들에게 먼저 보여 주고 공개할 장면을 같이 골라요.',
    '잘 나온 사진보다 말하다 만 표정을 더 오래 봤어요. 누가 그 말을 했는지 한 사람씩 기억해 냈어요.',
    { art: 2.8, tech: 1.6, bond: 1.3 }, 1, 4),
  invitation('finish', 'sports', s => s.job === 'sports',
    '나보다 늦게 시작한 사람과 겨루기', '오래 한 운동을 처음 배우는 동료가 있어요. 오늘은 각자가 세운 기록을 누가 더 줄이는지 겨뤄요.',
    '나는 간신히 조금 줄였고 동료는 내 열 배나 줄였어요. 오랜만에 진 게 재밌었어요.',
    { sport: 3.3, joy: 2, health: 1 }, 3, 3),
  invitation('almanac', 'farm', s => s.job === 'farm',
    '내 일터만의 달력 만들기', '달력의 날짜와 농장의 계절이 달라요. 지난 기록을 꺼내 새가 오고 그늘이 바뀐 날을 표시해요.',
    '지난해보다 봄이 일찍 온 줄 알았는데 해가 빨리 드는 담장 밑만 그랬어요.',
    { learning: 2.8, tech: 2.2, joy: 1 }, 1, 2),
  invitation('browse', 'sales', s => s.job === 'sales',
    '손님이 혼자 둘러볼 시간 정하기', '오랜 단골에게 첫인상을 물었어요. 인사를 너무 많이 해 부담스러웠다는 말이 마음에 걸려요.',
    '인사를 한 번만 하고 기다렸어요. 한 바퀴를 다 돈 손님이 망설임 없이 나를 불렀어요.',
    { bond: 3.1, learning: 1.8 }, -2, 3),
  invitation('portrait-shop', 'business', s => s.job === 'business',
    '가게의 한 칸을 첫 장사에 내주기', '처음 장사할 때 진열대가 없었죠. 자리가 필요한 이웃에게 한 칸을 빌려 줘요.',
    '첫 물건이 팔린 날 이웃이 직접 쓴 영수증을 액자에 넣었어요. 내 첫 영수증 옆에 걸었어요.',
    { bond: 2.6, tech: 1.7, joy: 1.6 }, 2, 6),
];

const privateLife = [
  invitation('portraits', 'media', s => s.hobby('사진') && (s.practised('media') || s.practised('sales')),
    '단골 가게 문 닫는 시간에 사진 찍기', '가게 주인들에게 일을 마친 얼굴 한 장씩 남겨 드려요. 손님을 맞는 미소는 잠시 쉬어도 돼요.',
    '셔터가 내려간 골목이 이렇게 환한 줄 몰랐어요. 사진 속 사람들 모두 집에 갈 생각을 하고 있었어요.',
    { art: 2.9, bond: 2, joy: 1.3 }, -2, 4),
  invitation('weather', 'stage', s => s.hobby('기타', '작곡', '피아노', '노래') && s.steady('stage'),
    '비 오는 날에만 완성되는 곡 쓰기', '몇 해째 음악을 해도 후렴이 막힐 때가 있어요. 빗소리를 반주로 쓰고 창가에서 기다려요.',
    '소나기가 갑자기 멎었어요. 길게 남은 쉼표가 마음에 들어 그대로 뒀어요.',
    { art: 3.4, joy: 2.7 }, -6, 0),
  invitation('silent-match', 'strategy', s => s.hobby('바둑') && s.practised('strategy'),
    '말을 하지 않고 한 판 복기하기', '서로 말이 통하지 않는 상대와 우연히 마주 앉았어요. 복기하던 솜씨로 가장 아쉬운 수를 짚어요.',
    '돌 하나를 옮기자 상대가 고개를 저었어요. 세 수를 더 두고 나서야 왜 웃었는지 알았어요.',
    { learning: 2.9, bond: 2.1, joy: 1.3 }, -3, 4),
  invitation('movie', 'media', s => s.hobby('영상 제작') && s.practised('media'),
    '얼굴이 한 번도 안 나오는 영화 찍기', '영상 편집이 손에 익었어요. 누군가 집에 돌아오길 기다리는 마음을 현관의 신발만으로 담아요.',
    '신발 한 켤레를 빼는 장면에서 객석이 조용해졌어요. 끝나고 관객들이 저마다 다른 결말을 말했어요.',
    { art: 3.1, tech: 2 }, 3, 3),
  invitation('cup', 'tech', s => s.hobby('공예', '도예') && s.practised('tech'),
    '손이 떨리는 이웃과 컵 고리 짜기', '손을 쓰는 일에 제법 익숙해졌어요. 이웃이 좋아하는 컵을 들기 쉽게 손잡이에 고리를 달아요.',
    '첫 고리는 너무 짧았어요. 세 번째 고리를 단 이웃이 내 잔에도 따뜻한 차를 따라 줬어요.',
    { tech: 2.9, bond: 2, joy: 1.7 }, 1, 6),
  invitation('shadow', 'science', s => s.hobby('과학') && s.practised('science'),
    '여름과 겨울의 같은 시각 포개기', '하늘을 관찰한 노트를 넘기다 그림자 길이가 궁금해졌어요. 같은 시각 같은 자리에 표시를 남겨요.',
    '겨울 그림자 끝을 찾아 한참을 걸었어요. 내 몸보다 긴 그림자 곁에 봄까지 남은 날을 적었어요.',
    { learning: 3.2, joy: 2.4 }, -4, 1),
  invitation('labels', 'farm', s => s.hobby('낚시', '원예') && s.practised('farm'),
    '내가 본 생물에 동네 이름 붙이기', '자주 보던 생물의 별명을 모아 이웃과 도감 한 장을 만들어요.',
    '나만 쓰는 줄 알았던 이름을 어른 셋이 알아들었어요. 한 친구가 이름 옆에 자기 그림도 넣어 줬어요.',
    { learning: 2.2, art: 1.7, bond: 1.9 }, -2, 4),
  invitation('two-endings', 'software', s => s.hobby('게임 개발') && s.practised('software'),
    '점수를 지운 게임 공개하기', '처음 만든 게임에 익숙해졌어요. 이긴 사람이 없어도 다음 판을 원할지 점수를 지워 봐요.',
    '처음에는 다들 어디까지 가야 이기냐고 물었어요. 곧 가장 엉뚱한 경로를 서로 보여 주기 시작했어요.',
    { tech: 2.9, art: 2.4 }, 3, 3),
  invitation('old-words', 'writing', s => s.hobby('글쓰기', '독서', '역사', '외국어') && s.steady('writing'),
    '사전에서 빠진 단어 모집하기', '글을 가까이해 온 나에게 도서관에서 작은 지면을 내줬어요. 각 집에서만 쓰는 말을 받아 적어요.',
    '“다녀올게” 대신 쓰는 말이 열 가지였어요. 설명보다 예문을 읽을 때 목소리가 더 따뜻해졌어요.',
    { learning: 2.9, art: 1.9, joy: 1.5 }, -3, 5),
  invitation('finish-together', 'sports', s => s.hobby('수영', '축구', '달리기', '등산') && s.steady('sports'),
    '끝나는 시간만 정하고 운동하기', '몇 해 쌓인 기록을 하루만 덮어요. 각자 다른 세기로 운동하고 약속한 시각에 한자리에 모여요.',
    '먼저 도착한 사람이 물을 따라 줬어요. 처음으로 누가 더 오래 했는지 묻는 사람이 없었어요.',
    { sport: 2.7, health: 2.3, joy: 1.7 }, -4, 4),
  invitation('town', 'transit', s => s.hobby('여행') && s.practised('transit'),
    '도착역의 뒷문으로 나가 보기', '익숙한 노선에서 딱 하나만 바꿔요. 늘 지도를 접던 자리에서 반대 출구를 찾아요.',
    '역 반대편 빵집의 유리창 너머로 내가 늘 타던 열차가 지나갔어요. 여행자가 된 기분이 들었어요.',
    { joy: 4.2, learning: 1.8, sport: 1.1 }, -6, 1),
  invitation('leftovers', 'food', s => s.hobby('요리') && s.practised('food'),
    '남은 재료로 이웃과 한 상 차리기', '양념 비율을 찾던 경험이 있어요. 세 집 냉장고에 애매하게 남은 것들로 저녁을 만들어요.',
    '마지막 한 숟갈까지 싹 비웠어요. 이웃이 다음에는 똑같이 해 달라는데 뭐가 들었는지 아무도 몰랐어요.',
    { tech: 2.7, joy: 2.4, bond: 1.6 }, -3, 6),
  invitation('thread', 'art', s => s.hobby('그림') && s.practised('art'),
    '그렸던 그림의 바깥쪽 이어 그리기', '예전 그림을 도화지 가운데 붙여요. 그때 종이가 모자라 못 그린 쪽을 마저 채워요.',
    '다 그린 뒤 가운데 종이를 떼어 냈어요. 빈자리에 무엇이 있었는지 제일 잘 아는 사람은 나였어요.',
    { art: 3.4, joy: 2.8 }, -5, 0),
];

const laterYears = [
  invitation('other-desk', 'education', s => s.worked('education'),
    '옛 교실 맨 뒷자리에 앉기', '가르치는 일을 오래 했지만 학생 자리에서 수업을 본 날은 드물었어요. 후배가 하루 자리를 내줬어요.',
    '칠판 끝이 창문 빛에 안 보였어요. 늘 몸을 기울여 앉던 아이 생각이 났어요.',
    { learning: 2.1, joy: 2.2, bond: 1.7 }, 1, 4),
  invitation('revisions', 'software', s => s.worked('software'),
    '내가 남긴 오류에 답장 쓰기', '오래전에 만들던 프로그램의 기록에 질문이 달렸어요. 쓰지 않는 줄 알았던 기능이었어요.',
    '그때는 고칠 수 없던 이유를 적었어요. 다음 날 고쳤다는 답장이 왔어요. 내 이름도 기록에 나란히 남았어요.',
    { tech: 2.4, learning: 1.8, joy: 2 }, 2, 4),
  invitation('pocket', 'people', s => s.worked('people', 'medical'),
    '돌봄을 받는 쪽에서 부탁 한 가지 하기', '남의 불편을 묻던 게 익숙해요. 오늘은 가까운 사람에게 내가 어려워하는 일을 꺼내 봐요.',
    '내가 말을 고르는 사이 상대가 고개를 끄덕였어요. “그동안은 묻기도 어려웠어요.”',
    { bond: 2.1, health: 1.6, joy: 2.8 }, -5, 7),
  invitation('hands', 'tech', s => s.worked('tech', 'farm', 'food', 'transit'),
    '손에 밴 동작을 눈 감고 그려 보기', '옛 일터를 기록하는 곳에서 손동작을 담고 싶대요. 매일 하던 일 하나를 빈손으로 되짚어요.',
    '처음엔 아무 생각도 안 났어요. 한 번 손을 움직이자 그때 옆에 서 있던 사람의 말투까지 돌아왔어요.',
    { art: 2.2, tech: 1.7, joy: 2.1 }, -3, 4),
  invitation('first-signature', 'office', s => s.worked('office', 'public', 'sales', 'business', 'community'),
    '처음 책임지고 내린 결정 다시 읽기', '실무를 떠난 뒤 옛 동료가 내 이름이 적힌 첫 제안서를 보내왔어요. 그때 빠진 사람을 찾아봐요.',
    '끝까지 반대했던 동료가 마지막에 자료를 보태 줬다는 걸 떠올렸어요. 오랜만에 고맙다고 전화했어요.',
    { learning: 2.1, bond: 1.9, joy: 2 }, 2, 6),
  invitation('coda', 'stage', s => s.worked('art', 'stage', 'media'),
    '처음 내 이름이 실린 날 찾아가기', '작품에 내 이름이 실린 첫날을 기억해요. 그날 관객이었던 사람과 지금의 감상을 나눠요.',
    '나는 내가 틀린 부분만 생각났어요. 상대는 돌아가는 버스를 한 대 놓칠 만큼 좋았대요.',
    { art: 2.8, joy: 3.2 }, -3, 5),
  invitation('data', 'science', s => s.worked('science', 'sports'),
    '최고 기록 옆에 평범한 날 적기', '한창 일할 때 적은 기록에서 가장 좋았던 날과 그 전날을 찾아 나란히 펼쳐요.',
    '평범한 날 옆에 작은 글자로 “아직 안 됨”이라고 썼어요. 한 장 뒤를 아는 지금은 그 말이 참 다르게 보여요.',
    { learning: 2.4, joy: 3.6 }, -4, 1),
  invitation('maple', 'art', s => s.daonHere && s.chose('reunion') && (s.experienced('art') || s.experienced('media')),
    '다온과 비밀 지도의 뒷면 채우기', '교정에서 만나 약속을 지켰던 다온이 지도를 또 가져왔어요. 이번에는 서로의 집까지 길을 그려요.',
    '처음 그린 별표는 손때에 거의 지워졌어요. 다온이 손톱으로 별 다섯 귀퉁이를 정확히 짚었어요.',
    { art: 2.4, joy: 3.2, bond: 1.5 }, -5, 8),
  invitation('conversation', 'community', s => s.chose('repair') && s.experienced('community'),
    '그때 미안하다고 했던 날 다시 묻기', '일 때문에 미뤘던 약속을 뒤늦게 지켰어요. 이제 남의 마음을 듣는 게 조금 익숙해졌어요.',
    '다 잊었다고 할 줄 알았어요. “그 뒤에 네가 약속을 지킬 때마다 조금씩 괜찮아졌어.”',
    { bond: 2.7, joy: 2.7 }, 1, 7),
  invitation('visit-again', 'education', s => s.guided,
    '유진에게 새 방식 처음부터 배우기', '일을 가르쳐 줬던 유진이 요즘은 방법이 많이 바뀌었다고 해요. 오늘은 내가 첫 질문을 해요.',
    '설명하다가 유진이 웃었어요. “선배도 항상 제가 이걸 물어볼 때까지 기다렸죠?”',
    { learning: 2.6, bond: 2.4, joy: 1.7 }, -2, 6),
  invitation('my-pace', 'writing', s => s.age >= 72 && s.steady('writing'),
    '읽다 만 책의 결말 먼저 쓰기', '글을 써 오면서도 남의 이야기 끝을 상상하는 버릇이 남았어요. 마지막 장을 넘기기 전에 종이를 꺼내요.',
    '작가의 결말과 내 결말이 처음으로 같은 날이었어요. 다만 나는 주인공에게 하루를 더 줬어요.',
    { art: 2.1, joy: 3.5 }, -6, 0),
  invitation('again', 'sports', s => s.age >= 75 && s.steady('sports'),
    '첫 운동 기록 옆에 오늘 표정 남기기', '여러 해 운동해 온 나에게 예전 기록표가 왔어요. 숫자가 있던 칸에 그날 기분을 그려 봐요.',
    '비슷한 얼굴이 두 번 나왔어요. 처음 끝까지 해냈던 날과 아주 천천히 해 본 오늘이었어요.',
    { sport: 1.9, health: 1.7, joy: 3 }, -4, 2),
  invitation('postcard', 'writing', s => s.age >= 80 && s.practised('writing') && s.chose('primary-letter'),
    '초등학교 졸업 편지에 한 줄 보태기', '오래된 필통에 넣어 두었다던 내 편지를 친구가 사진으로 보내왔어요. 같은 크기 종이를 잘라요.',
    '삐뚤어진 글씨를 흉내 내다 그만뒀어요. 지금 내 글씨로 “아직도 그날 생각하면 웃어”라고 적었어요.',
    { joy: 4, bond: 1.8 }, -4, 8),
  invitation('guest', 'community', s => s.age >= 78 && s.steady('community'),
    '늘 맡던 일에서 하루 빠져 보기', '동네 모임을 꾸린 솜씨를 믿고 일이 계속 들어와요. 이번에는 이름표에서 내 역할을 지워요.',
    '잊은 일이 하나 있었지만 누군가 금방 해냈어요. 나는 모임이 끝나기 전에 처음으로 뜨거운 차를 마셨어요.',
    { health: 2.1, joy: 3.8 }, -7, 3),
];

// The latest pattern of choices also opens a path for someone who has never
// been employed or prefers trying many things to sticking with a single skill.
const dispositionsInLife = [
  invitation('missing', 'science', s => s.disposition === 'curious',
    '서로 다른 답이 적힌 책 두 권 대조하기', '궁금증이 생기면 그냥 넘기기 어려워요. 같은 사건을 다르게 쓴 두 저자에게 질문을 보내요.',
    '먼저 온 답은 한 줄이었어요. “그다음 해 판을 봐 주세요.” 새 책에는 정정한 사람들의 이름이 있었어요.',
    { learning: 3.3, joy: 1.6 }, 1, 1),
  invitation('sketch', 'art', s => s.disposition === 'creative',
    '창밖의 하루를 색 다섯 개로 줄이기', '작품을 만들 때마다 덧붙이는 게 즐거웠어요. 이번에는 색을 다섯 개만 남겨요.',
    '다섯 번째 색을 고르다 밤이 됐어요. 고르지 못한 색이 바로 눈앞에 나타났어요.',
    { art: 3.4, joy: 1.9 }, -4, 0),
  invitation('slowest', 'community', s => s.disposition === 'together',
    '모임에서 한마디도 못 한 사람에게 묻기', '여럿이 함께하는 걸 좋아하다 보니 혼자 먼저 일어나는 사람이 눈에 들어와요. 따로 차를 청해요.',
    '상대는 이야기할 차례를 기다리고 있었대요. 그날 제일 긴 이야기를 들었어요.',
    { bond: 2.7, joy: 1.9 }, -2, 6),
  invitation('pattern', 'tech', s => s.disposition === 'careful',
    '자꾸 불편한 물건부터 손보기', '사소한 불편을 하나씩 모아 둔 목록이 생겼어요. 제일 자주 썼던 항목부터 바꿔 봐요.',
    '손잡이 위치를 조금 내렸을 뿐인데 아침마다 걸리던 소매가 한 번도 걸리지 않았어요.',
    { tech: 2.9, learning: 1.7, joy: 1.2 }, -2, 0),
  invitation('shortest', 'transit', s => s.disposition === 'active',
    '우리 동네에서 가장 먼 골목 찾아가기', '직접 가 봐야 마음이 놓이는 편이에요. 매일 지나치는 큰길 뒤쪽 골목을 끝까지 따라가요.',
    '제일 멀리 왔다고 생각한 순간, 우리 집 베란다에 걸린 빨래가 보였어요.',
    { sport: 2.6, health: 1.6, joy: 2.3 }, -4, 1),
];

export function specialOpportunity(life, scene) {
  const { path, history = [], age } = life;
  const traits = path?.traits;
  if (!traits || !scene || scene.bonus || (scene.key && scene.key !== 'year') ||
      age < 10 || path.service?.status === 'serving' || path.militaryTraining ||
      (age >= 19 && !scene.episode) || scene.episode === 'travel-or-promise') return null;
  const seen = new Set();
  const choices = new Map();
  for (const h of history) {
    choices.set(h.choiceId, h.decisionAge);
    if (h.choiceId?.startsWith('talent-')) {
      if (age - h.decisionAge < 4) return null;
      seen.add(h.choiceId);
    }
    for (const id of h.page?.offers ?? []) {
      if (!id.startsWith('talent-')) continue;
      if (age - h.decisionAge < 4) return null;
      seen.add(id);
    }
  }
  const hobbies = new Set(Object.values(path.hobbies ?? {}).map(h => h.name));
  const currentJob = working(life);
  const previousJobs = new Set(Object.entries(path.workYears ?? {})
    .filter(([, years]) => years > 0).map(([job]) => careerField(job))
    .filter(field => field !== currentJob && grade(traits.fields[field]) >= 2));
  const state = {
    daonHere: path.people?.daon?.deceasedAt==null,
    age, job: currentJob, school: path.school, disposition: traits.disposition,
    guided: history.some(h => h.choiceId?.startsWith('guide-')),
    worked: (...keys) => keys.some(key => previousJobs.has(key)),
    hobby: (...names) => names.some(name => hobbies.has(name)),
    chose: id => choices.has(id),
    since: id => age - choices.get('talent-' + id),
    practised: key => traits.fields[key]?.count >= 2,
    experienced: key => grade(traits.fields[key]) > 0,
    mastered: key => grade(traits.fields[key]) >= 2,
    steady: key => consistent(traits.fields[key]),
  };
  const decks = [];
  if (age < 19) {
    decks.push(path.school === 'outside' ? schoolDays.filter(c => c.id === 'talent-workbench') : schoolDays);
  } else {
    decks.push(echoes, crossovers);
    if (age >= 60) decks.push(laterYears);
    if (state.job && state.mastered(state.job)) decks.push(trades);
    decks.push(privateLife, dispositionsInLife);
  }
  for (const deck of decks) {
    const available = deck.filter(c => !seen.has(c.id) && c.when(state));
    if (!available.length) continue;
    const index = Math.floor(draw([path.romanceSeed, life.generation, age, 'talent'].join('/')) * available.length);
    const { id, field, title, detail, narration, effect, stress, connection } = available[index];
    const [topic, , , mark] = fields[field];
    return pick(id, title, detail, mark, { ...effect }, {
      topic, once: true, talent: true, specialty: field, stress, connection, narration,
      continuation: deck === echoes,
    });
  }
  return null;
}
