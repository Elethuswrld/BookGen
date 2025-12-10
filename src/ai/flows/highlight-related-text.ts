'use server';

/**
 * @fileOverview A flow to highlight the most relevant text passages in a chapter for a given question.
 *
 * - highlightRelatedText - A function that takes a chapter text and a question, and returns the chapter text with the most relevant passages highlighted.
 * - HighlightRelatedTextInput - The input type for the highlightRelatedText function.
 * - HighlightRelatedTextOutput - The return type for the highlightRelatedText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HighlightRelatedTextInputSchema = z.object({
  chapterText: z.string().describe('The text of the chapter.'),
  question: z.string().describe('The question to find related text for.'),
});
export type HighlightRelatedTextInput = z.infer<typeof HighlightRelatedTextInputSchema>;

const HighlightRelatedTextOutputSchema = z.object({
  highlightedText: z.string().describe('The chapter text with the most relevant passages highlighted using <mark> tags.'),
});
export type HighlightRelatedTextOutput = z.infer<typeof HighlightRelatedTextOutputSchema>;

export async function highlightRelatedText(input: HighlightRelatedTextInput): Promise<HighlightRelatedTextOutput> {
  return highlightRelatedTextFlow(input);
}

const highlightRelatedTextPrompt = ai.definePrompt({
  name: 'highlightRelatedTextPrompt',
  input: {schema: HighlightRelatedTextInputSchema},
  output: {schema: HighlightRelatedTextOutputSchema},
  prompt: `You are an AI assistant designed to help students review study material.

  Given a chapter of text and a question related to that chapter, identify the sentences that are most relevant to answering the question.
  Wrap these sentences in <mark> tags.
  Return the entire chapter text, with the relevant sentences wrapped in <mark> tags.

  Do not add any additional text or explanation. Only return the modified chapter text.

  Chapter Text:
  {{chapterText}}

  Question:
  {{question}}`,
});

const highlightRelatedTextFlow = ai.defineFlow(
  {
    name: 'highlightRelatedTextFlow',
    inputSchema: HighlightRelatedTextInputSchema,
    outputSchema: HighlightRelatedTextOutputSchema,
  },
  async input => {
    const {output} = await highlightRelatedTextPrompt(input);
    return output!;
  }
);
