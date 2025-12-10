"use client";

import { useState, useEffect } from "react";
import type { Chapter, Question, EvaluationResult } from "@/types";
import { generateQuestionsAction, evaluateAnswersAction } from "@/lib/actions";
import { QuizForm } from "./quiz-form";
import { QuizResults } from "./quiz-results";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type QuizState = "idle" | "loading" | "taking" | "evaluating" | "results";

interface QuizFlowProps {
  chapter: Chapter;
  bookId: string;
}

export function QuizFlow({ chapter, bookId }: QuizFlowProps) {
  const [state, setState] = useState<QuizState>("idle");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [results, setResults] = useState<EvaluationResult[]>([]);
  const { toast } = useToast();

  const handleStartQuiz = async () => {
    setState("loading");
    try {
      const generatedQuestions = await generateQuestionsAction(chapter.content);
      if (generatedQuestions && generatedQuestions.length > 0) {
        setQuestions(generatedQuestions);
        setState("taking");
      } else {
        throw new Error("No questions were generated.");
      }
    } catch (error) {
      console.error("Failed to generate questions:", error);
      toast({
        title: "Error",
        description: "Could not generate quiz questions. Please try again later.",
        variant: "destructive",
      });
      setState("idle");
    }
  };

  const handleSubmitQuiz = async (userAnswers: string[]) => {
    setState("evaluating");
    try {
      const evaluationResults = await evaluateAnswersAction(
        chapter.content,
        questions,
        userAnswers
      );
      setResults(evaluationResults);
      setState("results");
    } catch (error)_ {
      console.error("Failed to evaluate answers:", error);
      toast({
        title: "Error",
        description: "Could not evaluate your answers. Please try again later.",
        variant: "destructive",
      });
      setState("taking");
    }
  };

  const handleRetakeQuiz = () => {
    setQuestions([]);
    setResults([]);
    setState("idle");
  }

  if (state === "idle") {
    return (
      <div className="text-center">
        <Button onClick={handleStartQuiz} size="lg" className="bg-accent text-accent-foreground hover:bg-accent/80">
          Start Quiz
        </Button>
      </div>
    );
  }

  if (state === "loading") {
    return (
      <div className="flex flex-col items-center justify-center gap-4 text-center p-8">
        <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
        <p className="text-muted-foreground">Generating your quiz...</p>
      </div>
    );
  }

  if (state === "taking" || state === "evaluating") {
    return (
      <QuizForm
        questions={questions}
        onSubmit={handleSubmitQuiz}
        isSubmitting={state === "evaluating"}
      />
    );
  }

  if (state === "results") {
    return <QuizResults results={results} chapter={chapter} bookId={bookId} onRetake={handleRetakeQuiz} />;
  }

  return null;
}
