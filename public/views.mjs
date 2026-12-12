import { peopleView } from './relationships.mjs';
import { keepsakeView, memoryView, stageView } from './keepsakes.mjs';
import { musicControls } from './music.mjs';
import { appearance, landscape, portrait } from './portrait.mjs';
import { AVATARS, CAREER_CREDENTIALS, CAREER_GROUPS, CAREER_PROMOTIONS, CAREERS, MAX_CAREER_INTERESTS, STAGES, STATS, isStartingCareer } from './content.mjs';
import { CAPACITY, MODES, PASS, RANKS, stageAt } from './game.mjs';
import { assets, IDOL_GRADUATION_ART_MIN, SEXES, careerGoals, careerGrowth, careerInterestGoals, careerPay, careerStatMinimum, lifeBadges, pathNotes, pathOf,
  retirementAge, retirementLumpSum, retirementNetPension, retirementPayout, retirementTax } from './life.mjs';
import { avatar, changes, escapeHtml as h, icon, numeral, statGrid } from './ui.mjs';
import { moneyText, statNumber, statText } from './units.mjs';
import { jobLoad, statusView } from './wellbeing.mjs';
import { traitsView } from './traits.mjs';
import { workStoryIntro, workStoryStatus } from './work-stories.mjs';

const rankInfo = { ...STATS, money: { ...STATS.money, label: '총자산' }, joy: { ...STATS.joy, label: '평생 행복' },
  age: { label: '장수', mark: 'clock', color: 'mint' } };
const stageNames = STAGES.map((stage) => `<li>${stage.label}</li>`).join('');
const lifeCaption = (player) => `${player.age}살 · ${CAREERS[player.career]?.title ?? '직업 없음'}`;
const button = (action, label, mark, type = 'secondary', extra = '') =>
  `<button type="button" class="button ${type}" data-action="${action}" ${extra}>${mark ? icon(mark) : ''}<span>${label}</span></button>`;

export function topView(session, state) {
  const teacher = session?.role === 'host';
  const playing = state && state.phase !== 'lobby';
  const tag = session?.role === 'demo' ? '혼자 체험' : teacher ? '교사 진행실' : '교실 인생 게임';
  return `<div class="shell topbar">
    <button class="brand" type="button" data-action="home" aria-label="100년 홈"><img src="/art/icon.svg" alt="" width="36" height="36"><span>100년<small>우리들의 인생 기록장</small></span></button>
    <div class="top-actions">
      <span class="top-tag"><i></i>${tag}</span>
      ${session && session.role !== 'demo' && state ? button('share', teacher ? '초대 QR' : '초대 링크', teacher ? 'qr' : 'link', 'quiet') : ''}
      ${button('help', playing ? '메뉴' : '게임 안내', playing ? 'settings' : 'book', 'quiet')}
    </div>
  </div>`;
}


function jobRequirementList(id, job, life) {
  if (id === 'idol') return [
    ...Object.entries(IDOL_GRADUATION_ART_MIN).map(([age, art]) =>
      `${age}살 졸업 오디션 · 창의력 ${statText('art', art)} 이상`),
    '연습생은 무급 · 공연예술학교에서 수업과 훈련 병행',
  ];
  const need = Object.entries(job.need ?? {}).map(([stat, minimum]) => {
    const threshold = life && !job.promotionFrom ? careerStatMinimum(life, id, stat, minimum) : minimum;
    return `${STATS[stat].label} ${statText(stat, threshold)}`;
  });
  return [
    job.promotionFrom && `${CAREERS[job.promotionFrom].title} 경력 ${job.minYears}년 이상`,
    CAREER_CREDENTIALS[job.education],
    ...need,
    job.requiresGraduate && '관련 대학원 수료',
    job.requiresNursingTeaching && '간호학과 재학 중 교직이수',
    job.requiresNurseLicense && '간호사 면허',
    job.latestStart && `${job.latestStart}살까지 지원`,
    job.startup && `시작 비용 ${moneyText(job.startup)}`,
  ].filter(Boolean);
}

// 승진·전직이 갈라지면 각 경로를 독립적으로 표시합니다.
function careerPromotionPaths(id, ancestors = new Set([id])) {
  const next = Object.entries(CAREER_PROMOTIONS)
    .filter(([, position]) => position.from === id).map(([nextId]) => nextId);
  if (id === 'athlete') next.push('coach'); // 선수에서 지도자로 이동하는 별도의 전직 경로
  return next.filter((nextId) => !ancestors.has(nextId)).flatMap((nextId) => {
    const paths = careerPromotionPaths(nextId, new Set([...ancestors, nextId]));
    return paths.length ? paths.map((path) => [nextId, ...path]) : [[nextId]];
  });
}

function jobGuide(life) {
  const path = life && pathOf(life);
  const current = path?.retired === null && !life.end && path.service?.status !== 'serving' ? careerPay(life) : null;
  const payParts = current && [
    `경력 ${current.years}년`, `기본 ${moneyText(current.base)}`, `성장 방식 ${current.track}`,
    current.transfer && `관련 경력 ${current.transfer}년 인정`,
    current.experience && `경력 +${moneyText(current.experience)}`, current.skill && `${STATS[current.stat].label} +${moneyText(current.skill)}`,
    current.education && `대학원 +${moneyText(current.education)}`,
  ].filter(Boolean).join(' · ');
  const baseCareers = Object.entries(CAREERS).filter(([, job]) => !job.promotionFrom && !job.legacyPromotion);
  return `
    ${current ? `<section class="current-pay"><strong>${h(CAREERS[life.career].title)} · 연봉 ${moneyText(current.total)}</strong>
      <p class="field-note">${h(payParts)}</p></section>` : ''}
    <label class="job-search-label">직업 찾기<input id="job-search" type="search" placeholder="직업명이나 승진 직급 검색" autocomplete="off"></label>
    <p class="field-note job-guide-intro">${baseCareers.length}개 직업 · 누르면 승진 경로와 조건을 볼 수 있어요.</p>
    <p class="field-note" id="job-no-match" role="status" hidden>찾는 직업이 없어요.</p>
    <div class="job-guide-categories">${CAREER_GROUPS.map((group) => `<details class="job-guide-category" data-job-category="${group.id}">
      <summary>${h(group.title)} <span>${baseCareers.filter(([, job]) => job.group === group.id).length}개</span></summary>
      <ul class="job-guide-list">${baseCareers.filter(([, job]) => job.group === group.id).map(([id, job]) => {
      const growth = careerGrowth(id);
      const burden = jobLoad(id);
      const growthLine = growth.steps.length ? `${growth.steps.join('·')}년차 이후 +${moneyText(growth.raise)}씩` : '경력 자동 증가 없음 · 승급 시 연봉 상승';
      const requirements = jobRequirementList(id, job, life);
      const requirementText = requirements.join(' · ') || '별도 조건 없음';
      const summaryRequirements = requirements.length > 2
        ? `${requirements.slice(0, 2).join(' · ')} 외 ${requirements.length - 2}개`
        : requirementText;
      const routes = careerPromotionPaths(id);
      let familyId = life?.career;
      while (familyId && CAREERS[familyId]?.promotionFrom) familyId = CAREERS[familyId].promotionFrom;
      const inFamily = familyId === id;
      const routeHtml = routes.length ? `<div class="job-route-start">
        <strong>${h(job.title)}</strong><span>시작 · 초기 연봉 ${moneyText(job.wage)}</span>
      </div>
      <div class="job-route-branches${routes.length > 1 ? ' multiple' : ''}">
        ${routes.map((route, index) => `<section class="job-route-branch">
          ${routes.length > 1 ? `<span class="job-route-label">경로 ${index + 1} · ${h(CAREERS[route.at(-1)].title)}</span>` : ''}
          <ol class="job-promotion-route">
            ${route.map((positionId) => {
              const position = CAREERS[positionId];
              const fromAthlete = id === 'athlete' && positionId === 'coach';
              const requirements = fromAthlete
                ? ['운동선수 경력 3년 이상 (주전·스타 선수 경력 합산)', CAREER_CREDENTIALS.sportsCoach,
                  ...Object.entries(position.need ?? {}).map(([stat, value]) =>
                    `${STATS[stat].label} ${statText(stat, value)}`)]
                : jobRequirementList(positionId, position, null);
              const kind = fromAthlete || position.routeType === '전직' ? '전직'
                : position.routeType === '성장' ? '성장' : '승진';
              return `<li class="job-promotion-step">
                <div><strong>${h(position.title)}</strong><span>기본 연봉 ${moneyText(position.wage)}${positionId === 'soloArtist' ? ' · 연령 제한 없음' : ''}</span></div>
                <p>${kind} · ${h(requirements.join(' · ') || '별도 조건 없음')}</p>
              </li>`;
            }).join('')}
          </ol>
        </section>`).join('')}
      </div>` : `<div class="job-no-promotion">
        <strong>별도 승진 단계 없음</strong>
        <p>현재 직업에서 경력을 쌓거나 다른 직업으로 이직할 수 있어요.</p>
      </div>`;
      return `<li class="job-guide-entry">
        <details class="job-guide-card">
          <summary class="job-guide-trigger">
            <span class="job-guide-heading">
              <strong class="job-guide-title">${h(job.title)}</strong>
              ${inFamily ? '<span class="job-current-indicator">현재 경력</span>' : ''}
              <span class="job-guide-expand" aria-hidden="true">⌄</span>
            </span>
            <span class="job-guide-facts">
              <span>초기 연봉 <b>${moneyText(job.wage)}</b></span>
              <span class="job-growth-tag">${h(growth.label)}</span>
            </span>
            <span class="job-guide-summary-req"><b>지원 조건</b> ${h(summaryRequirements)}</span>
          </summary>
          <div class="job-guide-detail">
            <p class="job-guide-description">${h(job.detail)}</p>
            ${workStoryIntro(id) ? `<p class="job-story"><strong>일터 이야기</strong> ${h(workStoryIntro(id))}</p>` : ''}
            <p class="job-guide-full-req"><strong>지원 조건</strong> ${h(requirementText)}</p>
            <div class="job-guide-details-meta">
              <span><b>연봉 성장</b> ${h(growthLine)}</span>
              <span><b>활동 기간</b> ${Number.isFinite(retirementAge(id)) ? `${retirementAge(id)}세까지` : '연령 제한 없음'}</span>
              <span><b>업무 부담</b> ${burden <= 10 ? '낮음' : burden <= 13 ? '보통' : '높음'}</span>
              ${job.payStat && job.wage ? `<span><b>연봉에 유리한 능력</b> ${STATS[job.payStat].label}</span>` : ''}
            </div>
            <section class="job-promotion-detail">
              <h4>${routes.length ? '승진·전직 경로와 필요 조건' : '성장 방식'}</h4>
              ${routeHtml}
            </section>
          </div>
        </details>
      </li>`;
    }).join('')}</ul></details>`).join('')}</div>
    <p class="job-guide-footnote">직업과 진학 조건은 게임 속 기준이에요.</p>`;
}

