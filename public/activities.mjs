import { CAREERS } from './content.mjs';
import { vocations } from './vocations.mjs';

// Rewards are indexed by stable story/card identifiers. Text, random draws, eligibility,
// finances and the actual application of growth belong to the original game engine.
const fixed = {
  'birth-voice': { bond: 1.5, joy: 1, connection: 4 },
  'birth-light': { learning: 1.2, art: 1.2 },
  'first-steps': { sport: 2.5, health: 2, joy: 1 },
  'first-reach': { sport: 1.5, bond: 1, connection: 4 },
  'first-word': { learning: 2.3, bond: 1.6 },
  'little-song': { art: 2.5, joy: 2 },
  'try-socks': { tech: 2.3, learning: 1 },
  'try-together': { art: 2, tech: 1.6, connection: 2 },
  'new-room': { bond: 2.8, joy: 1, connection: 3 },
  'small-drawing': { art: 2.7, tech: 1 },
  'play-store': { bond: 2.5, learning: 1.6 },
  'play-stage': { art: 2.8, tech: 1.3 },
  'name-tag': { learning: 2.7, tech: 1 },
  'school-route': { sport: 2, health: 2, connection: 2 },
  'first-desk': { bond: 3, joy: 1, connection: 4 },
  'first-class': { learning: 3, art: 1 },
  'playground-team': { sport: 3.5, health: 2, connection: 3 },
  'school-library': { learning: 3.4, art: 1.2, stress: -3 },
  'class-talk': { bond: 3.6, learning: 2, stress: 3 },
  'class-picture': { art: 3.5, tech: 1.2, joy: 1 },
  'class-display': { art: 4, tech: 1.5, joy: 1 },
  'class-guide': { bond: 3.6, learning: 2, stress: 2 },
  'class-share': { bond: 3.3, learning: 2.2, connection: 3 },
  'class-practice': { art: 3.9, tech: 1.2, stress: 4 },
  'primary-letter': { bond: 1.8, joy: 3, connection: 8 },
  'primary-drawing': { art: 4, tech: 1.4, joy: 2, stress: -3 },
  'graduation-performance': { art: 3.5, bond: 1.8, connection: 4 },
  'middle-club': { bond: 3.3, joy: 2, connection: 5 },
  'middle-notes': { learning: 4.4, stress: 3 },
  'club-show': { art: 4, bond: 1.6, stress: 2 },
  'club-plan': { learning: 3.7, bond: 2, connection: 2 },
  'high-explore': { learning: 3.8, bond: 1.2 },
  'high-workshop': { tech: 4.5, art: 1.6, joy: 1 },
  'high-friends': { bond: 3.3, art: 1.8, connection: 6 },
  'high-team': { art: 3.8, tech: 1.8, bond: 2.2, connection: 4 },
  'high-portfolio': { art: 3.4, tech: 2.3, stress: 2 },
  'military-drill': { sport: 4.1, health: 2, stress: 5 },
  'military-lead': { bond: 3.6, learning: 2, stress: 3 },
  'service-letter': { bond: 1.5, joy: 2, connection: 7, stress: -4 },
  'service-study': { learning: 4.2, stress: 6 },
  'work-more': { stress: 9, connection: -3 },
  'mentor-work': { bond: 4.1, joy: 2, connection: 4 },
  'have-child': { joy: 5, health: -3, connection: 9, stress: 7 },
  'date': { bond: 1.4, joy: 4, connection: 6 },
  'stay-friends': { bond: 1.3, joy: 1, connection: 4 },
  'make-up': { bond: 3, joy: 2, connection: 7, stress: -4 },
  'part': { joy: -3, connection: -9, stress: 5 },
  'marry': { joy: 6, connection: 10, stress: 3 },
  'keep-dating': { joy: 3, connection: 5, stress: -3 },
  'date-trip': { joy: 5, connection: 7, stress: -7 },
  'date-dinner': { joy: 4, connection: 6, stress: -4 },
  'date-walk': { joy: 2, connection: 4, stress: -4 },
  'date-alone': { joy: 1, stress: -8, connection: -2 },
  'child-sendoff': { joy: 4, bond: 1.2, connection: 8 },
  'child-note': { art: 2.4, joy: 2, connection: 6 },
  'care-visit': { joy: 4, connection: 9, stress: -5 },
  'care-record': { art: 3.8, joy: 2, connection: 5 },
  'memory-note': { art: 3.6, joy: 2, stress: -6 },
  'memory-share': { bond: 2.5, joy: 3, connection: 8 },
  'later-family': { bond: 1.8, connection: 5, stress: -3 },
  'rent-room': { joy: 3, stress: 3 },
  'lease-home': { joy: 5, stress: 4 },
  'move-home': { joy: 4, stress: 3 },
  'buy-home': { joy: 8, connection: 4, stress: 5 },
  'share-home': { joy: 2, bond: 1.5, connection: 5 },
  'fix-home': { tech: 3.6, joy: 2, stress: 3 },
  'walk': { health: 3, sport: 2.3, stress: -7 },
  'garden': { health: 2, tech: 2.6, stress: -5 },
  'craft': { tech: 3.7, art: 2, joy: 2 },
  'photo': { art: 3.6, connection: 3, joy: 2 },
  'mentor': { bond: 4, learning: 1.5, connection: 4 },
  'teach': { bond: 3.6, learning: 2, connection: 4 },
  'listen': { bond: 2, joy: 2, connection: 7 },
  'letter': { art: 2, joy: 2, connection: 7 },
  'breathe': { health: 2, joy: 1, stress: -10 },
  'visit': { joy: 4, connection: 8, stress: -4 },
  'shift': { stress: 7, connection: -2 },
  'deadline': { learning: 2.2, stress: 8, connection: -2 },
  'routine': { sport: 3.6, health: 2, stress: -4 },
  'together': { joy: 4, connection: 7, stress: -5 },
  'lead': { bond: 2, stress: 10, connection: -4 },
  'weekend-b': { joy: 4, connection: 7, stress: -5 },
  'roommate-a': { tech: 2.4, joy: 3, connection: 5 },
  'roommate-b': { sport: 1.4, stress: 4, connection: 3 },
  'sound-a': { tech: 3.7, stress: 5 },
  'sound-b': { tech: 3.5, art: 2.4, stress: 3 },
  'study-a': { learning: 4.3, bond: 2, stress: 3 },
  'study-b': { art: 3.8, connection: 4, joy: 1 },
  'park-a': { sport: 3.8, health: 2, stress: -4 },
  'park-b': { tech: 2, bond: 1.4, stress: 5 },
  'map-b': { bond: 3, learning: 1.8, stress: 4 },
  'club-a': { tech: 4.1, art: 1.6, connection: 3 },
  'club-b': { art: 3.4, tech: 2.1, stress: 5 },
  'plant-b': { tech: 2.8, bond: 2.2, connection: 3 },
  'team-a': { bond: 4, learning: 2, stress: 2 },
  'team-b': { sport: 3.7, health: 2, connection: 5 },
  'race-a': { sport: 2.5, health: 2, connection: 3 },
  'repair-a': { tech: 4.5, learning: 1.5, stress: 3 },
  'gather': { bond: 2, joy: 4, connection: 8 },
  'master': { art: 5, joy: 5, connection: 3 },
  'wisdom': { bond: 4.5, learning: 2, connection: 6, stress: 3 },
  'fund': { joy: 5, connection: 8 },
  'retire': { joy: 4, stress: -10 },
  'coach-transition': { sport: 2, bond: 3, joy: 4 },
  'desk': { art: 2, tech: 1.6, connection: 4 },
  'map': { connection: 7, joy: 3, stress: -4 },
  'reunion': { connection: 10, joy: 5, stress: -5 },
  'away-team': { bond: 2, connection: -9, stress: 9 },
  'kept-promise': { joy: 4, connection: 8, stress: -4 },
  'repair': { bond: 2, connection: 8, stress: -3 },
  'return-team': { bond: 2.4, connection: 3, stress: 5 },
  'time-trip': { joy: 5, connection: 7, stress: -7 },
  'time-free': { joy: 2, connection: 4, stress: -4 },
  'time-alone': { joy: 3, connection: -3, stress: -9 },
  'echo-gift-tech-a': { tech: 3.6, bond: 1.6, connection: 4 },
  'echo-gift-tech-b': { tech: 1.6, joy: 4, connection: 6 },
  'echo-gift-sport-a': { joy: 4, connection: 6, stress: -4 },
  'echo-gift-sport-b': { sport: 3.3, health: 2, connection: 5 },
  'gift-tech': { tech: 2.4, bond: 3.7, connection: 5, stress: 3 },
  'gift-sport': { sport: 3.8, health: 2, connection: 5, stress: 3 },
  'gift-health': { sport: 3.5, joy: 4, connection: 4, stress: 3 },
  'gift-joy': { art: 4, tech: 2, connection: 4, stress: 4 },
  'work-story-class-partners': { bond: 4, learning: 2, stress: 4 },
  'work-story-class-festival': { art: 3.8, bond: 2, joy: 3 },
  'work-story-class-reading': { bond: 3.6, joy: 2, connection: 5 },
  'work-story-class-led': { bond: 3.5, joy: 2, connection: 5 },
  'work-story-class-guide': { learning: 4.1, bond: 1.8, stress: 4 },
  'work-story-chip-demo': { tech: 3.7, bond: 2, stress: 4 },
  'work-story-chip-reveal': { tech: 3.7, joy: 4, connection: 3 },
  'youth-voice': { art: 3.8, bond: 1.8, connection: 3 },
  'youth-broadcast': { art: 1.8, joy: 3, connection: 2 },
  'youth-quiet': { joy: 2, connection: 4, stress: -4 },
  'youth-cheer': { joy: 2, connection: 5, stress: -4 },
  'youth-distanceguide': { sport: 2.1, bond: 2.7, connection: 3 },
  'youth-readaloud': { bond: 3.3, learning: 2, joy: 1 },
  'life-ink': { learning: 3.6, joy: 2, stress: -4 },
  'life-break': { bond: 1.8, joy: 2, connection: 5, stress: -3 },
  'life-restday': { joy: 2, connection: 6, stress: 4 },
  'life-soup': { tech: 1.6, connection: 5, stress: 3 },
  'life-ward': { connection: 7, stress: 4, joy: 1 },
  'life-wonder': { learning: 2.5, joy: 2, connection: 4 },
  'life-tentvote': { learning: 2.6, sport: 1.2, connection: 3 },
  'life-climb': { sport: 2, art: 2.4, stress: -4 },
  'life-walkmap': { sport: 1.6, learning: 2.4, stress: -4 },
  'life-ridge': { sport: 3.1, bond: 2, connection: 4 },
  'life-tutor': { tech: 2.5, bond: 3, connection: 4, stress: 3 },
  'life-kettle': { learning: 1.5, joy: 2, stress: -3 },
  'life-swap': { tech: 1.8, joy: 2, connection: 5 },
  'late-hem-b': { tech: 2.4, bond: 3.5, connection: 5 },
  'late-wool-b': { tech: 1.5, joy: 3, connection: 6 },
  'late-ladle-b': { tech: 2.4, bond: 3.1, connection: 5 },
  'late-dig-a': { art: 3.6, tech: 1.8, joy: 2 },
  'late-orchard-a': { tech: 2.8, joy: 4, stress: 3 },
  'late-forest-b': { learning: 3.5, sport: 1.6, stress: -3 },
  'late-downsizing-b': { tech: 2.3, art: 2.5, joy: 2 },
  'late-spare-a': { art: 3.6, tech: 1.8, joy: 3 },
  'late-ticket-a': { health: 3, joy: 4, stress: -6 },
  'late-curtain-b': { art: 2.8, tech: 1.7, joy: 2 },
  'late-housemates-a': { sport: 1.5, health: 1, connection: 5, stress: -4 },
  'late-movein-a': { sport: 2.6, health: 2, connection: 6 },
  'late-errand-a': { sport: 1.2, connection: 6, stress: 3 },
  'late-piano-a': { art: 4.2, tech: 1.8, stress: 2 },
  'late-piano-b': { art: 2.8, joy: 4, stress: -4 },
  'late-duet-b': { art: 3.6, bond: 1.5, connection: 5 },
  'late-frog-b': { tech: 2.5, art: 2.3, joy: 2 },
  'late-manual-a': { learning: 2.6, stress: 6 },
  'late-check-b': { tech: 1.8, joy: 2, connection: 5 },
  'late-soup-a': { connection: 6, stress: 4 },
  'late-doze-a': { joy: 2, connection: 5, stress: -3 },
  'late-bell-b': { joy: 2, connection: 6 },
  'late-math-b': { art: 3.8, learning: 1.8, connection: 4 },
  'late-language-b': { art: 2.8, bond: 2.2, connection: 3 },
  'late-wind-b': { tech: 2.8, bond: 2.4, connection: 5 },
  'late-relay-b': { learning: 2, joy: 3, connection: 3 },
  'late-class-a': { tech: 3.5, art: 1.8, connection: 4 },
  'late-class-b': { tech: 2.5, bond: 2.2, connection: 5 },
  'late-dawn-a': { art: 2.4, joy: 2, connection: 4 },
  'late-trail-b': { art: 2.5, learning: 2, joy: 1 },
  'work-story-class-books': { tech: 2.8, bond: 1.5, joy: 2 },
  'duty-idol-1-b': { art: 3.8, sport: 2.4, stress: 4 },
  'duty-idol-3-a': { tech: 3.7, art: 2.2, stress: 4 },
  'duty-developer-3-a': { tech: 4.6, art: 1.8, stress: 4 },
  'duty-dentist-2-a': { tech: 3.3, learning: 2, stress: 4 },
  'duty-cook-1-a': { tech: 3.1, art: 2.4, joy: 2 },
  'duty-accountant-2-a': { learning: 3.4, stress: 3 },
  'duty-athlete-1-b': { sport: 4.7, health: 2, stress: 4 },
  'duty-coach-4-a': { sport: 3.3, joy: 4, connection: 6 },
  'work-story-chip-test': { learning: 4.5, tech: 1.8, stress: 5 },
  'work-story-chip-retest': { tech: 4.6, learning: 2, stress: 6 },
  'work-story-chip-stable': { tech: 4.8, joy: 3, stress: 4 },
  'work-story-chip-efficient': { learning: 3.8, tech: 2.5, joy: 3 },
};
const childAlternatives = [
  { health: 2, connection: 3, stress: -4 },
  { sport: 1.5, tech: 1.4, joy: 1 },
  { learning: 1.5, art: 1.5, stress: -3 },
  { bond: 1, joy: 1, connection: 4 },
  { joy: 2, connection: 4, stress: -5 },
  { sport: 2.6, health: 2, connection: 3 },
  { sport: 2, joy: 3, connection: 3 },
];
const highSchool = ['high-first', 'high-project', 'high-applications'];
const curriculum = {
  general: [
    { learning: 4.1, stress: 4 }, { learning: 4.6, stress: 5 }, { learning: 4.3, stress: 3 },
  ],
  science: [
    { learning: 4.8, art: 1.6, stress: 4 }, { learning: 5.1, tech: 2.1, stress: 6 }, { learning: 4.8, bond: 2.4, stress: 5 },
  ],
  gifted: [
    { learning: 5.3, art: 1.4, stress: 5 }, { learning: 5.5, tech: 2.3, stress: 6 }, { learning: 5.2, bond: 2.2, stress: 6 },
  ],
  vocational: [
    { tech: 4.7, learning: 2, stress: 3 }, { tech: 5, art: 1.6, stress: 5 }, { tech: 4.8, bond: 2, stress: 4 },
  ],
  arts: [
    { art: 4.6, learning: 1.5, stress: 3 }, { art: 4.8, tech: 2, stress: 5 }, { art: 5, joy: 3, stress: 5 },
  ],
};

