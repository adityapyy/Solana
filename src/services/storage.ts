import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ONBOARDED: 'flaro_onboarded',
  USER_DATA: 'flaro_user_data',
  USER_SETTINGS: 'flaro_user_settings',
  DECKS: 'flaro_decks',
  STREAK: 'flaro_streak',
  CREDITS: 'flaro_credits',
  DAILY_ACTIVITY: 'flaro_daily_activity',
};

// ── Generic helpers ──────────────────────────────────────────────────────────

export async function getItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // silently fail — storage is best-effort on this layer
  }
}

export async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // silently fail
  }
}

// ── Onboarding ───────────────────────────────────────────────────────────────

export async function isOnboarded(): Promise<boolean> {
  const value = await getItem<boolean>(KEYS.ONBOARDED);
  return value === true;
}

export async function setOnboarded(): Promise<void> {
  await setItem(KEYS.ONBOARDED, true);
}

// Export keys for use elsewhere
export { KEYS };
