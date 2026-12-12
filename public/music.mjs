// Original theme for 100년. Each row is a four-bar phrase in D major.
// A digit attacks on an eighth note, "-" sustains it, "." leaves a rest.
const phrases = {
  box:    '3-5-6--- 5---2--- 1---2-3- 2-------',
  hum:    '6---5-3- 2---3--- 4-3-2--- 1-------',
  step:   '3-5-65-. 2-3-1--- .1235-3- 2---.1-2',
  run:    '6-6-5-3- .23-5--- 4-321-2- 1---.1-2',
  skip:   '3.5-6-5- 2-.321-. 123.5-3. 2---.1-2',
  climb:  '6-58-653 2-35-3-2 4-32.12- 1---.1-2',
  flight: '.35-6-5- 2--31-2- 3-5-8-65 2---.5-7',
  sky:    '8--765-3 2-3-5--3 4-32.123 1-----..',
  waltz:  '3--56-5. .23-1--. .1-35--3 2---.1-2',
  train:  '.6-85--3 .2-35-3. 4--32-1- 1---.1-2',
  porch:  '3-5-6--5 2--31--- .12-5--3 2---.1-2',
  hills:  '6-5-8--6 5-321--- 4-3-2--3 1-----..',
  letter: '3-5-6--- 5---2--3 1---.3-2 2-----..',
  home:   '6---.5-3 2--31--- .4-32--- 1-------',
  cloud:  '3---5-6- 5---.... 2---3--- 1-------',
  stars:  '.6--.5-- .3--.2-- 4---3-2- 1-------',
  away:   '6--58--- 7--56--3 4-321--- 2-------',
  answer: '1-3-2--- .35-6-5- 4---3--- 2---5---',
  final:  '6--58--- 5--32--- 4-3-2--- 1-------',
};
const melody = [0,62,64,66,67,69,71,73,74];
const chords = {
  D:[38,50,57,61,66], F:[42,52,57,61,66], G:[43,50,55,59,69],
  A:[45,52,55,61,64], B:[35,50,54,57,61], E:[40,52,55,59,62],
  S:[45,52,57,62,64], H:[38,50,57,62,66],
};
// [tempo, lead, accompaniment, harmony, melody, groove, swing]
const arrangements = {
  lobby:   [84,'felt','pluck','DFGS BFEH BGES DFGH','porch hills answer home','walk',0],
  newborn: [72,'bell','felt', 'DFGS BFEH BGES DFGH','box hum answer home','cradle',0],
  play:    [94,'wood','pluck','DFGA BFEH BGES DFGH','step run away hills','skip',0.07],
  school: [106,'reed','wood', 'DFGA BFEH BGES DFGH','skip climb answer run','skip',0],
  youth:  [112,'key','pluck', 'DFGA BFEH BGES DFGH','flight sky away climb','band',0],
  adult:   [88,'key','felt',  'DFGS BFED BGES DFGH','waltz train answer hills','jazz',0.13],
  second:  [90,'pluck','key', 'DFGS BFEH BGES DFGH','porch hills away run','walk',0.06],
  older:   [69,'felt','reed', 'DFGS BFEH BGES DFGH','letter home answer hum','dusk',0],
  ending:  [96,'felt','bell', 'DFGS BFEH','letter final','farewell',0],
  summary: [74,'pluck','felt','DFGS BFEH BGES DFGH','box home away hum','dusk',0],
  spirit:  [62,'chime','soft','DFGS BFEH BGES DFGH','cloud stars answer hum','mist',0],
};

export function musicStage(state, mode = 'normal') {
  if (mode === 'ending' || mode === 'summary') return mode;
  if (state?.phase === 'ended') return 'summary';
  const me = state?.me;
  if (!me?.life || state.phase === 'lobby') return 'lobby';
  if (me.mode === 'spirit') return 'spirit';
  if (me.life.end || me.mode === 'fork') return 'summary';
  const { age } = me.life;
  return age < 3 ? 'newborn' : age < 7 ? 'play' : age < 19 ? 'school' :
    age < 35 ? 'youth' : age < 60 ? 'adult' : age < 75 ? 'second' : 'older';
}