function goalTargets(life, interests = []) {
  if (!life || life.end || pathOf(life).retired !== null) return {};
  const targets = {};
  const goals = [...careerGoals(life), ...careerInterestGoals(life, interests)];
  for (const goal of goals) {
    if (goal.closed || goal.active) continue;
    for (const check of [...(goal.preparation ?? []), ...goal.checks]) {
      const { id, met, required } = check;
      if (met || !STATS[id] || !Number.isFinite(required)) continue;
      if (!targets[id] || targets[id].required > required) targets[id] = { ...check, title: goal.title };
    }
  }
  return targets;
}

function wellbeingView(life, mode) {
  const { stress, connection, average } = statusView(life);
  const conditions = [
    { name: '피로', item: stress, warn: stress.level >= 3 },
    { name: '유대', item: connection, warn: connection.level <= 1 },
  ];
  const hints = conditions.filter(({ item, warn }) => item.hint && (mode === 'guide' || (mode === 'play' && warn)));
  return `<div class="wellbeing">
    ${conditions.map(({ name, item, warn }) => `<span class="condition${warn ? ' needs-care' : ''}">
      <b>${name}</b><span class="condition-mark" aria-hidden="true">${Array.from({ length: 5 },
        (_, level) => `<i${level <= item.level ? ' class="filled"' : ''}></i>`).join('')}</span>
      <strong>${h(item.label)}</strong></span>`).join('')}
    ${hints.map(({ name, item }) => `<p class="condition-hint"><b>${name}</b> ${h(item.hint)}</p>`).join('')}
  </div>
  ${mode === 'profile' ? `<p class="life-extra">${icon('sun')} <strong>평생 행복 ${statText('joy', average)}</strong>
    <span>살아온 해마다 기록한 행복의 평균이에요.</span></p>` : ''}`;
}

const statHints = {
  health: '쉬는 날을 갖거나 치료를 받아 몸을 돌봐요. 건강이 낮으면 병에 걸리기 쉬워요.',
  joy: '마음에 드는 취미를 꾸준히 하거나 가까운 사람과 시간을 보내요. 매년의 행복이 평생 행복에 쌓여요.',
  learning: '독서로 생각을 넓히거나 과학을 탐구해요. 학교를 마치면 전공에 맞는 일에 지원할 수 있어요.',
  art: '기타를 치고 곡을 쓰거나 그림과 글로 나만의 이야기를 만들어요.',
  tech: '공예와 도예로 손기술을 익히고 게임 개발로 코딩에 도전해요. 직업훈련도 눈여겨보세요.',
  bond: '친구들과 노래를 맞추거나 여행을 떠나 보세요. 소통력은 대화하는 솜씨, 유대는 사람들과 가까운 정도예요.',
  sport: '축구·수영·달리기처럼 기술을 익히는 운동을 해요. 운동선수가 꿈이라면 운동부 경력도 쌓아요.',
  money: '수입에서 생활비와 저축을 빼고 남은 현금이에요. 자금 막대의 기준은 1억원이고, 진로에 더 큰돈이 필요하면 그 금액을 기준으로 해요.',
};

const careerExamples = {
  learning: ['teacher', 'lab', 'doctor'], art: ['webtoon', 'creator', 'designer'],
  tech: ['developer', 'mechanic', 'baker'], bond: ['counselor', 'nurse', 'shop'],
  sport: ['athlete', 'firefighter', 'fitnessTrainer'],
};

function statGuide(life, interests = [], focus) {
  const targets = goalTargets(life, interests);
  const keys = Object.keys(STATS);
  if (keys.includes(focus)) keys.sort((a, b) => Number(b === focus) - Number(a === focus));
  return `<p class="field-note">건강·행복은 100점, 다섯 능력은 1,000점까지예요. 자금은 만원 단위예요. 1억원을 넘어도 계속 모을 수 있어요.</p>
    <div class="stat-guide">${keys.map((key) => {
      const item = STATS[key];
      const goal = targets[key];
      const options = new Set([life?.career, ...interests, ...(careerExamples[key] ?? [])]);
      const jobs = [...options].map((id) => CAREERS[id]).filter((job) => job?.wage && job.payStat === key).slice(0, 3);
      return `<details class="${item.color}"${key === focus ? ' open' : ''}>
        <summary>${icon(item.mark)} ${item.label}${life ? `<strong>${statText(key, life.stats[key] ?? 0)}</strong>` : ''}</summary>
        <p>${statHints[key]}</p>
        ${goal ? `<p class="guide-target">${icon('flag')} ${h(goal.title)} 목표 · ${numeral(goal.required)}${h(goal.unit)}까지
          ${numeral(goal.required - goal.current)}${h(goal.unit)} 남았어요.</p>` : ''}
        ${jobs.length ? `<p class="field-note">연봉에 반영되는 직업 · ${jobs.map(({ title }) => h(title)).join(' · ')}</p>` : ''}
      </details>`;
    }).join('')}</div>
    <p class="field-note">${icon('flag')} 깃발은 관심 직업이나 승진에 더 필요한 능력이에요. 여러 목표가 있으면 가장 가까운 기준에 선을 그어요. 능력이 높아지면 한 번에 오르는 폭이 작아져요.</p>
    <h3>피로와 유대</h3>
    <p class="field-note">몸과 마음의 상태를 다섯 단계로 보여 줘요. 피로가 쌓이면 쉬고, 유대가 약해지면 주변 사람과 시간을 보내 보세요.</p>
    ${life ? wellbeingView(life, 'guide') : ''}`;
}

export function gameMenuView(page, life, interests) {
  const jobs = page === 'jobs';
  const stats = page === 'stats' || page?.startsWith('stats-');
  return `<nav class="tabs menu-tabs" aria-label="게임 메뉴">
    ${button('help', '플레이 팁', 'book', 'quiet', `data-id="tips" aria-pressed="${!jobs && !stats}"`)}
    ${button('help', '능력 키우기', 'sprout', 'quiet', `data-id="stats" aria-pressed="${Boolean(stats)}"`)}
    ${button('help', '직업 안내', 'settings', 'quiet', `data-id="jobs" aria-pressed="${jobs}"`)}
  </nav>
  ${jobs ? jobGuide(life) : stats ? statGuide(life, interests, page.slice(6)) : `<ul class="help-list">
    <li><b>한 해씩 성장</b><p>일상 선택으로 한 살 자라요. 여가·진학·치료·저축은 나이가 그대로예요. 8살부터 익힌 취미는 어른이 돼서 일터의 특별한 제안으로 이어져요.</p></li>
    <li><b>직업과 승진</b><p>‘진로 목표’에서 원하는 일을 고르면 더 필요한 능력에 깃발이 붙어요. 필요한 능력을 키울 수 있는 활동에는 직업 이름이 붙어요.</p></li>
    <li><b>돈과 건강</b><p>‘올해 기본 변화’를 펼치면 수입과 생활비를 볼 수 있어요. 피로가 쌓이거나 유대가 약해지면 능력치 아래에 조언이 나타나요.</p></li>
    <li><b>노후 준비</b><p>적금은 연 4% 복리로 계산해요. 만원 미만의 이자도 다음 해로 이월해요. 중년과 노년에는 2년 만기 국채·펀드·주식에 투자할 수 있어요.</p></li>
    <li><b>인생 결산과 다음 세대</b><p>기록장에서 회상을 다시 보고 결산 이미지를 저장해요. 영혼으로 머물다 다음 세대로 이어 갈 수도 있어요. 9살에 앞 세대의 상자를 열면 16살에 이야기가 이어져요.</p></li>
  </ul>`}`;
}

