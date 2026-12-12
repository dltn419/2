import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPlayer, newRoom, profileFor, selectChoice, stateFor, teacherAction } from '../public/game.mjs';
import { choiceFeedbackView, profileView, roomView } from '../public/views.mjs';

const now = 1000;
const id = 'one';
const state = (room) => stateFor(room, id, now);
const play = (room) => roomView({ role: 'player' }, state(room), { pane: 'play', rank: 'joy' });
const storyOptions = (room) => state(room).me.scene.choices.filter((option) => option.action?.kind === 'work-story');

function select(room, choice) {
  const { me, turn } = state(room);
  assert.ok([...me.scene.choices,...me.scene.hobbyMenu??[]].some(({ id, locked }) => id === choice && !locked), choice);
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
    const open = [...scene.choices,...(career === 'chip' ? scene.hobbyMenu : [])].filter(({ locked }) => !locked);
    const preparation = ({ effect }) => (effect.learning ?? 0) * 3 +
      (effect.tech ?? 0) * (career === 'chip' && life.stats.tech < 40 && (life.stats.learning >= 40 || life.age < 6) ? 5 : 0) +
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
    school: 'high-gifted', dream: 'dream-stem', education: 'study-engineering', career: 'work-chip',
  });
  assert.match(play(teacher), /\/art\/classroom\.webp/);
  assert.match(play(lab), /\/art\/lab\.webp/);
  assert.equal(state(teacher).me.age, 24);
  assert.equal(state(lab).me.age, 24);
  assert.match(storyOptions(teacher)[0].title, /작은 책장/);
  assert.match(storyOptions(lab)[0].title, /짧은 시연/);
  assert.doesNotMatch(play(teacher), /일터에서 해낸 일/);

  const books = storyOptions(teacher).find(c=>c.id==='work-story-class-books');
  assert.ok(books.effect.bond > 0);
  select(teacher, 'work-story-class-books');
  assert.equal(state(teacher).me.latest.changes.bond, books.effect.bond);
  advanceTo(teacher, 26);
  assert.equal(state(teacher).me.scene.work.startedAt, 24);
  select(teacher, 'work-story-class-festival');
  assert.match(choiceFeedbackView(state(teacher)), /학교 책 축제/);
  assert.match(profileView(profileFor(teacher, id), 0), /일터에서 해낸 일[\s\S]*학교 책 축제/);

  const testing = structuredClone(lab);
  assert.deepEqual(state(lab).me, state(testing).me);
  select(lab, 'work-story-chip-demo');
  select(testing, 'work-story-chip-test');
  assert.match(choiceFeedbackView(state(lab)), /소통력 \+\d+/);
  assert.match(choiceFeedbackView(state(testing)), /지식 \+\d+/);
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
  assert.doesNotMatch(choiceFeedbackView(state(room)), /소통력 \+13/);
  teacherAction(room, 'advance', { phase: 'play', round: room.turn.number }, now);
  assert.equal(life.age, 25);
  assert.equal(state(room).me.latest.changes.bond, 1.3);
  assert.equal(life.path.workStories, undefined);
});
