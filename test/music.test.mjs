import test from 'node:test';
import assert from 'node:assert/strict';
import { musicStage, musicScore, musicCue, setupMusic, syncMusic, musicControls } from '../public/music.mjs';

function playing(age, mode='alive', latest=null) {
  return {phase:'play',code:'DEMO',me:{id:'me',mode,life:{age,generation:1,path:{}},latest}};
}

test('나이·영혼·회상 상태마다 같은 주제를 서로 다른 악보로 연주한다',()=>{
  const states = [[null], ...[0,3,7,19,35,60,75].map(age=>[playing(age)]),
    [playing(90,'fork'),'ending'],[playing(90,'fork')],[playing(90,'spirit')]];
  const stages = states.map(args=>musicStage(...args));
  assert.deepEqual(stages,['lobby','newborn','play','school','youth','adult','second','older','ending','summary','spirit']);
  const scores = stages.map(musicScore);
  assert.equal(new Set(scores.map(s=>JSON.stringify(s.notes))).size,states.length);
  assert.equal(musicScore('ending').length,20);
  for (const {notes,length} of scores) {
    assert.ok(notes.length >= 56 && length >= 20);
    const melody = notes.filter(n=>n.pan===-0.06).slice(0,3);
    assert.deepEqual(melody.map(n=>n.pitch%12),[6,9,11]);
    assert.ok(new Set(notes.map(n=>n.instrument)).size>=3);
    for (const [i,n] of notes.entries()) {
      assert.ok(n.time>=0 && n.time<length && (i===0 || n.time>=notes[i-1].time));
      assert.ok(n.pitch>=30 && n.pitch<=90 && n.duration>0 && n.gain>0 && n.gain<=1);
    }
  }
});

test('새 기록만 효과음이 나고 다음 세대에 유년기 곡이 다시 시작된다',()=>{
  const prior=playing(70);
  const record=playing(71,'alive',{type:'life',year:71,choiceId:'keepsake',title:'첫 그림',highlight:true});
  assert.equal(musicCue(prior,record),'memory');
  assert.equal(musicCue(record,structuredClone(record)),'');
  assert.equal(musicCue(null,record),'');
  assert.equal(musicCue(prior,{...record,paused:true}),'');
  assert.equal(musicCue({...prior,code:'other'},record),'');
  record.me.life.path.retired=70;
  assert.equal(musicCue(prior,record),'retirement');
  record.me.life.path.people={daon:{deceasedAt:71}};
  assert.equal(musicCue(prior,record),'loss');
  const next=playing(0);
  next.me.life.generation++;
  assert.equal(musicCue(playing(89,'spirit'),next),'birth');
  assert.equal(musicStage(next),'newborn');
  assert.equal(musicStage(playing(85,'spirit'),'ending'),'ending');
  assert.equal(musicStage({phase:'ended'}),'summary');
});

test('브라우저 없이 음향 설정을 렌더해도 재생을 시도하지 않는다',()=>{
  setupMusic();
  syncMusic(playing(2));
  syncMusic(null);
  const controls = musicControls();
  assert.match(controls,/type="button" data-music-toggle/);
  assert.match(controls,/type="range" data-music-volume/);
  assert.match(controls,/aria-label="배경음악과 효과음 음량"/);
  assert.doesNotMatch(controls,/data-action/);
});