export function sexFields() {
  return `<fieldset class="sex-picker"><legend>캐릭터 성별</legend><div>${Object.entries(SEXES).map(([sex, label]) =>
    `<label><input type="radio" name="sex" value="${sex}" required> ${avatar(0, 'alive', sex)} ${label}</label>`).join('')}</div></fieldset>`;
}

export function interestPickerView(selected, submitLabel) {
  const jobs = Object.entries(CAREERS).filter(([id]) => isStartingCareer(id));
  return `<form id="interests-form">
    <p class="field-note">최대 ${MAX_CAREER_INTERESTS}개까지 고를 수 있어요. 비워 두고 시작해도 돼요.</p>
    <label for="interest-search">직업 검색<input id="interest-search" type="search" placeholder="예 교사, 의사, 가수" autocomplete="off"></label>
    <div class="interest-selection"><strong data-interest-count aria-live="polite"></strong><div data-interest-names></div></div>
    <div class="job-guide-categories interest-options">
      ${CAREER_GROUPS.map(({ id: group, title }) => `<details class="job-guide-category">
        <summary>${h(title)} ${icon('down')}</summary>
        <div class="interest-list">${jobs.filter(([, job]) => job.group === group).map(([id, job]) => `
          <label class="job-guide-entry interest-option">
            <input type="checkbox" name="interests" value="${h(id)}" data-title="${h(job.title)}" ${selected.includes(id) ? 'checked' : ''}>
            <span>${h(job.title)}${workStoryIntro(id) ? '<small class="interest-story">일터 이야기</small>' : ''}</span>
          </label>`).join('')}</div>
      </details>`).join('')}
      <p class="field-note" id="interest-no-match" hidden>검색한 직업을 찾을 수 없어요.</p>
    </div>
    <button type="submit" class="button primary full">${h(submitLabel)} ${icon('arrow')}</button>
  </form>`;
}

export function homeView(code, selected, saved) {
  const classroom = AVATARS.map((item, index) => avatar(index)).join('');
  const villagers = [[1, 'male', 42, 'farmer'], [3, 'female', 17], [0, 'male', 9],
    [2, 'female', 30, 'doctor'], [4, 'male', 71]].map(([index, sex, age, career]) =>
      portrait(index, sex, age, appearance({age, career}, {school:'general'}))).join('');
  return `<div class="shell home">
    <section class="home-hero">
      <div class="hero-copy">
        <div class="eyebrow">${icon('sprout')} 우리들의 인생 기록장</div>
        <h1>같은 마을,<br> 다른 <em>인생.</em></h1>
        <p>한 해씩 선택하며 나만의 인생을 만들어 봐요.</p>
        <div class="hero-actions">
          <a class="button primary" href="#join">${icon('users')} 학생 참가</a>
          ${button('practice', '혼자 체험', 'play')}
          <a class="button" href="#teacher">${icon('board')} 교사</a>
        </div>
      </div>
      <figure class="world-card">
        <img src="/art/village.svg" alt="마을에 모인 학생과 어른들" width="384" height="218" fetchpriority="high">
        <div class="town-party" aria-hidden="true">${villagers}</div>
        <figcaption><span>${icon('sun')} 100년 마을</span></figcaption>
      </figure>
    </section>
    ${musicControls()}
    <div class="chapter-road"><span>인생의 여정</span><ol>${stageNames}<li>그다음 이야기</li></ol></div>
    <section class="entry-grid" aria-label="게임 시작">
      <article id="join" class="panel entry-panel">
        <div class="entry-top"><span class="tile-icon mint">${icon('users')}</span><span class="eyebrow">학생</span></div>
        <h2>친구들과 시작하기</h2>
        <p class="subtle">${code ? '초대 코드가 입력돼 있어요. 별명을 골라 주세요.' : '선생님이 알려 준 방 코드로 참가해요.'} 게임이 이미 시작됐어도 참가할 수 있고, 0살부터 시작해요.</p>
        <form id="join-form">
          <div class="join-fields">
            <label>참가 코드<input name="code" type="text" placeholder="예  ABC234" value="${h(code)}" required minlength="6" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
            <label>별명<input name="nickname" type="text" placeholder="게임에서 쓸 별명" required maxlength="14" autocomplete="off"></label>
          </div>
          ${sexFields()}
          <fieldset class="avatars"><legend>캐릭터</legend><div>${AVATARS.map((item, index) =>
            `<button class="avatar-pick" type="button" data-action="avatar" data-index="${index}" aria-label="${item.name} 캐릭터" title="${item.name}" aria-pressed="${index === selected}">${avatar(index)}</button>`).join('')}</div></fieldset>
          <button class="button primary" type="submit">관심 직업 고르기 ${icon('arrow')}</button>
        </form>
        ${saved.player ? button('resume-player', '지난 인생 이어 하기', 'book', 'quiet') : ''}
      </article>
      <article id="teacher" class="panel entry-panel teacher-entry">
        <div class="entry-top"><span class="tile-icon amber">${icon('board')}</span><span class="eyebrow">교사</span></div>
        <h2>우리 반 방 만들기</h2>
        <p class="subtle">최대 20명 · 방을 만들고 QR로 초대하세요.</p>
        <div class="chalkboard" aria-hidden="true"><div>우리 반 마을<span>0살 → 100살</span></div><div class="classroom">${classroom}</div></div>
        ${button('create', '교사 방 만들기', 'arrow', 'dark')}
        ${button('host-reopen', '코드로 교사 방 열기', 'lock', 'quiet')}
        ${saved.host ? button('resume-host', '지난 진행실 열기', 'clock', 'quiet') : ''}
      </article>
    </section>
  </div>`;
}

export function settingsFields(settings, { creating = false, started = false, pinRequired = false } = {}) {
  const { maxAge, seconds, pace } = settings;
  const automatic = pace === 'auto';
  return `
    ${creating ? '<label>방 이름<input name="name" maxlength="30" value="우리 반 100년" required autocomplete="off"></label>' : ''}
    <div class="form-grid">
      <label>한 삶의 최대 나이<input name="maxAge" type="number" min="80" max="110" value="${maxAge}" required ${started ? 'disabled' : ''}></label>
      <label>진행 방식<select name="pace">
        ${!started || pace === 'personal' ? `<option value="personal" ${pace === 'personal' ? 'selected' : ''}>각자 진행</option>` : ''}
        <option value="auto" ${pace === 'auto' ? 'selected' : ''}>자동 진행</option>
        <option value="manual" ${pace === 'manual' ? 'selected' : ''}>교사가 넘기기</option>
      </select></label>
      <label data-timer-setting ${automatic ? '' : 'hidden'}>선택 시간 (초)<input name="seconds" type="number" min="0" max="180" value="${seconds}" required ${automatic ? '' : 'disabled'}></label>
    </div>
    <p class="field-note" data-pace-note="personal" ${pace === 'personal' ? '' : 'hidden'}>학생마다 자기 속도로 진행해요.</p>
    <p class="field-note" data-pace-note="auto" ${automatic ? '' : 'hidden'}>전원이 선택하거나 제한 시간(10~180초)이 끝나면 다음 해로 넘어가요. 0초는 시간 제한이 없어요.</p>
    <p class="field-note" data-pace-note="manual" ${pace === 'manual' ? '' : 'hidden'}>학생들이 선택하면 교사가 올해를 마감해요.</p>
    ${creating ? '<label>이 방의 교사 비밀번호<input name="roomPassword" type="password" required minlength="4" maxlength="32" autocomplete="new-password" placeholder="4~32자로 새로 정해요"></label><p class="field-note">다른 기기에서 이 방을 이어 열 때 써요. 학생은 참가 코드와 별명으로 들어와요.</p>' : ''}
    ${pinRequired ? '<label>서버 방 열기 암호<input name="pin" type="password" required autocomplete="current-password"></label>' : ''}
  `;
}

function phaseLabel(state) {
  if (state.paused) return '일시정지';
  return { lobby: '입장 중', play: '선택 중', ended: '이야기 마감' }[state.phase];
}

function lifeStage(life, stage) {
  if (life.age < 3) return '아기 시절';
  if (life.age >= 7 && life.age <= 12) return '초등학교';
  if (life.age >= 13 && life.age <= 15) return '중학교';
  if (life.age >= 16 && life.age <= 18) return pathOf(life).school === 'outside' ? '학교 밖에서 배우기' : '고등학교';
  return stage.label;
}

function villageCast(me, look) {
  const figure = (index, sex, age, style, self=false) => !look || (self && me.mode === 'spirit')
    ? avatar(index, self ? me.mode : 'alive', sex)
    : `<span class="avatar">${portrait(index, sex, age, style)}</span>`;
  const path = pathOf(me.life);
  const member = (label, image, role) =>
    `<span class="village-person ${role}">${image}<span class="village-person-label">${h(label)}</span></span>`;
  const family = [member('나', figure(me.avatar, path.sex, me.age, look, true), 'village-self')];
  const people = peopleView(me.life);
  const companion = person => person && appearance({age:person.age, career:person.career},
    person.age>=65 ? {retired:65} : {});
  const partner = people.find(p=>p.id==='partner');
  const spouse = path.sex === 'female' ? 'male' : 'female';
  if (path.married !== null && !partner?.deceased) family.push(member(path.romance?.name ?? '배우자',
    figure((me.avatar + 3) % AVATARS.length, spouse, partner?.age ?? me.age, companion(partner)), 'village-spouse'));
  for (const [index, born] of path.children.entries()) {
    const age = Math.max(0, me.age - born);
    const label = `${index === 0 ? '첫째' : '둘째'} · ${age}살`;
    const role = age < 7 ? 'village-young' : age < 19 ? 'village-child' : 'village-grown';
    const child = people.find(p=>p.id==='child'+index);
    const sex = child?.sex ?? ((born + index + me.avatar) % 2 ? 'female' : 'male');
    family.push(member(label, figure((me.avatar + 1 + 3 * index) % AVATARS.length, sex, age, companion(child)), role));
  }
  return `<div class="village-cast" role="group" aria-label="${family.length > 1 ? '마을의 나와 가족' : '마을의 내 캐릭터'}">${family.join('')}</div>`;
}