function schoolReward(life, id) {
  const year = highSchool.indexOf(id);
  if (year >= 0) return (curriculum[life.path?.school] ?? curriculum.general)[year];
  if (id === 'outside-portfolio') return [
    { tech: 4, art: 2 }, { tech: 3.8, bond: 2.3 }, { art: 3.4, tech: 2.4 },
  ][life.age - 16];
  if (id === 'outside-learn') return [
    { learning: 4.1, stress: -2 }, { learning: 4.2, connection: 4 }, { bond: 3, learning: 2.4, connection: 3 },
  ][life.age - 16];
  if (id === 'sports-team') {
    const sport = life.path?.sportYears ? 5 : 4.5;
    switch (life.age) {
      case 11: return { sport, health: 2, connection: 3, stress: 2 };
      case 13: return { sport, bond: 1.5, connection: 4, stress: 2 };
      case 15: return { sport, health: 2, stress: 5 };
      case 17: return { sport, connection: 4, stress: 4 };
      default: return { sport, health: 2, connection: 3, stress: 6 };
    }
  }
}

// Track number, main skill and complementary skill correspond to hobbies.mjs.
// Each stage represents a particular action. Making a piece alone, organising a
// group, and passing it on have different effects even within a single hobby.
const hobbyTracks = [
  ['art', 'tech',     'practice pair stage stage organise teach reunion gift'], // 기타
  ['art', 'tech',     'relax practice pair stage create design stage gift'], // 피아노
  ['art', 'bond',     'practice pair contest stage organise teach reunion gift'], // 노래
  ['art', 'learning', 'relax create share create stage teach create gift'], // 작곡
  ['art', 'tech',     'create relax contest create pair teach relax stage'], // 그림
  ['art', 'tech',     'detail practice share relax create teach relax gift'], // 사진
  ['tech','art',      'practice create share stage pair teach relax gift'], // 공예
  ['tech','art',      'create practice detail design create teach relax create'], // 도예
  ['sport','health',  'practice pair contest organise organise teach reunion gift'], // 축구
  ['sport','health',  'relax practice contest practice organise teach reunion gift'], // 수영
  ['sport','health',  'practice detail pair contest organise pair relax stage'], // 달리기
  ['sport','health',  'relax detail pair relax organise teach relax gift'], // 등산
  ['learning','art',  'relax design organise stage organise teach relax gift'], // 독서
  ['learning','art',  'practice relax create stage pair teach stage gift'], // 역사
  ['learning','tech', 'relax detail stage relax organise teach practice gift'], // 과학
  ['bond','learning', 'practice relax pair teach organise teach reunion create'], // 외국어
  ['tech','art',      'relax practice share pair organise teach reunion gift'], // 요리
  ['tech','learning', 'relax practice share create pair teach reunion gift'], // 원예
  ['bond','learning', 'learn learn pair learn organise teach learn gift'], // 여행
  ['tech','learning', 'pair detail relax relax organise teach relax gift'], // 낚시
  ['art','learning',  'practice create share contest create teach create gift'], // 글쓰기
  ['art','tech',      'practice detail pair contest create teach reunion gift'], // 영상 제작
  ['tech','art',      'design practice pair stage pair teach relax share'], // 게임 개발
  ['learning','bond', 'practice detail pair contest organise teach reunion gift'], // 바둑
].map(([skill, side, stages]) => ({ skill, side, stages: stages.split(' ') }));

