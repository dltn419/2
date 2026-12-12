import { CAREERS } from './content.mjs';

// Each row is a pair of bookends. The actual player's actions and their
// recorded outcomes go between them. No hypothetical achievements or NPCs.
function book(text) {
  return new Map(text.trim().split('\n').map(row => {
    const [key, title, opening, closing] = row.split('|');
    return [key, { title, opening, closing }];
  }));
}

// Use only when the person actually worked in this profession. Invitations,
// unmet job requirements, the last job shown in the UI and dreams don't count.
const jobs = book(`
crew|어서 오세요, 또 오세요|매장 문이 열리면 고개부터 들었어요.|두 인사 사이에 내 하루가 들어 있었어요.
cleaner|발자국이 없는 아침|깨끗이 닦은 바닥에는 내가 지나간 흔적도 남지 않아요.|발자국 하나 없이 바닥이 빛나면 내 일도 끝이었어요.
restaurant|한 상이 비고 나면|그릇 부딪는 소리만 들어도 식당이 얼마나 바쁜지 알았어요.|그 떠들썩한 한 끼 속에 내 손길도 조금씩 섞여 있었어요.
delivery|문 앞까지 남은 거리|주소 한 줄을 따라 낯선 동네로 들어가는 일이 익숙해졌어요.|누군가 한참 기다린 물건이 내 손을 거쳐 집에 닿았어요.
staff|같이 쓴 일정표|회사에서 보낸 날들을 떠올리면 한 칸에 여러 이름이 겹쳐 보여요.|내가 혼자 끝냈다고 생각했던 일에도 앞뒤로 누군가 있었어요.
factory|손끝으로 외운 순서|공장에서는 눈보다 손이 먼저 다음 순서를 알았어요.|수없이 만든 물건 중에 지금도 어딘가에 쓰이는 게 있을까요?
care|이웃이라는 이름|마을 일을 맡고 나서부터 골목마다 떠오르는 얼굴이 생겼어요.|그 얼굴을 하나씩 짚어 보니 내가 살던 마을이 그려졌어요.
farmer|흙이 기억하는 계절|씨앗을 심는 날부터 거두는 날까지 날씨에 온 마음을 썼어요.|내 달력에는 계절마다 다른 흙냄새가 났어요.
studio|내 손의 작은 버릇|같은 모양을 만들려고 해도 손이 닿은 자리마다 조금씩 달랐어요.|어디서든 내 작품을 알아볼 수 있는 이유였어요.
cook|첫 숟갈을 기다리며|음식을 다 만들고 나면 첫 숟갈을 뜨는 사람에게 눈길이 갔어요.|한 숟갈 더 뜨는 모습이 그렇게 반가울 수가 없었어요.
caregiver|곁에서 맞춘 걸음|누군가의 하루를 돌보려면 그분의 속도를 먼저 알아야 했어요.|서두르던 내 걸음도 그 곁에서 조금 느려졌어요.
sales|문을 두드리기 전에|물건을 소개하러 가는 길에는 꺼낼 말이 참 많았어요.|막상 마주 앉으면 먼저 듣고 싶은 게 더 많았어요.
marketing|어떻게 말을 걸까|사람들의 발길을 붙잡으려고 짧은 문장 하나에도 오래 매달렸어요.|이 글을 읽을 한 사람을 떠올리면 그제야 첫마디가 나왔어요.
tech|기계가 고르게 숨 쉴 때|설비가 내는 소리에서 평소와 다른 한 박자를 찾는 일이었어요.|고르게 돌아가는 소리만큼 마음을 놓이게 하는 게 없었어요.
creator|화면 건너편의 한 사람|영상을 만드는 동안에는 렌즈 너머가 잘 보이지 않았어요.|그 너머에서 누가 어떤 표정으로 봤을지 궁금해요.
civil|서류 너머의 사정|서류 한 장을 채우는 데도 사람마다 다른 사정이 있었어요.|작은 글씨로 적힌 이름들이 그때의 동네를 생각나게 해요.
teacher|칠판을 등지고|교실에서 내 눈에 가장 잘 보이는 건 아이들의 얼굴이었어요.|지금도 눈을 감으면 책상 사이에 난 좁은 길이 보여요.
athlete|숨을 고르던 시간|경기 직전이면 내 숨소리가 유난히 크게 들렸어요.|그 짧은 숨 한 번에 얼마나 많은 연습이 들어 있었는지 몰라요.
nurse|잠든 사람 곁의 발걸음|병동을 걸을 때는 발소리에도 신경을 썼어요.|누군가 푹 잘 수 있는 밤도 내가 바라던 일 중 하나였어요.
lab|아직 모르는 것들|관찰한 사실을 적고 나면 궁금한 게 하나씩 더 생겼어요.|끝내 답을 못 찾은 질문까지도 내겐 참 재미있었어요.
bio|작은 생명의 시간|살아 있는 것을 연구하며 내가 기다려야 하는 순간을 배웠어요.|아무 변화도 없어 보이던 그사이에도 생명은 제 일을 하고 있었어요.
developer|버튼 하나가 눌리기까지|화면에선 손가락 한 번으로 끝나는 일이었어요.|그 한 번이 잘되게 하려고 쓴 줄들이 내게는 다 보여요.
shop|문을 열어 둔 날들|내 가게에 불을 켜고 나면 거리가 조금 다르게 보였어요.|그 불빛을 보고 안으로 들어온 사람들 덕에 내 하루가 시작됐어요.
chip|아주 작은 세계|손톱보다 작은 곳에 길을 내는 일이었어요.|가까이 들여다볼수록 세상은 더 넓어졌어요.
doctor|진료실의 두 의자|진료실에서 하루에도 몇 번씩 누군가와 마주 앉았어요.|의자를 조금 당겨야 들리는 목소리들이 오래 남았어요.
coach|한 번만 더 해 볼래요?|같은 동작도 배우는 사람에 따라 다르게 설명해야 했어요.|어떤 말이 몸으로 전해지는 순간을 보는 게 좋았어요.
cafe|따뜻한 잔을 건네며|카페에선 한 잔을 내어 주는 짧은 사이에도 계절을 느꼈어요.|얼음 부딪는 소리와 김이 서리는 창이 번갈아 떠올라요.
baker|오븐 앞에서 보낸 아침|반죽이 부풀 때까지 기다리는 시간도 빵을 만드는 일이었어요.|따뜻한 빵 냄새가 날 때면 그 시절이 제일 먼저 떠올라요.
hairdresser|거울 속에서 마주한 얼굴|거울을 통해 누군가와 눈을 맞추는 게 익숙해졌어요.|마지막으로 거울을 보는 그 짧은 순간엔 나도 늘 조금 떨렸어요.
hotel|낯선 도시의 첫인사|호텔에서 일하며 여러 여행의 첫날과 마지막 날을 만났어요.|누군가의 여행 이야기 한쪽에 내 인사도 남아 있을까요?
realtor|빈집을 둘러보며|빈방을 보러 온 사람들은 벌써 그 안에서 살아 보고 있었어요.|아직 놓이지 않은 가구 자리가 사람마다 달랐어요.
construction|길을 지나다 고개를 들면|공사 현장에서 보낸 시간은 차곡차곡 눈앞에 쌓였어요.|그곳에서 누군가 평범한 하루를 보낸다면 참 기쁠 것 같아요.
mechanic|다시 길 위로|정비를 시작할 때와 마칠 때, 같은 차의 소리를 들었어요.|고친 차가 내 손을 떠나 가게 될 길을 생각해요.
electrician|저녁에 켜지는 것들|전기 일을 하다 보니 벽 속으로 이어진 길이 눈에 그려졌어요.|어디선가 불이 켜질 때마다 그 길을 잠깐 생각해요.
busDriver|같은 길, 다른 하루|같은 정류장도 시간마다 기다리는 얼굴이 달랐어요.|내게는 한 바퀴였던 길이 누군가에겐 하루의 시작이었어요.
freightDriver|짐을 싣고 달린 길|짐을 싣는 곳과 내리는 곳 사이에 내 일터가 있었어요.|멀리 떨어진 두 곳이 내 하루만큼 가까워졌어요.
mechanicalEngineer|도면에서 움직임으로|종이 위에서는 손가락으로 짚어 가며 기계를 움직여 봤어요.|머릿속에서만 맞물리던 것들이 실제로 돌아갈 때의 기분을 기억해요.
architect|선 하나로 생긴 방|선을 조금 옮기면 누군가 지낼 방의 모양이 달라졌어요.|문을 열고 들어올 사람의 눈높이에서 그 집을 떠올려 봐요.
livestock|아침마다 살핀 눈빛|말을 할 수 없는 동물들과 지내다 보니 작은 몸짓에 눈이 갔어요.|먹이를 먹으러 다가오는 익숙한 소리가 귀에 남았어요.
banker|통장의 첫 줄|돈을 맡기러 온 사람마다 모으고 싶은 이유가 달랐어요.|숫자를 보고도 그 돈으로 이루고 싶은 일을 떠올리게 됐어요.
accountant|한 줄씩 맞춰 본 날들|장부에는 한 달의 일이 숫자로 빼곡하게 남았어요.|줄을 따라가다 보면 그달에 다들 얼마나 바빴는지 보였어요.
hr|새 이름을 맞는 자리|사람들과 일자리를 잇는 일을 했어요.|누군가에게 첫 출근이 얼마나 큰일인지 잊고 싶지 않았어요.
tax|일 년 치의 봉투|한 해 동안 벌고 쓴 돈을 함께 들여다보는 일이었어요.|같은 일 년을 보내고도 참 다양한 삶이 서류에 담겼어요.
police|조용한 거리의 소식|동네를 살피며 일하다 보니 평소의 풍경을 자세히 알게 됐어요.|별일 없다는 말이 그토록 반가운 일이었어요.
firefighter|무사히 돌아오는 길|소방관으로 지낸 날을 생각하면 함께 움직이던 발소리가 먼저 들려요.|갈 때만큼이나 돌아올 때도 서로를 살피는 일이 중요했어요.
militaryNco|발맞춰 걷던 사람들|처음 부사관이 되었을 때 맡았던 일들을 돌아봐요.|여럿이 같은 보폭으로 걷기까지 얼마나 자주 옆을 봐야 하는지 배웠어요.
militaryOfficer|먼저 살펴야 할 얼굴들|장교로 첫발을 내디딘 날의 무게를 기억해요.|내가 내린 한 가지 결정에도 여러 사람의 하루가 달려 있었어요.
prisonOfficer|다시 시작할 날까지|교도관으로 일하며 날짜를 세는 사람들 곁에 있었어요.|그 하루하루가 바깥에서 맞을 내일과 잘 이어지길 바랐어요.
pharmacist|봉투에 적힌 약속|약을 건넬 때면 그 사람이 집에서 봉투를 펼칠 순간을 생각했어요.|그때도 알아보기 쉬운 말로 설명하고 싶었어요.
dentist|웃을 때 보이는 것들|치과에서 일하며 한 입 편하게 먹는 일이 얼마나 소중한지 알았어요.|누군가 좋아하는 음식을 마음 놓고 먹을 수 있으면 좋겠어요.
physicalTherapist|한 걸음의 길이|물리치료를 하며 작은 움직임 하나를 유심히 보곤 했어요.|딱 한 걸음이 누군가에게는 아주 긴 여행이었어요.
counselor|말과 말 사이|상담을 하다 보면 한참 동안 아무 소리도 들리지 않을 때가 있었어요.|그 시간을 함께 보내야 비로소 들리는 말들이 있었어요.
idol|거울에 비친 첫 무대|연습생 시절엔 거울 속 내 동작 하나하나가 눈에 들어왔어요.|음악이 시작되기 전, 박자를 세던 내 입 모양이 보여요.
actor|잠시 다른 이름으로|처음 배역을 맡았을 때 입에 붙도록 다른 사람의 말을 연습했어요.|그 사람의 마음으로 바라본 세상이 내 안에도 조금 남았어요.
singer|첫 음을 내기 전에|가수로 첫발을 내딛던 시절을 떠올려요.|첫 음을 내기 직전의 고요함이 아직도 귀에 선해요.
webtoon|다음 칸으로|그림과 그림 사이에 얼마나 여백을 둘지 고민하곤 했어요.|누군가 내 이야기를 읽다가 어느 칸에서 손을 멈췄을지 궁금해요.
photographer|셔터가 닫힌 뒤에도|순간을 남기는 일을 하며 빛을 기다리는 법을 배웠어요.|사진 한 장을 보면 기다리던 시간까지 함께 돌아와요.
designer|눈에 잘 띄지 않는 마음|쓰는 사람에게 편한 모양을 찾아 자주 그리고 지웠어요.|누군가 아무 고민 없이 쓸 수 있다면 참 잘 만든 셈이에요.
fitnessTrainer|처음 세어 본 열 번|운동을 가르칠 때마다 같은 숫자를 여러 번 세었어요.|그런데도 마지막 하나를 해내는 표정은 볼 때마다 좋았어요.
producer|방송이 시작되기 직전|화면 하나를 준비하는 동안 사람들의 손이 바쁘게 오갔어요.|방송에 잡히지 않은 그 손들이 내 기억에는 가장 선명해요.
`);