function roomHero(session, state) {
  const teacher = session.role === 'host';
  const me = state.me;
  const stage = me && STAGES[stageAt(me.age)];
  const title = teacher ? '교사 진행실' : state.phase === 'lobby' ? '첫해를 기다리는 중' : `${h(me.name)}의 인생`;
  const sub = teacher ? h(state.name) : state.phase === 'lobby' ? h(state.name) :
    me.mode === 'alive' ? lifeStage(me.life, stage) : MODES[me.mode];
  const heroTone = me?.mode === 'spirit' ? 'spirit-hero' : '';
  const yearLabel = state.phase === 'lobby' ? '새 이야기' :
    state.settings.pace === 'personal' ? me ? `${me.age}살의 마을` : '각자 진행' : `마을 ${state.year}년차`;
  return `<section class="room-hero ${teacher ? '' : 'player-hero'} ${heroTone}">
    <div class="room-hero-main">
      <div class="eyebrow"><i class="status-dot"></i> ${session.role === 'demo' ? '혼자 체험' : `방 ${state.code}`} <span class="sep">/</span> ${phaseLabel(state)}</div>
      <div class="room-title">${teacher ? `<span class="tile-icon mint">${icon('board')}</span>` : ''}
        <div><h1>${title}</h1><p>${sub}</p></div>
      </div>
      ${teacher || state.phase === 'lobby' ? '' : `<div class="life-chips"><span>${me.generation}대</span><span>${me.age}살</span>${lifeBadges(me.life).map((badge) => `<span>${h(badge)}</span>`).join('')}</div>`}
    </div>
    <div class="room-hero-art"><img src="/art/village.svg" alt="" width="384" height="218">
      <span class="village-year">${icon('sun')} ${yearLabel}</span>
      ${teacher ? '' : villageCast(me)}
    </div>
  </section>`;
}

function playerScene(me, workplace) {
  const { life } = me;
  const stage = lifeStage(life, STAGES[stageAt(me.age)]);
  const badge = workplace?.record ? '완성' : workplace?.title ? '진행 중' : '';
  const path = pathOf(life);
  const badges = lifeBadges(life).filter((label) => label !== SEXES[path.sex]);
  if (path.romance && path.romance.deceasedAt == null) badges.push(`${path.married !== null ? '배우자' : '연인'} ${path.romance.name} · 애정 ${affectionLabel(path.romance)}`);
  const look = appearance(life, path);
  return `<section class="room-hero play-portrait${me.mode === 'spirit' ? ' spirit-hero' : ''}">
    <div class="room-hero-art" data-room="${look.room}">
      ${stageView(life,look,me.mode) || landscape(look)}
      <span class="scene-place">${h(look.place)}</span>
      ${villageCast(me, look)}
      ${badge ? `<span class="scene-medal" aria-label="${h(workplace.title)} ${badge}" title="${h(workplace.title)}">${icon(workplace.record ? 'trophy' : workplace.mark)}</span>` : ''}
    </div>
    <div class="play-identity">
      <h1>${h(me.name)} <span>${life.generation > 1 ? `${life.generation}대 · ` : ''}${me.age}살</span></h1>
      <p>${h(me.mode === 'alive' ? badges.join(' · ') || stage : MODES[me.mode])}</p>
    </div>
  </section>`;
}

function roster(players, { teacher = false, lobby = false, kickable = false, meId } = {}) {
  if (!players.length) return `<div class="empty">${icon('users')}<strong>아직 참가자가 없어요</strong><span>참가 코드나 초대 링크를 친구들에게 알려 주세요.</span></div>`;
  return `<div class="roster">${players.map((player) => `<article class="person">
    <button type="button" class="person-main" data-action="profile" data-id="${player.id}" data-focus="profile-${player.id}">
      ${avatar(player.avatar, player.mode, player.sex)}
      <span><strong>${h(player.name)}${player.id === meId ? ' <small>나</small>' : ''}</strong>
      <span class="person-caption">${lobby ? '대기실에 있어요' : h(lifeCaption(player))}</span>
      ${!lobby && player.mode !== 'alive' ? `<span class="person-caption">${MODES[player.mode]}</span>` : ''}</span>
    </button>
    ${teacher && !lobby ? `<span class="small-badge ${player.submitted ? 'mint' : 'paper'}">${player.submitted ? '제출' : '대기'}</span>` : ''}
    ${kickable ? `<button type="button" class="person-kick" aria-label="${h(player.name)} 퇴장시키기" data-action="kick" data-id="${player.id}">퇴장</button>` : ''}
  </article>`).join('')}</div>`;
}

function settingsSummary(settings) {
  const personal = settings.pace === 'personal';
  return `<dl class="settings-summary">
    <div><dt>일상 선택마다</dt><dd>1년</dd></div>
    <div><dt>최대 나이</dt><dd>${settings.maxAge}살</dd></div>
    <div><dt>진행 방식</dt><dd>${personal ? '각자 진행' : settings.pace === 'auto' ? '자동 진행' : '교사가 넘기기'}</dd></div>
    ${personal ? '' : `<div><dt>선택 시간</dt><dd>${settings.pace === 'auto' && settings.seconds ? `${settings.seconds}초` : '시간 제한 없음'}</dd></div>`}
  </dl>`;
}

function lobbyView(session, state) {
  const teacher = session.role === 'host';
  return `<div class="room-grid">
    <section class="panel section-panel">
      <div class="section-heading"><div class="eyebrow">${icon('users')} 대기실</div><span class="small-badge mint">${state.players.length} / ${CAPACITY}명</span></div>
      <h2>${teacher ? '참가자' : '함께할 친구들'}</h2>
      <p class="subtle">${teacher ? '학생이 모이면 게임을 시작하세요.' : '선생님이 시작하면 첫 번째 인생 선택이 열려요.'}</p>
      ${state.me ? careerInterestsView(state.me) : ''}
      ${roster(state.players, { teacher, kickable: teacher, lobby: true, meId: state.me?.id })}
    </section>
    <aside class="stack">
      <section class="panel section-panel code-panel">
        <div class="eyebrow">${icon('link')} 참가 코드</div>
        <strong class="room-code">${state.code}</strong>
        ${teacher ? button('share', '초대 QR 크게 보기', 'qr') : button('share', '초대 링크 열기', 'copy')}
      </section>
      <section class="panel section-panel">
        <div class="section-heading"><h2>방 설정</h2>${teacher ? button('settings', '변경', 'settings', 'quiet') : ''}</div>
        ${settingsSummary(state.settings)}
        ${teacher ? button('start', '게임 시작', 'play', 'primary full', state.players.length ? 'data-focus="start"' : 'disabled') : ''}
      </section>
    </aside>
  </div>`;
}

function navigation(session, pane, state, inLife = false) {
  const teacher = session.role === 'host';
  const labels = [['play', teacher ? '진행 현황' : '내 인생', teacher ? 'board' : 'book'],
    ['friends', `친구들 ${state.players.length}`, 'users'], ['rank', '순위', 'trophy']];
  return `<nav class="tabs" aria-label="게임 메뉴">${labels.map(([id, label, mark]) =>
    `<button type="button" data-action="pane" data-id="${id}" data-focus="pane-${id}" ${pane === id ? 'aria-current="page"' : ''}>${icon(mark)} ${label}</button>`).join('')}
    ${inLife && state.me.mode === 'alive' ? button('goals', '진로 목표', 'flag', 'quiet') : ''}
    ${inLife ? button('profile', '기록장', 'book', 'quiet', `data-id="${state.me.id}" aria-label="인생 기록장"`) : ''}
  </nav>`;
}

function roundMeta(state, sceneLabel) {
  const personal = state.settings.pace === 'personal' || state.code === 'DEMO';
  if (sceneLabel === '' && personal) return '';
  return `<div class="section-heading round-meta">
    <div class="eyebrow">${sceneLabel ?? (personal ? '각자 진행' : `마을 ${state.turn.to}년차`)}</div>
    ${personal ? '' : `<span class="timer" data-clock>${icon('clock')} <b></b></span>`}
  </div>`;
}

function sourceLine(source) {
  const term = [source.term, source.years && `${source.years}년 동안`].filter(Boolean).join(' · ');
  return `<span class="effect-row"><span class="effect-caption">${h(source.label)}${term ? ` <small>${h(term)}</small>` : ''}</span>
    <span class="delta-list">${changes(source.effect)}</span></span>`;
}

