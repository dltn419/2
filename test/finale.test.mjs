import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAREERS, isStartingCareer } from '../public/content.mjs';
import { hobbyNames, hobbyOptions, pursue } from '../public/hobbies.mjs';
import { finale, finaleCoverage, highlight } from '../public/finale.mjs';

const scene = (decisionAge,choiceId,line,extra={}) => ({
  type:'life', decisionAge, age:decisionAge+1, choiceId, title:'하루를 기억하기', line, ...extra,
});
function check(history,path={}) {
  const life = {history,path,end:{reason:'age'}};
  const before = structuredClone(life);
  const story = finale(life);
  assert.deepEqual(life,before);
  assert.deepEqual(story,finale(life));
  assert.deepEqual(story,JSON.parse(JSON.stringify(story)));
  assert.match(story.title,/[가-힣]/);
  assert.ok(story.paragraphs.length>=4 && story.paragraphs.length<=7);
  assert.ok(story.paragraphs.every(line=>typeof line==='string' && line.trim().length>0));
  assert.doesNotMatch(story.paragraphs.join(' '),/NaN|undefined|null|\d+\.\d+/);
  assert.ok(story.moments.length<=5);
  for (const m of story.moments) {
    const actual = history.find(h=>h.choiceId===m.choiceId && h.decisionAge===m.age);
    assert.equal(m.line,actual.line || actual.title);
  }
  return story;
}

test('Each starting profession can carry a distinct story, including a promotion',()=>{
  const titles = new Set();
  for(const id of Object.keys(CAREERS).filter(isStartingCareer)) {
    const hire = scene(24,'work-'+id,CAREERS[id].title+' 일을 시작했어요.',{career:id});
    const history = [hire];
    const next = Object.keys(CAREERS).find(k=>CAREERS[k].promotionFrom===id);
    if(next) history.push(scene(36,'work-'+next,'새 일을 맡았어요.',{career:next}));
    const story = check(history,{workYears:{[id]:12}});
    assert.equal(story.motif,'work-'+id);
    assert.equal(story.moments[0].career,id);
    if (next) assert.equal(story.moments[1].career,next);
    titles.add(story.title);
  }
  assert.equal(titles.size,finaleCoverage.jobs);
});

test('All eight stages of every hobby can tell a story without a career',()=>{
  const titles = new Set();
  for (const name of hobbyNames) {
    const life = {generation:1,path:{children:[],retired:null,romanceSeed:5},history:[]};
    for(let age=8;age<=100 && life.history.length<8;age++){
      life.age=age;
      const choice = hobbyOptions(life).find(c=>c.hobby.name===name);
      if(!choice) continue;
      pursue(life,choice);
      life.history.push(scene(age,choice.id,choice.narration,{hobby:name,title:choice.title,achievement:choice.achievement}));
    }
    assert.equal(life.history.length,8,name);
    const story = check(life.history,life.path);
    assert.equal(story.motif,'hobby-'+name);
    assert.ok(story.paragraphs.some(p=>p.includes(life.history.at(-1).line)));
    titles.add(story.title);
  }
  assert.equal(titles.size,hobbyNames.length);
  assert.equal(titles.size,finaleCoverage.hobbies);
});

test('Every authored talent scene has its own title and paired bookends',()=>{
  const source = readFileSync(new URL('../public/traits.mjs',import.meta.url),'utf8');
  const titles = new Set();
  for(const [,key] of source.matchAll(/invitation\('([^']+)'/g)){
    const id = 'talent-'+key;
    const story = check([scene(42,id,'그날의 기억이에요.')]);
    assert.equal(story.motif,id);
    titles.add(story.title);
  }
  assert.equal(titles.size,finaleCoverage.invitations);
  assert.ok(finaleCoverage.titles>=80 && finaleCoverage.components>=300);
});

test('The two sides of a classroom callback survive more recent achievements',()=>{
  const first = scene(29,'talent-chalk-game','아이가 손을 들었어요.',{career:'teacher'});
  const reply = scene(47,'talent-back-to-class','선생님이 된 아이가 웃었어요.',{career:null});
  const history = [scene(0,'first','첫날이에요.'),scene(23,'work-teacher','학교로 갔어요.'),first,
    scene(36,'rest','집에서 쉬었어요.',{page:{offers:['talent-debut']}}),reply,
    scene(67,'gift-art','전시를 열었어요.',{achievement:'첫 개인전'}),
    scene(95,'echo-gift-art-a','함께 그렸어요.'),scene(98,'visit','나중에 쓴 글이에요.',{type:'spirit'})];
  const story = check(history,{workYears:{teacher:40}});
  assert.equal(story.title,'틀리면 길이 하나 더 생겨요');
  assert.ok(story.paragraphs.includes(first.line) && story.paragraphs.includes(reply.line));
  assert.deepEqual(story.moments.map(m=>m.age),[0,29,47,67,95]);
  assert.equal(story.moments[1].career,'teacher');
  assert.equal(story.moments[2].career,null);
  assert.notEqual(check(history.slice(0,4)).title,story.title);
  assert.equal(highlight({},reply),true);
  assert.equal(highlight({},history[3]),false);
});

test('A late-life reply preserves the specific choice and its recorded outcome',()=>{
  const first = scene(37,'gift-learning','맨 뒤에서도 손이 올라왔어요.');
  for(const side of ['a','b']){
    const reply = scene(74,'echo-gift-learning-'+side,side==='a'?'이번엔 내가 손을 들었어요.':'새 전시를 열었어요.');
    const story = check([first,reply]);
    assert.equal(story.motif,'gift-learning');
    assert.ok(story.paragraphs.includes(reply.line));
  }
});

test('An inherited box, a missed promise and an old map remember only actual choices',()=>{
  const pair = (a,b)=>[scene(9,a,'처음이에요.'),scene(16,b,'다시 만났어요.')];
  assert.equal(check(pair('heirloom','inherit')).motif,'inherit');
  assert.equal(check(pair('away-team','repair')).motif,'repair');
  const map = [scene(8,'desk','지도를 그렸어요.'),scene(17,'map','약속했어요.'),scene(37,'reunion','다온을 만났어요.')];
  assert.equal(check(map).motif,'reunion');
  assert.notEqual(check(map.slice(0,2)).motif,'reunion');
  assert.equal(check([]).moments.length,0);
  assert.equal(check([scene(0,'sleep','잠들었어요.')]).moments[0].age,0);
});

test('Late recollections stay in the story and use the right relation',()=>{
  const daon = [scene(8,'desk','별을 그렸어요.'),scene(81,'rel-daon-desk-a','사진 속 다온에게 인사했어요.')];
  const partner = [scene(35,'marry','결혼했어요.'),scene(77,'rel-partner-cup-b','꽃을 놓았어요.')];
  const story = check(daon,{people:{daon:{deceasedAt:79}}});
  assert.equal(story.motif,'daon-memory');
  assert.ok(story.paragraphs.some(p=>p.includes(daon[1].line)));
  assert.equal(check(partner,{romance:{deceasedAt:75}}).motif,'partner-memory');
  assert.equal(check(partner).motif,'partner');
  const children = [scene(34,'have-child','첫째가 태어났어요.'),scene(39,'have-child','둘째가 태어났어요.'),
    scene(53,'rel-child1-dream-b','이야기를 들었어요.')];
  const second = check(children);
  assert.equal(second.motif,'child1');
  assert.ok(second.paragraphs.some(p=>p.includes(children[1].line)));
  assert.ok(second.paragraphs.every(p=>!p.includes(children[0].line)));
});
