import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CAREERS,isStartingCareer} from '../public/content.mjs';
import {newPath,annualScene,assets,bonusScene,farewell,investmentPayout} from '../public/life.mjs';
import {workStory,recordWorkStory} from '../public/work-stories.mjs';
import {addMemories,holidays} from '../public/memories.mjs';
import {duties} from '../public/trades.mjs';
import {newRoom,addPlayer,stateFor,teacherAction,selectChoice} from '../public/game.mjs';
const makeLife=()=>({age:30,history:[],path:newPath(),stats:{health:90,money:100,learning:70,art:77,tech:81,sport:79,joy:85,bond:66}});
test('모든 기본 직업 양쪽 경로가 선택한 일터 성과로 이어진다',()=>{
  const jobs=Object.keys(CAREERS).filter(isStartingCareer);
  assert.equal(new Set(jobs.map(k=>duties[k])).size,jobs.length);
  for(const career of jobs) {
    const life={...makeLife(),career};
    life.path.workYears[career]=1;
    const start=workStory(life);
    assert.equal(start.choices.length,2,career);
    const records=new Set();
    for(const choice of start.choices){
      const next=structuredClone(life);
      recordWorkStory(next.path,next.age,choice.action.value,choice.mark);
      next.age+=choice.action.value.years;
      const follow=workStory(next);
      for(const item of follow.choices){
        if(item.action.value.route){
          assert.equal(career,'chip');
          assert.equal(item.action.value.route,'testing');
          continue;
        }
        assert.ok(item.action.value.record);
        records.add(item.action.value.record);
      }
    }
    assert.equal(records.size,career==='chip'?3:4,career);
  }
});
test('혼자, 연애, 결혼 모두 같은 여가 횟수와 무료 행복을 얻는다',()=>{
  for(const status of ['single','dating','married']){
    const life=makeLife();
    if(status!=='single') life.path.partner=24;
    if(status==='married') life.path.married=29;
    for(let age=29;age<=60;age++){
      life.age=age;
      const done=['career','saving','education','investment','promotion'];
      const scene=bonusScene(life,done);
      assert.equal(['time','dating'].includes(scene?.key),holidays.includes(age));
      if(holidays.includes(age)){
        const free=scene.choices.find(c=>['time-free','date-walk'].includes(c.id));
        assert.deepEqual(free.effect,{joy:2});
        assert.notEqual(bonusScene(life,[...done,scene.key])?.key,scene.key);
      }
    }
  }
});
test('전세·자가, 투자 만기, 일시금과 분할 연금의 중복 계산을 막는다',()=>{
  const life=makeLife();
  Object.assign(life.path,{home:{kind:'lease',deposit:36},investments:[{amount:12}],savings:{balance:100}});
  assert.equal(assets(life).total,248);
  life.path.home={kind:'own'};
  life.path.investments[0].settledAt=30;
  life.path.savings.payoutMode='lump';
  assert.equal(assets(life).total,180);
  Object.assign(life.path.savings,{payoutMode:'pension',payoutStart:30});
  for(const [age,left] of [[30,95],[31,85.5],[39,9.5],[40,0],[41,0]]){
    life.age=age;
    assert.equal(assets(life).saved,left);
  }
});
test('소액 적금도 소수 이자를 이월해 복리로 증가한다',()=>{
  const room=newRoom({code:'ABC234',seed:'sample',name:'적금',settings:{pace:'personal'},now:1});
  const {life}=addPlayer(room,{id:'one',name:'학생',avatar:0,sex:'female'});
  life.age=30;life.stats.money=100;life.career='staff';
  life.path.savings={annual:1,balance:0,interestRate:.04};
  teacherAction(room,'start',{},1);
  while(life.age<40){
    const {me,turn}=stateFor(room,'one',1);
    const s=me.scene;
    selectChoice(room,'one',{round:turn.number,scene:s.key,choice:s.bonus?s.fallback:'rest'},1);
  }
  assert.equal(life.path.savings.balance,12.006);
  assert.ok(Math.abs(life.path.savings.remainder-((1.04**10-1)/.04-12.006))<.00001);
});
test('두 투자금에서 손실 위험을 감수하는 상품의 평균 수령액이 높다',()=>{
  for(const amount of [8,12]){
    const means=['bond','fund','stocks'].map(kind=>Array.from({length:5000},(_,seed)=>investmentPayout({kind,amount,boughtAt:40},seed)).reduce((a,b)=>a+b)/5000);
    assert.ok(means[0]<means[1] && means[1]<means[2],means.join('/'));
  }
});
test('둘째의 등교와 독립을 구분하고 끝에서 가족과 성과를 기억한다',()=>{
  const life=makeLife();
  Object.assign(life.path,{children:[31,34],partner:24,married:29,romance:{name:'민수'}});
  life.age=41;
  assert.match(annualScene(life).title,/둘째.*등교/);
  life.age=53;
  assert.match(annualScene(life).title,/둘째.*떠나는/);
  life.history.push({achievement:'학급 문집'});
  assert.match(farewell(life),/학급 문집.*민수.*22살 첫째.*19살 둘째/);
});
test('다음 세대에서 상자를 연 경우만 뒷이야기가 열리고 여덟 능력의 도전을 이룰 수 있다',()=>{
  const life=makeLife();
  life.path.legacy='학급 문집';
  const get=age=>{life.age=age;return addMemories(life,{choices:[{id:'rest',chapter:'test'}]}).choices};
  assert.ok(!get(16).some(c=>c.id==='inherit'));
  assert.ok(get(9).some(c=>c.id==='heirloom'));
  life.history.push({choiceId:'heirloom'});
  assert.ok(get(16).some(c=>c.id==='inherit'));
  for(let age=20;age<44;age+=3){
    const card=get(age).find(c=>c.achievement);
    assert.ok(card);
    life.history.push({choiceId:card.id});
  }
  assert.deepEqual(new Set(life.history.map(h=>h.choiceId)),
    new Set(['heirloom','gift-health','gift-joy','gift-learning','gift-tech','gift-art','gift-sport','gift-bond','gift-money']));
});
