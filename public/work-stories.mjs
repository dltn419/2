import { trades, tradeStory } from './trades.mjs';
import { CAREERS, pick } from './content.mjs';

const WORKPLACES = {
  teacher: {
    art: 'classroom', place: '교실', mark: 'board',
    intro: '교실을 꾸미고 아이들이 직접 여는 축제나 수업을 준비해요.',
    start: {
      title: '우리 반에 무엇을 남길까?',
      detail: '아이들이 반에서 직접 해 볼 일을 하나 준비해요.',
      choices: [
        {
          id: 'class-books', title: '교실에 작은 책장 만들기',
          detail: '2년 뒤부터 책 축제를 준비할 수 있어요.',
          mark: 'book', effect: { money: -4, bond: 3, joy: 2 }, route: 'books', years: 2,
          line: '아이들이 읽을 책을 한 권씩 책장에 꽂았어요.',
        },
        {
          id: 'class-partners', title: '서로 가르치는 짝 만들기',
          detail: '2년 뒤부터 아이들이 직접 수업을 열어요.',
          mark: 'link', effect: { health: -2, learning: 2, bond: 4 }, route: 'partners', years: 2,
          line: '먼저 이해한 아이가 짝에게 자기 말로 설명하기 시작했어요.',
        },
      ],
    },
    books: {
      label: '책 축제',
      title: '책장에서 시작된 축제',
      detail: '교실에 꾸민 책장을 보고 옆 반에서 함께 책 축제를 열자고 했어요.',
      choices: [
        {
          id: 'class-festival', title: '온 학교에 책 축제 열기',
          detail: '다른 반도 초대해 아이들이 직접 책을 소개해요.',
          mark: 'flag', effect: { money: -4, art: 4, joy: 3, bond: 3 }, record: '학교 책 축제',
          line: '아침마다 읽던 책이 운동장 한쪽을 가득 채웠어요.',
        },
        {
          id: 'class-reading', title: '작은 낭독회 열기',
          detail: '한 교실에서 아이들이 좋아하는 문장을 읽어요.',
          mark: 'book', effect: { health: 2, learning: 2, joy: 3 }, record: '우리 반 낭독회',
          line: '평소 말이 적던 아이도 책에서 고른 한 문장을 읽었어요.',
        },
      ],
    },
    partners: {
      label: '학생이 여는 수업',
      title: '오늘은 아이들이 선생님',
      detail: '짝에게 하나씩 설명하던 아이들이 직접 수업을 열고 싶대요.',
      choices: [
        {
          id: 'class-led', title: '칠판을 아이들에게 맡기기',
          detail: '아이들이 문제를 내고, 서로 풀이를 들어요.',
          mark: 'board', effect: { health: -1, learning: 4, bond: 4 }, record: '학생이 여는 수업',
          line: '늘 맨 뒤에 앉던 아이가 칠판 앞에서 “제가 설명할게요”라고 말했어요.',
        },
        {
          id: 'class-guide', title: '아이들과 풀이책 만들기',
          detail: '아이들이 쓴 풀이를 모아 다음 반에도 남겨요.',
          mark: 'book', effect: { money: -2, learning: 2, art: 4, joy: 2 }, record: '아이들이 만든 풀이책',
          line: '책 마지막 장에 풀이를 쓴 아이들의 이름을 모두 적었어요.',
        },
      ],
    },
  },
  chip: {
    art: 'lab', place: '반도체 연구실', mark: 'settings',
    intro: '새 칩을 시연하거나 오래 켜도 안정적으로 작동하게 만들어요.',
    start: {
      title: '손바닥 위의 첫 칩',
      detail: '새 칩이 작동해요. 오래 켜 두면 뜨거워져요.',
      choices: [
        {
          id: 'chip-demo', title: '짧은 시연 먼저 준비하기',
          detail: '1년 뒤부터 작동하는 모습을 보여 줄 수 있어요.',
          mark: 'play', effect: { health: -2, bond: 3, joy: 2 }, route: 'demo', years: 1,
          line: '동료들이 볼 수 있도록 작은 화면에 칩을 연결했어요.',
        },
        {
          id: 'chip-test', title: '뜨거워지는 원인부터 찾기',
          detail: '부품을 바꿔 가며 시험해요. 3년 뒤부터 마지막 시험을 할 수 있어요.',
          mark: 'settings', effect: { money: -4, health: -1, learning: 4 }, route: 'testing', years: 3,
          line: '칩을 오래 켜 두고 어디가 먼저 뜨거워지는지 적기 시작했어요.',
        },
      ],
    },
    demo: {
      label: '첫 칩 시연',
      title: '불이 켜지는 걸 보여 줄 날',
      detail: '시연을 먼저 준비한 덕에 오늘 동료들 앞에 새 칩을 올려요.',
      choices: [
        {
          id: 'chip-reveal', title: '작은 화면을 직접 켜 보기',
          detail: '어디까지 작동하는지 보여 주고 질문을 받아요.',
          mark: 'play', effect: { health: -2, joy: 4, bond: 4 }, record: '첫 칩 공개 시연',
          line: '화면에 불이 들어오자 구경하던 동료들이 손뼉을 쳤어요.',
        },
        {
          id: 'chip-retest', title: '시연을 미루고 발열 고치기',
          detail: '지금 점검을 시작하면 2년 뒤부터 마지막 시험을 할 수 있어요.',
          mark: 'settings', effect: { money: -3, learning: 3 }, route: 'testing', years: 2,
          line: '화면을 끄고, 함께 시험을 이어갈 동료에게 칩을 건넸어요.',
        },
      ],
    },
    testing: {
      label: '발열 시험',
      title: '밤새 켜 두는 마지막 시험',
      detail: '부품을 바꾸고 온도를 기록해 온 덕에 오래 켜 둘 준비가 됐어요.',
      choices: [
        {
          id: 'chip-stable', title: '오래 작동하는 칩 완성하기',
          detail: '밤새 켜 놓고 아침에 온도 기록을 확인해요.',
          mark: 'check', effect: { health: -2, learning: 5, bond: 3 }, record: '오래 켜도 안정적인 칩',
          line: '아침에 문을 열었을 때 화면은 여전히 켜져 있었어요.',
        },
        {
          id: 'chip-efficient', title: '전기를 덜 쓰는 칩 완성하기',
          detail: '부품을 한 번 더 바꾸고 전기를 얼마나 아끼는지 재요.',
          mark: 'leaf', effect: { money: -5, health: -1, learning: 6, joy: 4 }, record: '전기를 아끼는 칩',
          line: '어제와 같은 화면이 어제보다 적은 전기로 켜졌어요.',
        },
      ],
    },
  },
};

