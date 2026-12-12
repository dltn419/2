// The player's own past opens a project. What they actually choose (not just
// what they see) determines the second invitation. Descendants can take an
// independent path through the same subject, even without that occupation.
import { CAREERS, pick } from './content.mjs';
import { draw } from './variety.mjs';
import { jobLegacy } from './turning.mjs';

const table = text => Object.fromEntries(text.trim().split('\n').map(line => {
  const [key,...fields] = line.split('|');
  return [key, fields];
}));

// Earlier trade | local need | short paid return | informal alternative |
// later handover | what changed | a younger generation's independent project.
const trades = table(`
crew|시장 입구의 무인 계산대|첫 손님 계산 안내 맡기|계산대 옆에 큰 글씨 순서도 붙이기|개장 첫날 도우미 선생님 되기|처음엔 내 손을 잡고 누르던 분이 뒷사람을 도왔어요.|하루 동안 말로만 주문받는 가게 열기
cleaner|비 오는 날의 도서관 현관|빗물 자국 따라 바닥 점검하기|젖은 우산 두는 자리 바꾸기|비 오는 날의 점검표 건네기|다음 장마엔 아이들이 먼저 우산을 접고 들어왔어요.|동네에서 가장 깨끗한 골목의 비밀 찾기
restaurant|점심시간에 붐비는 국숫집|밀린 주문에 차례표 달기|혼자 온 손님과 자리 배치 의논하기|새 일꾼에게 한낮의 홀 맡기기|급한 손님과 천천히 드실 손님이 서로 길을 내줬어요.|혼자 온 손님을 위한 합석 규칙 짜기
delivery|번지가 자주 엇갈리는 골목|공동 수령대 오전 근무하기|집집마다 문 색깔로 길 표시하기|새 기사와 마지막 골목 맞춰 보기|두 집이 처음으로 서로의 소포를 바꿔 주지 않아도 됐어요.|주소 대신 그림으로 소포 길 찾기
staff|겹치는 주민 센터 대관 일정|행사 신청표 한 장으로 합치기|동아리 대표와 시간 나누기|막내 총무와 빈 시간표 채우기|합창단과 독서회가 회의실 열쇠를 서로 건넸어요.|친구들끼리 하루짜리 회사 운영하기
factory|작은 작업장의 왼손잡이 자리|작업대 배치 시험 맡기|쉬는 시간에 손이 닿는 거리 재기|새 조장에게 양손용 견본 넘기기|왼손잡이 신입이 처음으로 도구를 옮기지 않고 일을 시작했어요.|왼손으로도 되는 조립 놀이 만들기
care|문턱 높은 반상회|처음 온 주민들의 발언 순서 맡기|못 온 사람에게도 안건 전하기|새 이웃에게 반상회 첫 질문 맡기기|줄곧 듣기만 하던 분이 다음 회의를 열었어요.|최근 이사 온 사람의 하루 따라가 보기
farmer|문 닫은 학교의 운동장 밭|마을 급식용 채소 기르기|이랑마다 한 집씩 이름 붙이기|채소값 대신 첫 모종 돌려받기|아이들이 급식에 나온 오이가 자란 이랑을 맞혔어요.|흠집 난 농산물만 모아 장터 열기
studio|버려지는 자투리 재료|조각을 모아 공방 간판 만들기|이웃들과 남는 재료 교환하기|첫 공방을 여는 사람에게 간판 달아 주기|모서리마다 다른 사람의 작업 흔적이 남았어요.|남은 조각들로 문패 새기기
cook|씹기 편한 잔칫상|부드러운 잔치 음식 맡기|먹기 힘들던 음식부터 물어보기|마을 잔칫상에 새 식감 더하기|늘 국물만 드시던 분이 한 접시를 비웠어요.|같은 재료로 세 가지 식감 내기
caregiver|낮잠을 못 자는 쉼터 손님|오후 쉼터의 조용한 시간 맡기|편히 쉬던 집의 소리 물어보기|낮잠 시간에 들을 소리 모아 주기|빗소리 녹음이 끝나기 전에 코 고는 소리가 섞였어요.|누워서도 볼 수 있는 천장 그림 그리기
sales|찾아가는 장터의 교환 창구|제품 교환 접수대 맡기|사고 나서 후회한 물건 이야기 듣기|장터에 하루 빌려 쓰는 칸 제안하기|미리 써 본 손님이 필요한 물건만 골랐어요.|물건의 단점부터 알려 주는 광고 만들기
marketing|좀처럼 눈에 안 띄는 골목 축제|한 줄 축제 광고 쓰기|길 잃은 손님과 초대장 고치기|찾아온 사람에게 내년 문구 맡기기|축제 이름보다 골목 모퉁이 빵 냄새가 더 좋은 안내가 됐어요.|무명 가게 한 곳을 골라 광고 찍기
tech|종종 멎는 방앗간|방앗간 정비 이력 정리하기|방아 소리의 변화 모아 듣기|방앗간의 소리 일지 후배에게 맡기기|새로 온 일꾼도 기계 소리가 다른 날을 알아챘어요.|일할 때 나는 기계 소리로 박자 짓기
creator|자막 없는 마을 방송|동네 소식 영상에 자막 붙이기|어르신과 자막 읽는 속도 맞추기|후배 편집자와 무음 시사회 열기|소리가 꺼진 줄도 모르고 다 같이 웃었어요.|소리 없이도 웃기는 짧은 영상 만들기
civil|처음 떼 보는 증명서|주민 센터 서류 안내하기|낯선 행정 용어를 쉬운 말로 풀기|민원실에 한 문장짜리 예시 남기기|두 번 오던 주민들이 한 번 만에 일을 마쳤어요.|우리 동네 불편한 점을 모아 제안서 내기
teacher|사라질 뻔한 분교의 한 학급|세 학년이 함께하는 수업 맡기|운동장을 동네 배움터로 열기|마지막 교시를 아이들에게 내어 주기|종이 울렸는데도 칠판 앞에 설 아이들이 줄을 섰어요.|교탁을 교실 맨 뒤로 옮겨 수업하기
athlete|처음 대회에 나오는 늦깎이 선수|첫 출전 선수단 일정 맡기|꼴찌로 끝난 날의 마음 나누기|처음 출전하는 선수의 등번호 달아 주기|기록판이 꺼진 뒤에도 완주한 사람들이 서로 기다려 줬어요.|기록 대신 서로의 응원 소리로 시상하기
nurse|잠 못 드는 입원 첫날|병동 첫날 안내 맡기|환자와 밤에 궁금했던 점 적기|새 병실에 첫날 질문 카드 놓기|누군가 카드 뒷면에 내일 올 사람에게 줄 답을 적었어요.|입원한 친구를 위한 심심풀이 꾸러미 만들기
lab|언제나 성공만 하는 과학 전시|실패한 실험 해설 맡기|틀린 예상만 모아 공개하기|과학관에 틀린 가설 전시대 열기|아이들이 정답보다 틀린 횟수를 먼저 물었어요.|예상이 가장 많이 빗나간 실험 발표하기
bio|밤에만 피는 학교 화단의 꽃|밤꽃 관찰 일지 맡기|새벽 산책 모임과 꽃 사진 모으기|꽃 피는 밤의 관찰 당번 넘기기|등교할 때는 이미 지던 꽃이 화면 속에서 활짝 폈어요.|꽃이 피는 시간으로 시계 그리기
developer|자꾸 사라지는 장터 주문|주문 기록 복구 맡기|상인들이 쓰는 말로 화면 바꾸기|다음 개발자와 장날 시험 가동하기|장이 끝났는데도 잃어버린 주문을 찾는 전화가 없었어요.|컴퓨터 없이 사람끼리 프로그램 실행하기
shop|빈 점포가 늘어나는 상가|한 달짜리 실험 가게 꾸리기|새 주인 후보와 골목 매출 살피기|첫 입점자에게 가게 열쇠 건네기|불이 꺼졌던 한 칸에 손으로 쓴 영업시간이 붙었어요.|한 평짜리 주말 가게의 손익 따져 보기
chip|너무 작아 보이지 않는 회로|과학관 반도체 모형 설계하기|색실로 신호가 가는 길 엮기|회로 모형 해설을 학생에게 맡기기|한 아이가 실 한 가닥을 짚어 막힌 길을 찾아냈어요.|바닥에 커다란 논리 회로 놀이판 그리기
doctor|진료 전에 잊어버리는 질문|보건소 진료 준비 교실 열기|내가 환자였을 때의 걱정 나누기|첫 진료를 앞둔 사람과 질문 연습하기|진료실 문 앞에서 접었던 쪽지가 책상 위에 펼쳐졌어요.|의학 용어가 없는 모의 진료 놀이 열기
coach|한 번도 공을 못 잡는 아이|모두 한 번씩 뛰는 운동회 맡기|벤치에 앉은 아이에게 규칙 묻기|작전판을 후보 선수에게 넘기기|처음 보는 작전에 주전 선수들도 진지하게 귀를 기울였어요.|주장이 매번 바뀌는 경기 꾸리기
cafe|주문을 어려워하는 첫 손님|동네 찻집 오전 주문 맡기|맛을 색깔로 그린 차림표 만들기|다음 직원과 향으로 고르는 날 열기|늘 같은 차만 찾던 분이 낯선 향에 손을 들었어요.|말을 아끼는 찻집 하루 열기
baker|아침마다 남는 식빵 끝 조각|끝 조각으로 간식 납품하기|동네 아이들과 바삭한 과자 굽기|빵 끝 조각의 새 이름 공모하기|이제는 봉지 끝에 든 조각부터 찾는 손님이 생겼어요.|부풀기 전후의 빵 반죽 사진전 열기
hairdresser|이발소에 오기 힘든 단골|찾아가는 이발 예약 맡기|집에서 원하는 머리 모양 그려 주기|새 미용사에게 단골의 가르마 알려 주기|오랜 단골이 손거울을 세 번이나 돌려 봤어요.|가족사진 속 머리 모양으로 시대 맞히기
hotel|밤늦게 도착하는 여행자|심야 손님용 길 안내 맡기|늦은 저녁 먹을 곳 표시하기|야간 직원에게 새벽 지도 건네기|새벽 첫차를 기다리던 여행자가 따뜻한 국밥집을 찾았어요.|동네를 처음 찾은 사람의 숙박 안내서 만들기
realtor|한낮에는 조용한 셋집|저녁에도 집을 보는 행사 맡기|입주자와 시간대별 소리 표시하기|초보 중개인과 야간 답사 열기|계약 전에 저녁 종소리를 듣고 싶다는 사람이 늘었어요.|같은 집을 아침과 밤에 소개해 보기
construction|주민 회관의 높은 문턱|이동 동선 조사 맡기|유모차와 함께 출입길 돌아보기|완공식 첫 입장을 이웃에게 청하기|축하 띠 아래로 유모차와 보행기가 나란히 들어왔어요.|보행자가 되어 공사장 우회로 그리기
mechanic|처음 차를 산 사람들의 걱정|동네 정비소 상담일 맡기|정비 견적서 읽는 모임 열기|낯선 정비 용어를 후배와 만화로 그리기|차 주인이 궁금했던 항목을 하나씩 짚어 물었어요.|오래된 차의 주행 기록으로 여행 지도 펴기
electrician|불빛이 너무 센 골목|야간 조명 조사 맡기|잠든 집 창문에 비친 빛 기록하기|새 가로등 아래서 주민 의견 모으기|길은 밝아졌고 창가의 커튼은 다시 열렸어요.|밤하늘이 가장 잘 보이는 동네 지점 찾기
busDriver|장날에 놓치기 쉬운 막차|막차 환승 안내 맡기|단골 승객과 시간표 크게 쓰기|새 기사와 마지막 환승 손님 기다리기|늘 뛰어오던 할아버지가 걸어서 막차에 올랐어요.|버스 한 대로 갈 수 있는 소풍 코스 만들기
freightDriver|졸린 오후의 화물차 쉼터|화물 기사 휴식 공간 운영하기|휴게소마다 쉴 자리 표시하기|장거리 신입과 쉼터 수첩 나누기|잘 곳을 찾느라 새벽까지 달렸다는 이야기가 줄었어요.|내 물건이 거쳐 온 도시들을 선으로 잇기
mechanicalEngineer|한 손으로 열기 힘든 창문|손잡이 시제품 설계 맡기|동네 어르신과 모양별로 잡아 보기|학생들과 손잡이 개선안 비교하기|창문을 스스로 연 분이 바깥 공기를 한참 들이마셨어요.|힘이 적게 드는 집안 도구 경연 열기
architect|그늘이 모자라는 버스 정류장|볕을 피하는 지붕 설계하기|오후 그림자 길이를 주민과 재기|어린 건축가와 그늘 자리 고르기|버스를 기다리던 사람들이 가느다란 전봇대 뒤에서 나왔어요.|햇빛을 따라 움직이는 미니어처 집 짓기
livestock|태어난 날을 모르는 동물들|축사 성장 기록 정리하기|이웃과 새끼 동물의 특징 그리기|다음 돌봄 담당자에게 성장 달력 전하기|모두 똑같아 보이던 새끼들을 처음 온 일꾼도 구분했어요.|동물의 한 살을 그림 달력으로 비교하기
banker|번호표를 자꾸 놓치는 창구|느린 상담 창구 맡기|이웃과 통장 용어 순서대로 읽기|신입에게 기다려 주는 상담 보여 주기|한 손님이 줄을 다시 서지 않고 질문을 끝까지 했어요.|용돈으로 첫 저축 목표 달성하기
accountant|어디에 썼는지 모르는 회비|마을 잔치 결산 맡기|영수증과 행사 사진 짝짓기|새 회계 담당자와 공개 장부 펴기|묵은 종이 한 장이 아이들 간식 백 개였다는 걸 알아냈어요.|우리 모임 회비를 그림 장부로 정리하기
hr|경력에 빈칸이 있는 지원자|일터 복귀 면담 맡기|빈칸 속에서 배운 일 모으기|새 면접관에게 거꾸로 질문 건네기|쉬었던 기간이 가장 긴 대답으로 돌아왔어요.|경험만 적는 이름 없는 이력서 써 보기
tax|영수증이 한가득인 신입 상인|첫 신고 준비 설명회 열기|시장 상인과 월별 봉투 접기|첫 신고를 마친 상인에게 강의 부탁하기|다음 설명회에선 내가 맨 뒷줄에 앉아 받아 적었어요.|동네에 쓰이는 세금의 행선지 찾아보기
police|낯선 길에서 만나는 등굣길 아이들|학교 앞 길 안내 맡기|아이 눈높이에서 안 보이는 곳 찾기|새 학년 길잡이와 등굣길 점검하기|키 작은 아이들도 모퉁이 너머를 보며 손을 흔들었어요.|길 잃은 아이를 위한 눈높이 지도 그리기
firefighter|소리를 듣기 어려운 이웃의 대피 연습|다 같이 참여하는 대피 훈련 맡기|그림으로 연습 순서 알리기|다음 연습의 진행을 이웃에게 맡기기|마지막 모임 장소에서 서로의 얼굴을 확인했어요.|반려동물과 함께하는 안전 캠페인 꾸리기
militaryNco|제대를 앞둔 후배의 첫 살림|생활관 자립 교실 맡기|처음 혼자 살 때 가계부 보여 주기|먼저 나간 후배의 살림 수업 듣기|처음 월세를 낸 날의 기분만은 세대가 달라도 같았어요.|여럿이 함께 사는 방의 생활 규칙 정하기
militaryOfficer|군인 가족의 잦은 이사|이사 온 가족의 마을 안내 맡기|전학 첫날을 위한 환영 카드 쓰기|다음 전학생에게 환영 모임 맡기기|이번엔 작년에 온 아이가 먼저 이름을 물었어요.|전학생이 처음 맞는 주말 함께 계획하기
prisonOfficer|사회로 돌아가는 사람의 빈 주소록|출소 뒤 생활 안내 자료 정리하기|동네 도움 기관의 문턱 살피기|복귀 안내책에 첫날의 질문 싣기|다음 판에는 첫날 밤을 어디서 보낼지 묻는 글이 맨 앞에 왔어요.|다시 시작하는 사람에게 줄 독서 목록 만들기
pharmacist|작은 글자로 가득한 약 봉투|큰 글씨 안내문 검토하기|어르신에게 잘 읽히는 글꼴 묻기|새 약사와 읽기 쉬운 안내판 만들기|안경을 바꿔 끼지 않고도 끝까지 읽었다는 답이 왔어요.|시력이 다른 사람들의 글자 크기 비교하기
dentist|치과 의자가 두려운 어린이|치과 첫 방문 체험 맡기|인형으로 기다리는 순서 보여 주기|아이에게 인형 환자 안내 맡기기|의자 옆에 서 있던 아이가 인형부터 앉혔어요.|치과에 가는 날을 인형극으로 꾸미기
physicalTherapist|다시 걷고 싶은 사람의 외출|무장애 나들이 동선 조사하기|공원마다 쉬어 갈 자리 찾기|첫 외출 길잡이에게 벤치 지도 전하기|벤치가 몇 개냐고 묻던 분이 다음엔 꽃 피는 때를 물었어요.|휠체어가 쉬어 갈 그늘 지도 그리기
counselor|말문이 잘 열리지 않는 모임|천천히 말하는 찻자리 진행하기|익명 질문을 종이배로 접기|침묵을 기다리는 법 함께 연습하기|말을 가장 아꼈던 사람이 모임 끝에 한마디를 보탰어요.|해결책을 말하지 않고 친구 이야기 듣기
idol|첫 무대에 오르는 연습생들|연습실 리허설 시간표 맡기|연습 중 쉬는 날의 일기 나누기|첫 무대 뒤 대기실에서 후배 기다리기|불이 꺼진 무대 뒤에서야 후배의 어깨가 내려왔어요.|무대 뒤 사람들을 위한 작은 팬레터 쓰기
actor|대사 없는 배역의 하루|단역 연기 수업 맡기|같은 장면을 표정만 바꿔 보기|말 없는 배우에게 마지막 장면 맡기기|마지막 장면에서 객석이 숨을 죽였어요.|가족 모임의 한 장면을 무언극으로 바꾸기
singer|세대가 다른 합창단|서로의 애창곡으로 공연 짜기|원곡 가수의 목소리 함께 듣기|다음 곡의 첫 소절을 막내에게 주기|막내가 먼저 부른 옛 노래를 모두 따라 불렀어요.|서로 다른 시대의 노래를 한 곡처럼 잇기
webtoon|작은 화면에서 잘리는 말풍선|웹툰 글자 배치 수업 열기|여러 크기의 휴대폰으로 읽어 보기|마지막 칸의 여백을 독자와 정하기|다음 편에는 확대하지 않아도 농담이 한눈에 들어왔어요.|세 칸 만화에 내 하루 압축하기
photographer|한 번도 사진에 못 나온 촬영자|동네 단체 사진 촬영 맡기|사진을 찍던 사람부터 가운데 세우기|촬영 담당과 기념사진 한 장 나누기|이번 사진에는 늘 카메라 뒤에 서던 얼굴도 보였어요.|가족사진 속 빈자리를 지금 모습으로 채우기
designer|색으로만 나뉜 전시장 입구|전시장 표지 새로 그리기|흑백으로 뽑아 길 찾아 보기|방향표에 모양을 넣어 길 나누기|아이들이 파란 길 대신 세모 길이라고 불렀어요.|글자를 가린 채 알아볼 수 있는 표지 공모하기
fitnessTrainer|혼자 오기 어려운 체육관|첫 방문 운동 친구 연결하기|운동을 멈췄던 이유 들어 보기|새 회원과 체육관 환영 의식 정하기|기록보다 서로의 이름을 먼저 외우는 모임이 됐어요.|운동을 싫어하는 친구와 몸놀이 발명하기
producer|사라지는 시장의 목소리|장터 마지막 방송 진행하기|상인에게 녹음기 한 대씩 맡기기|시장 방송 마지막 인사 공동 편집하기|장터에서 들리던 말투가 방송국 보관실에 남았어요.|내 주변의 하루를 다섯 가지 소리로 방송하기
`);

