import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAREERS } from '../public/content.mjs';
import { newPath, yearlySources } from '../public/life.mjs';
import { addPlayer, newRoom, selectChoice, stateFor, teacherAction } from '../public/game.mjs';
import { holiday } from '../public/memories.mjs';
import { chapterScene } from '../public/chapters.mjs';
import { context, eligible, observation } from '../public/variety.mjs';
import { peopleView, relationshipScene, updateRelationships, relationshipCounts } from '../public/relationships.mjs';

const start = (seed,age=0) => ({
  age, generation:1, history:[], stats:{health:90,joy:70,money:100},
  path:{...newPath('female'),romanceSeed:seed},
});
const date = life => Object.assign(life.path,{
  partner:24, romance:{name:'가온',metAge:24,ageOffset:1,career:'staff',affection:60}
});
const advance = (life,choice={id:'rest'}) => {
  const news=updateRelationships(life,choice,false);
  life.age++;
  return news;
};
const advice = (id,key,side) => ({relationship:{id,key,side}});

test('관계 선택도 한 해의 선택으로 기록되고 미리 보거나 보너스를 골라도 시간이 더 흐르지 않는다',()=>{
  const room = newRoom({code:'ABC234',name:'다온',seed:'friends',settings:{pace:'personal',maxAge:110}});
  const {life}=addPlayer(room,{id:'one',name:'봄',sex:'female',avatar:1});
  life.age=7;
  teacherAction(room,'start',{},1000);
  const {turn,me}=stateFor(room,'one');
  const before=structuredClone(life);
  const scene=relationshipScene(life);
  assert.deepEqual(relationshipScene(life),scene);
  assert.equal(updateRelationships(life,scene.choices[0],true),'');
  assert.deepEqual(life,before);
  assert.equal(me.scene.key,'year');
  const choice='rel-daon-crayon-a';
  assert.ok(me.scene.choices.some(c=>c.id===choice && !c.locked));
  selectChoice(room,'one',{round:turn.number,scene:me.scene.key,choice},1000);
  assert.equal(life.age,8);
  assert.equal(life.path.people.daon.last,7);
  assert.equal(life.history.at(-1).choiceId,choice);
  assert.ok(life.history.at(-1).page.offers.includes('rel-daon-crayon-b'));
  assert.equal(relationshipScene(life),null);
  const follows = (side) => Array.from({length:30},(_,seed)=>{
    const person=start(seed,10);
    person.history=[{choiceId:'rel-daon-crayon-'+side,decisionAge:7}];
    return relationshipScene(person)?.choices[0].relationship.key;
  });
  assert.ok(follows('a').includes('ocean'));
  assert.ok(!follows('b').includes('ocean'));
});

test('아이마다 관심사가 자라며 준비를 도와도 다른 직업을 선택할 수 있다',()=>{
  function future(seed,side) {
    const life=start(seed,39);
    life.path.children=[30,34];
    assert.match(advance(life),/장래희망/);
    const child=()=>peopleView(life).find(p=>p.id==='child0');
    const dream=child().detail.split(' · ')[1];
    const first=child().name;
    const second=peopleView(life).find(p=>p.id==='child1');
    assert.equal(second.age,6);
    assert.notEqual(first,second.name);
    advance(life,advice('child0','dream',side));
    while(life.age<49) advance(life);
    assert.ok(life.path.people.child0.study);
    assert.equal(child().career,null);
    assert.equal(life.path.people.child1.practice,undefined);
    while(life.age<54) advance(life);
    assert.equal(child().age,24);
    assert.equal(first,child().name);
    assert.ok(CAREERS[child().career]);
    assert.equal(life.path.people.child1.career,undefined);
    assert.deepEqual(peopleView(JSON.parse(JSON.stringify(life))),peopleView(life));
    return child().label===dream;
  }
  let supported=0, independent=0;
  for(let seed=0;seed<60;seed++){
    supported+=Number(future(seed,'a'));
    independent+=Number(future(seed,'b'));
  }
  assert.ok(independent>0 && independent<supported && supported<60);
});

