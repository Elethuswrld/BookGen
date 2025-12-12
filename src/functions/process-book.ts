import * as functions from 'firebase-functions';
import { getFirebaseAdminServices } from '../firebase/admin';
import { splitTextIntoChapters } from '../ai/flows/split-text-into-chapters';
import { generateChapterQuestions } from '../ai/flows/generate-chapter-questions';
import * as mammoth from 'mammoth';
import pdf from 'pdf-parse';

async function getFileText(fileBuffer: Buffer, contentType: string): Promise<string> {
    if (contentType === 'application/pdf') {
        const data = await pdf(fileBuffer);
        return data.text;
    } else if (contentType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || contentType === 'application/msword') {
        const result = await mammoth.extractRawText({ buffer: fileBuffer });
        return result.value;
    } else if (contentType === 'text/plain') {
        return fileBuffer.toString('utf-8');
    } else {
        throw new Error(`Unsupported content type: ${contentType}`);
    }
}

export const processBook = functions.storage.object().onFinalize(async (object) => {
    const { firestore, storage } = await getFirebaseAdminServices();

    const filePath = object.name;
    const contentType = object.contentType || ''
    const bucket = storage.bucket(object.bucket);
    const file = bucket.file(filePath);

    if (!filePath.startsWith('uploads/')) {
        console.log('Not a book upload.');
        return null;
    }

    const pathParts = filePath.split('/');
    const bookId = pathParts[2];

    const bookRef = firestore.collection('books').doc(bookId);

    try {
        const [fileBuffer] = await file.download();
        const bookText = await getFileText(fileBuffer, contentType);

        const { chapters } = await splitTextIntoChapters({ bookText });
        if (!chapters || chapters.length === 0) {
            throw new Error("AI failed to split the book into chapters.");
        }

        const chaptersWithQuestions = [];
        for (const chapter of chapters) {
            const { questions } = await generateChapterQuestions({ chapterText: chapter.content });
            chaptersWithQuestions.push({ ...chapter, questions });
        }

        await bookRef.collection('chapters').doc('all').set({ data: chaptersWithQuestions });
        await bookRef.update({ status: 'processed' });

        console.log(`Successfully processed book ${bookId}`);
        return null;
    } catch (error) {
        console.error(`Failed to process book ${bookId}:`, error);
        await bookRef.update({ status: 'failed', error: (error as Error).message });
        return null;
    }
});
