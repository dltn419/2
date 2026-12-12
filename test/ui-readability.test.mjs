import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPlayer, newRoom, profileFor, stateFor, teacherAction } from '../public/game.mjs';
import { choiceFeedbackView, gameMenuView, homeView, playerGoalsView, profileView, roomView } from '../public/views.mjs';

function classroom(age = 35, career = 'crew') {
  const room = newRoom({ code: 'ABC234', name: 'UI 점검 교실', seed: 'readability-refresh',
    settings: { pace: 'personal', maxAge: 110 }, now: 1000 });
  const player = addPlayer(room, { id: 'one', key: 'student-one',
    name: '학생', avatar: 0, sex: 'female' });
  player.life.age = age;
  player.life.career = career;
  player.life.stats.money = 140;
  player.life.stats.learning = 90;
  player.life.stats.bond = 90;
  player.life.path.workYears[career] = 14;
  teacherAction(room, 'start', {}, 1000);
  return { room, player };
}
const screen = (room, role = 'player', pane = 'play') =>
  roomView({ role }, stateFor(room, role === 'player' ? 'one' : null), { pane, rank: 'money' });

test('시작 화면은 짧은 소개와 학생 입장·교사 방 생성 동선을 유지한다', () => {
  const html = homeView('ABC234', 0, {});
  assert.match(html, /나만의 인생/);
  assert.match(html, /id="join-form"/);
  assert.match(html, /ABC234/);
  assert.match(html, /게임이 이미 시작됐어도 참가할 수 있고/);
  assert.match(html, /data-action="create"/);
  assert.match(html, /data-action="host-reopen"/);
  assert.match(html, /혼자 체험/);
});

test('올해 변화가 선택지보다 위에 한 번만 나타나 수입 확인 후 선택할 수 있다', () => {
  const { room } = classroom(36, 'crew');
  const html = screen(room);
  const yearIndex = html.indexOf('class="year-effects"');
  const optionIndex = html.indexOf('class="choice-grid"');
  assert.ok(yearIndex >= 0, '올해 변화가 있어야 함');
  assert.ok(optionIndex > yearIndex, '선택 카드보다 올해 변화가 먼저');
  assert.equal([...html.matchAll(/class="year-effects"/g)].length, 1);
  assert.match(html, /data-action="choose"/);
  assert.match(html, /data-action="profile"/);
  assert.match(html, /능력치/);
});

test('교사 진행실은 학생 현황을 강조하고 방 설정을 접어 두되 제어 버튼을 보존한다', () => {
  const { room } = classroom();
  const html = screen(room, 'host');
  assert.match(html, /<h2>학생 현황<\/h2>/);
  assert.match(html, /<details class="teacher-settings">/);
  assert.match(html, /<summary><strong>방 설정<\/strong>/);
  assert.match(html, /data-action="finish"/);
  assert.match(html, /data-action="pause"/);
  assert.match(html, /data-action="kick" data-id="one"/);
  assert.doesNotMatch(html, /학생들의 현재 인생/);
});

test('교사 마감 후에는 초기화가 여전히 가능하다', () => {
  const { room } = classroom();
  teacherAction(room, 'finish', {}, 2000);
  const html = screen(room, 'host');
  assert.match(html, /data-action="reset-room"/);
  assert.match(html, /최종 기록/);
  assert.doesNotMatch(html, /data-action="kick"/);
});

test('직업 안내는 간결한 지원 조건을 보여주되 상세에는 실제 필요 조건이 남아 있다', () => {
  const html = gameMenuView('jobs', null);
  assert.match(html, /job-guide-summary-req/);
  assert.match(html, /지원 조건/);
  assert.match(html, /job-guide-full-req/);
  assert.match(html, /외 [1-9]개/);
  assert.match(html, /승진·전직 경로와 필요 조건/);
  assert.match(html, /교사 경력 12년 이상/);
});

