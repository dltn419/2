import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREERS } from '../public/content.mjs';
import { appearance, portrait } from '../public/portrait.mjs';
import { keepsakeView, memoryView, paintMemory, stageView } from '../public/keepsakes.mjs';
import { peopleView } from '../public/relationships.mjs';

const life = {
  age:85, avatar:2, career:'developer', generation:2,
  path:{ sex:'female', romanceSeed:12, married:25, romance:{deceasedAt:74,ageOffset:2},
    children:[27,32], firstJobAge:23, retired:65, home:{kind:'own',at:38},
    hobbies:{0:{name:'기타',start:9,count:3}, 8:{name:'원예',start:66,count:7}} },
  history:[{decisionAge:35,achievement:'공모전 수상'}],
};
const extract = html => JSON.parse(decodeURIComponent(html.match(/data-scene="([^"]+)"/)[1]));
const at = (age,kind='home') => extract(memoryView(life,{age,kind}));

test('방에는 그 시절 가족과 당시까지 얻은 물건만 등장한다',()=>{
  assert.equal(at(8).room,undefined);
  assert.deepEqual(at(9).items,['guitar']);
  assert.equal(at(24).family.length,0);
  assert.deepEqual(at(25).family.map(p=>p.age),[27]);
  assert.deepEqual(at(27).family.map(p=>p.age),[29,0]);
  assert.deepEqual(at(32).family.map(p=>p.age),[34,5,0]);
  assert.deepEqual(at(34).items,['photo','guitar']);
  assert.deepEqual(at(35).items,['photo','prize','guitar']);
  assert.equal(at(37).home,'');
  assert.equal(at(38).home,'own');
  assert.deepEqual(at(66).items,['photo','prize','plant','guitar']);
  assert.equal(at(73).family.length,3);
  const children=at(74).family;
  assert.deepEqual(children.map(p=>p.age),[47,42]);
  assert.deepEqual(children.map(p=>p.female), peopleView(life).filter(p=>p.id.startsWith('child')).map(p=>p.sex==='female'));
  assert.match(keepsakeView(life),/내 집 · 85살/);
});

test('직업, 은퇴, 나이에 따라 풍경과 복장이 달라진다',()=>{
  assert.equal(at(11,'child').room,'classroom');
  assert.equal(at(25,'work').room,'code');
  assert.equal(extract(memoryView(life,{age:25,kind:'work',career:'nurse'})).room,'clinic');
  assert.equal(extract(memoryView(life)).kind,'retire');
  assert.equal(appearance({age:66},life.path).prop,'sprout');
  assert.equal(appearance({age:85,stats:{health:35}},life.path).prop,'cane');
  assert.equal(appearance({age:85,stats:{health:80}},life.path).prop,'sprout');
  assert.notEqual(portrait(0,'female',0),portrait(0,'female',1));
  const spirit = extract(stageView(life,appearance(life,life.path),'spirit'));
  assert.equal(spirit.kind,'spirit');
  assert.equal(spirit.background,true);
});

test('모든 직업과 회상 장면을 브라우저 없이 정수 픽셀로 재현한다',()=>{
  const paint = opts => {
    let count=0, hash=0;
    paintMemory({save(){},restore(){},translate(){},scale(){},beginPath(){},rect(){},clip(){},
      fillRect(x,y,w,h) {
        assert.ok([x,y,w,h].every(Number.isInteger));
        assert.match(this.fillStyle,/^#[\da-f]{6}(?:[\da-f]{2})?$/i);
        count++;
        hash=(Math.imul(hash,31)+x+11*y+37*w+47*h+parseInt(this.fillStyle.slice(1),16))>>>0;
      }
    },life,opts);
    assert.ok(count>100);
    return hash;
  };
  const before = structuredClone(life);
  const scenes = ['newborn','child','work','home','family','retire','farewell','spirit'];
  for(const [index,kind] of scenes.entries()){
    const options={age:[0,13,23,26,37,65,85,85][index],kind};
    assert.equal(paint(options),paint(options));
  }
  const jobs = Object.keys(CAREERS).map(career=>paint({age:40,kind:'work',career}));
  assert.ok(new Set(jobs).size>30);
  assert.deepEqual(life,before);
});