function hobbyReward({age}, {index, step}) {
  const { skill, side, stages } = hobbyTracks[index];
  const value = age < 13 ? 3.3 : age < 19 ? 4 : 3.8;
  const practice = { [skill]: value, [side]: side === 'health' ? 2 : 1.4 };
  switch (stages[step]) {
    case 'practice': return { ...practice, joy: 2, stress: -3 };
    case 'relax': return { ...practice, joy: 2, stress: -6 };
    case 'detail': return { [skill]: 2.6, [side === 'health' ? 'learning' : side]: 2.4, stress: -2 };
    case 'learn': return { learning: 3, joy: 3, stress: -4 };
    case 'create': return { ...practice, joy: 3 };
    case 'design': return { [skill]: 2.5, [side]: 2.5, joy: 2 };
    case 'contest': return { [skill]: value + .5, joy: 3, stress: 5 };
    case 'stage': return { [skill]: value, joy: 3, connection: 3, stress: 3 };
    case 'pair': return { [skill]: value, joy: 2, connection: 5 };
    case 'share': return { [skill]: 2.8, joy: 3, connection: 6 };
    case 'organise': return { ...pair('bond', skill, 3.5, 2), connection: 5, stress: 3 };
    case 'teach': return { ...pair('bond', skill, 3.2, 2.5), connection: 6 };
    case 'reunion': return { [skill]: 2.5, joy: 5, connection: 8, stress: -4 };
    case 'gift': return { [skill]: 1.8, joy: 4, connection: 8 };
  }
}

