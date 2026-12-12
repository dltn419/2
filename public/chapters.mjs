import { seniorEvents } from './senior-events.mjs';
import { adultEvents } from './adult-events.mjs';
import { invitations, pauses } from './weekends.mjs';
import { eligible, context, ranked, signature, theme } from './variety.mjs';
import { CAREERS, OPPORTUNITIES, STORIES, pick } from './content.mjs';

// Reuse existing rewards, costs and habit rules. Each option has its own story ID.
const rewards = Object.fromEntries(STORIES.flat().flatMap(s => s.choices.map(c => [c.id, c])));
const events = [];
function chapter(id, title, detail, a, b, requires = '') {
  events.push({id, title, detail, a, b, requires: requires.split(' ').filter(Boolean)});
}

// A choice can unlock a different scene several birthdays later.
chapter('radio', '마을 방송 첫날', '마이크 앞에 앉았는데 대본이 하얗게 비어 있어요.',
  ['memoir','첫사랑 사연 읽기','보낸 사람의 이름은 비밀로 해요.'],
  ['mentor','시장 상인 초대하기','새벽 시장의 소리를 들려줘요.']);
chapter('reply', '라디오에 도착한 답장', '방송을 들은 사람이 사연 속 주인공이 자기 같대요.',
  ['letter','답장 대신 노래 고르기','두 사람이 좋아했던 옛 노래를 찾아요.'],
  ['listen','두 번째 사연 받기','상대가 기억하는 그날을 들어 봐요.'], 'radio-a');
chapter('dawn', '새벽 다섯 시의 시장', '방송에 나왔던 상인이 새벽 장사를 같이 해 보자고 해요.',
  ['market','과일 경매 돕기','손짓을 따라 하며 가격표를 써요.'],
  ['photo','시장 소리로 퀴즈 만들기','수레 소리와 칼질 소리를 녹음해요.'], 'radio-b');
chapter('train', '종점까지 가는 표', '이번 달을 끝으로 작은 역이 문을 닫아요.',
  ['rail','마지막 열차에 오르기','창밖으로 사라지는 역마다 사진을 찍어요.'],
  ['letter','역무원에게 편지 쓰기','늘 웃으며 표를 받아 줘서 고마웠다고 써요.']);
chapter('station', '기다리는 사람이 없는 역', '폐역을 새로 꾸민대요. 그날 찍은 사진이 필요하대요.',
  ['legacy','대합실에 사진 걸기','기차 창문 높이에 맞춰 사진을 걸어요.'],
  ['mentor','옛 노선 안내하기','사라진 역 이름을 아이들과 함께 불러요.'], 'train-a');
chapter('seed', '우편함 속 씨앗', '봉투에는 “무슨 꽃일까요?”라고만 적혀 있어요.',
  ['garden','화분에 심어 보기','싹이 트면 잎 모양부터 살펴봐요.'],
  ['listen','꽃집에 물어보기','돋보기로 씨앗 무늬를 같이 살펴봐요.']);
chapter('sprouts', '담장을 넘은 호박', '키우던 덩굴에 커다란 호박이 열렸어요. 반은 옆집 마당에 걸쳐 있어요.',
  ['welcome','두 집이 함께 호박전 부치기','옆집에서 밀가루를 가져왔어요.'],
  ['mentor','동네에 씨앗 나누기','내년에도 심을 수 있게 봉투에 담아요.'], 'seed-a');
chapter('harvest', '우리 골목 호박 대회', '나눠 준 씨앗이 자라서 온 골목이 호박밭이 됐어요.',
  ['photo','가장 별난 모양 뽑기','오리처럼 생긴 호박에 왕관을 씌워요.'],
  ['market','호박죽 가게 열기','한 그릇씩 팔아 재료비를 마련해요.'], 'sprouts-b');
chapter('bike', '창고에서 나온 자전거', '한쪽 바퀴가 찌그러졌지만 종소리는 아직 맑아요.',
  ['craft','부품을 손봐서 팔기','새 주인을 찾아 줄 만큼 깨끗이 닦아요.'],
  ['letter','바퀴로 풍경 만들기','바람이 불면 작은 종이 울리게 해요.']);
chapter('wind', '바람이 연주하는 골목', '이웃들이 우리 집 풍경 소리를 듣고 찾아왔어요.',
  ['legacy','바람 음악회 열기','유리병과 나뭇조각으로 음을 맞춰요.'],
  ['listen','이웃의 소리 모으기','저마다 좋아하는 소리를 한 가지씩 들어요.'], 'bike-b');
chapter('library', '도서관의 빈 방', '작은 방 하나를 한 달 동안 마음대로 쓸 수 있대요.',
  ['mentor','어린이 탐정단 꾸리기','책 속 단서를 모아 사건을 풀어요.'],
  ['photo','한 쪽짜리 신문 만들기','동네의 재밌는 소식을 골라 실어요.']);
chapter('detective', '사라진 도서관 도장', '탐정단이 첫 사건을 맡았어요. 마지막 단서는 고양이 발자국이에요.',
  ['walk','발자국 따라가기','책장 뒤에 숨은 고양이 집을 찾아요.'],
  ['listen','목격자에게 물어보기','사서 선생님이 본 것을 그림으로 남겨요.'], 'library-a');
chapter('press', '신문에 난 오타', '지난 호에 쓴 가게 이름이 틀렸다는 전화가 왔어요.',
  ['mentor','정정 기사 싣기','가게 주인과 함께 새 기사를 써요.'],
  ['market','교정 도우미로 일하기','작은 인쇄소에서 틀린 글자를 찾아요.'], 'library-b');
chapter('stars', '불이 꺼진 마을', '정전이 되자 평소에 안 보이던 별이 쏟아져요.',
  ['letter','새 별자리 그리기','별을 이어 우리 집 모양을 만들어요.'],
  ['listen','이웃과 별똥별 세기','서로 다른 하늘을 맡아 관찰해요.']);
chapter('sky', '내 이름이 붙은 별자리', '아이들이 내가 그린 별자리를 과학관에 보냈대요.',
  ['memoir','별자리 전설 지어내기','왜 저 모양이 됐는지 이야기해요.'],
  ['lecture','천체 망원경 배우기','과학관 야간 관측 수업에 참여해요.'], 'stars-a');
chapter('street', '골목길 이름 공모전', '우리 동네 작은 길에 처음으로 이름이 생겨요.',
  ['photo','간판 글씨 디자인하기','동네를 상징하는 꽃을 글자에 넣어요.'],
  ['mentor','옛 지명 되살리기','오래 산 사람들에게 길 이름을 물어봐요.']);
chapter('stage', '주인공이 빠진 연극', '공연을 하루 앞두고 주연 배우가 목이 쉬었어요.',
  ['legacy','대역으로 무대에 서기','대사를 손바닥에 적고 용기를 내요.'],
  ['letter','무언극으로 바꾸기','말없이 몸짓만으로 웃음을 줘요.']);
chapter('mask', '말 없는 연극의 초대장', '우리 무언극을 다른 지역에서도 보고 싶대요.',
  ['rail','극단과 순회공연 떠나기','기차 안에서 새 몸짓을 연습해요.'],
  ['mentor','몸짓 수업 열기','아이들과 표정만으로 감정을 맞혀요.'], 'stage-b');
chapter('lake', '저수지에 온 철새', '새 한 마리에 작은 표식이 달려 있어요.',
  ['photo','새의 생김새 그리기','깃털 색과 부리 모양을 기록해요.'],
  ['walk','관찰대에 함께 오르기','친구와 번갈아 망원경을 들여다봐요.']);
chapter('pottery', '금이 간 찻잔', '아끼던 잔에 실금이 갔어요. 그대로 버리기는 아쉬워요.',
  ['garden','다육식물 심기','잔을 작은 화분으로 바꿔 매일 돌봐요.'],
  ['lecture','도예 공방에 등록하기','내 손에 꼭 맞는 찻잔을 직접 빚어요.']);
chapter('clay', '가마를 여는 날', '내가 빚은 잔과 친구의 잔이 불 속에서 붙어 버렸어요.',
  ['legacy','쌍둥이 찻잔으로 출품하기','둘이 함께 작품 이름을 지어요.'],
  ['listen','실패작 모임 만들기','다른 사람들의 엉뚱한 실수도 들어요.'], 'pottery-b');
chapter('choir', '박자가 다른 합창단', '옆 사람과 자꾸 다른 곳에서 노래가 끝나요.',
  ['mentor','손짓으로 지휘하기','서로 눈을 맞추고 마지막 음을 맞춰요.'],
  ['relearn','합창 수업 받기','세 해 동안 호흡과 발성을 연습해요.']);
chapter('recipe', '지워진 조리법', '옛 공책에 재료는 적혀 있는데 분량이 빠졌어요.',
  ['listen','옛 단골에게 맛 묻기','그 시절 국물 맛을 같이 떠올려요.'],
  ['craft','시식용 도시락 팔기','다른 양념으로 두 가지 맛을 만들어요.']);
chapter('dog', '나를 기다리는 강아지', '보호소에서 내가 오면 꼬리를 흔드는 강아지가 생겼어요.',
  ['routine','정기 돌봄 맡기','도구를 준비하고 꾸준히 함께 뛰어요.'],
  ['letter','입양 소개 만화 그리기','강아지의 재주를 네 칸에 담아요.']);
chapter('postcard', '강아지가 보낸 엽서', '내 만화를 보고 강아지를 입양한 가족이 근황을 보내 왔어요.',
  ['visit','새 가족 만나러 가기','강아지가 나를 기억할지 궁금해요.'],
  ['photo','다음 입양 만화 그리기','이번에는 겁 많은 고양이가 주인공이에요.'], 'dog-b');
chapter('kite', '연날리기 결승전', '옆 팀의 연줄이 끊어졌어요. 곧 심사가 시작돼요.',
  ['mentor','내 연줄 나눠 주기','두 팀이 나란히 출발할 수 있게 해요.'],
  ['legacy','내 연에 꼬리 더 달기','바람을 잘 타도록 무게를 맞춰요.']);
chapter('bus', '마지막 버스가 떠난 뒤', '정류장에 처음 보는 여행객이 혼자 남았어요.',
  ['listen','여행 이야기 듣기','다음 차를 기다리며 낯선 나라 이야기를 들어요.'],
  ['photo','환승 지도 그려 주기','길 찾기 어려운 갈림길을 표시해요.']);