// A keepsake names a real choice. Never copy the whole history or nest family
// trees in a save. A third generation can see two separate owners of a memory.
const snapshot = h => h && ({ id:h.choiceId, title:h.title, age:h.decisionAge });
function interests(path) {
  return Object.values(path.hobbies ?? {}).filter(h => pastimes[h.name])
    .sort((a,b) => b.count - a.count || a.start - b.start || a.name.localeCompare(b.name));
}

export function inherit(parent) {
  const { path, history = [] } = parent;
  const job = jobLegacy(parent);
  const pursuit = interests(path)[0];
  const owner = {
    generation: parent.generation, job,
    hobby: pursuit && { name:pursuit.name, start:pursuit.start, title:pursuit.title },
    project: snapshot(history.findLast(h => h.choiceId?.startsWith('later-') && h.choiceId !== 'later-family')),
    response: snapshot(history.findLast(h => h.choiceId?.startsWith('legacy-') || h.choiceId === 'inherit')),
    event: snapshot(history.findLast(h=>h.achievement) ?? history.find(h=>h.choiceId && h.choiceId !== 'rest')),
  };
  const first = path.inheritance?.ancestors?.[0];
  return { ancestors: first ? [owner, structuredClone(first)] : [owner] };
}

const actions = {
  field: ['flag', { sport:2, joy:3 }, 2, 4],
  earn: ['coin', { money:0.42, joy:1 }, 5, 2],
  share: ['link', { bond:2, joy:3 }, -1, 7],
  art: ['spark', { art:3, joy:2 }, -4, 2],
  write: ['book', { learning:2, art:1, joy:1 }, -3, 0],
  mend: ['tool', { tech:3, joy:2 }, 1, 3],
  calm: ['leaf', { health:3, joy:2 }, -9, 1],
  learn: ['board', { learning:3, joy:1 }, 1, 5],
};