// Ordered as in each degree's list of practical assignments. A student changes
// what they practise from one year to the next even while pursuing one degree.
const placements = {
  teaching: ['learning','art','tech','bond'],
  medicine: ['bond','art','tech','bond','learning','bond'],
  nursing: ['learning','bond','bond','art'],
  pharmacy: ['learning','tech','learning','art','bond','bond'],
  dentistry: ['tech','art','learning','art','bond','bond'],
  physicalTherapy: ['art','learning','sport','tech'],
  graduate: ['bond','bond'], academy: ['tech','sport','bond','art'],
  academy3: ['bond','art'], college: ['tech','bond'], training: ['tech'], caregiving: ['bond'],
};
function practicum(program) {
  const { kind, remaining, field } = program ?? {};
  const specialty = {
    art: 'art', media: 'art', tech: 'tech', science: 'learning', biology: 'learning',
    sports: 'sport', people: 'bond', medical: 'learning', education: 'bond',
    public: 'bond', office: 'learning', sales: 'bond', food: 'tech', farm: 'tech', business: 'bond',
  }[field] ?? 'learning';
  const steps = placements[kind] ?? [specialty, specialty, 'bond', 'art'];
  const skill = steps.at(-remaining) ?? steps[0];
  if (kind === 'university' && remaining === 3) return { ...pair(skill,'learning',3.8,1.8), connection: 4 };
  return { [skill]: remaining === 1 ? 4.5 : 4.2, [skill === 'learning' ? 'bond' : 'learning']: 2, stress: 3 };
}

