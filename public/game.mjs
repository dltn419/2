import { householdIncome, ledger, spiritMenu, spiritStory, yearRecord } from './chronicle.mjs';
import { finale, highlight } from './finale.mjs';
import { relationshipScene, updateRelationships } from './relationships.mjs';
import { turningScene } from './turning.mjs';
import { seniorScene, legacyScene, inherit } from './late-life.mjs';
import { activity } from './activities.mjs';
import { economicOpportunity, priceChoice } from './economy.mjs';
import { rememberTraits, specialOpportunity, traitBonus } from './traits.mjs';
import { ABILITIES, MONEY_SCALE, fromStatNumber, roundMoney, statNumber, statText } from './units.mjs';
import { meanJoy, pacedEffect, statusOpportunity, updateState } from './wellbeing.mjs';
import { observation, signature } from './variety.mjs';
import { pursue } from './hobbies.mjs';
import { everydayResult, momentText } from './results.mjs';
import { addMemories } from './memories.mjs';
import { adultScene, chapterScene, smallRole } from './chapters.mjs';
import {
  AVATARS, CAREERS, IDLE, LIFE_EVENTS, MAX_CAREER_INTERESTS, STAGES, STATS, STORIES,
  isStartingCareer, pick,
} from './content.mjs';
import {
  SEXES, advancePath, annualScene, applyPath, bonusScene, careerInterestGoals, careerPay, careerStatMinimum, creditWorkYear,
  assets, keepsake, newPath, pathOf, restoreWorkYears, retirementAge, settleIdolCareer, updateLifePath, upgradeLifePath, yearlySources,
} from './life.mjs';
import { fallIll, illnessDeathRisk, settleHealth } from './health.mjs';
import { workStory } from './work-stories.mjs';

export const CAPACITY = 20;
export const RULE_VERSION = 14;
export const DEFAULTS = { years: 1, seconds: 0, maxAge: 100, pace: 'personal' };
const EXTRA_SECONDS = 12;
export const PASS = { id: 'pass', title: '이번에는 기다리기', detail: '잠시 쉬며 친구들의 이야기를 지켜봐요.', effect: {} };
export const MODES = { alive: '살아가는 중', fork: '다음 길 고르기', spirit: '영혼으로 관전' };
export const RANKS = [...Object.keys(STATS), 'age'];
const INITIAL_STATS = { health: 72, joy: 55, learning: 8, art: 7, tech: 6, bond: 10, sport: 8, money: 1.2 };

export class GameError extends Error {
  constructor(message, status = 409) {
    super(message);
    this.status = status;
  }
}

function number(value, min, max, label) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new GameError(`${label}은(는) ${min}~${max} 사이의 정수로 입력해 주세요.`, 400);
  }
  return value;
}

export function getSettings(input, base = DEFAULTS) {
  const { seconds, maxAge, pace } = { ...base, ...input };
  if (!['personal', 'auto', 'manual'].includes(pace)) throw new GameError('진행 방식을 골라 주세요.', 400);
  return {
    years: 1,
    seconds: pace === 'personal' || seconds === 0 ? 0 : number(seconds, 10, 180, '선택 시간'),
    maxAge: number(maxAge, 80, 110, '한 삶의 최대 나이'),
    pace,
  };
}

export function nickname(value, maximum = 14) {
  const name = typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/gu, ' ') : '';
  if (!name || [...name].length > maximum || /[\p{Cc}\p{Cf}]/u.test(name)) {
    throw new GameError(`이름을 1~${maximum}글자로 입력해 주세요.`, 400);
  }
  return name;
}

function newLife(generation, sex, parent, seed = 0) {
  const stats = { ...INITIAL_STATS };
  if (parent) {
    stats.money = roundMoney(stats.money + Math.min(30, Math.max(0, parent.stats.money ?? 0) * 0.15));
    stats.bond += Math.min(8, Math.floor(Math.max(0, parent.stats.bond ?? 0) / 12));
  }
  const path = newPath(sex);
  path.romanceSeed = seed;
  if (parent) {
    path.legacy = keepsake(parent);
    path.inheritance = inherit(parent);
  }
  return { generation, age: 0, stats, career: null, path, history: [], end: null };
}

export function newRoom({ code, seed, name, hostKey, settings, now = Date.now() }) {
  return {
    code, seed, name: nickname(name, 30), hostKey, settings: getSettings(settings), rules: RULE_VERSION, revision: 1, updated: now,
    phase: 'lobby', year: 0, turn: null, paused: false, players: [], endReason: null,
  };
}

function validateCareerInterests(interests) {
  if (!Array.isArray(interests) || interests.length > MAX_CAREER_INTERESTS ||
      new Set(interests).size !== interests.length || !interests.every(isStartingCareer)) {
    throw new GameError(`관심 직업을 최대 ${MAX_CAREER_INTERESTS}개까지 골라 주세요.`, 400);
  }
  return [...interests];
}

export function addPlayer(room, { id, key, name, avatar, sex = null, interests = [] }) {
  if (!['lobby', 'play'].includes(room.phase)) {
    throw new GameError('이미 마감된 방이에요. 선생님이 방을 초기화한 뒤 참가해 주세요.');
  }
  if (room.players.length >= CAPACITY) throw new GameError('이 방에 20명이 모두 들어왔어요.');
  const normalized = nickname(name);
  if (room.players.some((player) => player.name.toLowerCase() === normalized.toLowerCase())) {
    throw new GameError('같은 별명이 있어요. 다른 별명으로 참가해 주세요.');
  }
  number(avatar, 0, AVATARS.length - 1, '캐릭터 번호');
  if (sex !== null && (typeof sex !== 'string' || !Object.hasOwn(SEXES, sex))) throw new GameError('캐릭터의 성별을 골라 주세요.', 400);
  const player = { id, key, name: normalized, avatar, interests: validateCareerInterests(interests),
    mode: 'alive', choice: null, bonuses: [], life: newLife(1, sex, null, hash(`${room.seed}:${id}:1`)), archives: [], visits: [], latest: null };
  room.players.push(player);
  return player;
}