const hobbies = book(`
기타|손끝에 남은 노래|기타 줄을 짚을 때마다 처음 잡은 코드가 생각나요.|손가락 네 개가 저마다 제자리를 찾던 그 순간만큼 설레는 게 또 있을까요?
피아노|두 마디면 충분했어요|처음 피아노 앞에 앉았을 때는 두 마디도 긴 곡 같았어요.|지금 맨 먼저 듣고 싶은 곡을 고르라면 그 짧은 두 마디예요.
노래|처음 들어 본 내 목소리|노래를 녹음해서 들어 본 날이 있어요.|남들은 내 목소리를 이렇게 듣고 있었구나 싶었어요.
작곡|사라지지 않은 콧노래|가볍게 흥얼거린 소리도 다시 불러 보면 작은 곡이 됐어요.|아무 악기 없이도 내 안에 노래 한 곡이 있었어요.
그림|거울 앞의 연필|처음 그린 자화상을 떠올려요.|지금의 나를 그린다면 어느 선부터 달라질까요?
사진|초점을 맞추는 동안|카메라를 처음 만지던 날에는 초점을 맞추는 데도 한참 걸렸어요.|조금 서툴러서 오히려 오래 들여다본 풍경이 있어요.
공예|한 올씩 맞닿은 시간|손끝으로 실을 이리저리 돌려 첫 매듭을 묶었어요.|작은 매듭 하나를 풀어 보면 그때의 내가 나올 것 같아요.
도예|손가락 하나만 한 자리|흙을 누르는 힘만 달리해도 그릇 모양이 달라졌어요.|처음 빚은 그릇에 남은 작은 자국이 내 서명 같아요.
축구|공이 내 발에 멎을 때|축구를 처음 배울 때는 공을 세우는 일도 쉽지 않았어요.|누구에게 공을 보낼지 고르는 그 짧은 틈이 좋았어요.
수영|물에 뜨는 마음|몸에 힘을 주지 않아도 물 위에 뜰 수 있다는 게 신기했어요.|조용히 귀까지 물에 담그던 순간을 떠올리면 몸이 가벼워져요.
달리기|다시 만난 출발선|처음 달린 운동장 한 바퀴가 생각나요.|떠났던 곳으로 돌아와서야 내가 얼마나 멀리 왔는지 알았어요.
등산|아래서 보던 동네|가까운 산에 올라 발아래를 내려다보았어요.|평소에는 한눈에 담을 수 없는 내 동네가 거기 있었어요.
독서|두 번 읽은 결말|도서관에서 내가 직접 고른 소설 한 권이 있었어요.|이야기가 끝나면 다시 첫 장을 펼칠 수 있다는 게 참 좋았어요.
역사|지도에서 사라진 이름|내가 살던 동네의 옛 이름을 찾아본 적이 있어요.|언젠가 누군가 이 시절을 궁금해하면 내 하루도 한 줄쯤 들려주고 싶어요.
과학|창밖의 작은 연구실|같은 자리에서 달의 모양을 살피기 시작했어요.|매일 조금씩 달라져서 오래 볼수록 더 궁금했어요.
외국어|낯선 말로 건넨 안녕|다른 나라 말로 인사하는 법을 배웠어요.|한마디를 주고받는 동안은 서로에게 낯선 사람이 아니었어요.
요리|둘로 나눈 주먹밥|처음 빚은 주먹밥은 손에 쥐어 보니 생각보다 컸어요.|그때의 나에게 한입만 달라고 해 보고 싶어요.
원예|콩 한 알의 힘|작은 콩 한 알에서 싹이 트기를 기다렸어요.|눈에 보이는 건 조그만 뿌리였는데 기쁨은 그보다 훨씬 컸어요.
여행|손가락으로 떠난 여행|기차 노선도를 펴고 역 이름을 따라가던 날이 있었어요.|출발도 하기 전에 벌써 꽤 멀리 다녀온 기분이었어요.
낚시|찌를 바라보던 시간|처음 낚시를 하러 가서 물 위를 가만히 들여다봤어요.|빈손이던 그날에도 내 눈에는 물결이 가득했어요.
글쓰기|세 줄이면 되는 날|처음엔 하루를 세 줄 안에 넣어 보았어요.|내가 살아온 날을 다 적으려면 이제 공책이 몇 권이나 필요할까요?
영상 제작|화면 한쪽의 웃음소리|한때는 짧은 영상 하나를 찍는 일도 큰일이었어요.|그때 찍은 화면 속에는 그 나이의 내 웃음소리도 남아 있어요.
게임 개발|종이 위의 첫 번째 세계|처음에는 종이 한 장 위에 게임의 규칙을 그렸어요.|내가 만든 길을 다른 사람이 자기 방식으로 걷는 걸 보는 게 즐거웠어요.
바둑|그다음 한 수|바둑돌 하나를 어디에 내려놓을까 고민하던 때가 있었어요.|이미 둔 돌 사이로 이제야 보이는 길도 있어요.
`);

