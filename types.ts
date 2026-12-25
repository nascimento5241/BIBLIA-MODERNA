
export interface Book {
  name: string;
  chapters: number;
  testament: 'old' | 'new';
  imageUrl: string;
}

export interface Verse {
  verse: number;
  text: string;
}

export interface FavoriteVerse extends Verse {
  bookName: string;
  chapter: number;
}

// Generic interface for any user-customized content stored in localStorage.
export interface CustomContentEntry {
  key: string;
  value: string;
}

export interface Sketch {
  id: string;
  title: string;
  content: string;
  createdAt: string; // ISO string
}

export interface ExportData {
  favorites: FavoriteVerse[];
  customContent: CustomContentEntry[];
  sketches: Sketch[];
  badges: Badge[];
}

export interface ReadingPlanDay {
  day: number;
  reading: string;
}

export interface Devotional {
  title: string;
  reference: string;
  verseText: string;
  reflection: string;
  prayer: string;
}

export interface BiblicalCharacter {
  id: string;
  name: string;
  role: string;
  description: string;
  imageUrl: string;
  systemPrompt: string;
  greeting: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'character';
  content: string;
  timestamp: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string; // Emoji character
  earnedAt: string; // ISO Date
}

export interface MapLocationInfo {
  name: string;
  description: string;
  mapUrl: string;
  sources: { title: string; uri: string }[];
}
