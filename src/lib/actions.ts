'use server';

import { generateChapterQuestions } from "@/ai/flows/generate-chapter-questions";
import { evaluateUserAnswers } from "@/ai/flows/evaluate-user-answers";
import { highlightRelatedText } from "@/ai/flows/highlight-related-text";
import { splitTextIntoChapters } from "@/ai/flows/split-text-into-chapters";
import { generateChapterSummary } from "@/ai/flows/generate-chapter-summary";
import { analyzeCharacter } from "@/ai/flows/analyze-character";
import { exploreThemes } from "@/ai/flows/explore-themes";
import mammoth from 'mammoth';
import * as pdf from 'pdf-parse';

import type { Question, EvaluationResult, Book } from "@/types";
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { getAuth } from 'firebase/auth';

// This function will be called within each action to get the necessary services.
function getFirebaseServices() {
    return initializeFirebase();
}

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
    genre: string;
    bookText: string;
}

export async function uploadBookAction(payload: UploadBookPayload | FormData) {
    const { auth, firestore } = getFirebaseServices();
    const userId = auth.currentUser?.uid;
    if (!userId) {
        throw new Error("You must be logged in to upload a book.");
    }

    let title: string;
    let author: string;
    let coverImage: string;
    let genre: string;
    let bookText: string;

    if (payload instanceof FormData) {
        title = payload.get('title') as string;
        author = payload.get('author') as string;
        coverImage = payload.get('coverImage') as string;
        genre = payload.get('genre') as string;
        const bookFile = payload.get('bookFile') as File;

        if (!bookFile) {
            throw new Error("File not found.");
        }

        const fileBuffer = Buffer.from(await bookFile.arrayBuffer());

        if (bookFile.type === 'application/pdf') {
            const data = await pdf(fileBuffer);
            bookText = data.text;
        } else if (bookFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const result = await mammoth.extractRawText({ buffer: fileBuffer });
            bookText = result.value;
        } else if (bookFile.type === 'text/plain') {
            bookText = fileBuffer.toString('utf-8');
        } else {
            // Fallback for other doc types like .doc
            try {
                const result = await mammoth.extractRawText({ buffer: fileBuffer });
                bookText = result.value;
            } catch (e) {
                throw new Error("Unsupported file type. Please upload a .txt, .doc, or .pdf file.");
            }
        }
    } else {
        title = payload.title;
        author = payload.author;
        coverImage = payload.coverImage;
        genre = payload.genre;
        bookText = payload.bookText;
    }
    
    // 1. Split text into chapters using AI
    const { chapters } = await splitTextIntoChapters({ bookText });

    if (!chapters || chapters.length === 0) {
        throw new Error("AI failed to split the book into chapters.");
    }

    // 2. Prepare the book data for Firestore
    const newBook: Omit<Book, 'id'> = {
        title: title,
        author: author,
        coverImage: coverImage,
        genre: genre,
        chapters: chapters.map(c => ({...c, content: c.content || ''})),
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