// Schedule in musical time first. The same score is also used in offline tests.
export function musicScore(stage) {
  const [tempo, lead, rhythm, changes, form, groove, swing] = arrangements[stage];
  const beat = 60 / tempo;
  const bars = form.split(' ').flatMap(part => phrases[part].split(' '));
  const sequence = changes.replaceAll(' ','');
  const notes = [];
  const swinging = groove === 'skip' || groove === 'jazz';
  const broad = ['mist','dusk','farewell','cradle'].includes(groove);
  for (const [bar, line] of bars.entries()) {
    const [low,...keys] = chords[sequence[bar]];
    const last = bar === bars.length - 1;
    const lift = bar % 4 === 3;
    const add = (pos, instrument, pitch, length, gain, pan = 0) => {
      const time = beat * (bar * 4 + pos / 2 + (pos % 2 ? swing : 0));
      notes.push({ time, instrument, pitch, duration:length * beat, gain, pan });
    };
    for (let i = 0; i < line.length; i++) {
      const pitch = melody[Number(line[i])];
      if (!pitch) continue;
      let n = 1;
      while (line[i+n] === '-') n++;
      const duration = n * (swinging ? 0.39 : 0.47);
      const dynamic = (i % 2 ? 0.86 : 1) * (lift ? 0.89 : 1);
      add(i, lead, pitch + (stage === 'newborn' ? 12 : 0), duration, dynamic, -0.06);
      // Return of the opening music box over the old piano in the last phrase.
      if (stage === 'ending' && bar >= 4) add(i, 'bell', pitch + 12, duration, 0.36, 0.24);
      if (groove === 'band' && bar >= 8 && n > 1) add(i, 'reed', pitch + 12, duration, 0.25, 0.2);
    }
    add(0, 'bass', low, broad ? 3.5 : 1.5, broad ? 0.41 : 0.62);
    if (broad || groove === 'band' && bar >= 4) {
      // Sustain the inner voices, leaving air for the lead on small speakers.
      for (let j = 0; j < 3; j++) add(0, 'soft', keys[j], 3.92, 0.22, (j-1)*0.58);
    }
    if (broad) {
      if (groove === 'farewell' && last) continue;
      const pattern = groove === 'mist' ? [1,5] : groove === 'cradle' ? [0,3,6] : [0,2,4,6];
      pattern.forEach((position,j) => add(position, rhythm, keys[[0,1,2,1][j]], 1.3, 0.33, 0.26));
      if (lift && !last) add(6, 'chime', keys[1]+12, 1.8, 0.28, -0.35);
      continue;
    }
    add(4,'bass',low + (groove === 'jazz' || lift ? 12 : 7),1.3,0.44);
    if (groove === 'jazz') {
      for (let j = 1; j <= 3; j++) {
        add(bar % 2 ? 1 : 0, rhythm, keys[j], 1.7, 0.28, 0.3);
        add(bar % 2 ? 5 : 3, rhythm, keys[j], 0.75, 0.25, -0.3);
      }
      add(7,'bass',chords[sequence[(bar+1)%sequence.length]][0]-1,0.24,0.31);
    } else {
      const rhythmLine = groove === 'band' ? [0,2,3,5,6,7] : groove === 'skip' ? [1,3,5,7] : [0,2,3,5,6];
      rhythmLine.forEach((position,j) => {
        const pitch = keys[[0,1,2,3,2,1][j]];
        add(position, rhythm, pitch, 0.75, position%2 ? 0.31 : 0.4, j%2 ? 0.3 : -0.24);
      });
    }
    if (stage !== 'lobby') {
      if (groove === 'band' || groove === 'skip') {
        add(0,'kick',41,0.31,0.5);
        add(bar%2 ? 5 : 4,'kick',41,0.28,0.37);
      }
      for (const pos of [2,6]) add(pos, 'brush', 56, 0.2, groove === 'band' ? 0.36 : 0.2, -0.18);
      for (const pos of (groove === 'band' ? [0,1,2,3,4,5,6,7] : [1,3,5,7])) {
        add(pos, 'hat', 80, 0.1, pos%2 ? 0.13 : 0.18, 0.36);
      }
    }
    if (lift) add(5,'bell',keys[3]+12,1.0,0.27,0.44);
  }
  return { notes:notes.sort((a,b)=>a.time-b.time), length:bars.length*4*beat };
}