chapter('ocean', '바닷가의 유리 조각', '파도에 닳아 보석처럼 반짝이는 유리가 가득해요.',
  ['craft','유리 목걸이 만들어 팔기','색을 맞춰 끈에 꿰어요.'],
  ['walk','해변 청소에 참여하기','이웃과 함께 모래밭을 깨끗하게 만들어요.']);
chapter('drum', '축제의 첫 북소리', '첫 순서를 맡아 달라는 부탁을 받았어요.',
  ['legacy','큰북으로 시작 알리기','세 번 힘껏 두드려 모두를 불러요.'],
  ['mentor','어린이 행진단 이끌기','아이들이 맞춰 오도록 박자를 세요.']);
chapter('snow', '눈 내린 운동장', '밤새 새하얀 운동장에 아무도 발을 딛지 않았어요.',
  ['letter','눈밭에 큰 그림 남기기','한 발씩 디뎌 커다란 새를 그려요.'],
  ['welcome','눈 치운 이웃에게 차 대접하기','따뜻한 유자차를 끓여 가져가요.']);
chapter('game', '규칙을 잃어버린 보드게임', '말과 주사위는 있는데 설명서가 없어요.',
  ['photo','새 규칙 발명하기','주사위가 1이면 뒤로 가게 해 봐요.'],
  ['listen','각자 아는 놀이 섞어 보기','윷놀이와 땅따먹기를 합쳐요.']);
chapter('clock', '멈춘 시계탑', '마을 시계가 11시 59분에서 멈췄어요.',
  ['lecture','시계 수리 수업 듣기','톱니바퀴가 맞물리는 원리를 배워요.'],
  ['mentor','낮 열두 시에 종 울리기','수리가 끝날 때까지 이웃과 번갈아 맡아요.']);
chapter('song', '제목을 모르는 노래', '어릴 때 듣던 멜로디 한 소절만 생각나요.',
  ['memoir','라디오에 직접 불러 보내기','기억나는 부분만 흥얼거려요.'],
  ['listen','친구들과 뒷부분 찾기','각자 기억하는 가사를 모아 봐요.']);
chapter('flag', '마을 운동회의 꼴찌 팀', '작년에 한 경기도 못 이긴 팀이 나를 불렀어요.',
  ['walk','짝꿍과 두 발 묶고 연습하기','한쪽씩 발을 맞춰 결승선까지 가요.'],
  ['letter','응원 깃발 만들기','팀원 얼굴을 하나씩 그려 넣어요.']);
chapter('boat', '종이배를 띄우는 날', '개울 너머 친구에게 작은 쪽지를 보내려고 해요.',
  ['photo','가라앉지 않는 배 접기','바닥을 넓게 접어 균형을 잡아요.'],
  ['mentor','친구와 징검다리 놓기','발 디딜 곳을 함께 골라요.']);
chapter('fruit', '감나무가 풍년인 해', '가지가 휘어질 만큼 감이 많이 열렸어요.',
  ['market','곶감 꾸러미 팔기','껍질을 깎아 바람에 말려요.'],
  ['letter','감물로 손수건 물들이기','나뭇잎 무늬를 살려 햇볕에 말려요.']);
chapter('puzzle', '마지막 한 조각', '천 조각짜리 퍼즐에서 딱 한 조각이 모자라요.',
  ['photo','빈 곳에 내 얼굴 그리기','풍경 속에 나를 살짝 넣어요.'],
  ['listen','조각을 빌려 준 사람 찾기','퍼즐이 거쳐 온 집들을 알아봐요.']);
chapter('child', '다 큰 아이의 부탁', '자녀가 어릴 때 함께한 일을 하나만 들려 달래요.',
  ['memoir','첫 등교 날 재연하기','커다란 가방을 메고 현관 앞에 서요.'],
  ['photo','성장 사진으로 달력 만들기','비슷한 표정의 사진을 나란히 붙여요.'], 'have-child');
chapter('couple', '결혼식 사진 속 두 사람', '배우자가 그날 찍은 사진을 똑같이 찍어 보자고 해요.',
  ['visit','결혼식 장소 다시 찾기','두 사람이 서 있던 자리를 찾아봐요.'],
  ['letter','집에서 결혼사진 따라 찍기','커튼과 꽃으로 배경을 꾸며요.'], 'marry');
chapter('mural', '페인트 밑의 내 이름', '예전에 그린 골목 벽화가 공사로 사라진대요.',
  ['legacy','벽화 한 조각 보존하기','그림이 남은 벽돌을 마을에 전시해요.'],
  ['mentor','새 벽을 아이들에게 맡기기','처음 붓을 잡았을 때를 들려줘요.'], 'mural plant-a');
chapter('trip', '낡은 기차표의 날짜', '여행 때 만난 친구가 같은 날짜에 만나자고 해요.',
  ['rail','둘이 다녀온 길 다시 가기','그때 묵은 여관이 아직 있을까요?'],
  ['photo','두 시절의 지도 겹쳐 보기','사라진 가게에 별표를 그려요.'], 'trip rail map-a');
chapter('pupil', '돌아온 수강생', '내게 배웠던 사람이 이번엔 선생님이 되어 왔어요.',
  ['listen','첫 수업 맨 앞에 앉기','공책을 펴고 배울 준비를 해요.'],
  ['teach','함께 주말 교실 열기','서로 잘하는 일을 나눠 가르쳐요.'], 'teach mentor wisdom');
chapter('album', '사진 뒷면의 주소', '정리해 둔 사진 속 집에서 답장이 왔어요.',
  ['visit','사진 속 집 찾아가기','지금 그곳에 사는 사람을 만나요.'],
  ['letter','옛 골목을 그려 보내기','그 시절 가게 간판까지 그려요.'], 'photo sort');
chapter('letter', '미래에서 온 답장', '어린 나에게 썼던 편지를 오늘 다시 꺼냈어요.',
  ['memoir','어린 내 목소리로 답하기','그때 자주 쓰던 말투를 흉내 내요.'],
  ['mentor','동네 아이들과 편지 묻기','다시 열어 볼 날짜를 함께 정해요.'], 'memory-note');

chapter('school-books', '책장 안에 끼어 있던 쪽지', '옛 제자가 그때 읽은 책의 작가가 되어 돌아왔어요.',
  ['mentor','졸업생과 작가 수업 열기','제자에게 첫 독자가 되어 준 이야기를 들려줘요.'],
  ['photo','첫 책에 추천사 쓰기','교실에서 가장 많이 읽던 책을 떠올려요.'], 'work-story-class-festival work-story-class-reading');
chapter('school-team', '선생님, 이번엔 저희가 가르칠게요', '옛 제자들이 나를 위해 수업을 준비했어요.',
  ['listen','교실 맨 앞줄에 앉기','졸업생이 낸 첫 문제를 풀어 봐요.'],
  ['letter','빨간 펜으로 칭찬 적기','제자의 수업안에 응원 문구를 남겨요.'], 'work-story-class-led work-story-class-guide');
chapter('chip-museum', '과학관 유리 상자 안의 내 칩', '연구실에서 만들었던 칩이 전시품이 됐어요.',
  ['mentor','꼬마 연구원과 분해 수업 하기','칩 모형 안에서 신호가 가는 길을 따라가요.'],
  ['photo','실패한 설계도도 함께 전시하기','틀린 곳에 그때 남긴 메모를 붙여요.'], 'work-story-chip-reveal work-story-chip-stable work-story-chip-efficient');
chapter('playground', '먼지 쌓인 운동팀 명단', '함께 땀 흘렸던 동료들이 운동장에서 모인대요.',
  ['walk','친선 경기 참가하기','예전 짝과 다시 호흡을 맞춰요.'],
  ['mentor','후배들에게 단체 응원 가르치기','오래된 구호를 다 같이 외쳐요.'], 'sports-team');
chapter('flat', '오래 산 집의 새 문패', '처음 내 집을 마련한 날 쓰던 문패를 발견했어요.',
  ['craft','나무 문패 주문받기','이웃들의 이름을 한 글자씩 새겨요.'],
  ['photo','그때의 집을 모형으로 만들기','첫 가구를 놓았던 자리까지 표시해요.'], 'buy-home');
chapter('photo-booth', '사진관의 오래된 필름', '은퇴하는 사진사가 젊은 날의 필름을 찾아줬어요.',
  ['letter','필름으로 짧은 영화 만들기','사진 사이사이에 한 줄씩 자막을 넣어요.'],
  ['visit','사진 속 친구 만나기','같은 자리에 서서 다시 찍어 봐요.'], 'portfolio sound-b');
chapter('pavilion', '나무 그늘 아래 첫 수업', '새로 익힌 기술을 알려 달라는 요청이 들어왔어요.',
  ['teach','주말마다 동네 교실 열기','작은 과제를 내고 함께 풀어 봐요.'],
  ['photo','혼자 보는 그림 설명서 만들기','처음 막혔던 곳을 크게 그려요.'], 'course relearn repair-a team-a study-a club-a');
chapter('dinner', '옆집의 답례 음식', '먼저 건넨 음식이 빈 그릇 대신 따뜻한 국으로 돌아왔어요.',
  ['listen','이웃의 고향 이야기 듣기','국에 들어간 낯선 재료가 궁금해요.'],
  ['letter','우리 동네 요리책 만들기','집마다 한 페이지씩 채워요.'], 'welcome');
chapter('booth', '단골손님의 전화', '장터에서 만났던 손님이 다음 장날에 같이 일하자고 해요.',
  ['market','둘이서 가판대 운영하기','한 사람은 손님을 맞고 한 사람은 계산해요.'],
  ['photo','가게 상징 만들기','멀리서도 눈에 띄는 캐릭터를 그려요.'], 'market dawn-a fruit-a');
chapter('letters', '손글씨를 기억하는 사람', '오래전에 쓴 글 한 줄이 누군가의 지갑에 남아 있었어요.',
  ['memoir','그다음 이야기 낭독하기','그 뒤로 달라진 내 마음을 말해요.'],
  ['listen','글을 간직한 이유 묻기','그날의 이야기를 상대의 눈으로 다시 봐요.'], 'letter care-record flea-b');

