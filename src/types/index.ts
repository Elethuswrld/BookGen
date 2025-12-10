import { Timestamp } from "firebase/firestore";

export interface Book {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  chapters: Chapter[];
  userId: string;
  uploadDate: Timestamp;
  genre: string;
}

export interface Chapter {
  id: number;
  title: string;
  content: string;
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

export interface UserProgress {
  id: string;
  userId: string;
  bookId: string;
  lastChapterCompleted: number;
  quizScores: number[];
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
