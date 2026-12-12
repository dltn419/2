// node scripts/life-audit.mjs --runs 50 --workers 5 --out /tmp/lives.json
// node scripts/life-audit.mjs --jobs doctor,athlete --runs 1 --seed 17 --trace
// To compare an older checkout, place this script under scripts/ beside its public/.
// One real game per target and seed. The bot never modifies a player or rolls back a choice.
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { CAREERS, STATS, isStartingCareer } from '../public/content.mjs';
import { DREAM_OPTIONS, assets, careerStatMinimum } from '../public/life.mjs';
import { addPlayer, newRoom, selectChoice, stateFor, teacherAction } from '../public/game.mjs';

const jobs = Object.keys(CAREERS).filter(isStartingCareer);
const studyRoutes = {
  teaching: 'study-teaching', doctor: 'study-medicine', nursing: 'study-nursing',
  pharmacy: 'study-pharmacy', dentistry: 'study-dentistry', physicalTherapy: 'study-physicalTherapy',
  caregiving: 'study-caregiving', sportsCoach: 'qualify-sportsCoach',
  realtor: 'qualify-realtor', taxation: 'qualify-taxation',
  bachelor: 'study-university', stem: 'study-university', biology: 'study-university',
};
const bands = ['0-18', '19-39', '40-59', '60-79', '80+'];
const band = age => bands[age < 19 ? 0 : age < 40 ? 1 : age < 60 ? 2 : age < 80 ? 3 : 4];
const first = (cards, ...ids) => ids.map(id => cards.find(c => c.id === id)).find(Boolean);
const available = c => !c.locked;
const round = n => Math.round(n * 100) / 100;
const revised = Object.hasOwn(STATS,'tech');
const currency = revised ? 500 : 1;
const metrics = ['learning','art','tech','bond','sport'].filter(k=>k in STATS);
const choiceId = id => ({ militaryOfficer: 'apply-military-ocs', militaryNco: 'apply-military-nco',
  idol: 'idol-audition' })[id] ?? 'work-' + id;

function makePlan(job, seed) {
  const { field, education, need = {} } = CAREERS[job];
  const dream = Object.keys(DREAM_OPTIONS).find(key => DREAM_OPTIONS[key].fields.includes(field));
  const high = education === 'skill' ? ['vocational'] : (need.art ?? 0) > (need.learning ?? 0)
    ? ['arts'] : (need.tech ?? 0) > (need.learning ?? 0) ? ['vocational'] : ['gifted', 'science'];
  const interest = job === 'militaryOfficer' ? ['study-academy', 'study-university'] :
    education === 'skill' ? ['study-training'] : [studyRoutes[education]].filter(Boolean);
  let r = seed + 12345;
  const random = () => ((r = (Math.imul(1664525, r) + 1013904223) >>> 0) / 4294967296);
  const policy = ['solo','family','free'][seed % 3];
  return {
    job, seed, policy, random, sex: seed % 2 ? 'female' : 'male', dream: 'dream-' + dream,
    schools: [...high, 'general'].map(s => 'high-' + s), interest,
    family: policy === 'solo' ? ['stay-friends'] : policy === 'family' ? ['date','marry','have-child','keep-dating','make-up'] : [],
    entered: null, bottleneck: null, next: {}, last: null,
  };
}