const chimes = {
  birth: [62,69,78,81], career:[57,62,66,69], memory:[69,76,78],
  achievement:[62,66,69,74,81], family:[66,69,71,78], retirement:[74,69,66,62],
  spirit:[78,74,69], loss:[59,62,57],
};

export function musicCue(previous, state) {
  const before = previous?.me, after = state?.me;
  if (!after?.life || !before?.life || previous.code !== state.code || before.id !== after.id ||
      state.phase !== 'play' || state.paused) return '';
  if (before.life.generation !== after.life.generation) return 'birth';
  const e = after.latest, old = before.latest;
  if (!e || (e.choiceId === old?.choiceId && e.title === old?.title &&
      e.year === old?.year && e.type === old?.type)) return '';
  if (after.mode === 'spirit') return 'spirit';
  if (after.life.end) return '';
  // Practice mode updates the same nested person in-place on the new turn.
  // Compare against the date of the event instead of a stale person object.
  const { romance, people } = after.life.path ?? {};
  if (e.type === 'life' && [romance, people?.daon].some(p=>p?.deceasedAt === after.life.age)) return 'loss';
  if (after.life.path?.retired != null && before.life.path?.retired == null) return 'retirement';
  if (e.achievement) return 'achievement';
  if (e.choiceId === 'marry' || e.choiceId === 'have-child') return 'family';
  if (after.life.career && before.life.career !== after.life.career) return 'career';
  return e.highlight ? 'memory' : '';
}

// Timbre: additive harmonics, attack, release and gain at the end of the held note.
const voices = {
  felt:  [[1,.39,.19,.07,.04], .012, .68, .16],
  key:   [[1,.14,.31,.04,.11], .009, .29, .27],
  pluck: [[1,.55,.24,.15,.09,.04], .006, .24, .08],
  wood:  [[1,.12,.04,.31], .009, .19, .06],
  reed:  [[1,.09,.22,.03,.1,.02,.03], .046, .18, .57],
  bell:  [[1,.07,.27,.04,.07], .004, .96, .07],
  chime: [[1,.26,.04,.13], .16, 1.36, .3],
  soft:  [[1,.32,.17,.06,.02], .36, .68, .85],
  bass:  [[1,.38,.13,.03], .028, .12, .36],
};
// A piano hammer or the little metal comb of the music box leaves a short
// overtone that dies away before the fundamental. Ratios include slight
// inharmonicity so that a sustained piano note keeps a little movement.
const strikes = {
  felt:[2.004,.29,.44], key:[3.012,.19,.24], pluck:[2.009,.32,.13],
  bell:[2.71,.24,.35], chime:[2.71,.13,.76], wood:[3.93,.15,.1],
};
function instrumentBank(ctx) {
  const waves = {};
  for (const [name,[levels]] of Object.entries(voices)) {
    waves[name] = ctx.createPeriodicWave(new Float32Array(levels.length+1),new Float32Array([0,...levels]));
  }
  // A short deterministic brushed noise sample, shared across all drum hits.
  const noise = ctx.createBuffer(1,Math.ceil(ctx.sampleRate*0.35),ctx.sampleRate);
  const samples = noise.getChannelData(0);
  let seed = 2026;
  for (let i=0; i<samples.length; i++) {
    seed = Math.imul(seed,1664525)+1013904223 | 0;
    samples[i] = seed / 2147483648;
  }
  return { waves, noise };
}

