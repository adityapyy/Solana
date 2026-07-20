import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  UserData,
  Deck,
  DailyActivity,
  StreakData,
  CreditData,
  UserSettings,
} from '../types/index';

// ── Storage Keys ────────────────────────────────────────────────────────────────

const KEYS = {
  USER: 'flaro_user',
  DECKS: 'flaro_decks',
  ACTIVITY: 'flaro_activity',
  STREAK: 'flaro_streak',
  CREDITS: 'flaro_credits',
  SETTINGS: 'flaro_settings',
  ONBOARDED: 'flaro_onboarded',
} as const;

// ── Date Helpers ────────────────────────────────────────────────────────────────

export function getTodayKey(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getYesterdayKey(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yyyy = yesterday.getFullYear();
  const mm = String(yesterday.getMonth() + 1).padStart(2, '0');
  const dd = String(yesterday.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getDayOfWeek(dateKey: string): string {
  const [yyyy, mm, dd] = dateKey.split('-').map(Number);
  const date = new Date(yyyy, mm - 1, dd);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[date.getDay()];
}

// ── Default Values ──────────────────────────────────────────────────────────────

function defaultStreak(): StreakData {
  return { current: 0, best: 0, lastActiveDate: null };
}

function defaultCredits(): CreditData {
  return { balance: 0, history: [] };
}

function defaultSettings(): UserSettings {
  return {
    userName: '',
    dailyGoal: 20,
    reminderEnabled: false,
    reminderTime: '09:00',
    notificationsEnabled: true,
  };
}

function defaultTodayActivity(): DailyActivity {
  return { studied: 0, correct: 0 };
}

// ── User ────────────────────────────────────────────────────────────────────────

export async function getUser(): Promise<UserData | null> {
  try {
    const json = await AsyncStorage.getItem(KEYS.USER);
    return json ? (JSON.parse(json) as UserData) : null;
  } catch (error) {
    console.error('getUser failed:', error);
    return null;
  }
}

export async function saveUser(data: UserData): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(data));
  } catch (error) {
    console.error('saveUser failed:', error);
  }
}

// ── Decks ───────────────────────────────────────────────────────────────────────

export async function getDecks(): Promise<Deck[]> {
  try {
    const json = await AsyncStorage.getItem(KEYS.DECKS);
    return json ? (JSON.parse(json) as Deck[]) : [];
  } catch (error) {
    console.error('getDecks failed:', error);
    return [];
  }
}

export async function saveDeck(deck: Deck): Promise<void> {
  try {
    const decks = await getDecks();
    decks.push(deck);
    await AsyncStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
  } catch (error) {
    console.error('saveDeck failed:', error);
  }
}

export async function updateDeck(
  id: string,
  updates: Partial<Deck>
): Promise<void> {
  try {
    const decks = await getDecks();
    const index = decks.findIndex((d) => d.id === id);
    if (index !== -1) {
      decks[index] = { ...decks[index], ...updates };
      await AsyncStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
    }
  } catch (error) {
    console.error('updateDeck failed:', error);
  }
}

export async function deleteDeck(id: string): Promise<void> {
  try {
    const decks = await getDecks();
    const filtered = decks.filter((d) => d.id !== id);
    await AsyncStorage.setItem(KEYS.DECKS, JSON.stringify(filtered));
  } catch (error) {
    console.error('deleteDeck failed:', error);
  }
}

export async function getDeckById(id: string): Promise<Deck | null> {
  try {
    const decks = await getDecks();
    return decks.find((d) => d.id === id) ?? null;
  } catch (error) {
    console.error('getDeckById failed:', error);
    return null;
  }
}

// ── Activity ────────────────────────────────────────────────────────────────────

export async function getActivity(): Promise<Record<string, DailyActivity>> {
  try {
    const json = await AsyncStorage.getItem(KEYS.ACTIVITY);
    return json
      ? (JSON.parse(json) as Record<string, DailyActivity>)
      : {};
  } catch (error) {
    console.error('getActivity failed:', error);
    return {};
  }
}

export async function getTodayActivity(): Promise<DailyActivity> {
  try {
    const activity = await getActivity();
    return activity[getTodayKey()] ?? defaultTodayActivity();
  } catch (error) {
    console.error('getTodayActivity failed:', error);
    return defaultTodayActivity();
  }
}

