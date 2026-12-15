import type { Category } from '../domain/recommendation';

export type Locale = 'ko' | 'en';
export type Localized = Record<Locale, string>;

export type Card = {
  id: string;
  category: Category;
  word: string;
  roman: string;
  meaning: Localized;
  context: Localized;
};

export type Deck = {
  id: Category;
  title: Localized;
  description: Localized;
  color: string;
  cards: Card[];
};

type WordTuple = [word: string, roman: string, englishMeaning: string, koreanMeaning: string, englishContext: string, koreanContext: string];

function makeDeck(
  id: Category,
  title: Localized,
  description: Localized,
  color: string,
  words: WordTuple[],
): Deck {
  return {
    id,
    title,
    description,
    color,
    cards: words.map(([word, roman, englishMeaning, koreanMeaning, englishContext, koreanContext], index) => ({
      id: id + '-' + index,
      category: id,
      word,
      roman,
      meaning: { en: englishMeaning, ko: koreanMeaning },
      context: { en: englishContext, ko: koreanContext },
    })),
  };
}

export const decks: Deck[] = [
  makeDeck(
    'food',
    { en: 'Food & dining', ko: '음식과 식당 표현' },
    { en: 'Learn useful words for menus, ordering, and dining.', ko: '메뉴와 주문, 식사에 필요한 단어를 익혀요.' },
    '#B74938',
    [
      ['분식', 'bun-sik', 'Korean snack food', '떡볶이·김밥 같은 간단한 음식', 'A quick and affordable Korean meal.', '분식집은 떡볶이·김밥 같은 음식을 파는 곳이에요.'],
      ['포장', 'po-jang', 'Takeout', '음식을 싸서 가져감', 'Ask for your order to go.', '매장에서 먹지 않고 가져갈 때 “포장해 주세요”라고 말해요.'],
      ['주문', 'ju-mun', 'Order', '음식이나 물건을 요청함', 'Tell the restaurant what you want.', '메뉴를 고른 뒤 직원에게 원하는 음식을 말하는 일이에요.'],
      ['김밥', 'gim-bap', 'Seaweed rice roll', '밥과 재료를 김으로 만 음식', 'A popular snack-shop food.', '김 안에 밥과 여러 재료를 넣어 둥글게 만 음식이에요.'],
      ['매운맛', 'mae-un-mat', 'Spicy flavor', '맵게 느껴지는 맛', 'A warning that the food tastes spicy.', '메뉴에서 이 말을 보면 음식이 매울 수 있어요.'],
    ],
  ),
  makeDeck(
    'transport',
    { en: 'Getting around', ko: '교통과 길 찾기' },
    { en: 'Navigate subways, buses, stations, and fares.', ko: '지하철과 버스, 역과 요금 표현을 익혀요.' },
    '#285E8E',
    [
      ['출구', 'chul-gu', 'Exit', '밖으로 나가는 곳', 'Follow this to leave a station or building.', '지하철역이나 건물에서 밖으로 나갈 때 출구 표시를 따라가요.'],
      ['입구', 'ip-gu', 'Entrance', '안으로 들어가는 곳', 'Follow this to enter a station or building.', '역이나 건물 안으로 들어갈 때 찾는 통로예요.'],
      ['환승', 'hwan-seung', 'Transfer', '다른 노선이나 교통수단으로 갈아탐', 'Change subway lines or vehicles.', '지하철 노선을 바꿀 때 환승 표지의 방향을 확인해요.'],
      ['승강장', 'seung-gang-jang', 'Platform', '기차나 지하철을 타는 곳', 'Board a train here.', '열차를 기다리고 탑승하는 장소예요.'],
      ['매표소', 'mae-pyo-so', 'Ticket office', '표를 사거나 문의하는 곳', 'Buy or ask about tickets here.', '교통편이나 공연의 표를 구매하거나 문의할 수 있어요.'],
    ],
  ),
  makeDeck(
    'essentials',
    { en: 'Health & help', ko: '건강과 도움' },
    { en: 'Spot useful services quickly.', ko: '필요한 시설을 빠르게 찾으세요.' },
    '#277565',
    [
      ['약국', 'yak-guk', 'Pharmacy', '약을 사거나 약사와 상담하는 곳', 'Find medicine and a pharmacist here.', '몸이 아프거나 약이 필요할 때 약사에게 증상을 말할 수 있어요.'],
      ['병원', 'byeong-won', 'Hospital', '의사에게 진료받는 곳', 'Find medical care here.', '아프거나 다쳤을 때 진료와 치료를 받는 곳이에요.'],
      ['화장실', 'hwa-jang-sil', 'Restroom', '용변을 보는 시설', 'Find a toilet here.', '화장실 표지를 따라가면 변기와 세면대가 있는 곳을 찾을 수 있어요.'],
      ['안내', 'an-nae', 'Information', '길이나 이용 방법을 알려줌', 'Ask for directions or help here.', '안내 데스크에서 길이나 시설 이용 방법을 물어볼 수 있어요.'],
      ['경찰서', 'gyeong-chal-seo', 'Police station', '경찰의 도움을 받을 수 있는 곳', 'Find police assistance here.', '분실·사고 등으로 도움이 필요할 때 찾는 공공기관이에요.'],
    ],
  ),
  makeDeck(
    'daily',
    { en: 'Daily life nearby', ko: '동네 생활 표현' },
    { en: 'Handle errands around town.', ko: '동네에서 볼 수 있는 표현을 익히세요.' },
    '#4D6F96',
    [
      ['세탁', 'se-tak', 'Laundry', '옷이나 천을 깨끗하게 빪', 'Find a laundry or dry cleaner.', '세탁소 간판에서 보면 옷을 맡겨 빨거나 드라이클리닝할 수 있어요.'],
      ['수선', 'su-seon', 'Repair', '옷이나 물건을 고쳐 씀', 'Clothing alterations are offered here.', '옷 수선점에서는 길이를 줄이거나 지퍼를 고칠 수 있어요.'],
      ['무인', 'mu-in', 'Unstaffed', '직원 없이 운영함', 'There is no attendant on site.', '무인 매장에서는 직원 대신 기계로 결제하거나 이용해요.'],
      ['영업 중', 'yeong-eop jung', 'Open', '가게가 지금 열려 있음', 'The business is open now.', '문에 이 표시가 있으면 지금 손님을 받고 있다는 뜻이에요.'],
      ['택배', 'taek-bae', 'Parcel delivery', '물건을 보내거나 받는 배송 서비스', 'Send or receive a package.', '택배 접수처에서 물건을 보내거나 배송된 물건을 받을 수 있어요.'],
    ],
  ),
  makeDeck(
    'shopping',
    { en: 'Smart shopping', ko: '쇼핑 표현' },
    { en: 'Recognize sales and checkout words.', ko: '할인과 계산 관련 표현을 익히세요.' },
    '#94702F',
    [
      ['할인', 'hal-in', 'Discount', '원래 가격보다 싸게 팖', 'The price has been reduced.', '할인 표지가 붙은 상품은 정가보다 낮은 가격에 살 수 있어요.'],
      ['영업 중', 'yeong-eop jung', 'Open', '가게가 지금 열려 있음', 'This shop is open now.', '문에 이 표시가 있으면 지금 물건을 살 수 있다는 뜻이에요.'],
      ['계산', 'gye-san', 'Checkout', '산 물건의 값을 치름', 'Pay for your purchases here.', '계산대에서 물건의 가격을 확인하고 돈을 내요.'],
      ['교환', 'gyo-hwan', 'Exchange', '산 물건을 다른 물건으로 바꿈', 'Ask to swap an item here.', '상품에 문제가 있거나 크기가 맞지 않으면 교환 가능 여부를 물어보세요.'],
      ['면세', 'myeon-se', 'Tax free', '일정한 세금을 면제함', 'Eligible shopping without some tax.', '조건에 맞는 여행자는 면세점에서 일부 세금 없이 물건을 살 수 있어요.'],
    ],
  ),
  makeDeck(
    'stay',
    { en: 'Staying overnight', ko: '숙박 표현' },
    { en: 'Understand useful words at hotels and guesthouses.', ko: '숙소 안내에서 자주 볼 수 있는 단어를 익혀요.' },
    '#655D9B',
    [
      ['입실', 'ip-sil', 'Check-in', '숙소의 방에 들어감', 'Enter your room after check-in.', '체크인을 마치고 객실에 들어갈 수 있는 시간을 확인하세요.'],
      ['퇴실', 'toe-sil', 'Check-out', '숙소의 방에서 나옴', 'Leave your room at check-out.', '정해진 퇴실 시간 전에 방을 비우고 열쇠를 반납해요.'],
      ['조식', 'jo-sik', 'Breakfast', '숙소에서 제공하는 아침 식사', 'Breakfast service at your stay.', '숙소 안내에서 조식 시간과 식사 장소를 확인할 수 있어요.'],
      ['객실', 'gaek-sil', 'Guest room', '손님이 머무는 방', 'Rooms for guests.', '객실 번호를 확인한 뒤 해당 방으로 이동해요.'],
      ['예약', 'ye-yak', 'Reservation', '미리 자리를 정해 둠', 'A stay booked in advance.', '숙소나 식당을 이용하기 전에 날짜와 인원을 미리 정하는 일이에요.'],
    ],
  ),
  makeDeck(
    'safety',
    { en: 'Safety first', ko: '안전 표현' },
    { en: 'Notice warnings and emergency directions.', ko: '경고와 비상 안내를 알아보세요.' },
    '#337C5C',
    [
      ['비상구', 'bi-sang-gu', 'Emergency exit', '위급할 때 나가는 통로', 'Leave this way in an emergency.', '화재 등 긴급 상황에서 안전한 곳으로 나가는 문이에요.'],
      ['위험', 'wi-heom', 'Danger', '다치거나 사고가 날 수 있음', 'Take care near this warning.', '이 표지가 있으면 가까이 가지 말고 주변을 조심하세요.'],
      ['출입 금지', 'chur-ip geum-ji', 'No entry', '그곳에 들어가면 안 됨', 'Do not enter this area.', '관계자만 들어갈 수 있거나 안전상 통행이 막힌 곳이에요.'],
      ['대피', 'dae-pi', 'Evacuate', '위험한 곳에서 안전한 곳으로 이동함', 'Move to a safe place.', '재난이 생기면 대피 안내에 따라 안전한 장소로 이동해요.'],
      ['소화기', 'so-hwa-gi', 'Fire extinguisher', '불을 끄는 휴대용 기구', 'Find firefighting equipment here.', '작은 불을 끌 때 쓰는 장비가 어디에 있는지 알려줘요.'],
    ],
  ),
];

