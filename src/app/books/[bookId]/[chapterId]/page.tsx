'use client';

import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, BrainCircuit } from "lucide-react";
import { useUser, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from 'firebase/firestore';
import { useFirestore } from "@/firebase";
import type { Book, Chapter } from '@/types';
import { Skeleton } from "@/components/ui/skeleton";


function getChapter(book: Book | null, chapterId: number) {
    if (!book) return null;
    const chapter = book.chapters.find((c) => c.id === chapterId);
    if (!chapter) return null;
    return chapter;
}

export default function ChapterPage() {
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
             <Skeleton className="h-10 w-3/4 mb-8" />
             <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <br/>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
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

  const prevChapter = book.chapters.find((c) => c.id === chapter.id - 1);
  const nextChapter = book.chapters.find((c) => c.id === chapter.id + 1);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <article className="prose dark:prose-invert lg:prose-xl max-w-none prose-h1:font-headline">
        <h1 className="mb-8">{chapter.title}</h1>
        <div
          className="space-y-6"
          dangerouslySetInnerHTML={{
            __html: chapter.content.replace(/\n/g, "<br />"),
          }}
        />
      </article>

      <div className="mt-16 flex flex-col items-center gap-6">
        <Link href={`/books/${book.id}/${chapter.id}/quiz`}>
          <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/80">
            <BrainCircuit className="mr-2 h-5 w-5" />
            Test Your Knowledge
          </Button>
        </Link>
        <div className="flex justify-between w-full max-w-sm">
          {prevChapter ? (
            <Link href={`/books/${book.id}/${prevChapter.id}`}>
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" /> Prev Chapter
              </Button>
            </Link>
          ) : <div />}
          {nextChapter ? (
            <Link href={`/books/${book.id}/${nextChapter.id}`}>
              <Button variant="outline">
                Next Chapter <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          ) : <div />}
        </div>
      </div>
    </div>
  );
}