const young = [
  ['roommate','첫 독립을 준비하는 친구','친구가 이삿짐을 정리하는 중이에요.',
    ['welcome','친구와 첫 식사 차리기','장을 봐서 빈 냉장고를 채워요.'],['shift','이삿짐 운반 일 돕기','다음 집까지 도와주고 일당을 받아요.']],
  ['sound','동네 음악제 모집 공고','무대 앞과 뒤에서 일할 사람을 찾아요.',
    ['deadline','음향 장비 설치 돕기','케이블을 정리하고 일당을 받아요.'],['portfolio','공연 영상 편집하기','좋아하는 부분을 한 편으로 엮어요.']],
  ['study','낯선 말로 온 엽서','다른 나라 친구가 엽서를 보냈어요.',
    ['course','외국어 강좌 등록하기','직접 읽고 답장할 만큼 배워요.'],['portfolio','그림으로 답장하기','말 대신 그림으로 내 하루를 알려요.']],
  ['park','강변에 생긴 공원','새 공원에 작은 카페와 운동장이 생겼어요.',
    ['routine','아침마다 공원에서 운동하기','운동복을 준비하고 달리기를 시작해요.'],['save','주말 카페에서 일하기','주문을 받고 돈을 모아요.']],
  ['map','여행 잡지의 빈 페이지','다음 호에 실을 기사를 모집하고 있어요.',
    ['trip','처음 보는 도시 취재하기','친구와 버스를 타고 종점까지 가요.'],['shift','현지 안내 아르바이트 하기','내가 사는 동네를 여행자에게 소개해요.']],
  ['club','첫 모임의 회비','모임에서 새로 시작할 일을 정해요.',
    ['course','다 함께 사진 배우기','수업료를 내고 카메라 사용법을 익혀요.'],['deadline','행사 사진 촬영 맡기','작은 행사에서 사진을 찍고 일당을 받아요.']],
];
const adult = [
  ['night','공원의 빈 무대','공원에서 누구나 설 수 있는 무대를 열었어요.',
    ['portfolio','자작곡 불러 보기','친구 앞에서만 부르던 노래를 꺼내요.'],['steady','공연 진행 도우미 맡기','관객에게 자리를 안내하고 수당을 받아요.']],
  ['plant','비어 있는 옥상','이웃들이 함께 쓸 공간을 꾸미기로 했어요.',
    ['mural','바닥에 운동장 그리기','줄 하나로 놀 수 있는 놀이판을 그려요.'],['teach','화분 재배법 나누기','물을 주는 순서와 흙을 고르는 법을 알려 줘요.']],
  ['flea','방 한 칸 비우기','오랫동안 쓰지 않은 물건이 한 상자나 나왔어요.',
    ['steady','중고 장터에 내놓기','손질하고 가격을 매겨 직접 팔아요.'],['letter','물건마다 추억 붙이기','처음 샀던 날을 적어 둬요.']],
  ['team','초보자들의 동아리','아무도 해 본 적 없는 취미에 도전해요.',
    ['relearn','수어 수업 신청하기','손으로 인사하는 법부터 배워요.'],['walk','동네 달리기 모임 꾸리기','마지막 한 명까지 함께 들어와요.']],
  ['weekend','갑자기 빈 주말','잡혀 있던 약속이 취소됐어요.',
    ['lead','전시회 단기 운영 맡기','행사 준비부터 마감까지 책임져요.'],['together','친구에게 깜짝 방문하기','좋아하는 간식을 사 들고 찾아가요.']],
  ['cinema','골목 영화관의 마지막 밤','오래된 극장이 마지막 상영을 준비해요.',
    ['letter','추억의 영화 포스터 그리기','처음 혼자 본 영화를 떠올려요.'],['steady','매표소에서 일하기','마지막 표까지 손으로 뜯어 줘요.']],
  ['race','마을 달리기 대회','길 안내를 맡을 사람이 필요하대요.',
    ['walk','친구와 코스 미리 돌기','헷갈리는 갈림길을 표시해요.'],['mural','결승선 꾸미기','도착하는 사람마다 힘이 날 문구를 적어요.']],
  ['repair','손잡이가 빠진 서랍','오래 쓰던 책상을 버릴지 고민이에요.',
    ['relearn','목공 배우기','직접 서랍을 고칠 만큼 배워 봐요.'],['letter','책상에 남은 낙서 베끼기','지우기 전에 추억을 공책에 남겨요.']],
];
export function adultScene(life,seed,stage,originalScene){
  const ctx=context(life);
  const seen=new Set(life.history.map(h=>h.page?.episode??h.chapter));
  const classic='classic-'+originalScene.choices[0].id;
  const {pauseId,rest}=recovery(life,seed);
  if(!seen.has(classic)){
    return {...originalScene,episode:classic,pauseId,choices:[
      ...originalScene.choices.slice(0,2).map(c=>({...c,chapter:classic})),rest]};
  }
  const pool=(stage?adult:young).filter(([id])=>!seen.has(id));
  if(pool.length && life.age%3===0){
    const [id,title,detail,a,b]=pool[(seed+life.age)%pool.length];
    return {title,detail,episode:id,pauseId,choices:[
      {...makeCard(id+'-a',a),chapter:id},{...makeCard(id+'-b',b),chapter:id},rest]};
  }
  const [first,second]=dailyStories(life,ctx,seed,2);
  const id='day-'+first.id;
  const remembered=first.requires && ctx.chosen.get(first.requires);
  return {title:first.detail,detail:remembered ? '‘'+remembered.title+'’에서 이어지는 이야기예요.' : '올해 무엇에 시간을 쓸까요?',episode:id,pauseId,
    choices:[{...first,detail:remembered?'그때 시작한 일을 이어 가요.':'이 일에 시간을 써요.',chapter:id},{...second,chapter:id},rest]};
}
const adultById=new Map(adultEvents.map(c=>[c.id,c]));
export function recentInvitations(life,ctx){
  const pending=[];
  const check={...ctx,exposed:new Set()};
  for (const h of life.history){
    if(life.age-h.decisionAge>3)continue;
    const choices=(h.page?.offers??[]).map(id=>adultById.get(id)).filter(c=>c && eligible(c,life,check));
    if(choices.length)pending.push({age:h.decisionAge,title:'일상의 초대',detail:'올해도 참여할 수 있어요.',choices});
  }
  return pending;
}

export function dailyStories(life,ctx,seed,count=1){
  const pool=adultEvents.filter(c=>eligible(c,life,ctx));
  const order=ranked(life,ctx,pool,seed);
  const follow=order.find(c=>c.requires);
  if(follow)order.unshift(...order.splice(order.indexOf(follow),1));
  const other=order.findIndex(c=>theme(c)!==theme(order[0]));
  if(other>1)order.splice(1,0,...order.splice(other,1));
  return order.slice(0,count).map(c=>({...c,once:true,continuation:!!c.requires,
    detail:(c.requires?ctx.chosen.get(c.requires).decisionAge+'살의 선택 이후, ':'')+c.detail}));
}
// A project has two routes. The actual decision, not just seeing the invitation,
// determines which invitation or problem comes back later.
const projects = {
  education: ['졸업생이 찾는 타임캡슐','옛 교실 바닥에서 꺼내기','졸업생과 운동장 지도 그리기','캡슐에서 나온 꿈 목록','지도에 없던 오래된 교실'],
  medical: ['어린이 병원 체험의 날','인형 진료소 열기','병원 그림 안내판 만들기','다시 찾아온 곰 인형 환자','아이들이 고친 병원 지도'],
  tech: ['마을 수리소 개장','고장 난 라디오 고치기','초보자용 공구함 꾸리기','다시 전파를 잡은 라디오','공구함을 빌려 간 학생의 발명품'],
  software: ['마을 앱 개발 요청','버스 도착 알림 만들기','큰 글씨 모드 설계하기','첫 이용자의 오류 신고','큰 글씨로 읽는 동네 신문'],
  farm: ['사라지는 토종 작물','씨앗 보관소 열기','작은 체험 농장 만들기','십 년 묵은 씨앗의 새싹','첫 수확을 기다리는 꼬마 농부들'],
  food: ['잊혀진 동네 음식','옛 조리법 복원하기','새로운 재료로 바꾸기','옛 맛을 기억하는 손님','새 메뉴를 따라 만든 요리사'],
  office: ['축제 장부의 빈칸','지난 영수증 맞춰 보기','새 예산표 설계하기','영수증에 남은 익명의 기부','첫 흑자를 낸 축제 위원회'],
  public: ['새 마을 회관의 하루','주민 의견함 만들기','어린이 회의 진행하기','의견함을 채운 한 장의 청원','어린이들이 제안한 놀이터'],
  media: ['우리 마을 생방송','옛 동료와 특별 방송하기','학생 촬영팀 꾸리기','시청자가 보낸 옛 영상','학생들의 첫 다큐멘터리'],
  art: ['빈 가게를 채울 작품','내 첫 작품 다시 만들기','이웃과 공동 작업하기','두 시대의 작품 비교전','이웃 작가들의 첫 전시 초대'],
  sports: ['처음 열린 동네 리그','처음 출전하는 팀 맡기','경기 해설에 도전하기','첫 승을 거둔 우리 팀','해설을 듣고 입단한 신인'],
  science: ['과학관의 수상한 표본','학교에 관찰 키트 보내기','공개 실험 기획하기','학생들이 발견한 새 무늬','예상과 달랐던 실험 결과'],
  people: ['혼자 밥 먹는 이웃들','한 끼 모임 시작하기','안부 전화 짝꿍 정하기','첫 모임에서 생긴 요리 동아리','전화로만 알던 짝꿍들의 만남'],
  sales: ['문을 닫는 골목 가게','마지막 장터 열기','단골들의 추억 모으기','장터에서 만난 새 주인','단골들이 만든 골목 사진집'],
};
function jobProject(life, chosen) {
  let key = life.career;
  if (!key) key = Object.entries(life.path.workYears ?? {}).sort((a,b)=>b[1]-a[1])[0]?.[0];
  const job = CAREERS[key];
  if (!job) return null;
  while (CAREERS[key].promotionFrom) key = CAREERS[key].promotionFrom;
  const field = key === 'developer' ? 'software' : CAREERS[key].field;
  const [title, first, second, resultA, resultB] = projects[field] ??
    projects[field === 'biology' ? 'science' : key === 'cleaner' ? 'people' : 'sales'];
  const id = 'project-' + key;
  const a = chosen.get(id+'-a'), b = chosen.get(id+'-b');
  const source = a || b;
  if (source) return {
    id:id+'-return', title:a ? resultA : resultB, source,
    detail:'소식을 들은 후배들이 이번엔 어떻게 하면 좋을지 물어요.',
    a:a ? ['mentor','후배에게 다음 일 맡기기','처음부터 끝까지 직접 해 보도록 곁에서 도와요.'] :
      ['lecture','후배에게 새 기술 배우기','재료비를 내고 후배의 작업실을 찾아요.'],
    b:a ? ['photo','작업 과정을 책으로 엮기','처음 계획과 달라진 부분을 그림으로 짚어요.'] :
      ['listen','다음 모임의 주제 정하기','참여한 사람들의 의견을 한 자리에서 들어요.'],
  };
  const record=life.path.workStories?.[key]?.record;
  const learned=chosen.has('guide-'+key);
  return {id, title, detail:(record ? (learned?'후배 유진이':'옛 동료가')+' ‘'+record+'’ 기록을 가져왔어요. ' : '')+job.title+' 경력을 살려 달라는 부탁이 왔어요. 어떤 방식으로 참여할까요?',
    a:['mentor',first,'오래 익힌 솜씨를 동네 사람들과 나눠요.'],
    b:['photo',second,'나만의 방식으로 새 계획을 세워요.']};
}

