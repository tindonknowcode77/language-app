import { offlineStorage } from '../../core/storage/offline.storage';
import { Locale } from '../../shared/i18n';
import { AuthUser, getApiBaseUrl } from '../auth';

export interface UserProfileStats {
  displayName: string;
  email: string;
  xp: number;
  streakCount: number;
  dailyGoalMinutes: number;
  completedLessonsCount: number;
  locale: Locale;
}

const LOCALE_KEY = 'preferred_locale';

export async function loadPreferredLocale(): Promise<Locale> {
  return (await offlineStorage.getItem<Locale>(LOCALE_KEY)) ?? 'vi';
}

export async function savePreferredLocale(locale: Locale): Promise<void> {
  await offlineStorage.setItem(LOCALE_KEY, locale);
}

export async function loadProfileStats(
  accessToken: string,
  user: AuthUser,
): Promise<UserProfileStats> {
  const locale = await loadPreferredLocale();
  const response = await fetch(`${getApiBaseUrl()}/progress/summary`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    return {
      displayName: user.displayName,
      email: user.email,
      xp: user.xp ?? 0,
      streakCount: user.streakCount ?? 0,
      dailyGoalMinutes: user.dailyGoalMinutes ?? 0,
      completedLessonsCount: 0,
      locale,
    };
  }

  const json = (await response.json()) as {
    data?: {
      xp?: number;
      streakCount?: number;
      dailyGoalMinutes?: number;
      completedLessonsCount?: number;
    };
  };

  return {
    displayName: user.displayName,
    email: user.email,
    xp: json.data?.xp ?? 0,
    streakCount: json.data?.streakCount ?? 0,
    dailyGoalMinutes: json.data?.dailyGoalMinutes ?? 0,
    completedLessonsCount: json.data?.completedLessonsCount ?? 0,
    locale,
  };
}
