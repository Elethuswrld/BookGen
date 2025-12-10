'use server';

/**
 * @fileOverview A flow for evaluating user answers to quiz questions and providing feedback.
 *
 * - evaluateUserAnswers - A function that evaluates user answers and provides feedback.
 * - EvaluateUserAnswersInput - The input type for the evaluateUserAnswers function.
 * - EvaluateUserAnswersOutput - The return type for the evaluateUserAnswers function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateUserAnswersInputSchema = z.object({
  chapterText: z.string().describe('The text content of the chapter.'),
  questions: z.array(
    z.object({
      question: z.string().describe('The quiz question.'),
      correctAnswer: z.string().describe('The correct answer to the question.'),
    })
  ).describe('An array of quiz questions with their correct answers.'),
  userAnswers: z.array(
    z.string().describe('The user provided answers to the questions.')
  ).describe('An array of user provided answers to the questions.'),
});
export type EvaluateUserAnswersInput = z.infer<typeof EvaluateUserAnswersInputSchema>;

const EvaluateUserAnswersOutputSchema = z.array(
  z.object({
    question: z.string().describe('The quiz question.'),
    correctAnswer: z.string().describe('The correct answer to the question.'),
    userAnswer: z.string().describe('The user provided answer.'),
    isCorrect: z.boolean().describe('Whether the user answer is correct.'),
    feedback: z.string().describe('Feedback on the user answer, including corrections if necessary.'),
    relatedContext: z.string().describe('Sentences from the chapter most relevant to the question and answer.'),
  })
).describe('An array of evaluated answers with feedback and related context.');
export type EvaluateUserAnswersOutput = z.infer<typeof EvaluateUserAnswersOutputSchema>;

export async function evaluateUserAnswers(input: EvaluateUserAnswersInput): Promise<EvaluateUserAnswersOutput> {
  return evaluateUserAnswersFlow(input);
}

const evaluateAnswersPrompt = ai.definePrompt({
  name: 'evaluateAnswersPrompt',
  input: {schema: EvaluateUserAnswersInputSchema},
  output: {schema: EvaluateUserAnswersOutputSchema},
  prompt: `You are an AI assistant that evaluates user answers to quiz questions based on a chapter of a book.

You will be provided with the chapter text, the quiz questions with their correct answers, and the user's answers.

Your task is to:
1. Determine if the user's answer is correct.
2. Provide feedback on the user's answer. If the answer is incorrect, provide the correct answer and explain why it is correct.
3. Identify and extract the sentences from the chapter text that are most relevant to the question and answer. Focus on extracting the key sentences that directly address the topic of the question.

You MUST respond in JSON format. The JSON should be an array of objects, with each object containing the following keys:
- question: The quiz question.
- correctAnswer: The correct answer to the question.
- userAnswer: The user's answer.
- isCorrect: true if the user's answer is correct, false otherwise.
- feedback: Feedback on the user's answer, including corrections if necessary.
- relatedContext: Sentences from the chapter most relevant to the question and answer.

Here is the chapter text: {{{chapterText}}}

Here are the questions, correct answers, and user answers:
{{#each questions}}
Question: {{{this.question}}}
Correct Answer: {{{this.correctAnswer}}}
User Answer: {{{../userAnswers.[@index]}}}}
{{/each}}`,
});

const evaluateUserAnswersFlow = ai.defineFlow(
  {
    name: 'evaluateUserAnswersFlow',
    inputSchema: EvaluateUserAnswersInputSchema,
    outputSchema: EvaluateUserAnswersOutputSchema,
  },
  async input => {
    const {output} = await evaluateAnswersPrompt(input);
    return output!;
  }
);