const quiet = [
  ['빗소리 들으며 낮잠 자기','창가의 자리를 비워 두고 이불을 펴요.'],
  ['좋아하는 음반 듣기','소파에 기대 한 면을 끝까지 들어요.'],
  ['따뜻한 물에 발 담그기','잠시 눈을 감고 하루의 피로를 풀어요.'],
  ['늦잠 자고 느긋하게 아침 먹기','알람을 끄고 푹 자요.'],
  ['햇볕에 이불 널기','햇살 냄새가 배인 이불을 덮고 쉬어요.'],
  ['라디오 들으며 차 마시기','익숙한 목소리를 들으며 쉬어요.'],
  ['마루에서 구름 구경하기','구름이 모양을 바꿀 때까지 누워 있어요.'],
  ['가벼운 스트레칭 하기','뻐근했던 어깨와 등을 천천히 풀어요.'],
  ['오랜만에 만화책 펼치기','좋아하는 장면을 찾아 읽으며 웃어요.'],
  ['휴대폰 끄고 쉬기','오늘은 연락을 내려놓고 내 시간을 가져요.'],
  ['창가에 앉아 새 구경하기','둥지에 돌아오는 새를 조용히 지켜봐요.'],
  ['따뜻한 국 끓여 먹기','든든하게 한 그릇 먹고 일찍 잠들어요.'],
];
const memories={craft:"서툰 첫 작품을 이웃이 사 가겠다고 했어요.",mentor:"다음 모임에는 후배가 자기 경험을 들고 왔어요.",lecture:"공책 첫 장이 물음표로 가득 찼어요.",rail:"옛집 앞 골목은 기억보다 한참 좁았어요.",photo:"사진 뒷면에서 잊고 지낸 주소를 찾았어요.",market:"파장 무렵엔 단골이 생겼어요.",clinic:"검진표를 보고 다음 달 계획을 다시 세웠어요.",memoir:"옛날의 내 실수에 아이들이 배를 잡고 웃었어요.",breathe:"늘 지나치던 담장에 작은 꽃이 보였어요.",visit:"고맙다는 말을 꺼내자 두 사람 다 목이 메었어요.",sort:"남겨 둔 상자 하나에 내 젊은 날이 담겼어요.",care:"한숨 자고 나니 다시 식욕이 돌았어요.",give:"첫 장에 적은 이름을 아이들이 번갈아 읽었어요.",legacy:"누군가 작품 앞에서 내 서명을 한참 들여다봤어요.",listen:"이름만 알던 이웃의 어린 시절까지 알게 됐어요."};
const original = STORIES.slice(2).flat().map(entry => ({ ...entry, id:'classic-'+entry.choices[0].id }));
const options = [
  ['master','동네 갤러리 하루 빌리기','만든 작품을 전시하고 손님을 맞아요.'],
  ['fund','작은 장학금 만들기','형편이 어려운 학생의 수업료를 보태요.'],
  ['wisdom','인생 상담소 열기','내가 겪은 시행착오를 들려줘요.'],
  ['gather','오래된 친구들과 식사하기','오랜만에 한자리에 둘러앉아요.'],
  ['master','그림 엽서 세트 인쇄하기','손수 그린 그림을 이웃과 나눠요.'],
  ['fund','마을 도서관에 책장 기부하기','새 책으로 가득한 책장을 선물해요.'],
  ['wisdom','마을 강연 무대에 서기','내가 가장 잘 아는 분야를 쉽게 풀어내요.'],
  ['gather','추억의 소풍 준비하기','도시락을 싸서 가까운 사람들을 불러요.'],
];
const offers = Object.fromEntries(OPPORTUNITIES.flat().map(o=>[o.id,o]));
const outcomes = {
  roommate:['첫 식탁은 이삿짐 상자였어요.','마지막 상자를 내리자 친구가 현관 열쇠를 자랑했어요.'],
  sound:['빈 광장에 첫 음이 울려 퍼졌어요.','가장 큰 환호를 받던 순간을 영상 맨 앞에 넣었어요.'],
  study:['엽서의 첫 문장을 혼자 읽었어요.','답장으로 그림 한 장이 더 왔어요.'],
  park:['며칠 지나자 먼저 인사하는 사람이 생겼어요.','손님이 오기 전에 단골의 주문을 맞혔어요.'],
  map:['종점의 작은 식당이 잡지 첫 장을 차지했어요.','낯선 길에서 여행객과 함께 지도를 완성했어요.'],
  club:['같은 풍경을 찍은 사진이 전부 달랐어요.','사람들이 가장 좋아한 사진은 무대 뒤 모습이었어요.'],
  night:['두 번째 후렴은 관객들이 따라 불렀어요.','다음 순서를 놓친 가수가 내 손짓을 보고 올라왔어요.'],
  plant:['분필 선 위에서 옥상 운동회가 시작됐어요.','옆집에서 처음 키운 새싹 사진이 왔어요.'],
  flea:['새 주인이 물건을 들고 기쁘게 돌아갔어요.','오래된 물건보다 거기에 붙인 메모가 더 소중해졌어요.'],
  team:['첫 인사를 두 손으로 건넸어요.','마지막 주자가 도착할 때까지 모두 함께 기다렸어요.'],
  weekend:['빈 전시장을 정리하고 마지막으로 불을 껐어요.','문을 열어 준 친구가 한동안 웃기만 했어요.'],
  cinema:['옛 극장 간판이 포스터 속에서 다시 빛났어요.','마지막 표 한 장은 극장 주인이 사 갔어요.'],
  race:['대회 날에는 아무도 갈림길에서 헤매지 않았어요.','마지막 주자가 내 현수막 아래로 들어왔어요.'],
  repair:['오래된 서랍이 다시 부드럽게 열렸어요.','공책 속 낙서를 보고 잊었던 별명이 생각났어요.'],
  'radio':["첫 소절이 끝나자 사연을 보낸 이에게 전화가 왔어요.", "방송을 마친 상인이 새벽 경매에 한번 와 보라고 했어요."],
  'reply':["그 노래를 기억한다는 엽서가 두 장 더 왔어요.", "같은 날을 한 사람은 눈 오는 날로, 다른 사람은 맑은 날로 기억했어요."],
  'dawn':["처음엔 놓치던 손짓이 끝날 무렵엔 보였어요.", "아무도 못 맞힌 소리는 빈 사과 상자를 쌓는 소리였어요."],
  'train':["마지막 기적이 울리자 승객들이 일제히 창밖으로 손을 흔들었어요.", "며칠 뒤 역 이름이 찍힌 마지막 승차권이 답장으로 왔어요."],
  'station':["사진 앞에서 한 할머니가 젊은 날의 자신을 찾았어요.", "아이들이 사라진 역 이름을 순서대로 외웠어요."],
  'seed':["떡잎 두 장이 흙을 밀고 올라왔어요.", "꽃집 주인이 웃으며 큰 화분부터 가져왔어요. 호박이래요."],
  'sprouts':["담장 위로 빈 접시가 세 번이나 오갔어요.", "골목 곳곳에서 똑같은 덩굴이 자라기 시작했어요."],
  'harvest':["오리처럼 생긴 호박이 압도적인 표를 받았어요.", "가게 문을 닫기도 전에 솥 바닥이 보였어요."],
  'bike':["새 주인이 첫 바퀴를 돌고 돌아와 벨을 울렸어요.", "바큇살에 매단 조각들이 저녁 바람에 맑게 울렸어요."],
  'wind':["한참 기다린 바람이 마지막 곡에서야 불었어요.", "빨랫줄과 처마 끝도 제각각 음이 달랐어요."],
  'library':["탐정단의 첫 의뢰인은 도서관 사서였어요.", "첫 독자가 가게 이름에 빨간 동그라미를 쳤어요."],
  'detective':["발자국 끝에 도장을 장난감 삼아 놀던 고양이가 있었어요.", "아이의 말대로 반납함을 뒤지니 도장이 나왔어요."],
  'press':["가게 주인이 바로잡은 기사를 문에 붙여 줬어요.", "두 번째 오타를 인쇄 직전에 잡아냈어요."],
  'stars':["아이들은 내가 그린 국자에 꼬리를 하나 더 붙였어요.", "같이 센 숫자가 달라서 한참 웃었어요."],
  'sky':["다음 날 아이들이 뒷이야기까지 지어 왔어요.", "고리를 두른 작은 점이 눈앞에 또렷해졌어요."],
  'street':["내가 쓴 글씨 아래서 동네 사람들이 기념사진을 찍었어요.", "할아버지 한 분이 어릴 적 주소를 소리 내 읽었어요."],
  'stage':["대사를 한 줄 잊었는데 객석에서 알려 줬어요.", "대사가 사라지자 맨 뒷줄에서도 웃음이 터졌어요."],
  'mask':["말이 통하지 않는 곳에서도 같은 장면에 박수가 나왔어요.", "말없이 문을 여는 동작만으로도 성격이 드러났어요."],
  'lake':["그림 덕에 작년에도 찾아온 새라는 걸 알았어요.", "망원경을 돌려 가며 다리의 작은 번호를 읽었어요."],
  'pottery':["금이 간 쪽으로 새 뿌리가 자라났어요.", "첫 잔은 삐뚤었지만 손잡이만큼은 꼭 맞았어요."],
  'clay':["두 잔을 붙여 놓으니 하나의 무늬가 이어졌어요.", "가장 기울어진 잔이 모임의 상징이 됐어요."],
  'choir':["손을 내리자 목소리가 처음으로 동시에 멎었어요.", "옆 사람의 숨을 듣는 게 먼저라는 걸 배웠어요."],
  'recipe':["빠진 재료는 설탕 한 꼬집이었어요.", "빈 도시락과 함께 다음 주문이 돌아왔어요."],
  'dog':["문 열리는 소리만 듣고도 꼬리를 흔들었어요.", "만화를 본 가족이 보호소로 찾아왔어요."],
  'postcard':["새 집에서도 내 발소리를 알아들었어요.", "두 번째 주인공은 귀 한쪽이 접힌 강아지였어요."],
  'kite':["결승선 위로 두 연이 함께 떠올랐어요.", "휘청이던 연이 바람을 타고 곧게 섰어요."],
  'bus':["새벽 첫차가 올 때쯤엔 서로의 고향을 알게 됐어요.", "무사히 도착했다는 문자가 왔어요."],
  'ocean':["첫 손님은 가장 작은 초록빛 조각을 골랐어요.", "다음 파도가 밀려왔을 때 모래만 반짝였어요."],
  'drum':["가슴까지 울리는 첫 박자에 행렬이 움직였어요.", "행진이 끝나도 아이들은 발을 구르고 있었어요."],
  'snow':["위층 창문마다 그림을 보려는 얼굴이 나타났어요.", "얼었던 손이 녹자 이웃이 내 몫의 눈까지 치워 줬어요."],
  'game':["꼴찌가 규칙을 바꾸는 순간 모두가 웃었어요.", "설명이 길어져서 결국 몸으로 한 판 보여 줬어요."],
  'clock':["작은 톱니 하나를 바꾸니 분침이 넘어갔어요.", "오랜만에 마을 사람들이 동시에 고개를 들었어요."],
  'song':["저녁 방송에서 드디어 노래 제목을 알게 됐어요.", "친구 셋이 한 줄씩 이어 불러 한 곡이 됐어요."],
  'flag':["넘어지기 전에 둘이 같은 발을 내딛는 데 성공했어요.", "꼴찌로 들어오는 순간에도 우리 깃발이 제일 높이 펄럭였어요."],
  'boat':["건너편 친구가 마른 편지를 들어 보였어요.", "다음 날 아이들이 먼저 그 길을 건넜어요."],
  'fruit':["첫 손님이 내년 몫까지 예약했어요.", "햇볕을 받을수록 천이 붉어졌어요."],
  'puzzle':["빈칸 속 내 얼굴을 보고 다들 마지막 조각을 그만 찾기로 했어요.", "서랍 속에서 꼭 맞는 한 조각이 나왔어요."],
  'child':["이번엔 아이가 먼저 내 손을 잡아 줬어요.", "달력을 넘길 때마다 아이가 한 뼘씩 컸어요."],
  'couple':["건물은 달라졌는데 계단의 발소리는 같았어요.", "둘 다 웃음을 참지 못한 사진을 골랐어요."],
  'mural':["그 조각 앞에서 옛 이웃들이 서로의 이름을 찾았어요.", "아이들이 내 그림 끝에서 새 길을 그리기 시작했어요."],
  'trip':["예전엔 지나쳤던 작은 찻집에서 반나절을 보냈어요.", "사라진 길 끝에 새 공원이 생겨 있었어요."],
  'pupil':["칠판 앞에 선 옛 수강생이 나를 보고 활짝 웃었어요.", "첫 수업은 내가, 두 번째 수업은 옛 제자가 맡았어요."],
  'album':["대문은 바뀌었지만 담장 너머 감나무는 그대로였어요.", "답장 속 그림엔 내가 빠뜨린 문방구가 있었어요."],
  'letter':["어린 글씨를 따라 쓰다가 나도 모르게 웃었어요.", "아이들이 봉투에 다시 만날 날짜를 적었어요."],
  'school-books':["첫 문장을 못 쓰던 아이가 이제 내 글을 고쳐 줬어요.", "책을 펼치자 내 추천사 아래에 제자의 손편지가 있었어요."],
  'school-team':["내가 가르친 아이에게 처음으로 숙제를 받았어요.", "졸업생이 빨간 글씨를 보며 어릴 때처럼 웃었어요."],
  'chip-museum':["작은 칩을 들여다보던 아이가 내 옛 질문을 그대로 했어요.", "성공한 칩보다 지운 선이 가득한 종이 앞에 사람이 더 많았어요."],
  'playground':["경기는 졌지만 오랜만에 내 이름을 부르는 응원을 들었어요.", "경기장 반대편에서 옛 구호가 돌아왔어요."],
  'flat':["첫 주문은 옆집이었어요. 두 집 문패가 나란히 걸렸어요.", "지붕을 열자 예전 식탁까지 한눈에 들어왔어요."],
  'photo-booth':["흔들린 사진들을 잇자 그날의 웃음이 움직이는 것 같았어요.", "둘 다 같은 사진을 지갑에서 꺼냈어요."],
  'pavilion':["두 번째 주부터는 수강생들이 먼저 자리를 폈어요.", "다음에 막혔을 때 그림 한 장이면 충분했어요."],
  'dinner':["같은 음식에 이렇게 다른 이름이 있는 줄 몰랐어요.", "마지막 장은 다음 이웃을 위해 비워 뒀어요."],
  'booth':["한 사람이 거스름돈을 세는 동안 다른 사람은 단골과 인사를 나눴어요.", "이제 어린 손님들도 그림만 보고 가게를 찾아왔어요."],
  'letters':["첫 문장을 읽자 앞줄에서 다음 문장을 따라 했어요.", "그날 내 글이 혼자였던 저녁을 견디게 해 줬대요."],
};
const pauseLines=['눈을 뜨니 비가 그치고 처마 끝에서 물방울이 떨어졌어요.','마지막 곡이 끝난 뒤에도 한동안 가만히 있었어요.','발끝까지 따뜻해져서 금세 잠이 왔어요.','식탁에 햇살이 닿을 때까지 느긋하게 앉아 있었어요.','밤까지 이불에 햇볕 냄새가 남았어요.','차가 식는 줄도 모르고 사연에 귀를 기울였어요.','토끼처럼 보이던 구름이 어느새 길게 풀렸어요.','팔이 어제보다 조금 더 멀리 뻗어졌어요.','결말을 다 아는데도 같은 대목에서 웃었어요.','시계를 보지 않고 보낸 오후가 유난히 길었어요.','둥지 안에서 작은 부리 세 개가 올라왔어요.','김이 서린 창문에 손가락으로 웃는 얼굴을 그렸어요.'];
const offerLines=['방명록 첫 줄에 뜻밖의 이름이 있었어요.','학생이 처음 만든 작품 사진을 보내 왔어요.','내 실수 이야기를 듣던 손님의 표정이 한결 편해졌어요.','어릴 적 별명이 식탁 위를 오갔어요.','우편함에서 내 그림에 답한 그림을 발견했어요.','새 책장 앞에 작은 독서 모임이 생겼어요.','질문이 끊이지 않아 강연장이 닫힐 때까지 이야기했어요.','빈 도시락에 들꽃 한 송이를 담아 돌아왔어요.'];
// Keep rewards tied to the decision even when its wording changes.
const adjustments={
  'dawn-b':{art:7}, 'bike-b':{art:7}, 'library-b':{art:7}, 'stars-a':{art:7}, 'street-a':{art:7}, 'lake-a':{art:7}, 'dog-b':{art:7}, 'postcard-b':{art:7}, 'game-a':{art:7}, 'flag-b':{art:7}, 'puzzle-a':{art:7}, 'child-b':{art:7}, 'flat-b':{art:7}, 'photo-booth-a':{art:7}, 'pavilion-b':{art:7}, 'dinner-b':{art:7}, 'booth-b':{art:7}, 'cinema-a':{art:7},
  'sprouts-a':{bond:7}, 'sprouts-b':{bond:7}, 'lake-b':{bond:7}, 'postcard-a':{bond:7}, 'kite-a':{bond:7}, 'snow-b':{bond:7}, 'boat-b':{bond:7}, 'photo-booth-b':{bond:7}, 'roommate-a':{bond:7}, 'weekend-b':{bond:7}, 'race-a':{bond:7},
  'harvest-b':{money:4}, 'bike-a':{money:4}, 'press-b':{money:4}, 'recipe-b':{money:4}, 'ocean-a':{money:4}, 'fruit-a':{money:4}, 'flat-a':{money:4}, 'booth-a':{money:4},
  'wind-a':{art:8},
  'wind-b':{bond:6}, 'stars-b':{bond:6}, 'song-b':{bond:6}, 'dinner-a':{bond:6},
  'mask-a':{money:-2}, 'pottery-b':{money:-2}, 'clay-a':{money:-2}, 'choir-b':{money:-2}, 'clock-a':{money:-2}, 'study-a':{money:-2},
  'clay-b':{art:2},
  'ocean-b':{health:-2}, 'drum-b':{health:-2}, 'flag-a':{health:-2}, 'playground-a':{health:-2},
  'pupil-b':{bond:5}, 'plant-b':{bond:5},
  'chip-museum-b':{bond:2}, 'club-a':{bond:2},
  'plant-a':{art:9}, 'race-b':{art:9},
};
function makeCard(id, [reward,title,detail]) {
  const {effect,mark,habit}=rewards[reward];
  const key=id.slice(0,-2), side=id.endsWith('-a')?0:1;
  const closing=key.startsWith('project-') && key.endsWith('-return');
  const narration=outcomes[key]?.[side] ?? (closing ?
    ['다음 모임에선 후배가 먼저 내 자리를 마련해 주었어요.','끝나고도 마을 회관 불이 한참 더 켜져 있었어요.'][side] :
    ['함께한 후배가 다음에는 자신이 앞장서겠다고 했어요.','기록을 펼치니 잊었던 동료들의 이름까지 떠올랐어요.'][side]);
  const impact={...effect,...adjustments[id]};
  if(closing) {
    if(side===0) impact.bond=(impact.bond??0)+1;
    else impact.joy=(impact.joy??0)+1;
  }
  return pick(id,title,detail,mark,impact,{narration,...(habit?{habit}:{})});
}

