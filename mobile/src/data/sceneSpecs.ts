import { decks, type Card } from './catalog';

export type SceneSpec = {
  category: Card['category'];
  subject: string;
  detail: string;
};

// One deliberate two-object composition per word. The first object conveys the
// word; the second anchors its use in the real-world place or situation.
const scenePairs: Record<Card['category'], [string, string][]> = {
  food: [
    ['Soup', 'Flame'],            // 떡볶이
    ['BookOpen', 'Utensils'],     // 메뉴
    ['CreditCard', 'Utensils'],   // 계산
    ['Salad', 'Soup'],            // 반찬
    ['GlassWater', 'Utensils'],   // 물
    ['Flame', 'Gauge'],           // 맵기
    ['Heart', 'Soup'],            // 순한맛
    ['Star', 'Utensils'],         // 추천
    ['Leaf', 'Soup'],             // 채식
    ['TriangleAlert', 'Utensils'], // 알레르기
    ['UserRound', 'Utensils'],    // 일인분
    ['Plus', 'Soup'],             // 추가
    ['Store', 'Utensils'],        // 매장
    ['Receipt', 'CreditCard'],   // 영수증
    ['Carrot', 'Soup'],           // 재료
  ],
  transport: [
    ['TrainFront', 'MapPin'],    // 지하철
    ['BusFront', 'MapPin'],      // 버스
    ['MapPin', 'BusFront'],      // 정류장
    ['Route', 'MapPin'],         // 노선
    ['Navigation', 'TrainFront'], // 방향
    ['Zap', 'TrainFront'],       // 급행
    ['TrainFront', 'ListOrdered'], // 일반
    ['ArrowDown', 'BusFront'],   // 하차
    ['ArrowUp', 'BusFront'],     // 승차
    ['Flag', 'TrainFront'],      // 종점
    ['Moon', 'BusFront'],        // 막차
    ['Sunrise', 'TrainFront'],   // 첫차
    ['CreditCard', 'TrainFront'], // 교통카드
    ['Coins', 'CreditCard'],     // 충전
    ['Ticket', 'Coins'],         // 요금
  ],
  essentials: [
    ['Hospital', 'HeartPulse'],  // 응급실
    ['ShoppingBasket', 'Store'], // 편의점
    ['Landmark', 'Coins'],       // 은행
    ['Banknote', 'CreditCard'],  // 현금인출기
    ['Mail', 'Package'],         // 우체국
    ['FireExtinguisher', 'Building2'], // 소방서
    ['HandHelping', 'UserRound'], // 도움
    ['Languages', 'MessageCircle'], // 통역
    ['Stethoscope', 'Hospital'], // 진료
    ['FileText', 'Pill'],        // 처방전
    ['Pill', 'HeartPulse'],      // 약
    ['ClipboardList', 'Hospital'], // 접수
    ['Hourglass', 'ClipboardList'], // 대기
    ['BriefcaseBusiness', 'Search'], // 분실물
    ['PhoneCall', 'Siren'],      // 긴급전화
  ],
  daily: [
    ['Clock', 'Store'],          // 영업시간
    ['LockKeyhole', 'Store'],    // 휴무
    ['CalendarDays', 'Clock'],   // 예약
    ['Hourglass', 'UserRound'],  // 대기
    ['ListOrdered', 'Ticket'],   // 번호표
    ['Info', 'BookOpen'],        // 이용안내
    ['DoorOpen', 'Building2'],   // 출입구
    ['Building2', 'ArrowUp'],    // 엘리베이터
    ['ArrowUpFromLine', 'ArrowUp'], // 계단
    ['SquareParking', 'CarFront'], // 주차
    ['BatteryCharging', 'Smartphone'], // 충전
    ['Wifi', 'Smartphone'],      // 와이파이
    ['CigaretteOff', 'Store'],   // 금연
    ['Trash2', 'Store'],         // 쓰레기
    ['Recycle', 'Trash2'],      // 재활용
  ],
  shopping: [
    ['Tag', 'Coins'],            // 가격
    ['BadgePercent', 'Store'],  // 세일
    ['Sparkles', 'Package'],    // 신상품
    ['PackageX', 'Store'],      // 품절
    ['Boxes', 'Store'],         // 재고
    ['CreditCard', 'ShoppingBag'], // 카드
    ['Banknote', 'ShoppingBag'], // 현금
    ['Receipt', 'ShoppingBag'], // 영수증
    ['Undo2', 'Banknote'],      // 환불
    ['RotateCcw', 'Package'],   // 반품
    ['Ruler', 'Shirt'],         // 사이즈
    ['Shirt', 'UserRound'],     // 시착
    ['Store', 'ShoppingBag'],   // 매장
    ['Star', 'CreditCard'],     // 포인트
    ['ScanLine', 'ShoppingBag'], // 계산대
  ],
  stay: [
    ['BellRing', 'Building2'],  // 프런트
    ['KeyRound', 'DoorClosed'],  // 열쇠
    ['CreditCard', 'DoorClosed'], // 카드키
    ['Hash', 'DoorClosed'],      // 객실번호
    ['BedDouble', 'Moon'],      // 숙박
    ['Moon', 'CalendarDays'],   // 연박
    ['Wifi', 'BedDouble'],      // 와이파이
    ['CigaretteOff', 'BedDouble'], // 금연실
    ['BrushCleaning', 'BedDouble'], // 청소
    ['Bath', 'BedDouble'],      // 수건
    ['BaggageClaim', 'BellRing'], // 짐보관
    ['CookingPot', 'Utensils'], // 공용주방
    ['WashingMachine', 'Shirt'], // 세탁실
    ['Building2', 'ArrowUp'],   // 엘리베이터
    ['Thermometer', 'BedDouble'], // 난방
  ],
  safety: [
    ['Droplets', 'TriangleAlert'], // 미끄럼 주의
    ['Construction', 'TriangleAlert'], // 공사 중
    ['Ban', 'Footprints'],      // 접근 금지
    ['CigaretteOff', 'Flame'],  // 금연
    ['Zap', 'TriangleAlert'],   // 고압 전기
    ['Flame', 'Siren'],         // 화재
    ['BellRing', 'Siren'],      // 비상벨
    ['Route', 'DoorOpen'],      // 대피로
    ['HardHat', 'Construction'], // 안전모
    ['HeartPulse', 'Bandage'],  // 응급처치
    ['Octagon', 'CarFront'],    // 일시정지
    ['Footprints', 'CarFront'], // 횡단보도
    ['Gauge', 'Footprints'],    // 천천히
    ['TriangleAlert', 'Eye'],  // 조심
    ['Ban', 'Wrench'],          // 사용 금지
  ],
};

export const sceneSpecById: Record<string, SceneSpec> = Object.fromEntries(
  decks.flatMap((deck) => deck.cards.slice(5).map((card, index) => [
    card.id,
    {
      category: deck.id,
      subject: scenePairs[deck.id][index][0],
      detail: scenePairs[deck.id][index][1],
    },
  ])),
);