function coursework(program) {
  if (!program || program.remaining === 1) return { learning: 5, stress: 6 };
  const years = placements[program.kind]?.length ?? 4;
  switch (years - program.remaining) {
    case 0: return { learning: 4.6, stress: 4 };
    case 1: return { learning: 4.2, bond: 1.8, connection: 3, stress: 3 };
    case 2: return { learning: 5, stress: 5 };
    case 3: return { learning: 4.8, art: 1.6, stress: 4 };
    default: return { learning: 5, tech: 1.8, stress: 5 };
  }
}

// Occupation supplies context, while the player's approach picks the main reward.
// E.g. a developer can debug, talk to users, prototype, or take an extra shift.
const pair = (primary, secondary, main = 3.8, side = 1.8) =>
  primary === secondary ? { [primary]: main + .5 } : { [primary]: main, [secondary]: side };

function responsibility(card, career, level, side) {
  const skill = CAREERS[career]?.payStat ?? 'learning';
  const original = vocations[career]?.[level]?.choices[side]?.effect;
  const { effect, mark, id } = card;
  const advanced = level >= 3;
  let reward = fixed[id];
  if (!reward) switch (mark) {
    case 'book': {
      const practical = skill === 'tech' || skill === 'sport';
      reward = { ...pair(practical ? skill : 'learning', practical ? 'learning' : skill, advanced ? 4 : 3.6),
        stress: effect.health < 0 ? 5 : 3 };
      break;
    }
    case 'link':
      reward = { bond: advanced ? 4.3 : 3.5, connection: advanced ? 5 : 3 };
      if (effect.joy) reward.joy = effect.joy;
      break;
    case 'spark':
      reward = { ...pair('art', skill, advanced ? 4.3 : 3.7), stress: advanced ? 4 : 2 };
      if (effect.joy) reward.joy = effect.joy;
      break;
    case 'coin':
      reward = { [skill]: advanced ? 2.4 : 1.7, stress: advanced ? 8 : 6, connection: -3 };
      break;
    case 'heart':
      reward = restingDuties.has(id)
        ? { health: 3, joy: 2, stress: -9 }
        : { health: 2, sport: skill === 'sport' ? 3.6 : 1.9, stress: -4 };
      break;
    case 'sun':
      reward = { joy: advanced ? 5 : 4, stress: -6, connection: advanced ? 6 : 3 };
      break;
    case 'settings':
      reward = { ...pair(skill, 'tech', 3.5), joy: 2 };
      break;
    default: return null;
  }
  // assignment() may have added personal bonuses for earlier practice or mentoring.
  // Compare to the original profile so that each bonus still applies exactly once.
  reward = { ...reward };
  if (original) for (const key of ['learning', 'bond']) {
    const extra = (effect[key] ?? 0) - (original[key] ?? 0);
    if (extra > 0) reward[key] = (reward[key] ?? 0) + extra;
  }
  return reward;
}

