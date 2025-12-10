import { getChapter } from "@/lib/data";
import { notFound } from "next/navigation";
import { QuizFlow } from "@/app/components/quiz-flow";

export default async function QuizPage({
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold font-headline">Quiz for {chapter.title}</h1>
        <p className="text-muted-foreground">Test your knowledge of what you've just read.</p>
      </div>
      <QuizFlow chapter={chapter} bookId={book.id} />
    </div>
  );
}
