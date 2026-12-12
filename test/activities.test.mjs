import test from 'node:test';
import assert from 'node:assert/strict';
import { activity } from '../public/activities.mjs';
import { chapterScene } from '../public/chapters.mjs';
import { schoolEvents } from '../public/school-events.mjs';
import { adultEvents } from '../public/adult-events.mjs';
import { seniorEvents } from '../public/senior-events.mjs';
import { CAREERS, STATS } from '../public/content.mjs';
import { vocations } from '../public/vocations.mjs';
import { hobbyOptions, pursue } from '../public/hobbies.mjs';
import { annualScene, newPath } from '../public/life.mjs';
import { recordWorkStory, workStory } from '../public/work-stories.mjs';
import { ABILITIES, roundScore } from '../public/units.mjs';
import { pacedEffect } from '../public/wellbeing.mjs';
import { priceChoice } from '../public/economy.mjs';

function person(age = 0) {
  return { age, generation: 1, path: newPath('female'), career: null, history: [],
    stats: { health: 72, joy: 55, learning: 8, art: 7, tech: 6, bond: 10, sport: 8, money: 1.2 } };
}

function verify(life, raw) {
  const snapshot = structuredClone(raw);
  const priced = priceChoice(life, raw);
  const before = structuredClone(priced);
  const option = activity(life, priced);
  assert.deepEqual(raw, snapshot, raw.id);
  assert.deepEqual(priced, before, raw.id);
  assert.notEqual(option, priced);
  assert.notEqual(option.effect, priced.effect);
  assert.equal(option.id, raw.id);
  assert.equal(option.effect.money, priced.effect.money, raw.id);
  assert.equal(Object.hasOwn(option.effect, 'money'), Object.hasOwn(priced.effect, 'money'));
  assert.deepEqual(activity(life, { ...priced, title: '바뀐 대사' }), { ...option, title: '바뀐 대사' });
  for (const n of [option.stress, option.connection]) assert.ok(Number.isFinite(n) && Math.abs(n) <= 12, raw.id);
  for (const [key, amount] of Object.entries(option.effect)) {
    assert.ok(Object.hasOwn(STATS, key) && Number.isFinite(amount), raw.id);
    if (ABILITIES.includes(key)) assert.ok(amount >= 0 && amount <= 6, raw.id);
    if (key !== 'money') assert.equal(roundScore(amount), amount, raw.id);
  }
  return option;
}

function rewards(card) {
  return { effect: card.effect, stress: card.stress, connection: card.connection };
}

test('학교와 일상의 초대, 노후 두 갈래의 가격·문구 독립성 및 능력치 범위', () => {
  for (const raw of [...schoolEvents, ...adultEvents]) verify(person(raw.min), raw);
  for (const scene of seniorEvents) {
    const pair = scene.choices.map((choice, i) => verify(person(scene.min),
      { ...choice, topic: scene.topic, id: scene.id + (i ? '-b' : '-a') }));
    assert.notDeepEqual(rewards(pair[0]), rewards(pair[1]), scene.id);
  }
});

test('모든 직업의 업무 두 갈래와 2년 프로젝트는 접근 방식에 따라 달라진다', () => {
  for (const [career, scenes] of Object.entries(vocations)) {
    const life = person(32);
    life.career = career;
    life.path.workYears[career] = 1;
    const firstYear = activity(life, { id: 'work-learn', effect: { learning: 5, bond: 2 } });
    assert.ok(firstYear.effect[CAREERS[career].payStat] > 0, career);
    for (const [index, scene] of scenes.entries()) {
      const duty = 'duty-' + career + '-' + index;
      const choices = scene.choices.map((c,i) => verify(life, { ...c, duty, id: duty + (i ? '-b' : '-a') }));
      assert.notDeepEqual(rewards(choices[0]), rewards(choices[1]), duty);
    }
    const start = workStory(life);
    assert.ok(start, career);
    const openings = start.choices.map(c => verify(life, c));
    assert.notDeepEqual(rewards(openings[0]), rewards(openings[1]), career);
    for (const option of openings) {
      const later = structuredClone(life);
      recordWorkStory(later.path, later.age, option.action.value, option.mark);
      later.age += option.action.value.years;
      const final = workStory(later).choices.map(c => verify(later,c));
      assert.notDeepEqual(rewards(final[0]), rewards(final[1]), option.id);
    }
  }
});

test('은퇴한 60개 직업의 초대와 양쪽 후속 사건이 당시 맡은 일에 맞게 이어진다', () => {
  for (const career of Object.keys(vocations)) {
    const life = person(69);
    life.path.retired = 65;
    life.path.workYears[career] = 30;
    const start = chapterScene(life, 12);
    assert.equal(start.episode, 'project-' + career);
    const first = start.choices.slice(0,2).map(c => verify(life, c));
    assert.notDeepEqual(rewards(first[0]), rewards(first[1]), career);
    const routes = first.map(option => {
      const later = structuredClone(life);
      later.history.push({ decisionAge: later.age, title: option.title,
        choiceId: option.id, page: { episode: start.episode } });
      later.age += 3;
      const follow = chapterScene(later, 12);
      assert.equal(follow.episode, start.episode + '-return');
      const pair = follow.choices.slice(0,2).map(c => verify(later,c));
      assert.notDeepEqual(rewards(pair[0]), rewards(pair[1]), career);
      return pair.map(rewards);
    });
    assert.notDeepEqual(routes[0], routes[1], career);
  }
});

