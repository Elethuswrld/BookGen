'use server';

import { generateChapterQuestions } from "@/ai/flows/generate-chapter-questions";
import { evaluateUserAnswers } from "@/ai/flows/evaluate-user-answers";
import { highlightRelatedText } from "@/ai/flows/highlight-related-text";
import { splitTextIntoChapters } from "@/ai/flows/split-text-into-chapters";
import { generateChapterSummary } from "@/ai/flows/generate-chapter-summary";
import { analyzeCharacter } from "@/ai/flows/analyze-character";
import { exploreThemes } from "@/ai/flows/explore-themes";

import type { Question, EvaluationResult } from "@/types";
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';

// Initialize Firebase Admin for server-side operations
// Note: In a real app, you'd initialize this once.
const { firestore } = initializeFirebase();

export async function generateQuestionsAction(
  chapterText: string
): Promise<Question[]> {
  const response = await generateChapterQuestions({ chapterText });
  return response.questions;
}

export async function evaluateAnswersAction(
  chapterText: string,
  questions: Question[],
  userAnswers: string[]
): Promise<EvaluationResult[]> {
  const response = await evaluateUserAnswers({
    chapterText,
    questions: questions.map((q) => ({
      question: q.question,
      correctAnswer: q.answer,
    })),
    userAnswers,
  });
  return response;
}

export async function highlightTextAction(
  chapterText: string,
  question: string
): Promise<string> {
  const response = await highlightRelatedText({ chapterText, question });
  return response.highlightedText;
}


interface UploadBookPayload {
    title: string;
    author: string;
    coverImage: string;
    bookText: string;
}

export async function uploadBookAction(userId: string, payload: UploadBookPayload) {
    if (!userId) {
        throw new Error("You must be logged in to upload a book.");
    }
    
    // 1. Split text into chapters using AI
    const { chapters } = await splitTextIntoChapters({ bookText: payload.bookText });

    if (!chapters || chapters.length === 0) {
        throw new Error("AI failed to split the book into chapters.");
    }

    // 2. Prepare the book data for Firestore
    const newBook = {
        title: payload.title,
        author: payload.author,
        coverImage: payload.coverImage,
        chapters: chapters,
        userId: userId,
        uploadDate: serverTimestamp(),
    };

    // 3. Save the book to Firestore
    const userBooksCollection = collection(firestore, `users/${userId}/books`);
    const docRef = await addDoc(userBooksCollection, newBook);
    return docRef.id;
}

export async function generateSummaryAction(chapterText: string) {
    const response = await generateChapterSummary({ chapterText });
    return response;
}

export async function analyzeCharacterAction(bookText: string, characterName: string) {
    const response = await analyzeCharacter({ bookText, characterName });
    return response;
}

export async function exploreThemesAction(bookText: string) {
    const response = await exploreThemes({ bookText });
    return response;
}