function recurringView(option, bonus) {
  if (!option.recurring) return '';
  const { starts, stops } = option.recurring;
  const when = bonus ? '올해부터' : '다음 해부터';
  const end = option.action?.kind === 'service' ? '복무 중 잠시 멈춰요' : `${when} 끝나요`;
  return `<span class="choice-recurring">
    ${starts.length ? `<span class="effect-label">${icon('clock')} ${when} 매년</span>${starts.map(sourceLine).join('')}` : ''}
    ${stops.length ? `<span class="effect-stop"><b>${end}</b> <span>${stops.map(h).join(' · ')}</span></span>` : ''}
  </span>`;
}

function yearlyView(scene) {
  if (!scene.yearly?.length) return '';
  return `<details class="year-effects">
    <summary data-focus="year-effects"><strong>올해 기본 변화</strong><span class="delta-list">${changes(scene.base) || '<span>합계 변화 없음</span>'}</span></summary>
    <div class="year-effect-rows">${scene.yearly.map(sourceLine).join('')}</div>
  </details>`;
}

function conditionView(option) {
  if (!option.locked) return '';
  const missing = option.conditions?.filter(({ met }) => !met).map(({ label }) => label);
  return `<span class="requirement">${h(missing?.length ? `${missing.join(' · ')} 필요` : option.locked)}</span>`;
}

function careerChecksView(checks) {
  return `<ul class="career-goal-checks">${checks.map((item) => `<li class="${item.met ? 'met' : 'unmet'}">
    <span class="career-goal-check-icon" aria-hidden="true">${item.met ? '✓' : '○'}</span>
    <span class="career-goal-check-name">${h(item.label)}</span>
    ${item.required === undefined ? '' : `<span class="career-goal-check-current">${numeral(item.current)}/${numeral(item.required)}${h(item.unit)}</span>`}
    <span class="career-goal-check-state">${item.met ? '충족' : '미충족'}</span>
  </li>`).join('')}</ul>`;
}

function careerInterestsView(me) {
  const goals = me.interests?.length ? careerInterestGoals(me.life, me.interests) : [];
  const editLabel = goals.length ? '바꾸기' : '고르기';
  return `<section class="career-goals career-interests" aria-label="관심 직업">
    <div class="career-goals-head"><strong>관심 직업</strong>
      ${button('edit-interests', editLabel, null, 'quiet', `data-focus="edit-interests" aria-label="관심 직업 ${editLabel}"`)}
    </div>
    ${goals.length ? `<div class="interest-cards">${goals.map((goal) => {
      const missing = goal.checks.filter(({ met }) => !met);
      const total = goal.checks.length;
      const ready = !goal.closed && !missing.length;
      const status = goal.active ? '활동 중' : goal.closed ? '지원 시기 지남' : total ? `${total - missing.length}/${total} 충족` : '조건 없음';
      const preview = missing.slice(0, 2).map(({ label, current, required, unit }) =>
        required === undefined ? label : `${label} ${numeral(current)}/${numeral(required)}${unit}`).join(' · ');
      const badge = `<span class="career-goal-progress${ready || goal.active ? ' complete' : ''}">${h(status)}</span>`;
      if (!total && !goal.notes.length) return `<div class="career-goal-card interest-no-conditions">
        <span class="career-goal-main"><b>${h(goal.title)}</b>${badge}</span></div>`;
      return `<details class="career-goal-card" data-career-goal="interest-${h(goal.career)}">
        <summary>
          <span class="career-goal-main"><b>${h(goal.title)}</b>
            <span class="interest-status">${badge}${icon('down')}</span></span>
          ${preview && !goal.active && !goal.closed ? `<small class="career-goal-teaser">${h(preview)}</small>` : ''}
        </summary>
        ${careerChecksView(goal.checks)}
        ${goal.notes.map((note) => `<p class="career-goal-note">${h(note)}</p>`).join('')}
      </details>`;
    }).join('')}</div>` : ''}
  </section>`;
}

function careerGoalsView(life) {
  const goals = careerGoals(life);
  if (!goals.length) return '';
  const idol = ['idol','rookieIdol','popularIdol','soloArtist'].includes(life.career);
  return `<section class="career-goals" aria-label="내 승진·전직 준비 현황">
    <div class="career-goals-head"><strong>${idol ? '아이돌 데뷔·승급 준비' : '승진·전직 준비'}</strong></div>
    ${goals.map((goal) => {
      const missing = goal.checks.filter(({ met }) => !met);
      const summary = goal.ready
        ? (idol ? '조건 충족 · 기획사 심사 때 도전할 수 있어요' : '모든 조건 충족 · 다음 직업 선택 때 도전할 수 있어요')
        : `남은 조건 · ${missing.map(({ label }) => label).join(' · ')}`;
      return `<details class="career-goal-card" data-career-goal="${h(goal.career)}">
        <summary>
          <span class="career-goal-main"><b>${h(goal.type)} 목표 · ${h(goal.title)}</b>
            <span class="career-goal-progress${goal.ready ? ' complete' : ''}">${goal.met}/${goal.total} 충족</span></span>
          <small class="career-goal-teaser">${h(summary)}</small>
        </summary>
        ${careerChecksView(goal.checks)}
      </details>`;
    }).join('')}
  </section>`;
}

export function playerGoalsView(me) {
  return `${careerInterestsView(me)}${careerGoalsView(me.life)}
    ${button('help', '능력 키우는 법', 'sprout', 'secondary', 'data-id="stats"')}
    ${button('help', '전체 직업 안내', 'book', 'secondary', 'data-id="jobs"')}`;
}

function cardEffects(option, targets) {
  const effect = { ...option.effect, ...(option.affection ? { affection: option.affection } : {}) };
  // Always show costs and losses. Put career goals before other gains.
  const priority = (key) => effect[key] < 0 ? 4 : key === 'money' ? 3 : targets[key] ? 2 : 1;
  const keys = Object.keys(effect)
    .filter((k) => (k === 'affection' || STATS[k]) && statNumber(k, effect[k]))
    .sort((a, b) => priority(b) - priority(a) || Math.abs(effect[b]) - Math.abs(effect[a]));
  const limit = Math.max(3, keys.filter((k) => priority(k) >= 3).length);
  const main = keys.slice(0, limit);
  const more = keys.slice(limit);
  const shifts = [['피로', option.stress], ['유대', option.connection]]
    .filter(([, delta]) => Math.abs(delta) >= 6)
    .map(([label, delta]) => {
      const good = label === '피로' ? delta < 0 : delta > 0;
      return `<span class="delta ${good ? 'mint' : 'minus'}">${label} ${delta > 0 ? '↑' : '↓'}</span>`;
    }).join('');
  return {
    visible: changes(effect, main, targets) + shifts,
    extra: more.length ? `<details class="choice-more" data-choice-section="effects-${h(option.id)}">
      <summary data-focus="effects-${h(option.id)}">변화 ${more.length}개 더 보기</summary>
      <div class="delta-list">${changes(effect, more, targets)}</div>
    </details>` : '',
  };
}

function choiceCard(option, me, bonus) {
  const locked = Boolean(option.locked);
  const picked = me.choice === option.id;
  const tone = ({ heart: 'rose', book: 'blue', coin: 'amber', sun: 'lime', spark: 'plum', ghost: 'plum', flower: 'plum', house: 'amber', tool: 'sky', dumbbell: 'coral' })[option.mark] ?? 'mint';
  const { visible, extra } = cardEffects(option, me.targets);
  const card = `<button type="button" class="choice${picked ? ' picked' : ''}${locked ? ' locked' : ''}" data-action="${option.id === 'successor' ? 'successor' : 'choose'}" data-id="${h(option.id)}" data-focus="choice-${h(option.id)}"
    aria-pressed="${picked}" ${locked ? 'disabled' : ''}>
    <span class="choice-top"><span class="tile-icon ${tone}">${icon(option.mark)}</span>
      <strong>${option.goalNote ? `<small class="story-link">${h(option.goalNote)}</small>` :
        option.talent ? '<small class="story-link talent">특기로 열린 기회</small>' :
        option.continuation ? '<small class="story-link">이어지는 이야기</small>' : ''}${h(option.title)}</strong>
      <span class="choice-tag" aria-hidden="true">${icon(locked ? 'lock' : picked ? 'check' : option.opportunity ? 'spark' : 'arrow')}</span></span>
    ${option.detail ? `<span class="choice-detail">${h(option.detail)}</span>` : ''}
    ${option.traitNote ? `<small class="trait-note${option.talent ? ' talent' : ''}">${icon('spark')} ${h(option.traitNote)}</small>` : ''}
    ${visible ? `<span class="choice-bottom">${option.recurring ? '<span class="effect-once">한 번</span>' : ''}${visible}</span>` : ''}
    ${option.career && option.opportunity ? '<small class="choice-dream">꿈과 이어져요</small>' : ''}
    ${recurringView(option, bonus)}
    ${conditionView(option)}
  </button>`;
  // Inspecting a trade-off must never submit the choice, even inside a submenu.
  return extra ? `<div class="choice-with-details">${card}${extra}</div>` : card;
}

function choiceSection(key, title, options, me, bonus, note = '') {
  if (!options.length) return '';
  return `<details class="choice-section" data-choice-section="${key}">
    <summary data-focus="section-${key}">${h(title)} <span>${options.length}개</span></summary>
    ${choiceBack(key, title)}
    ${note ? `<p class="field-note">${h(note)}</p>` : ''}
    <div class="choice-grid">${options.map((item) => choiceCard(item, me, bonus)).join('')}</div>
    ${options.length > 5 ? choiceBack(key, title, true) : ''}
  </details>`;
}