// Match both higher education and subsequent licensing. Revisit a failed exam whenever offered.
function unmet(card) {
  const need = {...card.need};
  if (card.effect.money<0) need.money = -card.effect.money + (revised ? 0 : 1);
  return need;
}
function bonus(p, life, s, cards) {
  const { path, career, stats } = life;
  const pick = (...ids) => first(cards, ...ids);
  switch (s.key) {
    case 'dream': return pick(p.dream);
    case 'school': return pick(...p.schools);
    case 'military': return p.job === 'militaryOfficer' ? pick('service-after-study','rest') : pick('enlist');
    case 'rotc': return p.job === 'militaryOfficer' && pick('rotc-apply');
    case 'academy3-transfer': return p.job === 'militaryOfficer' && pick('academy3-transfer');
    case 'military-nco': return p.job === 'militaryNco' && pick('military-nco-service');
    case 'education': {
      if (p.entered !== null || path.school === 'vocational' && CAREERS[p.job].education === 'skill') break;
      const needed = first(s.choices, ...p.interest);
      if (needed?.locked) {
        p.bottleneck = `${needed.id} · ${needed.locked}`;
        p.next = unmet(needed);
      }
      return pick('equivalency', ...p.interest);
    }
    case 'license': {
      const exam = s.choices.find(c => c.action?.kind === 'license');
      if (exam?.locked) {
        p.bottleneck = `${exam.id} · ${exam.locked}`;
        p.next = unmet(exam);
      }
      return cards.find(c => c.action?.kind === 'license');
    }
    case 'career':
    case 'promotion': {
      if (p.entered !== null) {
        return cards.find(c => c.careerGroup === 'advancement' && CAREERS[c.career]?.routeType !== '전직')
          ?? (!career && pick('work-singer','work-crew'));
      }
      const target = choiceId(p.job);
      if (pick(target)) return pick(target);
      const blocked = first(s.choices, target);
      if (blocked?.locked) p.last = blocked.locked;
      // Earn start-up capital or the fee for an exam, then return to the target profession.
      if (!career && stats.money < Math.max(p.next.money ?? 0, CAREERS[p.job].need?.money ?? 0)) return pick('work-crew');
      break;
    }
    case 'idol-debut': return pick('idol-debut-now');
    case 'idol-breakthrough': return pick('idol-grow-popular','idol-go-solo');
    case 'idol-exit': return pick('idol-farewell-show');
    case 'saving': return pick(stats.money >= 5 && p.entered !== null ? 'save-1' : 'save-none', 'save-none');
    case 'savings-payout': return pick('savings-pension');
    case 'dating': return pick('date-walk');
    case 'illness': return path.illness?.serious && pick('operation','assisted-care','clinic-care');
    case 'time': return [...cards].sort((a,b) => utility(p,life,b) - utility(p,life,a))[0];
  }
}

function targets(p, life) {
  const { job } = p;
  const { need, education, militaryProfessional } = CAREERS[job];
  const goals = {};
  if (p.entered === null) {
    for (const [k,v] of Object.entries(need ?? {}))
      goals[k] = careerStatMinimum(life, militaryProfessional || job === 'idol' ? null : job, k, v);
    if (['bachelor','stem','biology'].includes(education)) goals.learning = Math.max(goals.learning ?? 0, 21);
    if (job === 'idol') goals.art = 50;
    if (['sportsCoach','taxation','realtor','doctor','nursing','pharmacy','dentistry','physicalTherapy'].includes(education)) {
      // Professional exams are strict even when the career itself grants a dream or major discount.
      Object.assign(goals,need);
    }
    if (job === 'militaryOfficer' && life.age <= 19) Object.assign(goals,
      revised ? { learning: 40, bond: 23, sport: 22, health: 52 } : { learning: 64, bond: 30, health: 55 });
    if (!revised && job === 'coach') goals.learning = 35;
  } else if (life.career === 'idol' || life.career === 'rookieIdol') {
    Object.assign(goals, { art: 66, bond: 26, health: 45 });
  }
  for (const [k,v] of Object.entries(p.next)) goals[k] = Math.max(v,goals[k] ?? 0);
  return goals;
}

function utility(p, life, c, goals = targets(p,life)) {
  const { stats, age, path, career } = life;
  const e = c.effect;
  let score = 0;
  for (const [k,v] of Object.entries(e)) {
    const current = stats[k] ?? 0;
    const gain = k === 'money' || !revised ? v : Math.min(100-current, v);
    const gap = Math.max(0, (goals[k] ?? 0) - current);
    if (gap) score += Math.min(gap,gain) * (6 + Math.min(gap,40) / 8);
    if (k === 'money') score += gain * (current < 2 ? 2 : .13);
    else if (k === 'health') score += gain * (current < 32 ? 8 : current < 48 ? 2.2 : current < 65 ? .6 : .1);
    else if (k === 'joy') score += gain * (current < 40 ? 2 : .65);
    else score += gain * (k === CAREERS[career ?? p.job].payStat ? .65 : .15);
  }
  if (age >= 19 && p.entered !== null && c.action?.kind === 'work-story') score += 4;
  if (path.stress >= 55) score -= (c.stress ?? 0) * (path.stress >= 75 ? .65 : .2);
  if (path.connection <= 40) score += (c.connection ?? 0) * (path.connection < 25 ? .6 : .2);
  if (c.id === 'rest' && stats.health >= 60 && (path.stress ?? 0) < 60) score -= 2;
  return score;
}