export function setPlayerInterests(room, playerId, interests) {
  const player = room.players.find(({ id }) => id === playerId);
  if (!player) throw new GameError('다시 방에 참가해 주세요.', 403);
  const selected = validateCareerInterests(interests);
  const previous = player.interests ?? [];
  if (selected.length === previous.length && selected.every((career, i) => career === previous[i])) return false;
  player.interests = selected;
  return true;
}

function hash(value) {
  let result = 2166136261;
  for (const char of value) result = Math.imul(result ^ char.charCodeAt(0), 16777619);
  return result >>> 0;
}

export function stageAt(age) {
  return STAGES.findLastIndex((stage) => age >= stage.min);
}

const YEARLY_ACTIONS = new Set(['study', 'service', 'move', 'marry', 'child', 'retire', 'care', 'saving', 'savings-payout']);

function projectedSources(life, option, bonus) {
  const next = { ...life, path: structuredClone(pathOf(life)) };
  if (option) applyDecision(next, life.age, option);
  if (!bonus) {
    next.age += 1;
    advancePath(next);
  }
  return yearlySources(next);
}

function choiceSources(life, option, bonus, before) {
  const after = projectedSources(life, option, bonus);
  const starts = after.filter((source) => !before.some((previous) => previous.id === source.id && previous.years === source.years));
  const stops = before.filter((source) => !after.some((next) => next.id === source.id)).map((source) => source.label);
  return starts.length || stops.length ? { starts, stops } : null;
}

function sumEffects(...effects) {
  const total = {};
  for (const effect of effects) {
    for (const [stat, delta] of Object.entries(effect)) total[stat] = (total[stat] ?? 0) + statNumber(stat, delta);
  }
  for (const stat of Object.keys(total)) total[stat] = fromStatNumber(stat, total[stat]);
  return total;
}

// A suggestion is one of the existing hobbies, never an extra turn or a new
// gate. A change of interests can only move a card between the menu and the page.
function suggestPractice(player, choices, hobbies) {
  const { life, interests } = player;
  if (!interests?.length || !hobbies.length || life.path.retired !== null) return;
  const goals = careerInterestGoals(life,interests).filter(g=>!g.closed && !g.active);
  if (!goals.length) return;
  const seen = new Set(life.history.flatMap(h=>h.page?.offers ?? []));
  const current = choices.findIndex(c=>c.hobby);
  const open = [...choices,...hobbies].filter(c=>!c.locked && c.id!=='rest' && (!c.hobby || !seen.has(c.id)));
  for (let i=0; i<goals.length; i++) {
    const goal = goals[(life.age + i) % goals.length];
    const missing = checks => checks.filter(c=>!c.met && ABILITIES.includes(c.id));
    const targets = missing(goal.preparation ?? []);
    if (!targets.length) targets.push(...missing(goal.checks));
    targets.sort((a,b)=>(b.required-b.current)-(a.required-a.current));
    for (const {id,label} of targets) {
      const best = open.filter(c=>c.effect[id]>0)
        .sort((a,b)=>(b.effect[id] - a.effect[id]) || Number(b.continuation ?? false)-Number(a.continuation ?? false))[0];
      if (!best) continue;
      // Keep an equally useful school or story choice in place.
      const main = choices.find(c=>!c.locked && c.effect[id] >= best.effect[id] * 0.85);
      const card = main ?? best;
      if (!main && card.hobby && (current>=0 || (choices.length < 6 && life.age % 2 === 0))) {
        hobbies.splice(hobbies.indexOf(card),1);
        if (current >= 0) hobbies.unshift(...choices.splice(current,1,card));
        else choices.push(card);
      }
      card.goalNote = goal.title + ' 준비 · ' + label;
      return;
    }
  }
}

// Each story is an alternative way to spend the same year. Never displace
// graduation, mandatory retirement, service, treatment, or any bonus decision.
function storyThreads(life, entry) {
  if (life.age < 7 || life.path.service?.status === 'serving' || life.path.militaryTraining ||
      entry.choices.some(c=>c.id==='retire') || entry.key!=='year') return [];
  const threads = [];
  const add = (label, scene) => {
    if (!scene?.choices.length) return;
    const {title,detail,choices} = scene;
    threads.push({ label,title,detail,choices });
  };
  if (life.career || life.path.firstJobAge != null) add('일의 전환점',turningScene(life));
  add('곁에 있는 사람들',relationshipScene(life));
  if (life.path.inheritance && threads.length<2) add('앞 세대의 선물',legacyScene(life));
  if (life.age >= 60 && threads.length<2) add('지나온 날들',seniorScene(life));
  return threads;
}