const restingDuties = new Set([
  'duty-firefighter-0-b', 'duty-dentist-3-a', 'duty-idol-2-b', 'duty-fitnessTrainer-2-b',
]);

// These episodes are chosen by the place where someone worked. Retired police
// officers and civil servants, for instance, both receive the town hall project.
const retirementProjects = {
  education: [{ learning: 2.5, joy: 3, connection: 6 }, { art: 3.6, connection: 5, joy: 2 }],
  medical: [{ learning: 2.5, bond: 3.2, connection: 4 }, { art: 3.7, learning: 2, joy: 2 }],
  tech: [{ tech: 4.2, joy: 2, stress: 2 }, { tech: 2.6, bond: 2, connection: 4 }],
  software: [{ tech: 4.3, learning: 1.6, stress: 3 }, { art: 3, tech: 2.4, joy: 2 }],
  farm: [{ tech: 3.6, learning: 2, joy: 1 }, { tech: 2.3, bond: 3.5, connection: 5 }],
  food: [{ tech: 3.7, learning: 2, joy: 2 }, { art: 3.3, tech: 2.4, joy: 3 }],
  office: [{ learning: 3.8, stress: 2 }, { tech: 2.6, learning: 2.4, joy: 2 }],
  public: [{ tech: 2.3, art: 2.1, connection: 5 }, { bond: 4, joy: 2, connection: 5 }],
  media: [{ art: 3.7, joy: 3, connection: 6 }, { tech: 2.2, bond: 3.3, connection: 4 }],
  art: [{ art: 4, tech: 1.6, stress: -3 }, { art: 3.2, bond: 1.8, connection: 6 }],
  sports: [{ sport: 3.3, bond: 2.3, connection: 4 }, { bond: 3.7, sport: 1.6, stress: 2 }],
  science: [{ tech: 2.4, learning: 3.3, connection: 4 }, { learning: 3.5, bond: 1.8, joy: 2 }],
  people: [{ bond: 3.2, connection: 6, joy: 3 }, { bond: 2, connection: 8, stress: -3 }],
  sales: [{ bond: 3.7, connection: 4, stress: 3 }, { art: 3.1, joy: 3, connection: 6 }],
};