// Every pair belongs to a single, actually accepted invitation. The middle
// of the story comes straight from the choice log, never from an offer menu.
const invitations = book(`
back-to-class|틀리면 길이 하나 더 생겨요|함께 게임을 만들었던 제자가 선생님이 되어 나를 첫 수업에 초대했어요.|내가 가르친 규칙을 그날은 내가 배웠어요.
replay|사라지지 않은 종점|마지막 버스가 떠나기 전에 게임 속 옛 지도를 다시 살렸어요.|그 두 분에게는 그곳이 시작점이었네요.
borrowed|한 문장을 읽는 데 걸린 세월|도서실에서 어린 시절의 내가 책을 읽고 있었어요.|한 문장을 다 읽는 데 이렇게 오래 걸릴 수도 있군요.
mended|작은 나사부터|오래전 내게 장난감을 맡겼던 아이에게 이번엔 내가 시계를 맡겼어요.|내 시계가 가장 먼저 돌려준 시간은 그 아이와 마주 앉았던 하루였어요.
postscript|사진 한가운데서|내가 찍었던 가게 사진을 보러 갔다가 이번에는 내가 사진에 찍혔어요.|저마다 기억하는 내 얼굴도 조금씩 다르겠지요.
new-soil|한 달 늦은 봄|다른 동네에 씨앗과 함께 잘되지 않았던 일까지 적어 보냈어요.|내가 모르는 곳의 봄을 기다려 본 건 그때였어요.
last-call|또 오세요|문을 닫은 가게의 주인과 노래의 마지막 절을 녹음했어요.|그 인사를 들으면 지금도 가게 문이 열릴 것 같아요.
debut|벤치에서 보이던 것들|경기 기록을 맡았던 아이가 처음으로 경기를 해설하는 날이었어요.|그 목소리가 들려준 건 벤치에서만 보이는 경기였어요.
second-verse|늦게 들어온 베이스|학창 시절에 함께 연주하지 못한 친구에게 독주를 맡겼어요.|다음 음을 놓치고도 그렇게 좋았던 적이 또 있었을까요?
table-return|식탁 건너편의 풍경|한때 내가 밥을 차리던 식탁에 손님으로 앉았어요.|그제야 내 손님들이 바라보던 풍경을 보았어요.
mural|노란색으로 그린 냄새|친구가 들려주는 이야기에 귀를 기울이며 벽화를 그렸어요.|노란색을 볼 때마다 그 친구의 집이 떠올라요.
book-voices|갈라진 목소리도 그대로|어린 독자를 위해 도서실에서 책을 소리 내어 읽었어요.|내게는 실수였던 한 대목이 누군가에게는 웃을 자리였어요.
interval|종이 울리기 전 한 곡|쉬는 시간 안에 다 연주할 수 있는 곡을 골랐어요.|학교 종소리도 그날만큼은 우리 악기 같았어요.
relay|마지막 주자의 소원|결승선을 지나 보고 싶다는 친구에게 마지막 바통이 가도록 순서를 바꿨어요.|그 친구가 선을 넘던 순간만큼은 한 등쯤 아깝지 않았어요.
sounds|커튼 한 장의 차이|아무도 없는 교실에서 친구와 메아리를 쟀어요.|그 친구가 없었다면 나는 같은 자리에서 계속 박수만 쳤을지도 몰라요.
workbench|왼손으로 열리는 서랍|왼손잡이를 위한 작업대를 만들어 봤어요.|나란히 앉아서는 몰랐던 게 한 번 자리를 바꾸니 보였어요.
pair|서로의 풀이|내가 가르쳐 준 문제를 친구가 더 쉽게 풀어 왔어요.|작은 책상 하나를 두고 우리는 번갈아 선생님이 됐어요.
chalk-game|지우개를 내려놓은 아이|답을 틀릴 때마다 다른 길이 열리는 게임을 교실에서 만들었어요.|그날 아이가 지우개를 내려놓고 든 손이 아직도 보여요.
bus-game|우리 동네를 한 바퀴|늘 다니는 버스 노선을 따라 동네를 돌아보는 게임을 만들었어요.|누군가의 등굣길을 고스란히 담은 게임이었어요.
comic|말풍선 하나가 더 생긴 지도|아이 키만 한 높이에서 병원을 상상하며 그림 안내도를 만들었어요.|지도에 꼭 필요했던 마지막 한마디는 아이가 써 줬어요.
bench|화면 구석의 선수|경기가 보이는 벤치에서 카메라를 들었어요.|그 뒤로 그 경기를 생각하면 눈길이 먼저 구석으로 가요.
half-table|둘이 비운 국그릇|혼자 온 손님들이 반찬을 나눌 수 있도록 자리를 내어 주었어요.|같이 밥을 먹는 데 꼭 이야깃거리가 필요한 건 아니었어요.
kitchen-song|도마 위의 박자|부엌에서 들려오는 소리만으로 노래를 만들었어요.|그날의 후렴은 누구나 알고 있는 인사였어요.
recipe|한 숟갈쯤의 비밀|한 사람의 입맛을 고스란히 요리책에 담아 보고 싶었어요.|그 요리의 비법에는 맛을 봐 줄 한 사람이 꼭 필요했어요.
animation|그림 속의 새 출구|손으로 그렸던 길을 화면 안에서 걸을 수 있게 만들었어요.|내가 그린 세상에도 내가 모르는 길이 있었어요.
captions|한 박자 늦은 웃음|한 가지 농담을 두 나라 말로 옮기면서 글자가 나오는 순간까지 고민했어요.|그 농담이 얼마나 잘 옮겨졌는지는 귀로 알 수 있었어요.
orchard|네 계절을 겹쳐 보니|같은 곳에서 농장의 사계절을 찍었어요.|풍경을 찍는 동안 내 습관도 사진에 담겼어요.
goban|회의실에 놓인 바둑판|풀리지 않는 이야기를 돌 하나씩으로 바꿔 바둑판에 놓아 봤어요.|나란히 앉아서 판을 내려다보니 다음 수가 보였어요.
audio-route|귀로 듣는 지도|길 위에서 들리는 옛 지명을 모아 소리로 남겼어요.|입으로 부르는 동안은 사라지지 않는 이름이 있나 봐요.
phrase|손님에게 배운 인사|한 손님에게 배운 말을 다른 손님에게 건네 봤어요.|내가 설명할 차례라고 생각한 자리에서 참 많이 배웠어요.
sign|그림 한 장으로 연 가게|옛날에 그린 그림을 하루 동안 가게 간판으로 걸었어요.|이름을 알리는 일보다 재미있는 일이 그 앞에서 생겼어요.
rain|두 집 옆의 햇살|빗물이 흘러가는 길을 보며 화단 자리를 옮겼어요.|새잎 한 장이 거기가 맞는 자리라고 알려 줬어요.
course|가장 느린 걸음으로 만든 지도|동네 행사장을 아주 천천히 걸어 봤어요.|길을 그리려다 쉬어 갈 곳부터 찾았어요.
fix-toys|곰 인형의 삐뚤어진 귀|하루 동안 장난감을 고쳐 주는 가게를 열었어요.|내가 고치지 않고 남겨 둔 귀 한쪽이 마음에 들어요.
lab-score|귀에 들리는 발견|연구한 내용을 악보처럼 소리로 옮겨 봤어요.|자료를 다시 보게 만든 건 유난히 귀에 맴돌던 한 마디였어요.
wrong-answer|선생님의 빨간 펜|아이들이 틀린 답만 모아서 다시 시험을 냈어요.|가끔은 질문에도 채점이 필요했어요.
short-line|맨 앞에 적은 이름|내가 만든 기능을 후배가 짠 코드로 바꾸어 봤어요.|나보다 나은 방식을 알아보는 일도 내 몫이었어요.
silent-room|한 번 더 물어도 될까요|진료받을 때 차마 입 밖으로 내지 못했던 질문들을 모았어요.|몇 번을 물어도 괜찮다는 말부터 해 주고 싶어요.
retrace|처음 길을 외우던 날처럼|익숙한 길에 처음 온 사람처럼 주변을 둘러봤어요.|내 머릿속에만 여전히 불을 켜고 있는 간판들이 있어요.
proof|돌아오는 기차에서|결론을 내지 못한 기록까지 사람들 앞에 펼쳐 놓았어요.|한참 뒤에야 도착한 세 통의 대답이 참 반가웠어요.
measured|다른 손에도 맞도록|내 손에만 맞던 도구를 다른 사람도 쓸 수 있게 고쳤어요.|정작 가장 편해진 건 내 손목이었어요.
clock|한 장이면 되는 월요일|늘 쓰던 보고서를 누가 어디에 쓰는지 알아봤어요.|줄어든 종이만큼 여러 사람의 월요일 아침이 가벼워졌어요.
recipe-error|실수로 만든 메뉴|처음에는 실패라고 생각한 맛을 다시 만들어 손님에게 냈어요.|나에게 낯설던 맛이 누군가에겐 그리운 맛이었어요.
pause|손을 거두고 기다린 시간|내가 도와주던 일을 이번에는 혼자 해 보도록 기다렸어요.|손을 내밀지 않는 게 그렇게 어려웠던 날도 있어요.
vacant|회의실의 빈 의자|마을 회의에 오지 못한 사람을 위해 의자 하나를 남겼어요.|그날 가장 많은 이야기를 들려준 건 빈자리였어요.
turn|내가 만든 안내문|내가 쓴 안내를 따라 처음 온 사람들 사이에 섰어요.|줄을 서 봐야 고칠 수 있는 문장이 있었어요.
palette|한 가지 색을 빼도|늘 쓰던 색 하나를 빼고 새 작품을 만들었어요.|나도 몰랐던 내 버릇을 누군가 먼저 알아봐 줬어요.
silent|객석에서 들려온 마지막 소절|노래 끝부분을 관객에게 맡기고 잠시 귀를 기울였어요.|내가 부른 노래 중에 제일 오래 듣고 싶은 대목이에요.
rushes|촬영이 끝난 뒤의 얼굴|다 찍었다고 생각한 다음에 나오는 웃음까지 남겨 봤어요.|끝났다고 마음을 놓을 때 비로소 보이는 얼굴들이 있었어요.
finish|오랜만에 진 기쁨|나보다 늦게 시작한 사람과 기록을 겨뤘어요.|그 사람의 놀라운 기록을 보니 나도 처음으로 돌아간 기분이었어요.
almanac|담장 밑에서 시작된 봄|내가 일하는 곳에서 계절이 바뀌는 날을 적었어요.|한 동네에도 봄이 오는 날짜가 여럿이었어요.
browse|천천히 둘러보세요|인사를 마친 뒤 손님이 스스로 나를 찾을 때까지 한발 물러났어요.|한 바퀴만큼의 여유도 내가 내어 줄 수 있었어요.
portrait-shop|나란히 걸린 첫 영수증|처음 장사를 하는 이웃에게 가게 한 칸을 빌려줬어요.|내 첫 손님을 기다리던 마음이 고스란히 돌아왔어요.
portraits|가게 문을 닫는 얼굴|단골 가게가 문을 닫는 시간에 맞춰 사진을 찍었어요.|누군가의 퇴근길이 골목을 저렇게 밝게 만드는구나 싶었어요.
weather|소나기가 남긴 쉼표|빗소리가 있어야 완성되는 곡을 썼어요.|그 쉼표의 길이만큼은 하늘이 정했어요.
silent-match|세 수 뒤의 웃음|아무 말 없이 돌을 다시 놓아 가며 한 판을 돌아봤어요.|말이 없어도 한참 이야기할 수 있는 사이였어요.
movie|신발로 끝맺은 영화|얼굴을 한 번도 보여 주지 않는 영화를 찍었어요.|그 영화를 함께 본 사람 수만큼 결말이 생겼어요.
cup|세 번째 고리에 걸린 찻잔|손이 떨리는 이웃과 함께 컵에 달 고리를 짰어요.|그분이 따라 준 따뜻한 차를 기억해요.
shadow|그림자로 잰 계절|여름과 겨울에 같은 시각의 그림자를 포개 봤어요.|계절과 계절 사이가 걸어서 가 볼 수 있는 거리였어요.
labels|우리 동네에서만 부르는 이름|내가 본 생물에 동네에서 쓰는 이름을 붙였어요.|한 이름을 기억하는 사람이 여럿이라는 게 기뻤어요.
two-endings|점수가 없는 게임|내가 만든 게임에서 점수를 지우고 사람들에게 보여 줬어요.|나도 내 인생에서 가장 엉뚱한 길을 하나 골라 보여 주고 싶어요.
old-words|열 가지 다녀올게|사전에 실리지 않은 말들을 적어 달라고 부탁했어요.|글자 옆에 그 말을 건네던 목소리도 적을 수 있으면 좋겠어요.
finish-together|같은 시각에 멈추는 사이|운동을 얼마나 할지는 각자 정하고 끝나는 시간만 맞췄어요.|그날 함께한 건 마지막 물 한 잔이었어요.
town|역 뒷문의 여행자|익숙한 역에서 평소와 반대쪽 문으로 나갔어요.|내가 타던 기차를 저쪽에서 보는 것만으로도 충분한 여행이었어요.
leftovers|다시 못 차리는 한 상|각자 남은 재료를 들고 와 이웃들과 한 끼를 만들었어요.|다시 모여도 똑같이 만들 수 없는 맛이라 더 생각나요.
thread|종이 바깥으로 이어진 그림|그림 가장자리에 종이를 더 붙이고 그 너머를 그렸어요.|내 삶의 가장자리에도 이렇게 이어지는 풍경이 있겠지요.
other-desk|맨 뒷자리에서 본 칠판|예전 교실로 돌아가 맨 뒤에 앉아 봤어요.|그때 그 아이 옆에 한 번만 이렇게 앉아 볼 걸 그랬어요.
revisions|뒤늦게 도착한 답장|옛 프로그램에 남은 오류에 관해 뒤늦게 답장을 보냈어요.|두 사람이 다른 시간에 시작한 일이 한 줄에서 만났어요.
pocket|오늘은 내가 부탁할게요|돌봄을 받는 쪽에서 내 어려움을 꺼내 보았어요.|도와달라는 한마디에도 이렇게 용기가 필요했군요.
hands|눈을 감아도 아는 일|옛 일터에서 매일 하던 동작을 빈손으로 해 봤어요.|내 손은 그 시절을 나보다 잘 기억했어요.
first-signature|첫 서명 아래의 이름들|처음으로 내가 책임지고 결정한 일을 다시 읽어 봤어요.|그 결정에 반대해 준 사람에게도 고마운 마음이 남았어요.
coda|버스 한 대만큼의 칭찬|내 이름이 처음 실린 작품을 그날의 관객과 돌아봤어요.|내 실수만 세던 그때의 나에게 이 이야기를 전해 주고 싶어요.
data|아직 안 됨|최고 기록을 세운 날과 그 전날의 기록을 함께 펼쳐 봤어요.|그 시절 내가 써 둔 말 중에 가장 마음에 드는 건 ‘아직’이에요.
maple|지도의 뒷면에 우리 집|다온과 다시 만난 뒤에는 옛 지도의 뒷면까지 채웠어요.|별표 하나로 시작한 지도가 이제는 우리 집까지 이어져요.
conversation|약속을 다시 지킬 때마다|한번 어겼던 약속 이야기를 오랜 시간이 지나 다시 꺼냈어요.|사과한 뒤의 날들도 대답의 일부였네요.
visit-again|이번에는 내가 첫 질문을|한때 내가 가르쳤던 유진에게 처음부터 다시 배웠어요.|내가 기다려 주던 사람이 이번에는 나를 기다려 줬어요.
my-pace|딱 하루만 더|읽던 책의 마지막 장을 넘기기 전에 내 결말을 먼저 써 봤어요.|그 하루를 내게도 준다면 평소처럼 지내고 싶어요.
again|처음과 오늘의 표정|첫 운동 기록 옆에 오늘의 표정을 그렸어요.|두 얼굴 사이의 시간이 잠시 접히는 것 같았어요.
postcard|졸업 편지의 다음 줄|초등학교 졸업 편지에 지금의 내가 한 줄을 보탰어요.|글씨는 달라져도 그날을 떠올리면 여전히 웃음이 나요.
guest|뜨거울 때 마신 차|늘 일을 맡던 모임에서 하루만 손님이 되어 봤어요.|따뜻한 찻잔을 쥐고 있으니 내가 비운 자리는 잠시 잊어도 좋았어요.
missing|다음 판을 펼쳐 보세요|같은 질문에 서로 다른 답을 내놓은 책 두 권을 대조했어요.|틀린 답을 고쳐 낸 사람의 이름도 오래 기억해 두고 싶어요.
sketch|다섯 번째 색은 밤|창밖에서 지나가는 하루를 색 다섯 개로 남겨 봤어요.|어두워져서야 다 그릴 수 있는 하루였어요.
slowest|마지막 순서의 긴 이야기|모임에서 줄곧 조용하던 사람에게 말을 건넸어요.|그날 조금 더 기다려서 참 다행이에요.
pattern|소매가 걸리지 않는 아침|자꾸 옷이 걸리던 손잡이의 위치를 고쳤어요.|눈에 띄지 않을 만큼 편해진 아침을 좋아해요.
shortest|가장 먼 골목에서 본 빨래|동네에서 제일 먼 골목을 찾으러 나섰어요.|멀리서 본 우리 집도 꽤 반가운 여행지였어요.
`);