test('친구와 배우자의 전직 고민에 건넨 대답은 이후의 실제 직업에 영향을 준다',()=>{
  function changes(seed,side){
    const life=start(seed,23);
    advance(life);
    date(life);
    while(life.age<31)advance(life);
    advance(life,advice('partner','change',side));
    const partner=Boolean(life.path.romance.previousCareer);
    while(life.age<41)advance(life);
    advance(life,advice('daon','change',side));
    const friend=Boolean(life.path.people.daon.previousCareer);
    return {partner,friend};
  }
  const seen=new Set();
  for(let seed=0;seed<30;seed++){
    const tryNew=changes(seed,'a'),stay=changes(seed,'b');
    for(const key of ['partner','friend']) if(tryNew[key] && !stay[key])seen.add(key);
  }
  assert.equal(seen.size,2);
});

test('사별 후 공동 생활비와 직접 초대는 멎고 미뤄 둔 만남도 되살아나지 않는다',()=>{
  const life=start(92,90);
  date(life);
  life.path.married=29;
  life.path.people={daon:{deceasedAt:79}};
  life.path.romance.deceasedAt=85;
  life.history=[
    {decisionAge:7,choiceId:'first-desk'},
    {decisionAge:64,choiceId:'rest',page:{episode:'couple',deferred:true}},
    {decisionAge:68,choiceId:'rest',page:{episode:'echo-first-desk',deferred:true}},
  ];
  assert.ok(!yearlySources(life).some(s=>['household','spouse-income'].includes(s.id)));
  assert.equal(eligible({family:'married'},life,context(life)),false);
  assert.doesNotMatch(JSON.stringify(holiday(life)),/다온|가온/);
  assert.ok(!chapterScene(life,1).deferred.some(e=>/배우자|다온/.test(e.detail)));
  assert.deepEqual(peopleView(life).map(p=>[p.age,p.deceased]),[[79,true],[86,true]]);
  life.history.push({decisionAge:86,choiceId:'rest',page:{offers:['rel-daon-winter-a','rel-daon-date-b']}});
  for(life.age=91;life.age<=103;life.age++){
    const scene=relationshipScene(life);
    if(scene) assert.ok(!['winter','date'].includes(scene.choices[0].relationship.key));
  }
});

test('150개 사연의 관계 선택지는 두 자녀와 두 번의 상실을 거쳐도 한 생애 안에서 제목이 겹치지 않는다',()=>{
  assert.equal(Object.values(relationshipCounts()).reduce((a,b)=>a+b,0),300);
  const reached=new Set();
  for(let seed=0;seed<60;seed++){
    const life=start(seed), titles=new Set();
    let last=-3;
    while(life.age<110){
      const {path,age}=life;
      if(seed%4 && age===24)date(life);
      if(seed%4>1 && age===29)path.married=age;
      if(seed%4>1 && (age===30 || age===33 && seed%4===3))path.children.push(age);
      const scene=relationshipScene(life);
      if(!scene){ advance(life); continue; }
      assert.ok(age-last>=3);
      last=age;
      assert.equal(scene.choices.length,2);
      for(const c of scene.choices){
        assert.ok(!titles.has(c.title),c.title);
        titles.add(c.title);
        reached.add(c.title);
        assert.ok(c.mark && c.narration && c.topic && c.once);
        assert.doesNotMatch([scene.title,c.title,c.detail,c.narration].join(' '),/undefined|\{\w+\}/);
        assert.ok(Number.isInteger(c.effect.joy??0) && Number.isInteger(c.effect.health??0));
      }
      const choice=seed%5 ? scene.choices[(seed+age)%2] : {id:'rest'};
      const page=observation(scene,choice);
      advance(life,choice);
      life.history.push({decisionAge:age,choiceId:choice.id,title:choice.title,page});
    }
    assert.ok(life.path.people.daon.deceasedAt>=75);
    if(life.path.romance)assert.ok(Math.abs(life.path.romance.deceasedAt-life.path.people.daon.deceasedAt)>=3);
  }
  assert.ok(reached.size>240);
});
