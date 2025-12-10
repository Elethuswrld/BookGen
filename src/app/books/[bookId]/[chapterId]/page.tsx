import { getChapter } from "@/lib/data";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, BrainCircuit } from "lucide-react";

export default async function ChapterPage({
  params,
}: {
  params: { bookId: string; chapterId: string };
}) {
  const chapterId = Number(params.chapterId);
  const data = await getChapter(params.bookId, chapterId);

  if (!data) {
    notFound();
  }

  const { book, chapter } = data;
  const prevChapter = book.chapters.find((c) => c.id === chapter.id - 1);
  const nextChapter = book.chapters.find((c) => c.id === chapter.id + 1);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <article className="prose lg:prose-xl max-w-none prose-h1:font-headline">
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