test('승진 준비 현황은 조건을 숨기지 않고 펼친 상태를 추적할 식별자를 제공한다', () => {
  const { room } = classroom(42, 'teacher');
  const html = screen(room);
  assert.match(html, /data-action="goals"/);
  assert.doesNotMatch(html, /data-career-goal=/);
  const goals = playerGoalsView(stateFor(room, 'one').me);
  assert.match(goals, /class="career-goal-card" data-career-goal="vicePrincipal"/);
  assert.match(goals, /승진·전직 준비/);
  assert.match(goals, /교사 경력/);
  assert.match(goals, /지식/);
  assert.match(goals, /900\/740점/);
  assert.match(goals, /충족/);
});

test('인생 연대기는 연도·제목·수치를 먼저 보여주고 이야기는 클릭해 펼친다', () => {
  const { room, player } = classroom();
  player.life.history.push({
    year: 1, age: 11, decisionAge: 10, title: '학교에서 친구와 놀기',
    text: '친구와 보낸 봄날을 기록했어요.', type: 'life',
    changes: { joy: 3 },
  });
  player.life.history.push({
    year: 2, age: 12, decisionAge: 11, title: '책을 읽기',
    text: '도서관에서 새로운 책을 발견했어요.', type: 'life',
    changes: { learning: 2 },
  });
  const html = profileView(profileFor(room, player.id), 0);
  assert.equal([...html.matchAll(/<details class="timeline-entry">/g)].length, 2);
  assert.equal([...html.matchAll(/<summary>/g)].length, 2);
  assert.match(html, /학교에서 친구와 놀기/);
  assert.match(html, /친구와 보낸 봄날을 기록했어요/);
  assert.match(html, /도서관에서 새로운 책을 발견했어요/);
  assert.match(html, /행복 \+3/);
  assert.match(html, /지식 \+20/);
  assert.doesNotMatch(html, /<details class="timeline-entry" open/);
});

test('게임 팁은 길게 늘어놓지 않고 핵심만 다섯 묶음으로 안내한다', () => {
  const html = gameMenuView('tips', null);
  assert.equal([...html.matchAll(/<li>/g)].length, 5);
  for (const text of ['한 해씩 성장', '직업과 승진', '돈과 건강', '노후 준비', '다음 세대']) {
    assert.ok(html.includes(text), text);
  }
});