function annual(p, life, cards) {
  const priority = first(cards, ...(p.job === 'athlete' ? ['sports-team'] : []),
    ...(p.job === 'idol' ? ['idol-audition'] : []), ...p.family, 'mentor-work','retire');
  if (priority) return priority;
  if (p.style !== 'balanced' && life.age >= 30 && p.entered !== null) {
    const style=p.style;
    const number = (d,k)=>d[k]??0;
    const rate = c => {
      const money=number(c.effect,'money'), fatigue=c.stress??0, friends=c.connection??0;
      const skill=number(c.effect, CAREERS[life.career]?.payStat??'learning');
      const basic=number(c.effect,'joy')*.1 + number(c.effect,'health')*.1 + p.random();
      switch(style){
        case 'work': return 12*money + 2*skill + basic;
        case 'ties': return friends + basic;
        case 'rest': return -fatigue + basic;
      }
    };
    const ranked=cards.map(c=>[c,rate(c)]).sort((a,b)=>b[1]-a[1]);
    return ranked[0][0];
  }
  const goals = targets(p,life);
  const assessing = p.entered === null && life.age < 50 || life.career === 'idol';
  const jitter = assessing ? .35 : p.policy === 'free' ? 12 : 5;
  const scored = cards.map(c => ({ c, score: utility(p,life,c,goals) + p.random()*jitter }));
  return scored.reduce((a,b) => a.score >= b.score ? a : b).c;
}

// Each scope has its own lifetime history. An occurrence after age 60 still
// counts if its first occurrence was before 60. Repeated items count every
// time after their first appearance, including two instances on one screen.
const normalized = text => text.trim().normalize().replace(/\s+/g,' ');
const scopes = ['visible','front','menu','all','chosen','scene','sceneText',
  'bonus','bonusMenu','bonusAll','bonusChosen','bonusScene','bonusSceneText'];

function measureRepeats() {
  const history = new Map();
  const totals = {};
  const examples = [];
  function item(scope, age, text, group) {
    let prior = history.get(scope);
    if (!prior) history.set(scope,prior = new Map());
    const firstAge = prior.get(text);
    const repeated = firstAge !== undefined;
    if (!repeated) prior.set(text,age);
    else if (scope==='visible' || scope==='scene') examples.push({scope,group,text,firstAge,age});
    function count(key) {
      const row = totals[key] ??= [0,0,0,0]; // offers, repeats, offers at 60+, repeats at 60+
      row[0]++;
      if (repeated) row[1]++;
      if (age>=60) { row[2]++; if (repeated) row[3]++; }
    }
    count(scope);
    if (group) count(scope+'/'+group);
  }
  function observe(life,s,menu,x) {
    const {age} = life;
    const title = normalized(s.work?.title ?? s.title);
    const detail = normalized(s.work?.detail ?? s.detail ?? '');
    const context = age<19 ? 'childhood' : life.path.service?.status === 'serving' ? 'service' :
      life.path.program ? 'student' : 'daily';
    const sceneGroup = s.bonus ? s.key : s.work ? 'work' : context;
    item(s.bonus ? 'bonusScene' : 'scene',age,title,sceneGroup);
    item(s.bonus ? 'bonusSceneText' : 'sceneText',age,JSON.stringify([title,detail]));
    item(s.bonus ? 'bonusChosen' : 'chosen',age,normalized(x.title));
    for (const card of s.choices) {
      const text = normalized(card.title);
      const work = card.action?.kind === 'work-story';
      if (s.bonus) {
        item('bonus',age,text,s.key);
        item('bonusAll',age,text);
      } else {
        const group = work || card.duty ? 'work' : context;
        item('visible',age,text,group);
        // In views.mjs only workplace stories and the separate rest button
        // are expanded on a workplace screen. Other annual cards are folded.
        if ((!s.work && !(card.threadIndex>0)) || work || (card.id==='rest' && s.pauseId!=null)) item('front',age,text);
        item('all',age,text);
      }
    }
    for (const [i,card] of menu.entries()) {
      const text = normalized(card.title);
      item(s.bonus ? 'bonusMenu' : 'menu',age,text,i<(s.hobbyMenu?.length ?? 0) ? 'hobby' : 'deferred');
      item(s.bonus ? 'bonusAll' : 'all',age,text);
    }
  }
  return {observe,totals,examples};
}

