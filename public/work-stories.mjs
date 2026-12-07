import { CAREERS, pick } from './content.mjs';
import { CAREER_PROJECTS } from './work-projects.mjs';

const SPECIAL_STORIES = {
  teacher: {
    art: 'classroom', place: '교실', mark: 'board',
    intro: '교실을 꾸미고 아이들이 직접 여는 축제나 수업을 준비해요.',
    start: {
      title: '우리 반에 무엇을 남길까?',
      detail: '아이들이 반에서 직접 해 볼 일을 하나 준비해요.',
      choices: [
        {
          id: 'class-books', title: '교실에 작은 책장 만들기',
          mark: 'book', effect: { money: -4, bond: 3, joy: 2 }, route: 'books', years: 2,
          line: '아이들이 읽을 책을 한 권씩 책장에 꽂았어요.',
        },
        {
          id: 'class-partners', title: '서로 가르치는 짝 만들기',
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
          mark: 'flag', effect: { money: -4, art: 4, joy: 3, bond: 3 }, record: '학교 책 축제', activity: 'share',
          line: '아침마다 읽던 책이 운동장 한쪽을 가득 채웠어요.',
        },
        {
          id: 'class-reading', title: '작은 낭독회 열기',
          detail: '한 교실에서 아이들이 좋아하는 문장을 읽어요.',
          mark: 'book', effect: { health: 2, learning: 2, joy: 3 }, record: '우리 반 낭독회', activity: 'steady',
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
          mark: 'board', effect: { health: -1, learning: 4, bond: 4 }, record: '학생이 여는 수업', activity: 'care',
          line: '늘 맨 뒤에 앉던 아이가 칠판 앞에서 “제가 설명할게요”라고 말했어요.',
        },
        {
          id: 'class-guide', title: '아이들과 풀이책 만들기',
          detail: '아이들이 쓴 풀이를 모아 다음 반에도 남겨요.',
          mark: 'book', effect: { money: -2, learning: 2, art: 4, joy: 2 }, record: '아이들이 만든 풀이책', activity: 'make',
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
          mark: 'play', effect: { health: -2, bond: 3, joy: 2 }, route: 'demo', years: 1,
          line: '동료들이 볼 수 있도록 작은 화면에 칩을 연결했어요.',
        },
        {
          id: 'chip-test', title: '뜨거워지는 원인부터 찾기',
          detail: '부품을 바꿔 가며 온도를 재요.',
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
          mark: 'play', effect: { health: -2, joy: 4, bond: 4 }, record: '첫 칩 공개 시연', activity: 'share',
          line: '화면에 불이 들어오자 구경하던 동료들이 손뼉을 쳤어요.',
        },
        {
          id: 'chip-retest', title: '시연을 미루고 발열 고치기',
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
          mark: 'check', effect: { health: -2, learning: 5, bond: 3 }, record: '오래 켜도 안정적인 칩', activity: 'investigate',
          line: '아침에 문을 열었을 때 화면은 여전히 켜져 있었어요.',
        },
        {
          id: 'chip-efficient', title: '전기를 덜 쓰는 칩 완성하기',
          detail: '부품을 한 번 더 바꾸고 전기를 얼마나 아끼는지 재요.',
          mark: 'leaf', effect: { money: -5, health: -1, learning: 6, joy: 4 }, record: '전기를 아끼는 칩', activity: 'restore',
          line: '어제와 같은 화면이 어제보다 적은 전기로 켜졌어요.',
        },
      ],
    },
  },
};

const WORK_ART = { service: 'market', industry: 'workshop', public: 'office', care: 'clinic', culture: 'stage' };
const WORK_ART_OVERRIDES = {
  lab: 'lab', bio: 'lab', schoolNurse: 'classroom', masterTeacher: 'classroom', universityProfessor: 'classroom',
  athlete: 'gym', coach: 'gym', fitnessTrainer: 'gym', farmer: 'farm', livestock: 'farm', farmBrand: 'farm',
  developer: 'development', gameDeveloper: 'development',
};

