import assert from 'node:assert/strict';
import { test } from 'node:test';
import { economicOpportunity, priceChoice } from '../public/economy.mjs';
import { addPlayer, newRoom, selectChoice, stateFor, teacherAction } from '../public/game.mjs';
import {
  advancePath, annualScene, applyPath, assets, bonusScene, careerPay, newPath, retirementLumpSum,
  retirementNetPension, retirementPayout, retirementTax, yearlySources,
} from '../public/life.mjs';
import { moneyText, roundMoney, statNumber } from '../public/units.mjs';

function person(age, career = null, money = 20) {
  return { age, career, path: newPath('female'), history: [],
    stats: { health: 65, joy: 50, learning: 24, bond: 22, art: 35, tech: 37, sport: 20, money } };
}
const amount = n => statNumber('money', n);
const source = (life, key) => yearlySources(life).find(s => s.id === key)?.effect.money;
const yearNet = life => yearlySources(life).reduce((sum, s) => sum + amount(s.effect.money ?? 0), 0);

test('일회성 활동은 만원 단위로 평가하며 원본과 다른 능력 수치는 바꾸지 않는다', () => {
  const life = person(31);
  for (const [id, level, expected] of [
    ['date-dinner', -2, -6], ['date-trip', -5, -35], ['time-project-1', -2, -6],
    ['work-more', 3, 210], ['away-team', 8, 800], ['gift-money', -12, -2000],
    ['late-passport-a', -7, -350], ['life-closet', 2, 10], ['hobby-3-3', -2, -20],
  ]) {
    const option = Object.freeze({ id, effect: Object.freeze({ money: level, joy: 3 }) });
    const priced = priceChoice(life, option);
    assert.deepEqual(priced.effect, { money: expected / 500, joy: 3 }, id);
    assert.deepEqual(priceChoice(life, option), priced);
    assert.equal(option.effect.money, level);
  }
  const hobby = { id: 'hobby-3-3', effect: { money: -2 } };
  assert.deepEqual([9, 14, 23].map(age => amount(priceChoice(person(age), hobby).effect.money)), [-3, -8, -20]);
});

test('의료비 등급은 구별하고 계약상 고정된 금액은 중복 환산하지 않는다', () => {
  const life = person(67);
  for (const [level, expected] of [[-4, -30], [-10, -150], [-22, -400], [-40, -800]]) {
    const care = { id: level === -40 ? 'operation' : 'clinic-care', action: { kind: 'care' }, effect: { money: level } };
    assert.equal(amount(priceChoice(life, care).effect.money), expected);
  }
  for (const [kind, money] of [
    ['move', 35.8], ['study', -1], ['license', -0.06], ['marry', -3], ['child', -0.5],
    ['investment', -12], ['savings-payout', 123.456],
  ]) {
    const option = { id: 'example', action: { kind }, effect: { money } };
    assert.deepEqual(priceChoice(life, option), option);
  }
  const start = { id: 'work-shop', career: 'shop', effect: { money: -24 } };
  assert.deepEqual(priceChoice(life, start), start);
});

test('20대 매장 직원은 월세와 공제 후에도 여유가 남고 복무 중 기본 생활비는 부과하지 않는다', () => {
  const life = person(19);
  assert.equal(source(life, 'age-living'), undefined);
  life.age = 21;
  life.path.service = { status: 'serving', until: 22 };
  assert.equal(source(life, 'age-living'), undefined);
  assert.equal(yearNet(life), 900);

  const worker = person(23, 'crew', 0);
  worker.path.home = { kind: 'rent', at: 23 };
  assert.equal(amount(careerPay(worker).total), 1500);
  assert.equal(amount(source(worker, 'job-deductions')), -105);
  assert.equal(amount(source(worker, 'age-living')), -720);
  assert.equal(amount(source(worker, 'rent')), -480);
  assert.equal(yearNet(worker), 195);
  assert.equal(source(worker, 'living-aid'), undefined);
});