// Returning stories only follow decisions, never mere exposure.
const recalls=[
 ['desk','지도에 남은 별표','다온이 낡은 지도를 복사해 보냈어요.','별표 자리에 기념 나무 심기','후배들에게 보물찾기 열어 주기','어린 나무 아래에 둘의 이름을 적었어요.','아이들이 우리보다 별표를 빨리 찾았어요.'],
 ['class-talk','그날의 녹음테이프','옛 선생님이 발표를 녹음해 두셨대요.','어린 목소리와 번갈아 읽기','동창과 발표회 다시 열기','나도 모르게 어린 날의 말투로 읽었어요.','앞줄에 앉은 친구가 내 첫 대사를 기억했어요.'],
 ['first-class','처음 앉았던 자리','처음 살펴본 그 교실에 새 책상이 들어와요.','낡은 책상에 작별 편지 쓰기','신입생 책상에 꽃 놓기','서랍 속 작은 연필 하나를 찾아냈어요.','교실에 도착한 아이들이 환호했어요.'],
 ['first-desk','짝꿍 다온의 주소','다온이 초등학교 때 내 이름을 쓴 종이를 아직 가지고 있대요.','그때의 필체 따라 쓰기','첫 만남 이야기를 녹음하기','어릴 적 쓴 이름 위로 내 글씨가 포개졌어요.','누가 먼저 말을 걸었는지 한참 다퉜어요.'],
 ['child-note','다시 열린 아이의 가방','아이가 오래전에 넣어 준 내 쪽지를 발견했대요.','빈 뒷면에 오늘 날짜 적기','지금 받고 싶은 쪽지 부탁하기','나란히 적힌 두 날짜 사이에 긴 세월이 있었어요.','이번엔 내 외투 주머니에서 종이가 나왔어요.'],
 ['reunion','나무가 있던 자리','다온과 만나던 나무가 공사로 옮겨 간대요.','새 자리를 지도에 표시하기','다온과 함께 이사 지켜보기','지도 한쪽에 세 번째 약속이 생겼어요.','나무가 다시 뿌리를 내릴 때까지 번갈아 들렀어요.'],
 ['away-team','출장지에서 온 기차표','예전 출장지의 팀이 모임에 초대했어요.','첫 출장 가방 다시 챙기기','그날 못 만난 사람과 동행하기','주머니에 옛 명함이 그대로 있었어요.','미처 들려주지 못한 그날의 일을 이야기했어요.'],
 ['kept-promise','약속을 지킨 날의 사진','그때 찍은 사진이 달력 속에서 떨어졌어요.','사진 속 날짜에 다시 만나기','그날의 기억을 편지로 주고받기','이번엔 두 사람 다 일찍 나왔어요.','편지 끝에 꼭 같은 말이 적혀 있었어요.'],
 ['gift-art','첫 전시의 방명록','첫 개인전에서 그림을 보던 사람이 연락해 왔어요.','관람객과 둘이 전시 열기','그림에 남긴 메모 낭독하기','같은 풍경을 두 사람이 다르게 그렸어요.','기억에서 사라진 작품이 말 한 줄로 돌아왔어요.'],
 ['gift-money','첫 장학생의 초대','장학회에서 도운 학생이 취업 소식을 전해 왔어요.','졸업식 꽃다발 준비하기','장학생에게 다음 선발 부탁하기','꽃다발보다 먼저 내 손을 잡았어요.','도움을 받던 사람이 이제 면접관이 됐어요.'],
 ['gift-learning','해설을 듣던 아이','과학관 해설을 듣던 아이가 연구원이 되었어요.','연구실 견학 신청하기','함께 새 전시 기획하기','이번엔 내가 뒷줄에서 손을 들었어요.','아이들의 질문만 모아 전시 한 칸을 채웠어요.'],
 ['gift-health','마지막 주자의 운동화','계주에서 잡아 줬던 친구가 운동화를 가져왔어요.','둘이 결승선 다시 통과하기','다음 주자에게 편지 전하기','기록을 재는 사람 없이도 서로 박수를 쳤어요.','다음 주자가 편지를 운동화 끈에 묶었어요.'],
 ['gift-bond','다시 문을 연 가게','단골들과 지켜 낸 가게에서 기념일을 준비해요.','하루 점원으로 돌아가기','단골 손님들 이름 새기기','익숙한 주문이 먼저 입에서 나왔어요.','출입문에 이름이 빼곡해졌어요.'],
 ['gift-joy','영화 속 웃음의 주인공','그때 찍은 영화의 출연자들이 다시 모였어요.','같은 자리에서 속편 찍기','촬영 실수 모아 상영하기','늘어난 주름만큼 이야기도 늘었어요.','본편보다 실수 장면에서 웃음이 더 컸어요.'],
 ['gift-tech','고장 난 라디오의 주인','마을 수리 교실에 왔던 이웃이 이번엔 공구를 들고 찾아왔어요.','함께 수리 가게 하루 열기','아이들에게 부품 나눠 주기','간판에 두 사람의 이름을 새겼어요.','교실에서 가장 조용한 아이가 제일 먼저 전구를 켰어요.'],
 ['gift-sport','꼴찌가 보내온 초대장','마라톤에서 보폭을 맞췄던 사람이 이번 대회의 길잡이가 됐어요.','응원 문구 들고 기다리기','천천히 마지막 줄에서 출발하기','그날 나란히 뛰던 속도로 내 앞을 지나갔어요.','이젠 그 사람이 내 걸음에 맞춰 줬어요.'],
 ['work-learn','나를 가르쳐 준 동료','첫 일터에서 내 질문에 답해 주던 동료가 근황을 물어요.','첫날의 실수 그림으로 남기기','동료가 해 준 말 돌려주기','내 그림을 본 신입이 안심했대요.','그런 말을 했었냐며 동료가 멋쩍게 웃었어요.'],
 ['work-more','처음 모은 여윳돈','첫 월급을 모으던 시절의 통장이 나왔어요.','그때의 소원 목록 복원하기','사회초년생과 첫 월급 이야기하기','당시 가장 사고 싶던 건 평범한 식탁이었어요.','요즘도 첫 월급날의 설렘은 똑같았어요.'],
];
const links=recalls.map(([key,title,detail,a,b,x,y],i)=>({
  id:'echo-'+key,requires:[key],title,detail,choices:[
    pick('echo-'+key+'-a',a,'내가 기억하는 방식을 살려요.','spark',[{art:4,joy:3},{learning:3,joy:4},{art:3,bond:2,joy:2}][i%3],{narration:x}),
    pick('echo-'+key+'-b',b,'다른 사람과 기억을 나눠요.','link',[{bond:4,joy:2},{bond:3,learning:2,joy:1},{bond:3,art:3}][i%3],{narration:y})
  ]
}));
const elder=seniorEvents.map(e=>({...e, requires:e.requires?[e.requires]:[],
  choices:e.choices.map((c,i)=>({...c,id:e.id+(i?'-b':'-a'),topic:e.topic}))}));