// 첫 선택과 마무리의 비용, 보상, 이후 효과를 따로 둡니다.
const STYLES = {
  organize: { mark: 'check', prepare: { learning: 2, bond: 1 }, finish: { health: -1, learning: 3, bond: 2 }, annual: { learning: 1, health: 1 } },
  care: { mark: 'heart', prepare: { health: -1, bond: 3 }, finish: { health: -2, bond: 4, joy: 2 }, annual: { bond: 1, joy: 1 } },
  investigate: { mark: 'book', prepare: { money: -2, learning: 3 }, finish: { health: -1, learning: 5 }, annual: { learning: 2 } },
  make: { mark: 'spark', prepare: { money: -3, art: 3 }, finish: { health: -1, art: 4, joy: 2 }, annual: { art: 1, joy: 1 } },
  share: { mark: 'link', prepare: { health: -1, bond: 2, joy: 1 }, finish: { money: -2, bond: 4, joy: 3 }, annual: { bond: 2 } },
  sell: { mark: 'coin', prepare: { money: -3, bond: 2 }, finish: { health: -2, money: 3, bond: 2 }, annual: { health: -1, money: 2 } },
  practice: { mark: 'flag', prepare: { health: 2, learning: 1 }, finish: { health: 3, joy: 3 }, annual: { health: 1, joy: 1 } },
  restore: { mark: 'leaf', prepare: { money: -2, learning: 2, joy: 1 }, finish: { learning: 3, joy: 3 }, annual: { money: 1, joy: 1 } },
  steady: { mark: 'leaf', finish: { health: 2, joy: 2 }, annual: { joy: 1 } },
};

function projectChapters(career, project) {
  const { title, detail, routes } = project;
  const start = { title, detail, choices: routes.map(({ style, years, choice, record }) => ({
    id: `${career}-${style}`, title: choice, mark: STYLES[style].mark,
    effect: STYLES[style].prepare, route: style, years,
    line: `‘${record}’ 준비를 시작했어요.`,
  })) };
  const chapters = routes.map(({ style, record, alternate }) => [style, {
    label: record, title: `‘${record}’ 마무리할 날`, detail: '준비한 일이 모습을 갖췄어요. 어떤 결과를 남길까요?',
    choices: [
      { id: `${career}-${style}-finish`, title: `‘${record}’ 완성하기`, detail: '준비를 이어 더 많은 사람이 쓸 수 있게 해요.',
        mark: STYLES[style].mark, effect: STYLES[style].finish, record, activity: style,
        line: '준비한 일을 더 많은 사람이 쓸 수 있게 했어요.' },
      { id: `${career}-${style}-close`, title: `‘${alternate}’로 마무리하기`, detail: '지금까지 한 일을 작은 규모로 정리하고 잠시 쉬어요.',
        mark: STYLES.steady.mark, effect: STYLES.steady.finish, record: alternate, activity: 'steady',
        line: '지금까지 한 일을 정리해 다음에도 참고할 수 있게 했어요.' },
    ],
  }]);
  return { ...project, intro: detail, start, ...Object.fromEntries(chapters) };
}

const WORKPLACES = {
  ...Object.fromEntries(Object.entries(CAREER_PROJECTS).map(([career, project]) => [career, projectChapters(career, project)])),
  ...SPECIAL_STORIES,
};

function workplaceFor(career) {
  const ranks = [];
  for (let position = career; position && CAREERS[position]; position = CAREERS[position].promotionFrom) {
    ranks.push(position);
    if (Object.hasOwn(WORKPLACES, position)) return { origin: position, workplace: WORKPLACES[position], ranks };
  }
  return null;
}

function activeWorkplace(life) {
  const { age, path, career } = life;
  const retirement = CAREERS[career]?.retireAt ?? 65;
  if (life.end || !path || path.retired != null || path.program || path.militaryTraining || path.idolExitPending ||
      path.service?.status === 'serving' || age >= retirement) return null;
  return workplaceFor(career);
}

export const workStoryIntro = (career) => workplaceFor(career)?.workplace.intro;

function workProgress(life) {
  const active = activeWorkplace(life);
  if (!active) return null;
  const { origin, ranks, workplace } = active;
  const history = life.path.workStories;
  const base = history?.[origin];
  const career = base?.record && origin !== life.career ? life.career : origin;
  const progress = history?.[career];
  const previousRecord = career !== origin ? ranks.slice(1).map((rank) => history?.[rank]).find((entry) => entry?.record) : null;
  return { origin, workplace, career, progress, previousRecord };
}