test('임금 인상은 세금과 보험료를 뺀 가처분소득도 올린다', () => {
  const levels = ['crew', 'teacher', 'doctor', 'hospitalDirector'].map(career => person(45, career));
  const net = levels.map(yearNet);
  const deductions = levels.map(life => -source(life, 'job-deductions') / careerPay(life).total);
  assert.ok(net.every((v, i) => i === 0 || v > net[i - 1]));
  assert.ok(deductions.every((v, i) => i === 0 || v > deductions[i - 1]));
});

test('생계 지원은 보유 현금과 정기 수입을 뺀 부족분만 채운다. 저축 희망액은 지원하지 않는다', () => {
  const life = person(29, 'crew', 0.132);
  life.path.children = [27];
  life.path.home = { kind: 'rent', at: 24 };
  assert.equal(amount(source(life, 'living-aid')), 189);
  assert.equal(yearNet(life) + amount(life.stats.money), 0);
  life.path.savings = { annual: 4, balance: 0 };
  assert.equal(amount(source(life, 'living-aid')), 189);
  life.path.habit = { kind: 'overtime', until: 30 };
  assert.equal(source(life, 'living-aid'), undefined);
  life.path.habit = null;
  life.path.grants = [{ name: '전시', at: 29, won: true }];
  assert.equal(amount(source(life, 'grant-전시')), 150);
  assert.equal(amount(source(life, 'living-aid')), 39);
});

test('이사할 때 전세 보증금은 한 번만 반환되고 실제 이사비만 순자산에서 빠진다', () => {
  const life = person(28, null, 100.002);
  function move(target, id) {
    const option = priceChoice(target, annualScene(target).choices.find(c => c.id === id));
    target.stats.money = roundMoney(target.stats.money + option.effect.money);
    applyPath(target, target.age, option);
    return assets(target);
  }
  const lease = move(life, 'lease-home');
  assert.equal(lease.cash, 63.602);
  assert.equal(lease.house, 36);
  assert.equal(lease.total, 99.602);
  life.age = 33;
  const owned = move(structuredClone(life), 'buy-home');
  assert.equal(owned.total, lease.total);
  assert.equal(owned.house, 80);
  assert.equal(move(structuredClone(life), 'lease-home').total, 99.202);
  const rent = move(life, 'rent-room');
  assert.equal(rent.house, 0);
  assert.equal(rent.total, 99.402);
  assert.equal(source(life, 'rent'), -0.96);
});

test('양육비는 자녀의 나이에 따라 바뀌고 청년이 되면 끝난다', () => {
  const life = person(33);
  life.path.children = [33];
  const costs = [0, 6, 7, 12, 13, 18, 19].map(age => {
    life.age = 33 + age;
    return amount(source(life, 'child-0') ?? 0);
  });
  assert.deepEqual(costs, [-450, -450, -600, -600, -800, -800, 0]);
});

test('은퇴 시점과 노후의 생활비 증가에 따라 가계에서 꺼내 쓰는 돈이 달라진다', () => {
  const life = person(68, 'crew');
  life.path.workYears.crew = 30;
  const net = [55, 60, 65].map(age => {
    life.path.retired = age;
    return yearNet(life);
  });
  assert.deepEqual(net, [-300, -150, 0]);
  life.age = 78;
  assert.equal(yearNet(life), -240);
  life.age = 88;
  assert.equal(yearNet(life), -600);
});

