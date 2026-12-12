import { openAlbum } from './album.mjs';
import { memoryView } from './keepsakes.mjs';
import { setupMusic, syncMusic, musicControls } from './music.mjs';
let activeMode='normal';
function albumMode(mode) {
  activeMode=mode;
  syncMusic(state,mode);
}
import './pixels.mjs';
import { release } from './release.mjs';
import { MAX_CAREER_INTERESTS } from './content.mjs';
import { addPlayer, DEFAULTS, newRoom, profileFor, selectChoice, setPlayerInterests, stateFor, teacherAction, tick } from './game.mjs';
import { deltaText, escapeHtml as h, icon } from './ui.mjs';
import { choiceFeedbackView, gameMenuView, homeView, interestPickerView, playerGoalsView, profileView, roomView,
  settingsFields, sexFields, topView } from './views.mjs';

const top = document.querySelector('#top');
const main = document.querySelector('#main');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const storedSession = '100nyeon.session';
const lastKey = (role) => `100nyeon.last.${role}`;
try {
  const version = String(release || 'pixel-v1');
  if (localStorage.getItem('100nyeon.release') !== version) {
    for (const role of ['host', 'player']) localStorage.removeItem(lastKey(role));
    localStorage.setItem('100nyeon.release', version);
  }
  if (sessionStorage.getItem('100nyeon.release') !== version) {
    sessionStorage.removeItem(storedSession);
    sessionStorage.setItem('100nyeon.release', version);
  }
} catch { /* Storage may be disabled in a private tab. */ }
const playSections = ['.notice', '.room-hero', '.play-stats', '.play-navigation', '.story-panel'];
const ROOM_POLL_INTERVAL = 4000;

let invitedCode = new URL(location.href).searchParams.get('room')?.toUpperCase().match(/^[A-HJ-NP-Z2-9]{6}$/)?.[0] ?? '';
let selectedAvatar = 0;
let session = null;
let state = null;
let practice = null;
let profile = null;
let saveInterests = null;
let pane = 'play';
let rank = 'joy';
let busy = false;
let polling = false;
let lastDeadlinePoll = null;
let offline = false;
let clockOffset = 0;
let headerKey;
let toastTimer;
let feedbackMarkup = '';
let feedbackNode;
let mainMarkup = '';
let playMarkup = new Map();
let clockNodes = [];
let clockLabel;
let clockUrgent;

function read(storage, key) {
  try {
    return JSON.parse(storage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(storage, key, value) {
  try {
    if (value) storage.setItem(key, JSON.stringify(value));
    else storage.removeItem(key);
  } catch {
    // A session remains usable in this tab when browser storage is blocked.
  }
}

function message(text) {
  const modalMessage = dialog.open && dialog.querySelector('.dialog-message');
  if (modalMessage) {
    modalMessage.textContent = text;
    modalMessage.hidden = false;
    return;
  }
  clearTimeout(toastTimer);
  toast.textContent = text;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4000);
}

async function api(path, { body, token } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, {
    headers, method: body ? 'POST' : 'GET', body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(9000), cache: 'no-store',
  });
  if (response.status === 204) {
    const time = Number(response.headers.get('x-game-time'));
    if (time) clockOffset = time - Date.now();
    return null;
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error || '게임 서버에 연결할 수 없어요.');
    error.status = response.status;
    throw error;
  }
  return result;
}

function updateMain(markup) {
  if (markup === mainMarkup) return;
  const template = document.createElement('template');
  template.innerHTML = markup;
  const current = main.firstElementChild;
  const next = template.content.firstElementChild;
  const sections = next?.classList.contains('playing-room')
    ? playSections.map((selector) => [selector, next.querySelector(selector)]) : [];
  const nextMarkup = new Map(sections.map(([selector, node]) => [selector, node?.outerHTML]));
  if (current?.classList.contains('playing-room') && sections.length) {
    for (const [selector, node] of sections) {
      if (nextMarkup.get(selector) === playMarkup.get(selector)) continue;
      const old = current.querySelector(selector);
      if (old && node) old.replaceWith(node);
      else if (old) old.remove();
      else if (node) current.prepend(node);
    }
  } else {
    main.replaceChildren(template.content);
  }
  mainMarkup = markup;
  playMarkup = nextMarkup;
  clockNodes = Array.from(main.querySelectorAll('[data-clock]'), (clock) => [clock, clock.querySelector('b')]);
  clockLabel = undefined;
}

