import { Platform } from 'react-native';
import type { Locale } from '../data/catalog';
import type { ReviewNotificationPort } from '../application/reviewReminder';

async function nativeNotifications() {
  if (Platform.OS === 'web') return null;
  return import('expo-notifications');
}

export function createExpoReviewNotificationPort(): ReviewNotificationPort {
  return {
    async requestPermission() {
      const notifications = await nativeNotifications();
      if (!notifications) return false;
      if (Platform.OS === 'android') {
        await notifications.setNotificationChannelAsync('signkorea-review', {
          name: 'SignKorea review',
          importance: notifications.AndroidImportance.DEFAULT,
        });
      }
      const existing = await notifications.getPermissionsAsync();
      if (existing.granted) return true;
      const requested = await notifications.requestPermissionsAsync();
      return requested.granted;
    },
    async replace(at: number | null, locale: Locale) {
      const notifications = await nativeNotifications();
      if (!notifications) return;
      const existing = await notifications.getAllScheduledNotificationsAsync();
      await Promise.all(existing
        .filter((request) => request.content.data?.signkoreaReview === true)
        .map((request) => notifications.cancelScheduledNotificationAsync(request.identifier)));
      if (at === null || at <= Date.now()) return;
      if (Platform.OS === 'android') {
        await notifications.setNotificationChannelAsync('signkorea-review', {
          name: 'SignKorea review',
          importance: notifications.AndroidImportance.DEFAULT,
        });
      }
      await notifications.scheduleNotificationAsync({
        content: {
          title: locale === 'ko' ? '오늘의 한국어 복습' : 'Time for your Korean review',
          body: locale === 'ko' ? '잠깐 시간을 내어 배운 단어를 다시 확인해 보세요.' : 'Take a moment to revisit the words you learned.',
          data: { signkoreaReview: true },
        },
        trigger: {
          type: notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(at),
          ...(Platform.OS === 'android' ? { channelId: 'signkorea-review' } : {}),
        },
      });
    },
  };
}
