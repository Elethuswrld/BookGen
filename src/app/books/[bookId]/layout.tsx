import { notFound } from "next/navigation";
import { getBook } from "@/lib/data";
import { AppHeader } from "@/app/components/app-header";
import { ChapterList } from "@/app/components/chapter-list";

export default async function BookLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { bookId: string };
}) {
  const book = await getBook(params.bookId);

  if (!book) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="flex-1 flex">
        <aside className="w-64 border-r bg-card hidden md:block">
            <ChapterList book={book} />
        </aside>
        <main className="flex-1 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