function choiceBack(key, title, bottom = false) {
  return `<div class="choice-section-navigation${bottom ? ' bottom' : ''}"><button type="button" class="choice-back"
    data-action="choice-back" data-id="${key}" aria-label="${h(title)} 목록 닫고 이전 선택지로 돌아가기">← 이전 선택지로</button></div>`;
}

// 시작 직업과 조건 부족 직업을 분야별 접이식 목록으로 탐색합니다.
function careerCategoryList(key, title, options, me, bonus) {
  if (!options.length) return '';
  return `<details class="choice-section career-category-list" data-choice-section="${key}">
    <summary data-focus="section-${key}">${h(title)} <span>${options.length}개</span></summary>
    ${choiceBack(key, title)}
    <div class="career-category-grid">${CAREER_GROUPS.map((group) =>
      choiceSection(`${key}-${group.id}`, group.title,
        options.filter(({ career }) => CAREERS[career]?.group === group.id), me, bonus)).join('')}</div>
    ${choiceBack(key, title, true)}
  </details>`;
}

function extraChoices(scene, me, rest) {
  const hobbies = scene.hobbyMenu ?? [];
  const pending = scene.deferred ?? [];
  const continuing = hobbies.filter(c => c.continuation);
  const groups = ['음악', '미술과 사진', '운동과 야외 활동', '독서와 탐구', '생활과 여행', '창작과 놀이'];
  return `${rest ? `<div class="rest-action">${choiceCard(rest, me, false)}</div>` : ''}
    ${hobbies.length ? `<details class="choice-section personal-list" data-choice-section="hobbies">
      <summary data-focus="section-hobbies">취미 고르기 <span>${continuing.length ? '이어갈 취미 '+continuing.length+'개' : '새로 시작하기'}</span></summary>
      <p class="field-note">취미를 고르면 한 해가 지나고, 몇 년 뒤 다음 활동이 열려요.</p>
      <div class="career-category-grid">
        ${choiceSection('hobby-resume', '하던 취미 이어가기', continuing, me, false)}
        ${groups.map((title,i) => choiceSection('hobby-group-'+i, title,
          hobbies.filter(c => !c.continuation && Math.floor(c.hobby.index/4) === i), me, false)).join('')}
      </div>${choiceBack('hobbies','취미',true)}
    </details>` : ''}
    ${pending.length ? `<details class="choice-section personal-list" data-choice-section="pending">
      <summary data-focus="section-pending">미뤄 둔 이야기 <span>${pending.length}개</span></summary>
      <p class="field-note">${scene.bonus ? '지난번에 만든 작품을 함께 봐요.' : '지금도 할 수 있는 일들이에요. 하나를 고르면 올해의 선택이 돼요.'}</p>
      <div class="career-category-grid">
        ${[...pending].sort((a,b)=>b.age-a.age).map((item,i) =>
          choiceSection('pending-'+i, item.age+'살 · '+item.title, item.choices, me, scene.bonus, item.detail)).join('')}
      </div>${choiceBack('pending','미뤄 둔 이야기',true)}
    </details>` : ''}`;
}

export function choiceFeedbackView(state) {
  const me = state?.me;
  if (!me) return '';
  const pending = me.choice && !me.scene?.waiting &&
    (me.choice === PASS.id ? PASS : [...(me.scene?.choices ?? []), ...(me.scene?.hobbyMenu ?? []),
      ...(me.scene?.deferred ?? []).flatMap(item=>item.choices)].find(({ id }) => id === me.choice));
  const result = me.latest;
  if (!pending && !result) return '';

  const last = me.name.replace(/[^가-힣0-9A-Za-z]+$/u, '').at(-1) ?? '';
  const syllable = last.charCodeAt(0);
  const hasFinal = syllable >= 0xac00 && syllable <= 0xd7a3 ? (syllable - 0xac00) % 28 !== 0 : /[013678LMNR]/i.test(last);
  const subject = me.name === '나' ? '' : me.name + (hasFinal ? '은' : '는');
  const line = pending ? pending.detail : result.line ?? `‘${result.title}’ 선택을 했어요.`;
  const key = pending ? `${state.turn.number}-pending-${pending.id}` : `${result.year}-${result.type}-${result.title}`;
  const deltas = pending ? '' : changes(result.changes);
  const notice = !pending && result.notice;
  const raise = !pending && result.raise;
  const details = !pending && (result.text ?? '').replace(notice || '', '').trim();
  const heading = pending ? '제출한 선택' : result.achievement ?? (result.highlight ? '인생의 한 장면' : '선택 결과');
  return `<div class="choice-feedback-note${!pending && (result.achievement || result.highlight) ? ' achieved' : ''}" data-choice-result="${h(key)}">
    <span class="choice-feedback-icon">${icon(pending ? 'clock' : result.achievement ? 'trophy' : result.highlight ? 'spark' : result.mark ?? 'book')}</span>
    <div><div class="result-title"><strong>${h(heading)}</strong>
      ${!pending && result.decisionAge !== undefined ? `<span>${result.decisionAge}살</span>` : ''}</div>
      ${!pending && result.choiceId==='retire' ? memoryView(me.life,{avatar:me.avatar,kind:'retire',age:result.decisionAge,career:result.career}) : ''}
      <p>${subject ? `<strong>${h(subject)}</strong> ` : ''}${h(line)}</p>
      ${notice ? `<p class="result-notice">${icon('spark')} ${h(notice)}</p>` : ''}
      ${deltas || raise ? `<div class="delta-list">${deltas}
        ${raise ? `<span class="delta amber">다음 해 연봉 ${moneyText(raise.from)} → ${moneyText(raise.to)}</span>` : ''}</div>` : ''}
      ${details && details !== line ? `<details class="result-details" data-result="${h(key)}">
        <summary data-focus="result-details">이야기 더 보기</summary><p>${h(details)}</p>
      </details>` : ''}</div>
  </div>`;
}

function affectionLabel(person) {
  return person.affection >= 85 ? '아주 다정함' : person.affection >= 65 ? '다정함' :
    person.affection >= 40 ? '평범함' : person.affection >= 21 ? '서먹함' : '소원함';
}

function relationshipDetails(life) {
  const path = pathOf(life);
  const person = path.romance;
  if (!person || person.deceasedAt!=null) return '';
  const age = Math.max(19, life.age + (person.ageOffset ?? 0));
  return `<p class="life-extra">${icon('heart')} <strong>${path.married !== null ? '배우자' : '연인'} · ${h(person.name)}</strong>
    <span>${age}세 · ${h(CAREERS[person.career]?.title ?? '회사원')} · 애정 ${affectionLabel(person)}</span></p>`;
}

function retirementDetails(life) {
  const path = pathOf(life);
  const account = path.savings;
  if (!account?.annual && !account?.balance) {
    if (life.age < 19 || path.retired !== null) return '';
    const trainee = life.career === 'idol';
    return `<p class="life-extra">${icon('coin')} <strong>노후 적금 · 미가입</strong>
      <span>${trainee ? '무급 연습생은 데뷔 후 성인이 되면 가입 안내를 받아요.'
        : '수입이 생긴 뒤 선택할 수 있어요. 가입을 건너뛰었다면 연봉이 오를 때 재검토할 수 있습니다.'}</span></p>`;
  }
  let details;
  if (path.retired === null) {
    details = account.annual ? `매년 ${moneyText(account.annual)} 적립 · 연 4% 복리` : '납입 중지 · 기존 잔액에는 연 4% 복리가 붙어요.';
  } else if (account.payoutMode === 'lump') {
    details = `일시금 ${moneyText(retirementLumpSum(account))} 수령 · 세금 ${moneyText(retirementTax(account, 'lump'))}`;
  } else if (account.payoutMode === 'pension') {
    const first = retirementPayout(account, 0);
    const last = retirementPayout(account, 9);
    const pensionLabel = first === last ? moneyText(first) : `${moneyText(last)}~${moneyText(first)}`;
    const start = account.payoutStart ?? path.retired + 1;
    details = life.age < start + 10
      ? `10년간 매년 ${pensionLabel} · 세금 합계 ${moneyText(retirementTax(account))}`
      : `연금 수령 완료 · 세후 총 ${moneyText(retirementNetPension(account))}`;
  } else {
    details = '은퇴 저축 수령 방식을 선택할 수 있어요';
  }
  const totalLabel = path.retired === null ? '노후 저축' : '노후 적립 총액';
  return `<p class="life-extra">${icon('coin')} <strong>${totalLabel} · ${moneyText(account.balance ?? 0)}</strong>
    <span>${details}</span></p>`;
}

