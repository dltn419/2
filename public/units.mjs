// Cards and saves use the original scales for skills and money. Settle all
// additions, limits and changes in whole points or 만원, just like the UI.
export const ABILITIES = ['learning','art','tech','bond','sport'];
export const MONEY_SCALE = 500;
const scale = key => key === 'money' ? MONEY_SCALE : ABILITIES.includes(key) ? 10 : 1;
export const roundMoney = n => Math.round(n * MONEY_SCALE) / MONEY_SCALE;
export const roundScore = n => Math.round(n * 10) / 10;
export const statNumber = (key,n) => {
  const points = Math.round(Math.abs(n) * scale(key));
  return points && n < 0 ? -points : points;
};
export const fromStatNumber = (key,points) => points / scale(key);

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