const catalog=[...elder,...links,...events,...original.map(e=>({...e,requires:[]}))];
function pair(e){
  return e.choices?.slice(0,2).map(c=>({...c,narration:c.narration??memories[c.id]})) ??
    [makeCard(e.id+'-a',e.a),makeCard(e.id+'-b',e.b)];
}
const seniorDeck=catalog.map(e=>({...e,choices:pair(e)}));
const allPauses=[...quiet.map(([title,detail],i)=>[title,pauseLines[i],detail]),...pauses];
const allExtras=[...options.map(([kind,title,detail],i)=>[kind,title,offerLines[i],detail]),...invitations];

function unused(life,seed,deck,field){
  const last=new Map();
  for(const h of life.history)if(h.page?.[field]!=null)last.set(h.page[field],h.decisionAge);
  const pool=deck.map((_,i)=>i).filter(i=>!last.has(i));
  return pool.length ? pool[(seed+life.age*17)%pool.length] : last.keys().next().value;
}
export function recovery(life,seed){
  const pauseId=unused(life,seed,allPauses,'pause');
  const [title,narration,detail]=allPauses[pauseId];
  return {pauseId,rest:pick('rest',title,detail??'한 해의 속도를 조금 늦춰요.','leaf',rewards.rest.effect,{narration})};
}
function personalized(life,chosen){
  const results=[];
  const selected=[...chosen.values()];
  const hobby=selected.findLast(h=>h.hobby && h.decisionAge<=life.age-2);
  if(hobby) results.push({id:'hobby-memory',title:hobby.hobby+' 모임의 옛 친구',source:hobby,
    detail:'취미를 시작하던 무렵의 나를 기억하는 이웃이 찾아왔어요.',choices:[
      pick('hobby-memory-a',hobby.hobby+' 첫날을 만화로 남기기','기억에 남은 실수까지 그려요.','spark',{art:4,joy:3},{narration:'나와 같은 실수를 했다는 사람이 손을 들었어요.'}),
      pick('hobby-memory-b',hobby.hobby+' 초보 모임에 가기','처음 시작하는 사람과 짝을 이뤄요.','link',{bond:4,learning:3},{narration:'처음이라며 망설이던 짝이 다음 모임을 기다린대요.'}),
    ]});
  const work=selected.findLast(h=>h.duty);
  if(work)results.push({id:'duty-memory',title:'내 일이 남긴 흔적',source:work,detail:'예전 일터의 후배가 그날의 결정을 다시 묻고 싶대요.',choices:[
    pick('duty-memory-a','그때의 사정 설명하기','무엇을 얻고 포기했는지 짚어 줘요.','book',{learning:4,bond:2,joy:1},{narration:'후배는 정답보다 망설였던 이유가 더 도움이 됐대요.'}),
    pick('duty-memory-b','후배가 찾은 답부터 듣기','세월이 흐른 뒤 달라진 점을 들어요.','link',{bond:5,joy:2},{narration:'내가 놓친 방법을 후배가 이미 실천하고 있었어요.'}),
  ]});
  const project=selected.findLast(h=>h.choiceId.startsWith('time-project-') && h.decisionAge<=life.age-2);
  if(project)results.push({id:'weekend-memory',title:'그 주말을 다시 만난 날',source:project,detail:'주말에 만든 물건을 모아 전시하자는 초대장이 왔어요.',choices:[
    pick('weekend-memory-a','작품에 탄생 일화 붙이기','만들던 날의 이야기를 적어요.','book',{learning:2,art:3,joy:2},{narration:'작품 설명을 읽은 사람이 꼭 자기 이야기 같다고 했어요.'}),
    pick('weekend-memory-b','비슷한 물건 만든 이웃 만나기','만드는 과정부터 비교해요.','link',{bond:3,learning:3},{narration:'같은 재료로도 이렇게 다른 물건이 나올 줄은 몰랐어요.'})
  ]});
  return results;
}
// Some original pairs both cost health or cash. Keep a smaller role available
// in the same scene, without granting the reward for either larger commitment.
const smallRoles={
  sky:['별을 이어 그림 남기기','창가에서 가장 밝은 별을 따라 그려요.','하늘에 나만 볼 수 있는 작은 물고기가 생겼어요.'],
  ocean:['유리 조각의 색깔 기록하기','앉은 자리에서 바닷빛을 나눠 봐요.','초록색만 여섯 가지나 됐어요.'],
  drum:['관객석에서 박자 맞추기','행진단이 지나갈 때 손뼉을 쳐요.','제일 작은 단원이 내 손뼉에 맞춰 발을 구르기 시작했어요.'],
  'classic-market':['장터 안내판 써 주기','쉬어 가는 자리에 오늘의 물건을 적어요.','손님 두 명이 내 안내를 보고 가게를 찾았어요.'],
  'classic-care':['창가에서 동화 읽어 주기','집에 있는 책 한 권을 이웃 아이와 읽어요.','끝까지 같이 읽더니 이번에는 자기가 읽어 주겠대요.'],
};
export function smallRole(episode){
  if(!smallRoles[episode])return null;
  const [title,detail,narration]=smallRoles[episode];
  return pick(episode+'-help',title,detail,'spark',{art:2,bond:1,joy:1},{chapter:episode,narration});
}

