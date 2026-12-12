import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newTraits, rememberTraits, traitBonus, traitsView, careerExpertise, careerTraitLabel, specialOpportunity } from '../public/traits.mjs';
import { CAREERS, STATS } from '../public/content.mjs';
import { newPath } from '../public/life.mjs';
import { hobbyNames } from '../public/hobbies.mjs';
import { observation } from '../public/variety.mjs';
import { addPlayer, newRoom, stateFor, selectChoice, teacherAction } from '../public/game.mjs';

const daily = { key: 'year', episode: 'ordinary', choices: [] };
function player(age = 20, career = null) {
  return {
    age, career, path: newPath(), generation: 1, history: [],
    stats: Object.fromEntries(Object.keys(STATS).map(k => [k, 40])),
  };
}
const hobby = name => ({ id: 'hobby-' + hobbyNames.indexOf(name), hobby: { name } });
const game = { ...hobby('게임 개발'), effect: { tech: 4, art: 2, money: -0.05, health: -1 } };
const rest = { id: 'rest', effect: { health: 3, joy: 2 } };
function take(life, option) {
  const notice = rememberTraits(life, option);
  life.history.push({ decisionAge: life.age, choiceId: option.id });
  life.age++;
  return notice;
}

test('특기는 한 생애에만 남고 메뉴 조회와 추가 선택으로 쌓이지 않는다', () => {
  const life = player(19, 'teacher');
  life.path.program = { kind: 'teaching', field: 'education' };
  assert.deepEqual(life.path.traits, newTraits());
  const before = structuredClone(life);
  for (let i = 0; i < 20; i++) {
    assert.deepEqual(traitsView(life), []);
    assert.equal(careerExpertise(life, 'teacher'), 0);
    assert.deepEqual(traitBonus(life, game), game);
    assert.equal(specialOpportunity(life, daily), null);
    assert.equal(rememberTraits(life, game, true), '');
  }
  assert.deepEqual(life, before);
  take(life, { id: 'study-project' });
  assert.equal(careerExpertise(life, 'teacher'), 1);
  assert.deepEqual(JSON.parse(JSON.stringify(life.path.traits)), life.path.traits);
  assert.deepEqual(newPath().traits, newTraits());
});

test('경험은 전공과 직무, 취미 실습에서 쌓이며 휴직과 은퇴 뒤에는 자동 누적되지 않는다', () => {
  for (const job of Object.keys(CAREERS)) assert.ok(careerTraitLabel(job), job);
  assert.equal(careerTraitLabel('unknown'), '');
  const life = player(26, 'seniorDeveloper');
  const awards = [];
  for (let i = 0; i < 25; i++) {
    take(life, rest);
    awards.push(careerExpertise(life, 'developer'));
  }
  assert.deepEqual([...new Set(awards)], [0, 1, 2, 3]);
  assert.equal(careerExpertise(life, 'gameDeveloper'), 3);
  assert.equal(careerExpertise(life, 'mechanic'), 0);
  assert.equal(careerExpertise(life, 'unknown'), 0);
  const credentials = structuredClone(life.path.traits);
  life.path.service = { status: 'serving' };
  life.path.program = { kind: 'teaching', field: 'education' };
  take(life, rest);
  assert.deepEqual(life.path.traits, credentials);
  life.path.service = null;
  life.path.program = null;
  life.path.retired = life.age;
  take(life, rest);
  assert.deepEqual(life.path.traits, credentials);
  take(life, hobby('피아노'));
  take(life, hobby('기타'));
  assert.equal(careerExpertise(life, 'singer'), 1);
  assert.equal(careerExpertise(life, 'teacher'), 0);
});

test('특성화 수업, 직업 이야기, 담당 업무가 관련 분야에만 연결된다', () => {
  const life = player(16);
  life.path.school = 'vocational';
  take(life, { id: 'high-first' });
  assert.equal(careerExpertise(life, 'tech'), 1);
  assert.equal(careerExpertise(life, 'teacher'), 0);
  life.age = 33;
  life.career = 'teacher';
  take(life, { id: 'work-story-1', action: { kind: 'work-story', value: { career: 'teacher' } } });
  take(life, { id: 'duty-teacher-0-a', duty: 'duty-teacher-0' });
  assert.equal(careerExpertise(life, 'teacher'), 1);
  assert.equal(careerExpertise(life, 'tech'), 1);
  assert.equal(careerExpertise(life, 'nurse'), 0);
});