function simulate({job, seed, trace, until, style}) {
  const p = makePlan(job,seed);
  p.style = style;
  const { sex, policy } = p;
  const room = newRoom({ code:'ABC234', name:'검증', seed:'audit-' + seed, settings:{pace:'personal',maxAge:100}, now:1000 });
  const player = addPlayer(room,{id:'one',name:'샘',avatar:1,sex,interests:[job]});
  teacherAction(room,'start',{},1000);
  const { life } = player;
  const count = {}, ages = {}, episodes = new Set(), repetition = measureRepeats();
  const record = (key, n=1) => { count[key] = (count[key] ?? 0) + n; };
  const stages = {}, incidents = [];
  const alert = (age,s,kind) => {
    record(kind);
    incidents.push({age,scene:s.key,title:s.title,kind});
  };
  let step = 0;
  for (; step < 360 && player.mode === 'alive' && life.age < until; step++) {
    const { turn, me:{scene:s} } = stateFor(room,'one',1000);
    const { age, stats, path, career } = life;
    if (!s) throw Error(`No scene at ${age}`);
    const menu = [...s.hobbyMenu ?? [],...(s.deferred ?? []).flatMap(d => d.choices)];
    const all = [...s.choices,...menu];
    if (new Set(all.map(c => c.id)).size < all.length) alert(age,s,'duplicateIdScreens');
    const cards = all.filter(available);
    if (!cards.length) throw Error(`No legal choice at ${age} ${s.key}`);
    const x = s.bonus ? bonus(p,life,s,cards) || first(cards,'rest',s.fallback) || cards[0] : annual(p,life,cards);
    repetition.observe(life,s,menu,x);
    if (!s.bonus) {
      const wage = s.yearly.find(y => y.id === 'job-' + career)?.effect.money;
      const deductions = s.yearly.find(y=>y.id==='job-deductions')?.effect.money ?? 0;
      const state = { joy:stats.joy, health:stats.health, stress:path.stress, connection:path.connection,
        cash:Math.round(stats.money*currency), assets:Math.round(assets(life).total*currency), wage:Math.round((wage ?? 0)*currency),
        netWage:Math.round(((wage ?? 0)+deductions)*currency) };
      for (const k of metrics) state[k] = revised ? Math.round(stats[k]*10) : stats[k];
      if ([19,30,40,60,80].includes(age)) ages[age] = state;
      const stage = stages[band(age)] ??= {};
      for (const [key,value] of Object.entries({...state, years:1, jobYears:Number(wage !== undefined),
        aid:Number(s.yearly.some(y => y.id==='living-aid')),
        lowCash:Number(stats.money<1), lowHealth:Number(stats.health<30), lowJoy:Number(stats.joy<30)})) {
        if (value !== undefined) stage[key] = (stage[key] ?? 0) + value;
      }
      if (wage !== undefined) { record('jobYears'); record('wages',state.wage); record('netWages',state.netWage); }
      if (career === job && wage !== undefined) {
        if (!count.targetYears) count.firstWage = state.wage;
        record('targetYears'); record('targetWages',state.wage);
      }
      record('years');
      const onlyRest = !s.choices.some(c=>available(c) && c.id!=='rest');
      if (onlyRest) alert(age,s,'onlyRestVisible');
      if (!cards.some(c=>c.id!=='rest')) alert(age,s,'onlyRestAll');
      if (s.episode) {
        record('episodes');
        if (episodes.has(s.episode)) alert(age,s,'repeatedEpisodes');
        if (onlyRest) alert(age,s,'onlyRestEpisode');
        episodes.add(s.episode);
      }
    }
    if (trace) console.error(seed,job,sex,age,s.key,x.id,JSON.stringify(stats),p.bottleneck ?? '',p.last ?? '');
    selectChoice(room,'one',{round:turn.number,scene:s.key,choice:x.id},1000);
    for (const k of Object.keys(STATS)) {
      const value = life.stats[k];
      if (!Number.isFinite(value) || value < 0 || revised && k !== 'money' && value > 100)
        throw Error(`Invalid ${k}=${value} at ${age} after ${x.id}`);
    }
    if (revised) for (const k of ['stress','connection']) {
      const value = life.path[k];
      if (!Number.isFinite(value) || value < 0 || value > 100)
        throw Error('Invalid state '+k+'='+value+' at '+age+' after '+x.id);
    }
    if (life.career === job && p.entered === null) {
      p.entered = x.id === 'idol-audition' ? age : life.age;
      p.next = {};
      p.last = p.bottleneck = null;
    }
  }
  if (step===360) throw Error('Unfinished life after 360 turns');
  if (life.end?.ledger && (!life.end.story?.title || life.end.ledger.points.length !== life.age))
    throw Error('Incomplete life record '+job+' '+seed);
  return { job, seed, sex, policy, entered:p.entered, age:life.age,
    title:life.end?.story?.title, moments:life.end?.story?.moments.length,
    threads:life.history.filter(h=>h.thread).map(h=>h.choiceId), end:life.end?.reason ?? 'truncated',
    married:life.path.married!==null, children:life.path.children.length,
    debut:life.path.idolDebutAge, count, ages, stages, incidents,
    repeats:repetition.totals, examples:repetition.examples,
    ...(p.entered === null && {failure:{requirement:p.bottleneck,career:p.last,school:life.path.school,degree:life.path.degree?.kind}}) };
}

