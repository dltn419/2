import test from 'node:test';
import assert from 'node:assert/strict';
import { DREAM_OPTIONS, newPath, bonusScene, applyPath, chanceDiscount, careerStatMinimum, pathNotes } from '../public/life.mjs';

function life(age, field = null) {
  const path = newPath('female');
  path.school = 'general';
  if (field) path.dreams.push({ age: 10, field });
  return {
    age, career: null, path,
    stats: { money: 60, health: 80, learning: 95, art: 65, bond: 60, joy: 60, tech: 40, sport: 40 },
  };
}

test('장래희망은 넓은 분야 3개와 미정 1개만 보여 준다', () => {
  assert.equal(Object.keys(DREAM_OPTIONS).length, 4);
  const result = bonusScene(life(10), []);
  assert.equal(result.key, 'dream');
  assert.deepEqual(result.choices.map(({ title }) => title), [
    '과학·기술·자연', '사람·사회·경제', '예술·체육·창작', '아직 모르겠어요',
  ]);
  assert.deepEqual(result.choices.map(({ action }) => action.value), [
    'stem', 'society', 'creative', 'explore',
  ]);
});

test('넓은 장래희망을 저장해도 대학 전공은 기존 세부 분야로 연결된다', () => {
  for (const [dream, expectedField] of [
    ['stem', 'science'], ['society', 'people'], ['creative', 'art'], ['explore', 'explore'],
  ]) {
    const person = life(19, dream);
    const education = bonusScene(person, []);
    assert.equal(education.key, 'education');
    const university = education.choices.find(({ id }) => id === 'study-university');
    assert.ok(university);
    assert.equal(university.studyField, expectedField);
  }
});

test('장래희망을 기록하고 새 분야의 취업 우대를 적용한다', () => {
  const person = life(10);
  const choice = bonusScene(person, []).choices[0];
  applyPath(person, 10, choice);
  assert.deepEqual(person.path.dreams, [{ age: 10, field: 'stem' }]);
  assert.match(pathNotes(person).join(' '), /과학·기술·자연/);
  assert.equal(chanceDiscount(person, 'lab', 'learning'), 3);
  assert.equal(chanceDiscount(person, 'teacher', 'learning'), 0);
  person.path.degree = { kind: 'university', field: 'science', age: 24 };
  assert.equal(chanceDiscount(person, 'lab', 'learning'), 9);
});

test('이전 버전의 구체적인 장래희망도 계속 읽고 우대를 유지한다', () => {
  const person = life(25, 'biology');
  assert.match(pathNotes(person).join(' '), /생명과학/);
  assert.equal(chanceDiscount(person, 'bio', 'learning'), 5);
});

test('창작을 꿈꿨어도 자연과학을 전공할 수 있고 배운 전공과 훈련을 중복 우대하지 않는다', () => {
  const person = life(19, 'creative');
  const scene = bonusScene(person, []);
  const science = scene.choices.find(({ id }) => id === 'study-science');
  assert.equal(science.studyField, 'science');
  applyPath(person, 19, science);
  assert.equal(person.path.program.field, 'science');
  const trained = life(26, 'stem');
  trained.path.school = 'vocational';
  assert.equal(chanceDiscount(trained, 'developer', 'tech'), 8);
  trained.path.degree = { kind: 'university', field: 'tech', age: 23 };
  assert.equal(chanceDiscount(trained, 'developer', 'tech'), 9);
  trained.path.traits.fields.software = { experience: 20 };
  assert.equal(chanceDiscount(trained, 'developer', 'tech'), 12);
  assert.equal(careerStatMinimum(trained, 'developer', 'tech', 47), 35);
  assert.equal(careerStatMinimum(trained, 'seniorDeveloper', 'tech', 66), 66);
  assert.equal(careerStatMinimum(trained, 'mechanic', 'health', 30), 30);
  assert.equal(careerStatMinimum(trained, 'creator', 'money', 0.6), 0.6);
});