// The surrounding panel already explains the occasion. On the individual
// cards describe the commitment, not the same backstory a second time.
const approach = {
  field: '시간을 내어 직접 경험해요.',
  earn: '한철 일하며 수당을 받아요.',
  share: '다른 사람과 시간을 나눠요.',
  art: '내 방식으로 표현해 봐요.',
  write: '차근차근 생각을 정리해요.',
  mend: '손으로 만들어 쓰는 방법을 익혀요.',
  calm: '나에게 편한 속도로 쉬어 가요.',
  learn: '몰랐던 것을 새로 배워요.',
};

function pair(key, topic, title, detail, first, second) {
  const choices = [first, second].map(([text, result, mode, skill, cue], i) => {
    const [mark, effect, stress, connection] = actions[mode];
    return pick(key+(i ? '-b' : '-a'), text, cue ?? approach[mode], mark,
      skill ? {...effect,[skill]:(effect[skill]??0)+1} : {...effect}, {
        once:true, opportunity:true, continuation:true, topic, stress, connection, narration:result,
      });
  });
  return {title, detail, choices};
}

function memory(life, prefix, gap) {
  const chosen = new Map(), seen = new Set();
  let recent = -Infinity;
  for (const h of life.history ?? []) {
    const chosenId = h.choiceId;
    chosen.set(chosenId,h);
    if (chosenId?.startsWith(prefix) && chosenId!=='later-family') {
      seen.add(chosenId);
      recent = Math.max(recent,h.decisionAge);
    }
    for (const id of h.page?.offers ?? []) {
      if (!id.startsWith(prefix) || id==='later-family') continue;
      seen.add(id);
      recent = Math.max(recent,h.decisionAge);
    }
  }
  if (life.age - recent < gap) return null;
  const fresh = key => !seen.has(key+'-a') && !seen.has(key+'-b');
  const prior = key => chosen.get(key+'-a') ?? chosen.get(key+'-b');
  const choose = list => list[Math.floor(draw([prefix,life.path.romanceSeed,life.generation,life.age].join('/'))*list.length)] ?? null;
  return {chosen, fresh, prior, choose};
}