export function chapterScene(life,seed){
  const {age,history}=life,ctx=context(life),chosen=new Map(),seen=new Set();
  for(const h of history){
    if(h.choiceId && (h.choiceId!=='memory-note'||h.decisionAge===70))chosen.set(h.choiceId,h);
    if(h.page?.episode || h.chapter) seen.add(h.page?.episode??h.chapter);
  }
  const job=jobProject(life,chosen);
  // Deferred chapters bypass the normal eligibility check. Remove invitations
  // from people who have died before looking up either kind of chapter.
  const friendGone=life.path.people?.daon?.deceasedAt!=null;
  const partnerGone=life.path.romance?.deceasedAt!=null;
  const all=[...personalized(life,chosen),...seniorDeck].filter(e=>{
    if(partnerGone && (e.id==='couple' || e.family==='married' || e.family==='dating')) return false;
    if(friendGone && ['echo-desk','echo-first-desk','echo-reunion'].includes(e.id)) return false;
    if(e.id==='echo-away-team' || e.id==='echo-kept-promise'){
      const {children,married}=life.path;
      if(children.some(born=>born<=43)) return true;
      return married!=null && married<=43 ? !partnerGone : !friendGone;
    }
    return true;
  });
  if(job) all.push({...job,choices:pair(job)});
  const candidates=[];
  for(const e of all){
    if(seen.has(e.id) || !eligible({...e,requires:null},life,ctx))continue;
    const source=e.source??e.requires?.map(id=>chosen.get(id)).filter(Boolean).sort((a,b)=>b.decisionAge-a.decisionAge)[0];
    if((e.requires?.length&&!source) || (source && age-source.decisionAge<2))continue;
    candidates.push({...e,source});
  }
  const priority=candidates.find(e=>e.id===job?.id);
  const next=candidates.filter(e=>e.source);
  const pool=next.length ? next : candidates;
  const repeats=e=>e.choices.filter(c=>ctx.effects.has(signature(c))).length;
  const sorted=ranked(life,ctx,pool,seed);
  // Keep the connection to an earlier choice even if both rewards are familiar.
  const e=priority??sorted.sort((a,b)=>repeats(a)-repeats(b))[0];
  const {pauseId,rest}=recovery(life,seed);
  const offerId=unused(life,seed,allExtras,'extra');
  const [kind,title,narration,detail]=allExtras[offerId];
  const opportunity={...offers[kind],title,narration,detail:detail??'쌓아 온 힘을 이웃과 나누는 기회예요.',opportunity:true};
  const deferred=history.flatMap(h=>{
    if(!h.page?.deferred || chosen.has(h.page.episode+'-a') || chosen.has(h.page.episode+'-b'))return [];
    const prior=h.page.sourceId && chosen.get(h.page.sourceId);
    const past=prior && ['hobby-memory','weekend-memory','duty-memory'].includes(h.page.episode)
      ? personalized(life,new Map([[prior.choiceId,prior]])).find(x=>x.id===h.page.episode)
      : all.find(x=>x.id===h.page.episode);
    if(!past || age>past.max || past.choices.some(c=>chosen.has(c.id)))return [];
    return [{title:past.title,age:h.decisionAge,detail:past.detail,choices:past.choices.map(c=>({...c,chapter:past.id,returning:true}))}];
  });
  return {title:e.title,detail:(e.source?e.source.decisionAge+'살에 고른 ‘'+e.source.title+'’에서 이어져요. ':'')+e.detail,
    episode:e.id,follow:!!e.source,sourceId:e.source?.choiceId,canDefer:true,pauseId,offerId,deferred,
    choices:[...e.choices.map(c=>({...c,chapter:e.id,continuation:!!e.source})),{...rest,chapter:e.id},opportunity]};
}
// Keep the four existing affection/cost tiers, including a free way to spend time together.
const dates = [
  ['바닷가에서 일출 보기','끝까지 남은 별을 함께 찾았어요.','갓 구운 빵 나눠 먹기','서로 좋아하는 부분을 떼어 주었어요.','버스 정류장에서 그림자 놀이하기','발끝을 맞춰 긴 그림자를 만들었어요.','늦잠 자기'],
  ['야간 열차 타기','낯선 역에서 둘만의 기념사진을 남겼어요.','야시장 꼬치 맛보기','가장 맛있는 집에 별표를 쳤어요.','별자리 함께 찾기','두 사람이 찾은 별에 별명을 붙였어요.','혼자 별 보기'],
  ['둘이서 도자기 빚기','손잡이가 반대인 짝꿍 컵을 만들었어요.','사진관에서 사진 찍기','마지막 사진은 둘 다 눈을 감았어요.','서로의 얼굴 그려 주기','닮은 곳을 찾다 한참 웃었어요.','내 방 꾸미기'],
  ['섬으로 배 타고 가기','한 바퀴를 돌고도 돌아가기 아쉬웠어요.','수제비 끓여 먹기','크기가 제각각인 수제비를 나눠 먹었어요.','종이배 경주하기','두 배가 나란히 결승선에 닿았어요.','빗소리 듣기'],
  ['뮤지컬 보러 가기','집에 오는 길에도 후렴을 따라 불렀어요.','노래방에서 듀엣 부르기','화음이 맞는 순간 눈이 마주쳤어요.','서로에게 노래 골라 주기','한 곡씩 들으며 좋아하는 이유를 말했어요.','이어폰 끼고 음악 듣기'],
  ['숲속 오두막 빌리기','문을 열자 다람쥐가 먼저 찾아왔어요.','꽃시장에 가기','서로 닮은 꽃을 한 송이씩 골랐어요.','네잎클로버 찾기','세 잎을 두 개 찾아 행운을 나눴어요.','집에서 화초 돌보기'],
  ['둘만의 요리 수업 듣기','처음 만든 만두에 각자 이름을 붙였어요.','도시락 바꿔 먹기','서로에게 좋아하는 반찬을 양보했어요.','냉장고 재료로 요리 대결하기','같은 재료로 전혀 다른 요리가 나왔어요.','느긋하게 혼밥하기'],
  ['야구장 응원석에 앉기','서로 다른 팀을 응원하다 함께 웃었어요.','탁구 한 판 치기','둘이 공을 스무 번 넘기는 데 성공했어요.','운동장에서 배드민턴 치기','바람이 불 때마다 자리를 바꿨어요.','혼자 가볍게 몸 풀기'],
  ['온천 마을 다녀오기','더운 김이 오르는 마을에서 겨울을 보냈어요.','따뜻한 붕어빵 사 먹기','마지막 한 마리를 반씩 나눴어요.','눈사람 한 쌍 만들기','나뭇가지로 두 눈사람의 손을 이어 줬어요.','전기장판에서 쉬기'],
  ['천문대에서 밤 보내기','망원경 속 토성의 고리를 같이 봤어요.','보드게임 카페 가기','승부를 잊고 새 규칙을 만들었어요.','서로의 어린 시절 퀴즈 풀기','몰랐던 별명을 하나씩 알아냈어요.','밀린 책 읽기'],
  ['벚꽃 기차 여행 가기','창문 가득 꽃잎이 흩날렸어요.','시장 꽃다발 선물하기','좋아하는 색을 기억해 줘서 기뻤어요.','첫 만남 장소 다시 찾기','처음에는 못 했던 말까지 털어놨어요.','옛 사진 정리하기'],
  ['둘만의 녹음실 예약하기','둘의 웃음까지 노래에 담겼어요.','헌책방에서 책 골라 주기','첫 장에 짧은 추천사를 적어 줬어요.','미래의 우리에게 편지 쓰기','다시 열어 볼 날을 봉투에 적었어요.','일기 쓰기'],
  ['저녁 유람선에 오르기','다리 밑을 지날 때마다 둘의 목소리가 메아리쳤어요.','강가에서 물고기 모양 초콜릿 사기','고른 물고기의 꼬리를 서로 먼저 베어 물었어요.','물에 비친 간판 거꾸로 읽기','한 글자씩 짚다가 둘 다 가게 주인을 보고 웃었어요.','베개 커버 갈기'],
  ['소극장 맨 앞줄 예약하기','배우의 즉석 질문에 우리 둘이 딴 대답을 했어요.','포스터 가게에서 영화 엽서 고르기','같은 영화를 고르고도 좋아하는 장면은 달랐어요.','드라마 명장면 따라 하기','주인공보다 옆집 아저씨 흉내를 더 잘 냈어요.','좋아하는 영화 끝까지 보기'],
  ['폐교를 고친 숙소에서 자기','칠판에 둘의 이름을 쓰고 소등 종을 기다렸어요.','문방구에서 추억의 간식 나누기','처음 먹어 본다던 사람이 한 봉지를 더 샀어요.','짝꿍이 된 상상으로 쪽지 돌리기','쪽지를 펼치니 두 사람 다 수업 끝나고 만나자고 썼어요.','이불 말리며 쉬기'],
  ['목공방에서 한 쌍의 책꽂이 만들기','두 책꽂이를 맞대니 둥근 달이 나타났어요.','문구점에서 서로의 펜 고르기','받은 펜으로 제일 먼저 서로의 이름을 적었어요.','어릴 적 읽던 동화 번갈아 읽기','내가 여우를 맡자 상대가 멋진 나무 목소리를 냈어요.','공책에 낙서하기'],
  ['호숫가 작은 정원 관람하기','물가에 핀 꽃 사이로 사진 속 두 얼굴이 보였어요.','과수원에서 잘 익은 배 고르기','길쭉한 배와 둥근 배를 깎아 맛을 비교했어요.','서로 닮은 나무 찾아 이름 붙이기','둘이 붙인 이름이 나란히 선 나무 두 그루에 남았어요.','창문 아래 화분 옮기기'],
  ['지역 축제 특별석에서 불꽃 구경하기','같은 순간 소원을 빌고도 내용은 비밀로 했어요.','야시장 즉석 초상화 맡기기','화가는 닮은 얼굴 대신 똑같은 손짓을 잡아냈어요.','둘만 아는 인사 동작 만들기','멀리서도 알아보는 손짓이 하나 생겼어요.','집에서 창밖 야경 보기'],
  ['옛 기차역 식당 예약하기','승차권처럼 생긴 영수증을 반씩 뜯어 간직했어요.','길거리 호떡 반씩 맛보기','각자 산 호떡을 바꿨는데 둘 다 바꾼 쪽이 더 좋았어요.','기억에 남은 맛 순위 매기기','우리의 일등은 비 오던 날 나눠 먹은 김밥이었어요.','혼자 죽 끓여 먹기'],
  ['염색 공방에서 손수건 물들이기','접힌 자리를 펼치니 두 장에 다른 물결이 생겼어요.','시장 단추 가게에서 모양 맞추기','서로의 소맷단에 닮은 단추를 하나씩 달았어요.','오래 입은 옷에 얽힌 사연 나누기','어떤 약속 날 입었는지 나보다 상대가 더 잘 기억했어요.','계절 옷 손질하기'],
  ['온실 카페에서 이른 차 마시기','우리가 고른 찻잎을 닮은 나무가 바로 옆에 있었어요.','향 가게에서 서로 좋아할 비누 고르기','세수할 때마다 오늘 고른 귤 향이 떠올랐어요.','빗소리로 박자 맞추기','창틀을 두드리다가 어느새 짧은 곡이 생겼어요.','맨발로 마루에서 쉬기'],
  ['산골 마을 별빛 축제 다녀오기','조명이 꺼진 순간 별보다 먼저 서로의 손을 찾았어요.','동네 찻집에서 퍼즐 맞추기','부족한 조각 하나가 찻잔 받침 밑에서 나왔어요.','둘만의 별명으로 짧은 시 짓기','서로가 지은 마지막 줄을 바꿔 읽으니 더 잘 어울렸어요.','라디오 사연에 귀 기울이기'],
  ['낯선 도시에서 하루씩 안내 맡기기','한 사람은 미술관으로 다른 한 사람은 시장으로 이끌었어요.','골목 사진관에서 필름 현상하기','흔들린 사진에 둘이 같이 웃던 순간이 그대로 남았어요.','우리만의 동네 명소 뽑기','다들 지나치는 작은 계단이 첫 명소로 뽑혔어요.','오래 묵힌 여행 수첩 꺼내기'],
  ['작은 식당 빌려 기념일 보내기','주방에서 오래전 얘기를 듣고 추억의 한 접시를 내왔어요.','작은 케이크에 기념 초 꽂기','몇 년이든 오늘 하루를 기념하자며 초 하나만 켰어요.','서로의 하루에서 고마운 일 찾기','늘 먼저 열어 준 문을 기억해 줘서 마음이 따뜻했어요.','찬장에 아껴 둔 찻잔 꺼내기'],
];
const soloOutcomes = [
  '오랜만에 알람 없이 일어났어요. 함께 먹기로 한 아침은 다음에 먹기로 했어요.',
  '별을 세다 오늘 같이 봤으면 좋았을 별 하나를 마음에 담았어요.',
  '방을 꾸미고 나니 같이 고르려던 빈 액자가 눈에 들어왔어요.',
  '마음은 차분해졌지만 우산을 나눠 쓰던 날이 그리웠어요.',
  '음악에 흠뻑 빠진 사이 만나자는 연락을 놓쳤어요.',
  '새잎을 발견했는데 바로 보여 줄 사람이 없어 아쉬웠어요.',
  '먹고 싶은 걸 골랐는데 건너편 자리가 조금 허전했어요.',
  '어깨가 가벼워졌어요. 나란히 운동할 시간은 줄었어요.',
  '따뜻하게 쉬다가 기다리던 전화에 늦게 답했어요.',
  '책을 다 읽고 보니 만나기로 한 시간을 미뤄야 했어요.',
  '사진을 정리하다 올해는 같이 찍은 사진이 적다는 걸 알았어요.',
  '일기는 길어졌지만 오늘 나눈 대화는 짧았어요.',
  '깨끗한 베개에 눕자마자 잠들어 잘 자라는 인사를 놓쳤어요.',
  '영화 끝에 나눈 감상은 짧은 문자 한 통뿐이었어요.',
  '보송한 이불을 덮고 누웠더니 미뤄 둔 약속이 생각났어요.',
  '공책에 그린 얼굴 하나가 오늘 못 만난 사람과 닮았어요.',
  '방에 빛이 더 잘 들어요. 함께 가기로 한 꽃집은 다음에 들르기로 했어요.',
  '불 켜진 거리가 예뻐서 사진을 보냈지만 답장은 늦게 왔어요.',
  '따뜻한 한 그릇에 속이 편해졌어요. 함께할 저녁은 다음을 기약했어요.',
  '옷 정리는 끝났지만 둘이 외출할 시간은 남지 않았어요.',
  '시원한 마루에 앉아 쉬다 곁에 빈자리가 보였어요.',
  '사연에 귀를 기울이다 정작 상대의 하루는 묻지 못했어요.',
  '수첩 속 지난 여행은 생생했지만 새 계획은 뒤로 미뤘어요.',
  '찻잔 하나만 꺼냈다가 다음엔 둘이 마셔야겠다고 생각했어요.',
];

