'use client';

import { notFound, useParams } from "next/navigation";
import { AppHeader } from "@/app/components/app-header";
import { ChapterList } from "@/app/components/chapter-list";
import { useDoc, useMemoFirebase } from "@/firebase";
import { doc } from 'firebase/firestore';
import { useFirestore } from "@/firebase";
import type { Book } from '@/types';
import { Skeleton } from "@/components/ui/skeleton";
import { BookInsights } from "@/app/components/book-insights";

export default function BookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const bookId = params.bookId as string;
  const firestore = useFirestore();

  const bookRef = useMemoFirebase(() => {
    if (!firestore || !bookId) return null;
    return doc(firestore, `books/${bookId}`);
  }, [firestore, bookId]);

  const { data: book, isLoading } = useDoc<Book>(bookRef);

  if (isLoading) {
    return (
        <div className="min-h-screen flex flex-col">
            <AppHeader />
            <div className="flex-1 flex">
                <aside className="w-80 border-r bg-card hidden md:block p-4">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2 mb-6" />
                    <div className="space-y-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <Skeleton key={i} className="h-8 w-full" />
                        ))}
                    </div>
                </aside>
                <main className="flex-1 bg-background p-8">
                    <Skeleton className="h-8 w-1/2 mb-8" />
                    <div className="space-y-4">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                </main>
            </div>
      </div>
    );
  }

  if (!book) {
    notFound();
  }

  if (book.status === 'processing') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <AppHeader />
        <main className="flex-1 flex flex-col items-center justify-center bg-background p-8">
            <h1 className="text-2xl font-bold mb-4">Book is processing...</h1>
            <p className="text-muted-foreground mb-8">Please wait while we analyze your book and generate chapters and quizzes.</p>
            <div className="w-full max-w-md">
                <Skeleton className="h-8 w-full" />
            </div>
        </main>
      </div>
    );
  }

  if (book.status === 'failed') {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <AppHeader />
            <main className="flex-1 flex flex-col items-center justify-center bg-background p-8">
                <h1 className="text-2xl font-bold mb-4 text-destructive">Book processing failed</h1>
                <p className="text-muted-foreground mb-8">There was an error processing your book. Please try uploading it again.</p>
                {book.error && <p className="text-sm text-red-500">{book.error}</p>}
            </main>
        </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="flex-1 flex">
        <aside className="w-80 border-r bg-card hidden md:block">
            <ChapterList book={book} />
            <BookInsights book={book} />
        </aside>
        <main className="flex-1 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