export async function recordStudy(
  cardsStudied: number,
  correctCount: number
): Promise<void> {
  try {
    const activity = await getActivity();
    const todayKey = getTodayKey();

    const existing = activity[todayKey] ?? defaultTodayActivity();
    activity[todayKey] = {
      studied: existing.studied + cardsStudied,
      correct: existing.correct + correctCount,
    };

    await AsyncStorage.setItem(KEYS.ACTIVITY, JSON.stringify(activity));

    // Automatically update streak
    await updateStreak();
  } catch (error) {
    console.error('recordStudy failed:', error);
  }
}

export async function getWeeklyActivity(): Promise<
  { day: string; studied: number; correct: number }[]
> {
  try {
    const activity = await getActivity();
    const result: { day: string; studied: number; correct: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      const key = `${yyyy}-${mm}-${dd}`;

      const dayData = activity[key] ?? defaultTodayActivity();
      result.push({
        day: getDayOfWeek(key),
        studied: dayData.studied,
        correct: dayData.correct,
      });
    }

    return result;
  } catch (error) {
    console.error('getWeeklyActivity failed:', error);
    return [];
  }
}

// ── Streak ──────────────────────────────────────────────────────────────────────

export async function getStreak(): Promise<StreakData> {
  try {
    const json = await AsyncStorage.getItem(KEYS.STREAK);
    return json ? (JSON.parse(json) as StreakData) : defaultStreak();
  } catch (error) {
    console.error('getStreak failed:', error);
    return defaultStreak();
  }
}

export async function updateStreak(): Promise<void> {
  try {
    const streak = await getStreak();
    const todayKey = getTodayKey();

    // Already active today — no change needed
    if (streak.lastActiveDate === todayKey) {
      return;
    }

    const yesterdayKey = getYesterdayKey();

    if (streak.lastActiveDate === yesterdayKey) {
      // Consecutive day — increment current streak
      streak.current += 1;
    } else if (streak.lastActiveDate === null) {
      // First ever activity
      streak.current = 1;
    } else {
      // Streak broken — reset to 1
      streak.current = 1;
    }

    // Update best streak
    if (streak.current > streak.best) {
      streak.best = streak.current;
    }

    streak.lastActiveDate = todayKey;

    await AsyncStorage.setItem(KEYS.STREAK, JSON.stringify(streak));
  } catch (error) {
    console.error('updateStreak failed:', error);
  }
}

// ── Credits ─────────────────────────────────────────────────────────────────────

export async function getCredits(): Promise<CreditData> {
  try {
    const json = await AsyncStorage.getItem(KEYS.CREDITS);
    return json ? (JSON.parse(json) as CreditData) : defaultCredits();
  } catch (error) {
    console.error('getCredits failed:', error);
    return defaultCredits();
  }
}

export async function addCredits(
  amount: number,
  deckId: string
): Promise<void> {
  try {
    const credits = await getCredits();
    credits.balance += amount;
    credits.history.push({
      date: getTodayKey(),
      deckId,
      amount,
    });
    await AsyncStorage.setItem(KEYS.CREDITS, JSON.stringify(credits));
  } catch (error) {
    console.error('addCredits failed:', error);
  }
}

export async function deductCredits(amount: number): Promise<void> {
  try {
    const credits = await getCredits();
    credits.balance = Math.max(0, credits.balance - amount);
    await AsyncStorage.setItem(KEYS.CREDITS, JSON.stringify(credits));
  } catch (error) {
    console.error('deductCredits failed:', error);
  }
}

// ── Settings ────────────────────────────────────────────────────────────────────

export async function getSettings(): Promise<UserSettings> {
  try {
    const json = await AsyncStorage.getItem(KEYS.SETTINGS);
    return json
      ? (JSON.parse(json) as UserSettings)
      : defaultSettings();
  } catch (error) {
    console.error('getSettings failed:', error);
    return defaultSettings();
  }
}

export async function saveSettings(
  settings: Partial<UserSettings>
): Promise<void> {
  try {
    const existing = await getSettings();
    const merged = { ...existing, ...settings };
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(merged));
  } catch (error) {
    console.error('saveSettings failed:', error);
  }
}

// ── Onboarding ──────────────────────────────────────────────────────────────────

export async function isOnboarded(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(KEYS.ONBOARDED);
    return value === 'true';
  } catch (error) {
    console.error('isOnboarded failed:', error);
    return false;
  }
}

export async function setOnboarded(value: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.ONBOARDED, String(value));
  } catch (error) {
    console.error('setOnboarded failed:', error);
  }
}

// Export keys for use elsewhere
export { KEYS };
