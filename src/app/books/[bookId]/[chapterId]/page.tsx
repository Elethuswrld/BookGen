'use client';

import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, BrainCircuit, NotebookText } from "lucide-react";
import { useUser, useDoc, useMemoFirebase, useCollection, setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase";
import { doc, query, where, collection, limit } from 'firebase/firestore';
import { useFirestore } from "@/firebase";
import type { Book, Chapter, ChapterSummary, UserProgress } from '@/types';
import { Skeleton } from "@/components/ui/skeleton";
import { generateSummaryAction } from "@/lib/actions";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function getChapter(book: Book | null, chapterId: number) {
    if (!book) return null;
    const chapter = book.chapters.find((c) => c.id === chapterId);
    if (!chapter) return null;
    return chapter;
}

function ChapterSummaryDisplay({ summary }: { summary: ChapterSummary | null }) {
  if (!summary) return null;

  return (
    <Card className="mt-8 bg-primary/10 border-primary/30">
      <CardHeader>
        <CardTitle className="font-headline text-xl flex items-center gap-2">
          <NotebookText className="h-5 w-5" />
          Chapter Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-primary-foreground/80">{summary.summary}</p>
      </CardContent>
    </Card>
  )
}

export default function ChapterPage() {
  const params = useParams();
  const bookId = params.bookId as string;
  const chapterId = Number(params.chapterId);

  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  const bookRef = useMemoFirebase(() => {
    if (!user || !firestore || !bookId) return null;
    return doc(firestore, `users/${user.uid}/books/${bookId}`);
  }, [firestore, user, bookId]);

  const summaryRef = useMemoFirebase(() => {
    if (!user || !firestore || !bookId || !chapterId) return null;
    return doc(firestore, `users/${user.uid}/books/${bookId}/chapters/${chapterId}/summary`);
  }, [firestore, user, bookId, chapterId]);
  
  const progressQuery = useMemoFirebase(() => {
    if (!user || !firestore || !bookId) return null;
    return query(
        collection(firestore, `users/${user.uid}/progress`),
        where('bookId', '==', bookId),
        limit(1)
    );
  }, [firestore, user, bookId]);


  const { data: book, isLoading: isBookLoading } = useDoc<Book>(bookRef);
  const { data: summary, isLoading: isSummaryLoading } = useDoc<ChapterSummary>(summaryRef);
  const { data: progressData, isLoading: isProgressLoading } = useCollection<UserProgress>(progressQuery);

  const isLoading = isBookLoading || isSummaryLoading || isProgressLoading;

  useEffect(() => {
    if (!user || !firestore || isProgressLoading || !bookId || !chapterId || !progressData) {
      return;
    }

    const updateProgress = () => {
      if (progressData && progressData.length > 0) {
        // Update existing progress if the chapter is different
        if (progressData[0].lastChapterCompleted !== chapterId) {
            const progressDocRef = doc(firestore, `users/${user.uid}/progress`, progressData[0].id);
            setDocumentNonBlocking(progressDocRef, { lastChapterCompleted: chapterId }, { merge: true });
        }
      } else {
        // Create new progress doc
        const newProgress: Omit<UserProgress, 'id'> = {
            userId: user.uid,
            bookId: bookId,
            lastChapterCompleted: chapterId,
            quizScores: []
          };
        const progressColRef = collection(firestore, `users/${user.uid}/progress`);
        addDocumentNonBlocking(progressColRef, newProgress);
      }
    };
    
    updateProgress();

  }, [user, firestore, isProgressLoading, bookId, chapterId, progressData]);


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

  const handleGenerateSummary = async () => {
    if (!chapter || !summaryRef || !user) return;
    setIsGeneratingSummary(true);
    try {
      const { summary: summaryText } = await generateSummaryAction(chapter.content);
      const summaryData: Omit<ChapterSummary, 'id'> = {
        summary: summaryText,
        chapterId: chapter.id,
        bookId: book.id,
        userId: user.uid,
      };
      setDocumentNonBlocking(summaryRef, summaryData, { merge: true });
      toast({
        title: "Summary Generated!",
        description: "The AI-powered summary for this chapter is ready.",
      });
    } catch (error) {
      console.error("Failed to generate summary:", error);
      toast({
        title: "Error",
        description: "Could not generate a summary. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const prevChapter = book.chapters.find((c) => c.id === chapter.id - 1);
  const nextChapter = book.chapters.find((c) => c.id === chapter.id + 1);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <article className="prose dark:prose-invert lg:prose-xl max-w-none prose-h1:font-headline">
        <h1 className="mb-8">{chapter.title}</h1>
        <div
          className="space-y-6 whitespace-pre-wrap"
        >
          {chapter.content}
        </div>
      </article>

      {summary && <ChapterSummaryDisplay summary={summary} />}

      <div className="mt-16 flex flex-col items-center gap-6">
        <div className="flex gap-4">
          {!summary && (
              <Button
                size="lg"
                variant="outline"
                onClick={handleGenerateSummary}
                disabled={isGeneratingSummary}
              >
                {isGeneratingSummary ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <NotebookText className="mr-2 h-5 w-5" />
                )}
                {isGeneratingSummary ? "Generating..." : "Generate Summary"}
              </Button>
          )}
          <Link href={`/books/${book.id}/${chapter.id}/quiz`}>
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/80">
              <BrainCircuit className="mr-2 h-5 w-5" />
              Test Your Knowledge
            </Button>
          </Link>
        </div>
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
