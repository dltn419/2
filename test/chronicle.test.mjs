import test from 'node:test';
import assert from 'node:assert/strict';
import { addPlayer, newRoom, profileFor, selectChoice, stateFor, teacherAction } from '../public/game.mjs';
import { assets } from '../public/life.mjs';
import { statNumber } from '../public/units.mjs';

function session(pace) {
  const now = 1000;
  const room = newRoom({ code:'ABC234', name:'기록', seed:'chronicle', settings:{pace, maxAge:80, seconds:0}, now });
  const player = addPlayer(room, { id:'one', name:'하루', avatar:1, sex:'female', interests:['crew'] });
  teacherAction(room, 'start', {}, now);
  const view = () => stateFor(room, player.id, now);
  function submit({turn, me}, choice) {
    const request = { round:turn.number, scene:me.scene.key, choice };
    assert.equal(selectChoice(room, player.id, request, now), true);
    if (pace === 'manual' && !me.scene.bonus) {
      if (me.mode !== 'alive') {
        assert.ok(view().me.scene.waiting);
        assert.equal(selectChoice(room, player.id, request, now), false);
      }
      teacherAction(room, 'advance', { phase:'play', round:turn.number }, now);
    }
  }
  return { player, view, submit, profile:() => profileFor(room, player.id) };
}

function decide(scene, age) {
  const cards = [...scene.choices, ...scene.hobbyMenu ?? [], ...scene.deferred?.flatMap(d=>d.choices) ?? []]
    .filter(c=>!c.locked);
  const priorities = scene.bonus
    ? ['operation','assisted-care','clinic-care','work-crew','dream-stem','high-general','save-1','savings-pension','rest',scene.fallback]
    : ['retire','heirloom','inherit',age === 8 && scene.hobbyMenu?.[0]?.id,cards.find(c=>c.thread)?.id,'rest'];
  return priorities.find(id=>cards.some(c=>c.id===id)) ?? cards[0].id;
}

function playLife({ player, view, submit }) {
  const { life } = player;
  const points = [];
  let wages = 0, choices = 0;
  while (player.mode === 'alive') {
    assert.ok(++choices < 250, '한 세대의 선택이 끝나지 않음');
    const state = view();
    const { scene, latest } = state.me;
    assert.equal(latest?.snapshot, undefined);
    const salary = scene.yearly.find(s=>s.id === 'job-'+life.career)?.effect.money ?? 0;
    submit(state, decide(scene, life.age));
    if (scene.bonus) {
      assert.equal(player.latest.snapshot, undefined);
      assert.equal(life.age, points.length);
      continue;
    }
    const snapshot = [life.stats.health, life.stats.joy, statNumber('money',assets(life).total), statNumber('money',salary)];
    assert.deepEqual(player.latest.snapshot, snapshot);
    assert.ok(snapshot.every(Number.isInteger));
    points.push([points.length+1, ...snapshot.slice(0,3)]);
    wages += snapshot[3];
  }
  assert.equal(player.mode, 'fork');
  const { ledger, story } = view().me.life.end;
  assert.ok(wages > 0 && points.length > 5 && choices > points.length);
  assert.equal(ledger.choices, choices);
  assert.equal(ledger.wages, wages);
  assert.deepEqual(ledger.points, points);
  assert.equal(ledger.average, Math.round(points.reduce((n,p)=>n+p[2],0)/points.length));
  assert.equal(ledger.peak[3], Math.max(...points.map(p=>p[3])));
  const totals = points.slice(4).map((_,i)=>points.slice(i,i+5).reduce((n,p)=>n+p[2],0));
  assert.equal(ledger.best.total, Math.max(...totals));
  assert.equal(ledger.hardest?.total ?? ledger.best.total, Math.min(...totals));
  assert.ok(story.title && story.paragraphs.length && story.moments.length);
  assert.doesNotMatch(JSON.stringify(story), /undefined|NaN/);
  for (const m of story.moments) {
    assert.ok(life.history.some(h=>h.decisionAge===m.age && h.choiceId===m.choiceId && h.career===m.career),
      '엔딩 장면은 선택 당시의 나이와 직업을 보존해야 함');
  }
}

function succeed({ player, view, submit, profile }, allVisits) {
  const { life } = player;
  const ending = structuredClone(life.end);
  submit(view(), 'spirit');
  const visits = [];
  do {
    const state = view();
    assert.equal(state.me.mode, 'spirit');
    const cards = state.me.scene.choices;
    assert.ok(cards.some(c=>c.id==='successor'));
    const place = cards.find(c=>c.id!=='successor');
    if (!place) break;
    assert.ok(!visits.some(v=>v.id===place.id));
    submit(state, place.id);
    const latest = view().me.latest;
    assert.equal(latest.id, place.id);
    assert.ok(latest.text);
    assert.doesNotMatch(latest.text, /undefined|NaN/);
    visits.push(latest);
  } while (allVisits);
  assert.ok(visits.length >= (allVisits ? 3 : 1));
  assert.deepEqual(profile().visits, visits);
  assert.deepEqual(life.end, ending);
  assert.equal(life.age, ending.ledger.points.length);

  submit(view(), 'child-female');
  const { lives } = profile();
  assert.equal(lives.length, life.generation+1);
  assert.deepEqual(lives.at(-2).end, {...ending, visits});
  assert.ok(lives.at(-2).history.every(h=>!('snapshot' in h) && !('page' in h)));
  assert.equal(player.mode, 'alive');
  assert.equal(player.life.age, 0);
  assert.deepEqual(view().me.visits, []);
  assert.deepEqual(player.life.path.inheritance.ancestors.map(a=>a.generation),
    lives.slice(-3,-1).reverse().map(l=>l.generation));
}

test('개인 진행에서 세 삶의 연간 결산과 영혼 방문을 세대별로 보존한다', () => {
  const game = session('personal');
  const endings = [];
  for (let generation = 1; generation <= 3; generation++) {
    playLife(game);
    succeed(game, true);
    endings.push(structuredClone(game.profile().lives.at(-2).end));
    assert.deepEqual(game.profile().lives.slice(0,-1).map(l=>l.end), endings);
  }
});

for (const pace of ['manual','auto']) {
  test(pace+' 진행에서 영혼 방문과 새 세대 출생이 한 번씩만 처리된다', () => {
    const game = session(pace);
    playLife(game);
    succeed(game, false);
    game.submit(game.view(), decide(game.view().me.scene, 0));
    assert.equal(game.player.life.age, 1);
  });
}

test('가계 총수입에 원금과 집 보증금, 노후 저축 인출을 중복으로 더하지 않는다',async()=>{
  const {householdIncome}=await import('../public/chronicle.mjs');
  const life={path:{investments:[{amount:3},{amount:4}]}};
  const sources=[['investment-0',3.15],['investment-1',3],['job-crew',3],['retirement-payout',1.2],
    ['spouse-income',1],['job-deductions',-0.5]].map(([id,money])=>({id,effect:{money}}));
  for(const kind of ['move','savings-payout']) {
    assert.equal(householdIncome(life,{action:{kind},effect:{money:8}},sources),2075);
  }
  assert.equal(householdIncome(life,{effect:{money:0.5}},sources,{effect:{money:0.1}}),2375);
});
