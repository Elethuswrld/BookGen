'use server';

/**
 * @fileOverview Analyzes a character from a book.
 *
 * - analyzeCharacter - A function that analyzes a character from a book.
 * - AnalyzeCharacterInput - The input type for the analyzeCharacter function.
 * - AnalyzeCharacterOutput - The return type for the analyzeCharacter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCharacterInputSchema = z.object({
  bookText: z.string().describe('The entire text content of the book.'),
  characterName: z.string().describe('The name of the character to analyze.'),
});
export type AnalyzeCharacterInput = z.infer<typeof AnalyzeCharacterInputSchema>;

const AnalyzeCharacterOutputSchema = z.object({
  analysis: z.string().describe('The AI-generated analysis of the character.'),
});
export type AnalyzeCharacterOutput = z.infer<typeof AnalyzeCharacterOutputSchema>;

export async function analyzeCharacter(input: AnalyzeCharacterInput): Promise<AnalyzeCharacterOutput> {
  return analyzeCharacterFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCharacterPrompt',
  input: {schema: AnalyzeCharacterInputSchema},
  output: {schema: AnalyzeCharacterOutputSchema},
  prompt: `You are a literary expert. Analyze the character "{{characterName}}" based on the provided book text.

  Provide a detailed analysis of the character's personality, motivations, relationships, and development throughout the story.

  Book Text:
  {{{bookText}}}`,
});

const analyzeCharacterFlow = ai.defineFlow(
  {
    name: 'analyzeCharacterFlow',
    inputSchema: AnalyzeCharacterInputSchema,
    outputSchema: AnalyzeCharacterOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
