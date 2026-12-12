import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREERS, STATS, isStartingCareer } from '../public/content.mjs';
import { jobLegacy, turningScene, workplaceMemory } from '../public/turning.mjs';
import { observation } from '../public/variety.mjs';
import { newRoom, addPlayer, stateFor, teacherAction, selectChoice } from '../public/game.mjs';

const person = career => ({age:29, career, path:{workYears:{[career]:2}}, history:[]});
function record(life, scene, index) {
  const choice = scene.choices[index] ?? {id:'rest'};
  life.history.push({choiceId:choice.id, decisionAge:life.age, page:observation(scene,choice)});
}

test('Every opening has two distinct delayed consequences and a separate missed opportunity', () => {
  const cards = new Map(), items = new Set(), memories = new Set();
  const jobs = Object.keys(CAREERS).filter(isStartingCareer);
  assert.equal(jobs.length,60);
  for (const job of jobs) {
    const original = person(job);
    const opening = turningScene(original);
    assert.deepEqual(original,person(job));
    assert.deepEqual(opening,turningScene(original));
    memories.add(workplaceMemory(original));
    items.add(jobLegacy(original).title);
    const scenes = [opening];
    for (const index of [0,1,2]) {
      const life = structuredClone(original);
      record(life,opening,index);
      const card = opening.choices[index];
      const wait = card ? Number(card.detail.match(/(\d+)년 뒤/)[1]) : 12;
      life.career = null;
      life.path.retired = 30;
      life.age += wait-1;
      assert.equal(turningScene(life),null);
      life.age++;
      const later = turningScene(life);
      assert.equal(later.choices[0].id,card ? card.id+'-reply' : 'turn-'+job+'-pass');
      if (!card) assert.ok(later.choices[1].id.endsWith('-archive'));
      scenes.push(later);
      for (const action of [0,1,2]) {
        const end = structuredClone(life);
        record(end,later,action);
        end.age += 30;
        end.career = job;
        end.path.retired = null;
        assert.equal(turningScene(end),null);
      }
    }
    assert.equal(new Set(scenes.map(s=>s.detail)).size,4);
    for (const scene of scenes) {
      assert.equal(scene.choices.length,2);
      for (const card of scene.choices) {
        assert.ok(card.id.startsWith('turn-'+job+'-'));
        assert.ok(card.once && card.opportunity && card.narration && card.topic);
        for (const [stat,value] of Object.entries(card.effect)) {
          assert.ok(Object.hasOwn(STATS,stat) && Number.isFinite(value),stat);
          if (['health','joy'].includes(stat)) assert.ok(Number.isInteger(value));
        }
        cards.set(card.id,card.title);
      }
    }
  }
  assert.equal(items.size,60);
  assert.equal(memories.size,60);
  assert.equal(cards.size,360);
  assert.equal(new Set(cards.values()).size,360);
});

test('Promotions keep earlier years, events and heirlooms in the same career family', () => {
  for (const [id, job] of Object.entries(CAREERS)) {
    if (!job.promotionFrom) continue;
    const life = person(id);
    life.path.workYears = {[id]:1};
    assert.equal(turningScene(life),null);
    life.path.workYears[job.promotionFrom] = 1;
    assert.deepEqual(turningScene(life),turningScene(person(job.promotionFrom)));
    assert.equal(jobLegacy(life).id,jobLegacy(person(job.promotionFrom)).id);
  }
  const life = person(null);
  assert.equal(jobLegacy(life),null);
  assert.equal(workplaceMemory(life),'');
});

test('Old decisions survive changing jobs, cooldown, illness and service', () => {
  const life = person('teacher');
  record(life,turningScene(life),0);
  life.career = 'crew';
  life.path.workYears.crew = 2;
  life.age += 2;
  assert.equal(turningScene(life),null);
  life.age++;
  record(life,turningScene(life),0);
  life.age += 10;
  for (const pause of [{illness:{serious:true}},{service:{status:'serving'}},{militaryTraining:true}]) {
    assert.equal(turningScene({...life,path:{...life.path,...pause}}),null);
  }
  assert.equal(turningScene(life).choices[0].id,'turn-teacher-a-reply');
  record(life,turningScene(life),0);
  life.age += 3;
  assert.equal(turningScene(life).choices[0].id,'turn-crew-a-reply');
});

test('Annual room choices record the original offer and deliver its promised reply', () => {
  const room = newRoom({code:'ABC234',seed:'turnings',name:'이야기',now:1});
  const {life} = addPlayer(room,{id:'test',name:'심경',avatar:0,sex:'female'});
  life.age = 31;
  life.career = 'teacher';
  Object.assign(life.path,{firstJobAge:29,workYears:{teacher:2},savings:{annual:0,balance:0}});
  teacherAction(room,'start',{},1);
  for (let i=0;i<24;i++) {
    const {me,turn} = stateFor(room,'test',1);
    const {scene} = me;
    const choice = scene.choices.find(c=>c.id.startsWith('turn-')) ??
      scene.choices.find(c=>c.id===(scene.fallback??'rest')&&!c.locked) ?? scene.choices.find(c=>!c.locked);
    selectChoice(room,'test',{round:turn.number,scene:scene.key,choice:choice.id},1);
    if (choice.id.endsWith('-reply')) break;
  }
  const events = life.history.filter(h=>h.choiceId?.startsWith('turn-'));
  assert.deepEqual(events.map(h=>[h.decisionAge,h.choiceId]),[[31,'turn-teacher-a'],[40,'turn-teacher-a-reply']]);
  assert.ok(events[0].page.offers.includes('turn-teacher-b'));
});
