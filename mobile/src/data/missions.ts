import type { Category } from '../domain/recommendation';
import type { Localized } from './catalog';

export type Mission = {
  id: string;
  category: Category;
  prompt: Localized;
  correctCardId: string;
  optionCardIds: [string, string, string];
};

/** Curated scenarios use only existing, category-matched picture cards. */
export const missions: Mission[] = [
  { id: 'takeaway', category: 'food', prompt: { en: 'You want to take your food to go. Which word should you look for?', ko: '음식을 가게에서 먹지 않고 가져가려면 어떤 단어를 찾을까요?' }, correctCardId: 'food-1', optionCardIds: ['food-2', 'food-1', 'food-4'] },
  { id: 'station-exit', category: 'transport', prompt: { en: 'You have arrived at the station. Which sign leads you outside?', ko: '지하철역에 도착했어요. 밖으로 나가려면 어떤 표지를 찾을까요?' }, correctCardId: 'transport-0', optionCardIds: ['transport-2', 'transport-0', 'transport-3'] },
  { id: 'medicine', category: 'essentials', prompt: { en: 'You need medicine. Which place should you find?', ko: '약이 필요해요. 어느 곳을 찾아야 할까요?' }, correctCardId: 'essentials-0', optionCardIds: ['essentials-1', 'essentials-3', 'essentials-0'] },
  { id: 'parcel', category: 'daily', prompt: { en: 'You need to send a package. Which word helps you find the service?', ko: '물건을 보내야 해요. 어떤 단어를 찾으면 될까요?' }, correctCardId: 'daily-4', optionCardIds: ['daily-0', 'daily-4', 'daily-2'] },
  { id: 'discount', category: 'shopping', prompt: { en: 'You want to find a lower price. Which word signals a discount?', ko: '더 저렴한 상품을 찾고 있어요. 할인 표시는 어느 것일까요?' }, correctCardId: 'shopping-0', optionCardIds: ['shopping-2', 'shopping-0', 'shopping-4'] },
  { id: 'breakfast', category: 'stay', prompt: { en: 'At your hotel, which word tells you about breakfast?', ko: '숙소에서 아침 식사 안내를 찾으려면 어떤 단어를 볼까요?' }, correctCardId: 'stay-2', optionCardIds: ['stay-0', 'stay-3', 'stay-2'] },
  { id: 'emergency-exit', category: 'safety', prompt: { en: 'There is an emergency. Which sign marks the emergency exit?', ko: '긴급 상황이에요. 비상 출구를 가리키는 표지는 어느 것일까요?' }, correctCardId: 'safety-0', optionCardIds: ['safety-2', 'safety-0', 'safety-4'] },
];
