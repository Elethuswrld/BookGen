'use server';

/**
 * @fileOverview Explores the themes of a book.
 *
 * - exploreThemes - A function that explores the themes of a book.
 * - ExploreThemesInput - The input type for the exploreThemes function.
 * - ExploreThemesOutput - The return type for the exploreThemes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExploreThemesInputSchema = z.object({
  bookText: z.string().describe('The entire text content of the book.'),
});
export type ExploreThemesInput = z.infer<typeof ExploreThemesInputSchema>;

const ExploreThemesOutputSchema = z.object({
  themes: z.array(
    z.object({
      theme: z.string().describe('The name of the theme.'),
      description: z.string().describe('A description of the theme and its presence in the book.'),
    })
  ).describe('An array of themes found in the book.'),
});
export type ExploreThemesOutput = z.infer<typeof ExploreThemesOutputSchema>;


export async function exploreThemes(input: ExploreThemesInput): Promise<ExploreThemesOutput> {
  return exploreThemesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'exploreThemesPrompt',
  input: {schema: ExploreThemesInputSchema},
  output: {schema: ExploreThemesOutputSchema},
  prompt: `You are a literary analyst. Identify and describe the major themes in the following book text.

  For each theme, provide a name for the theme and a description of how it is developed in the text.

  Book Text:
  {{{bookText}}}`,
});


const exploreThemesFlow = ai.defineFlow(
  {
    name: 'exploreThemesFlow',
    inputSchema: ExploreThemesInputSchema,
    outputSchema: ExploreThemesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