// 다음 기회를 넘겼다면 완료 기회가 세 해마다 돌아옵니다.
function nextOffer(age, readyAt) {
  return readyAt + 3 * Math.max(0, Math.ceil((age - readyAt) / 3));
}

export function workStoryStatus(life) {
  const location = workplaceFor(life.career);
  if (!location) return null;
  const { origin, workplace } = location;
  const art = workplace.art ?? WORK_ART_OVERRIDES[origin] ?? WORK_ART[CAREERS[origin].group];
  const active = workProgress(life);
  const progress = active?.progress ?? active?.previousRecord;
  const title = progress?.record ?? workplace[progress?.route]?.label;
  return {
    career: active?.career ?? origin, art, place: workplace.place, mark: progress?.mark ?? workplace.mark,
    ...progress, title, offerAt: progress?.readyAt === undefined ? undefined : nextOffer(life.age, progress.readyAt),
  };
}

function expandedProject(career, previous) {
  const { title } = CAREERS[career];
  return {
    title: `${title}의 다음 과제`,
    detail: `‘${previous.record}’에서 쌓은 경험으로 새 역할을 맡았어요. 어떻게 이어갈까요?`,
    choices: [
      { id: `${career}-mentor`, title: '동료와 경험 나누기', detail: '일을 처음 맡는 동료에게 직접 경험을 전해요.',
        mark: 'users', effect: { health: -1, bond: 4, learning: 2 }, record: `${title}의 현장 안내서`, activity: 'share',
        line: '동료가 혼자서도 해낼 때까지 함께 일했어요.' },
      { id: `${career}-improve`, title: '남아 있는 문제 한 가지 더 고치기', detail: '전부터 불편했던 일을 자세히 살펴 바꿔요.',
        mark: 'settings', effect: { money: -3, learning: 5, joy: 2 }, record: `${title}의 일터 개선`, activity: 'investigate',
        line: '예전 기록을 꺼내 보며 한 가지 불편을 덜었어요.' },
    ],
  };
}

export function workStory(life) {
  const current = workProgress(life);
  if (!current || current.progress?.record) return null;
  const { career, workplace, progress, previousRecord } = current;
  const tenure = life.path.workYears?.[life.career] ?? 0;
  const offered = progress?.route ? life.age === nextOffer(life.age, progress.readyAt) : tenure % 3 === 1;
  if (!offered) return null;
  const chapter = previousRecord ? expandedProject(career, previousRecord) : workplace[progress?.route ?? 'start'];
  if (!chapter) return null;
  const yearsLeft = (CAREERS[life.career].retireAt ?? 65) - life.age - 1;
  return {
    title: chapter.title, detail: chapter.detail, startedAt: progress?.at,
    choices: chapter.choices.map((choice) => {
      const { id, title, mark, effect, route, line } = choice;
      const years = Math.min(yearsLeft, choice.years ?? 0);
      const record = choice.record ?? (!years ? workplace[route]?.label : undefined);
      const next = record ? { title: record } : { title: workplace[route].label, at: life.age + years };
      const detail = route && record ? '올해 마친 일로 기록장에 남겨요.' : choice.detail ?? '';
      return pick(`work-story-${id}`, title, detail, mark, effect, {
        narration: line, workNext: next,
        action: { kind: 'work-story', value: { career, route, years, record, activity: choice.activity } },
      });
    }),
  };
}

export function recordWorkStory(path, age, { career, route, years, record, activity }, mark) {
  const stories = path.workStories ??= {};
  stories[career] = record ? { record, at: age, mark, ...(activity && {
    activity: { until: age + (activity === 'steady' ? 3 : 4), effect: STYLES[activity].annual },
  }) } : { route, at: age, readyAt: age + years, mark };
}

export function workStorySource(life) {
  const active = activeWorkplace(life);
  if (!active || !life.path.workStories) return null;
  const retirement = CAREERS[life.career].retireAt ?? 65;
  for (const career of active.ranks) {
    const progress = life.path.workStories[career];
    if (progress?.activity && life.age > progress.at && life.age < progress.activity.until) {
      return { id: `work-project-${career}`, label: progress.record,
        years: Math.min(progress.activity.until, retirement) - life.age, effect: progress.activity.effect };
    }
  }
  return null;
}
