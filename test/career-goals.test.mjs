import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPlayer, newRoom, selectChoice, stateFor, teacherAction } from '../public/game.mjs';
import { careerGoals, careerInterestGoals, newPath } from '../public/life.mjs';
import { playerGoalsView, roomView } from '../public/views.mjs';
import { CAREERS, isStartingCareer } from '../public/content.mjs';
import { moneyText, MONEY_SCALE } from '../public/units.mjs';

const stats = () => ({ money: 150, health: 80, learning: 70, bond: 55, art: 45, joy: 60, tech: 46, sport: 52 });
function life(career, age = 42, years = 0) {
  const path = newPath('female');
  path.workYears[career] = years;
  return { career, age, stats: stats(), path, history: [] };
}
function setup(career, age = 42, years = 0) {
  const room = newRoom({ code: 'ABC123', name: '진로 확인', seed: 'goals-test',
    settings: { pace: 'personal', maxAge: 110 } });
  const player = addPlayer(room, { id: 'p1', name: '학생', avatar: 0, sex: 'female' });
  player.life.career = career;
  player.life.age = age;
  player.life.stats = stats();
  player.life.path.workYears[career] = years;
  teacherAction(room, 'start', {}, 1000);
  return { room, player };
}

test('관심 직업은 어릴 때부터 진학과 필요 능력치를 보여주고 실제 지원 조건과 맞는다', () => {
  const { room, player } = setup('staff', 34, 8);
  player.interests = ['teacher'];
  const child = { ...player.life, age: 0, career: null, stats: { ...stats(), learning: 8, bond: 10 }, path: newPath('female') };
  const [goal] = careerInterestGoals(child, player.interests);
  assert.deepEqual(goal.preparation.map(c => [c.id, c.required]), [['learning', 420], ['bond', 220]]);
  assert.equal(goal.checks.find(({ label }) => label === '교육대 졸업').met, false);
  assert.match(goal.notes.join(' '), /교육대 진학 기준 · 지식 420점 · 소통력 220점/);
  assert.deepEqual(goal.checks.find(({ label }) => label === '지식'),
    { id: 'learning', label: '지식', current: 80, required: 530, unit: '점', met: false });

  player.life.path.degree = { kind: 'teaching', field: 'education', age: 23 };
  const current = stateFor(room, 'p1');
  const [prepared] = careerInterestGoals(player.life, player.interests);
  const hiring = current.me.scene.choices.find(({ id }) => id === 'work-teacher');
  assert.ok(hiring && !hiring.locked);
  for (const { label, required, unit, met } of prepared.checks) {
    assert.ok(hiring.conditions.some((check) => check.label === (required ? `${label} ${required}${unit}` : label) && check.met === met));
  }
  assert.match(roomView({ role: 'player' }, current, { pane: 'play', rank: 'money' }), /data-action="goals"/);
  const html = playerGoalsView(current.me);
  assert.match(html, /data-career-goal="interest-teacher"/);
  assert.match(html, /700\/470점/);
});

test('아이돌 관심 직업은 다음 졸업 오디션 기준을 표시한다', () => {
  const person = life(null, 13);
  person.stats.art = 33;
  const [goal] = careerInterestGoals(person, ['idol']);
  assert.equal(goal.checks.find(({ label }) => label === '창의력').required, 360);
  assert.equal(goal.closed, false);
  person.age = 19;
  assert.equal(careerInterestGoals(person, ['idol'])[0].closed, true);
});

test('교사의 승진 목표에서 경력과 능력치를 개별 충족·미충족으로 보여준다', () => {
  const person = life('teacher', 42, 9);
  const goal = careerGoals(person)[0];
  assert.equal(goal.title, '교감');
  assert.equal(goal.type, '승진');
  assert.equal(goal.met, 0);
  assert.equal(goal.total, 3);
  assert.deepEqual(goal.checks.map(({ id, met }) => [id, met]),
    [['years', false], ['learning', false], ['bond', false]]);
  person.path.workYears.teacher = 12;
  person.stats.learning = 75;
  assert.deepEqual(careerGoals(person)[0].checks.map(({ met }) => met), [true, true, false]);
  person.stats.bond = 63;
  assert.equal(careerGoals(person)[0].ready, true);
});

