"use client";

import { useForm, FormProvider, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { Question } from "@/types";
import { Loader2 } from "lucide-react";

interface QuizFormProps {
  questions: Question[];
  onSubmit: (data: string[]) => void;
  isSubmitting: boolean;
}

type FormValues = {
  answers: { value: string }[];
};

export function QuizForm({ questions, onSubmit, isSubmitting }: QuizFormProps) {
  const form = useForm<FormValues>({
    defaultValues: {
      answers: questions.map(() => ({ value: "" })),
    },
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "answers",
  });

  const handleSubmit = (data: FormValues) => {
    onSubmit(data.answers.map(a => a.value));
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
        {fields.map((field, index) => (
          <Card key={field.id}>
            <CardHeader>
              <CardTitle>Question {index + 1}</CardTitle>
              <CardDescription className="text-base pt-2 text-foreground">{questions[index].question}</CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name={`answers.${index}.value`}
                rules={{ required: "Please provide an answer." }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Answer</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Type your answer here..." {...field} rows={4} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        ))}

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting} size="lg" className="bg-accent text-accent-foreground hover:bg-accent/80">
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? "Evaluating..." : "Submit Answers"}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
