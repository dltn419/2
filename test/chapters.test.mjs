import {holidays} from '../public/memories.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPlayer, newRoom, selectChoice, stateFor, teacherAction } from '../public/game.mjs';
import { chapterScene } from '../public/chapters.mjs';
import { bonusScene, newPath } from '../public/life.mjs';
import { CAREERS } from '../public/content.mjs';

function retired(career = null) {
  const room = newRoom({ code:'ABC234', name:'노후', seed:'notebook', settings:{pace:'personal', maxAge:110} });
  const {life} = addPlayer(room, {id:'one', name:'봄', sex:'female', avatar:1});
  Object.assign(life, {age:63, career});
  life.path.retired = 60;
  life.stats.health = 100;
  teacherAction(room,'start',{},1000);
  return {room,life};
}
function select(room,id) {
  const {turn,me} = stateFor(room,'one');
  selectChoice(room,'one',{round:turn.number,scene:me.scene.key,choice:id},1000);
}
test('같은 교사라도 타임캡슐 선택에 따라 2년 후 이야기가 달라진다',()=>{
  const routes = ['a','b'].map(route=>{
    const {room,life}=retired('teacher');
    const first = stateFor(room,'one').me.scene;
    assert.match(first.title,/타임캡슐/);
    select(room,'project-teacher-'+route);
    assert.equal(life.history.at(-1).chapter,'project-teacher');
    assert.doesNotMatch(chapterScene(life,1).detail,/63살/);
    life.age=65;
    const next=chapterScene(life,1);
    assert.match(next.detail,/63살/);
    assert.ok(next.detail.includes(first.choices[route==='a'?0:1].title));
    return next;
  });
  assert.notEqual(routes[0].title,routes[1].title);
  assert.notDeepEqual(routes[0].choices.map(c=>c.effect),routes[1].choices.map(c=>c.effect));
  const {life}=retired('doctor');
  assert.match(chapterScene(life,1).title,/병원/);
});
test('거절한 일은 후속 사건이 없고 이전 선택이 없으면 추억을 만들지 않는다',()=>{
  const {room,life}=retired('teacher');
  select(room,'rest');
  life.age=66;
  assert.doesNotMatch(chapterScene(life,1).title,/캡슐|교실/);
  life.history.push({choiceId:'radio-a',decisionAge:64,title:'첫사랑 사연 읽기',chapter:'radio'});
  assert.match(chapterScene(life,1).title,/답장/);
  life.history.at(-1).choiceId='radio-b';
  assert.match(chapterScene(life,1).title,/시장/);
  life.history.at(-1).choiceId='rest';
  assert.doesNotMatch(chapterScene(life,1).detail,/64살/);
});
test('직업과 자금이 없어도 25번의 일상에서 같은 사건이 겹치지 않으며 휴식이 가능하다',()=>{
  const {life}=retired();
  life.stats.money=1;
  const titles=new Set();
  for(let i=0;i<25;i++) {
    const s=chapterScene(life,42);
    assert.deepEqual(s,chapterScene(structuredClone(life),42));
    assert.ok(!titles.has(s.title),s.title);
    titles.add(s.title);
    const rest=s.choices.find(c=>c.id==='rest');
    assert.deepEqual(rest.effect,{health:4,joy:1});
    assert.equal(new Set(s.choices.map(c=>c.id)).size,4);
    life.history.push({choiceId:'rest',decisionAge:life.age++,chapter:rest.chapter});
  }
});
test('직업과 승진 전체에서 일터의 추억을 열 수 있다',()=>{
  for (const [career,job] of Object.entries(CAREERS)){
    const scene=chapterScene({career,path:newPath(),history:[],age:67},1);
    assert.ok(scene.detail.includes(job.title),career);
  }
});
test('장기 연애는 여가마다 다른 조합으로 애정과 지출 단계를 유지한다',()=>{
  const life={path:{...newPath('female'),partner:24,romance:{name:'철수'}},history:[],age:25};
  const dates=new Set();
  for(const age of holidays){
    life.age=age;
    const scene=bonusScene(life,['investment','saving']);
    assert.equal(scene.key,'dating');
    const key=scene.choices.map(c=>c.title).join('/');
    assert.ok(!dates.has(key),key);
    dates.add(key);
    assert.deepEqual(scene.choices.map(c=>c.affection),[12,7,4,-5]);
    assert.deepEqual(scene.choices.map(c=>c.effect.money??0),[-5,-2,0,0]);
  }
});