function choicesFor(room, player) {
  const { mode, life } = player;
  if (player.afterlifeDone) return { key: 'year', waiting: true, title: '선택을 마쳤어요', detail: '다음 해에 이야기가 이어져요.', choices: [] };
  if (mode === 'fork') {
    const next = pathOf(life).children.length ? '자녀로 이어 살기' : '다음 세대로 이어 살기';
    return { key: 'year', title: '다음 이야기를 골라요', detail: '한 삶의 기록이 남았어요. 이제 어디로 갈까요?',
      choices: [
        pick('successor', next, '다음 세대의 캐릭터를 골라 0살부터 시작해요.', 'sprout', {}),
        pick('spirit', '영혼으로 머물기', '가족의 꿈과 기억에 남은 곳에 들러요.', 'ghost', {}),
      ] };
  }
  if (mode === 'spirit') {
    const choices = spiritMenu(life, player.visits);
    return {
      key: 'year',
      title: '다시 걷는 마을',
      detail: choices.length>1 ? '남겨진 이야기를 만나고, 언제든 다음 세대로 이어 갈 수 있어요.' : '모든 곳에 들렀어요. 기록을 간직하고 다음 세대로 이어 갈 수 있어요.',
      choices,
    };
  }

  const extra = bonusScene(life, player.bonuses);
  const entry = extra ?? addMemories(life, { key: 'year', ...(annualScene(life) ?? everydayScene(room, life)) });
  const proposal = !extra && life.age < retirementAge(life.career) ? workStory(life) : null;
  const missed=proposal && life.history.find(h=>h.page?.work===proposal.title);
  const work = missed ? null : proposal;
  const pending=[...(entry.deferred??[])];
  if(missed) pending.unshift({...proposal,age:missed.decisionAge});
  const yearly = yearlySources(life);
  const base = sumEffects(...yearly.map((source) => source.effect));
  let before = extra ? yearly : null;
  const options = work ? [...work.choices, ...entry.choices] : [...entry.choices];
  const hobbies = [...(entry.hobbyMenu ?? [])];
  const additional = !extra && !work && (economicOpportunity(life,entry,yearly) ??
    specialOpportunity(life,entry) ?? statusOpportunity(life,entry));
  if (additional) {
    const i = options.findIndex(c=>c.hobby);
    if (options.length >= 5 && i >= 0) hobbies.unshift(...options.splice(i,1));
    options.push(additional);
  }
  const committed = extra ? 0 : Math.min(0, roundMoney((base.money ?? 0) -
    (yearly.find(s=>s.id==='retirement-saving')?.effect.money ?? 0)));
  const evaluate = (raw) => {
    const adjusted = raw.thread || raw.talent || raw.economic || raw.id.startsWith('support-') ? raw :
      traitBonus(life, activity(life,priceChoice(life,raw)));
    const option = { ...adjusted, effect:pacedEffect(life, adjusted.effect) };
    const need = Object.fromEntries(Object.entries(option.need ?? {}).map(([stat, minimum]) =>
      [stat, careerStatMinimum(life, option.strictNeed ? null : option.career, stat, minimum)]));
    if (option.effect.money < 0) {
      need.money = Math.max(need.money ?? 0,roundMoney(-option.effect.money - committed));
    }
    const conditions = [...(option.conditions ?? []), ...Object.entries(need).map(([stat, minimum]) => ({
      label: `${STATS[stat].label} ${statText(stat,minimum)}`,
      met: statNumber(stat, life.stats[stat]) >= statNumber(stat, minimum),
    }))];
    const locked = [option.locked, ...conditions.filter((condition) => !condition.met).map((condition) => `${condition.label} 필요`)]
      .filter(Boolean).join(' · ');
    const recovery = !extra && life.stats.health>=90 && option.effect.health>1 && option.id==='rest';
    const card = { ...option, narration:option.narration || option.after || everydayResult(option,life) || outcome(option,life), ...(recovery && {effect:{...option.effect,health:Math.ceil(option.effect.health/2)},detail:option.detail+' (건강 90 이상은 회복량 절반)'}), locked, ...(option.conditions ? { conditions } : {}) };
    const changesYearly = option.habit || option.career || YEARLY_ACTIONS.has(option.action?.kind);
    if (raw.chapter) Object.defineProperty(card, 'originalPair', { value: signature(raw) });
    if (!changesYearly) return card;
    before ??= projectedSources(life, null, false);
    card.recurring = choiceSources(life,option,Boolean(extra),before);
    return card;
  };
  let choices = options.map(evaluate);
  const hobbyMenu=hobbies.map(evaluate);
  if (!extra && !work && (life.age < 19 || entry.episode || life.path.program)) {
    suggestPractice(player,choices,hobbyMenu);
  }
  // Always leave a visible alternative to resting when funds run out.
  if(entry.episode && !choices.some(c=>!c.locked && c.id!=='rest')){
    const local=smallRole(entry.episode);
    if(local) choices.push(evaluate(local));
    else {
      const seen=new Set(life.history.flatMap(h=>h.page?.offers??[]));
      const i=hobbyMenu.findIndex(c=>!c.locked && !seen.has(c.id));
      if(i>=0) choices.push(...hobbyMenu.splice(i,1));
    }
  }
  const threads = [];
  if (!extra) {
    for (const thread of storyThreads(life,entry)) {
      const index = threads.length;
      const cards = thread.choices.map(c => evaluate({...c, once:true, opportunity:true, thread:thread.label, threadIndex:index}));
      if (cards.every(c=>c.locked)) continue;
      choices.push(...cards);
      threads.push({title:thread.title,detail:thread.detail,label:thread.label});
    }
  }
  const deferred=pending.map(item=>({...item,choices:item.choices.map(evaluate)}));
  if (entry.key === 'career' || entry.key === 'promotion') {
    const [keep, ...jobs] = choices;
    jobs.sort((left, right) =>
      Number(right.careerGroup === 'advancement') - Number(left.careerGroup === 'advancement') ||
      Number(Boolean(left.locked)) - Number(Boolean(right.locked)) ||
      Number(right.opportunity) - Number(left.opportunity));
    choices = [keep, ...jobs];
  }
  const workInfo = work && { title: work.title, detail: work.detail, startedAt: work.startedAt };
  return {
    ...entry, threads, hobbyMenu, deferred, ...(workInfo && { work: workInfo }), bonus: Boolean(extra), base, yearly, healthWarning: !extra && illnessDeathRisk(life) > 0,
    canReturnToEducation: canReturnToEducation(player, entry, turnFor(room, player)?.to), choices,
  };
}

// '진학을 건너뛰고 일자리 살펴보기'만 철회할 수 있습니다.
// 기록/수치가 바뀐 다른 보너스 선택까지 되돌리는 일반 실행 취소는 허용하지 않습니다.
function canReturnToEducation(player, entry, year) {
  const last = player.life.history.at(-1);
  return (entry.key === 'career' || entry.key === 'promotion') && player.bonuses.at(-1) === 'education' &&
    last?.type === 'bonus' && last.year === year &&
    last.decisionAge === player.life.age &&
    ['일자리 살펴보기', '지금 생활 이어가기'].includes(last.title) &&
    Object.values(last.changes ?? {}).every((value) => value === 0);
}