function totals(rows) {
  const total = {};
  for (const row of rows) {
    for (const [key,n] of Object.entries(row ?? {})) total[key] = (total[key] ?? 0) + n;
  }
  return total;
}
const ratio = (n,d) => d ? round((n ?? 0)/d) : null;
const percent = (n,d) => ratio((n ?? 0)*100,d);
const mean = list => ratio(list.reduce((a,b)=>a+b,0),list.length);
function repeatSummary(rows, breakdown) {
  const aggregate = Object.fromEntries(scopes.map(key=>[key,[0,0,0,0]]));
  for (const row of rows) for (const [key,counts] of Object.entries(row.repeats)) {
    if (!breakdown && key.includes('/')) continue;
    const total = aggregate[key] ??= [0,0,0,0];
    for (let i=0;i<4;i++) total[i] += counts[i];
  }
  const result = {};
  const frequency=(n,total)=>total ? Number((100*n/total).toFixed(6)) : null;
  for (const [key,[cards,repeated,late,lateRepeated]] of Object.entries(aggregate)) {
    result[key] = {cards,repeated,pct:frequency(repeated,cards)};
    result[key+'60'] = {cards:late,repeated:lateRepeated,pct:frequency(lateRepeated,late)};
  }
  return result;
}
function summary(rows,breakdown=false) {
  const n = rows.length;
  const reached = rows.filter(r=>r.entered !== null);
  const c = totals(rows.map(r=>r.count));
  const averages = (stats,d) => Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,ratio(v,d)]));
  const byAge = {};
  for (const age of [19,30,40,60,80]) {
    const sample = rows.map(r=>r.ages[age]).filter(Boolean);
    if (sample.length) byAge[age] = {n:sample.length,...averages(totals(sample),sample.length)};
  }
  const stages = {};
  for (const name of bands) {
    const total = totals(rows.map(r=>r.stages[name]));
    if (!total.years) continue;
    const {years,jobYears,aid,lowCash,lowHealth,lowJoy,...state} = total;
    stages[name] = {years,jobYears,...averages(state,years),aidPct:percent(aid,years),lowCashPct:percent(lowCash,years),
      lowHealthPct:percent(lowHealth,years),lowJoyPct:percent(lowJoy,years)};
  }
  const repeats = repeatSummary(rows,breakdown);
  const positive = key => rows.filter(r=>r[key]).length;
  return {n,reached:reached.length,reachPct:percent(reached.length,n),
    by30Pct:percent(reached.filter(r=>r.entered<=30).length,n),
    entryAge:mean(reached.map(r=>r.entered)),lastAge:mean(rows.map(r=>r.age)),
    marriedPct:percent(positive('married'),n),parentPct:percent(positive('children'),n),
    debut:positive('debut'),illnessEnds:rows.filter(r=>r.end==='illness').length,
    firstWage:mean(rows.filter(r=>r.count.targetYears).map(r=>r.count.firstWage)),
    targetWage:ratio(c.targetWages,c.targetYears),wagePerJobYear:ratio(c.wages,c.jobYears),
    netWagePerJobYear:ratio(c.netWages,c.jobYears),
    duplicateIdScreens:c.duplicateIdScreens ?? 0,onlyRestVisible:c.onlyRestVisible ?? 0,
    onlyRestAll:c.onlyRestAll ?? 0,onlyRestEpisode:c.onlyRestEpisode ?? 0,
    years:c.years,episodes:c.episodes ?? 0,repeatedEpisodes:c.repeatedEpisodes ?? 0,
    repeats,byAge,stages};
}

