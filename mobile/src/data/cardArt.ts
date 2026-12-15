import { decks, type Localized } from './catalog';
import { sceneSpecById } from './sceneSpecs';

export type CardArt = {
  symbol: string;
  scene: Localized;
};

// Each illustrated scene is deliberately tied to one learning card. The Korean
// sign itself is rendered from catalog.ts, never baked into a generated image.
export const cardArtById: Record<string, CardArt> = {
  'food-0': { symbol: '🍲', scene: { ko: '분식집에서 먹는 떡볶이와 김밥', en: 'Food at a Korean snack bar' } },
  'food-1': { symbol: '🥡', scene: { ko: '가져갈 음식을 담은 포장 상자', en: 'Takeout food package' } },
  'food-2': { symbol: '🧾', scene: { ko: '식당 주문서와 메뉴', en: 'Restaurant order slip' } },
  'food-3': { symbol: '🥢', scene: { ko: '접시에 담긴 김밥', en: 'Sliced gimbap on a plate' } },
  'food-4': { symbol: '🌶️', scene: { ko: '매운맛을 알리는 고추', en: 'Chili for spicy food' } },
  'transport-0': { symbol: '↗', scene: { ko: '역 밖으로 나가는 방향', en: 'Way out of the station' } },
  'transport-1': { symbol: '↘', scene: { ko: '역 안으로 들어가는 방향', en: 'Way into the station' } },
  'transport-2': { symbol: '⇄', scene: { ko: '다른 지하철 노선으로 갈아타기', en: 'Changing subway lines' } },
  'transport-3': { symbol: '🚇', scene: { ko: '열차를 기다리는 승강장', en: 'Subway train platform' } },
  'transport-4': { symbol: '🎫', scene: { ko: '교통편의 표를 사는 곳', en: 'Buying a travel ticket' } },
  'essentials-0': { symbol: '💊', scene: { ko: '약사가 약을 건네는 곳', en: 'Medicine at a pharmacy' } },
  'essentials-1': { symbol: '✚', scene: { ko: '진료받는 의료 시설', en: 'Medical care facility' } },
  'essentials-2': { symbol: '🚻', scene: { ko: '공공 화장실 표지', en: 'Public restroom sign' } },
  'essentials-3': { symbol: 'ⓘ', scene: { ko: '길을 물어보는 안내 데스크', en: 'Information desk' } },
  'essentials-4': { symbol: '👮', scene: { ko: '경찰의 도움을 받는 곳', en: 'Police help point' } },
  'daily-0': { symbol: '🧺', scene: { ko: '옷을 빨아 주는 세탁소', en: 'Laundry and dry cleaner' } },
  'daily-1': { symbol: '🪡', scene: { ko: '옷을 고치는 수선집', en: 'Clothing repair shop' } },
  'daily-2': { symbol: '▣', scene: { ko: '직원 없이 이용하는 무인 기기', en: 'Self-service kiosk' } },
  'daily-3': { symbol: '●', scene: { ko: '지금 문을 연 가게', en: 'Shop currently open' } },
  'daily-4': { symbol: '📦', scene: { ko: '물건을 보내는 택배 상자', en: 'Parcel ready for delivery' } },
  'shopping-0': { symbol: '🏷️', scene: { ko: '가격이 내려간 할인표', en: 'Reduced-price tag' } },
  'shopping-1': { symbol: '🛍️', scene: { ko: '지금 쇼핑할 수 있는 가게', en: 'Store open for shopping' } },
  'shopping-2': { symbol: '💳', scene: { ko: '물건값을 내는 계산대', en: 'Paying at checkout' } },
  'shopping-3': { symbol: '🔄', scene: { ko: '산 물건을 다른 물건으로 바꾸기', en: 'Exchanging a purchase' } },
  'shopping-4': { symbol: '🛃', scene: { ko: '세금 면제 상품을 사는 곳', en: 'Tax-free shopping point' } },
  'stay-0': { symbol: '🗝️', scene: { ko: '숙소 방으로 들어가는 시간', en: 'Entering a guest room' } },
  'stay-1': { symbol: '🚪', scene: { ko: '숙소 방을 비우고 나가기', en: 'Leaving a guest room' } },
  'stay-2': { symbol: '☕', scene: { ko: '숙소에서 먹는 아침 식사', en: 'Breakfast at a hotel' } },
  'stay-3': { symbol: '🛏️', scene: { ko: '손님이 머무는 숙소 방', en: 'Guest room with a bed' } },
  'stay-4': { symbol: '📅', scene: { ko: '숙소 날짜를 미리 정하기', en: 'Booking a future date' } },
  'safety-0': { symbol: '↗', scene: { ko: '긴급 상황의 탈출 방향', en: 'Emergency escape route' } },
  'safety-1': { symbol: '⚠', scene: { ko: '사고를 조심해야 하는 곳', en: 'Warning of danger' } },
  'safety-2': { symbol: '⛔', scene: { ko: '들어가면 안 되는 구역', en: 'Area closed to entry' } },
  'safety-3': { symbol: '→', scene: { ko: '안전한 곳으로 이동하기', en: 'Moving to safety' } },
  'safety-4': { symbol: '🧯', scene: { ko: '작은 불을 끄는 소화기', en: 'Fire extinguisher' } },
};

// These descriptions support accessibility; the visual itself is SceneVisual.
for (const deck of decks) {
  deck.cards.slice(5).forEach((card) => {
    cardArtById[card.id] = {
      symbol: sceneSpecById[card.id].subject,
      scene: { en: `${card.meaning.en} illustration`, ko: `${card.meaning.ko} 그림` },
    };
  });
}
