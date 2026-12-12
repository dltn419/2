import { CAREERS, pick } from './content.mjs';
import { ABILITIES, fromStatNumber, roundScore, statNumber } from './units.mjs';

const fatigue = [
  ['여유로움', '몸과 마음을 돌볼 여유가 있어요.'],
  ['보통', '지금은 일과 휴식이 잘 맞아요.'],
  ['피곤함', '계속 무리하면 건강과 행복이 떨어져요.'],
  ['과로', '쉬거나 부담을 나누면 건강을 지킬 수 있어요.'],
  ['소진', '건강과 행복이 흔들려요. 잠시 쉬어 가요.'],
];
const ties = [
  ['고립', '먼저 안부를 물으면 다시 가까워질 수 있어요.'],
  ['외로움', '친구나 이웃과 함께하는 시간을 가져 봐요.'],
  ['보통', '함께 보낸 시간이 쌓이면 가까워져요.'],
  ['친밀함', '가까운 사람이 아플 때 돌봄을 도울 수 있어요.'],
  ['든든함', '서로 도울 사람이 있어요. 새로운 초대도 찾아와요.'],
];
const clamp = n => Math.min(100, Math.max(0, roundScore(n)));
const stressOf = path => path?.stress ?? 15;
const tiesOf = path => path?.connection ?? 55;
function level(value, names) {
  const index = Math.min(4, Math.floor(value / 20));
  const [label, hint] = names[index];
  return { level: index, label, hint };
}
export function meanJoy(life) {
  return Math.round(life.path?.joyYears ? life.path.joySum / life.path.joyYears : life.stats.joy);
}
export function statusView(life) {
  return { stress: level(stressOf(life.path), fatigue), connection: level(tiesOf(life.path), ties), average: meanJoy(life) };
}

// Growth slows near mastery. The same scale is used for previews and settlement.
export function pacedEffect(life, effect) {
  const result = {};
  for (const [stat, value] of Object.entries(effect)) {
    const points = statNumber(stat, value);
    if (!ABILITIES.includes(stat) || points <= 0) {
      if (points || value === 0) result[stat] = fromStatNumber(stat, points);
      continue;
    }
    const score = statNumber(stat, life.stats[stat] ?? 0);
    const rate = score < 500 ? 100 : score < 700 ? 85 : score < 850 ? 55 : score < 950 ? 30 : 15;
    const gain = Math.min(1000 - score, Math.max(1, Math.round(points * rate / 100)));
    if (gain > 0) result[stat] = fromStatNumber(stat, gain);
  }
  return result;
}

export function jobLoad(career) {
  const job = CAREERS[career];
  return job ? ({ crew: 7, staff: 10, teacher: 11, developer: 13, doctor: 16, idol: 15, rookieIdol: 16 }[career] ??
    (9 + 3 * (job.fatigue ?? 0))) : 0;
}

function workload({ age, career, path }) {
  if (path.service?.status === 'serving' || path.militaryTraining) return 14;
  const work = path.retired == null ? jobLoad(career) : 0;
  const study = path.program ? (work ? 8 : path.program.kind === 'medicine' ? 14 : 10) :
    age < 7 ? 2 : age < 13 ? 5 : age < 16 ? 7 : age < 19 ? 10 : 0;
  const care = path.children.reduce((n, born) => n + (age < born + 7 ? 2 : age < born + 14 ? 1 : 0), 0);
  return (work + study || (path.retired != null ? 3 : 6)) + care + (path.illness ? 3 : 0);
}

// A bonus decision can have its own impact, but it never advances the clock.
export function updateState(life, option, bonus, sources = []) {
  const { path } = life;
  if (!bonus) path.trendCarry = annualPoints(life, sources).carry;
  const stress = stressOf(path), connection = tiesOf(path);
  const load = bonus ? 0 : workload(life) - stress * 0.24;
  const drift = bonus ? 0 : (36 - connection) * 0.09 - (stress >= 60 ? 1.5 : 0);
  path.stress = clamp(stress + load + (option.stress ?? 0));
  path.connection = clamp(connection + drift + (option.connection ?? 0));
  if (path.stress >= 60 && stress < 60) return '무리가 쌓였어요. 쉬어 가야 건강도 회복돼요.';
  if (path.stress < 60 && stress >= 60) return '한숨 돌렸어요. 이제 몸이 한결 가벼워요.';
  if (path.connection < 40 && connection >= 40) return '요즘은 안부를 나눈 지 꽤 됐어요.';
  if (path.connection >= 60 && connection < 60) return '아플 때 곁을 지켜 줄 사람이 생겼어요.';
  return '';
}