function careerReward(life, card) {
  const { id } = card;
  const duty = /^duty-(\w+)-(\d+)-([ab])$/.exec(id);
  if (duty) return responsibility(card, duty[1], Number(duty[2]), duty[3] === 'a' ? 0 : 1);
  const project = /^project-(\w+)(-return)?-([ab])$/.exec(id);
  const guide = /^guide-(\w+)(?:-(next|book))?$/.exec(id);
  const career = project?.[1] ?? guide?.[1] ?? card.action?.value?.career ?? life.career;
  const skill = CAREERS[career]?.payStat ?? 'learning';
  if (id === 'work-learn') return { ...pair(skill, 'bond', 4), stress: 3 };
  if (guide) {
    if (guide[2] === 'book') return { ...pair('art', skill, 3.5), connection: 4 };
    if (guide[2] === 'next') return { bond: 2, connection: 6, stress: -5 };
    return { ...pair('bond', skill, 4), connection: 4, stress: 3 };
  }
  if (project) {
    const first = project[3] === 'a';
    if (project[2]) {
      const subject = skill === 'tech' || skill === 'art' ? skill : 'learning';
      if (first) return card.mark === 'book'
        ? { [subject]: 3.8, joy: 2, connection: 3 }
        : { bond: 3.6, connection: 6, stress: -2 };
      return card.mark === 'spark'
        ? { ...pair('art', subject), joy: 3 }
        : { bond: 3.1, joy: 3, connection: 5 };
    }
    const field = career === 'developer' ? 'software' : career === 'cleaner' ? 'people' : CAREERS[career]?.field;
    const episode = retirementProjects[field === 'biology' ? 'science' : field] ?? retirementProjects.sales;
    return episode[first ? 0 : 1];
  }
  if (card.action?.kind !== 'work-story') return;
  const team = id.endsWith('-team');
  if (id.includes('-share-')) return team
    ? { bond: 3.7, joy: 3, connection: 6 }
    : { ...pair('bond', skill, 4.3), connection: 3, stress: 3 };
  if (id.includes('-finish-')) return team
    ? { ...pair('art', 'bond', 3.5, 2.5), joy: 3, connection: 4 }
    : { ...pair(skill, 'learning', 4.1), stress: 6 };
  return team ? { ...pair('bond', skill, 3.4), connection: 4 }
    : { [skill]: 4.5, joy: 1, stress: 5 };
}

// Stable invitation IDs disambiguate activities with similar old stat templates.
// A swim and cheering from the stands are both tagged 운동 but teach different skills.
const ids = (prefix, list) => list.trim().split(/\s+/).map(key => prefix + key);
const physical = new Set([
  ...ids('youth-', 'puddle snowprint balance firstrun jump relay distance runclub scrimmage earlybus mapwalk'),
  ...ids('life-', 'peak wheel pool soundwalk ball ride team swim skate chairball kite bridge raceday dance hill stairs base teamplay danceclass marathon'),
  ...ids('late-', 'lane-a lane-b relay-a ticket-b trail-a tandem-a tandem-b dawn-b picnic-a'),
  'flag-a', 'playground-a', 'lake-b', 'echo-gift-health-a',
]);
const handsOn = new Set([
  ...ids('youth-', 'toybus tunnel sprout busfare milk snowman locker rainband paper archive oldcook subtitles theatre cooking'),
  ...ids('life-', 'pan curtain lunch stitch invite repaircafe clayprint cloth clip screen plants swap paint green stall toy sewing film herb farm repair recipe anniversary help reverse rescue maker fabric gate pot lamp backstage'),
  ...ids('late-', 'counter-a port-b bark-b sewing-a sewing-b hem-a umbrella-a grand-a grand-b treasure-b clips-a coach-b palette-b answer-b wool-a picnic-b table-b'),
  'seed-a', 'sprouts-a', 'harvest-b', 'bike-a', 'bike-b', 'sky-b', 'pottery-a', 'pottery-b',
  'clay-a', 'recipe-b', 'kite-b', 'ocean-a', 'clock-a', 'boat-a', 'boat-b', 'fruit-a',
  'fruit-b', 'chip-museum-a', 'flat-a', 'flat-b', 'photo-booth-a', 'dinner-b',
]);
const communication = new Set([
  ...ids('youth-', 'namegame busguide interview mentoring booktalk'),
  ...ids('life-', 'noise club council pitch interview mentor apology limit report wage handover shiftplan credit charge theatre album familyplay divide question moneytalk museumguide'),
  ...ids('late-', 'language-a math-a nickname-a nickname-b dream-a dream-b'),
  'playground-b', 'press-a', 'pupil-b', 'school-books-a', 'school-team-b', 'pavilion-a', 'duty-memory-b',
]);
const relax = new Set([
  ...ids('life-', 'bath nophone sleep leave week clock kit pause habit trial'),
  'care', 'idle', 'idol-farewell-rest',
]);
const restorative = new Set([
  'youth-lunch', 'youth-deadline', 'life-shoes', 'life-clocktwo', 'late-shift-b', 'late-partner-b',
  'late-lunch-b', 'late-absence-b', 'late-twilight-b',
]);
const closeTopics = new Set(['관계','친구','가족','우정','연애','부부','육아','돌봄','이웃']);
const closeFriends = new Set([
  'welcome', 'give', 'train-b', 'postcard-a', 'child-a', 'child-b',
  'couple-a', 'couple-b', 'trip-a', 'photo-booth-b', 'reply-b', 'hobby-memory-b',
]);
const skilledProjects = new Set([1,4,6,7,8,12,15,17,18,19,22,23]);

function weekendReward(id) {
  if (id.startsWith('share-time-project-')) return { bond: 2.2, joy: 3, connection: 7 };
  if (id.startsWith('time-project-')) {
    const practical = skilledProjects.has(Number(id.slice('time-project-'.length)));
    return { [practical ? 'tech' : 'art']: 3.1, joy: 3, connection: 5 };
  }
}