function findChoice(entry, choice) {
  const sex = /^child-(male|female)$/.exec(choice)?.[1];
  if (sex) {
    const next = entry.choices.find((option) => option.id === 'successor');
    return next && { ...next, successor: sex };
  }
  return entry.choices.find((option) => option.id === choice && choice !== 'successor')
    ?? entry.hobbyMenu?.find(c=>c.id===choice)
    ?? entry.deferred?.flatMap(e=>e.choices).find(c=>c.id===choice);
}

function everydayScene(room, life) {
  const seed = hash(`${room.seed}:${life.path.romanceSeed}:${life.generation}`);
  if (life.age >= 60) return chapterScene(life, seed);
  const stage = stageAt(life.age) - 2;
  const deck = STORIES[stage];
  const original = deck[(life.age + hash(`${room.seed}:${stage}`)) % deck.length];
  return adultScene(life, seed, stage, original);
}

function applyEffects(life, effects) {
  const changes = {};
  for (const [stat, delta] of Object.entries(effects)) {
    const before = statNumber(stat, life.stats[stat]);
    const after = Math.max(0, Math.min(STATS[stat].max ?? Infinity, before + statNumber(stat, delta)));
    life.stats[stat] = fromStatNumber(stat, after);
    if (after !== before) changes[stat] = fromStatNumber(stat, after - before);
  }
  return changes;
}

function applyDecision(life, age, option) {
  if (option.career) {
    const previousSalary = life.career && life.path.retired === null ? careerPay(life)?.total : 0;
    if (!life.career) life.path.firstJobAge = age;
    life.career = option.career;
    // 남녀 모두 동일한 직업군인 채용 경로를 이용합니다. 남성의 의무복무 이벤트가
    // 직업군인 근무와 중복되지 않도록 게임에서는 군 간부 복무로 인정합니다.
    if (life.path.sex === 'male' && CAREERS[option.career]?.militaryProfessional &&
      life.path.service?.status !== 'complete') {
      life.path.service = { status: 'complete', kind: 'professional', endedAt: age };
    }
    const newSalary = careerPay(life)?.total ?? 0;
    if (previousSalary > 0 && newSalary > previousSalary && life.path.retired === null) {
      life.path.savingsReview = { at: age + 1, from: previousSalary, to: newSalary };
    }
  }
  return applyPath(life, age, option);
}

function recordChoice(player, year, option, age, changes, text, type, raise) {
  const result = {
    year, age: player.life.age, decisionAge: age, title: option.title,
    line: option.narration ?? option.detail, changes, text, type,
  };
  result.choiceId = option.id;
  const income = option.income ?? householdIncome(player.life,option);
  if (income) result.income = income;
  if (option.notice) {
    result.notice = option.notice;
    result.text = [text, option.notice].filter(Boolean).join(' ');
  }
  if (option.hobby) result.hobby=option.hobby.name;
  if (option.page) result.page=option.page;
  if (option.duty) result.duty=option.duty;
  if (option.offeredGift) result.offeredGift=option.offeredGift;
  if (option.achievement) result.achievement=option.achievement;
  if (option.chapter && option.id!=='rest') result.chapter = option.chapter;
  if (option.continuation) result.continuation = true;
  if (raise) result.raise = raise;
  if (option.action?.kind === 'work-story') {
    const { career, record } = option.action.value;
    result.workplace = career;
    result.mark = option.mark;
    if (record) result.achievement = record;
  }
  result.career = player.life.career;
  if (option.thread) result.thread = option.thread;
  if (type==='life') result.snapshot = yearRecord(player.life, option.salary);
  if (highlight(player.life, result)) result.highlight = true;
  player.life.history.push(result);
  player.latest = result;
}

function addBonus(player, year, entry, option) {
  const { life } = player;
  if (life.career && (entry.key === 'career' || entry.key === 'promotion')) {
    const offered = entry.choices.filter(({ career, locked }) => !locked &&
      CAREERS[career]?.promotionFrom === life.career && CAREERS[career].routeType !== '전직');
    if (offered.length) {
      life.path.promotionOffers = [...new Set([
        ...(life.path.promotionOffers ?? []), ...offered.map(({ career }) => career),
      ])];
    }
  }
  const notice = [rememberTraits(life,option,true),updateState(life,option,true)].filter(Boolean).join(' ');
  const changes = applyEffects(life, option.effect);
  const affectionBefore = pathOf(life).romance?.affection;
  const text = [applyDecision(life, life.age, option),updateRelationships(life,option,true)].filter(Boolean).join(' ');
  const affectionAfter = pathOf(life).romance?.affection;
  if (affectionAfter !== undefined && affectionAfter !== affectionBefore) {
    changes.affection = affectionAfter - (affectionBefore ?? 0);
  }
  player.bonuses.push(entry.key);
  recordChoice(player, year, {...option,notice,page:observation(entry,option)}, life.age, changes, text, 'bonus');
}

function oldAgeEnding(age, maxAge, roll) {
  const start = Math.max(80, maxAge - 18);
  return age >= maxAge || (age >= start && roll < 3 + (age - start) * 2);
}

