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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { Task } from "@/types/task";
import { useEffect } from "react";
import { PlusCircle } from "lucide-react";
import { format } from "date-fns";

const formSchema = z.object({
  description: z.string().min(3, "Description must be at least 3 characters.").max(100, "Description is too long."),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format (YYYY-MM-DD)." }),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)."),
  priority: z.enum(["low", "medium", "high"]),
  durationMinutes: z.coerce.number().int().positive("Duration must be a positive number.").min(5, "Duration must be at least 5 minutes."),
});

type TaskFormProps = {
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  suggestedTask: Partial<Task> | null;
};

export function TaskForm({ onAddTask, suggestedTask }: TaskFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      date: format(new Date(), 'yyyy-MM-dd'),
      time: "",
      priority: "medium",
      durationMinutes: 30,
    },
  });

  useEffect(() => {
    if (suggestedTask) {
      if (suggestedTask.description) form.setValue('description', suggestedTask.description);
      if (suggestedTask.time) {
        const suggestedDateTime = new Date(suggestedTask.time);
        form.setValue('date', format(suggestedDateTime, 'yyyy-MM-dd'));
        form.setValue('time', format(suggestedDateTime, 'HH:mm'));
      }
      if (suggestedTask.priority) form.setValue('priority', suggestedTask.priority);
      if (suggestedTask.durationMinutes) form.setValue('durationMinutes', suggestedTask.durationMinutes);
    }
  }, [suggestedTask, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    onAddTask(values);
    form.reset({ 
        description: "", 
        date: format(new Date(), 'yyyy-MM-dd'), 
        time: "", 
        priority: "medium", 
        durationMinutes: 30 
    });
  }

  return (
    <Card className="shadow-lg border-border/50">
      <CardHeader>
        <CardTitle>Add a New Task</CardTitle>
        <CardDescription>Fill in the details for your new task.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Finish project report" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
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
            </div>
            <Button type="submit" className="w-full">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Task
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
