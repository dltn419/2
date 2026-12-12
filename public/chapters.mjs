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
export function adultScene(life, seed, stage, originalScene) {
  const deck = STORIES[stage];
  const seen = new Map(life.history.filter(h=>h.chapter).map(h=>[h.chapter,h.decisionAge]));
  const pool = [...deck.map(s=>['classic-'+s.choices[0].id]), ...(stage ? adult : young)];
  const recent = seen.get('classic-'+originalScene.choices[0].id);
  const fresh = pool.filter(([id])=>!seen.has(id));
  const [id,title,detail,a,b] = recent == null ? ['classic-'+originalScene.choices[0].id] :
    fresh.length ? fresh[(seed+life.age)%fresh.length] : pool.sort(([x],[y])=>seen.get(x)-seen.get(y))[0];
  const old = deck.find(s=>'classic-'+s.choices[0].id === id);
  const cards = old ? old.choices.slice(0,2) : [makeCard(id+'-a',a),makeCard(id+'-b',b)];
  const [pause,note] = quiet[(seed+life.age)%quiet.length];
  cards.push(pick('rest',pause,note,'leaf',rewards.rest.effect));
  return {title:old?.title ?? title, detail:old?.detail ?? detail, choices:cards.map(c=>({...c,chapter:id}))};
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
  return {id, title, detail:job.title+' 경력을 살려 달라는 부탁이 왔어요. 어떤 방식으로 참여할까요?',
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
function makeCard(id, [reward,title,detail]) {
  const {effect,mark,habit} = rewards[reward];
  return pick(id,title,detail,mark,effect,habit ? {habit} : {});
}

export function chapterScene(life, seed) {
  const {age,history} = life;
  const chosen = new Map(), seen = new Map();
  for (const item of history) {
    // Only the age-70 notebook event is an actual letter to one's younger self.
    if (item.choiceId && (item.choiceId !== 'memory-note' || item.decisionAge === 70)) {
      chosen.set(item.choiceId,item);
    }
    if (item.chapter) seen.set(item.chapter,item.decisionAge);
  }
  const job = jobProject(life,chosen);
  const ready = event => event && !seen.has(event.id) && (!event.source || age-event.source.decisionAge >= 2);
  const next = events.filter(e=>e.requires.length && !seen.has(e.id)).map(e=>({
    ...e, source:e.requires.map(id=>chosen.get(id)).filter(Boolean).sort((a,b)=>b.decisionAge-a.decisionAge)[0]
  })).filter(e=>e.source && ready(e)).sort((a,b)=>b.source.decisionAge-a.source.decisionAge);
  const previous = history.findLast(h=>h.chapter);
  const consecutive = previous?.decisionAge === age-1 && previous.continuation;
  let entry;
  if (ready(job)) entry = job;
  else if (!consecutive && next.length) entry = next[0];
  if (!entry) {
    const pool = [...events.filter(e=>!e.requires.length), ...original];
    const fresh = pool.filter(e=>!seen.has(e.id));
    entry = fresh.length ? fresh[(seed+age*17)%fresh.length] :
      pool.sort((a,b)=>seen.get(a.id)-seen.get(b.id))[0];
  }
  const {id,source} = entry;
  const cards = entry.choices?.slice(0,2) ?? [makeCard(id+'-a',entry.a),makeCard(id+'-b',entry.b)];
  const [title,detail] = quiet[(age+seed)%quiet.length];
  cards.push(pick('rest',title,detail,'leaf',rewards.rest.effect));
  const [offer,label,note] = options[(age+seed)%options.length];
  cards.push({...offers[offer],title:label,detail:note,opportunity:true});
  return {
    title:entry.title,
    detail:(source ? source.decisionAge+'살에 고른 ‘'+source.title+'’에서 이어져요. ' : '')+entry.detail,
    choices:cards.map(c=>({...c,chapter:id,continuation:Boolean(source)})),
  };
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
];
export function variedDate(life, entry) {
  const years = life.age - life.path.partner;
  if (years <= 1) return entry;
  const n = years - 2;
  const cycle = Math.floor(n/dates.length);
  const [a,an] = dates[n%dates.length];
  const [,,b,bn] = dates[(n+cycle)%dates.length];
  const [,,,,c,cn] = dates[(n+2*cycle)%dates.length];
  const alone = dates[(n+3*cycle)%dates.length][6];
  const last = life.history?.findLast(h=>h.choiceId?.startsWith('date-') && h.decisionAge === life.age-1);
  const details = [
    [a,an],[b,bn],[c,cn],[alone,'혼자만의 시간을 가지며 쉬었어요. 함께할 시간은 줄었어요.'],
  ];
  const choices = entry.choices.map((option,i)=>{
    const [title,narration] = details[i];
    return {...option,title,narration,detail:[
      '둘만의 특별한 하루를 계획해요.', '작은 비용으로 기분을 바꿔요.',
      '돈을 쓰지 않고 둘이서 즐겨요.', '편하게 쉬지만 애정은 조금 줄어요.',
    ][i]};
  });
  const replies = {
    '미래의 우리에게 편지 쓰기':['작년에 쓴 편지 함께 열기','약속했던 날이 왔어요.','둘이 쓴 편지의 마지막 문장이 똑같았어요.'],
    '둘이서 도자기 빚기':['우리가 만든 컵으로 차 마시기','구워진 짝꿍 컵이 배달됐어요.','차를 마실 때마다 처음 흙을 만지던 날이 생각났어요.'],
    '사진관에서 사진 찍기':['둘만의 사진전 꾸미기','작년 사진들로 빈 벽을 꾸며요.','눈을 감은 사진이 가장 마음에 들었어요.'],
    '서로에게 노래 골라 주기':['둘만의 재생 목록 만들기','작년에 고른 노래에 추억을 적어 봐요.','노래마다 그때의 풍경이 떠올랐어요.'],
    '헌책방에서 책 골라 주기':['책 속 추천사에 답장 쓰기','작년에 받은 책을 다 읽었어요.','각자 밑줄 친 문장을 서로에게 읽어 줬어요.'],
  };
  const reply = last && replies[last.title];
  if (reply) {
    const [title,detail,narration] = reply;
    choices[2] = {...choices[2],title,detail,narration};
  }
  return {...entry,title:entry.title+' · '+years+'주년',choices};
}
