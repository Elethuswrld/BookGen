import { Timestamp } from "firebase/firestore";

export interface Book {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  chapters: Chapter[];
  userId: string;
  uploadDate: Timestamp;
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