// Reserve each holiday its own set. Changing partners never restarts the deck
// or carries a previous partner's reply into the new relationship.
export function variedDate(life, entry, slot) {
  const years = life.age - life.path.partner;
  const past = (life.history ?? []).filter(h=>h.choiceId?.startsWith('date-'));
  if (years <= 1 && !past.length) return entry;
  const index = Math.max(0,(slot ?? years - 1) - 1) % dates.length;
  const [a,an,b,bn,c,cn,alone] = dates[index];
  const last = past.findLast(h=>h.decisionAge >= life.age-4 && h.decisionAge >= life.path.partner);
  const details = [
    [a,an],[b,bn],[c,cn],[alone,soloOutcomes[index]],
  ];
  const choices = entry.choices.map((option,i)=>{
    const [title,narration] = details[i];
    return {...option,title,narration,detail:[
      '둘만의 특별한 하루를 계획해요.', '작은 비용으로 기분을 바꿔요.',
      '돈을 쓰지 않고 둘이서 즐겨요.', '편하게 쉬지만 애정은 조금 줄어요.',
    ][i]};
  });
  const replies = {
    '목공방에서 한 쌍의 책꽂이 만들기':['달 모양 책꽂이에 책 꽂기','손수 만들었던 책꽂이에 첫 책을 골라요.','각자 아끼는 책 한 권이 보름달을 사이에 두고 만났어요.'],
    '야시장 즉석 초상화 맡기기':['초상화 속 손짓 다시 해 보기','시장 화가가 그린 우리를 따라 해요.','그때만큼이나 닮은 손짓에 둘 다 웃었어요.'],
    '염색 공방에서 손수건 물들이기':['물결 손수건으로 도시락 싸기','서로 다른 무늬의 손수건을 가져와요.','나란히 펼친 두 물결이 한 강처럼 이어졌어요.'],
    '미래의 우리에게 편지 쓰기':['전에 쓴 편지 함께 열기','약속했던 날이 왔어요.','둘이 쓴 편지의 마지막 문장이 똑같았어요.'],
    '둘이서 도자기 빚기':['우리가 만든 컵으로 차 마시기','구워진 짝꿍 컵이 배달됐어요.','차를 마실 때마다 처음 흙을 만지던 날이 생각났어요.'],
    '사진관에서 사진 찍기':['둘만의 사진전 꾸미기','예전 사진들로 빈 벽을 꾸며요.','눈을 감은 사진이 가장 마음에 들었어요.'],
    '서로에게 노래 골라 주기':['둘만의 재생 목록 만들기','그때 고른 노래에 추억을 적어 봐요.','노래마다 그때의 풍경이 떠올랐어요.'],
    '헌책방에서 책 골라 주기':['책 속 추천사에 답장 쓰기','그때 받은 책을 다 읽었어요.','각자 밑줄 친 문장을 서로에게 읽어 줬어요.'],
  };
  const reply = last && replies[last.title];
  if (reply) {
    const [title,detail,narration] = reply;
    choices[2] = {...choices[2],title,detail,narration};
  }
  return {...entry,title:entry.title+' · '+years+'주년',choices};
}