function playerView(session, state) {
  const { phase } = state;
  const me = { ...state.me, targets: goalTargets(state.me.life, state.me.interests) };
  const personal = state.settings.pace === 'personal';
  const progress = `${state.players.filter((player) => player.submitted).length}/${state.players.length}명 선택`;
  const workplace = workStoryStatus(me.life);
  const showWorkplace = workplace && (me.scene?.work || me.latest?.workplace === workplace.career);
  const result = '<div class="play-result" role="status" aria-atomic="true"></div>';
  let body;
  if (phase === 'ended') {
    body = `<h2>우리 반 이야기를 마쳤어요</h2><p class="subtle">${h(state.endReason)}</p>${result}
      <div class="actions">${button('profile', '내 기록 보기', 'book', 'primary', `data-id="${me.id}"`)} ${button('pane', '최종 순위', 'trophy', 'secondary', 'data-id="rank"')}</div>`;
  } else if (state.paused) {
    body = `${roundMeta(state, '')}<div class="empty paused">${icon('pause')}<strong>잠시 쉬어요</strong><span>선생님이 시작하면 계속 골라요.</span></div>${result}`;
  } else {
    const { scene } = me;
    const waiting = state.turn.auto ? '골랐어요. 친구들을 기다려요.' : '골랐어요. 선생님이 마감하면 다음 해로 가요.';
    const careerScene = scene.key === 'career' || scene.key === 'promotion';
    const advancing = careerScene ? scene.choices.filter(({ careerGroup }) => careerGroup === 'advancement') : [];
    const currentJob = careerScene && me.life.career;
    const availableJobs = careerScene ? scene.choices.filter(({ careerGroup, locked }) =>
      careerGroup === 'other' && !locked) : [];
    const lockedJobs = careerScene ? scene.choices.filter(({ locked, careerGroup }) =>
      locked && careerGroup !== 'advancement') : [];
    const choices = scene.choices.filter((item) => !item.thread && !item.educationGroup &&
      (!careerScene || (!item.locked && item.careerGroup !== 'advancement' &&
        (!currentJob || item.id === 'rest'))));
    const workChoices = scene.work ? choices.filter(({ action }) => action?.kind === 'work-story') : [];
    const rest = scene.pauseId != null && choices.find(c=>c.id==='rest');
    const dailyChoices = choices.filter(c=>c!==rest && c.action?.kind!=='work-story');
    const choiceLabel = scene.bonus ? '추가 선택 · 나이 그대로' : scene.work ? '일터 이야기 · 1년' : me.mode === 'alive' ? '한 해 선택' : '';
    const hint = scene.waiting || me.choice ? waiting : '';
    const canPass = !personal && me.mode !== 'alive' && !scene.waiting;
    body = `${roundMeta(state, choiceLabel)}
      <h2 tabindex="-1">${h(scene.work?.title ?? scene.title)}</h2>
      <p class="subtle scene-detail">${scene.work?.startedAt !== undefined ? `<strong>${scene.work.startedAt}살의 선택</strong> ` : ''}${h(scene.work?.detail ?? scene.detail)}</p>
      ${result}
      ${scene.canReturnToEducation ? `<div class="career-return">${button('choose', '진학 선택으로 돌아가기', 'book', 'secondary', 'data-id="return-education"')}</div>` : ''}
      ${scene.healthWarning ? `<p class="health-warning">${icon('heart')} 큰 병을 치료 중이에요. 올해는 회복에 집중해요.</p>` : ''}
      ${bookLink(me.life)}
      ${yearlyView(scene)}
      ${(scene.threads??[]).map((thread,i)=>{
        const items=scene.choices.filter(c=>c.threadIndex===i).map(c=>c.detail===thread.detail ? {...c,detail:''} : c);
        if(i || scene.work) return choiceSection('thread-'+i,thread.title,items,me,false,thread.detail);
        return `<section class="story-thread"><div class="thread-caption">${icon('spark')} ${h(thread.label)} · 한 해 선택</div>
          <h3>${h(thread.title)}</h3><p>${h(thread.detail)}</p><div class="choice-grid">${items.map(item=>choiceCard(item,me,false)).join('')}</div>
        </section><div class="thread-alternative">또는 · ${h(scene.title)}</div>`;
      }).join('')}
      ${scene.work ? `<div class="choice-grid work-choices">${workChoices.map((item) => choiceCard(item, me, false)).join('')}</div>
        ${choiceSection('daily', scene.title, dailyChoices, me, false, scene.detail)}` :
        `<div class="choice-grid">${dailyChoices.map((item) => choiceCard(item, me, scene.bonus)).join('')}</div>`}
      ${extraChoices(scene, me, rest && {...rest, title:'휴식 · '+rest.title})}
      ${advancing.length ? `<section class="career-advancements">
        <div class="section-heading"><h3>${scene.key === 'promotion' ? '승진 지원' : '승진·전직 기회'}</h3></div>
        <div class="choice-grid">${advancing.map((item) => choiceCard(item, me, scene.bonus)).join('')}</div>
      </section>` : ''}
      ${careerCategoryList(currentJob ? 'career-other' : 'career-start',
        currentJob ? '다른 직업 보기' : '직업 분야 고르기', availableJobs, me, scene.bonus)}
      ${scene.key === 'education' ? [
        ['college', '대학 진학', '가족 지원을 뺀 본인 부담만 표시해요.'],
        ['medical', '의료·보건 계열', '관련 학과 졸업과 면허가 필요해요.'],
        ['qualifications', '자격시험·연수'],
        ['further', '대학원·직업훈련'],
      ].map(([key, title, note]) => choiceSection(key, title,
        scene.choices.filter(({ educationGroup }) => educationGroup === key), me, scene.bonus, note)).join('') : ''}
      ${careerCategoryList('career-locked', '조건이 필요한 직업', lockedJobs, me, scene.bonus)}
      ${hint || canPass ? `<div class="choice-footer">${hint ? `<span>${hint}</span>` : ''}
        ${canPass ? button('choose', me.choice === 'pass' ? '기다리기를 골랐어요' : '이번엔 기다리기', 'clock', 'quiet', 'data-id="pass"') : ''}</div>` : ''}
      ${personal || session.role === 'demo' ? '' : `<div class="submission-note"><span>${icon('users')} ${progress}</span></div>`}`;
  }
  const storyKey = `${state.turn?.number}-${me.scene?.key ?? phase}-${Boolean(me.scene?.waiting)}`;
  return `<div class="play-navigation">${navigation(session, 'play', state, true)}</div>
  <div class="play-grid">
    <div class="play-sidebar">
      ${playerScene(me, showWorkplace ? workplace : null)}
      <aside class="stack play-stats">
        <section class="panel section-panel">
          ${workplace?.title ? `<div class="work-progress${workplace.record ? ' complete' : ''}">
            ${icon(workplace.record ? 'trophy' : workplace.mark)}<strong>${h(workplace.title)}</strong>
            <span>${workplace.record ? '기록 완료' : workplace.offerAt > me.age ? `${workplace.offerAt}살에 기회` : '준비 완료'}</span>
          </div>` : ''}
          <div class="section-heading"><h2>${me.mode === 'alive' ? '능력치' : '마지막 능력치'}</h2>
            ${Object.keys(me.targets).length ? `<span class="target-legend">${icon('flag')} 진로 목표</span>` : ''}
            ${button('help', '키우는 법', 'sprout', 'quiet', 'data-id="stats"')}
          </div>
          ${statGrid(me.life.stats, me.targets, me.mode === 'alive')}
          ${wellbeingView(me.life, me.mode === 'alive' ? 'play' : 'ended')}
        </section>
      </aside>
    </div>
    <section class="panel section-panel story-panel" data-story-key="${h(storyKey)}">${body}</section>
  </div>`;
}

function teacherView(state) {
  const { players, phase, paused } = state;
  const personal = state.settings.pace === 'personal';
  const submitted = players.filter((player) => player.submitted).length;
  const ended = phase === 'ended';
  return `<div class="room-grid">
    <section class="panel section-panel">
      <div class="section-heading teacher-roster-heading"><h2>${ended ? '우리 반 최종 기록' : personal ? '학생 현황' : '선택 현황'}</h2>
        <span class="roster-total">${players.length} / ${CAPACITY}명</span></div>
      ${ended ? '' : '<p class="field-note roster-hint">진행 중에도 QR이나 참가 코드로 입장 가능 · 새 학생은 0살부터 시작</p>'}
      ${phase === 'play' && !personal ? `<div class="progress-card"><span>선택 제출</span><strong>${submitted} / ${players.length}명</strong><span class="progress-bar"><i style="width:${(players.length ? submitted * 100 / players.length : 0)}%"></i></span></div>` : ''}
      ${roster(players, { teacher: phase === 'play' && !personal, kickable: phase === 'play' })}
    </section>
    <aside class="stack">
      <section class="panel section-panel control-panel">
        ${roundMeta(state)}
        <h2>${ended ? '수업 마감' : '진행 제어'}</h2>
        <p class="subtle">${ended ? h(state.endReason) : paused ? '학생의 선택을 잠시 멈췄어요.' : personal ? '학생마다 자기 속도로 한 해씩 진행해요.' :
          state.turn.auto ? '전원이 고르거나 시간이 끝나면 다음 해가 열려요.' : '학생들이 다 고르면 올해를 마감하세요.'}</p>
        ${ended ? `<div class="stack compact">
            ${button('pane', '최종 순위 보기', 'trophy', 'primary full', 'data-id="rank"')}
            ${button('reset-room', '방 초기화 · 새 게임 준비', 'settings', 'quiet danger full')}
            <p class="field-note">초기화하면 참가자와 인생 기록이 삭제돼요. 방 코드와 설정은 그대로예요.</p>
          </div>` :
          `<div class="stack compact">
            ${paused ? button('resume', '계속 진행', 'play', 'primary full', 'data-focus="teacher-next"') :
              personal ? '' : button('advance', '올해 마감', 'arrow', 'primary full', 'data-focus="teacher-next"')}
            ${paused ? '' : button('pause', '일시정지', 'pause', 'secondary full', 'data-focus="pause"')}
            ${button('finish', '전체 게임 마감', 'flag', 'quiet danger', 'data-focus="finish"')}
          </div>`}
      </section>
      <section class="panel section-panel">
        <details class="teacher-settings">
          <summary><strong>방 설정</strong><span>${state.settings.pace === 'personal' ? '각자 진행' : state.settings.pace === 'auto' ? '자동 진행' : '교사 마감'} · 최대 ${state.settings.maxAge}살</span></summary>
          ${settingsSummary(state.settings)}
          ${ended || personal ? '' : button('settings', '설정 변경', 'settings', 'quiet')}
        </details>
      </section>
    </aside>
  </div>`;
}

