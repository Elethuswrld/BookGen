'use server';

import { generateChapterQuestions } from "@/ai/flows/generate-chapter-questions";
import { evaluateUserAnswers } from "@/ai/flows/evaluate-user-answers";
import { highlightRelatedText } from "@/ai/flows/highlight-related-text";
import { splitTextIntoChapters } from "@/ai/flows/split-text-into-chapters";
import type { Question, EvaluationResult, Chapter } from "@/types";
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { initializeFirebase } from '@/firebase';

// Initialize Firebase Admin for server-side operations
// Note: In a real app, you'd initialize this once.
const { firestore, auth: serverAuth } = initializeFirebase();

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

export async function uploadBookAction(payload: UploadBookPayload) {
    // This is a server action, so we need to get the current user differently
    // For now, we'll assume a user is logged in. In a real app, you'd get this from the session.
    // The user ID 'user-placeholder' is used here. This should be replaced with
    // the actual authenticated user's ID.
    const { getAuth } = await import('firebase/auth');
    const { initializeFirebase } = await import('@/firebase/config');
    
    // THIS IS A WORKAROUND FOR NEXTJS/GENKIT/FIREBASE SDK ISSUE
    // In a server action the auth().currentUser is null.
    // we need to find another way to get the user
    const userId = "user-placeholder";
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
    await addDoc(userBooksCollection, newBook);
}