function render() {
  const key = state ? `${session.role}-${state.phase === 'lobby' ? 'lobby' : 'game'}` : 'home';
  if (key !== headerKey) {
    top.innerHTML = topView(session, state);
    headerKey = key;
  }
  const active = document.activeElement;
  const focused = active?.dataset.focus;
  const openedResult = main.querySelector('.result-details[open]')?.dataset.result;
  const showYearly = main.querySelector('.year-effects[open]');
  const openTeacherSettings = Boolean(main.querySelector('.teacher-settings[open]'));
  const oldStory = main.querySelector('[data-story-key]');
  const openGoals = new Set(Array.from(main.querySelectorAll('[data-career-goal][open]'),
    (card) => card.dataset.careerGoal));
  const oldStoryKey = oldStory?.dataset.storyKey;
  const openSections = new Set(Array.from(oldStory?.querySelectorAll('[data-choice-section][open]') ?? [],
    (section) => section.dataset.choiceSection));
  const storyScroll = oldStory?.scrollTop ?? 0;
  const mainScroll = main.scrollTop;
  updateMain(state ? roomView(session, state, { pane, rank, offline }) :
    homeView(invitedCode, selectedAvatar, { player: read(localStorage, lastKey('player')), host: read(localStorage, lastKey('host')) }));
  const nextFeedbackNode = main.querySelector('.play-result');
  const nextFeedback = nextFeedbackNode ? choiceFeedbackView(state) : '';
  if (nextFeedback !== feedbackMarkup || nextFeedbackNode !== feedbackNode) {
    feedbackMarkup = nextFeedback;
    feedbackNode = nextFeedbackNode;
    if (feedbackNode) feedbackNode.innerHTML = nextFeedback;
  }
  const nextResult = main.querySelector('.result-details');
  if (nextResult && nextResult.dataset.result === openedResult) nextResult.open = true;
  const nextYearly = main.querySelector('details.year-effects');
  if (nextYearly && showYearly) nextYearly.open = true;
  const nextTeacherSettings = main.querySelector('.teacher-settings');
  if (nextTeacherSettings && openTeacherSettings) nextTeacherSettings.open = true;
  for (const card of main.querySelectorAll('[data-career-goal]')) {
    if (openGoals.has(card.dataset.careerGoal)) card.open = true;
  }
  const newStory = main.querySelector('[data-story-key]');
  if (oldStoryKey && newStory?.dataset.storyKey === oldStoryKey) {
    if (newStory !== oldStory) {
      for (const section of newStory.querySelectorAll('[data-choice-section]')) {
        if (openSections.has(section.dataset.choiceSection)) section.open = true;
      }
      newStory.scrollTop = storyScroll;
    }
    if (main.scrollTop !== mainScroll) main.scrollTop = mainScroll;
  }
  if (focused && !main.contains(active)) main.querySelector(`[data-focus="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  updateClock();
}

function updateClock() {
  if (!state?.turn) return;
  const { deadline } = state.turn;
  const seconds = deadline ? Math.max(0, Math.ceil((deadline - Date.now() - clockOffset) / 1000)) : null;
  const label = state.paused ? '일시정지' : state.phase === 'ended' ? '마감' :
    seconds === null ? '시간 제한 없음' : `${seconds}초`;
  const urgent = seconds !== null && seconds <= 5 && state.phase === 'play';
  if (label !== clockLabel || urgent !== clockUrgent) {
    clockLabel = label;
    clockUrgent = urgent;
    for (const [clock, number] of clockNodes) {
      if (number.textContent !== label) number.textContent = label;
      clock.classList.toggle('urgent', urgent);
    }
  }
  if (seconds === 0 && state.phase === 'play' && !state.paused && !document.hidden &&
      !polling && deadline !== lastDeadlinePoll) {
    lastDeadlinePoll = deadline;
    void poll();
  }
}

function highlightStats(before, after) {
  if (!before || !after || before.generation !== after.generation) return;
  for (const tile of main.querySelectorAll('.play-stats [data-stat]')) {
    const stat = tile.dataset.stat;
    const delta = after.stats[stat] - before.stats[stat];
    if (!delta) continue;
    const badge = document.createElement('span');
    badge.className = 'stat-pop';
    badge.textContent = deltaText(delta, stat);
    badge.setAttribute('aria-hidden', 'true');
    tile.dataset.change = delta > 0 ? 'gain' : 'loss';
    tile.append(badge);
    setTimeout(() => {
      badge.remove();
      delete tile.dataset.change;
    }, 1250);
  }
}

function accept(next, expected = session) {
  if (!next || expected !== session || (state && next.revision < state.revision)) return;
  const beforeLife = state?.me?.life;
  const memory = next.me?.latest;
  const previous = state?.me?.latest;
  const newMemory = state && ['spirit', 'child'].includes(memory?.type) &&
    (memory.year !== previous?.year || memory.title !== previous?.title);
  const newChoice = state?.me?.scene && next.me?.scene &&
    (state.turn.number !== next.turn.number || state.me.scene.key !== next.me.scene.key);
  const played = document.activeElement?.dataset.action === 'choose';
  clockOffset = next.serverNow - Date.now();
  state = next;
  syncMusic(state,activeMode);
  offline = false;
  render();
  highlightStats(beforeLife, next.me?.life);
  if (newChoice && pane === 'play' && !dialog.open && !next.paused) {
    const story = main.querySelector('.story-panel');
    if (story) {
      const nav = main.querySelector('.play-navigation');
      const offset = story.getBoundingClientRect().top - (nav?.getBoundingClientRect().bottom ?? main.getBoundingClientRect().top);
      story.scrollTop = 0;
      if (offset < 0) main.scrollBy({ top: offset, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    if (played) story?.querySelector('h2')?.focus({ preventScroll: true });
  }
  if (beforeLife && !beforeLife.end && next.me?.life.end?.story && beforeLife.generation===next.me.life.generation) {
    openAlbum(next.me.life,next.me.avatar,next.me.name,!matchMedia('(prefers-reduced-motion: reduce)').matches,albumMode);
  }
  if (newMemory) modal(memory.title, `${memoryView(next.me.life,{avatar:next.me.avatar,age:next.me.age,
    kind:memory.type==='child'?'newborn':memory.id==='workplace'?'work':memory.id==='family-dream'?'family':memory.id==='funeral'?'farewell':memory.id==='hobby-place'?'home':'spirit',
    title:memory.title,career:next.me.career ?? next.me.life.end?.ledger?.longest?.[0]})}<p class="memory-text">${h(memory.text)}</p>
    <button type="button" class="button primary full" data-action="close">이야기 닫기</button>`, 'memory-dialog');
}

function activate(nextSession, nextState) {
  session = nextSession;
  state = null;
  pane = 'play';
  rank = 'joy';
  if (session.role !== 'demo') {
    write(sessionStorage, storedSession, session);
    write(localStorage, lastKey(session.role), session);
  }
  if (dialog.open) dialog.close();
  accept(nextState);
  main.scrollTop = 0;
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}

function home() {
  session = null;
  state = null;
  document.querySelector('.life-album')?.close();
  albumMode('normal');
  practice = null;
  offline = false;
  lastDeadlinePoll = null;
  write(sessionStorage, storedSession, null);
  if (dialog.open) dialog.close();
  render();
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}

function expire(oldSession, error) {
  const previous = read(localStorage, lastKey(oldSession.role));
  if (previous?.token === oldSession.token) write(localStorage, lastKey(oldSession.role), null);
  if (session?.token === oldSession.token) home();
  message(error.status === 404
    ? '이전 게임방이 만료되었거나 새 패치로 초기화됐어요. 새 게임방을 만들어 주세요.'
    : error.message);
}

async function recover(saved) {
  try {
    const next = await api(`/api/rooms/${saved.code}`, { token: saved.token });
    activate(saved, next);
  } catch (error) {
    if ([401, 404].includes(error.status)) expire(saved, error);
    else message(error.status ? error.message : '서버에 연결하면 이어 할 수 있어요.');
  }
}

async function poll() {
  if (!session || document.hidden || polling) return;
  if (session.role === 'demo') {
    if (tick(practice, Date.now())) updatePractice();
    return;
  }
  polling = true;
  const current = session;
  try {
    const next = await api(`/api/rooms/${current.code}?since=${state.revision}`, { token: current.token });
    if (current !== session) return;
    if (next) accept(next, current);
    else if (offline) {
      offline = false;
      render();
    }
  } catch (error) {
    if (current !== session) return;
    if ([401, 404].includes(error.status)) expire(current, error);
    else if (!offline) {
      offline = true;
      render();
    }
  } finally {
    polling = false;
  }
}

async function run(work) {
  if (busy) return;
  busy = true;
  try {
    await work();
  } catch (error) {
    message(error.status ? error.message : '잠시 후 다시 시도해 주세요.');
    if (error.status === 409) void poll();
  } finally {
    busy = false;
  }
}

function modal(title, markup, kind = '') {
  dialog.className = kind;
  dialog.innerHTML = `<div class="dialog-body"><div class="dialog-header"><h2 id="dialog-title">${h(title)}</h2>
    <button type="button" class="icon-button" data-action="close" aria-label="닫기">${icon('close')}</button></div>
    <p class="dialog-message" role="status" hidden></p>${markup}</div>`;
  if (!dialog.open) dialog.showModal();
  else dialog.querySelector('.dialog-header button')?.focus({ preventScroll: true });
}

function formModal(creating, pinRequired) {
  const started = !creating && state.phase !== 'lobby';
  modal(creating ? '교사 방 만들기' : '진행 설정', `<form id="settings-form" data-creating="${creating}">
    ${settingsFields(creating ? DEFAULTS : state.settings, { creating, started, pinRequired })}
    <button type="submit" class="button primary full">${icon(creating ? 'arrow' : 'check')} ${creating ? '방 만들기' : '설정 저장'}</button>
  </form>`);
}

function openTeacherForm() {
  modal('코드로 교사 방 열기', `<form id="host-form">
    <label>참가 코드<input name="code" type="text" required minlength="6" maxlength="6" autocomplete="off" autocapitalize="characters"></label>
    <label>이 방의 교사 비밀번호<input name="roomPassword" type="password" required minlength="4" maxlength="32" autocomplete="current-password"></label>
    <p class="field-note">이 기기에서 교사 진행실을 이어 열어요.</p>
    <button type="submit" class="button primary full">교사 방 열기</button>
  </form>`);
}

function confirmation(title, text, action, id = '') {
  modal(title, `<p class="subtle">${h(text)}</p><div class="actions">
    <button type="button" class="button secondary" data-action="close">돌아가기</button>
    <button type="button" class="button dark" data-action="${action}" data-id="${h(id)}">${h(title)}</button></div>`);
}

function resetRoomConfirmation() {
  if (session?.role !== 'host' || state?.phase !== 'ended') return;
  modal('방 초기화', `<p class="subtle">이 방의 <strong>모든 참가자, 인생 기록, 선택 내역, 순위</strong>가 삭제돼요. 되돌릴 수 없어요.</p>
    <p class="field-note">방 코드, 교사 비밀번호, 이름과 진행 설정은 유지돼요. 학생들은 다시 참가해야 해요.</p>
    <form id="reset-room-form">
      <label>확인을 위해 방 코드 <strong>${h(state.code)}</strong> 입력
        <input name="confirmCode" type="text" required minlength="6" maxlength="6" pattern="[A-Za-z0-9]{6}"
          placeholder="${h(state.code)}" autocomplete="off" autocapitalize="characters" spellcheck="false">
      </label>
      <div class="actions">
        <button type="button" class="button secondary" data-action="close">취소</button>
        <button type="submit" class="button dark">기록 삭제하고 초기화</button>
      </div>
    </form>`);
}

function gameMenu(page) {
  modal(state && state.phase !== 'lobby' ? '게임 메뉴' : '게임 안내', gameMenuView(page, state?.me?.life, state?.me?.interests)+musicControls(), 'game-menu-dialog');
  dialog.scrollTop = 0;
  dialog.querySelector('.menu-tabs [aria-pressed="true"]')?.focus({ preventScroll: true });
}

function showGoals() {
  if (!state?.me) return;
  modal('진로 목표', playerGoalsView(state.me), 'game-menu-dialog goals-dialog');
  dialog.scrollTop = 0;
}

function share() {
  const url = new URL('/', location.href);
  url.searchParams.set('room', state.code);
  const qrUrl = '/api/invite.svg?' + new URLSearchParams({ room: state.code, origin: url.origin });
  modal('우리 반 초대장', `${session.role === 'host' ? `<figure class="invite-qr">
      <img src="${h(qrUrl)}" width="320" height="320" alt="우리 반 참가 QR 코드">
      <figcaption>휴대폰 카메라로 찍으면 참가 화면이 열려요.</figcaption>
    </figure>` : ''}
    <div class="code-preview"><div class="eyebrow">6자리 참가 코드</div><strong class="room-code">${state.code}</strong></div>
    <label>참가 링크<input id="invite-link" type="text" readonly value="${h(url.href)}"></label>
    <button type="button" class="button primary full" data-action="copy">${icon('copy')} 링크 복사</button>`);
}

async function copyLink() {
  const input = document.querySelector('#invite-link');
  let copied = false;
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(input.value);
      copied = true;
    }
  } catch {
    // The local-network URL may not provide the Clipboard API.
  }
  if (!copied) {
    input.focus();
    input.select();
    copied = document.execCommand('copy');
  }
  message(copied ? '초대 링크를 복사했어요.' : '초대 링크를 선택했어요. 복사해서 보내 주세요.');
}

async function sendRoom(action, body) {
  const current = session;
  const result = await api(`/api/rooms/${current.code}/${action}`, { token: current.token, body });
  accept(result, current);
}

async function teacher(action, extra = {}) {
  await sendRoom('teacher', { action, phase: state.phase, round: state.turn?.number, ...extra });
}

async function showProfile(id) {
  const current = session;
  const result = practice ? profileFor(practice, id) : await api(`/api/rooms/${current.code}/profile/${id}`, { token: current.token });
  if (current !== session) return;
  profile = result;
  showGeneration(result.lives.length - 1);
}

function showGeneration(index) {
  modal('인생 기록장', profileView(profile, index), 'profile-dialog');
  dialog.scrollTop = 0;
  dialog.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
}

function practiceSetup() {
  modal('태어날 캐릭터 고르기', `<form id="practice-form">
    ${sexFields()}
    <button class="button primary full" type="submit">${icon('sprout')} 관심 직업 고르기</button>
  </form>`);
}

function updateInterestPicker(form) {
  const boxes = [...form.querySelectorAll('[name="interests"]')];
  const selected = boxes.filter((box) => box.checked);
  for (const box of boxes) box.disabled = !box.checked && selected.length >= MAX_CAREER_INTERESTS;
  form.querySelector('[data-interest-count]').textContent = `${selected.length}/${MAX_CAREER_INTERESTS} 선택`;
  form.querySelector('[data-interest-names]').replaceChildren(...selected.map((box) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.dataset.action = 'remove-interest';
    chip.dataset.id = box.value;
    chip.textContent = `${box.dataset.title} ×`;
    chip.setAttribute('aria-label', `${box.dataset.title} 선택 해제`);
    return chip;
  }));
}

function openInterestPicker(selected, submitLabel, save) {
  saveInterests = save;
  modal('관심 직업 고르기', interestPickerView(selected, submitLabel), 'game-menu-dialog');
  dialog.scrollTop = 0;
  updateInterestPicker(dialog.querySelector('#interests-form'));
}

function editInterests() {
  if (!state?.me) return;
  const fromGoals = dialog.classList.contains('goals-dialog');
  openInterestPicker(state.me.interests ?? [], '저장하기', async (interests) => {
    if (practice) {
      if (setPlayerInterests(practice, 'me', interests)) updatePractice();
    } else await sendRoom('interests', { interests });
    if (fromGoals) showGoals();
    else dialog.close();
  });
}

function startPractice(sex, interests) {
  const now = Date.now();
  practice = newRoom({ code: 'DEMO', seed: String(now), name: '혼자 체험', hostKey: null, settings: { pace: 'auto', seconds: 0 }, now });
  addPlayer(practice, { id: 'me', name: '나', avatar: selectedAvatar, sex, interests });
  addPlayer(practice, { id: 'art', name: '노을', avatar: 3, sex: 'female' });
  addPlayer(practice, { id: 'money', name: '마루', avatar: 4, sex: 'male' });
  addPlayer(practice, { id: 'bond', name: '초록', avatar: 1, sex: 'female' });
  teacherAction(practice, 'start', {}, now);
  activate({ role: 'demo' }, stateFor(practice, 'me', now));
}

function updatePractice() {
  practice.revision += 1;
  accept(stateFor(practice, 'me'));
}

function practiceChoice(id) {
  const now = Date.now();
  const round = practice.turn.number;
  selectChoice(practice, 'me', { round, scene: state.me.scene.key, choice: id }, now);
  for (const friend of practice.players.slice(1)) {
    while (practice.turn.number === round && !friend.choice) {
      const { scene } = stateFor(practice, friend.id, now).me;
      const options = scene.choices.filter((option) => !option.locked && option.id !== 'successor');
      const score = (option) => (option.effect[friend.id] ?? 0) +
        (option.recurring?.starts.reduce((total, effect) => total + (effect.effect[friend.id] ?? 0), 0) ?? 0) * 2;
      const best = options.sort((left, right) => score(right) - score(left))[0];
      const choice = friend.mode === 'fork' ? (friend.id === 'art' ? 'spirit' : 'child-female') : best?.id ?? 'pass';
      selectChoice(practice, friend.id, { round, scene: scene.key, choice }, now);
    }
  }
  updatePractice();
}

function choose(id) {
  return practice ? practiceChoice(id) : sendRoom('choice', { round: state.turn.number, scene: state.me.scene.key, choice: id });
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target || target.disabled) return;
  const { action, id, index } = target.dataset;
  switch (action) {
    case 'album':
    case 'cinema': {
      const owner=index===undefined ? state.me : profile;
      openAlbum(index===undefined ? owner.life : owner.lives[Number(index)],owner.avatar,owner.name,action==='cinema',albumMode);
      break;
    }
    case 'home': home(); break;
    case 'help': gameMenu(id); break;
    case 'goals': showGoals(); break;
    case 'close': dialog.close(); break;
    case 'share': share(); break;
    case 'copy': void run(copyLink); break;
    case 'create': void run(async () => {
      const info = await api('/api/meta');
      formModal(true, info.hostPinRequired);
    }); break;
    case 'host-reopen': openTeacherForm(); break;
    case 'settings': formModal(false); break;
    case 'resume-host':
    case 'resume-player': void run(() => recover(read(localStorage, lastKey(action.slice(7))))); break;
    case 'avatar':
      selectedAvatar = Number(index);
      for (const item of document.querySelectorAll('.avatar-pick')) item.setAttribute('aria-pressed', String(item === target));
      break;
    case 'practice': practiceSetup(); break;
    case 'edit-interests': editInterests(); break;
    case 'remove-interest': {
      const form = target.closest('#interests-form');
      const box = form?.querySelector(`[name="interests"][value="${CSS.escape(id)}"]`);
      if (box) {
        box.checked = false;
        updateInterestPicker(form);
        if (event.detail === 0) form.querySelector('#interest-search').focus();
      }
      break;
    }
    case 'pane': pane = id; render(); break;
    case 'choice-back': {
      // 선택을 확정하지 않고 목록만 닫습니다. 게임 기록과 진행 상태는 그대로입니다.
      const section = target.closest('details[data-choice-section]');
      if (section?.dataset.choiceSection !== id) break;
      section.open = false;
      const summary = section.querySelector('summary');
      summary?.focus({ preventScroll: true });
      summary?.scrollIntoView({ block: 'nearest' });
      break;
    }
    case 'rank-filter': rank = id; render(); break;
    case 'profile': void run(() => showProfile(id)); break;
    case 'generation': showGeneration(Number(index)); break;
    case 'choose': void run(() => choose(id)); break;
    case 'successor': modal('다음 세대 고르기', `<form id="successor-form">${sexFields()}
      <button type="submit" class="button primary full">다음 세대로 시작하기</button></form>`); break;
    case 'start':
    case 'advance':
    case 'pause':
    case 'resume': void run(() => teacher(action)); break;
    case 'kick': {
      const targetPlayer = state?.players.find((player) => player.id === id);
      if (session?.role !== 'host' || !targetPlayer || !['lobby', 'play'].includes(state.phase)) break;
      const progress = state.phase === 'play' ? ` (${targetPlayer.age}살, ${targetPlayer.generation}대)` : '';
      confirmation('학생 퇴장시키기',
        `${targetPlayer.name}${progress} 학생을 이 방에서 내보낼까요? 이 학생의 참가 정보와 인생 기록이 삭제되고 접속이 끊겨요. 나중에 다시 입장하더라도 0살부터 새로 시작해요. 다른 학생들의 기록은 유지돼요.`,
        'confirm-kick', id);
      break;
    }
    case 'finish': confirmation('전체 게임 마감', '지금까지의 인생과 순위를 우리 반의 최종 기록으로 남길까요?', 'confirm-finish'); break;
    case 'reset-room': resetRoomConfirmation(); break;
    case 'confirm-kick':
    case 'confirm-finish': void run(async () => {
      await teacher(action.slice(8), { playerId: id });
      dialog.close();
    }); break;
  }
});

document.addEventListener('change', (event) => {
  if (event.target.matches('#interests-form [name="interests"]')) updateInterestPicker(event.target.form);
  if (!event.target.matches('#settings-form [name="pace"]')) return;
  const { form, value } = event.target;
  form.elements.seconds.disabled = value !== 'auto';
  form.querySelector('[data-timer-setting]').hidden = value !== 'auto';
  for (const note of form.querySelectorAll('[data-pace-note]')) note.hidden = note.dataset.paceNote !== value;
});

document.addEventListener('input', (event) => {
  if (!['job-search', 'interest-search'].includes(event.target.id)) return;
  const search = event.target.value.trim().toLowerCase();
  let found = false;
  for (const job of dialog.querySelectorAll('.job-guide-entry')) {
    job.hidden = !job.textContent.toLowerCase().includes(search);
    if (!job.hidden) found = true;
  }
  for (const group of dialog.querySelectorAll('.job-guide-category')) {
    const matches = [...group.querySelectorAll('.job-guide-entry')].some((job) => !job.hidden);
    group.hidden = !matches;
    if (search && matches) group.open = true;
    if (!search) group.open = false;
  }
  dialog.querySelector('#job-no-match, #interest-no-match').hidden = found;
});

document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!['join-form', 'settings-form', 'practice-form', 'interests-form', 'host-form', 'successor-form', 'reset-room-form'].includes(form.id)) return;
  event.preventDefault();
  void run(async () => {
    if (form.id === 'reset-room-form') {
      const confirmCode = form.elements.confirmCode.value.trim().toUpperCase();
      if (confirmCode !== state?.code) {
        throw Object.assign(new Error('화면에 표시된 방 코드를 정확히 입력해 주세요.'), { status: 400 });
      }
      await teacher('reset', { confirmCode });
      dialog.close();
      pane = 'play';
      message('방을 초기화했어요. 같은 코드로 새 참가자를 받을 수 있어요.');
      return;
    }
    if (form.id === 'practice-form') {
      const sex = form.elements.sex.value;
      openInterestPicker([], '게임 시작', (interests) => startPractice(sex, interests));
      return;
    }
    if (form.id === 'interests-form') {
      await saveInterests?.(new FormData(form).getAll('interests'));
      return;
    }
    if (form.id === 'successor-form') {
      await choose(`child-${form.elements.sex.value}`);
      return;
    }
    if (form.id === 'host-form') {
      const code = form.elements.code.value.trim().toUpperCase();
      if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) throw Object.assign(new Error('6자리 참가 코드를 확인해 주세요.'), { status: 400 });
      const result = await api(`/api/rooms/${code}/host`, { body: { roomPassword: form.elements.roomPassword.value } });
      activate(result.session, result.state);
      return;
    }
    if (form.id === 'join-form') {
      const code = form.elements.code.value.trim().toUpperCase();
      if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
        message('6자리 참가 코드를 확인해 주세요.');
        return;
      }
      const { nickname, sex } = form.elements;
      const details = { name: nickname.value, avatar: selectedAvatar, sex: sex.value };
      openInterestPicker([], '방에 들어가기', async (interests) => {
        const result = await api(`/api/rooms/${code}/join`, { body: { ...details, interests } });
        activate(result.session, result.state);
      });
      return;
    }
    const fields = form.elements;
    const pace = fields.pace.value;
    const settings = { maxAge: fields.maxAge.valueAsNumber, seconds: pace === 'auto' ? fields.seconds.valueAsNumber : 0, pace };
    if (form.dataset.creating === 'true') {
      const result = await api('/api/rooms', { body: { name: fields.name.value, roomPassword: fields.roomPassword.value, pin: fields.pin?.value, settings } });
      activate(result.session, result.state);
    } else {
      await teacher('settings', { settings });
      dialog.close();
      message('방 설정을 저장했어요.');
    }
  });
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => { saveInterests = null; });
document.addEventListener('visibilitychange', () => void poll());

setupMusic();
render();
syncMusic(null);
const saved = read(sessionStorage, storedSession);
if (saved && (!invitedCode || invitedCode === saved.code)) void run(() => recover(saved));
else if (invitedCode) document.querySelector('#join').scrollIntoView();
setInterval(updateClock, 250);
setInterval(() => void poll(), ROOM_POLL_INTERVAL);
