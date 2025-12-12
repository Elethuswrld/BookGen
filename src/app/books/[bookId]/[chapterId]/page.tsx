'use client';

import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, BrainCircuit, NotebookText } from "lucide-react";
import { useUser, useDoc, useMemoFirebase, setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase";
import { doc, collection, getDoc } from 'firebase/firestore';
import { useFirestore } from "@/firebase";
import type { Book, Chapter, ChapterSummary, Progress } from '@/types';
import { Skeleton } from "@/components/ui/skeleton";
import { generateSummaryAction } from "@/lib/actions";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
        <p className="text-primary-foreground/80">{summary.summaryText}</p>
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
  const [chapter, setChapter] = useState<Chapter | null>(null);

  const bookRef = useMemoFirebase(() => {
    if (!firestore || !bookId) return null;
    return doc(firestore, `books/${bookId}`);
  }, [firestore, bookId]);
  
  const chaptersRef = useMemoFirebase(() => {
    if (!firestore || !bookId) return null;
    return doc(firestore, `books/${bookId}/chapters/all`);
  }, [firestore, bookId]);

  const summaryRef = useMemoFirebase(() => {
    if (!firestore || !bookId) return null;
    return doc(firestore, `books/${bookId}/summaries/${chapterId}`);
  }, [firestore, bookId, chapterId]);
  
  const progressRef = useMemoFirebase(() => {
    if (!user || !firestore || !bookId) return null;
    return doc(firestore, `users/${user.uid}/progress/${bookId}`);
  }, [firestore, user, bookId]);


  const { data: book, isLoading: isBookLoading } = useDoc<Book>(bookRef);
  const { data: summary, isLoading: isSummaryLoading } = useDoc<ChapterSummary>(summaryRef);
  const { data: progress, isLoading: isProgressLoading } = useDoc<Progress>(progressRef);

  useEffect(() => {
    const fetchChapter = async () => {
      if (!chaptersRef) return;
      const chapterDoc = await getDoc(chaptersRef);
      const chapterData = chapterDoc.data() as { data: Chapter[] } | undefined;
      if (chapterData) {
        const foundChapter = chapterData.data.find(c => c.id === chapterId);
        setChapter(foundChapter || null);
      }
    };
    fetchChapter();
  }, [chaptersRef, chapterId]);

  useEffect(() => {
    if (!user || !firestore || isProgressLoading || !bookId || !chapterId) {
      return;
    }

    const updateProgress = () => {
        const newProgressData: Partial<Progress> = {
            currentChapter: chapterId,
            lastRead: new Date(),
        };
        setDocumentNonBlocking(progressRef, newProgressData, { merge: true });
    };
    
    updateProgress();

  }, [user, firestore, isProgressLoading, bookId, chapterId, progressRef]);

  const isLoading = isBookLoading || isSummaryLoading || isProgressLoading || !chapter;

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

  if (!book || !chapter) {
    notFound();
  }

  const handleGenerateSummary = async () => {
    if (!chapter || !summaryRef || !user) return;
    setIsGeneratingSummary(true);
    try {
      const { summary: summaryText } = await generateSummaryAction(bookId, chapterId);
      const summaryData: Omit<ChapterSummary, 'id'> = {
        summaryText: summaryText,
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

  const prevChapterId = chapterId > 1 ? chapterId - 1 : null;
  const nextChapterId = chapterId + 1; // Needs check against total chapters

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
          {prevChapterId ? (
            <Link href={`/books/${book.id}/${prevChapterId}`}>
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" /> Prev Chapter
              </Button>
            </Link>
          ) : <div />}
          {/* A check for total chapters is needed here to conditionally render Next Chapter button */}
          <Link href={`/books/${book.id}/${nextChapterId}`}>
              <Button variant="outline">
                Next Chapter <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
