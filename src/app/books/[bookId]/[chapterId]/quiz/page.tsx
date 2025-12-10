'use client';
import { notFound, useParams } from 'next/navigation';
import { QuizFlow } from "@/app/components/quiz-flow";
import { useUser, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from 'firebase/firestore';
import { useFirestore } from "@/firebase";
import type { Book, Chapter } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

function getChapter(book: Book | null, chapterId: number): Chapter | null {
    if (!book) return null;
    return book.chapters.find((c) => c.id === chapterId) || null;
}

export default function QuizPage() {
  const params = useParams();
  const bookId = params.bookId as string;
  const chapterId = Number(params.chapterId);
  const { user } = useUser();
  const firestore = useFirestore();

  const bookRef = useMemoFirebase(() => {
    if (!user || !firestore || !bookId) return null;
    return doc(firestore, `users/${user.uid}/books/${bookId}`);
  }, [firestore, user, bookId]);

  const { data: book, isLoading } = useDoc<Book>(bookRef);

  if (isLoading) {
      return (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="text-center mb-8">
                  <Skeleton className="h-8 w-1/2 mx-auto mb-2" />
                  <Skeleton className="h-4 w-1/3 mx-auto" />
              </div>
              <div className="text-center">
                <Skeleton className="h-12 w-32 mx-auto" />
              </div>
          </div>
      )
  }

  if (!book) {
    notFound();
  }

  const chapter = getChapter(book, chapterId);

  if (!chapter) {
    notFound();
  }


  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold font-headline">Quiz for {chapter.title}</h1>
        <p className="text-muted-foreground">Test your knowledge of what you've just read.</p>
      </div>
      <QuizFlow chapter={chapter} bookId={book.id} />
    </div>
  );
}