for (const id of Object.keys(trades)) WORKPLACES[id] = tradeStory(id, CAREERS[id]);

export const workStoryIntro = (career) => WORKPLACES[career]?.intro;

export function workStoryStatus(life) {
  const { path } = life;
  if (life.end || !path || path.retired !== null || path.program || path.service?.status === 'serving') return null;
  let career = life.career;
  while (career && !Object.hasOwn(WORKPLACES, career)) career = CAREERS[career]?.promotionFrom;
  if (!career) return null;
  const { art, place, mark } = WORKPLACES[career];
  const progress = path.workStories?.[career];
  const title = progress?.record ?? WORKPLACES[career][progress?.route]?.label;
  const readyAt = progress?.readyAt;
  // 놓친 기회는 3년마다 다시 열립니다.
  const offerAt = readyAt === undefined ? undefined : readyAt + 3 * Math.max(0, Math.ceil((life.age - readyAt) / 3));
  return { career, art, place, ...progress, mark: progress?.mark ?? mark, title, offerAt };
}

export function workStory(life) {
  const status = workStoryStatus(life);
  if (!status || status.record) return null;
  const { career, route, at, offerAt } = status;
  const years = life.path.workYears?.[life.career] ?? 0;
  const offered = route ? life.age === offerAt : years % 3 === 1;
  if (!offered) return null;
  const chapter = WORKPLACES[career][route ?? 'start'];
  if (!chapter) return null;
  const { title, detail } = chapter;
  return {
    title, detail, startedAt: at,
    choices: chapter.choices.map(({ id, title, detail, mark, effect, route, years, record, line }) =>
      pick(`work-story-${id}`, title, detail, mark, effect, {
        narration: line,
        action: { kind: 'work-story', value: { career, route, years, record } },
      })),
  };
}

export function recordWorkStory(path, age, { career, route, years, record }, mark) {
  const stories = path.workStories ??= {};
  stories[career] = record ? { record, at: age, mark } : { route, at: age, readyAt: age + years, mark };
}
