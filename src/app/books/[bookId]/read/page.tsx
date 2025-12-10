'use client';

import { useEffect } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import type { UserProgress, Book } from '@/types';

export default function ReadRedirectPage() {
  const params = useParams();
  const bookId = params.bookId as string;
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  const progressQuery = useMemoFirebase(() => {
    if (!user || !firestore || !bookId) return null;
    return query(
      collection(firestore, `users/${user.uid}/progress`),
      where('bookId', '==', bookId),
      limit(1)
    );
  }, [firestore, user, bookId]);

  const { data: progressData, isLoading } = useCollection<UserProgress>(progressQuery);

  useEffect(() => {
    if (isLoading || !user) {
      return;
    }

    let chapterId = 1; // Default to first chapter
    if (progressData && progressData.length > 0) {
      chapterId = progressData[0].lastChapterCompleted || 1;
    }
    
    router.replace(`/books/${bookId}/${chapterId}`);

  }, [isLoading, progressData, bookId, router, user]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-muted-foreground">Finding your place...</p>
      </div>
    </div>
  );
}
