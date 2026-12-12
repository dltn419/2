import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addPlayer, newRoom, stateFor, selectChoice, teacherAction } from '../public/game.mjs';
import { CAREERS, isStartingCareer, STATS } from '../public/content.mjs';
import { schoolEvents } from '../public/school-events.mjs';
import { adultEvents } from '../public/adult-events.mjs';
import { seniorEvents } from '../public/senior-events.mjs';
import { vocations } from '../public/vocations.mjs';
import { chapterScene } from '../public/chapters.mjs';
import { context, eligible, observation } from '../public/variety.mjs';
import { holiday, holidays } from '../public/memories.mjs';
import { bonusScene, newPath, yearlySources } from '../public/life.mjs';
import { hobbyOptions, pursue } from '../public/hobbies.mjs';
import { choiceFeedbackView, roomView } from '../public/views.mjs';

const unique = items => assert.equal(new Set(items).size, items.length);
const unlocked = scene => [...scene.choices, ...scene.hobbyMenu, ...scene.deferred.flatMap(e=>e.choices)].filter(c=>!c.locked);
function play(age, career=null, pace='personal') {
  const room=newRoom({name:'기억', code:'TRACK1', seed:'stories', settings:{pace,maxAge:110}});
  const {life}=addPlayer(room,{id:'p',name:'봄',sex:'female',avatar:0});
  Object.assign(life,{age,career});
  for(const stat of Object.keys(STATS)) life.stats[stat]=100;
  teacherAction(room,'start',{},1000);
  const view=()=>stateFor(room,'p',1000);
  const scene=()=>view().me.scene;
  const choose=choice=>selectChoice(room,'p',{round:view().turn.number,scene:scene().key,choice},1000);
  const year=()=>{
    while(scene().bonus) choose(scene().fallback);
    return scene();
  };
  return {room,life,view,choose,year};
}

test('새 사건 760개의 장면, 선택, 수치, 연결 대상과 기본 직업 60개 확인',()=>{
  const careers=Object.keys(CAREERS).filter(isStartingCareer);
  assert.deepEqual(Object.keys(vocations).sort(),careers.sort());
  for(const key of careers)assert.equal(vocations[key].length,5,key);
  const events=[...schoolEvents,...adultEvents,...seniorEvents];
  const work=Object.values(vocations).flat();
  assert.deepEqual([schoolEvents.length,adultEvents.length,seniorEvents.length,work.length],[110,230,120,300]);
  unique(events.map(e=>e.id));
  for(const key of ['title','detail'])unique([...events,...work].map(e=>e[key]));
  const actions=new Set();
  for(const e of [...events,...work]){
    if(e.id)for(const suffix of e.choices?['-a','-b']:[''])actions.add(e.id+suffix);
    for(const c of e.choices??[e]){
      assert.ok(c.title && c.detail && c.narration && c.mark);
      for(const [key,value] of Object.entries(c.effect))assert.ok(STATS[key] && Number.isFinite(value),c.title);
    }
  }
  for(const e of events)if(e.requires)assert.ok(actions.has(e.requires),e.requires);
});

test('같은 사건은 다른 카드를 고르거나 쉬어도 다시 자동으로 나오지 않는다',()=>{
  for(const career of [null,'teacher','crew']){
    const life={path:newPath(),career,age:60,history:[],stats:{money:1}};
    const ids=[],titles=[],pauses=[],extras=[];
    for(;life.age<110;life.age++){
      const scene=chapterScene(life,43);
      const rest=scene.choices.find(c=>c.id==='rest');
      assert.ok(rest);
      ids.push(scene.episode);
      titles.push(scene.title);
      pauses.push(rest.title);
      extras.push(scene.choices.at(-1).title);
      life.history.push({decisionAge:life.age,choiceId:rest.id,page:observation(scene,rest)});
    }
    unique(ids);unique(titles);unique(pauses);unique(extras);
  }
});

test('쉬어 넘긴 직업 이야기는 직접 열고 수락한 시점에서 후속 이야기가 이어진다',()=>{
  const {life,choose,year}=play(63,'teacher');
  life.path.retired=60;
  const first=year();
  assert.equal(first.episode,'project-teacher');
  choose('rest');
  const next=year();
  assert.notEqual(next.episode,first.episode);
  const missed=next.deferred.find(e=>e.title===first.title);
  assert.equal(missed.age,63);
  choose(missed.choices[0].id);
  assert.equal(life.history.at(-1).chapter,first.episode);
  assert.ok(!year().deferred.some(e=>e.title===first.title));
  choose('rest');
  const follow=year();
  assert.equal(follow.episode,'project-teacher-return');
  assert.match(follow.detail,/64살/);
  assert.throws(()=>choose(missed.choices[0].id));
});

test('사진 달력 공유는 한 번만 제안하고 놓치면 목록에서 한 번만 실행한다',()=>{
  const {life,choose,year,view}=play(25);
  function weekend(){
    while (view().me.scene.key!=='time') {
      const scene=view().me.scene;
      assert.ok(scene.bonus);
      choose(scene.fallback);
    }
    return view().me.scene;
  }
  assert.ok(weekend().choices.some(c=>c.id==='time-project-0'));
  choose('time-project-0');
  year(); choose('rest');
  const share='share-time-project-0';
  assert.ok(weekend().choices.some(c=>c.id===share));
  choose('time-free');
  year(); choose('rest');
  for(const age of [27,28]){
    assert.equal(life.age,age);
    year();choose('rest');
  }
  const s=weekend();
  assert.ok(!s.choices.some(c=>c.id===share));
  assert.ok(s.deferred.some(e=>e.choices.some(c=>c.id===share)));
  choose(share);
  assert.equal(life.age,29);
  for(const age of holidays.filter(a=>a>29)){
    const later=holiday({...life,age});
    assert.ok(!later.choices.some(c=>c.id===share) && !later.deferred.length);
  }
});