export function seniorScene(life) {
  if (life.age < 60) return null;
  const ctx = memory(life,'later-',3);
  if (!ctx) return null;
  const {choose} = ctx;
  const {age,path,stats} = life;
  const fit = stats.health >= 48 && !path.illness?.serious;
  const focus = [], other = [], follow = [];
  const jobs = new Map();
  const addJob = id => {
    if (!CAREERS[id]) return;
    let root = id;
    while (CAREERS[root].promotionFrom) root = CAREERS[root].promotionFrom;
    if (!jobs.has(root) && trades[root]) jobs.set(root,id);
  };
  addJob(life.career);
  for (const [id,years] of Object.entries(path.workYears ?? {}).sort(([a],[b])=>a.localeCompare(b))) {
    if (years>0) addJob(id);
  }
  for (const [root,id] of jobs) {
    const [subject, work, help, pass, line] = trades[root];
    const key = 'later-job-'+root;
    const old = ctx.prior(key);
    const job = CAREERS[id];
    if (old && age-old.decisionAge>=4 && ctx.fresh(key+'-return')) {
      const paid = old.choiceId.endsWith('-a') && old.title===work;
      follow.push(pair(key+'-return','전수',subject+'의 뒷이야기',
        old.decisionAge+'살에 고른 ‘'+old.title+'’. '+(paid?'내 근무가 끝나고 새로 맡을 사람이 왔어요.':'도움을 받았던 이웃이 다른 사람도 돕고 싶대요.'),
        [pass,line,'share',job.payStat,paid?'이번에는 내가 맡았던 자리를 물려줘요.':'도움을 받은 이웃과 다음 일을 준비해요.'],
        [subject+'에 관한 뒷얘기 녹음하기','처음에는 들리지도 않던 작은 소리까지 생생하게 떠올랐어요.','calm',null,'무리하지 않고 경험을 말로 남겨요.']));
    } else if (ctx.fresh(key)) {
      (age<70 ? focus : other).push(pair(key,'두 번째 일터',subject,
        job.title+' 경력을 보고 마을에서 연락이 왔어요. '+(fit?'짧게 일을 맡거나 한 번 힘을 보탤 수 있어요.':'집에서도 경험을 들려줄 수 있어요.'),
        fit ? [work,'한철 동안만 쓸 이름표를 받았어요. 모처럼 첫 출근 전날 잠을 설쳤어요.','earn',job.payStat]
            : [subject+'에 관한 음성 답장 보내기','긴 설명을 여러 번 나누어 녹음했어요. 내 목소리가 현장에 먼저 도착했어요.','calm'],
        [help,'예전에 몸으로 익힌 일을 말로 풀어 보니 이웃에게 배울 점도 보였어요.','share',job.payStat,'돈을 받는 대신 경험을 한 번 나눠요.']));
    }
  }
  hobbyScenes(life,ctx,fit,focus,other,follow);
  pastScenes(life,ctx,fit,focus,other,follow);
  return choose(follow) ?? choose(focus) ?? choose(other);
}

export function legacyScene(life) {
  const [parent,first] = life.path.inheritance?.ancestors ?? [];
  if (!parent || life.age<11) return null;
  const ctx = memory(life,'legacy-',life.age<18 ? 4 : 7);
  if (!ctx) return null;
  return familyScenes(life,parent,first,ctx);
}

// Keepsake, new ambition, what another person does years later, descendant.
const pastimes = table(`
기타|손때 묻은 악보|두 손가락만 쓰는 기타곡 짓기|첫 줄에서 포기하던 사람이 끝까지 연주했어요.|여섯 줄을 두 세대가 나눠 치는 곡 녹음하기
피아노|건반 그림|왼손을 위한 피아노 소품 쓰기|오른손을 쉬고 있던 연주자가 무대에 올랐어요.|낡은 건반 그림에 색깔 음표 붙이기
노래|한 소절 적힌 종이|동네 말투를 살린 자장가 부르기|잠들지 않던 아기가 노래에 귀를 기울였어요.|어른들이 불러 주던 자장가의 뒷절 짓기
작곡|쉼표가 큰 오선지|정오의 종소리를 변주곡으로 쓰기|점심 종이 울리자 합주단이 자연스럽게 다음 마디를 이었어요.|기억 속 휘파람을 합창곡으로 편곡하기
그림|접힌 스케치|한 번도 안 써 본 색으로 초상화 그리기|그림 속 주인공이 바로 그 색 넥타이를 매고 찾아왔어요.|옛 스케치 옆에 오늘 풍경 덧그리기
사진|손가락이 찍힌 사진|흔들린 사진만 모아 전시하기|찍을 때 웃음을 못 참았다는 사연들이 도착했어요.|우연히 찍힌 손가락 자리에 내 손 맞춰 보기
공예|그림 매듭 설명서|손잡이가 긴 장바구니 엮기|한쪽 손만으로도 물건을 넣었다는 쪽지가 왔어요.|끊어진 끈들을 매듭 하나로 이어 보기
도예|빚다가 남긴 흙 사진|양손으로 안을 수 있는 찻잔 빚기|찻잔을 오래 쥐고 싶어 차가 식는 줄 몰랐대요.|사진에 남은 흙빛을 유약으로 재현하기
축구|운동장 배치도|걷는 축구 리그 꾸리기|가장 느린 선수가 골을 넣자 두 팀 모두 환호했어요.|골대 없는 패스 놀이 규칙 적기
수영|물결 모양 수첩|물에 익숙해지는 느린 수영반 열기|물을 무서워하던 친구가 수영장 가는 날부터 달력에 적었어요.|물을 처음 만난 사람들의 표정 그리기
달리기|거리 표시가 남은 지도|각자의 속도로 뛰는 이어달리기 열기|서로의 걸음에 맞추느라 모두 웃으며 도착했어요.|오래된 코스 지도를 따라 풍경 비교하기
등산|등고선 엽서|정상 대신 첫 쉼터까지 산행 짜기|일행이 꽃 이름을 하도 많이 물어서 하산이 늦어졌어요.|등고선을 종이로 오려 작은 산 만들기
독서|손글씨 책갈피|책의 끝부터 읽는 독서회 열기|범인을 알고도 첫 문장부터 다시 읽었다는 사람이 생겼어요.|같은 쪽을 읽고 내 방식으로 책갈피 만들기
역사|옛 지명 메모|사라진 골목 이름에 표지 달기|편지에 옛 지명을 써 본 사람이 답장을 보여 줬어요.|옛 지명이 지금도 남은 가게 찾기
과학|달의 위상 그림|보름달이 없는 날 관측회 열기|어둠 덕에 처음 본 별무리를 아이들이 손으로 그렸어요.|옛 달 그림과 이번 달 사진 나란히 붙이기
외국어|두 언어로 쓴 인사말|모국어로 서로를 환대하는 모임 열기|자기 나라 말로 이름을 불러 줘서 고마웠다는 답이 왔어요.|물려받은 인사말에 세 번째 언어 더하기
요리|얼룩진 조리 메모|혼자 먹는 명절 요리 연구하기|큰 상을 차리지 않고도 제대로 명절을 보냈다는 소식이 왔어요.|빠진 분량을 맛으로 찾아 레시피 완성하기
원예|잎 모양을 본뜬 카드|작은 창틀에 향기 정원 가꾸기|창문을 열 때마다 향부터 맡는다는 이웃이 생겼어요.|잎사귀 모양으로 무슨 씨앗인지 추리하기
여행|접어 둔 노선표|무작정 종점에서 하루 머물기|나를 보고 따라 내린 여행자가 동네 단골이 됐어요.|노선표 속 두 역을 잇는 새 길 찾아가기
낚시|물고기 그림 일지|물고기 그림으로 강의 변화 기록하기|한 아이가 이제는 보기 힘든 물고기를 짚었어요.|그림에 남은 물고기 만나러 생태관 가기
글쓰기|지운 자국이 많은 초고|편지 한 통 길이로 소설 쓰기|편지 속 주인공에게 독자의 손글씨 답장이 왔어요.|지워진 문장을 상상해 다른 결말 써 보기
영상 제작|손으로 그린 촬영 순서도|아무 일도 없는 아침을 영화로 찍기|관객이 자기 집에서도 같은 소리가 난다며 웃었어요.|순서도를 거꾸로 따라 단편 영화 찍기
게임 개발|연필로 그린 규칙표|꼴찌부터 시작하는 보드게임 만들기|옆 친구와 순서를 바꾸면 어떻겠냐는 새 제안이 나왔어요.|예전 게임의 마지막 칸에서 모험 시작하기
바둑|한 귀퉁이만 채운 기보|첫 열 수로만 겨루는 대회 열기|첫 돌을 한참 고민한 초보가 기막힌 자리를 찾아냈어요.|기보의 빈칸을 친구와 번갈아 채우기
`);