const at = entry => entry.decisionAge ?? entry.age;
const hiring = id => id?.startsWith('work-') && Object.hasOwn(CAREERS, id.slice(5));
const landmark = /^(?:reunion|marry|have-child|retire|heirloom|inherit|repair|return-team|operation|idol-audition|talent-(?:back-to-class|replay|borrowed|mended|postscript|new-soil|last-call|debut|second-verse|table-return)|turn-\w+-(?:[ab]-reply|pass)|guide-\w+-book)$/;

export function highlight(life, entry) {
  if (!entry?.choiceId) return false;
  if (entry.achievement || landmark.test(entry.choiceId) || entry.thread ||
      /^later-job-\w+-return-[ab]$/.test(entry.choiceId)) return true;
  if (hiring(entry.choiceId)) return at(entry) === life.path?.firstJobAge;
  return !!entry.hobby && entry.choiceId.endsWith('-0') &&
    !(life.history ?? []).some(h => h !== entry && h.hobby);
}

// Preserve the actual scene, including at age zero, rather than borrowing
// the player's occupation, house or family at death for all five portraits.
function asMoment(h) {
  return { age: at(h), title: h.achievement || h.title, line: h.line || h.title,
    career: Object.hasOwn(h, 'career') ? h.career : h.workplace ?? (hiring(h.choiceId) ? h.choiceId.slice(5) : null),
    choiceId: h.choiceId ?? null };
}

