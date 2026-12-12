// Simulation scores retain one decimal. Ability points are shown in tenths.
// Monetary rules use a base of 500만원, settled to the nearest 만원.
export const ABILITIES = ['learning','art','tech','bond','sport'];
export const MONEY_SCALE = 500;
export const roundMoney = n => Math.round(n * MONEY_SCALE) / MONEY_SCALE;
export const roundScore = n => Math.round(n * 10) / 10;
export const statNumber = (key,n) => key==='money' ? Math.round(n*MONEY_SCALE) :
  ABILITIES.includes(key) ? Math.round(n*10) : roundScore(n);

const digits = new Intl.NumberFormat('ko-KR');
export function moneyText(n) {
  const amount = statNumber('money', n);
  const absolute = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (absolute < 10000) return sign + digits.format(absolute) + '만원';
  const rest = absolute % 10000;
  return sign + digits.format(Math.floor(absolute / 10000)) + '억' +
    (rest ? ' ' + digits.format(rest) + '만원' : '원');
}

export const statText = (key,n) => key==='money' ? moneyText(n) :
  digits.format(statNumber(key,n)) + (key==='age' ? '살' : '점');