function simulateOne(task) {
  try { return simulate(task); }
  catch (e) { throw Error(`${task.job} seed=${task.seed} · ${e.stack}`); }
}

async function main() {
  const {values} = parseArgs({options:{
    runs:{type:'string',default:'1'},workers:{type:'string',default:String(Math.min(5,availableParallelism()))},
    until:{type:'string',default:'100'},jobs:{type:'string',default:jobs.join(',')},
    style:{type:'string',default:'balanced'},seed:{type:'string',default:'0'},trace:{type:'boolean'},out:{type:'string'},raw:{type:'string'},
  }});
  const style = values.style;
  if (!['balanced','work','rest','ties'].includes(style)) throw Error('Invalid --style');
  const selected = [...new Set(values.jobs.split(','))];
  if (selected.some(id=>!jobs.includes(id))) throw Error('Unknown starting career in --jobs');
  const number = (name,min,max=1e6) => {
    const n = Number(values[name]);
    if (!Number.isInteger(n) || n<min || n>max) throw Error(`Invalid --${name}`);
    return n;
  };
  const runs = number('runs',1), seed = number('seed',0), until = number('until',1,100);
  const tasks = Array.from({length:runs},(_,i)=>selected.map(job=>({job,seed:seed+i,trace:values.trace,until,style}))).flat();
  const workers = Math.min(tasks.length,number('workers',1,128));
  const results = await Promise.all(Array.from({length:workers},(_,i)=>{
    if (workers === 1) return tasks.map(simulateOne);
    const batch = tasks.filter((_,j)=>j%workers === i);
    return new Promise((resolve,reject)=>{
      const w = new Worker(new URL(import.meta.url),{workerData:batch});
      w.once('message',resolve);
      w.once('error',reject);
      w.once('exit',code=>{if(code) reject(Error(`Worker exited with ${code}`));});
    });
  }));
  const rows = results.flat().sort((a,b)=>a.seed-b.seed || jobs.indexOf(a.job)-jobs.indexOf(b.job));
  const group = (key,values) => Object.fromEntries(values.map(value=>[value,summary(rows.filter(r=>r[key]===value))]));
  const report = {
    parameters:{style,runsPerJob:runs,jobs:selected,seed,until,unit:revised ? '금액 만원, 능력 0~1000, 건강·행복·피로·유대 0~100' : '기존 6종, 자금 코인과 원점수',policies:['solo','family','free'],
      duplicateRule:'같은 인생·같은 범위 안에서 공백과 유니코드를 정규화한 후 정확히 일치하는 두 번째 이후 노출 수를 전체 노출 수로 나눔. 60은 60세 이후의 노출이며 60세 전의 이력도 대조함. 범주별 표는 중복된 쪽의 범주에 귀속.',
      scopes:{visible:'연간 선택지 전체. 휴식, 일터, 일터 아래 일상, 학창 시절, 잠긴 카드 포함',
        front:'연간 카드 중 접힌 일상 제외',menu:'연간 취미 목록과 미뤄 둔 이야기만',all:'연간 카드와 메뉴 합산',
        chosen:'실제로 고른 연간 카드',scene:'연간 대표 장면 제목. 일터가 있으면 일터 제목',sceneText:'연간 대표 장면의 제목과 본문이 모두 같음',
        bonus:'추가 선택 카드 전체. 진학, 직업, 승진, 질병, 저축 등 잠긴 카드 포함',bonusMenu:'추가 선택의 보관 목록만',
        bonusAll:'추가 선택 카드와 목록 합산',bonusChosen:'실제로 고른 추가 선택',bonusScene:'추가 선택의 장면 제목',bonusSceneText:'추가 선택의 제목과 본문이 모두 같음'},
      groups:'work는 일터 이야기 또는 직무 카드, 나머지는 19세 미만 childhood, 복무 중 service, 학위 과정 student, 그 외 daily. 추가 선택은 장면 종류별. 연간과 추가 선택을 섞지 않음.',
      thresholds:'lowCash는 보유 자금 내부 1단위 미만(개편판 500만원, 기존 1코인), lowHealth와 lowJoy는 30점 미만, aid는 생계비 지원이 나온 해.',
      sampleRule:'직업별 집계는 해당 목표로 시작한 모든 인생. 나이별 수치는 보너스 처리 후 연간 선택 직전 생존자. stage는 인년 기준. firstWage는 목표 직업 진입 후 첫 연봉, targetWage는 목표 직종에서 일한 연도, wagePerJobYear는 승진·이직 포함 근로 연도. netWage는 공제 후 급여. 무급 연습생도 근로 연도에 포함.'},
    overall:summary(rows,true),byJob:group('job',selected),byPolicy:group('policy',['solo','family','free']),bySex:group('sex',['male','female']),
    recurring:Object.entries(rows.flatMap(r=>r.examples).reduce((acc,item)=>{
      const key=item.scope+'/'+item.text;
      acc[key]=(acc[key] ?? 0)+1;
      return acc;
    },{})).sort((a,b)=>b[1]-a[1]),
    examples:rows.flatMap(({job,seed,examples})=>examples.map(i=>({job,seed,...i}))).slice(0,30),
    incidents:rows.flatMap(({job,seed,incidents})=>incidents.map(i=>({job,seed,...i}))),
    misses:rows.filter(r=>r.failure).map(({job,seed,sex,policy,age,failure})=>({job,seed,sex,policy,age,...failure})),
  };
  if (values.raw) writeFileSync(values.raw,rows.map(r=>JSON.stringify(r)+'\n').join(''));
  const text = JSON.stringify(report,null,2)+'\n';
  if (values.out) writeFileSync(values.out,text);
  else process.stdout.write(text);
  const {n,reached,onlyRestEpisode,duplicateIdScreens,repeats} = report.overall;
  console.error(`목표 도달 ${reached}/${n} | 미도달 직종 ${selected.filter(j=>!report.byJob[j].reached).join(',') || '없음'} | 연간 선택지 반복 ${repeats.visible.repeated}/${repeats.visible.cards} | 노후 연간 선택지 반복 ${repeats.visible60.repeated}/${repeats.visible60.cards} · ${repeats.visible60.pct ?? '-'}% | 휴식만 가능한 에피소드 ${onlyRestEpisode} | 중복 ID 화면 ${duplicateIdScreens}`);
}
if (isMainThread) await main();
else parentPort.postMessage(workerData.map(simulateOne));