test('플레이 화면에서 승진 목표를 펼치면 실제 숫자와 달성 여부가 표시된다', () => {
  const { room, player } = setup('teacher', 42, 9);
  const page = () => playerGoalsView(stateFor(room, 'p1').me);
  const initial = page();
  assert.match(initial, /승진·전직 준비/);
  assert.match(initial, /승진 목표 · 교감/);
  assert.match(initial, /0\/3 충족/);
  assert.match(initial, /교사 경력/);
  assert.match(initial, /9\/12년/);
  assert.match(initial, /지식/);
  assert.match(initial, /700\/740점/);
  assert.match(initial, /550\/560점/);
  assert.match(initial, /미충족/);
  player.life.path.workYears.teacher = 15;
  player.life.stats.learning = 76;
  player.life.stats.bond = 65;
  const updated = page();
  assert.match(updated, /3\/3 충족/);
  assert.match(updated, /모든 조건 충족/);
  assert.match(updated, /다음 직업 선택 때 도전/);
});

test('교감이 되면 교장 조건으로 자동 변경되며 기존 달성 상태는 유지된다', () => {
  const person = life('teacher', 42, 16);
  person.stats.learning = 95;
  person.stats.bond = 82;
  assert.equal(careerGoals(person)[0].title, '교감');
  person.career = 'vicePrincipal';
  person.age = 50;
  person.path.workYears.vicePrincipal = 4;
  const goal = careerGoals(person)[0];
  assert.equal(goal.title, '교장');
  assert.equal(goal.checks[0].required, 6);
  assert.equal(goal.checks[0].current, 4);
  assert.deepEqual(goal.checks.map(({ met }) => met), [false, true, true]);
});

test('의사에서 임상교수 승진은 관련 대학원 수료 여부를 함께 표시한다', () => {
  const person = life('doctor', 50, 12);
  person.stats.learning = 100;
  person.stats.bond = 70;
  let goal = careerGoals(person)[0];
  assert.equal(goal.title, '임상교수');
  assert.equal(goal.ready, false);
  assert.equal(goal.checks.find(({ id }) => id === 'graduate')?.met, false);
  person.path.degree = { kind: 'graduate', field: 'medical', age: 45 };
  goal = careerGoals(person)[0];
  assert.equal(goal.ready, true);
  assert.equal(goal.checks.find(({ id }) => id === 'graduate')?.met, true);
});

test('운동선수의 지도자 전직은 경력·건강·운동 능력·소통력 조건을 제시한다', () => {
  const athlete = life('athlete', 35, 2);
  athlete.stats.health = 60;
  athlete.stats.bond = 40;
  const goal = careerGoals(athlete).find(({ career }) => career === 'coach');
  assert.equal(goal.title, '생활체육 지도자');
  assert.equal(goal.type, '전직');
  assert.equal(goal.checks[0].required, 3);
  assert.equal(goal.ready, false);
  athlete.path.workYears.athlete = 3;
  assert.equal(careerGoals(athlete).find(({ career }) => career === 'coach').ready, false);
  athlete.path.sportsCoachCertificationAge = 34;
  assert.equal(careerGoals(athlete).find(({ career }) => career === 'coach').ready, true);
  athlete.age = 38;
  assert.equal(careerGoals(athlete).find(({ career }) => career === 'coach').ready, true);
  athlete.age = 39;
  assert.equal(careerGoals(athlete).length, 0);
});

test('예술·자영업 직업도 승급 목표가 있고 최종 직급·은퇴 후에는 사라진다', () => {
  for (const career of ['farmer', 'studio', 'sales', 'creator', 'shop']) {
    assert.ok(careerGoals(life(career, 40, 12)).length > 0, career);
  }
  assert.deepEqual(careerGoals(life('principal', 40, 12)), []);
  const teacher = life('teacher', 66, 30);
  assert.deepEqual(careerGoals(teacher), []);
  teacher.age = 60;
  teacher.path.retired = 60;
  assert.deepEqual(careerGoals(teacher), []);
  const { room } = setup('farmer', 42, 12);
  const html = playerGoalsView(stateFor(room, 'p1').me);
  assert.match(html, /class="career-goals"/);
});

test('직업 선택 시점의 실제 승진 제한과 목표 표시가 일치한다', () => {
  const { room, player } = setup('teacher', 42, 10);
  let goal = careerGoals(player.life)[0];
  assert.equal(goal.ready, false);
  let option = stateFor(room, 'p1').me.scene.choices.find(({ id }) => id === 'work-vicePrincipal');
  assert.ok(option.locked);
  assert.equal(goal.checks.filter(({ met }) => !met).length, option.conditions.filter(({ met }) => !met).length);
  player.life.path.workYears.teacher = 14;
  player.life.stats.learning = 82;
  player.life.stats.bond = 70;
  goal = careerGoals(player.life)[0];
  option = stateFor(room, 'p1').me.scene.choices.find(({ id }) => id === 'work-vicePrincipal');
  assert.equal(goal.ready, true);
  assert.ok(!option.locked);
  const state = stateFor(room, 'p1');
  selectChoice(room, 'p1', { round: state.turn.number, scene: state.me.scene.key, choice: 'work-vicePrincipal' }, 1000);
  assert.equal(player.life.career, 'vicePrincipal');
  assert.equal(careerGoals(player.life)[0].title, '교장');
});

