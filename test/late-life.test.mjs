import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAREERS, STATS, isStartingCareer } from '../public/content.mjs';
import { hobbyOptions, pursue } from '../public/hobbies.mjs';
import { inherit, legacyScene, seniorScene } from '../public/late-life.mjs';
import { observation } from '../public/variety.mjs';

const lifeAt = (age, career=null) => ({
  age, career, history:[], generation:1, stats:{health:75},
  path:{romanceSeed:113,workYears:career?{[career]:24}:{},dreams:[],children:[]},
});
function next(parent) {
  const life = lifeAt(11);
  life.generation = parent.generation+1;
  life.path.inheritance = inherit(parent);
  return life;
}
function validate(scene,prefix) {
  assert.ok(scene?.title);
  assert.equal(scene.choices.length,2);
  assert.notEqual(scene.choices[0].title, scene.choices[1].title);
  assert.notEqual(scene.choices[0].detail,scene.choices[1].detail);
  assert.notDeepEqual(scene.choices[0].effect, scene.choices[1].effect);
  assert.doesNotMatch(JSON.stringify(scene), /undefined|NaN|\[object/);
  for (const c of scene.choices) {
    assert.ok(c.id.startsWith(prefix), c.id);
    assert.ok(c.narration && c.once && c.opportunity);
    for (const [k,v] of Object.entries(c.effect)) {
      assert.ok(STATS[k] && Number.isFinite(v));
      if (k==='health'||k==='joy') assert.ok(Number.isInteger(v));
    }
  }
  return scene;
}
function take(life,scene,index=0) {
  const c = scene.choices[index] ?? {id:'rest',title:'쉰 날'};
  life.history.push({choiceId:c.id, title:c.title, decisionAge:life.age, page:observation(scene,c)});
}

test('모든 직업의 노후 활동과 4년 뒤 인수인계, 다음 세대의 독립적인 도전이 실제로 열린다',()=>{
  const jobs = Object.keys(CAREERS).filter(isStartingCareer);
  assert.equal(jobs.length,60);
  const titles = new Set(), legacies = new Set();
  for (const job of jobs) {
    const life=lifeAt(61,job);
    const copy=structuredClone(life);
    const start=validate(seniorScene(life),'later-job-'+job+'-');
    assert.deepEqual(seniorScene(life),start);
    assert.deepEqual(life,copy);
    titles.add(start.title);
    assert.ok(start.choices[0].effect.money>0);
    const skipped=structuredClone(life);
    take(skipped,start,-1);
    skipped.age+=6;
    assert.equal(seniorScene(skipped),null);
    const alternate=structuredClone(life);
    take(alternate,start,1);
    alternate.age+=4;
    take(life,start);
    life.age+=3;
    assert.equal(seniorScene(life),null);
    life.age++;
    const result=validate(seniorScene(life),'later-job-'+job+'-return-');
    assert.notEqual(result.detail,seniorScene(alternate).detail);
    titles.add(result.title);
    take(life,result);
    const child=next(life);
    const inherited=validate(legacyScene(child),'legacy-job-'+job+'-');
    legacies.add(inherited.choices[1].title);
    assert.ok(inherited.detail.includes(CAREERS[job].title));
    take(child,inherited,1);
    child.age=25;
    assert.match(legacyScene(child).detail,/내가 해 본|내 방식|지금 하는 일/);
  }
  assert.equal(titles.size,120);
  assert.equal(legacies.size,60);
});

test('승진·이직한 기록에서도 예전 일터가 열리고, 몸이 불편하면 수당 일 대신 집에서 참여할 수 있다',()=>{
  const former=lifeAt(60);
  former.path.workYears={seniorConstruction:11,doctor:0};
  former.stats.health=30;
  const first=validate(seniorScene(former),'later-job-construction-');
  assert.match(first.detail,/집에서/);
  assert.ok(!first.choices[0].effect.money);
  former.stats.health=100;
  former.path.illness={serious:true};
  assert.deepEqual(seniorScene(former),first);
  const earlier=lifeAt(59,'teacher');
  assert.equal(seniorScene(earlier),null);
  assert.equal(legacyScene(earlier),null);
});

test('24개 취미에서 각각 두 차례 노후 이야기와 서로 다른 유품이 생긴다',()=>{
  const hobbies=hobbyOptions(lifeAt(12));
  assert.equal(hobbies.length,24);
  const shows = new Set(), legacies = new Set();
  for (const card of hobbies) {
    const life=lifeAt(12);
    pursue(life,card);
    life.age=60;
    const first=validate(seniorScene(life),'later-hobby-');
    assert.ok(first.detail.includes(card.title));
    shows.add(first.choices[0].title);
    take(life,first);
    life.age+=3;
    const after=validate(seniorScene(life),'later-hobby-');
    assert.ok(after.detail.includes(first.choices[0].title));
    shows.add(after.title);
    const child=next(life);
    const scene=validate(legacyScene(child),'legacy-hobby-');
    legacies.add(scene.title);
    take(child,scene);
    child.age=30;
    assert.match(legacyScene(child).title,/모임/);
  }
  assert.equal(shows.size,48);
  assert.equal(legacies.size,24);
});

test('받은 상자를 열지 않아도 세대별 기록은 보존하며 삼 대에 걸친 기억에는 실제 선택만 등장한다',()=>{
  const founder=lifeAt(61,'teacher');
  take(founder,seniorScene(founder));
  const middle=next(founder);
  const gift=legacyScene(middle);
  take(middle,gift,1);
  middle.age=80;
  const child=next(middle);
  assert.equal(child.path.inheritance.ancestors.length,2);
  child.age=16;
  const exchange=validate(legacyScene(child),'legacy-two-');
  assert.ok(exchange.detail.includes(founder.history[0].title));
  assert.ok(exchange.detail.includes(gift.choices[1].title));
  assert.ok(!exchange.detail.includes(gift.choices[0].title));
  take(child,exchange);
  child.age=31;
  assert.ok(legacyScene(child).detail.includes(exchange.choices[0].title));
  const fourth=next(child);
  assert.deepEqual(fourth.path.inheritance.ancestors.map(a=>a.generation),[3,2]);
  assert.ok(!JSON.stringify(fourth.path.inheritance).includes('"history":'));
});

test('장래희망을 바탕으로 새 체험을 고른 뒤에만 후속 이야기가 열린다',()=>{
  for (const field of ['stem','society','creative','explore']) {
    const life=lifeAt(60,'');
    life.path.dreams=[{field,age:10},{field,age:15}];
    const first=validate(seniorScene(life),'later-dream-'+field+'-');
    assert.match(first.title,/15살/);
    take(life,first,1);
    life.age+=2;
    assert.equal(seniorScene(life),null);
    life.age++;
    const again=validate(seniorScene(life),'later-dream-'+field+'-return-');
    assert.ok(again.detail.includes(first.choices[1].title));
  }
});

test('사별한 배우자나 먼저 떠난 다온과 현재형 활동을 하지 않는다',()=>{
  const life=lifeAt(84);
  life.path.romance={name:'수연',deceasedAt:69};
  life.path.married=27;
  life.path.people={daon:{deceasedAt:75}};
  life.history=['desk','map','reunion'].map((choiceId,i)=>({choiceId,decisionAge:[8,17,37][i]}));
  const seen = new Set();
  while(life.age<110) {
    const scene=seniorScene(life);
    if (scene) {
      validate(scene,'later-');
      for (const card of scene.choices) {
        assert.ok(!seen.has(card.id));
        assert.doesNotMatch(card.id,/memory-(promise|partner|two-clocks|missed)-/);
        seen.add(card.id);
      }
      take(life,scene,-1);
    }
    life.age++;
  }
  assert.ok(seen.has('later-memory-tree-a') && seen.has('later-memory-absence-a'));
});
