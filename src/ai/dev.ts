'use server';

import { config } from 'dotenv';
config();

import '@/ai/flows/highlight-related-text.ts';
import '@/ai/flows/generate-chapter-questions.ts';
import '@/ai/flows/evaluate-user-answers.ts';
import '@/ai/flows/split-text-into-chapters.ts';
import '@/ai/flows/generate-chapter-summary.ts';
import '@/ai/flows/analyze-character.ts';
import '@/ai/flows/explore-themes.ts';