test('졸업·면허를 갖추면 관심 직업의 각 항목과 실제 지원 판정이 전 직종에서 일치한다', () => {
  const { room, player } = setup(null, 26);
  const path = player.life.path;
  path.school = 'vocational';
  path.dreams = [{ field: 'stem', age: 10 }, { field: 'creative', age: 14 }];
  path.previousDegrees = ['teaching', 'medicine', 'nursing', 'pharmacy', 'dentistry', 'physicalTherapy']
    .map(kind => ({ kind, field: kind === 'teaching' ? 'education' : 'medical', age: 24 }));
  path.degree = { kind: 'university', field: 'science', age: 24 };
  path.sportYears = 2;
  for (const record of ['licenseAge', 'nursingLicenseAge', 'pharmacyLicenseAge', 'dentistLicenseAge',
    'physicalTherapyLicenseAge', 'caregivingAge', 'sportsCoachCertificationAge', 'realtorCertificationAge',
    'taxCertificationAge']) path[record] = 25;
  const current = stateFor(room, 'p1');
  selectChoice(room, 'p1', { round: current.turn.number, scene: 'education', choice: 'rest' }, 1000);
  const openings = Object.keys(CAREERS).filter(id => isStartingCareer(id) && id !== 'idol');
  assert.ok(openings.length >= 59); // 연습생은 졸업 오디션으로만 지원합니다.
  for (const value of [90, 7.9]) {
    Object.assign(player.life.stats, { learning: value, art: value, tech: value, bond: value, sport: value,
      health: value, money: value === 90 ? 50 : 0.598 });
    const scene = stateFor(room, 'p1').me.scene;
    assert.equal(scene.key, 'career');
    for (const { career, checks } of careerInterestGoals(player.life, openings)) {
      const id = ({ militaryNco: 'apply-military-nco', militaryOfficer: 'apply-military-ocs' })[career] ?? `work-${career}`;
      const option = scene.choices.find(c => c.id === id);
      assert.ok(option, career);
      assert.equal(!option.locked, checks.every(c => c.met), career);
      assert.equal(option.conditions.length, checks.length, career);
      for (const check of checks) {
        const label = !check.id ? check.label : check.id === 'money'
          ? `${check.label} ${moneyText(check.required / MONEY_SCALE)}`
          : `${check.label} ${check.required}${check.unit}`;
        assert.ok(option.conditions.some(c => c.label === label && c.met === check.met), `${id} - ${label}`);
      }
    }
  }
});

test('전공과 실무 경험은 채용 기준을 낮추지만 증빙·시험 기준은 그대로 둔다', () => {
  const person = life(null, 21);
  person.path.training = true;
  person.path.dreams = [{ age: 17, field: 'stem' }];
  person.path.traits.fields.software = { experience: 20 };
  const [goal] = careerInterestGoals(person, ['developer']);
  assert.equal(goal.checks.find(({ id }) => id === 'tech').required, 360);
  assert.match(goal.notes.join(' '), /기술력 110점.*프로그래밍 경험 포함/);
  person.path.degree = { kind: 'medicine', age: 25, field: 'medical' };
  person.age = 25;
  const [doctor] = careerInterestGoals(person, ['doctor']);
  assert.deepEqual(doctor.preparation.map(c => [c.id, c.required]), [['learning', 700]]);
  assert.equal(doctor.checks[0].met, false);
  assert.match(doctor.notes.join(' '), /면허 시험 · 지식 700점/);
});

test('창업 자금이 1만원 모자라도 안내와 채용이 같은 경계에서 바뀐다', () => {
  const { room, player } = setup('staff', 34, 8);
  player.life.path.dreams = [{ field: 'creative', age: 17 }];
  const offer = () => stateFor(room, 'p1').me.scene.choices.find(c => c.id === 'work-creator');
  player.life.stats.money = 0.598;
  let [goal] = careerInterestGoals(player.life, ['creator']);
  assert.deepEqual(goal.checks.find(({ id }) => id === 'money'),
    { id: 'money', label: '자금', current: 299, required: 300, unit: '만원', met: false });
  assert.match(offer().locked, /자금 300만원/);
  player.life.stats.money = 0.6;
  [goal] = careerInterestGoals(player.life, ['creator']);
  assert.ok(goal.checks.every(check => check.met));
  assert.match(goal.notes.join(' '), /시작 비용 200만원/);
  assert.equal(offer().locked, '');
  assert.equal(offer().effect.money, -0.4);
});
