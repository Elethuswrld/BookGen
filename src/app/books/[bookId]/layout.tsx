'use client';

import { notFound, useParams } from "next/navigation";
import { AppHeader } from "@/app/components/app-header";
import { ChapterList } from "@/app/components/chapter-list";
import { useUser, useDoc, useMemoFirebase } from "@/firebase";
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
  const { user } = useUser();
  const firestore = useFirestore();

  const bookRef = useMemoFirebase(() => {
    if (!user || !firestore || !bookId) return null;
    return doc(firestore, `users/${user.uid}/books/${bookId}`);
  }, [firestore, user, bookId]);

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