function hobbyScenes(life,ctx,fit,focus,other,follow) {
  const {age,path} = life;
  for (const h of interests(path)) {
    if (age-h.at<3) continue;
    const i = Object.keys(pastimes).indexOf(h.name);
    const key = 'later-hobby-'+i;
    const [item, project, response] = pastimes[h.name];
    const past = ctx.prior(key);
    if (past && age-past.decisionAge>=3 && ctx.fresh(key+'-return')) {
      const started = past.title===project;
      follow.push(pair(key+'-return',h.topic,h.name+' 모임에서 온 답장',
        past.decisionAge+'살의 ‘'+past.title+'’. '+(started ? response : '처음 배우는 사람이 내 이야기를 듣고 용기를 냈대요.'),
        [h.name+' 새내기와 역할 바꿔 보기','늘 하던 방식과 달라서 오래간만에 내가 먼저 질문했어요.','learn'],
        [item+' 뒷면에 오늘 소식 적기','한참 뒤에 읽어도 처음 소식을 들은 날을 기억할 것 같아요.','art']));
    } else if (ctx.fresh(key)) {
      const active = fit || !['운동','걷기','여행'].includes(h.topic);
      (age>=70 && age<80 ? focus : other).push(pair(key,h.topic,h.name+'의 다음 장',
        h.start+'살에 시작한 취미예요. '+h.at+'살의 ‘'+h.title+'’ 이후 새 일을 해 보고 싶어졌어요.',
        active ? [project,'처음 시작하던 때처럼 준비물을 탁자 위에 꺼내 놓고 하나씩 챙겼어요.', ['운동','걷기'].includes(h.topic)?'field':'art',null,'다시 한번 '+h.name+'에 도전해요.']
               : [h.name+' 체험담을 모임에 보내기','직접 나가지 않아도 모임에서 내 이름을 불러 주었어요.','calm'],
        [h.name+' 첫날의 실수 공개하기','처음부터 잘한 줄 알았다며 새로 온 사람이 옆자리에 앉았어요.','share',null,'막 시작한 사람과 내 경험을 나눠요.']));
    }
  }
}

// Earlier dreams encompass broad fields. A summer placement conveys experience,
// never a new degree or job. The same path stays open to those who pursued it.
const wishes = table(`
stem|과학·기술·자연|시민 관측소 신입으로 일하기|날마다 창문에 비친 구름 재기|구름 높이를 짐작하는 수업 열기|하늘만 보던 눈이 이번에는 물웅덩이 속 구름을 찾았어요.
society|사람·사회·경제|마을 예산 회의 참관하기|나와 다른 세대의 지출 일기 읽기|세대별 생활비 원탁회의 열기|한 세대의 사치가 다른 세대에겐 출근 비용이었어요.
creative|예술·체육·창작|나이 제한 없는 극단에 지원하기|낡은 생활 도구로 인형극 쓰기|작은 극장에서 내 이야기 올리기|내가 썼던 대사를 관객 한 명이 끝까지 기억해 줬어요.
explore|아직 모르겠어요|처음 보는 학과의 공개 수업 듣기|한 번도 궁금해하지 않은 일 적기|장래희망 칸에 오늘의 답 적기|여백이 넓었던 칸에 할 일이 세 줄이나 들어갔어요.
science|과학과 연구|시민 천문대 야간 당번 서기|별빛의 색을 도감과 비교하기|별 색깔 관찰지 기증하기|처음 만든 도표에 낯선 필체로 별 하나가 더해졌어요.
biology|생명과학|하천 생물 조사단에 합류하기|동네 물풀 이름 알아내기|하천에 사는 작은 생물 도감 펴기|한 장도 채우지 못할 줄 알았던 도감이 두 권이 됐어요.
art|그림과 음악|시민 오케스트라에서 악보 넘기기|한 곡을 들으며 색으로 옮기기|음악을 담은 그림 전시하기|그림 앞에 앉은 관객이 작은 소리로 흥얼거렸어요.
media|영상과 방송|마을 라디오 견습 진행자 되기|집에서 짧은 라디오 사연 쓰기|내 사연을 전파에 싣기|사연을 듣고 비슷한 시절을 지냈다는 편지가 왔어요.
sports|운동과 스포츠|시니어 운동회 선수로 나가기|옛 경기 기록 읽는 모임 만들기|은빛 운동회의 기록원 되기|이름을 적던 사람들이 올해는 내 기록도 적어 줬어요.
tech|기술과 만들기|목공 교실의 막내 되기|손에 꼭 맞는 도구 설계하기|첫 도구에 내 이름 새기기|나무에 새긴 이름이 쓸 때마다 조금씩 매끄러워졌어요.
people|돌봄과 봉사|이웃의 하루 말벗 되기|집에서 안부 편지 돌리기|혼자 밥 먹던 이웃과 식탁 나누기|반찬을 두 쪽씩 놓는 날이 늘어났어요.
medical|보건과 의료|보건소 길잡이 교육 받기|처음 진료받는 사람의 질문 정리하기|병원 길찾기 모임 돕기|기다리며 움켜쥐던 손이 조금 풀어지는 걸 봤어요.
education|학교와 교육|평생학교 신입생 되기|어릴 적 모르고 넘긴 문제 풀기|평생학교 발표회에서 칠판 앞에 서기|이제야 알게 된 풀이를 학생들에게 자랑했어요.
office|회사와 사무|작은 조합의 첫 서기 되기|우리 집 서류 날짜별로 엮기|동네 회의록에 한 줄 남기기|작은 제안이 통과된 날의 기록을 다시 읽었어요.
public|주민을 돕는 일|동네 불편 지도 조사원 되기|지나치기 쉬운 민원 정리하기|바뀐 골목 사진을 민원실에 보내기|접수 번호가 붙었던 종이에서 실제 골목이 보이기 시작했어요.
sales|판매와 서비스|마을 장터 일일 상인 되기|물건 소개하는 말 연습하기|내 손으로 첫 단골 카드 쓰기|다시 찾아왔다는 한마디가 매출보다 기뻤어요.
food|음식과 조리|시장 요리 교실 조수 되기|기억 속 국물 맛 다시 내기|계절 한정 국수 상 차리기|그릇에 국물 한 방울도 남지 않았어요.
farm|농사와 자연|마을 논의 한 계절 일손 돕기|실내에서 볍씨 싹 틔우기|벼 한 포기의 성장 이야기 전하기|밥을 먹기 전 아이들이 낟알을 한참 들여다봤어요.
business|가게 운영|주말에만 여는 가판대 맡기|내가 열고 싶은 가게 설계하기|하루 가게의 첫 손님 맞기|문을 열자마자 문밖에서 기다리던 사람이 들어왔어요.
`);