function pictures(entries, anchors) {
  const picked = new Set(anchors);
  const ages = new Set(anchors.map(at));
  for (const [min, max] of [[0,18],[19,39],[40,59],[60,79],[80,110],[0,110]]) {
    if (picked.size >= 5) break;
    const count = min === 0 && max === 110 ? 5 : 1;
    const band = entries.filter(h=>at(h)>=min && at(h)<=max);
    if (count === 1 && band.some(h=>picked.has(h))) continue;
    const weight = h => (h.highlight ? 8 : 0) + (h.achievement ? 6 : 0) +
      (h.continuation ? 4 : 0) + (h.hobby || hiring(h.choiceId) ? 2 : 0) + (h.choiceId === 'rest' ? -3 : 0);
    const ranked = band.sort((a,b)=>weight(b)-weight(a)||at(b)-at(a));
    let added = 0;
    for (const h of ranked) {
      if (ages.has(at(h))) continue;
      picked.add(h);
      ages.add(at(h));
      if (++added >= count || picked.size >= 5) break;
    }
  }
  return entries.filter(h=>picked.has(h)).map(asMoment);
}

const quiet = {
  title:'내가 고른 하루들',
  opening:'눈을 감으면 평범한 하루가 또렷하게 떠올라요.',
  closing:'한 번 더 펼쳐 보고 싶은 날이 있다면 그날에 잠시 머물러도 좋겠어요.',
};
const dated = (h, text) => at(h) + '살. ' + text;
export function finale(life) {
  const entries = (life.history ?? []).filter(h=> Number.isInteger(at(h)) && h.title &&
    h.type !== 'child' && h.type !== 'spirit' && h.type !== 'wait' && !(h.type==='bonus' && h.choiceId==='rest'));
  const story = selectStory(life,entries);
  if (story) {
    const { anchors, ...result } = story;
    return { ...result, moments:pictures(entries,anchors) };
  }
  const moments = pictures(entries, []);
  const memories = moments.map(m=>dated(m,m.line));
  if (!memories.length) memories.push('기억이 닿지 않는 첫날에도 내 이야기는 시작되고 있었어요.');
  if (memories.length<2) memories.push('그날의 나는 다음 장에 어떤 이야기가 쓰일지 몰랐지요.');
  return { title:quiet.title, paragraphs:[quiet.opening,...memories,quiet.closing], moments, motif:'days' };
}

