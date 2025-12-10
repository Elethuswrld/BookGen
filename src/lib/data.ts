import type { Book } from "@/types";

const prideAndPrejudiceContent = `Chapter 1

It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.

However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters.

“My dear Mr. Bennet,” said his lady to him one day, “have you heard that Netherfield Park is let at last?”

Mr. Bennet replied that he had not.

“But it is,” returned she; “for Mrs. Long has just been here, and she told me all about it.”

Mr. Bennet made no answer.

“Do you not want to know who has taken it?” cried his wife impatiently.

“_You_ want to tell me, and I have no objection to hearing it.”

This was invitation enough.

“Why, my dear, you must know, Mrs. Long says that Netherfield is taken by a young man of large fortune from the north of England; that he came down on Monday in a chaise and four to see the place, and was so much delighted with it, that he agreed with Mr. Morris immediately; that he is to take possession before Michaelmas, and some of his servants are to be in the house by the end of next week.”

“What is his name?”

“Bingley.”

“Is he married or single?”

“Oh! Single, my dear, to be sure! A single man of large fortune; four or five thousand a year. What a fine thing for our girls!”

“How so? How can it affect them?”

“My dear Mr. Bennet,” replied his wife, “how can you be so tiresome! You must know that I am thinking of his marrying one of them.”

“Is that his design in settling here?”

“Design! Nonsense, how can you talk so! But it is very likely that he _may_ fall in love with one of them, and therefore you must visit him as soon as he comes.”`;

const mobyDickContent = `Chapter 1. Loomings.

Call me Ishmael. Some years ago—never mind how long precisely—having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world. It is a way I have of driving off the spleen and regulating the circulation. Whenever I find myself growing grim about the mouth; whenever it is a damp, drizzly November in my soul; whenever I find myself involuntarily pausing before coffin warehouses, and bringing up the rear of every funeral I meet; and especially whenever my hypos get such an upper hand of me, that it requires a strong moral principle to prevent me from deliberately stepping into the street, and methodically knocking people’s hats off—then, I account it high time to get to sea as soon as I can. This is my substitute for pistol and ball. With a philosophical flourish Cato throws himself upon his sword; I quietly take to the ship. There is nothing surprising in this. If they but knew it, almost all men in their degree, some time or other, cherish very nearly the same feelings towards the ocean with me.

There now is your insular city of the Manhattoes, belted round by wharves as Indian isles by coral reefs—commerce surrounds it with her surf. Right and left, the streets take you waterward. Its extreme downtown is the battery, where that noble mole is washed by waves, and cooled by breezes, which a few hours previous were out of sight of land. Look at the crowds of water-gazers there.

Circumambulate the city of a dreamy Sabbath afternoon. Go from Corlears Hook to Coenties Slip, and from thence, by Whitehall, northward. What do you see?—Posted like silent sentinels all around the town, stand thousands upon thousands of mortal men fixed in ocean reveries. Some leaning against the spiles; some seated upon the pier-heads; some looking over the bulwarks of ships from China; some high aloft in the rigging, as if striving to get a still better seaward peep. But these are all landsmen; of week days pent up in lath and plaster—tied to counters, nailed to benches, clinched to desks. How then is this? Are the green fields gone? What do they here?`;

const mockBooks: Book[] = [
  {
    id: "pride-and-prejudice",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    coverImage: "pride-and-prejudice-cover",
    chapters: [
      {
        id: 1,
        title: "Chapter 1",
        content: prideAndPrejudiceContent,
      },
      {
        id: 2,
        title: "Chapter 2",
        content: "Chapter 2 content placeholder...",
      },
      {
        id: 3,
        title: "Chapter 3",
        content: "Chapter 3 content placeholder...",
      },
    ],
  },
  {
    id: "moby-dick",
    title: "Moby Dick",
    author: "Herman Melville",
    coverImage: "moby-dick-cover",
    chapters: [
      {
        id: 1,
        title: "Chapter 1",
        content: mobyDickContent,
      },
      {
        id: 2,
        title: "Chapter 2",
        content: "Chapter 2 content placeholder...",
      },
    ],
  },
];

export async function getBooks(): Promise<Book[]> {
  // In a real app, this would fetch from a database.
  return Promise.resolve(mockBooks);
}

export async function getBook(id: string): Promise<Book | undefined> {
  return Promise.resolve(mockBooks.find((book) => book.id === id));
}

export async function getChapter(
  bookId: string,
  chapterId: number
): Promise<{ book: Book; chapter: Chapter } | undefined> {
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