function pastScenes(life,ctx,fit,focus,other,follow) {
  const {age,path} = life;
  const {fresh, prior, chosen} = ctx;
  const dreams = new Map((path.dreams??[]).map(d=>[d.field,d.age]));
  for (const [field,when] of dreams) {
    if (!wishes[field]) continue;
    const [subject,activity,home,returning,line] = wishes[field];
    const key = 'later-dream-'+field;
    const old = prior(key);
    if (old && age-old.decisionAge>=3 && fresh(key+'-return')) {
      follow.push(pair(key+'-return','꿈',subject+' · 다시 온 기회',
        old.decisionAge+'살에 시작한 ‘'+old.title+'’. '+(old.title===home?'집에서 한 일이 눈에 띄었어요.':'그때 만난 사람들이 다시 모여요.'),
        [returning,line,'share'],
        [subject+' 노트를 어린 지망생에게 주기','그 나이에 나도 같은 꿈을 꾸었다고 하니 아이가 고개를 들었어요.','write']));
    } else if (fresh(key)) {
      (age<70 ? focus : other).push(pair(key,'꿈',when+'살의 장래희망 칸',
        '그때 남긴 답은 ‘'+subject+'’. 지금 나이라면 어떻게 시작할까요?',
        fit ? [activity,'참가 신청서에서 가장 오래 망설인 건 나이 칸이었어요. 적고 나니 마음이 가벼웠어요.','learn']
            : [subject+' 온라인 수업 청강하기','집에서 듣는 수업에 내 질문이 첫 번째로 소개됐어요.','calm'],
        [home,'그때의 내가 지금의 나를 보면 틀림없이 따라 해 보고 싶어 할 거예요.','art']));
    }
  }

  function episode(id, minimum, met, title, detail, a,b) {
    const key = 'later-memory-'+id;
    if (!met || age<minimum || !fresh(key)) return;
    const collection = age>=80 ? minimum>=80 : age>=70 ? minimum>=70 : minimum<70;
    (collection ? focus : other).push(pair(key,'기억',title,detail,a,b));
  }
  const saw = key => chosen.has(key);
  const daon = path.people?.daon?.deceasedAt == null;
  const partner = path.romance;
  const alive = partner && partner.deceasedAt==null;
  const adult = path.children?.some(b=>age-b>=19);
  const grand = path.children?.some(b=>age-b>=40);
  const teaching = life.history?.find(h=>h.choiceId?.startsWith('guide-'));
  const record = life.history?.find(h=>h.achievement);

  episode('promise',80,daon && saw('reunion'),'세 번째 별표','다온이 서른일곱 살에 지켰던 약속을 기억하냐고 물어요.',
    ['지도에 오늘의 별표 그려 다온에게 보내기','금세 도착한 사진에는 별 옆에 작은 달이 그려져 있었어요.','art'],
    ['다온과 다음 약속은 내일로 잡기','“이제 스무 해씩 기다리기는 좀 길잖아.” 둘이 한참 웃었어요.','share']);
  episode('missed',72,daon && saw('map') && !saw('reunion'),'지도에 적힌 이름','열일곱 살 지도를 펼치니 오래전 적어 둔 둘의 약속이 보여요.',
    ['다온에게 느지막이 약속 날짜 물어보기','“정말 늦었지? 이번 주는 어때?” 지도를 다시 접어 주머니에 넣었어요.','share'],
    ['옛 지도의 빈 곳에 지금 주소 적기','주소를 적고 나니 나무까지 얼마나 걸리는지 궁금해졌어요.','write']);
  episode('tree',80,!daon && saw('desk'),'운동장 구석의 나무','다온이 별을 그리던 여덟 살 지도가 남아 있어요.',
    ['옛 지도에 다온의 별자리 덧그리기','연필을 뗀 뒤에도 그 애가 별을 그리던 손이 보이는 듯했어요.','art'],
    ['다온의 별표 사연을 학교에 들려주기','올해 아이들이 그린 지도에도 큰 별 하나가 찍혔대요.','share']);
  episode('buddy',68,daon && saw('desk') && !saw('map'),'이어 그리는 비밀 지도','운동장 말고 어디를 더 좋아했을까요?',
    ['다온에게 여덟 살 때 숨던 곳 묻기','내가 가장 자주 찾던 곳 바로 뒤였대요.','share'],
    ['비밀 지도에 좋아했던 냄새 적기','나무껍질과 급식실 냄새를 쓰자 교실까지 떠올랐어요.','calm']);
  episode('missed-call',72,saw('away-team') && !saw('repair'),'출장 날의 부재중 전화','마흔세 살, 새 팀을 맡았던 날의 약속이 떠올라요.',
    ['출장 전날의 나에게 충고 한 줄 쓰기','바빴다는 말 앞에 미안했다는 말을 먼저 놓았어요.','write'],
    ['후배와 약속을 지키는 출장 계획 짜기','혼자 다 맡으려 했던 그때의 나와 달리 후배는 일부터 나눴어요.','share']);
  episode('answer',80,saw('repair'),'다시 잡았던 약속','마흔일곱 살에 들었던 “그날은 서운했어”가 떠올라요.',
    ['서운함을 말해 준 날의 기억 남기기','듣기 힘들었던 그 한마디 덕에 내게도 할 말이 생겼다는 걸 적었어요.','write'],
    ['늦은 사과를 고민하는 사람의 말벗 되기','다 듣고 나서야 나도 뒤늦게 사과해 봤다고 말했어요.','share']);
  episode('calendar',70,saw('kept-promise'),'비워 둔 달력 한 칸','마흔세 살의 ‘'+chosen.get('kept-promise')?.title+'’ 이야기가 떠올라요.',
    ['지켜 낸 약속들을 달력에 표시하기','별일 없다고 생각했던 날에도 조그만 표시가 가득했어요.','art'],
    ['가장 바쁜 이웃의 일 하루 나눠 맡기','평일 저녁을 온전히 비웠다는 소식이 들렸어요.','share']);
  episode('second-team',61,saw('return-team') && fit,'함께 일할 두 번째 기회','마흔일곱 살에 다시 함께한 동료들이 작은 일거리를 보내 왔어요.',
    ['주 이틀만 모이는 팀 꾸리기','각자 아끼는 요일을 빼니 딱 이틀이 남았어요.','earn'],
    ['팀을 맡고 싶은 새 사람 찾아 주기','먼저 일정을 물어보는 사람이 있어서 기꺼이 소개했어요.','share']);
  episode('partner',70,alive,'처음 만난 날의 질문','지금의 '+partner?.name+' 님에게 꼭 물어보고 싶은 것이 있어요.',
    ['그때 처음 눈에 띈 내 모습 물어보기','나도 잊은 습관을 정확히 짚는 바람에 얼굴이 달아올랐어요.','share'],
    ['처음 만났던 두 사람을 그림으로 그리기','그림 속 둘의 표정이 꼭 서로 바뀌었다며 웃었어요.','art']);
  episode('two-clocks',80,alive && path.married!=null,'서로 다른 기상 시간','하루 중 각자 가장 좋은 시간을 이야기해요.',
    ['먼저 일어난 사람이 아침 쪽지 쓰기','내일 아침을 위해 전날 밤부터 할 말을 생각했어요.','write'],
    ['하루 한 번 조용한 차 시간 정하기','같은 방에서 말없이 차를 마시는 일이 편해졌어요.','calm']);
  episode('absence',70,partner?.deceasedAt!=null,'둘이 듣던 생활 소리',partner?.name+' 님이 떠난 뒤 집 안의 소리가 다르게 들려요.',
    ['그리운 목소리의 말버릇 적어 두기','글씨를 읽는 동안 너무나 익숙한 억양이 떠올랐어요.','write'],
    ['나와 비슷한 시간을 보내는 이웃과 차 마시기','한참 말없이 앉아 있다가 차가 식었다는 말에 같이 웃었어요.','share']);
  episode('grown',70,adult,'이젠 아이가 내 선생님','아이에게서 무엇을 배우고 싶냐는 연락이 왔어요.',
    ['아이의 요즘 관심사로 하루 수업 듣기','설명하는 표정이 처음 신발 끈을 혼자 맸을 때처럼 뿌듯해 보였어요.','learn'],
    ['어른이 된 아이와 서로의 하루 바꾸어 보기','각자의 하루에 잠을 줄여서라도 하고 싶은 일이 있었어요.','share']);
  episode('together',80,grand,'어느새 마흔이 된 아이','아이가 자기 나이 때 나는 어떤 사람이었냐고 물어요.',
    ['나도 부모가 처음이었던 이야기 꺼내기','능숙한 척하느라 얼마나 바빴는지 말하니 아이가 웃었어요.','share'],
    ['아이의 지금 나이 때 내 모습 그려 주기','두 얼굴을 나란히 놓으니 눈썹을 올리는 버릇까지 닮았어요.','art']);
  episode('solo',71,!adult && !alive,'한 사람을 위한 식탁','가끔은 나를 위해 가장 좋은 그릇을 꺼내 보고 싶어요.',
    ['나에게 대접할 계절 밥상 차리기','좋아하는 반찬만 담으니 생각보다 큰 쟁반이 필요했어요.','calm'],
    ['각자 한 접시만 가져오는 저녁 열기','모두 자기 몫만 준비했는데 맛볼 음식이 열 가지였어요.','share']);
  episode('turn',65,teaching,'후배의 다음 질문',teaching?.decisionAge+'살에 만난 유진이 이제 후배를 맡았대요.',
    ['유진에게 모르는 건 모른다고 말해 보기','가르치는 사람이 다 알아야 하는 줄 알았다며 유진이 안도했어요.','share'],
    ['유진과 실패를 설명하는 수업 짜기','지우고 싶었던 실수가 가장 도움이 되는 사례가 됐어요.','learn']);
  episode('medal',80,record,'기록 뒤의 하루',record?.decisionAge+'살에 남긴 ‘'+record?.achievement+'’. 기억하고 싶은 장면이 하나 더 있어요.',
    ['성과를 남긴 날의 저녁 풍경 써 보기','그날의 영광보다 의외로 일상적인 것들이 먼저 떠올랐어요.','write'],
    ['성과보다 그때 배운 일을 들려주기','결과보다 중간에 그만두고 싶진 않았냐는 질문이 많았어요.','share']);
  episode('chalk',75,saw('talent-back-to-class'),'제자에게 배웠던 한 판','내가 했던 말을 그대로 들려준 제자가 생각나요.',
    ['제자에게 아직도 첫 판은 진다고 고백하기','“저도 첫 판은 꼭 져요.” 그날 아이처럼 웃는 답장이 왔어요.','share'],
    ['틀린 답에서 시작하는 마지막 문제 내기','어느 답을 골라도 다른 이야기가 시작되도록 만들었어요.','mend']);
  episode('books',68,saw('class-books'),'교실의 작은 책장','교실에 책을 한 권씩 꽂았던 날이 생각나요.',
    ['책장을 만들던 마음으로 거리 문고 세우기','밤새 누군가 첫 권을 빌리고 다른 책을 꽂아 두었어요.','mend'],
    ['교실에 꽂고 싶은 책을 다시 골라 보기','이제야 첫 권으로 권하고 싶은 그림책을 찾았어요.','learn']);
  episode('outside',60,path.school==='outside' && !path.degree,'나만의 시간표','학교 밖에서 시간을 보내던 때와 달리 지금은 원하는 과목을 직접 고를 수 있어요.',
    ['평생교육원 첫 학기 등록하기','출석부를 넘기던 손이 내 이름에서 멈췄어요. 큰 소리로 대답했어요.','learn'],
    ['공부하고 싶던 세 과목 독학하기','진도표에 날짜 대신 오늘의 질문을 적었어요.','write']);
  episode('campus',73,!!path.degree,'오랜만의 강의실','학위를 마치던 날의 강의실이 궁금해졌어요.',
    ['후배들과 같은 전공의 새 교재 비교하기','그때는 답이 없었던 문제가 이제 첫 장에 실려 있었어요.','learn'],
    ['졸업하던 날의 나에게 엽서 보내기','그토록 걱정한 일 중에 기억도 안 나는 일이 있었어요.','calm']);
  episode('returning',62,path.recoveredAt!=null && fit,'다시 움직일 수 있는 날','몸을 회복한 뒤에 먼저 해 보고 싶었던 일을 떠올려요.',
    ['회복한 날을 기념해 짧은 소풍 떠나기','도착한 곳보다 내 발로 다시 걸었다는 게 좋았어요.','field'],
    ['회복을 기다리는 사람의 사연 듣기','괜찮아질 거라는 말 대신 오늘 무슨 얘기를 나누면 좋을지 물었어요.','share']);
  episode('window',60,!fit,'창가 한 자리에 찾아온 봄','먼 길을 나서기 어려운 때예요. 방에서 계절을 맞아 봐요.',
    ['창틀 안에 들어오는 계절만 그리기','같은 구도로 그렸는데도 매일 조금씩 다른 그림이 나왔어요.','art'],
    ['창가 의자를 가장 편한 높이로 맞추기','하루에 잠깐씩이라도 햇빛에 얼굴을 맡겼어요.','calm']);
  episode('energy',72,!fit,'내 속도에 맞는 모임','활동을 짧게 나누면 오랜 이웃과도 시간을 보낼 수 있어요.',
    ['십 분씩 번갈아 이야기하는 전화 모임 열기','통화가 끝나자마자 다음 주에 할 이야기가 떠올랐어요.','share'],
    ['쉬는 시간에도 들을 수 있는 모임 녹음 부탁하기','몇 번이나 멈춰 가며 들었지만 웃음소리는 한 번에 알아들었어요.','calm']);
  episode('home',78,!!path.home,'오래 두고 살 물건',path.home?.at+'살에 짐을 옮기던 날과 지금의 방을 비교해요.',
    ['이삿날부터 남은 물건의 내력 기록하기','버릴까 망설이던 물건에 제일 긴 이야기가 붙었어요.','write'],
    ['아끼는 물건을 손 닿는 높이로 옮기기','제일 좋은 자리에 자주 쓰는 물건이 놓였어요.','calm']);
  episode('changer',65,Object.values(path.workYears??{}).filter(n=>n>0).length>1,'여러 이름으로 불린 날들','한 가지 직함만으로는 내 일을 다 설명할 수 없어요.',
    ['일자리가 바뀔 때마다 배운 것 연결하기','첫 일터의 사소한 버릇 하나가 다음 일터에서 도움이 됐어요.','learn'],
    ['직함 없는 내 명함을 직접 꾸미기','이름 밑에 지금 가장 하고 싶은 일을 써넣었어요.','art']);
  episode('new',63,fit && !life.career,'동네 작업실 모집 공고','경력을 묻지 않고 시간을 나눌 일손을 구하고 있어요.',
    ['새로 온 사람과 공동 작업대 맡기','둘 다 처음이라 도구 이름부터 함께 배웠어요.','earn'],
    ['작업실 창문에 계절 장식 달기','장식을 보고 멈춰 선 사람이 작업실 문도 열었어요.','art']);
  episode('music',81,saw('little-song'),'말보다 먼저 따라 부른 노래','어릴 때 가족이 따라 부른 멜로디가 떠올랐어요.',
    ['그때 부른 노래에 지금의 가사 붙이기','몇 음 안 되는 곡이라 한평생을 넣기가 참 어려웠어요.','art'],
    ['익숙한 멜로디를 자장가로 녹음하기','마지막 음을 길게 부르다가 나부터 잠이 왔어요.','calm']);
  episode('school',83,saw('first-desk'),'책상 모서리에 적힌 이름','다온이 내 이름까지 써 준 학교 첫날의 책상이 떠올라요.',
    ['이름 두 개를 그 시절 글씨로 적기','작은 칸에 둘의 이름을 써 보니 의자가 딱 붙어 있던 생각이 났어요.','art'],
    ['새로 입학할 아이를 위해 이름표 접기','먼저 이름을 불러 줄 친구가 있기를 바라며 정성껏 접었어요.','share']);
  episode('quiet',82,true,'잊기 싫은 평범한 날','오늘 아침의 일도 먼 훗날에는 오래전 이야기가 되겠지요.',
    ['오늘 아침을 분 단위로 기억해 보기','물을 마시고 컵을 씻고 나서야 창을 열었다는 걸 적었어요.','write'],
    ['평소 가장 좋아하는 자리에서 해 넘어가기 기다리기','아무도 재촉하지 않는 저녁이 천천히 지나갔어요.','calm']);
}