test('업무를 전부 미뤄도 경력 성과는 생기지 않고 수락한 일만 인정한다',()=>{
  const {life,choose,year}=play(29,'staff');
  life.path.workYears.staff=2;
  const tasks=[];
  for(;life.age<55;){
    const s=year();
    const work=s.choices.find(c=>c.duty);
    if(work){
      tasks.push([work.duty,life.age]);
      assert.ok(!work.achievement && !work.continuation);
    }
    assert.ok(!life.history.some(h=>h.duty || h.workplace));
    if(tasks.length===5 && s.deferred.filter(e=>e.id?.startsWith('duty-')).length===5){
      const c=s.deferred.find(e=>e.id===tasks[0][0]).choices[0];
      choose(c.id);
      assert.equal(life.history.at(-1).duty,c.duty);
      assert.equal(life.history.filter(h=>h.duty).length,1);
      break;
    }
    choose(s.choices.find(c=>c.id==='rest')?.id ?? unlocked(s)[0].id);
  }
  assert.equal(tasks.length,5);
  assert.equal(life.history.filter(h=>h.duty).length,1);
  unique(tasks.map(([id])=>id));
  for(let i=1;i<5;i++)assert.ok(tasks[i][1]-tasks[i-1][1]>=4);
});

test('취미 24개는 실제 선택을 거쳐 8단계까지 이어지고 지원금은 2년 뒤 한 번만 발생한다',()=>{
  const life={age:8,path:newPath(),stats:{money:100},history:[]};
  const results=[];
  for(const [step,age] of [8,12,16,20,30,42,60,75].entries()){
    life.age=age;
    const options=hobbyOptions(life);
    assert.equal(options.length,24);
    for(const c of options){
      assert.equal(c.hobby.step,step);
      results.push(c.narration);
      pursue(life,c);
    }
    assert.equal(hobbyOptions(life).length,0);
  }
  unique(results);
  assert.ok(life.path.grants.some(g=>g.won));
  for(const age of [21,22,23]){
    life.age=age;
    const credits=yearlySources(life).filter(c=>c.id.startsWith('grant-'));
    assert.equal(credits.length,age===22?life.path.grants.filter(g=>g.won).length:0);
    for(const c of credits)assert.deepEqual(c.effect,{money:0.3});
  }
});

test('선생님 마감 전 취미 제출·변경은 수치를 미리 바꾸지 않으며 새로고침 시 같은 목록이 보인다',()=>{
  const {life,choose,view,room,year}=play(8,null,'manual');
  const first=year();
  const c=first.hobbyMenu[0];
  assert.ok(c);
  assert.deepEqual(first,year());
  assert.ok(roomView({role:'player'},view(),{pane:'play',rank:'money'}).includes('취미 고르기'));
  choose(c.id);
  assert.ok(choiceFeedbackView(view()).includes(c.detail));
  assert.equal(life.path.hobbies,undefined);
  choose(first.hobbyMenu[1].id);
  teacherAction(room,'advance',{phase:room.phase,round:room.turn.number},1000);
  assert.equal(life.age,9);
  assert.equal(Object.values(life.path.hobbies).length,1);
  assert.equal(life.history.at(-1).hobby,first.hobbyMenu[1].hobby.name);
  assert.equal(view().me.latest.page,undefined);
});

test('초대만 본 해는 후속 조건으로 쓰지 않으며 연애·가족·취업 상황을 반영한다',()=>{
  const life={age:35,path:newPath(),history:[]};
  const next=adultEvents.find(e=>e.requires && !e.family && !e.employed);
  life.age=next.min;
  life.history.push({choiceId:'rest',page:{offers:[next.requires]}});
  assert.equal(eligible(next,life,context(life)),false);
  life.history.push({choiceId:next.requires});
  assert.equal(eligible(next,life,context(life)),true);
  for(const key of ['child','married','dating'])assert.equal(eligible({family:key},life,context(life)),false);
  assert.equal(eligible({employed:true},life,context(life)),false);
  const partner={...newPath('female'),partner:24,romance:{name:'철수'}};
  const names=[];
  for(const age of holidays){
    const s=bonusScene({age,path:partner,history:[]},['saving','investment','promotion','career','education']);
    assert.equal(s.key,'dating');
    names.push(...s.choices.map(c=>c.title));
  }
  unique(names);
});

test('체력과 자금이 바닥나도 60~109살 일상에는 휴식 이외의 선택이 남는다',()=>{
  const {life,year,choose}=play(60);
  for(let age=60;age<110;age++){
    life.age=age;
    life.stats.health=1;
    life.stats.money=1;
    const scene=year();
    if(scene.episode){
      assert.ok(scene.choices.some(c=>c.id!=='rest' && !c.locked),scene.title);
      assert.ok(scene.choices.some(c=>c.id==='rest' && !c.locked));
    }
    choose('rest');
    if(life.end)break;
  }
});
