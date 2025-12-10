import { getBooks } from "@/lib/data";
import { BookCard } from "@/app/components/book-card";
import { AppHeader } from "@/app/components/app-header";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

export default async function LibraryPage() {
  const books = await getBooks();

  return (
    <>
      <AppHeader />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold font-headline">My Library</h1>
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Upload Book
          </Button>
        </div>
        
        {books.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border-2 border-dashed rounded-lg">
            <h2 className="text-xl font-semibold text-muted-foreground">Your library is empty.</h2>
            <p className="text-muted-foreground mt-2">Upload a book to get started.</p>
          </div>
        )}
      </main>
    </>
  );
}