function familyScenes(life,parent,first,{fresh,prior,choose}) {
  const {age} = life;
  const source = parent.generation+'대';
  const {job,hobby,event,project,response} = parent;
  const deck = [];
  const jobKey = job && 'legacy-job-'+job.id;
  const i = hobby && Object.keys(pastimes).indexOf(hobby.name);
  const hobbyKey = 'legacy-hobby-'+i;
  const opened = prior('legacy-note');
  const read = job && prior(jobKey);
  const played = hobby && prior(hobbyKey);
  const early = age<19;
  const owner = first && first.generation+'대';
  const memory = first?.response ?? first?.project ?? first?.event;
  const onMyOwn = event?.title ?? project?.title ?? hobby?.title ?? job?.title;

  if (first && memory && age>=16 && fresh('legacy-two') && (response || event || project)) {
    const latest = response ?? project ?? event;
    return pair('legacy-two','세대','두 세대의 손글씨',
      owner+'의 ‘'+memory.title+'’ 옆에 '+source+'의 ‘'+latest.title+'’ 기록이 있어요.',
      ['세 사람의 글씨를 한 장에 남기기','마지막 줄에 내 이름과 지금 나이를 넣으니 기록 한 장이 꽉 찼어요.','write'],
      ['두 세대가 나눈 상상의 대화 그리기','두 사람의 기록을 읽고 생긴 질문을 내 말풍선에 넣었어요.','art']);
  }
  const two = prior('legacy-two');
  if (first && two && age>=30 && fresh('legacy-show')) {
    return pair('legacy-show','세대','세 번째 사람이 꺼낸 기억',
      two.decisionAge+'살에 고른 ‘'+two.title+'’. 다음 세대가 읽을 장을 한 장 더 남길까요?',
      ['세 세대의 시간을 잇는 작은 전시 열기','같은 집안에서도 이렇게 다르게 살 수 있냐고 누군가 물었어요.','share'],
      ['다음 사람이 직접 채울 질문 봉투 만들기','옛날 어른들이 내게 묻지 못한 질문도 한 장 넣었어요.','write']);
  }
  if (job && trades[job.id] && fresh(jobKey)) {
    const own = trades[job.id][5];
    deck.push(pair(jobKey,'유품',source+'의 '+job.title,
      job.detail+' 지금이라면 이 경험으로 뭘 해 볼까요?',
      [job.title+'에 담긴 일 배워 보기',job.line,'learn',job.skill,'물건을 보며 '+CAREERS[job.career].title+'의 하루를 짐작해 봐요.'],
      [own,'내가 고른 방식으로 해 보니 옛 일에서 새로운 재미를 찾았어요.','art',null,'앞 세대의 경험에서 아이디어만 빌려요.']));
  }
  if (hobby && pastimes[hobby.name] && fresh(hobbyKey)) {
    const [item,,,own] = pastimes[hobby.name];
    deck.push(pair(hobbyKey,hobby.name,'상자에서 나온 '+item,
      source+'의 '+hobby.start+'살부터 이어진 '+hobby.name+' 기록에 ‘'+hobby.title+'’ 이야기가 있어요.',
      [own,'물려받은 '+hobby.name+' 기록 뒤에 내가 직접 해 본 일도 덧붙였어요.','art'],
      [item+' 보존할 작은 함 만들기','다음에 열어 볼 사람을 위해 '+source+'의 사연까지 함께 담았어요.','mend']));
  }
  if (early && deck.length) return choose(deck);
  if (age>=19 && job && read && fresh('legacy-apprentice')) {
    const same = life.career===job.career;
    const learnt = read.choiceId.endsWith('-a');
    return pair('legacy-apprentice','진로',job.title+'의 다음 주인',
      read.decisionAge+'살의 ‘'+read.title+'’. '+(same?'어느새 그때의 그 직업을 갖게 됐어요.':'지금 하는 일과 연결해 볼까요?'),
      same ? ['같은 직업의 두 세대 일과 비교하기','같은 직함을 달고 이렇게 다른 하루를 보냈다는 게 신기했어요.','learn',job.skill]
           : learnt ? ['물려받은 일의 현장 체험 신청하기','해가 저물자 일을 마친 뒤의 피곤함과 뿌듯함을 처음 알았어요.','field',job.skill]
                    : ['내 방식으로 시작한 일을 동네에 소개하기','옛 이야기를 알아본 이웃이 내 시도에도 손을 보탰어요.','share'],
      [job.title+'에서 떠오른 내 꿈 적어 보기','남이 이룬 일을 이어갈지 고민하다 내가 하고 싶은 일부터 적었어요.','write']);
  }
  if (hobby && played && age>=25 && fresh('legacy-session')) {
    const tried = played.choiceId.endsWith('-a');
    return pair('legacy-session','유품',hobby.name+' 모임의 초대장',
      played.decisionAge+'살에 고른 ‘'+played.title+'’. '+(tried?'내가 해 본 일에 대해 듣고 싶대요.':'내가 간직한 물건을 보고 싶대요.'),
      [hobby.name+' 모임에서 두 세대 이야기 들려주기','처음에 들고 간 상자가 돌아올 때는 새 사연들로 무거워졌어요.','share'],
      [hobby.name+' 초대장에 나만의 답장 그리기','문장이 잘 떠오르지 않아서 물건을 보며 그림으로 답했어요.','art']);
  }
  if (age>=27 && project && fresh('legacy-elder')) {
    deck.push(pair('legacy-elder','유산',source+'의 두 번째 인생',
      project.age+'살에 ‘'+project.title+'’ 선택을 했다는 기록이 남아 있어요.',
      ['앞 세대가 새 일에 나선 나이를 달력에 적기','그 나이가 된 내 모습이 처음으로 구체적으로 그려졌어요.','write'],
      ['오래전에 미룬 내 관심사 하루 체험하기','언젠가 해 보겠다고 말만 하던 일을 오늘 조금이나마 해냈어요.','field']));
  }
  if (age>=35 && response && fresh('legacy-inbox')) {
    deck.push(pair('legacy-inbox','세대','먼저 상자를 열었던 사람',
      source+'도 나처럼 앞 세대의 기억을 만났어요. 그때 선택은 ‘'+response.title+'’였대요.',
      ['앞 세대의 선택이 바꾼 내 하루 써 보기','내가 읽던 기록도 누군가 고르고 남긴 것이었어요.','write'],
      ['지난 두 세대의 물건을 함께 보관하기','두 상자 크기를 재고 사이에 내 몫의 빈칸을 뒀어요.','mend']));
  }
  if (onMyOwn && fresh('legacy-note')) {
    deck.push(pair('legacy-note','기록',source+'의 한 장면','‘'+onMyOwn+'’ 기록 끝에 글을 더 쓸 여백이 있어요.',
      ['앞 세대와 같은 상황이라면 고를 답 쓰기','고민한 시간이 길어질수록 그날의 망설임을 조금 더 이해했어요.','write'],
      ['옛 기록에 어울리는 나만의 표지 그리기','조금도 닮지 않은 두 시대가 같은 그림 안에 놓였어요.','art']));
  }
  if (age>=55 && opened && fresh('legacy-hide')) {
    deck.push(pair('legacy-hide','유산','다시 닫는 기록 상자',opened.decisionAge+'살 때 덧붙인 ‘'+opened.title+'’ 기록을 다시 봐요.',
      ['마지막에 남길 물건 한 가지 골라 보기','내가 가장 많이 만진 물건에 가장 긴 이야기가 붙어 있었어요.','calm'],
      ['내가 망설였던 날의 선택지 남기기','다른 답을 골라도 괜찮다고 밑에 작게 적어 두었어요.','share']));
  }
  return choose(deck);
}
