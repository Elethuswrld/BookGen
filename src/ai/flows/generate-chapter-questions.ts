'use server';

/**
 * @fileOverview Generates quiz questions for a given chapter of a book.
 *
 * - generateChapterQuestions - A function that generates quiz questions for a chapter.
 * - GenerateChapterQuestionsInput - The input type for the generateChapterQuestions function.
 * - GenerateChapterQuestionsOutput - The return type for the generateChapterQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateChapterQuestionsInputSchema = z.object({
  chapterText: z.string().describe('The text content of the chapter.'),
});

export type GenerateChapterQuestionsInput = z.infer<
  typeof GenerateChapterQuestionsInputSchema
>;

const GenerateChapterQuestionsOutputSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string().describe('The quiz question.'),
      answer: z.string().describe('The correct answer to the question.'),
      explanation: z
        .string()
        .describe('An explanation of why the answer is correct.'),
      relatedContext: z
        .string()
        .describe(
          'Sentences extracted from the chapter text that are most related to the question.'
        ),
    })
  ).describe('An array of quiz questions, answers, and explanations.'),
});

export type GenerateChapterQuestionsOutput = z.infer<
  typeof GenerateChapterQuestionsOutputSchema
>;

export async function generateChapterQuestions(
  input: GenerateChapterQuestionsInput
): Promise<GenerateChapterQuestionsOutput> {
  return generateChapterQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateChapterQuestionsPrompt',
  input: {schema: GenerateChapterQuestionsInputSchema},
  output: {schema: GenerateChapterQuestionsOutputSchema},
  prompt: `You are an AI quiz generator for educational books.

  Based on the following chapter text, generate 3 quiz questions with answers and explanations. For each question, extract 2-3 sentences from the chapter text that are most related to the question. The sentences must exist in the chapter text.

  Chapter Text:
  {{chapterText}}`,
});

const generateChapterQuestionsFlow = ai.defineFlow(
  {
    name: 'generateChapterQuestionsFlow',
    inputSchema: GenerateChapterQuestionsInputSchema,
    outputSchema: GenerateChapterQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
