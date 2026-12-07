import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAREERS, isStartingCareer } from '../public/content.mjs';
import { addPlayer, newRoom, profileFor, selectChoice, stateFor, teacherAction } from '../public/game.mjs';
import { applyPath, newPath, yearlySources } from '../public/life.mjs';
import { choiceFeedbackView, profileView, roomView } from '../public/views.mjs';
import { workStory, workStorySource, workStoryStatus } from '../public/work-stories.mjs';

const now = 1000;
const id = 'one';
const state = (room) => stateFor(room, id, now);
const play = (room) => roomView({ role: 'player' }, state(room), { pane: 'play', rank: 'joy' });
const storyOptions = (room) => state(room).me.scene.choices.filter((option) => option.action?.kind === 'work-story');

function select(room, choice) {
  const { me, turn } = state(room);
  assert.ok(me.scene.choices.some(({ id, locked }) => id === choice && !locked), choice);
  return selectChoice(room, id, { round: turn.number, scene: me.scene.key, choice }, now);
}

function clearExtraChoices(room) {
  for (let i = 0; i < 12; i += 1) {
    const { scene } = state(room).me;
    if (!scene.bonus) return;
    select(room, scene.fallback);
  }
  assert.fail('일상 선택이 열리지 않음');
}

function unlockJob(career, plan) {
  const room = newRoom({ code: 'ABC234', seed: 'career-stories', name: '일터 이야기', now });
  addPlayer(room, { id, name: '새싹', sex: 'female', avatar: 0, interests: [career] });
  teacherAction(room, 'start', {}, now);
  for (let turn = 0; turn < 70; turn += 1) {
    const { me: { life, scene } } = state(room);
    if (scene.work) {
      assert.equal(life.career, career);
      assert.equal(life.path.workYears[career], 1);
      return room;
    }
    const preferred = scene.key === 'education' && (life.path.degree || life.career) ? 'rest' : plan[scene.key];
    const open = scene.choices.filter(({ locked }) => !locked);
    const preparation = ({ effect }) => (effect.learning ?? 0) * 3 +
      (effect.bond ?? 0) * (career === 'teacher' && life.stats.bond < 31 ? 5 : 1) +
      (effect.health ?? 0) * (life.stats.health < 30 ? 5 : .12);
    const choice = scene.bonus
      ? open.find(({ id }) => id === preferred) ?? open.find(({ id }) => id === scene.fallback)
      : open.sort((left, right) => preparation(right) - preparation(left))[0];
    assert.ok(choice, scene.key);
    select(room, choice.id);
  }
  assert.fail('일반 게임 진행으로 일터 이야기에 도달하지 못했어요.');
}

function advanceTo(room, age) {
  while (state(room).me.age < age) {
    clearExtraChoices(room);
    select(room, 'rest');
  }
  clearExtraChoices(room);
}

test('교육대와 이공계 대학을 거쳐 교실과 연구실에서 다른 일을 하고, 같은 연구 선택에서 미래가 갈라진다', () => {
  const teacher = unlockJob('teacher', {
    school: 'high-general', dream: 'dream-society', education: 'study-teaching', career: 'work-teacher',
  });
  const lab = unlockJob('chip', {
    school: 'high-gifted', dream: 'dream-stem', education: 'study-university', career: 'work-chip',
  });
  assert.match(play(teacher), /\/art\/classroom\.webp/);
  assert.match(play(lab), /\/art\/lab\.webp/);
  assert.equal(state(teacher).me.age, 24);
  assert.equal(state(lab).me.age, 24);
  assert.match(storyOptions(teacher)[0].title, /작은 책장/);
  assert.match(storyOptions(lab)[0].title, /짧은 시연/);
  assert.doesNotMatch(play(teacher), /일터에서 해낸 일/);

  select(teacher, 'work-story-class-books');
  assert.equal(state(teacher).me.latest.changes.bond, 3);
  advanceTo(teacher, 26);
  assert.equal(state(teacher).me.scene.work.startedAt, 24);
  select(teacher, 'work-story-class-festival');
  assert.match(choiceFeedbackView(state(teacher)), /학교 책 축제/);
  assert.match(profileView(profileFor(teacher, id), 0), /일터에서 해낸 일[\s\S]*학교 책 축제/);

  const testing = structuredClone(lab);
  assert.deepEqual(state(lab).me, state(testing).me);
  select(lab, 'work-story-chip-demo');
  select(testing, 'work-story-chip-test');
  assert.match(choiceFeedbackView(state(lab)), /관계 \+3/);
  assert.match(choiceFeedbackView(state(testing)), /배움 \+4/);
  assert.match(play(lab), /첫 칩 시연/);
  assert.match(play(testing), /발열 시험/);
  advanceTo(lab, 25);
  advanceTo(testing, 25);
  assert.equal(state(testing).me.scene.work, undefined);
  assert.equal(state(lab).me.scene.work.startedAt, 24);
  assert.equal(storyOptions(lab)[0].id, 'work-story-chip-reveal');
  select(lab, 'work-story-chip-reveal');
  advanceTo(lab, 27);
  advanceTo(testing, 27);
  assert.equal(state(lab).me.scene.work, undefined);
  assert.equal(state(testing).me.scene.work.startedAt, 24);
  assert.equal(storyOptions(testing)[0].id, 'work-story-chip-stable');
  select(testing, 'work-story-chip-stable');
  assert.equal(state(lab).me.life.path.workStories.chip.record, '첫 칩 공개 시연');
  assert.equal(state(testing).me.life.path.workStories.chip.record, '오래 켜도 안정적인 칩');
});

