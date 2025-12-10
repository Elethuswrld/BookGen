'use server';

import { generateChapterQuestions } from "@/ai/flows/generate-chapter-questions";
import { evaluateUserAnswers } from "@/ai/flows/evaluate-user-answers";
import { highlightRelatedText } from "@/ai/flows/highlight-related-text";
import { generateChapterSummary } from "@/ai/flows/generate-chapter-summary";
import { analyzeCharacter } from "@/ai/flows/analyze-character";
import { exploreThemes } from "@/ai/flows/explore-themes";
import * as mammoth from 'mammoth';
import pdf from 'pdf-parse';

import type { Question, EvaluationResult, Book } from "@/types";
import { getFirebaseAdminServices } from '@/firebase/admin';
import { Timestamp } from 'firebase-admin/firestore';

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

async function getFileText(file: {
    filepath: string;
    originalFilename: string | null;
    mimetype: string | null;
}) {
    const fs = require('fs').promises;
    const fileBuffer = await fs.readFile(file.filepath);

    if (file.mimetype === 'application/pdf') {
        const data = await pdf(fileBuffer);
        return data.text;
    } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const result = await mammoth.extractRawText({ buffer: fileBuffer });
        return result.value;
    } else if (file.mimetype === 'text/plain') {
        return fileBuffer.toString('utf-8');
    } else {
        try {
            const result = await mammoth.extractRawText({ buffer: fileBuffer });
            return result.value;
        } catch (e) {
            throw new Error("Unsupported file type. Please upload a .txt, .docx, or .pdf file.");
        }
    }
}

export async function uploadBookAction(formData: FormData, token: string) {
    const { auth, firestore } = await getFirebaseAdminServices();

    if (!token) {
        throw new Error("Missing auth token.");
    }
    
    // Verify the auth token using Firebase Admin
    const decoded = await auth.verifyIdToken(token);
    const userId = decoded.uid;
    
    const title = formData.get('title') as string;
    const author = formData.get('author') as string;
    const coverImage = formData.get('coverImage') as string;
    const genre = formData.get('genre') as string;
    const file = formData.get('bookFile') as File;

    if (!file) {
        throw new Error("Book file is required.");
    }

    const tempFilePath = `/tmp/${file.name}`;
    const fs = require('fs').promises;
    await fs.writeFile(tempFilePath, Buffer.from(await file.arrayBuffer()));

    const bookText = await getFileText({
        filepath: tempFilePath,
        originalFilename: file.name,
        mimetype: file.type,
    });
    
    await fs.unlink(tempFilePath);

    if (!bookText) {
        throw new Error("Could not extract text from the file.");
    }

    const chapters = [{
      id: 1,
      title: "Full Text",
      content: bookText,
    }];

    const newBook: Omit<Book, 'id' | 'uploadDate'> & { uploadDate: Timestamp } = {
        title: title,
        author: author,
        coverImage: coverImage,
        genre: genre,
        chapters: chapters,
        userId: userId,
        uploadDate: Timestamp.now(),
    };

    const userBooksCollection = firestore.collection(`users/${userId}/books`);
    const docRef = await userBooksCollection.add(newBook);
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
