'use client';

import { BookCard } from "@/app/components/book-card";
import { AppHeader } from "@/app/components/app-header";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { useCollection, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { Book } from '@/types';
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

function BookGrid({ books, isLoading }: { books: Book[] | null, isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (!books || books.length === 0) {
    return (
      <div className="text-center py-20 border-2 border-dashed rounded-lg">
        <h2 className="text-xl font-semibold text-muted-foreground">Your library is empty.</h2>
        <p className="text-muted-foreground mt-2">Upload a book to get started.</p>
        <Link href="/upload" className="mt-4 inline-block">
            <Button>
                <Upload className="mr-2 h-4 w-4" />
                Upload Your First Book
            </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}


export default function LibraryPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const booksQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/books`),
      orderBy('uploadDate', 'desc')
    );
  }, [firestore, user]);

  const { data: books, isLoading: areBooksLoading } = useCollection<Book>(booksQuery);

  return (
    <>
      <AppHeader />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold font-headline">My Library</h1>
          <Link href="/upload">
            <Button variant="outline" disabled={isUserLoading || !user}>
              <Upload className="mr-2 h-4 w-4" />
              Upload Book
            </Button>
          </Link>
        </div>
        
        <BookGrid books={books} isLoading={isUserLoading || areBooksLoading} />

      </main>
    </>
  );
}