function changeLife(room, player, year, option, entry) {
  const after=entry.after;
  option={...option,page:observation(entry,option)};
  const { life } = player;
  const age = life.age;
  const randomKey = `${room.seed}:${player.id}:${life.generation}:${age}`;
  const chance = hash(`${randomKey}:event`);
  const moment=(chance >>> 8) % LIFE_EVENTS.length;
  const event = !option.action && age >= 7 && chance % 7 === 0 ? LIFE_EVENTS[moment] : null;
  if(event) (option.page??={}).moment=moment;
  const sources = entry.yearly;
  option.income = householdIncome(life,option,sources,event);
  option.notice = [rememberTraits(life,option),updateState(life,option,false,sources)].filter(Boolean).join(' ');
  const salary = sources.find(({ id }) => id === `job-${life.career}`)?.effect.money ?? 0;
  const savings = sources.find(({ id }) => id === 'retirement-saving');
  const ordinaryEffects = sumEffects(option.effect, pacedEffect(life,event?.effect ?? {}),
    ...sources.filter(({ id }) => id !== 'retirement-saving').map((source) => source.effect));
  // 실제로 낼 수 있는 자금만 적립해 부족한 해에 공짜 저축이 생기지 않게 합니다.
  const net = statNumber('money', ordinaryEffects.money ?? 0);
  const deposit = savings ? Math.min(statNumber('money', savings.target ?? -savings.effect.money),
    Math.max(0, statNumber('money', life.stats.money) + net)) : 0;
  const effects = deposit ? { ...ordinaryEffects, money: fromStatNumber('money', net - deposit) } : ordinaryEffects;
  const changes = applyEffects(life, effects);
  life.path.joySum = (life.path.joySum ?? 0) + life.stats.joy;
  life.path.joyYears = (life.path.joyYears ?? 0) + 1;
  // 올해 만기 지급은 매년 정산 과정에서 단 한 번만 반영합니다.
  for (const investment of life.path.investments ?? []) {
    if (!investment.settledAt && age >= investment.maturityAge) investment.settledAt = age;
  }
  if (life.path.savings && !life.path.savings.payoutMode && life.path.retired === null) {
    const account = life.path.savings;
    // 이자는 원 단위로 계산하고, 만원이 되기 전까지 남은 원 단위를 보관합니다.
    const balanceWon = statNumber('money', Math.max(0, account.balance ?? 0)) * 10000 + (account.remainderWon ?? 0);
    const percent = Math.round((account.interestRate ?? 0.04) * 100);
    const accruedWon = balanceWon + Math.round(balanceWon * percent / 100);
    account.balance = fromStatNumber('money', Math.floor(accruedWon / 10000) + deposit);
    account.remainderWon = accruedWon % 10000;
  }
  // 연습생은 수입이 없어도 실제로 연습한 연수가 누적되어야 데뷔 심사가 열립니다.
  if (salary || (life.career === 'idol' && life.path.service?.status !== 'serving')) creditWorkYear(life);
  const affectionBefore = pathOf(life).romance?.affection;
  pursue(life,option);
  const decision = applyDecision(life, age, option);
  const news = updateRelationships(life,option,false);
  if (news) option.notice = [option.notice,news].filter(Boolean).join(' ');
  option.salary = salary;
  const affectionAfter = pathOf(life).romance?.affection;
  if (affectionAfter !== undefined && affectionAfter !== affectionBefore) {
    changes.affection = affectionAfter - (affectionBefore ?? 0);
  }
  const diedFromIllness = hash(`${randomKey}:illness-ending`) % 100 < illnessDeathRisk(life);
  settleHealth(life);
  life.age += 1;
  const disbandNote = settleIdolCareer(life, hash(`${randomKey}:idol-group-renewal`) % 100);
  const grant=life.path.grants?.find(g=>g.at===age);
  const notice=grant && (grant.won?grant.name+' 활동 지원금 150만원을 받았어요.':grant.name+' 지원금 심사에서 아쉽게 떨어졌어요.');
  if (notice) option.notice = [notice, option.notice].filter(Boolean).join(' ');
  const memories = [decision, after, event && momentText(event,moment,life), advancePath(life), disbandNote];
  if (diedFromIllness || oldAgeEnding(life.age, room.settings.maxAge, hash(`${randomKey}:ending`) % 100)) {
    const ending = diedFromIllness ? '큰 병으로 삶을 마쳤어요.' : '삶의 마지막 장을 덮었어요.';
    const note = `${life.age}살에 ${ending}`;
    life.end = { year, reason: diedFromIllness ? 'illness' : 'age', note };
    player.mode = 'fork';
    memories.push(note);
  } else {
    memories.push(fallIll(life, life.path, hash(`${randomKey}:illness`) % 100, hash(`${randomKey}:severity`) % 100));
  }
  const nextSalary = salary && life.career && !life.end && life.path.retired === null ? careerPay(life).total : 0;
  const raise = nextSalary > salary ? { from: salary, to: nextSalary } : undefined;
  if (raise && salary > 0 && !life.end) {
    life.path.savingsReview = { at: life.age, from: salary, to: nextSalary };
  }
  recordChoice(player, year, option, age, changes, memories.filter(Boolean).join(' '), 'life', raise);
  if (life.end) {
    life.end.ledger = ledger(life);
    life.end.story = finale(life);
  }
}

function branch(player, year, option) {
  const { life } = player;
  if (option.successor) {
    if (player.visits.length) life.end.visits = player.visits;
    player.archives.push(life);
    player.life = newLife(life.generation + 1, option.successor, life,
      hash(`${player.id}:${life.generation + 1}:${year}`));
    player.mode = 'alive';
    player.visits = [];
    player.latest = {
      year, age: player.life.age, title: option.title,
      line: '앞 세대의 마음을 이어받아 새로운 첫날을 맞았어요.',
      text: `${player.life.generation}대가 0살로 태어났어요. 기본 능력치를 받고 앞 세대의 돈과 인연 일부를 더 받을 수 있어요.`, type: 'child',
    };
    player.life.history.push(player.latest);
  } else if (option.id === 'spirit') {
    player.mode = 'spirit';
    player.latest = {
      year, age: life.age, title: option.title,
      line: '영혼이 되어 불이 켜진 옛집 앞을 다시 걸었어요.',
      text: '저녁이 되자 살던 집에 불이 켜졌어요.', type: 'spirit',
    };
  }
}

function visit(room, player, turn, option) {
  const text = spiritStory(player.life, option.id);
  if (!text) return;
  const entry = {
    id: option.id, year: turn.to, age: player.life.age, title: option.title,
    line: option.narration ?? option.detail, text, type: 'spirit',
  };
  player.visits.push(entry);
  player.latest = entry;
}