test('선택으로 발견한 특기, 꾸준함, 최근 성향은 한 가지 강점의 성장만 조금 높인다', () => {
  const life = player(8);
  const original = structuredClone(game);
  assert.equal(take(life, game), '');
  life.age = 12;
  assert.match(take(life, game), /특기 발견/);
  const early = traitBonus(life, game);
  assert.match(early.traitNote, /프로그래밍/);
  assert.ok(early.effect.tech > 4 && early.effect.tech <= 4.5);
  life.age = 16;
  assert.match(take(life, game), /꾸준/);
  life.age = 20;
  take(life, game);
  const bonus = traitBonus(life, game);
  assert.ok(bonus.effect.tech > early.effect.tech && bonus.effect.tech <= 4.5);
  assert.deepEqual(bonus.effect, { ...game.effect, tech: bonus.effect.tech });
  assert.deepEqual(traitBonus(life, bonus), bonus);
  assert.deepEqual(game, original);
  assert.match(traitsView(life)[0].label, /호기심/);
  assert.deepEqual(traitBonus(life, rest), rest);
  assert.equal(traitBonus(life, { ...game, effect: { tech: -2, money: 1 } }).traitNote, undefined);
  life.stats.tech = 95.9;
  assert.equal(traitBonus(life, game).effect.tech, 4.1);
  for (let i = 0; i < 6; i++) take(life, hobby('그림'));
  assert.match(traitsView(life)[0].label, /표현/);
  assert.ok(careerExpertise(life, 'developer') > 0);
  for (const name of hobbyNames) {
    take(life, hobby(name));
    take(life, hobby(name));
  }
  const summary = traitsView(life);
  assert.equal(summary.length, 5);
  for (const row of summary) assert.ok(row.label && row.detail && Object.keys(row).length === 2);
});

test('직업과 취미가 만나는 제안은 한 번만 보이고, 건너뛴 제안은 다음 사건을 열지 않는다', () => {
  const life = player(31, 'teacher');
  life.path.hobbies = { 22: { name: '게임 개발', count: 1 } };
  const card = specialOpportunity(life, daily);
  assert.equal(card.id, 'talent-chalk-game');
  assert.deepEqual(specialOpportunity(life, daily), card);
  assert.deepEqual(traitBonus(life, card), card);
  const page = observation({ ...daily, choices: [rest, card] }, rest);
  assert.ok(page.offers.includes(card.id));
  life.history.push({ decisionAge: 31, choiceId: 'rest', page });
  life.age = 45;
  assert.equal(specialOpportunity(life, daily), null);
  life.history[0].choiceId = card.id;
  life.age = 42;
  assert.equal(specialOpportunity(life, daily), null);
  life.age = 43;
  const response = specialOpportunity(life, daily);
  assert.equal(response.id, 'talent-back-to-class');
  assert.ok(response.continuation);
  life.history.push({ decisionAge: 43, choiceId: response.id });
  life.age = 65;
  assert.equal(specialOpportunity(life, daily), null);
});

test('보이기만 한 제안도 4년간 쉬고, 의무 장면과 은퇴 후 현직 업무에는 끼어들지 않는다', () => {
  const life = player(31, 'teacher');
  life.path.hobbies = { 22: { name: '게임 개발', count: 1 } };
  life.history = [{ decisionAge: 28, choiceId: 'rest', page: { offers: ['talent-other'] } }];
  assert.equal(specialOpportunity(life, daily), null);
  life.age++;
  assert.ok(specialOpportunity(life, daily));
  assert.equal(specialOpportunity(life, { ...daily, bonus: true }), null);
  assert.equal(specialOpportunity(life, { key: 'year' }), null);
  assert.equal(specialOpportunity(life, { ...daily, episode: 'travel-or-promise' }), null);
  life.path.retired = life.age;
  assert.equal(specialOpportunity(life, daily), null);
  life.age = 75;
  take(life, { id: 'late-piano-a' });
  take(life, { id: 'late-duet-b' });
  assert.match(traitsView(life)[0].label, /음악/);
});

test('무직이어도 취미로 기회를 열고, 은퇴 뒤에는 실제 직업 경험을 돌아본다', () => {
  const life = player(64);
  life.path.hobbies = { 22: { name: '게임 개발', count: 2 } };
  take(life, game);
  take(life, game);
  assert.equal(specialOpportunity(life, daily).id, 'talent-two-endings');
  const former = player(49, 'developer');
  for (let i = 0; i < 15; i++) take(former, rest);
  former.path.retired = 64;
  assert.equal(specialOpportunity(former, daily), null);
  former.path.workYears = { developer: 15 };
  assert.equal(specialOpportunity(former, daily).id, 'talent-revisions');
});