function play(engine, output, start, note) {
  const { ctx, bank } = engine;
  const { instrument, pitch, duration, gain, pan } = note;
  const env = ctx.createGain();
  const level = gain * .225;
  let source, stop;
  if (instrument === 'brush' || instrument === 'hat') {
    source = ctx.createBufferSource();
    source.buffer = bank.noise;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = instrument === 'brush' ? 1650 : 7400;
    band.Q.value = 0.82;
    source.connect(band).connect(env);
    stop = start + Math.min(0.34, duration);
    env.gain.setValueAtTime(level, start);
    env.gain.exponentialRampToValueAtTime(.0001,stop);
  } else {
    source = ctx.createOscillator();
    source.connect(env);
    if (instrument === 'kick') {
      source.frequency.setValueAtTime(144,start);
      source.frequency.exponentialRampToValueAtTime(48,start+0.077);
      env.gain.setValueAtTime(level,start);
      stop = start + duration;
      env.gain.exponentialRampToValueAtTime(.0001,stop);
    } else {
      source.setPeriodicWave(bank.waves[instrument]);
      const hz = 440 * 2 ** ((pitch-69)/12);
      source.frequency.value = hz;
      if (instrument === 'soft') source.detune.value = pan * 8;
      const [,attack,release,hold] = voices[instrument];
      const peak = start + Math.min(attack, duration/2);
      stop = start+duration+release;
      env.gain.setValueAtTime(0,start);
      env.gain.linearRampToValueAtTime(level,peak);
      env.gain.exponentialRampToValueAtTime(level*hold,start+duration);
      env.gain.exponentialRampToValueAtTime(.0001,stop);
      if (strikes[instrument]) {
        const [ratio, strength, decay] = strikes[instrument];
        const overtone = ctx.createOscillator(), tap = ctx.createGain();
        overtone.frequency.value = hz * ratio;
        tap.gain.setValueAtTime(0,start);
        tap.gain.linearRampToValueAtTime(level*strength,start+.004);
        tap.gain.exponentialRampToValueAtTime(.0001,start+decay);
        overtone.connect(tap).connect(output);
        overtone.start(start);
        overtone.stop(start+decay);
      }
    }
  }
  if (pan && ctx.createStereoPanner) {
    const side = ctx.createStereoPanner();
    side.pan.value = pan;
    env.connect(side).connect(output);
  } else env.connect(output);
  source.start(start);
  source.stop(stop);
}

const storageKey = '100nyeon.music';
let level = 30, muted = false, configured = false, unavailable = false;
let stage = 'lobby', paused = false, previous = null, engine;
function loadSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (Number.isInteger(stored?.level) && stored.level >= 1 && stored.level <= 100) level = stored.level;
    muted = stored?.muted === true;
  } catch { /* Use in-memory controls in private tabs. */ }
}

function musicLabel() {
  return unavailable ? '소리 미지원' : muted ? '소리 꺼짐' : '소리 켜짐';
}
export function musicControls() {
  return `<div class="life-music" role="group" aria-label="배경음악과 효과음">
    <button type="button" data-music-toggle aria-pressed="${!muted && !unavailable}" aria-label="배경음악과 효과음" ${unavailable ? 'disabled' : ''}>
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M5 3h4V2h5v10h-1v1h-3v-1H9V9h1V8h3V5H9v1H6v8H5v1H2v-1H1v-3h1v-1h3Z"/></svg>
      <span>${musicLabel()}</span>
    </button>
    <input type="range" data-music-volume aria-label="배경음악과 효과음 음량" min="0" max="100" step="1" value="${muted || unavailable ? 0 : level}" ${unavailable ? 'disabled' : ''}>
    <output>${muted || unavailable ? 0 : level}%</output>
  </div>`;
}
function refreshControls() {
  for (const row of document.querySelectorAll('.life-music')) {
    const toggle = row.querySelector('button');
    toggle.disabled = unavailable;
    toggle.setAttribute('aria-pressed',String(!muted && !unavailable));
    toggle.querySelector('span').textContent = musicLabel();
    const input = row.querySelector('input');
    input.disabled = unavailable;
    input.value = muted || unavailable ? 0 : level;
    row.querySelector('output').textContent = input.value + '%';
  }
}

function createEngine(ctx) {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const echo = ctx.createDelay();
  echo.delayTime.value = .28;
  const room = ctx.createGain();
  room.gain.value = .12;
  const mix = ctx.createGain();
  mix.connect(master);
  mix.connect(echo).connect(room).connect(master);
  return { ctx, master, mix, bank:instrumentBank(ctx), track:null, timer:null, lastCue:-10 };
}