// The original five cards keep their IDs so existing local learning records stay valid.
// New cards are grouped separately to make editorial review and future expansion easier.
const additionalWords: Record<Category, WordTuple[]> = {
  food: [
    ['떡볶이', 'tteok-bok-ki', 'Spicy rice cakes', '고추장 양념에 끓인 떡 요리', 'A popular snack made with chewy rice cakes in a spicy sauce.', '쫄깃한 떡을 매콤한 양념에 끓여 먹는 대표적인 분식이에요.'],
    ['메뉴', 'me-nyu', 'Menu', '고를 수 있는 음식의 목록', 'Look at the menu before placing your order.', '메뉴에서 음식 이름과 가격을 확인한 뒤 주문할 수 있어요.'],
    ['계산', 'gye-san', 'Payment', '먹은 음식의 값을 치름', 'Pay for your meal at the counter.', '식사를 마친 뒤 계산대에서 음식값을 내는 일이에요.'],
    ['반찬', 'ban-chan', 'Side dishes', '밥과 함께 먹는 작은 음식', 'Small dishes often served alongside a Korean meal.', '식당에서 밥과 함께 나오는 김치나 나물 같은 음식이에요.'],
    ['물', 'mul', 'Water', '마실 수 있는 깨끗한 음료', 'You can ask the server for drinking water.', '식당에서 마실 물이 필요하면 직원에게 물을 요청하세요.'],
    ['맵기', 'maep-gi', 'Spice level', '음식이 매운 정도', 'Check the spice level before you order.', '음식의 매운 정도를 고를 때 메뉴에 표시되는 말이에요.'],
    ['순한맛', 'sun-han-mat', 'Mild flavor', '맵지 않고 부드러운 맛', 'Choose this when you prefer less spicy food.', '매운 음식이 부담스러우면 순한맛을 선택할 수 있어요.'],
    ['추천', 'chu-cheon', 'Recommendation', '좋은 선택으로 권하는 것', 'Ask which dish the restaurant recommends.', '무엇을 먹을지 고민될 때 추천 메뉴를 살펴보세요.'],
    ['채식', 'chae-sik', 'Vegetarian food', '고기를 먹지 않는 식사 방식', 'Look for vegetarian choices on the menu.', '고기가 들어가지 않은 음식을 찾을 때 확인할 표현이에요.'],
    ['알레르기', 'al-le-reu-gi', 'Allergy', '특정 음식에 몸이 반응하는 증상', 'Tell the staff about any food allergies before ordering.', '알레르기가 있다면 주문 전에 재료를 직원에게 꼭 확인하세요.'],
    ['일인분', 'i-rin-bun', 'One serving', '한 사람이 먹을 수 있는 분량', 'Order one serving when eating alone.', '메뉴에 적힌 한 사람 몫의 음식 양을 뜻해요.'],
    ['추가', 'chu-ga', 'Extra', '기존 주문에 더함', 'Add an extra topping or another serving.', '치즈나 계란처럼 음식에 재료를 더 넣을 때 쓰는 말이에요.'],
    ['매장', 'mae-jang', 'Dine-in area', '가게 안에서 먹을 수 있는 공간', 'Choose dine-in if you want to eat at the shop.', '포장하지 않고 가게 안에서 먹을 때 매장 식사를 선택해요.'],
    ['영수증', 'yeong-su-jeung', 'Receipt', '지불한 내역이 적힌 종이', 'Keep the receipt as proof of payment.', '음식값을 낸 뒤 금액과 주문 내역을 확인할 수 있어요.'],
    ['재료', 'jae-ryo', 'Ingredients', '음식을 만드는 데 쓰는 것', 'Check ingredients if you cannot eat certain foods.', '먹지 못하는 음식이 있다면 어떤 재료가 들어갔는지 물어보세요.'],
  ],
  transport: [
    ['지하철', 'ji-ha-cheol', 'Subway', '도시의 철도 교통수단', 'Take the subway to travel across the city.', '노선도를 보고 원하는 역으로 가는 지하철을 타요.'],
    ['버스', 'beo-seu', 'Public bus', '도로를 달리는 대중교통수단', 'Find the bus number before boarding.', '정류장에서 버스 번호와 가는 방향을 확인하세요.'],
    ['정류장', 'jeong-ryu-jang', 'Bus stop', '버스를 기다리고 타는 곳', 'Wait for your bus at the marked stop.', '버스를 타거나 내리는 장소를 뜻해요.'],
    ['노선', 'no-seon', 'Route', '교통수단이 지나가는 길', 'Check the route to see which stops it serves.', '지하철이나 버스가 어느 곳을 지나가는지 보여줘요.'],
    ['방향', 'bang-hyang', 'Direction', '이동하거나 향하는 쪽', 'Check the direction before entering the platform.', '반대편 열차를 타지 않도록 목적지 방향을 확인하세요.'],
    ['급행', 'geu-paeng', 'Express', '일부 역만 정차하는 빠른 열차', 'An express train skips some stations.', '급행 열차는 모든 역에 서지 않으므로 정차역을 확인하세요.'],
    ['일반', 'il-ban', 'Local service', '보통 역마다 정차하는 열차', 'A local train usually stops at every station.', '급행과 다르게 일반 열차는 보통 각 역에 정차해요.'],
    ['하차', 'ha-cha', 'Get off', '교통수단에서 내림', 'Get off when you reach your stop.', '목적지에 도착해 버스나 지하철에서 내리는 일이에요.'],
    ['승차', 'seung-cha', 'Boarding', '교통수단에 올라탐', 'Board here when your train arrives.', '버스나 지하철에 타는 위치를 알려주는 말이에요.'],
    ['종점', 'jong-jeom', 'Last stop', '노선의 마지막 정류장', 'This is the final stop on the route.', '버스나 지하철 노선이 끝나는 마지막 역이나 정류장이에요.'],
    ['막차', 'mak-cha', 'Last service', '하루 중 마지막 운행 차량', 'Check the last service time before a late trip.', '늦은 밤에는 마지막 버스나 지하철 시간을 확인하세요.'],
    ['첫차', 'cheot-cha', 'First service', '하루 중 처음 운행하는 차량', 'The first service starts early in the day.', '아침 일찍 이동할 때 첫차 시간을 확인하세요.'],
    ['교통카드', 'gyo-tong-ka-deu', 'Transit card', '대중교통 요금을 내는 카드', 'Tap your transit card when entering a gate or bus.', '버스와 지하철 요금을 낼 때 단말기에 대는 카드예요.'],
    ['충전', 'chung-jeon', 'Top up', '교통카드에 돈을 더 넣음', 'Top up your transit card before the balance runs out.', '교통카드 잔액이 부족하면 충전기에서 돈을 넣으세요.'],
    ['요금', 'yo-geum', 'Fare', '교통수단을 이용하는 비용', 'Check the fare for your trip.', '버스나 지하철을 탈 때 내는 돈을 뜻해요.'],
  ],
  essentials: [
    ['응급실', 'eung-geup-sil', 'Emergency room', '응급 환자를 진료하는 곳', 'Go to an emergency room for urgent medical care.', '급한 치료가 필요할 때 병원 안의 응급실을 찾아요.'],
    ['편의점', 'pyeon-ui-jeom', 'Convenience store', '생활용품과 간식을 파는 가게', 'Buy simple food and supplies at a convenience store.', '음료나 간단한 생활용품이 필요할 때 들를 수 있어요.'],
    ['은행', 'eun-haeng', 'Bank', '돈을 맡기거나 금융 업무를 보는 곳', 'Visit a bank for banking services.', '계좌나 환전 등 금융 업무를 볼 수 있는 곳이에요.'],
    ['현금인출기', 'hyeon-geum-in-chul-gi', 'Cash machine (ATM)', '현금을 뽑는 기계', 'Use an ATM to withdraw cash.', '은행이나 편의점에서 현금을 찾을 때 쓰는 기계예요.'],
    ['우체국', 'u-che-guk', 'Post office', '편지나 소포를 보내는 곳', 'Send letters or parcels at the post office.', '엽서나 소포를 보내려면 우체국 창구를 찾아요.'],
    ['소방서', 'so-bang-seo', 'Fire station', '소방대원이 일하는 기관', 'The fire station responds to fires and rescues.', '화재 진압과 구조 업무를 담당하는 공공기관이에요.'],
    ['도움', 'do-um', 'Help', '어려움을 해결하도록 거드는 것', 'Ask for help when you cannot find your way.', '곤란한 상황에서 다른 사람의 도움이 필요하다고 말할 수 있어요.'],
    ['통역', 'tong-yeok', 'Interpretation', '말을 다른 언어로 옮겨 줌', 'Ask whether interpretation is available.', '한국어 대화가 어려울 때 다른 언어로 설명해 주는 서비스예요.'],
    ['진료', 'jin-ryo', 'Medical consultation', '의사가 환자를 살펴봄', 'Register for a medical consultation.', '의사가 증상을 듣고 몸 상태를 확인하는 과정이에요.'],
    ['처방전', 'cheo-bang-jeon', 'Prescription', '필요한 약을 적은 의사 문서', 'Take a prescription to a pharmacy.', '의사가 필요한 약과 복용 방법을 적어 주는 문서예요.'],
    ['약', 'yak', 'Medicine', '질병이나 증상에 쓰는 물질', 'Ask a pharmacist how to take your medicine.', '약을 받으면 복용량과 복용 시간을 반드시 확인하세요.'],
    ['접수', 'jeop-su', 'Registration desk', '신청이나 방문을 받아들임', 'Register at the desk before your appointment.', '병원에 도착하면 먼저 접수처에서 방문을 등록해요.'],
    ['대기', 'dae-gi', 'Waiting', '차례가 올 때까지 기다림', 'Wait until your number is called.', '접수를 마친 뒤 번호가 불릴 때까지 기다리는 일이에요.'],
    ['분실물', 'bun-sil-mul', 'Lost property', '잃어버린 물건', 'Ask the lost-property desk about missing items.', '물건을 잃어버렸다면 분실물 보관 장소에 문의하세요.'],
    ['긴급전화', 'gin-geup-jeon-hwa', 'Emergency call', '급한 상황에 거는 전화', 'Use an emergency call only when urgent help is needed.', '위급할 때 구조나 신고를 요청하는 전화예요.'],
  ],
  daily: [
    ['영업시간', 'yeong-eop-si-gan', 'Business hours', '가게가 문을 여는 시간', 'Check business hours before visiting.', '가게 문이 열고 닫는 시간을 알려주는 안내예요.'],
    ['휴무', 'hyu-mu', 'Closed day', '가게가 쉬는 날', 'The shop does not open on its closed day.', '방문 전에 정기 휴무일인지 확인하세요.'],
    ['예약', 'ye-yak', 'Reservation', '이용 시간을 미리 정함', 'Book a time before visiting a busy service.', '미용실이나 식당 등을 이용할 시간을 미리 정하는 일이에요.'],
    ['대기', 'dae-gi', 'Waiting', '차례가 올 때까지 기다림', 'Wait here until your turn comes.', '이용자가 많으면 순서가 될 때까지 기다려야 해요.'],
    ['번호표', 'beon-ho-pyo', 'Queue ticket', '순서를 나타내는 표', 'Take a queue ticket and wait for your number.', '은행이나 병원에서 차례를 확인할 때 뽑는 표예요.'],
    ['이용안내', 'i-yong-an-nae', 'Usage guide', '시설을 쓰는 방법에 대한 설명', 'Read the usage guide before using the facility.', '기계나 시설을 어떻게 쓰는지 적힌 안내문이에요.'],
    ['출입구', 'chur-ip-gu', 'Entrance and exit', '드나드는 문이나 통로', 'Find the marked entrance and exit.', '건물 안팎으로 드나들 수 있는 문을 뜻해요.'],
    ['엘리베이터', 'el-li-be-i-teo', 'Elevator', '층 사이를 이동하는 승강기', 'Use the elevator to reach another floor.', '계단 대신 건물의 다른 층으로 이동할 수 있어요.'],
    ['계단', 'gye-dan', 'Stairs', '층을 오르내리는 발판', 'Take the stairs to the next floor.', '건물에서 위아래 층으로 걸어서 이동하는 통로예요.'],
    ['주차', 'ju-cha', 'Parking', '차를 세워 두는 일', 'Check where parking is allowed.', '차를 세울 수 있는 장소나 요금을 확인하세요.'],
    ['충전', 'chung-jeon', 'Charging', '기기에 전기를 공급함', 'Charge your phone at the marked point.', '휴대전화나 기기의 배터리에 전기를 채우는 일이에요.'],
    ['와이파이', 'wa-i-pa-i', 'Wi-Fi', '무선 인터넷 연결', 'Ask for the Wi-Fi password if needed.', '무선 인터넷을 사용할 수 있는 장소인지 알려줘요.'],
    ['금연', 'geum-yeon', 'No smoking', '담배를 피우면 안 됨', 'Do not smoke in a no-smoking area.', '이 표시가 있는 곳에서는 담배를 피우면 안 돼요.'],
    ['쓰레기', 'sseu-re-gi', 'Trash', '버려야 하는 물건', 'Put trash in the proper bin.', '버릴 물건은 지정된 쓰레기통에 넣어 주세요.'],
    ['재활용', 'jae-hwal-yong', 'Recycling', '쓰고 난 물건을 다시 자원으로 씀', 'Sort recyclable items into the correct bins.', '병이나 캔처럼 다시 쓸 수 있는 물건을 따로 버려요.'],
  ],
  shopping: [
    ['가격', 'ga-gyeok', 'Price', '물건을 사는 데 드는 돈', 'Check the price tag before you buy.', '상품에 붙은 가격표에서 얼마인지 확인하세요.'],
    ['세일', 'se-il', 'Sale', '일정 기간 싸게 파는 행사', 'Look for sale signs to find temporary discounts.', '정해진 기간 동안 물건을 더 싸게 파는 행사예요.'],
    ['신상품', 'sin-sang-pum', 'New arrival', '새로 나온 상품', 'New arrivals are displayed in this section.', '최근에 가게에 들어온 새로운 물건을 뜻해요.'],
    ['품절', 'pum-jeol', 'Sold out', '물건이 모두 팔려 없음', 'This item is currently sold out.', '사려는 상품의 재고가 지금 없다는 뜻이에요.'],
    ['재고', 'jae-go', 'Stock', '가게에 남아 있는 상품', 'Ask whether another size is in stock.', '매장에 아직 남아 있는 물건의 수량이에요.'],
    ['카드', 'ka-deu', 'Card payment', '결제에 쓰는 카드', 'Ask whether you can pay by card.', '신용카드나 체크카드로 값을 낼 수 있는지 확인하세요.'],
    ['현금', 'hyeon-geum', 'Cash', '지폐와 동전으로 된 돈', 'Pay with cash if the store accepts it.', '카드 대신 지폐나 동전으로 물건값을 내는 방법이에요.'],
    ['영수증', 'yeong-su-jeung', 'Receipt', '산 물건의 결제 내역', 'Keep your receipt for returns or exchanges.', '교환이나 환불이 필요할 수 있으니 영수증을 보관하세요.'],
    ['환불', 'hwan-bul', 'Refund', '낸 돈을 다시 돌려받음', 'Ask about the refund policy before buying.', '구매를 취소하고 지불한 돈을 돌려받는 일이에요.'],
    ['반품', 'ban-pum', 'Return', '산 물건을 가게에 돌려줌', 'Return an item according to the store policy.', '산 상품을 다시 가게에 가져다주는 일이에요.'],
    ['사이즈', 'sa-i-jeu', 'Size', '옷이나 물건의 크기', 'Check the size before purchasing clothes.', '옷이나 신발이 몸에 맞는 크기인지 확인하세요.'],
    ['시착', 'si-chak', 'Try on', '옷을 사기 전에 입어 봄', 'Try on clothes in the fitting room.', '옷이 맞는지 확인하려고 구매 전에 입어 보는 일이에요.'],
    ['매장', 'mae-jang', 'Store', '물건을 진열하고 파는 곳', 'Find the item in the store.', '물건을 직접 보고 살 수 있는 가게 안 공간이에요.'],
    ['포인트', 'po-in-teu', 'Reward points', '구매할 때 쌓이는 적립금', 'Ask whether your purchase earns reward points.', '회원에게 구매 금액에 따라 적립되는 혜택이에요.'],
    ['계산대', 'gye-san-dae', 'Checkout counter', '물건값을 내는 자리', 'Bring your items to the checkout counter.', '고른 상품을 직원에게 보여 주고 결제하는 곳이에요.'],
  ],
  stay: [
    ['프런트', 'peu-reon-teu', 'Front desk', '숙소의 안내와 접수를 맡는 곳', 'Ask the front desk for help with your stay.', '숙소에 도착하면 프런트에서 예약을 확인할 수 있어요.'],
    ['열쇠', 'yeol-soe', 'Room key', '문을 열고 잠그는 도구', 'Keep your room key in a safe place.', '객실 문을 열고 잠글 때 사용하는 물건이에요.'],
    ['카드키', 'ka-deu-ki', 'Key card', '문을 여는 전자식 카드', 'Tap your key card to unlock the room.', '객실 문에 대면 잠금장치가 열리는 카드예요.'],
    ['객실번호', 'gaek-sil-beon-ho', 'Room number', '숙소 방을 구별하는 번호', 'Check your room number before going upstairs.', '예약한 방을 찾을 수 있도록 붙여 놓은 번호예요.'],
    ['숙박', 'suk-bak', 'Overnight stay', '숙소에서 밤을 보냄', 'Check the price for an overnight stay.', '호텔이나 게스트하우스에서 밤을 보내는 일이에요.'],
    ['연박', 'yeon-bak', 'Consecutive nights', '며칠 밤을 이어서 묵음', 'Ask about extending your stay for another night.', '같은 숙소에서 이틀 이상 이어서 머무는 일이에요.'],
    ['와이파이', 'wa-i-pa-i', 'Wi-Fi', '숙소에서 쓰는 무선 인터넷', 'Ask for the Wi-Fi network and password.', '숙소에서 인터넷에 연결할 때 쓰는 무선 네트워크예요.'],
    ['금연실', 'geum-yeon-sil', 'Non-smoking room', '담배를 피울 수 없는 객실', 'Choose a non-smoking room if you prefer.', '객실 안에서 담배를 피우면 안 되는 방이에요.'],
    ['청소', 'cheong-so', 'Cleaning', '방을 깨끗하게 정리함', 'Ask when room cleaning is available.', '직원이 객실을 깨끗하게 정리하는 서비스를 뜻해요.'],
    ['수건', 'su-geon', 'Towel', '몸이나 손의 물기를 닦는 천', 'Ask the front desk for another towel.', '씻은 뒤 몸의 물기를 닦을 때 쓰는 천이에요.'],
    ['짐보관', 'jim-bo-gwan', 'Luggage storage', '짐을 잠시 맡아 줌', 'Leave luggage at the desk before check-in.', '입실 전이나 퇴실 후에 가방을 잠시 맡기는 서비스예요.'],
    ['공용주방', 'gong-yong-ju-bang', 'Shared kitchen', '여러 투숙객이 함께 쓰는 주방', 'Cook only where the shared kitchen is provided.', '여러 손님이 함께 사용할 수 있는 조리 공간이에요.'],
    ['세탁실', 'se-tak-sil', 'Laundry room', '옷을 빨 수 있는 공간', 'Use the laundry room to wash clothes.', '숙소 안에서 세탁기 등을 사용할 수 있는 방이에요.'],
    ['엘리베이터', 'el-li-be-i-teo', 'Elevator', '층 사이를 이동하는 승강기', 'Take the elevator to your room floor.', '무거운 짐을 들고 다른 층으로 갈 때 이용할 수 있어요.'],
    ['난방', 'nan-bang', 'Heating', '실내를 따뜻하게 하는 설비', 'Ask how to adjust the room heating.', '추울 때 객실을 따뜻하게 만드는 기능이에요.'],
  ],
  safety: [
    ['미끄럼 주의', 'mi-kkeu-reom ju-ui', 'Slippery surface', '미끄러져 다칠 수 있으니 조심함', 'Walk carefully where the floor may be slippery.', '바닥이 젖었을 수 있으니 천천히 걸으라는 경고예요.'],
    ['공사 중', 'gong-sa jung', 'Under construction', '시설을 만들거나 고치는 중', 'Keep clear of the marked construction area.', '공사가 진행되는 구역에서는 안내된 통로를 이용하세요.'],
    ['접근 금지', 'jeop-geun geum-ji', 'Keep away', '가까이 가면 안 됨', 'Do not approach the marked area.', '위험한 구역 가까이 가지 말라는 경고예요.'],
    ['금연', 'geum-yeon', 'No smoking', '담배를 피우면 안 됨', 'Smoking is not allowed in this area.', '화재 예방이나 시설 규칙 때문에 흡연이 금지된 곳이에요.'],
    ['고압 전기', 'go-ap jeon-gi', 'High voltage', '감전 위험이 큰 높은 전압', 'Stay away from high-voltage equipment.', '감전될 수 있으니 전기 설비에 손대지 마세요.'],
    ['화재', 'hwa-jae', 'Fire', '건물 등에 불이 난 사고', 'Follow official directions if there is a fire.', '불이 난 상황을 뜻하며 현장의 대피 안내를 따라야 해요.'],
    ['비상벨', 'bi-sang-bel', 'Emergency alarm', '위급할 때 알리는 장치', 'An emergency alarm alerts people to danger.', '비상 상황을 주변 사람에게 알리는 장치예요.'],
    ['대피로', 'dae-pi-ro', 'Evacuation route', '안전한 곳으로 나가는 길', 'Follow the marked evacuation route.', '비상시에 안전한 곳으로 이동하도록 표시된 길이에요.'],
    ['안전모', 'an-jeon-mo', 'Safety helmet', '머리를 보호하는 모자', 'Wear a safety helmet where required.', '공사장처럼 머리를 다칠 위험이 있는 곳에서 써요.'],
    ['응급처치', 'eung-geup-cheo-chi', 'First aid', '치료 전 우선하는 도움', 'Seek trained help for first aid.', '다쳤을 때 전문 치료를 받기 전까지 하는 기본적인 조치예요.'],
    ['일시정지', 'il-si-jeong-ji', 'Stop briefly', '잠시 완전히 멈춤', 'Stop and check for traffic before proceeding.', '도로에서 잠시 완전히 멈추고 주변을 살피라는 표시예요.'],
    ['횡단보도', 'hoeng-dan-bo-do', 'Crosswalk', '보행자가 길을 건너는 곳', 'Cross the road at the marked crosswalk.', '보행자가 신호를 확인하고 도로를 건너는 장소예요.'],
    ['천천히', 'cheon-cheon-hi', 'Slowly', '서두르지 않고 느리게', 'Move slowly in this area.', '속도를 줄여 주변을 살피라는 안내예요.'],
    ['조심', 'jo-sim', 'Caution', '다치지 않도록 주의함', 'Be careful around this warning.', '주변에 위험이 있을 수 있으니 주의하라는 뜻이에요.'],
    ['사용 금지', 'sa-yong geum-ji', 'Do not use', '기계나 시설을 쓰면 안 됨', 'Do not use equipment marked with this sign.', '고장이나 안전 문제로 시설 이용을 막아 둔 표시예요.'],
  ],
};

for (const deck of decks) {
  deck.cards.push(...additionalWords[deck.id].map(([word, roman, englishMeaning, koreanMeaning, englishContext, koreanContext], index) => ({
    id: `${deck.id}-${index + 5}`,
    category: deck.id,
    word,
    roman,
    meaning: { en: englishMeaning, ko: koreanMeaning },
    context: { en: englishContext, ko: koreanContext },
  })));
}

export const allCards = decks.flatMap((deck) => deck.cards);
export const cardById = new Map(allCards.map((card) => [card.id, card]));
export const deckById = new Map(decks.map((deck) => [deck.id, deck]));