test('직업에 따른 실습과 대화, 앞선 일과 후배 경험의 추가 보상은 각각 한 번만 적용한다', () => {
  const life = { ...person(32), career: 'developer' };
  const duty = 'duty-developer-0';
  const [analysis, talk] = vocations.developer[0].choices.map((c,i) => ({ ...c, duty, id: duty + (i ? '-b' : '-a') }));
  const a = activity(life, analysis), b = activity(life, talk);
  assert.ok(a.effect.tech > a.effect.learning && b.effect.bond > 0 && b.connection > 0);
  const more = (c, k) => activity(life,{ ...c, effect:{ ...c.effect, [k]: (c.effect[k] ?? 0) + 1 } });
  assert.equal(more(analysis, 'learning').effect.learning, a.effect.learning + 1);
  assert.equal(more(talk, 'bond').effect.bond, b.effect.bond + 1);
  assert.ok(activity(life, { id: 'project-developer-a', effect: {} }).effect.tech > 0);
});

test('유년부터 졸업까지 다섯 능력을 각자 집중해서 키울 수 있다', () => {
  for (const key of ABILITIES) {
    const life = person();
    for (let age = 0; age < 19; ++age) {
      life.age = age;
      if (age === 16) life.path.school = ({ tech:'vocational', learning:'science', art:'arts' })[key] ?? 'general';
      const options = [...annualScene(life).choices, ...hobbyOptions(life)]
        .map(raw => activity(life, raw)).filter(c => !c.locked);
      const value = c => c.effect[key] ?? 0;
      const best = options.reduce((a,b) => value(b) > value(a) ? b : a);
      const gain = pacedEffect(life,best.effect);
      life.stats[key] = roundScore(life.stats[key] + (gain[key] ?? 0));
      pursue(life, best);
      if (best.id === 'sports-team') life.path.sportYears = (life.path.sportYears ?? 0) + 1;
    }
    assert.ok(life.stats[key] >= 45 && life.stats[key] <= 65, key + ' ' + life.stats[key]);
  }
});

test('학교·학년·전공에 따라 실습 분야가 다르며 시험 준비의 피로가 건강을 직접 깎지 않는다', () => {
  const life = person(16);
  for (const [school, main] of Object.entries({
    general:'learning', gifted:'learning', science:'learning', arts:'art', vocational:'tech', outside:'tech',
  })) {
    life.path.school = school;
    const years = [16,17,18].map(age => {
      life.age = age;
      return verify(life, annualScene(life).choices[0]);
    });
    assert.ok(years[0].effect[main] >= 4, school);
    assert.ok(years.every(y => y.effect.health === undefined));
    assert.equal(new Set(years.map(y => JSON.stringify(rewards(y)))).size, 3, school);
  }
  life.age = 20;
  const fieldWork = (kind, remaining, field) => {
    life.path.program = { kind, remaining, field };
    return activity(life, { id: 'study-experience', effect: {} }).effect;
  };
  assert.ok(fieldWork('university',4,'tech').tech > 3);
  assert.ok(fieldWork('university',4,'art').art > 3);
  assert.ok(fieldWork('nursing',3).bond > 3);
  assert.ok(fieldWork('physicalTherapy',2).sport > 3);
  const focus = activity(life, { id: 'study-project', effect: { health:-2 } });
  assert.equal(focus.effect.health, undefined);
  assert.ok(focus.stress > 0);
});

test('24개 취미의 전 단계가 실제 수행 동작을 반영하며 혼자 만든 작품은 자동으로 유대를 올리지 않는다', () => {
  const life = person();
  const cards = new Map();
  for (const age of [8,12,16,20,30,42,60,75]) {
    life.age = age;
    const menu = hobbyOptions(life);
    assert.equal(menu.length, 24);
    for (const raw of menu) {
      const choice = verify(life,raw);
      cards.set(raw.id,choice);
      pursue(life,choice);
    }
  }
  assert.equal(cards.size, 192);
  assert.ok(cards.get('hobby-22-1').effect.tech > 3);
  assert.ok(cards.get('hobby-8-2').effect.sport > 3);
  assert.equal(cards.get('hobby-4-3').connection, 0);
  assert.ok(cards.get('hobby-2-6').connection > 0);
  assert.ok(cards.get('hobby-0-5').effect.bond > 0);
});

test('휴식과 보너스 거절, 치료와 계약, 소통 실력과 유대감을 각각 구별한다', () => {
  const life = person(40);
  const c = (id, effect, extras) => activity(life, { id, effect, ...extras });
  assert.equal(c('rest', {}).stress, 0);
  assert.ok(c('rest', { health: 3, joy: 1 }).stress < 0);
  assert.equal(c('rest', { health: 2 }, { action: { kind:'care' } }).stress, 0);
  for (const id of ['age-health','age-comfort','operation','clinic-care','save-none','savings-lump','invest-fund']) {
    const effect = { money: -.02, health: 6, joy: 1 };
    assert.deepEqual(c(id,effect).effect, effect, id);
  }
  assert.equal(c('away-team',{ bond:-3 }).effect.bond, 2);
  assert.ok(c('away-team',{}).connection < 0);
  assert.ok(c('reunion',{}).connection > 0 && !c('reunion',{}).effect.bond);
  const explicit = c('reunion',{}, { stress:0, connection:0 });
  assert.equal(explicit.stress, 0);
  assert.equal(explicit.connection, 0);
  const costs = c('work-more', { money:0.002, health:-2 });
  assert.equal(costs.effect.money, 0.002);
  assert.ok(costs.stress > 0 && !costs.effect.health);
});