function ordinaryReward({id, topic, effect: old = {}}) {
  const { health = 0, joy = 0, bond = 0, learning = 0, art = 0 } = old;
  const social = closeTopics.has(topic) || closeFriends.has(id);
  const effort = health < 0 ? Math.min(10, -health * 2 + 2) : 0;
  if (physical.has(id)) {
    const light = ['youth-earlybus', 'youth-mapwalk', 'life-soundwalk', 'life-bridge', 'life-kite', 'late-dawn-b', 'late-picnic-a'].includes(id);
    const reward = { sport: light ? 1.9 : health >= 4 ? 4.2 : 3.2, health: light ? 1 : 2 };
    if (social || bond > 0) reward.connection = 4;
    else reward.joy = joy || 2;
    reward.stress = effort || (light ? -5 : -3);
    return reward;
  }
  if (handsOn.has(id)) {
    const reward = { tech: id.startsWith('youth-') ? 3.4 : 3.9 };
    if (art > 0 || topic === '공예') reward.art = 1.8;
    else if (learning > 0) reward.learning = 1.6;
    if (social || bond > 0) reward.connection = bond >= 3 ? 5 : 3;
    else if (joy > 0) reward.joy = Math.min(joy, 3);
    if (effort || !joy) reward.stress = effort || 2;
    else if (topic === '원예' || topic === '취미') reward.stress = -3;
    return reward;
  }
  if (communication.has(id) || ['갈등','자치','언어'].includes(topic)) {
    const reward = { bond: Math.min(4.5, Math.max(3.2, bond)) };
    if (art || learning) reward[art > learning ? 'art' : 'learning'] = 1.8;
    if (joy && !learning && !art) reward.joy = joy;
    reward.connection = social ? 5 : 2;
    if (effort || topic === '갈등') reward.stress = effort || 4;
    return reward;
  }
  if (relax.has(id) || topic === '휴식') {
    return { ...(health > 0 && { health }), joy: joy || 2, stress: health >= 3 ? -10 : -7 };
  }

  // Preserve the author's secondary stats for the remaining invitations. A lost
  // promise costs closeness, never the ability to communicate. Fatigue is transient.
  const result = { ...old };
  if (health < 0) {
    delete result.health;
    result.stress = effort;
  } else if (health > 0) {
    if (!restorative.has(id)) delete result.health;
    result.stress = health > 2 ? -7 : -4;
  }
  if (bond < 0) {
    delete result.bond;
    result.connection = Math.max(-12, 3 * bond);
  } else if (social) {
    result.connection = Math.min(9, 3 + bond);
    if (bond >= 3) result.bond = 1.5;
    else delete result.bond;
  } else if (bond >= 2) {
    result.connection = Math.min(5, bond);
    result.bond = Math.min(4.5, +(bond * .8).toFixed(1));
  }
  if (learning >= 4 || art >= 4) {
    if (learning > 5) result.learning = 5;
    if (art > 5) result.art = 5;
    if (!result.stress && !joy) result.stress = 3;
  } else if (joy >= 3 && !result.stress) result.stress = -4;
  return result;
}

function chooseReward(life, card) {
  const { id, hobby, action, effect = {} } = card;
  if (!id || card.talent || ['care','investment','saving'].includes(action?.kind) ||
      /^(support-|save-|savings-|invest-|health-)/.test(id) || preserved.has(id)) return effect;
  if (id === 'rest') {
    if (action || !Object.keys(effect).length) return effect;
    if (childAlternatives[life.age]) return childAlternatives[life.age];
    if (life.age === 17 && life.path?.school !== 'outside') return { ...effect, sport: 2, stress: -7 };
    if ([8,9,10,14,18].includes(life.age) && life.path?.school !== 'outside') return { ...effect, connection: 3, stress: -6 };
    return { ...effect, stress: -10 };
  }
  if (hobby && hobbyTracks[hobby.index]?.stages[hobby.step]) return hobbyReward(life, hobby);
  if (id === 'study-project') return coursework(life.path?.program);
  if (id === 'study-experience') return practicum(life.path?.program);
  if (!card.duty && Object.hasOwn(fixed, id)) return fixed[id];
  return schoolReward(life, id) ?? careerReward(life, card) ?? weekendReward(id) ?? ordinaryReward(card);
}

const preserved = new Set(['idol-audition', 'age-health', 'age-comfort', 'clinic', 'operation', 'clinic-care']);

export function activity(life, option) {
  const { stress = 0, connection = 0, ...effect } = chooseReward(life, option);
  if (Object.hasOwn(option.effect ?? {}, 'money')) effect.money = option.effect.money;
  return { ...option, effect, stress: option.stress ?? stress, connection: option.connection ?? connection };
}