test('필요한 능력은 눈에 띄고 피로·유대는 별도 점수 없이 조언을 제공한다', () => {
  const { room, player } = classroom(13, null);
  player.life.stats.tech = 38.7;
  player.life.path.stress = 94;
  player.life.path.connection = 9;
  player.interests = ['developer'];
  const state = stateFor(room, 'one');
  const html = screen(room);
  assert.equal([...html.matchAll(/data-stat="/g)].length, 8);
  assert.match(html, /class="stat-tile sky targeted" data-stat="tech"/);
  assert.match(html, /기술력 387점 · 소프트웨어 개발자 목표 470점/);
  assert.equal([...html.matchAll(/class="condition needs-care"/g)].length, 2);
  assert.equal([...html.matchAll(/class="condition-hint"/g)].length, 2);
  assert.match(html, /소진/);
  assert.match(html, /고립/);
  assert.doesNotMatch(html, /피로 94|유대 9|코인/);
  const menu = gameMenuView('stats-tech', state.me.life, state.me.interests);
  assert.match(menu, /<details class="sky" open>/);
  assert.match(menu, /공예와 도예/);
  assert.match(menu, /소프트웨어 개발자 목표 · 470점까지\s+83점 남았어요/);
});

test('선택은 비용과 건강 감소, 필요한 능력을 먼저 보여 주고 더보기는 제출과 분리한다', () => {
  const { room } = classroom(13, null);
  const state = stateFor(room, 'one');
  state.me.interests = ['developer'];
  state.me.life.stats.tech = 18;
  state.me.scene = { key: 'year', title: '학창 시절', detail: '연습해요.', choices: [
    { id: 'training', title: '함께 만들기', mark: 'tool', detail: '친구들과 작은 게임을 만들어요.',
      effect: { joy: 3, art: 1.2, tech: 0.7, health: -0.5, money: -0.06 },
      connection: 8, stress: -7, traitNote: '기술력 성장', talent: true },
  ] };
  const html = roomView({ role: 'player' }, state, { pane: 'play', rank: 'money' });
  const start = html.indexOf('data-action="choose" data-id="training"');
  assert.ok(start >= 0);
  const end = html.indexOf('</button>', start);
  const choice = html.slice(start, end);
  const details = html.slice(end);
  assert.match(choice, /자금 −30만원/);
  assert.match(choice, /건강 −1</);
  assert.doesNotMatch(choice, /건강 −0/);
  assert.match(choice, /기술력 \+7/);
  assert.match(choice, /특기로 열린 기회/);
  assert.match(choice, /기술력 성장/);
  assert.match(choice, /피로 ↓/);
  assert.match(choice, /유대 ↑/);
  assert.doesNotMatch(choice, /행복 \+3|창의력 \+12|<details/);
  assert.match(details, /<details class="choice-more" data-choice-section="effects-training">/);
  assert.match(details, /행복 \+3/);
  assert.match(details, /창의력 \+12/);
});

test('프로필과 순위, 선택 결과는 능력치와 원화를 같은 단위로 표시한다', () => {
  const { room, player } = classroom();
  player.life.stats.tech = 46.2;
  player.life.stats.money = 26.024;
  player.life.stats.joy = 90;
  player.life.path.joySum = 196;
  player.life.path.joyYears = 3;
  const state = stateFor(room, 'one');
  const profile = profileView(profileFor(room, 'one'), 0);
  assert.match(profile, /평생 행복 65점/);
  assert.match(profile, /현금 1억 3,012만원/);
  const rank = (key) => roomView({ role: 'player' }, state, { pane: 'rank', rank: key });
  assert.match(rank('joy'), /평생 행복/);
  assert.match(rank('joy'), /<b>65점<\/b>/);
  assert.match(rank('tech'), /<b>462점<\/b>/);
  assert.match(rank('money'), /<b>1억 3,012만원<\/b>/);
  assert.match(rank('age'), /<b>35살<\/b>/);
  state.me.latest = { title: '전직', year: 12, type: 'bonus', changes: { money: -0.002, tech: 0.4 },
    raise: { from: 6, to: 7 }, notice: '새로운 강점을 발견했어요.', text: '오늘은 전직했어요. 새로운 강점을 발견했어요.' };
  const result = choiceFeedbackView(state);
  assert.equal(result.match(/새로운 강점을 발견했어요/g)?.length, 1);
  assert.match(result, /오늘은 전직했어요/);
  assert.match(result, /기술력 \+4/);
  assert.match(result, /자금 −1만원/);
  assert.match(result, /다음 해 연봉 3,000만원 → 3,500만원/);
});

test('납입 중지 후에도 저축 잔액은 남고 만기·분할·일시금 내역을 구분한다', () => {
  const { room, player } = classroom(63, null);
  const { life } = player;
  const profile = () => profileView(profileFor(room, player.id), 0);
  life.path.savings = { annual: 0, balance: 21.004 };
  assert.match(profile(), /노후 저축 · 1억 502만원/);
  assert.match(profile(), /납입 중지/);
  assert.doesNotMatch(profile(), /미가입/);
  life.age = 65;
  life.path.retired = 65;
  life.path.savings.payoutStart = 65;
  life.path.savings.payoutMode = 'pension';
  assert.match(profile(), /10년간 매년 997만원~998만원 · 세금 합계 525만원/);
  assert.match(profile(), /저축\/남은 연금 9,977만원/);
  life.age = 75;
  assert.match(profile(), /연금 수령 완료 · 세후 총 9,977만원/);
  assert.match(profile(), /저축\/남은 연금 0만원/);
  life.path.savings.payoutMode = 'lump';
  assert.match(profile(), /일시금 7,877만원 수령 · 세금 2,625만원/);
});