function turnFor(room, player) {
  if (room.settings.pace !== 'personal') return room.turn;
  if (!player || room.phase === 'lobby') return null;
  const from = player.year ?? 0;
  return { number: from + 1, from, to: from + 1, auto: true, seconds: 0, deadline: null };
}

function openTurn(room, now) {
  const { seconds, pace } = room.settings;
  for (const player of room.players) {
    player.choice = null;
    player.bonuses = [];
    delete player.afterlifeDone;
  }
  const extra = seconds && room.players.some((player) => player.mode === 'alive' && bonusScene(player.life, player.bonuses));
  const duration = pace === 'auto' && seconds ? (seconds + (extra ? EXTRA_SECONDS : 0)) * 1000 : null;
  room.turn = {
    number: (room.turn?.number ?? 0) + 1,
    from: room.year, to: room.year + 1,
    auto: pace === 'auto', seconds,
    deadline: room.paused || !duration ? null : now + duration, remaining: room.paused ? duration : null,
  };
  room.phase = 'play';
}

function closeTurn(room, now) {
  const turn = room.turn;
  for (const player of room.players) {
    if (player.afterlifeDone) continue;
    player.latest = null;
    let entry = choicesFor(room, player);
    while (entry.bonus) {
      addBonus(player, turn.to, entry, entry.choices.find((item) => item.id === entry.fallback));
      entry = choicesFor(room, player);
    }
    const selected = findChoice(entry, player.choice);
    const option = selected?.locked ? null : selected;
    if (player.mode === 'alive') changeLife(room, player, turn.to, option ?? IDLE, entry);
    else if (option && player.mode === 'fork') branch(player, turn.to, option);
    else if (option) visit(room, player, turn, option);
    else if (player.choice === PASS.id) {
      player.latest = { year: turn.to, age: player.life.age, title: PASS.title, line: PASS.detail, type: 'wait' };
    }
  }
  room.year = turn.to;
  openTurn(room, now);
}

export function updateRoomRules(room, now) {
  const previous = room.rules ?? 1;
  if (previous >= RULE_VERSION) return false;
  room.rules = RULE_VERSION;
  for (const player of room.players) {
    for (const life of [...player.archives, player.life]) {
      if (previous < 3) updateLifePath(life);
      restoreWorkYears(life);
      if (previous < 12) {
        life.path = { ...newPath(), ...life.path };
        life.stats = { ...INITIAL_STATS, ...life.stats };
      }
      for (const stat of Object.keys(STATS)) {
        const points = Math.max(0, Math.min(STATS[stat].max ?? Infinity, statNumber(stat, life.stats[stat])));
        life.stats[stat] = fromStatNumber(stat, points);
      }
      if (previous < 10) upgradeLifePath(life, hash(`${room.seed}:${player.id}:${life.generation}`));
      life.path.joySum = Math.round(life.path.joySum ?? 0);
      const savings = life.path.savings;
      if (savings?.remainder != null) {
        savings.remainderWon = Math.round(savings.remainder * MONEY_SCALE * 10000);
        delete savings.remainder;
      }
    }
  }
  if (previous >= 3) {
    if (previous < 12 && room.phase === 'play') {
      for (const player of room.players) {
        if (!player.choice || player.mode !== 'alive' || player.afterlifeDone) continue;
        // 이미 제출한 해는 새 재테크·승진 선택을 건너뜁니다.
        for (const key of ['investment', 'promotion']) {
          if (!player.bonuses.includes(key)) player.bonuses.push(key);
        }
      }
    }
    if (previous < 6 && room.phase === 'play') {
      for (const player of room.players) {
        if (!player.choice || player.choice === PASS.id || player.afterlifeDone) continue;
        // Keep an annual choice already submitted when a new extra scene is added.
        const newScenes = previous >= 5 ? ['career', 'education', 'saving', 'dating'] : ['career', 'saving', 'dating'];
        const skipped = newScenes.filter((key) => !player.bonuses.includes(key));
        player.bonuses.push(...skipped);
        const entry = choicesFor(room, player);
        const selected = findChoice(entry, player.choice);
        if (entry.bonus || !selected || selected.locked) {
          player.choice = null;
          player.bonuses.length -= skipped.length;
        }
      }
    }
    if (previous >= 6 && previous < 8 && room.phase === 'play') {
      for (const player of room.players) {
        if (!player.choice || player.choice === PASS.id || player.afterlifeDone || player.mode !== 'alive') continue;
        const skipped = ['saving', 'dating'].filter((key) => !player.bonuses.includes(key));
        player.bonuses.push(...skipped);
        const entry = choicesFor(room, player);
        const selected = findChoice(entry, player.choice);
        if (entry.bonus || !selected || selected.locked) {
          player.choice = null;
          player.bonuses.length -= skipped.length;
        }
      }
    }
    if (previous >= 8 && previous < 10 && room.phase === 'play') {
      for (const player of room.players) {
        if (!player.choice || player.afterlifeDone || player.mode !== 'alive') continue;
        const entry = choicesFor(room, player);
        const selected = findChoice(entry, player.choice);
        if (entry.bonus || !selected || selected.locked) player.choice = null;
      }
    }
    return true;
  }
  room.settings.years = 1;
  for (const player of room.players) {
    player.bonuses = [];
  }
  if (room.phase === 'play' || room.phase === 'review') openTurn(room, now);
  return true;
}

