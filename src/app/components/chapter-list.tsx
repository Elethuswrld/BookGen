'use client';

import Link from "next/link";
import { useParams } from "next/navigation";
import type { Book, Chapter } from "@/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";

interface ChapterListData {
  data: Chapter[];
}

interface ChapterListProps {
  book: Book;
}

export function ChapterList({ book }: ChapterListProps) {
  const params = useParams();
  const currentChapterId = Number(params.chapterId);
  const firestore = useFirestore();

  const chaptersRef = useMemoFirebase(() => {
    if (!firestore || !book) return null;
    return doc(firestore, `books/${book.id}/chapters/all`);
  }, [firestore, book]);

  const { data: chaptersData, isLoading } = useDoc<ChapterListData>(chaptersRef);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4">
        <h2 className="text-lg font-bold font-headline">{book.title}</h2>
        <p className="text-sm text-muted-foreground">{book.author}</p>
      </div>
      <Separator />
      <ScrollArea className="flex-1">
        <nav className="p-2">
            {isLoading ? (
                 <div className="space-y-2 p-2">
                    {Array.from({ length: 10 }).map((_, i) => (
                        <Skeleton key={i} className="h-8 w-full" />
                    ))}
                </div>
            ) : (
              <ul>
                {chaptersData?.data.sort((a, b) => a.id - b.id).map((chapter) => (
                  <li key={chapter.id}>
                    <Link
                      href={`/books/${book.id}/${chapter.id}`}
                      className={cn(
                        "block px-4 py-2 rounded-md text-sm transition-colors",
                        chapter.id === currentChapterId
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "hover:bg-primary/10"
                      )}
                    >
                      {chapter.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
        </nav>
      </ScrollArea>
    </div>
  );
}