const ties = book(`
reunion|여덟 살에 찍은 별표|다온과 처음 그린 지도에는 어른이 된 우리가 설 자리도 있었어요.|지도를 접으면 종이 위에서는 스물아홉 해의 거리가 한 뼘도 안 됐어요.
repair|네 해 늦게 지킨 약속|그때는 갈 곳이 둘이었고 몸은 하나였어요.|늦었다는 걸 알면서도 다시 날짜를 묻길 잘했어요.
return-team|그날의 빈자리|한쪽 약속을 지키느라 다른 쪽 자리를 내주던 날이 있었어요.|그 일을 맡지 않았던 덕에 이번에는 함께할 사람이 생겼어요.
inherit|상자 속 다음 장|내 이야기를 쓰려고 펼친 공책에 나보다 먼저 살았던 사람의 글씨가 있었어요.|글씨는 달라도 같은 책에 실린 우리 이야기예요.
daon|옛날 이름으로 불러 줘|다온과 나눈 이야기를 떠올리면 어릴 때 내 목소리까지 들리는 것 같아요.|다온의 기억 속 나는 어떤 표정이었을까요?
partner|서로의 달력|누군가와 가까워지면서 달력에는 내 일정 말고도 동그라미가 늘었어요.|둘이 함께 기억할 날도 서로 조금씩 다르게 기억한다는 게 좋았어요.
daon-memory|다온에게 들려주고 싶은 날|다온과 보낸 날들을 가만히 짚어 봐요.|다온이 떠난 뒤에도 웃긴 일이 생기면 그 애한테 제일 먼저 들려주고 싶었어요.
partner-memory|한 사람이 쓰는 두 사람의 달력|한때 달력 하나에 둘이서 날짜를 적어 넣었어요.|먼저 떠난 사람과 함께 지낸 날들은 달력을 바꿔 걸어도 잊히지 않았어요.
child0|나도 처음이었단다|첫아이와 보낸 날들을 다시 펼쳐 봐요. 나도 부모가 처음이었어요.|아이의 나이를 세다 보니 내가 부모로 살아온 햇수였어요.
child1|두 번째로 처음인 날|둘째와 지내며 알았어요. 한 번 해 본 일도 이 아이와는 처음이라는 걸요.|두 아이를 두고도 나는 참 자주 초보였어요.
`);