export function selectChoice(room, playerId, { round, scene, choice }, now) {
  const player = room.players.find((item) => item.id === playerId);
  if (!player) throw new GameError('다시 방에 참가해 주세요.', 403);
  const turn = turnFor(room, player);
  if (room.phase !== 'play' || !turn || turn.number !== round) throw new GameError('이미 다음 선택이 열렸어요.');
  if (room.paused) throw new GameError('선생님이 게임을 잠시 멈췄어요.');
  if (player.afterlifeDone) {
    if (player.choice === choice) return false;
    throw new GameError('이번 해의 선택을 마쳤어요.');
  }

  const entry = choicesFor(room, player);
  if (scene !== entry.key && (scene !== undefined || entry.bonus || player.bonuses.length)) {
    throw new GameError('새 선택이 열렸어요. 화면을 다시 확인해 주세요.');
  }
  // 같은 나이의 진학 화면으로 돌아갈 때는 기록 없이 이전의 '건너뛰기'만 철회합니다.
  if (choice === 'return-education') {
    if (!entry.canReturnToEducation) throw new GameError('지금은 진학 선택으로 돌아갈 수 없어요.');
    player.bonuses.pop();
    player.life.history.pop();
    player.latest = player.life.history.at(-1) ?? null;
    return true;
  }
  const personal = room.settings.pace === 'personal';
  const option = !personal && choice === PASS.id && player.mode !== 'alive'
    ? PASS : findChoice(entry, choice);
  if (!option || option.locked) throw new GameError('지금은 이 선택을 할 수 없어요.');
  if (entry.bonus) {
    addBonus(player, turn.to, entry, option);
    return true;
  }
  if (personal) {
    if (player.mode === 'alive') changeLife(room, player, turn.to, option, entry);
    else if (player.mode === 'fork' || option.successor) branch(player, turn.to, option);
    else visit(room, player, turn, option);
    player.year = turn.to;
    player.bonuses = [];
    return true;
  }
  if (player.choice === choice) return false;
  if (choice !== PASS.id && player.mode !== 'alive') {
    if (player.mode === 'fork' || option.successor) branch(player, turn.to, option);
    else visit(room, player, turn, option);
    player.afterlifeDone = true;
  }
  player.choice = choice;
  if (turn.auto && room.players.every((item) => item.choice)) closeTurn(room, now);
  return true;
}

export function tick(room, now) {
  if (room.phase !== 'play' || room.paused || !room.turn?.deadline || room.turn.deadline > now) return false;
  closeTurn(room, now);
  return true;
}

export function teacherAction(room, action, body, now) {
  if (action === 'settings' && room.phase !== 'ended') {
    const settings = getSettings(body.settings, room.settings);
    if (room.phase !== 'lobby') {
      settings.maxAge = room.settings.maxAge;
      if ((settings.pace === 'personal') !== (room.settings.pace === 'personal')) {
        throw new GameError('진행 방식은 시작 전에 정해 주세요.');
      }
    }
    room.settings = settings;
  } else if (action === 'kick' && (room.phase === 'lobby' || room.phase === 'play')) {
    const index = room.players.findIndex((player) => player.id === body.playerId);
    if (index < 0) throw new GameError('퇴장할 학생을 찾을 수 없어요.', 404);
    // 학생의 참가 토큰과 인생 기록이 함께 제거되어 예전 접속으로는 돌아올 수 없습니다.
    room.players.splice(index, 1);
    // 자동 진행에서 미제출자를 퇴장시켰다면 남은 학생들의 제출 상태로 마감을 다시 판단합니다.
    if (room.phase === 'play' && !room.paused && room.turn?.auto &&
      room.players.length > 0 && room.players.every((player) => player.choice)) closeTurn(room, now);
  } else if (action === 'start' && room.phase === 'lobby') {
    if (!room.players.length) throw new GameError('한 명 이상 참가하면 시작할 수 있어요.');
    if (room.settings.pace === 'personal') room.phase = 'play';
    else openTurn(room, now);
  } else if (action === 'advance' && room.turn && !room.paused && room.phase === 'play') {
    if (body.round !== room.turn.number || body.phase !== room.phase) throw new GameError('이미 화면의 단계가 바뀌었어요.');
    closeTurn(room, now);
  } else if (action === 'pause' && !room.paused && room.phase === 'play') {
    if (room.turn) {
      room.turn.remaining = room.turn.deadline ? Math.max(0, room.turn.deadline - now) : null;
      room.turn.deadline = null;
    }
    room.paused = true;
  } else if (action === 'resume' && room.paused) {
    if (room.turn) {
      room.turn.deadline = room.turn.remaining === null ? null : now + room.turn.remaining;
      room.turn.remaining = null;
    }
    room.paused = false;
  } else if (action === 'finish' && room.phase === 'play') {
    room.phase = 'ended';
    room.paused = false;
    if (room.turn) {
      room.turn.deadline = null;
      room.turn.remaining = null;
    }
    room.endReason = '교사가 우리 반의 인생 기록을 마감했어요.';
  } else if (action === 'reset' && room.phase === 'ended') {
    if (body.confirmCode !== room.code) {
      throw new GameError('초기화하려면 방 코드를 정확히 입력해 주세요.', 400);
    }
    // 방 코드, 교사 인증 정보, 이름과 진행 설정은 유지하고 게임 기록만 비웁니다.
    // 기존 학생 접속 토큰은 새 대기실에서 더 이상 유효하지 않습니다.
    room.players = [];
    room.phase = 'lobby';
    room.year = 0;
    room.turn = null;
    room.paused = false;
    room.endReason = null;
  } else {
    throw new GameError('지금은 할 수 없는 작업이에요.');
  }
  return true;
}

function summary(player) {
  const { id, name, avatar, mode, life, choice, latest } = player;
  return {
    id, name, avatar, mode, age: life.age, generation: life.generation, career: life.career, sex: pathOf(life).sex,
    submitted: Boolean(choice), latest: latest?.title ?? null,
  };
}

function visibleRecord(entry) {
  if (!entry?.page && !entry?.snapshot) return entry;
  const { page, snapshot, ...record } = entry;
  return record;
}

function lifeView(life, history = life.history) {
  const { age, generation, career, stats, end } = life;
  const { healthBurden, grants, trendCarry, ...path } = pathOf(life);
  return { age, generation, career, stats: { ...stats }, end, history: history.map(visibleRecord), path };
}