test('저축의 세후 원금, 10년간 지급액, 세금과 남은 연금 자산이 만원 단위로 일치한다', () => {
  for (const won of [0, 1, 7, 19, 75, 2251, 19678, 50877, 1234567]) {
    const savings = { balance: won / 500, payoutMode: 'pension', payoutStart: 66 };
    const life = person(66);
    Object.assign(life.path, { retired: 65, savings });
    assert.equal(amount(retirementLumpSum(savings)) + amount(retirementTax(savings, 'lump')), won);
    assert.equal(amount(retirementNetPension(savings)) + amount(retirementTax(savings)), won);
    let remaining = amount(retirementNetPension(savings));
    for (let i = 0; i < 10; i++) {
      life.age = 66 + i;
      assert.equal(amount(assets(life).saved), remaining);
      remaining -= amount(retirementPayout(savings, i));
    }
    assert.equal(remaining, 0);
    assert.equal(retirementPayout(savings, 10), 0);
    assert.equal(retirementPayout(savings, -1), 0);
  }
  assert.equal(moneyText(123.456), '6억 1,728만원');
});

function playable(life) {
  const room = newRoom({ code: 'ABCD23', name: '경제 실험', seed: 'econ3', settings: { pace: 'personal' } });
  const player = addPlayer(room, { id: 'one', name: '하루', avatar: 0, sex: 'female' });
  Object.assign(player.life, life);
  teacherAction(room, 'start', {}, 1000);
  const current = () => stateFor(room, 'one');
  const scene = () => current().me.scene;
  const choose = id => selectChoice(room, 'one',
    { round: current().turn.number, scene: scene().key, choice: id }, 1000);
  return { life: player.life, scene, choose };
}

test('현금이 없는 23살도 독립할 수 있고 함께 산 이웃이 다음 주거 결정에 나타난다', () => {
  const { life, scene, choose } = playable(person(23, null, 0));
  assert.equal(scene().key, 'career');
  choose('rest');
  const card = id => scene().choices.find(c => c.id === id);
  assert.ok(card('rent-room').locked);
  assert.ok(!card('share-home').locked);
  assert.equal(card('share-home').effect.money, 0);
  assert.equal(card('share-home').recurring.starts.find(s => s.id === 'shared-rent').effect.money, -0.48);
  choose('share-home');
  assert.equal(life.path.home.kind, 'shared');
  assert.equal(source(life, 'shared-rent'), -0.48);
  life.age = 28;
  assert.match(annualScene(life).detail, /친구가 새 계약서/);
  const offers = [23, 28, 33, 39, 47, 54, 68].map(age =>
    annualScene(person(age)).choices.find(c => c.id === 'share-home'));
  assert.equal(new Set(offers.map(c => c.title)).size, 7);
  assert.equal(new Set(offers.map(c => c.narration)).size, 7);
});

test('저축 목표는 유지하되 부족한 잔액을 빚으로 쌓지 않고 한 번만 재조정을 제안한다', () => {
  const life = person(25, 'crew', 0);
  life.path.savings = { balance: 4.562, annual: 4, chosenAt: 23 };
  const source = yearlySources(life).find(s => s.id === 'retirement-saving');
  assert.equal(source.target, 4);
  assert.equal(amount(source.effect.money), -675);
  const offer = bonusScene(life, []);
  assert.equal(offer.key, 'saving');
  assert.deepEqual(offer.choices.map(c => c.id), ['save-4', 'save-2', 'save-1', 'save-none']);
  applyPath(life, life.age, offer.choices.find(c => c.id === 'save-2'));
  assert.equal(life.path.savings.annual, 2);
  assert.equal(life.path.savings.balance, 4.562);
  life.age++;
  assert.notEqual(bonusScene(life, [])?.key, 'saving');
  life.path.savingsReview = { from: 3, to: 4, at: 26 };
  const raise = bonusScene(life, []);
  const pause = raise.choices.find(c => c.id === 'save-none');
  assert.match(pause.title, /멈추기/);
  applyPath(life, life.age, pause);
  assert.equal(life.path.savings.annual, 0);
  assert.equal(life.path.savings.balance, 4.562);
  assert.equal(yearlySources(life).find(s => s.id === 'retirement-saving'), undefined);
});

