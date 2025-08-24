"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Wand2, CheckCircle, WifiOff } from 'lucide-react';
import { useState, useTransition, useEffect } from "react";
import { suggestOptimalTime, SuggestOptimalTimeOutput } from "@/ai/flows/suggest-optimal-time";
import type { Task } from "@/types/task";
import { format } from "date-fns";

const formSchema = z.object({
  taskDescription: z.string().min(3, "Description must be at least 3 characters.").max(100, "Description is too long."),
  durationMinutes: z.coerce.number().int().positive("Duration must be a positive number."),
});

type AISchedulerProps = {
  tasks: Task[];
  onSuggestionAccepted: (suggestedTask: Partial<Task>) => void;
};

export function AIScheduler({ tasks, onSuggestionAccepted }: AISchedulerProps) {
  const [isPending, startTransition] = useTransition();
  const [suggestion, setSuggestion] = useState<SuggestOptimalTimeOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    if (typeof window !== 'undefined') {
      setIsOnline(navigator.onLine);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      taskDescription: "",
      durationMinutes: 30,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    startTransition(async () => {
      setError(null);
      setSuggestion(null);
      const pastSchedule = JSON.stringify(tasks.map(({id, completed, ...rest}) => ({...rest, date: format(new Date(rest.date), 'yyyy-MM-dd')})));
      try {
        const result = await suggestOptimalTime({ ...values, pastSchedule });
        if (result) {
          setSuggestion(result);
        } else {
          setError("Could not generate a suggestion. Please try again.");
        }
      } catch (e) {
        setError("An error occurred while getting suggestions.");
      }
    });
  }

  function handleAcceptSuggestion() {
    if (!suggestion) return;
    onSuggestionAccepted({
      description: form.getValues('taskDescription'),
      time: suggestion.suggestedTime, // This is an ISO string
      durationMinutes: form.getValues('durationMinutes'),
    });
    setSuggestion(null);
    form.reset();
  }

  return (
    <Card className="shadow-lg border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="text-primary" />
          <span>AI Time Weaver</span>
        </CardTitle>
        <CardDescription>Let AI find the perfect slot for your new task.</CardDescription>
      </CardHeader>
      <CardContent>
        {!isOnline && (
            <Alert variant="destructive" className="mb-4">
              <WifiOff className="h-4 w-4" />
              <AlertTitle>You are offline</AlertTitle>
              <AlertDescription>
                The AI Time Weaver requires an internet connection to work.
              </AlertDescription>
            </Alert>
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="taskDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task to schedule</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Meditate" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="durationMinutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (in minutes)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isPending || !isOnline}>
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
              Suggest Time
            </Button>
          </form>
        </Form>
        {isPending && <div className="text-center mt-4 text-muted-foreground text-sm">Weaving the perfect time for you...</div>}
        {error && <Alert variant="destructive" className="mt-4"><AlertDescription>{error}</AlertDescription></Alert>}
        {suggestion && (
          <Alert className="mt-4 border-accent">
            <AlertTitle>Suggestion Found!</AlertTitle>
            <AlertDescription className="space-y-2">
              <p className="my-2">{suggestion.reasoning}</p>
              <p>Suggested time: <strong>{new Date(suggestion.suggestedTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</strong></p>
              <p className="text-sm">Confidence: {Math.round(suggestion.confidenceLevel * 100)}%</p>
            </AlertDescription>
            <Button onClick={handleAcceptSuggestion} className="mt-4 w-full bg-accent hover:bg-accent/90 text-accent-foreground">
              <CheckCircle className="mr-2 h-4 w-4" />
              Accept Suggestion
            </Button>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