function rankings(players, summaries) {
  const histories = players.map(({ archives, life }, index) => {
    const { id, name, avatar, age, career, sex, mode } = summaries[index];
    return { profile: { id, name, avatar, age, career, sex, mode }, lives: [...archives, life] };
  });
  return Object.fromEntries(RANKS.map((stat) => {
    const rows = histories.map(({ profile, lives }) => {
      let value = -1, generation = 1;
      for (const life of lives) {
        const score = stat === 'age' ? life.age : stat==='money' ? assets(life).total : stat === 'joy' ? meanJoy(life) : life.stats[stat];
        if (score >= value) { value = score; generation = life.generation; }
      }
      return { ...profile, value, generation };
    }).sort((left, right) => right.value - left.value);
    let rank = 1;
    return [stat, rows.map((row, index) => {
      if (index > 0 && row.value < rows[index - 1].value) rank = index + 1;
      return { ...row, rank };
    })];
  }));
}

export function stateFor(room, playerId, now = Date.now()) {
  const index = room.players.findIndex((item) => item.id === playerId);
  const player = room.players[index];
  const turn = turnFor(room, player);
  const summaries = room.players.map(summary);
  return {
    code: room.code, name: room.name, revision: room.revision, phase: room.phase, year: turn?.from ?? room.year, settings: room.settings,
    turn, paused: room.paused, endReason: room.endReason, serverNow: now,
    players: summaries, rankings: room.phase === 'lobby' ? {} : rankings(room.players, summaries),
    me: player ? {
      ...summaries[index], life: lifeView(player.life, player.life.history.slice(-8)),
      interests: player.interests ?? [],
      choice: player.choice, latest: visibleRecord(player.latest), visits: player.visits.slice(-8),
      scene: room.phase === 'play' ? choicesFor(room, player) : null,
    } : null,
  };
}

export function profileFor(room, playerId) {
  const player = room.players.find((item) => item.id === playerId);
  if (!player) throw new GameError('이 방에 해당 인생 기록이 없어요.', 404);
  return { ...summary(player), lives: [...player.archives, player.life].map((life) => lifeView(life)), visits: player.visits };
}

function outcome(option,life) {
  const {id,title}=option;
  if(id==='rest' && life.age>=60) return ({
    62:'늘 하던 일을 하면서도 오후 한 시간은 비워 뒀어요.',68:'늘 앉던 창가에 그대로 내 자리가 있었어요.',
    70:'공책을 다시 꽂아 두자 종이 냄새가 손끝에 남았어요.',72:'조금씩 움직이니 굳은 어깨가 풀렸어요.',
    80:'서두르지 않으니 평소에 안 들리던 새소리가 들렸어요.',82:'서랍 깊숙한 곳에 나만의 기록을 넣어 두었어요.',
    88:'익숙한 물건들을 손 닿는 자리에 두었어요.',93:'눈을 감자 그날의 웃음소리까지 들렸어요.',
  })[life.age] ?? '한숨 돌리고 나니 내일 하고 싶은 일이 떠올랐어요.';
  const later={
    'age-health':{52:'달력에 나를 돌보기 위한 약속을 먼저 적었어요.',62:'운동 교실에서 매주 만나는 친구가 생겼어요.',72:'보폭을 조금 줄이니 멀리까지 걸을 수 있었어요.',80:'다음 방문 날짜를 현관 달력에 동그라미 쳤어요.',88:'집에서 평소 지내는 모습을 보여 주고 불편한 점을 설명했어요.'},
    'age-comfort':{52:'자주 쓰는 물건을 옮기니 아침 준비가 한결 짧아졌어요.',62:'창가에 기다리던 나만의 작업대가 생겼어요.',72:'밤에 일어날 때 새 손잡이가 든든했어요.',80:'물이 묻어도 예전처럼 발이 미끄러지지 않았어요.',88:'발이 바닥에 닿으니 혼자 일어서기가 편해졌어요.'},
    'memory-note':{82:'다 지나갔다고 생각한 일인데 목소리가 잠시 떨렸어요.',93:'네 칸으로 모자라 마지막 장면은 여백까지 그렸어요.'},
    'memory-share':{70:'공책을 함께 읽다가 서로의 어린 시절 꿈을 맞혀 봤어요.',82:'기록관의 연표에 내가 살던 날이 한 줄 들어갔어요.',93:'나도 그 나이에 했던 질문이라 대답하기 전에 웃음이 났어요.'},
  };
  if(later[id]?.[life.age])return later[id][life.age];
  return ({
    'age-health':'내 몸에 맞는 속도를 찾으니 다음 날이 한결 가벼웠어요.',
    'age-comfort':'자주 쓰던 곳을 바꾸니 하루에 몇 번씩 하던 불편한 동작이 줄었어요.',
    'memory-note':'내 이야기를 남겨 놓고 보니 가장 평범했던 날이 제일 또렷했어요.',
    'memory-share':'듣고 있던 사람이 내 이야기에 자기 기억을 보태 줬어요.',
    'mentor-work':'짐을 풀고 다음 해 달력에 첫 일정을 적었어요.',
    'fix-home':'삐걱거리던 문이 조용히 닫히니 이제야 마음이 놓였어요.',
    'child-sendoff':'손을 놓은 아이가 몇 걸음 뒤에 돌아서서 활짝 웃었어요.',
    'child-note':'가방을 연 아이에게서 짧은 답장이 왔어요. “나 잘할게.”',
    'stay-friends':'다음에는 다른 친구들도 같이 만나기로 했어요.',
    'keep-dating':'서두르지 않기로 하고 다음에 만날 날부터 정했어요.',
    'later-family':'둘 다 준비됐을 때 다시 얘기하자는 말에 마음이 놓였어요.',
    'first-reach':'조금씩 손에 힘을 빼도 넘어지지 않았어요.',
    'care-record':'빈 줄이 모자라 공책 뒤표지까지 빼곡히 적었어요.',
    'work-learn':'처음 혼자 일을 끝낸 날, 옆자리 동료가 엄지를 들어 보였어요.',
    'work-more':'늦게 돌아온 밤, 통장에 처음으로 여윳돈이 남았어요.',
    'study-project':'한참 막혔던 부분을 이제 내 말로 설명할 수 있게 됐어요.',
  })[id];
}
