'use server';

/**
 * @fileOverview Splits a book's text into chapters.
 *
 * - splitTextIntoChapters - A function that splits book text into chapters.
 * - SplitTextIntoChaptersInput - The input type for the splitTextIntoChapters function.
 * - SplitTextIntoChaptersOutput - The return type for the splitTextIntoChapters function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SplitTextIntoChaptersInputSchema = z.object({
  bookText: z.string().describe('The complete text of the book to split into chapters.'),
});
export type SplitTextIntoChaptersInput = z.infer<typeof SplitTextIntoChaptersInputSchema>;

const SplitTextIntoChaptersOutputSchema = z.object({
  chapters: z.array(
    z.object({
      id: z.number().describe('The chapter number/ID.'),
      title: z.string().describe('The title of the chapter.'),
      content: z.string().describe('The text content of the chapter.'),
    })
  ).describe('An array of chapters extracted from the book.'),
});
export type SplitTextIntoChaptersOutput = z.infer<typeof SplitTextIntoChaptersOutputSchema>;

export async function splitTextIntoChapters(input: SplitTextIntoChaptersInput): Promise<SplitTextIntoChaptersOutput> {
  return splitTextIntoChaptersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'splitTextIntoChaptersPrompt',
  input: {schema: SplitTextIntoChaptersInputSchema},
  output: {schema: SplitTextIntoChaptersOutputSchema},
  prompt: `You are an AI that analyzes book text and splits it into logical chapters.

  Given the following book text, identify natural chapter breaks and create a structured list of chapters.
  Each chapter should have:
  - A sequential ID (starting from 1)
  - A descriptive title (if not explicitly stated in the text, create one based on the content)
  - The complete text content for that chapter

  Try to identify 5-15 chapters of roughly equal length. Look for:
  - Explicit chapter markers (e.g., "Chapter 1", "Part One")
  - Scene breaks or major narrative shifts
  - Topic changes
  - Time or location shifts

  Book Text:
  {{{bookText}}}`,
});

const splitTextIntoChaptersFlow = ai.defineFlow(
  {
    name: 'splitTextIntoChaptersFlow',
    inputSchema: SplitTextIntoChaptersInputSchema,
    outputSchema: SplitTextIntoChaptersOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);