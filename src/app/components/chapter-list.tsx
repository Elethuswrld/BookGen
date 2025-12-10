"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { Book } from "@/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

interface ChapterListProps {
  book: Book;
}

export function ChapterList({ book }: ChapterListProps) {
  const params = useParams();
  const currentChapterId = Number(params.chapterId);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4">
        <h2 className="text-lg font-bold font-headline">{book.title}</h2>
        <p className="text-sm text-muted-foreground">{book.author}</p>
      </div>
      <Separator />
      <ScrollArea className="flex-1">
        <nav className="p-2">
          <ul>
            {book.chapters.sort((a, b) => a.id - b.id).map((chapter) => (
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
        </nav>
      </ScrollArea>
    </div>
  );
}