// Keep one short scheduling window open even on long games. A late callback
// skips missed notes, it never dumps an entire muted or suspended bar at once.
function schedule() {
  const { ctx, track } = engine;
  if (!track) return;
  const now = ctx.currentTime;
  const { notes, length } = track.score;
  if (now > track.start + length) {
    track.start += Math.floor((now-track.start)/length) * length;
    track.index = 0;
  }
  while (track.start + notes[track.index].time < now + .52) {
    const event = notes[track.index++];
    const at = track.start + event.time;
    if (at >= now-.03) play(engine,track.bus,Math.max(now,at),event);
    if (track.index === notes.length) {
      track.index = 0;
      track.start += length;
    }
  }
}
function resetTrack() {
  clearInterval(engine.timer);
  const { track, ctx } = engine;
  engine.timer = engine.track = null;
  if (!track) return;
  track.bus.gain.setTargetAtTime(0,ctx.currentTime,.085);
  setTimeout(()=>track.bus.disconnect(),540);
}
function updatePlayback() {
  if (!engine) return;
  const { master, ctx } = engine;
  if (muted || paused || document.hidden) {
    if (engine.track) {
      resetTrack();
      master.gain.setTargetAtTime(0,ctx.currentTime,.015);
      setTimeout(()=>{
        if (!engine.track && ctx.state === 'running') ctx.suspend().catch(()=>{});
      },125);
    }
    return;
  }
  master.gain.setTargetAtTime((level/100) ** 1.35,ctx.currentTime,.024);
  if (engine.track?.stage === stage) return;
  resetTrack();
  const bus = ctx.createGain();
  bus.gain.value = .02;
  bus.gain.setTargetAtTime(1,ctx.currentTime,.07);
  bus.connect(engine.mix);
  engine.track = { stage, bus, score:musicScore(stage), index:0, start:ctx.currentTime+.045 };
  schedule();
  engine.timer = setInterval(schedule,110);
}
function unlock() {
  if (muted || paused || unavailable || document.hidden) return;
  try {
    if (!engine) engine = createEngine(new (window.AudioContext ?? window.webkitAudioContext)());
    if (engine.ctx.state !== 'running') engine.ctx.resume().catch(()=>{});
    updatePlayback();
  } catch {
    unavailable = true;
    refreshControls();
  }
}
function changeSettings() {
  try { localStorage.setItem(storageKey, JSON.stringify({level, muted})); } catch { /* Tab only. */ }
  refreshControls();
  if (muted) updatePlayback();
  else unlock();
}

export function setupMusic() {
  if (configured || typeof document === 'undefined') return;
  configured = true;
  loadSettings();
  unavailable = !(window.AudioContext ?? window.webkitAudioContext);
  refreshControls();
  document.addEventListener('click',event=>{
    const toggle = event.target.closest('[data-music-toggle]');
    if (toggle) {
      muted = !muted;
      changeSettings();
    } else if (event.target.closest('[data-action="practice"], [data-action="choose"], [data-action="start"], [data-action^="resume-"]')) {
      unlock();
    }
  },true);
  document.addEventListener('submit',event=>{
    if (['interests-form','successor-form','host-form','settings-form'].includes(event.target.id)) unlock();
  },true);
  document.addEventListener('input',event=>{
    if (!event.target.matches('[data-music-volume]')) return;
    const n = event.target.valueAsNumber;
    muted = n === 0;
    if (!muted) level = n;
    changeSettings();
  },true);
  document.addEventListener('visibilitychange',()=>{
    if (!engine) return;
    if (document.hidden) updatePlayback();
    else unlock();
  });
}

export function syncMusic(state, mode = 'normal') {
  const cue = musicCue(previous,state);
  previous = state;
  stage = musicStage(state,mode);
  const wasPaused = paused;
  paused = !!state?.paused;
  if (!engine || unavailable) return;
  if (wasPaused && !paused) unlock();
  else updatePlayback();
  if (mode !== 'normal' || !cue || !engine.track || muted) return;
  const now = engine.ctx.currentTime;
  if (now - engine.lastCue < .52) return;
  engine.lastCue = now;
  const notes = chimes[cue];
  notes.forEach((pitch,i)=>play(engine,engine.mix,now+.03+i*.115,{
    pitch,instrument:cue === 'loss' || cue === 'retirement' ? 'felt' : 'bell',
    duration:i === notes.length-1 ? .68 : .32, gain:.72,pan:.04*i,
  }));
}
