'use client';

import { useState } from "react";
import type { Chapter, EvaluationResult, Question } from "@/types";
import { finishChapterAction } from "@/lib/actions";
import { QuizForm } from "./quiz-form";
import { QuizResults } from "./quiz-results";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/firebase";

type QuizState = "idle" | "taking" | "evaluating" | "results";

interface QuizFlowProps {
  chapter: Chapter;
  bookId: string;
}

export function QuizFlow({ chapter, bookId }: QuizFlowProps) {
  const [state, setState] = useState<QuizState>("idle");
  const [results, setResults] = useState<EvaluationResult[]>([]);
  const [score, setScore] = useState(0);
  const [xpGained, setXpGained] = useState(0);
  const { toast } = useToast();
  const { user } = useUser();

  const questions = chapter.questions;

  const handleStartQuiz = () => {
    if (questions && questions.length > 0) {
        setState("taking");
    } else {
        toast({
            title: "No Questions",
            description: "There are no questions available for this chapter yet.",
            variant: "destructive",
        });
    }
  };

  const handleSubmitQuiz = async (userAnswers: string[]) => {
    setState("evaluating");
    try {
      if (!user) throw new Error("User not authenticated.");

      const token = await user.getIdToken();
      const { evaluation, score, xpGained } = await finishChapterAction(
        bookId,
        chapter.id,
        userAnswers,
        token
      );
      setResults(evaluation);
      setScore(score);
      setXpGained(xpGained);
      setState("results");

    } catch (error) {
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
    setResults([]);
    setState("taking");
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
    return <QuizResults 
        results={results} 
        score={score} 
        xpGained={xpGained} 
        chapter={chapter} 
        bookId={bookId} 
        onRetake={handleRetakeQuiz} 
    />;
  }

  return null;
}