function rankView(state, rank) {
  return `<section class="panel section-panel sheet">
    <div class="eyebrow">${icon('trophy')} ${state.phase === 'ended' ? '최종 기록' : '우리 반 기록'}</div>
    <h2>분야별 순위</h2><p class="subtle">각 가계에서 가장 기록이 좋은 세대를 보여 줘요. 평생 행복은 한 해 한 해의 행복을 평균 낸 값이에요. 총자산에는 현금과 집·보증금, 투자 원금, 남은 저축·연금이 들어가요.</p>
    <div class="rank-filters" aria-label="순위 분야">${RANKS.map((key) => {
      const item = rankInfo[key];
      return `<button type="button" class="filter ${item.color}" data-action="rank-filter" data-id="${key}" data-focus="rank-${key}" aria-pressed="${key === rank}">${icon(item.mark)} ${item.label}</button>`;
    }).join('')}</div>
    <div class="rank-list">${(state.rankings[rank] ?? []).map((row) => `<button type="button" class="rank-row" data-action="profile" data-id="${row.id}">
      <span class="medal rank-${row.rank}">${row.rank}</span>${avatar(row.avatar, row.mode, row.sex)}
      <span class="rank-person"><strong>${h(row.name)}${row.id === state.me?.id ? ' <small>나</small>' : ''}</strong>
        <span class="person-caption">${h(lifeCaption(row))}</span></span><span class="rank-generation">${row.generation}대 기록</span>
      <b>${statText(rank, row.value)}</b>
    </button>`).join('')}</div>
  </section>`;
}

export function roomView(session, state, { pane, rank, offline }) {
  const teacher = session.role === 'host';
  const notice = offline ? '<div class="notice" role="status">연결을 다시 확인하고 있어요. 연결되면 방의 진행 상황을 불러와요.</div>' : '';
  if (!teacher && state.phase !== 'lobby' && pane === 'play') {
    return `<div class="shell room playing-room">${notice}${playerView(session, state)}</div>`;
  }
  return `<div class="shell room">
    ${notice}
    ${roomHero(session, state)}
    ${state.phase === 'lobby' ? lobbyView(session, state) : `${navigation(session, pane, state)}
      ${pane === 'rank' ? rankView(state, rank) : pane === 'friends' ? `<section class="panel section-panel sheet">
        <div class="eyebrow">${icon('users')} 친구들</div>
        <h2>친구들의 인생</h2><p class="subtle">친구를 누르면 인생 기록을 볼 수 있어요.</p>
        ${roster(state.players, { meId: state.me?.id, kickable: teacher && state.phase === 'play' })}</section>` : teacherView(state)}`}
  </div>`;
}

function bookLink(life,index) {
  if (!life.end) return '';
  const action = index===undefined ? '' : ` data-index="${index}"`;
  return `<div class="book-link"><p class="fork-note">${icon('book')} ${h(life.end.note)}</p>
    ${life.end.story ? `<h3>${h(life.end.story.title)}</h3>
      <div class="actions">${button('album','인생 결산','book','primary',action)}${button('cinema','회상 다시 보기','play','secondary',action)}</div>` : ''}</div>`;
}

function peopleList(life,avatarId){
  const people=peopleView(life);
  if (!people.length) return '';
  return `<h3>함께한 사람들</h3><div class="people-list">${people.map((p,i)=>{
    const look=appearance({age:p.age,career:p.career},p.age>=65 ? {retired:65} : {});
    const index=p.id==='partner'?3:p.id==='daon'?2:p.id==='child0'?1:4;
    return `<div class="person-record${p.deceased?' in-memory':''}">${portrait((avatarId+index)%AVATARS.length,p.sex,p.age,look,true)}
      <div><strong>${h(p.role)} · ${h(p.name)}</strong> ${p.deceased?'향년 ':''}${p.age}살
      <div>${h(p.label)} · ${h(p.detail)}</div></div></div>`;
  }).join('')}</div>`;
}

export function profileView(profile, index) {
  const life = profile.lives[index];
  const badges = lifeBadges(life);
  const notes = pathNotes(life);
  const wealth = assets(life);
  const traits = traitsView(life);
  const visits = index === profile.lives.length - 1 ? profile.visits : life.end?.visits ?? [];
  const entries = [...life.history, ...visits].reverse().sort((left, right) => right.year - left.year);
  const hobbies=Object.values(pathOf(life).hobbies??{});
  const memories=life.history.filter(e=>e.highlight);
  const awards=life.history.filter(h=>h.achievement && !h.workplace);
  const achievements = Object.values(pathOf(life).workStories ?? {}).filter(({ record }) => record);
  return `
    <div class="profile-title">${avatar(profile.avatar, profile.mode, pathOf(life).sex)}<div><strong>${h(profile.name)}</strong><span>${[life.generation + '대', life.age + '살', ...badges].map(h).join(' · ')}</span></div></div>
    ${profile.lives.length > 1 ? `<div class="rank-filters" aria-label="세대 고르기">${profile.lives.map((record, recordIndex) =>
      `<button type="button" class="filter mint" data-action="generation" data-index="${recordIndex}" aria-pressed="${index === recordIndex}">${record.generation}대</button>`).join('')}</div>` : ''}
    ${bookLink(life,index)}
    ${keepsakeView(life,profile.avatar)}
    ${statGrid(life.stats)}
    ${wellbeingView(life, 'profile')}
    <p class="life-extra">${icon('coin')} <strong>총자산 ${moneyText(wealth.total)}</strong>
      <span>현금 ${moneyText(wealth.cash)} · 집/보증금 ${moneyText(wealth.house)} · 투자 원금 ${moneyText(wealth.invested)} · 저축/남은 연금 ${moneyText(wealth.saved)}</span></p>
    ${relationshipDetails(life)}
    ${peopleList(life,profile.avatar)}
    ${retirementDetails(life)}
    ${traits.length ? `<h3>발견한 나의 강점</h3><div class="trait-list">${traits.map(({ label, detail }) =>
      `<p class="life-extra">${icon('spark')} <strong>${h(label)}</strong><span>${h(detail)}</span></p>`).join('')}</div>` : ''}
    ${hobbies.length ? `<h3>내가 이어 온 취미</h3><div class="life-chips">${hobbies.map(item =>
      `<span>${h(item.name)} · ${item.start}살 시작 · ${item.count}/8단계 · ${h(item.title)}</span>`).join('')}</div>` : ''}
    ${awards.length ? '<h3>내가 이룬 도전</h3><div class="life-chips">'+awards.map(a=>'<span>'+a.decisionAge+'살 · '+h(a.achievement)+'</span>').join('')+'</div>' : ''}
    ${achievements.length ? `<h3>일터에서 해낸 일</h3><ul class="work-records">${achievements.map(({ record, at }) =>
      `<li>${icon('trophy')} <strong>${h(record)}</strong><span>${at}살</span></li>`).join('')}</ul>` : ''}
    ${notes.length ? `<h3>지나온 길</h3><div class="life-chips">${notes.map((note) => `<span>${h(note)}</span>`).join('')}</div>` : ''}
    ${memories.length ? `<h3>인생의 주요 장면</h3><div class="album-stamps">${memories.map(e=>`<div><b>${e.decisionAge}살</b> ${h(e.achievement??e.title)}</div>`).join('')}</div>` : ''}
    <h3>인생 연대기</h3>
    <p class="field-note timeline-hint">선택을 누르면 그해의 자세한 이야기를 볼 수 있어요.</p>
    ${entries.length ? `<ol class="timeline">${entries.map((entry) => `<li>
      <details class="timeline-entry">
        <summary>
          <span class="timeline-year">${entry.type === 'spirit' ? '영혼' : `${entry.decisionAge ?? entry.age}살`}${entry.type === 'bonus' ? '<small>추가 선택</small>' : ''}</span>
          <span class="timeline-main"><strong>${entry.highlight ? icon('spark') : ''}${h(entry.achievement ?? entry.title)}</strong>
            ${entry.changes && Object.keys(entry.changes).length ? `<span class="delta-list">${changes(entry.changes)}</span>` : ''}
          </span>
        </summary>
        ${entry.text || entry.line ? `<p class="timeline-description">${h([...new Set([entry.line,entry.text].filter(Boolean))].join(' '))}</p>` : ''}
      </details>
    </li>`).join('')}</ol>` : '<p class="subtle">첫 선택을 기다리고 있어요.</p>'}
  `;
}
