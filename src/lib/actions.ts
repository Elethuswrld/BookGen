'use server';

import { generateChapterQuestions } from "@/ai/flows/generate-chapter-questions";
import { evaluateUserAnswers } from "@/ai/flows/evaluate-user-answers";
import { highlightRelatedText } from "@/ai/flows/highlight-related-text";
import { generateChapterSummary } from "@/ai/flows/generate-chapter-summary";
import { analyzeCharacter } from "@/ai/flows/analyze-character";
import { exploreThemes } from "@/ai/flows/explore-themes";

import type { Question, EvaluationResult, Chapter } from "@/types";
import { getFirebaseAdminServices } from '@/firebase/admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';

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

export async function uploadBookAction(formData: FormData, token: string) {
    const { auth, firestore, storage } = await getFirebaseAdminServices();

    if (!token) {
        throw new Error("Missing auth token.");
    }

    const decoded = await auth.verifyIdToken(token);
    const userId = decoded.uid;

    const userRef = firestore.collection('users').doc(userId);
    const userDoc = await userRef.get();
    let userData = userDoc.data();

    if (!userDoc.exists || !userData) {
        userData = {
            email: decoded.email,
            displayName: decoded.name,
            photoURL: decoded.picture,
            createdAt: Timestamp.now(),
            uploadCount: 0,
            lastUploadTimestamp: null,
            questionsGeneratedToday: 0,
            lastQuestionTimestamp: null,
            isPremium: false,
            xp: 0,
            rank: 'Beginner',
            dailyStreak: 0,
        };
        await userRef.set(userData);
    } else {
        const MAX_UPLOADS = 5;
        if (!userData.isPremium && userData.uploadCount >= MAX_UPLOADS) {
            throw new Error("You have reached your upload limit of 5 books. Please upgrade to premium for unlimited uploads.");
        }
    }

    const title = formData.get('title') as string;
    const author = formData.get('author') as string;
    const coverImage = formData.get('coverImage') as string;
    const genre = formData.get('genre') as string;
    const file = formData.get('bookFile') as File;

    if (!file) {
        throw new Error("Book file is required.");
    }

    const bookRef = firestore.collection('books').doc();
    const bookId = bookRef.id;

    const filePath = `uploads/${userId}/${bookId}/${file.name}`;
    const bucket = storage.bucket();
    await bucket.upload(file.path, {
        destination: filePath,
        metadata: {
            contentType: file.type,
            metadata: {
                firebaseStorageDownloadTokens: bookId,
            },
        },
    });

    await bookRef.set({
        title,
        author,
        coverImage,
        genre,
        uploader: userId,
        uploadDate: Timestamp.now(),
        status: 'processing',
        storagePath: filePath,
    });

    await userRef.update({
        uploadCount: FieldValue.increment(1),
        lastUploadTimestamp: Timestamp.now(),
    });

    return bookId;
}

export async function finishChapterAction(bookId: string, chapter: number, answers: string[], token: string) {
    const { auth, firestore } = await getFirebaseAdminServices();

    if (!token) {
        throw new Error("Missing auth token.");
    }

    const decoded = await auth.verifyIdToken(token);
    const userId = decoded.uid;

    const bookRef = firestore.collection('books').doc(bookId);
    const chapterRef = bookRef.collection('chapters').doc('all');
    const chapterDoc = await chapterRef.get();
    const chapterData = chapterDoc.data();

    if (!chapterData) {
        throw new Error("Chapter not found.");
    }

    const questions = chapterData.data[chapter - 1].questions;
    const evaluation = await evaluateAnswersAction(
        chapterData.data[chapter - 1].content,
        questions,
        answers
    );

    const score = evaluation.reduce((acc, result) => acc + (result.isCorrect ? 1 : 0), 0);
    const xpGained = score * 10;

    const userRef = firestore.collection('users').doc(userId);
    const userDoc = await userRef.get();
    const userData = userDoc.data() || {};

    const lastRead = userData.lastRead ? userData.lastRead.toDate() : null;
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    const dailyStreak = lastRead && now.getTime() - lastRead.getTime() < oneDay
        ? userData.dailyStreak + 1
        : 1;

    const newXp = userData.xp + xpGained;
    const newRank = newXp > 1000 ? 'Expert' : newXp > 500 ? 'Intermediate' : 'Beginner';

    await userRef.update({
        xp: newXp,
        rank: newRank,
        dailyStreak: dailyStreak,
        lastRead: Timestamp.now(),
    });

    const readRef = firestore.collection('reads').doc(`${userId}_${bookId}`);
    await readRef.set({
        userId,
        bookId,
        answers: FieldValue.arrayUnion(...answers.map((answer, i) => ({ chapter, question: i, answer }))),
        scores: { [chapter]: score },
    }, { merge: true });

    const progressRef = userRef.collection('progress').doc(bookId);
    await progressRef.set({
        currentChapter: chapter + 1,
        completedChapters: FieldValue.arrayUnion(chapter),
        lastRead: Timestamp.now(),
    }, { merge: true });

    return { score, xpGained };
}

async function getBookText(bookId: string): Promise<string> {
    const { firestore } = await getFirebaseAdminServices();
    const chapterRef = firestore.collection('books').doc(bookId).collection('chapters').doc('all');
    const chapterDoc = await chapterRef.get();
    const chapterData = chapterDoc.data() as { data: Chapter[] } | undefined;

    if (!chapterDoc.exists || !chapterData) {
        throw new Error('Chapters not found for this book.');
    }

    return chapterData.data.map(c => c.content).join('\n\n');
}

export async function generateSummaryAction(bookId: string, chapterId: number) {
    const { firestore } = await getFirebaseAdminServices();
    const chapterRef = firestore.collection('books').doc(bookId).collection('chapters').doc('all');
    const chapterDoc = await chapterRef.get();
    const chapterData = chapterDoc.data() as { data: Chapter[] } | undefined;
    if (!chapterDoc.exists || !chapterData) {
        throw new Error('Chapters not found for this book.');
    }
    const chapter = chapterData.data.find(c => c.id === chapterId);
    if (!chapter) {
        throw new Error('Chapter not found.');
    }

    const response = await generateChapterSummary({ chapterText: chapter.content });
    return response;
}

export async function analyzeCharacterAction(bookId: string, characterName: string) {
    const bookText = await getBookText(bookId);
    const response = await analyzeCharacter({ bookText, characterName });
    return response;
}

export async function exploreThemesAction(bookId: string) {
    const bookText = await getBookText(bookId);
    const response = await exploreThemes({ bookText });
    return response;
}