test('실제 연간 장면에서 제안한 카드와 정산 기록이 같고 매번 조회해도 겹치지 않는다', () => {
  const room = newRoom({ name: '교실', code: 'TRAITS', seed: 'study', settings: { pace: 'personal', maxAge: 110 } });
  const { life } = addPlayer(room, { id: 'first', name: '첫째', sex: 'female', avatar: 0 });
  Object.assign(life, { age: 31, career: 'teacher' });
  life.path.hobbies = { 22: { name: '게임 개발', count: 1, at: 14, start: 14, title: '게임 만들기', topic: '창작' } };
  teacherAction(room, 'start', {}, 1000);
  const view = () => stateFor(room, 'first', 1000);
  const choose = choice => selectChoice(room, 'first', { round: view().turn.number, scene: view().me.scene.key, choice }, 1000);
  for (let i = 0; i < 10 && view().me.scene.bonus; i++) choose(view().me.scene.fallback);
  const current = () => view().me.scene.choices.filter(c => c.talent);
  const [offered] = current();
  assert.equal(offered.id, 'talent-chalk-game');
  assert.deepEqual(current(), [offered]);
  choose(offered.id);
  const last = life.history.at(-1);
  assert.ok(last.page.offers.includes(offered.id));
  assert.equal(last.choiceId, offered.id);
  assert.equal(last.line, offered.narration);
  assert.equal(life.path.traits.fields.education.count, 1);
});

// Give the eligibility check one field-rich fixture per occupation, then
// consume the visible offers without accepting them. This also catches two
// cards competing for a single ID or a stale requirement in a sequel.
test('특기 제안 85개가 모두 열리고 제목·결과·효과·상태 변화가 빠짐없이 붙는다', () => {
  const cards = new Map();
  const collect = life => {
    const offers = [];
    const h = { decisionAge: life.age - 5, choiceId: 'rest', page: { offers } };
    life.history.push(h);
    for (let count = 0; count < 100; count++) {
      const card = specialOpportunity(life, daily);
      if (!card) break;
      assert.ok(!offers.includes(card.id));
      assert.ok(card.id.startsWith('talent-') && card.once && card.talent);
      assert.ok(card.specialty && card.title && card.detail && card.narration && card.mark);
      for (const n of [card.stress, card.connection]) assert.ok(Number.isFinite(n) && Math.abs(n) <= 12);
      assert.ok(Object.keys(card.effect).length > 0);
      for (const [stat, n] of Object.entries(card.effect)) {
        assert.ok(STATS[stat] && stat !== 'money' && Number.isFinite(n) && n > 0 && n <= 5);
      }
      if (cards.has(card.id)) assert.deepEqual(cards.get(card.id), card);
      cards.set(card.id, card);
      offers.push(card.id);
    }
    life.history.pop();
  };
  const life = player(40);
  const jobs = ['teacher', 'developer', 'nurse', 'busDriver', 'lab', 'tech', 'staff', 'cook', 'caregiver',
    'care', 'civil', 'studio', 'singer', 'creator', 'athlete', 'farmer', 'sales', 'shop'];
  life.path.hobbies = hobbyNames.map(name => ({ name, count: 3 }));
  for (const label of ['writing', 'strategy', 'education', 'software', 'medical', 'transit', 'science',
    'tech', 'office', 'food', 'people', 'community', 'public', 'art', 'stage', 'media', 'sports', 'farm', 'sales', 'business']) {
    life.path.traits.fields[label] = { experience: 14, count: 3, first: 8, last: 16 };
  }
  for (const choiceId of ['class-picture', 'school-library', 'sports-team', 'class-share', 'reunion', 'repair',
    'guide-teacher', 'primary-letter']) life.history.push({ decisionAge: 10, choiceId });
  for (const disposition of ['curious', 'together', 'active', 'careful', 'creative']) {
    life.path.traits.disposition = disposition;
    collect(life);
  }
  for (const job of jobs) {
    life.career = job;
    collect(life);
  }
  life.age = 17;
  life.career = null;
  life.path.school = 'vocational';
  collect(life);
  life.age = 83;
  life.path.retired = 65;
  life.path.workYears = Object.fromEntries(jobs.map(id => [id, 11]));
  collect(life);
  for (const choiceId of cards.keys()) life.history.push({ choiceId, decisionAge: 25 });
  collect(life);
  assert.equal(cards.size, 85);
  for (const prop of ['title', 'detail', 'narration']) {
    assert.equal(new Set([...cards.values()].map(c => c[prop])).size, cards.size, prop);
  }
});
