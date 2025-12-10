import type { Book, Chapter } from "@/types";

const mockBooks: Book[] = [];

export async function getBooks(): Promise<Book[]> {
  // This data will now be fetched from Firestore, so we return an empty array.
  return Promise.resolve(mockBooks);
}

export async function getBook(id: string): Promise<Book | undefined> {
  // This data will be fetched from Firestore.
  // For now, we leave it to return nothing from the mock data.
  return Promise.resolve(mockBooks.find((book) => book.id === id));
}

export async function getChapter(
  bookId: string,
  chapterId: number
): Promise<{ book: Book; chapter: Chapter } | undefined> {
    // This data will be fetched from Firestore.
    // For now, we leave it to return nothing from the mock data.
  const book = await getBook(bookId);
  if (!book) {
    return undefined;
  }
  const chapter = book.chapters.find((c) => c.id === chapterId);
  if (!chapter) {
    return undefined;
  }
  return { book, chapter };
}
