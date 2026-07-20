export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface Deck {
  id: string;
  name: string;
  subject: string;
  cards: Flashcard[];
  createdAt: string;
  lastStudied: string | null;
  totalStudied: number;
  correctCount: number;
}

export interface DailyActivity {
  studied: number;
  correct: number;
}

export interface StreakData {
  current: number;
  best: number;
  lastActiveDate: string | null;
}

export interface CreditData {
  balance: number;
  history: CreditEntry[];
}

export interface CreditEntry {
  date: string;
  deckId: string;
  amount: number;
}

export interface UserSettings {
  userName: string;
  dailyGoal: number;
  reminderEnabled: boolean;
  reminderTime: string;
  notificationsEnabled: boolean;
}

export interface UserData {
  name: string;
  createdAt: string;
}

export type Subject =
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'Maths'
  | 'History'
  | 'Geography'
  | 'English'
  | 'Other';
