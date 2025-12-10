'use server';

/**
 * @fileOverview Splits a given text into chapters.
 *
 * - splitTextIntoChapters - A function that takes a text and splits it into chapters.
 * - SplitTextIntoChaptersInput - The input type for the splitTextIntoChapters function.
 * - SplitTextIntoChaptersOutput - The return type for the splitTextIntoChapters function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SplitTextIntoChaptersInputSchema = z.object({
  bookText: z.string().describe('The entire text content of the book.'),
});
export type SplitTextIntoChaptersInput = z.infer<
  typeof SplitTextIntoChaptersInputSchema
>;

const SplitTextIntoChaptersOutputSchema = z.object({
  chapters: z
    .array(
      z.object({
        id: z
          .number()
          .describe('The sequential chapter number, starting from 1.'),
        title: z.string().describe('A suitable title for the chapter.'),
        content: z
          .string()
          .describe('The text content of the chapter.'),
      })
    )
    .describe('An array of chapters.'),
});
export type SplitTextIntoChaptersOutput = z.infer<
  typeof SplitTextIntoChaptersOutputSchema
>;

export async function splitTextIntoChapters(
  input: SplitTextIntoChaptersInput
): Promise<SplitTextIntoChaptersOutput> {
  return splitTextIntoChaptersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'splitTextIntoChaptersPrompt',
  input: {schema: SplitTextIntoChaptersInputSchema},
  output: {schema: SplitTextIntoChaptersOutputSchema},
  prompt: `You are an expert in literature and text processing. Your task is to split the following book text into logical chapters.

  Analyze the provided text for common chapter breaks (e.g., "Chapter 1", "CHAPTER I", explicit breaks, or significant thematic shifts).

  For each chapter you identify:
  1. Assign a sequential chapter number ('id'), starting from 1.
  2. Create a concise and relevant title for the chapter based on its content.
  3. Extract the full text content of that chapter.

  Return the result as a JSON object containing an array of chapter objects.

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
