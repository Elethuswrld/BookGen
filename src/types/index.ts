import { Timestamp } from "firebase/firestore";

export interface Book {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  uploader: string;
  uploadDate: Timestamp;
  genre: string;
  status: 'processing' | 'processed' | 'failed';
  storagePath: string;
  error?: string;
}

export interface Chapter {
  id: number;
  title: string;
  content: string;
  questions: Question[];
}

export interface Question {
  question: string;
  answer: string;
  explanation: string;
  relatedContext: string;
}

export interface EvaluationResult {
  question: string;
  correctAnswer: string;
  userAnswer: string;
  isCorrect: boolean;
  feedback: string;
  relatedContext: string;
}

export interface UserProfile {
    id: string;
    email: string;
    displayName: string;
    photoURL: string;
    createdAt: Timestamp;
    uploadCount: number;
    lastUploadTimestamp: Timestamp | null;
    questionsGeneratedToday: number;
    lastQuestionTimestamp: Timestamp | null;
    isPremium: boolean;
    xp: number;
    rank: string;
    dailyStreak: number;
    lastRead: Timestamp | null;
}

export interface Read {
    id: string;
    userId: string;
    bookId: string;
    answers: { chapter: number; question: number; answer: string; }[];
    scores: { [key: number]: number };
}

export interface Progress {
    id: string;
    currentChapter: number;
    completedChapters: number[];
    lastRead: Timestamp;
}

export interface ChapterSummary {
    id: string;
    summaryText: string;
    chapterId: number;
    bookId: string;
    userId: string;
}

export interface CharacterAnalysis {
    id: string;
    characterName: string;
    analysisText: string;
    bookId: string;
    userId: string;
}

export interface Theme {
    id: string;
    themeName: string;
    description: string;
    bookId: string;
    userId: string;
}
