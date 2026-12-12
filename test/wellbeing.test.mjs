import assert from 'node:assert/strict';
import {test} from 'node:test';
import { addPlayer, newRoom, selectChoice, stateFor, teacherAction, setPlayerInterests } from '../public/game.mjs';
import { STATS } from '../public/content.mjs';
import { newPath, yearlySources } from '../public/life.mjs';
import { illnessCare } from '../public/health.mjs';
import { pacedEffect, meanJoy, updateState, statusView, statusOpportunity } from '../public/wellbeing.mjs';
import { statNumber, statText } from '../public/units.mjs';
import { changes } from '../public/ui.mjs';

function game(age = 0, interests = []) {
  const room = newRoom({code:'TEST42',name:'나의 시간',seed:'feel',now:1000});
  const { life } = addPlayer(room,{id:'a',name:'하루',sex:'female',avatar:0,interests});
  life.age = age;
  teacherAction(room,'start',{},1000);
  const view = () => stateFor(room,'a',1000);
  const choose = choice => {
    const { turn,me } = view();
    selectChoice(room,'a',{round:turn.number,scene:me.scene.key,choice},1000);
  };
  return {room,life,view,choose};
}

test('성장하는 다섯 능력, 건강, 행복, 자금만 관리하고 소수의 차이가 화면에 남는다',()=>{
  const {life} = game();
  assert.deepEqual(Object.keys(STATS), ['health','joy','learning','art','tech','bond','sport','money']);
  assert.deepEqual(Object.keys(life.stats),Object.keys(STATS));
  assert.equal(statNumber('money',life.stats.money),600);
  assert.equal(statText('health',68.4),'68.4점');
  assert.equal(statText('tech',68.4),'684점');
  assert.equal(statText('money',20.002),'1억 1만원');
  assert.equal(statText('money',0.002),'1만원');
  assert.equal(statusView(life).stress.label,'여유로움');
  assert.equal(statusView(life).connection.label,'보통');
  const data = {learning:10,tech:10,art:10,sport:10,bond:10,health:2,joy:-3,money:-0.002};
  Object.assign(life.stats,{learning:5,tech:55,art:74,sport:91,bond:99.9});
  assert.deepEqual(pacedEffect(life,data),
    {learning:10,tech:8.5,art:5.5,sport:3,bond:0.1,health:2,joy:-3,money:-0.002});
  assert.equal(data.bond,10);
});

test('기본 변화와 실제 결과를 합쳐도 100점과 1,000점을 넘지 않고 자금은 따로 계산한다',()=>{
  const {life,view,choose} = game();
  Object.assign(life.stats,{bond:99.9,joy:100,money:130});
  assert.equal(view().me.scene.choices.find(c=>c.id==='birth-voice').effect.bond,0.1);
  choose('birth-voice');
  assert.equal(view().me.latest.changes.bond,0.1);
  assert.equal(life.stats.bond,100);
  assert.ok(life.stats.joy < 100);
  assert.equal(life.stats.money,130);
  const below = yearlySources({...life,stats:{...life.stats,joy:0}});
  assert.ok(below.find(s=>s.id==='daily-joy').effect.joy>0);
});

test('추가 결정을 거쳐도 행복은 한 해에 한 번만 기록하고 평균으로 순위를 매긴다',()=>{
  const {life,view,choose} = game(10);
  assert.equal(view().me.scene.key,'dream');
  const before = structuredClone(life);
  assert.deepEqual(view(),view());
  assert.deepEqual(life,before);
  choose('dream-stem');
  assert.equal(life.path.joyYears,0);
  assert.equal(life.path.stress,before.path.stress);
  assert.equal(life.path.connection,before.path.connection);
  choose('rest');
  const first = life.stats.joy;
  assert.equal(life.path.joyYears,1);
  life.stats.joy=35;
  choose('rest');
  const average = Math.round((first+life.stats.joy)*5)/10;
  assert.equal(life.path.joyYears,2);
  assert.equal(meanJoy(life),average);
  assert.notEqual(average,life.stats.joy);
  assert.equal(view().rankings.joy[0].value,average);
});

test('같은 직업이라도 일과 휴식의 균형에 따라 피로, 건강, 행복이 달라진다',()=>{
  const {life:busy} = game(30);
  busy.career='doctor';
  const rested=structuredClone(busy);
  for(let i=0;i<7;i++) {
    updateState(busy,{stress:8,connection:-3},false);
    updateState(rested,{stress:-10,connection:5},false);
  }
  assert.equal(statusView(busy).stress.level,4);
  assert.ok(statusView(rested).stress.level<2);
  const workload = yearlySources(busy);
  assert.ok(!Object.hasOwn(workload.find(s=>s.id==='job-doctor').effect,'health'));
  assert.ok(workload.find(s=>s.id==='strain').effect.health<0);
  assert.ok(!yearlySources(rested).some(s=>s.id==='strain'));
  assert.ok(workload.find(s=>s.id==='daily-joy').effect.joy<yearlySources(rested).find(s=>s.id==='daily-joy').effect.joy);
});

test('결혼·자녀 수가 소통력을 올리지 않고, 가까운 사람이 있을 때 돌봄을 부탁할 수 있다',()=>{
  const {life} = game(37);
  life.career = 'teacher';
  Object.assign(life.path,{married:29,children:[31,34],illness:{serious:true,steps:3}});
  assert.ok(!yearlySources(life).some(s=>s.effect.bond));
  const available = () => illnessCare(life.path).choices.find(c=>c.id==='assisted-care').conditions[0].met;
  Object.assign(life.stats,{bond:100});
  life.path.connection=38;
  assert.equal(available(),false);
  life.stats.bond=1;
  life.path.connection=60;
  assert.equal(available(),true);
});

test('외로운 해에 뜬 제안은 건너뛰어도 다시 나오지 않고 다음 기회는 4년 이상 떨어진다',()=>{
  const life={age:36,history:[],path:{...newPath(),connection:10}};
  const entry={episode:'life'};
  const c=statusOpportunity(life,entry);
  assert.ok(c.once && c.connection>0);
  life.history.push({decisionAge:36,page:{offers:[c.id]}});
  life.age=39;
  assert.equal(statusOpportunity(life,entry),null);
  life.age=40;
  assert.notEqual(statusOpportunity(life,entry).id,c.id);
});

test('진로 추천은 이미 있는 연간 카드나 취미를 가리키고 선택하거나 관심 직업을 바꿔도 중복되지 않는다',()=>{
  const {view,room,choose,life} = game(8,['developer']);
  const all = () => {
    const {choices,hobbyMenu}=view().me.scene;
    return [...choices,...hobbyMenu];
  };
  const ids = all().map(c=>c.id).sort();
  assert.equal(new Set(ids).size,ids.length);
  const suggested = view().me.scene.choices.find(c=>c.goalNote);
  assert.match(suggested.goalNote,/개발자 준비/);
  assert.ok(suggested.effect.tech>0);
  setPlayerInterests(room,'a',['athlete']);
  assert.deepEqual(all().map(c=>c.id).sort(),ids);
  assert.match(view().me.scene.choices.find(c=>c.goalNote).goalNote,/운동선수/);
  choose(suggested.id);
  assert.equal(life.age,9);
  assert.equal(life.history.at(-1).choiceId,suggested.id);
});

test('결과의 능력치 순서는 저장소가 필드 순서를 바꿔도 같다',()=>{
  assert.equal(changes({bond:1.5,joy:2.2}),changes({joy:2.2,bond:1.5}));
});