// These late-life callbacks have two different outcomes. Retain the selected
// action as well as the narration, since the reply by itself can be ambiguous.
const gifts = book(`
art|방명록을 펼치면|첫 개인전을 열었어요.|오래전 그림 한 장이 우리 사이에서 다시 말을 걸어왔어요.
money|책상에 놓인 입학식 사진|동네에 장학회를 만들었어요.|사진 속 학생이 자라는 동안 책상 앞에 앉은 나도 조금씩 달라졌어요.
learning|맨 뒷줄의 질문|동네 과학관에서 전시를 설명하는 일을 맡았어요.|그때 들었던 질문은 전시실을 나와서도 자꾸 생각났어요.
health|손을 뻗으면 닿을 만큼|마을 계주 마지막 주자로 나섰어요.|마지막 몇 걸음을 생각하면 아직도 맞잡은 손에 힘이 들어가요.
bond|오늘도 영업합니다|자주 가던 가게가 사라질까 봐 단골끼리 모였어요.|늘 열려 있던 문 하나에 그렇게 많은 손이 필요했어요.
joy|웃음소리가 담긴 필름|여러 사람의 웃음을 모아 짧은 영화를 찍었어요.|한 사람의 웃음이 끝나기도 전에 다른 사람의 웃음이 이어졌어요.
tech|우리 동네의 수리 교실|동네 사람들과 고장 난 물건을 고치는 교실을 열었어요.|그날 라디오에서 나온 노래를 들으면 함께 고개를 숙이던 사람들이 생각나요.
sport|마지막 줄의 두 사람|처음 마라톤에 나선 이웃들에게 길을 안내했어요.|기록표를 보면 혼자 뛴 것처럼 이름 하나만 적혀 있어요. 나는 꼭 두 사람 몫으로 기억해요.
`);
const returns = {
  art:['그때 그림을 보던 사람과 함께 전시를 열었어요.', '관람객이 남긴 메모를 소리 내어 읽어 봤어요.'],
  money:['첫 장학생을 만나러 꽃다발을 들고 갔어요.', '첫 장학생에게 다음 장학생을 뽑아 달라고 부탁했어요.'],
  learning:['그때 해설을 듣던 아이가 연구원이 됐어요. 이번엔 내가 견학을 갔어요.', '그날의 꼬마가 연구원이 되어 나와 함께 전시를 기획했어요.'],
  health:['그 친구와 결승선을 다시 통과했어요.', '친구가 가져온 운동화에 다음 주자에게 보낼 편지를 넣었어요.'],
  bond:['그 가게의 기념일에 하루 점원으로 돌아갔어요.', '가게 기념일을 맞아 단골손님들 이름을 새겼어요.'],
  joy:['그때 출연했던 사람들과 같은 자리에서 속편을 찍었어요.', '출연자들과 모여 촬영하다 실수한 장면만 모아 봤어요.'],
  tech:['공구를 들고 온 이웃과 수리 가게를 하루 열었어요.', '라디오를 고쳤던 이웃과 함께 아이들에게 부품을 나눠 줬어요.'],
  sport:['함께 뛰었던 사람이 길잡이가 됐어요. 나는 응원 문구를 들고 기다렸어요.', '지난번에 나와 뛰었던 사람이 길잡이를 맡은 대회에 맨 뒤로 나섰어요.'],
};

const allRows = [...gifts.values(), ...jobs.values(), ...hobbies.values(), ...invitations.values(), ...ties.values(), quiet];
export const finaleCoverage = Object.freeze({
  jobs:jobs.size, hobbies:hobbies.size, invitations:invitations.size, ties:ties.size, gifts:gifts.size,
  titles:new Set(allRows.map(s=>s.title)).size,
  components:new Set(allRows.flatMap(s=>[s.opening,s.closing])).size,
});