test('수업 프로젝트 기회가 열려도 그해에 이미 고른 가족·일상 선택은 정상 마감된다', () => {
  const room = newRoom({ code: 'ABC234', seed: 'career-stories', name: '함께 진행', now,
    settings: { pace: 'manual' } });
  const { life } = addPlayer(room, { id, name: '새싹', sex: 'female', avatar: 0 });
  life.age = 24;
  life.career = 'teacher';
  life.path.workYears.teacher = 1;
  teacherAction(room, 'start', {}, now);
  assert.equal(state(room).me.scene.work.title, '우리 반에 무엇을 남길까?');
  select(room, 'stay-friends');
  assert.doesNotMatch(choiceFeedbackView(state(room)), /관계 \+5/);
  teacherAction(room, 'advance', { phase: 'play', round: room.turn.number }, now);
  assert.equal(life.age, 25);
  assert.equal(state(room).me.latest.changes.bond, 5);
  assert.equal(life.path.workStories, undefined);
});

function employed(career) {
  const path = newPath('female');
  path.workYears[career] = 1;
  return { career, age: career === 'idol' ? 13 : 25, path,
    stats: { health: 90, learning: 100, money: 100, joy: 40, art: 70, bond: 50 } };
}

test('기존 저장용 직위까지 모든 직업의 일터와 선택지가 있고, 모든 시작 직업은 두 갈래가 다른 결과로 이어진다', () => {
  for (const career of Object.keys(CAREERS)) {
    const life = employed(career);
    const opening = workStory(life);
    assert.ok(workStoryStatus(life).art, career);
    assert.ok(opening?.choices.length >= 2, career);
    if (!isStartingCareer(career)) continue;
    const results = opening.choices.map((choice) => {
      const next = structuredClone(life);
      assert.ok(choice.workNext.at > next.age, choice.id);
      applyPath(next, next.age, choice);
      next.age = choice.workNext.at - 1;
      assert.equal(workStory(next), null, choice.id);
      next.age += 1;
      const chapter = workStory(next);
      assert.ok(chapter.choices.length >= 2, career);
      assert.notDeepEqual(chapter.choices[0].effect, chapter.choices[1].effect, career);
      const finish = chapter.choices[0];
      applyPath(next, next.age, finish);
      assert.equal(workStory(next), null, career);
      assert.equal(workStorySource(next), null, '마무리한 해에는 연간 효과가 시작되지 않음');
      next.age += 1;
      assert.equal(workStorySource(next)?.label, finish.workNext.title);
      return finish.workNext.title;
    });
    assert.equal(new Set(results).size, opening.choices.length, career);
  }
});

test('이직과 은퇴는 일터 효과를 멈추고, 같은 계열 승진은 프로젝트와 후속 선택을 이어받는다', () => {
  const life = employed('crew');
  const [opening] = workStory(life).choices;
  applyPath(life, life.age, opening);
  life.career = 'storeLead';
  life.path.workYears.storeLead = 1;
  life.age = opening.workNext.at;
  const [finish] = workStory(life).choices;
  applyPath(life, life.age, finish);
  life.age += 1;
  assert.equal(workStorySource(life).years, 3);
  assert.deepEqual(yearlySources(life).find(({ id }) => id === 'work-project-crew')?.effect, { learning: 1, health: 1 });
  const next = workStory(life);
  assert.match(next.title, /매장 매니저/);
  const [rankChoice] = next.choices;
  applyPath(life, life.age, rankChoice);
  life.age += 1;
  assert.equal(workStoryStatus(life).title, '매장 매니저의 현장 안내서');
  assert.equal(yearlySources(life).filter(({ id }) => id.startsWith('work-project-')).length, 1);
  const reloaded = JSON.parse(JSON.stringify(life));
  assert.equal(workStorySource(reloaded).label, workStorySource(life).label);
  for (const away of [{ career: 'baker' }, { path: { ...life.path, retired: life.age } }, { age: 65 }]) {
    assert.equal(workStorySource({ ...life, ...away }), null);
  }
  life.age += 3;
  assert.equal(workStorySource(life), null);
});

test('가족과 일을 동시에 제안할 때 가족 선택으로 전환하고 가족 장면과 실제 증감을 반영한다', () => {
  const room = newRoom({ code: 'ABC234', seed: 'career-stories', name: '가족과 일터', now });
  const { life } = addPlayer(room, { id, name: '새싹', sex: 'female', avatar: 0 });
  Object.assign(life, employed('crew'), { age: 31 });
  Object.assign(life.path, { partner: 27, married: 29, romance: { name: '다온', career: 'staff', affection: 70 } });
  teacherAction(room, 'start', {}, now);
  assert.match(play(room), /data-action="choice-lane" data-id="life"[^>]+>[^]*가족/);
  const familyView = roomView({ role: 'player' }, state(room), { pane: 'play', rank: 'joy', choiceLane: 'life' });
  assert.match(familyView, /\/art\/home\.webp/);
  assert.match(familyView, /data-id="have-child"/);
  assert.doesNotMatch(familyView, /data-id="work-story-crew/);
  select(room, 'have-child');
  const after = state(room);
  assert.deepEqual(after.me.latest.milestones, [{ kind: 'child', count: 1 }]);
  assert.match(choiceFeedbackView(after), /새 식구[\s\S]*첫째/);
  assert.match(play(room), /data-stat="bond" data-change="gain"/);
  assert.match(play(room), /첫째 · 1살/);
});
