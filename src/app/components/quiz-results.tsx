'use client';

import { useState } from "react";
import type { EvaluationResult, Chapter } from "@/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, BookOpen, Repeat, ArrowLeft, ArrowRight } from "lucide-react";
import { highlightTextAction } from "@/lib/actions";
import { Progress } from "@/components/ui/progress";
import Link from 'next/link';

interface QuizResultsProps {
  results: EvaluationResult[];
  score: number;
  xpGained: number;
  chapter: Chapter;
  bookId: string;
  onRetake: () => void;
}

function HighlightedText({
  chapterText,
  question,
}: {
  chapterText: string;
  question: string;
}) {
  const [highlightedText, setHighlightedText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const fetchHighlightedText = async () => {
    if (isLoaded || isLoading) return;
    setIsLoading(true);
    try {
      const text = await highlightTextAction(chapterText, question);
      setHighlightedText(text);
      setIsLoaded(true);
    } catch (error) {
      console.error("Failed to highlight text:", error);
      setHighlightedText("Could not load highlighted text.");
    }
    setIsLoading(false);
  };

  return (
    <AccordionItem value="highlight">
      <AccordionTrigger onClick={fetchHighlightedText}>
        <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" /> Review Related Text
        </div>
      </AccordionTrigger>
      <AccordionContent>
        {isLoading && <p>Loading...</p>}
        {highlightedText && (
          <div
            className="prose prose-sm max-w-none bg-primary/30 p-4 rounded-md"
            dangerouslySetInnerHTML={{
              __html: highlightedText.replace(/<mark>/g, '<mark class="bg-accent/70">').replace(/\n/g, '<br/>'),
            }}
          />
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

export function QuizResults({ results, score, xpGained, chapter, bookId, onRetake }: QuizResultsProps) {
  const totalQuestions = results.length;
  const percentage = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;

  return (
    <div className="space-y-8">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Quiz Results</CardTitle>
                <CardDescription>You scored {score} out of {totalQuestions} and earned {xpGained} XP!</CardDescription>
            </CardHeader>
            <CardContent>
                <Progress value={percentage} className="w-full" />
                <p className="text-center font-bold text-lg mt-2">{Math.round(percentage)}%</p>
            </CardContent>
        </Card>

      {results.map((result, index) => (
        <Card key={index} className={result.isCorrect ? "border-green-300" : "border-red-300"}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Question {index + 1}</CardTitle>
                <CardDescription className="text-base pt-2 text-foreground">{result.question}</CardDescription>
              </div>
              {result.isCorrect ? (
                <CheckCircle className="h-8 w-8 text-green-500 flex-shrink-0" />
              ) : (
                <XCircle className="h-8 w-8 text-red-500 flex-shrink-0" />
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-semibold text-sm">Your Answer:</p>
              <p className="p-3 rounded-md bg-muted text-muted-foreground">{result.userAnswer || "No answer provided."}</p>
            </div>
             {!result.isCorrect && (
              <div>
                <p className="font-semibold text-sm">Correct Answer:</p>
                <p className="p-3 rounded-md bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200">{result.correctAnswer}</p>
              </div>
            )}
            <div>
              <p className="font-semibold text-sm">Feedback:</p>
              <p className="p-3 rounded-md bg-primary/50">{result.feedback}</p>
            </div>
             <Accordion type="single" collapsible>
                <HighlightedText chapterText={chapter.content} question={result.question} />
            </Accordion>
          </CardContent>
        </Card>
      ))}

        <div className="flex justify-between items-center mt-12">
            <Link href={`/books/${bookId}/${chapter.id}`}>
                <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4"/>Back to Chapter</Button>
            </Link>
            <div className="flex gap-4">
                <Button onClick={onRetake}><Repeat className="mr-2 h-4 w-4"/>Retake Quiz</Button>
                <Link href={`/books/${bookId}/${chapter.id + 1}`}>
                    <Button variant="outline">Next Chapter<ArrowRight className="ml-2 h-4 w-4"/></Button>
                </Link>
            </div>
        </div>
    </div>
  );
}