const beginnings = {
  'back-to-class':'chalk-game', replay:'bus-game', borrowed:'book-voices', mended:'fix-toys',
  postscript:'portraits', 'new-soil':'rain', 'last-call':'kitchen-song', debut:'bench',
  'second-verse':'interval', 'table-return':'half-table',
};
const precursors = { maple:'reunion', conversation:'repair', postcard:'primary-letter' };

function profession(id) {
  while (CAREERS[id]?.promotionFrom) id = CAREERS[id].promotionFrom;
  return id;
}

function selectStory(life,entries) {
  // A completed callback wins over a single scene. Otherwise reward involvement
  // and time invested. Only accepted choices count, never a menu or missed offer.
  let best;
  function offer(score,motif,row,anchors,paragraphs) {
    if (!row || best?.score >= score) return;
    best = {score,story:{title:row.title, motif, anchors, paragraphs}};
  }
  const byId = new Map(entries.map(h=>[h.choiceId,h]));
  const interests = new Map();
  const jobsTaken = new Map();
  const people = new Map();
  function group(map,key,h) {
    if (!map.has(key)) map.set(key,[]);
    map.get(key).push(h);
  }
  let talentCount = 0;
  for (const h of entries) {
    const id = h.choiceId ?? '';
    if (hobbies.has(h.hobby)) group(interests,h.hobby,h);
    const relation = /^rel-(daon|partner|child[01])-/.exec(id);
    if (relation) group(people,relation[1],h);
    const debut = id==='idol-audition' && h.career==='idol';
    const job = profession(h.workplace || (debut ? h.career : hiring(id) ? id.slice(5) :
      /^(?:later-job|turn|guide)-(\w+)/.exec(id)?.[1]));
    if (jobs.has(job)) group(jobsTaken,job,h);
    const gift = /^echo-gift-(\w+)-[ab]$/.exec(id)?.[1];
    if (gifts.has(gift)) {
      const first = byId.get('gift-'+gift);
      const row = gifts.get(gift);
      if (first && at(first)<at(h)) {
        const span = at(h)-at(first);
        offer(78 + Math.min(27,Math.floor(span/2)),'gift-'+gift,row,[first,h],[
          dated(first,row.opening),first.line || first.title,dated(h,returns[gift][id.endsWith('-a') ? 0 : 1]),
          h.line,row.closing,
        ].filter(Boolean));
      }
    }
    if (!id.startsWith('talent-')) continue;
    const key = id.slice(7);
    const row = invitations.get(key);
    if (!row) continue;
    talentCount++;
    const prior = beginnings[key] && invitations.get(beginnings[key]);
    const start = prior ? byId.get('talent-'+beginnings[key])
      : key === 'visit-again' ? entries.find(e=>/^guide-\w+$/.test(e.choiceId))
      : precursors[key] ? byId.get(precursors[key]) : null;
    const linked = start && at(start)<at(h);
    const lines = linked
      ? [prior && dated(start,prior.opening), prior ? start.line : dated(start,start.line || start.title)]
      : ['기억을 한 장만 꺼내 볼 수 있다면 이날을 고를래요.'];
    lines.push(dated(h,row.opening), h.line || '그날 일기에 ‘'+h.title+'’이라고 적었어요.',row.closing);
    offer(linked ? (prior ? 155 : 118) + Math.min(at(h)-at(start),30) : 94 + Math.min(20,talentCount*3),
      id,row,linked ? [start,h] : [h],lines.filter(Boolean));
  }

  function sequence(score,key,anchors) {
    const row = ties.get(key);
    const scenes = anchors.map(h=>dated(h,h.line || h.title));
    offer(score,key,row,anchors,[row.opening,...scenes,row.closing]);
  }
  for (const [key,...ids] of [['reunion','desk','map'],['inherit','heirloom'],
    ['return-team','kept-promise'],['repair','away-team']]) {
    const anchors = [...ids,key].map(id=>byId.get(id));
    if (anchors.every((h,i)=>h && (!i || at(anchors[i-1])<at(h))))
      sequence(anchors.length===3?108:93,key,anchors);
  }

  const birth = entries.filter(h=>h.choiceId==='have-child');
  for (const [key,events] of people) {
    const first = key==='daon' ? byId.get('desk') : key==='partner' ? byId.get('marry') : birth[+key.at(-1)];
    const loss = key==='partner' ? life.path?.romance?.deceasedAt : key==='daon' ? life.path?.people?.daon?.deceasedAt : null;
    // The relationship deck switches to recollections after a loss.
    const remembered = loss!=null && at(events.at(-1))>=loss;
    const known = [...events];
    if (first && known.length && at(first)<at(known[0])) known.unshift(first);
    if (known.length<2) continue;
    const span = at(known.at(-1))-at(known[0]);
    const score = 68 + 6*Math.min(known.length,7) + Math.min(16,Math.floor(span/3));
    sequence(score,remembered ? key+'-memory' : key,
      known.length>3 ? [known[0],known[Math.floor(known.length/2)],known.at(-1)] : known);
  }
  for (const [name,events] of interests) {
    const first = events[0], last = events.at(-1);
    const row = hobbies.get(name);
    const anchors = events.length>4 ? [first,events[Math.floor(events.length/2)],last]
      : events.length>1 ? [first,last] : [first];
    const scenes = anchors.map(h=>dated(h,h.line || h.title));
    if (anchors.length===1) scenes.unshift('처음 해 보는 일이라 잘할 수 있을지 짐작도 못 했어요.');
    offer(47 + events.length*8 + (last.achievement ? 12 : 0),'hobby-'+name,row,anchors,
      [row.opening,...scenes,row.closing]);
  }
  const tenure = new Map();
  for (const [id,years] of Object.entries(life.path?.workYears ?? {})) {
    const root = profession(id);
    tenure.set(root,(tenure.get(root)??0)+years);
  }
  for (const [id,events] of jobsTaken) {
    const row = jobs.get(id);
    const first = events[0], last = events.at(-1);
    const pivotal = events.slice(1,-1).reverse().find(h=>h.achievement || /^(turn-|guide-|later-job-)/.test(h.choiceId));
    const anchors = [...new Set([first,pivotal,last].filter(Boolean))];
    const scenes = anchors.map(h=>dated(h,h.line || h.title));
    if (anchors.length===1) scenes.push('그때 처음 맡은 일들을 하나씩 짚어 봐요.');
    const years = tenure.get(id) ?? 0;
    const score = 55 + Math.min(years,28) + Math.min(events.length,7)*3 + (pivotal ? 6 : 0);
    offer(score,'work-'+id,row,anchors,[row.opening,...scenes,row.closing]);
  }
  return best?.story;
}