// Ten ticks make a point. Carry each recurring effect's rounding error forward
// separately so a light but persistent strain costs 3 points in 5 years.
// Previews are pure. Only updateState commits the carry, once per completed year.
function annualPoints(life, sources) {
  const { age, path, stats } = life;
  const stress = stressOf(path), connection = tiesOf(path);
  const carry = { ...path.trendCarry };
  const settle = (key, ticks) => {
    if (Math.abs(ticks) < 3) return 0;
    const total = ticks + (carry[key] ?? 0);
    const points = Math.floor((total + 5) / 10);
    carry[key] = total - points * 10;
    return points;
  };
  const strain = settle('strain', stress >= 80 ? -35 : stress >= 60 ? -18 : stress >= 50 ? -6 : 0);
  const recovery = settle('condition', Math.round((72 - stats.health) * (age >= 72 ? 46 : 78) / 100));
  const short = sources.some(s => s.id === 'living-aid');
  const baseline = 57 - (path.illness?.serious ? 12 : path.illness ? 5 : 0) - (short ? 7 : 0);
  // The gap is in thousandths. Close 22% of it each year, converted to ticks.
  const gap = (baseline - stats.joy) * 1000 + (Math.round(connection * 10) - 500) * 37 +
    (stats.health - 65) * 220 - Math.max(0, Math.round(stress * 10) - 300) * 46;
  const joy = settle('joy', Math.round(gap * 22 / 10000));
  return { strain, recovery, short, joy, carry };
}

export function annualTrends(life, sources) {
  const { path } = life;
  const stress = stressOf(path), connection = tiesOf(path);
  const { strain, recovery, short, joy } = annualPoints(life, sources);
  if (recovery) sources.push({id:'condition', label: recovery > 0 ? '몸의 자연 회복' : '컨디션 유지에 드는 힘', effect:{health:recovery}});
  if (strain) sources.push({id:'strain',label:'쌓인 피로',effect:{health:strain}});
  if (joy) sources.push({ id:'daily-joy',label:'일상의 행복',term:short ? '생활비 부족' : path.illness ? '치료 중' :
    stress >= 60 ? '피로 누적' : connection < 40 ? '외로움' : connection >= 60 ? '곁에 있는 사람들' : '건강과 마음의 변화', effect:{joy} });
  return sources.map(source => ({...source, effect:pacedEffect(life,source.effect)}));
}

const support = [
  ['pause', '이번 주엔 약속 비워 두기', '해가 뜰 때까지 뒤척이는 날이 길어졌어요.', '달력 한 칸을 비워 두니 눈을 감고도 내일이 걱정되지 않았어요.', {health:4,joy:2},-23,0],
  ['share', '벅찬 일을 털어놓기', '다른 사람도 같은 걱정을 하고 있었대요.', '답을 찾지는 못했지만 한결 편하게 잠들었어요.', {bond:2,joy:3},-18,8],
  ['slow', '하루에 한 가지씩 내려놓기', '지칠 때마다 미뤄 둔 일을 정리해요.', '안 해도 되는 일이 생각보다 많았어요.', {health:3,joy:2},-22,0],
  ['call', '묵혀 둔 답장 쓰기', '몇 달 전 안부 인사가 아직도 눈에 밟혀요.', '“이제 봤네.” 답장을 보내자마자 전화가 왔어요.', {bond:2,joy:3},-4,18],
  ['supper', '옆집에 국 한 그릇 건네기', '오랜만에 누군가와 식탁을 나누고 싶어요.', '빈 그릇이 돌아올 줄 알았는데 깎은 사과가 담겨 있었어요.', {joy:4},-5,20],
  ['library', '동네 책 모임에 처음 나가기', '이번 달 책은 몇 번이나 읽은 이야기예요.', '같은 문장에 밑줄을 그은 사람과 다음 약속을 잡았어요.', {learning:2,bond:2},-3,16],
  ['help', '이사하는 친구 짐 나르기', '늘 내 편이던 친구가 처음으로 부탁을 해 왔어요.', '둘이 바닥에 앉아 먹은 짜장면 이야기를 두고두고 했어요.', {sport:2,joy:4},5,7],
  ['trip', '단골 가게 마지막 손님 되기', '오래 알고 지낸 사장님이 마지막 날 문을 열어 주셨어요.', '불을 끄기 전, 앞치마를 두른 채 함께 사진을 찍었어요.', {art:2,joy:4},-8,6],
  ['celebrate', '친구의 늦깎이 졸업식 가기', '늘 함께해 온 친구가 졸업장을 받는대요.', '단상에 선 친구가 나부터 찾는 게 보였어요.', {joy:5,bond:2},-6,8],
];
export function statusOpportunity(life, scene) {
  if (!scene.episode || life.age < 20) return null;
  const start = stressOf(life.path) >= 60 ? 0 : tiesOf(life.path) < 40 ? 3 : tiesOf(life.path) >= 75 ? 6 : -1;
  if (start < 0) return null;
  const viewed = new Set();
  for (const h of life.history) {
    for (const id of h.page?.offers ?? []) if (id.startsWith('support-')) {
      if (life.age - h.decisionAge < 4) return null;
      viewed.add(id);
    }
  }
  const story = support.slice(start, start+3).find(([id]) => !viewed.has('support-'+id));
  if (!story) return null;
  const [id,title,detail,narration,effect,stress,connection] = story;
  return pick('support-'+id,title,detail,start===0?'leaf':'link',effect,
    {once:true,opportunity:true,stress,connection,narration});
}