test('유급 경력 뒤 무직이 된 사람도 65살부터 저축을 찾을 수 있고 무급 훈련은 근속에서 빠진다', () => {
  for (const [worked, pension] of [[0, undefined], [1, 1.2], [9, 1.2], [10, 2.4]]) {
    const life = person(65, null, 0);
    life.path.workYears = { idol: 5, rookieIdol: worked };
    advancePath(life);
    assert.equal(source(life, 'pension'), pension);
    assert.equal(life.path.retired, worked ? 65 : null);
  }
  const former = person(65, null, 0);
  former.path.workYears = { idol: 5, rookieIdol: 4 };
  former.path.savings = { balance: 25.24, annual: 1, interestRate: 0.04 };
  const { life, scene, choose } = playable(former);
  assert.equal(scene().key, 'savings-payout');
  choose('savings-pension');
  assert.equal(life.path.retired, 65);
  assert.equal(source(life, 'retirement-payout'), retirementPayout(life.path.savings));
  choose('rest');
  assert.equal(life.path.savings.balance, 25.24);
  assert.equal(amount(assets(life).saved), amount(retirementNetPension(life.path.savings)) -
    amount(retirementPayout(life.path.savings)));
});

test('재학 중 일한 경험은 후속 일거리로 이어지고 생계 지원 조정분은 한 번만 차감한다', () => {
  const life = person(20, null, 0);
  life.path.program = { kind: 'university', remaining: 3 };
  life.history.push({ decisionAge: 18, choiceId: 'rest', page: { offers: ['paid-lab'] } });
  const offer = () => economicOpportunity(life, { choices: [] }, yearlySources(life));
  const notes = offer();
  assert.equal(notes.id, 'paid-notes');
  assert.deepEqual(notes, offer());
  assert.equal(amount(notes.effect.money), 310);
  assert.match(notes.detail, /620만원.*310만원/);
  life.history.push({ decisionAge: 20, choiceId: notes.id, page: { offers: [notes.id] } });
  life.age = 21;
  assert.equal(offer(), null);
  life.age = 22;
  const next = offer();
  assert.equal(next.id, 'paid-subtitle');
  assert.equal(next.continuation, true);
  assert.match(next.detail, /20살/);
  life.stats.money = 0.2;
  assert.equal(offer(), null);
});

test('유급 일거리는 한 생애 동안 같은 제목을 다시 제시하지 않고 반복 입력으로 수입이 생기지 않는다', () => {
  const chronicle = person(19, null, 0);
  const titles = new Set();
  for (let age = 19; age < 110; age++) {
    chronicle.age = age;
    const card = economicOpportunity(chronicle, { choices: [] }, yearlySources(chronicle));
    if (!card) continue;
    assert.ok(card.economic && card.once && card.effect.money > 0);
    assert.ok(!titles.has(card.title));
    titles.add(card.title);
    chronicle.history.push({ decisionAge: age, choiceId: card.id, page: { offers: [card.id] } });
  }
  assert.ok(titles.size >= 30);
  const { life, scene, choose } = playable(person(23, null, 0));
  choose('rest');
  const job = scene().choices.find(card => card.economic);
  assert.ok(job && !job.locked);
  choose(job.id);
  const after = life.stats.money;
  assert.equal(after, job.effect.money);
  assert.throws(() => choose(job.id));
  assert.equal(life.stats.money, after);
});

test('창업은 선택할 때 한 번만 내고 같은 해의 새 연봉만 정산한다', () => {
  const worker = person(34, 'staff', 8);
  worker.stats.bond = 42;
  const { life, scene, choose } = playable(worker);
  const startup = scene().choices.find(c => c.id === 'work-shop');
  assert.equal(amount(startup.effect.money), -3000);
  choose('work-shop');
  assert.equal(life.age, 34);
  assert.equal(life.career, 'shop');
  assert.equal(amount(life.stats.money), 1000);
  assert.equal(source(life, 'job-staff'), undefined);
  assert.equal(source(life, 'job-shop'), careerPay(life).total);
  assert.throws(() => choose('work-shop'));
  assert.equal(amount(life.stats.money), 1000);
});
