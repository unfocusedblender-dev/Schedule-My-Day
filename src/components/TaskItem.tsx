"use client";

import { Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import type { Task } from '@/types/task';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

type TaskItemProps = {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
};

const priorityStyles = {
  low: 'border-l-4 border-[hsl(var(--chart-2))]',
  medium: 'border-l-4 border-[hsl(var(--chart-4))]',
  high: 'border-l-4 border-[hsl(var(--chart-1))]',
};

const priorityBadgeVariant = {
  low: 'secondary',
  medium: 'default',
  high: 'destructive',
} as const;

export function TaskItem({ task, onToggleComplete, onDelete }: TaskItemProps) {
  const formattedTime = new Date(`1970-01-01T${task.time}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

  return (
    <Card className={cn(
      "mb-3 transition-all duration-300 hover:shadow-md",
      priorityStyles[task.priority],
      task.completed ? 'bg-muted/80 opacity-70' : 'bg-card'
    )}>
      <CardContent className="p-4 flex items-center gap-4">
        <Checkbox
          id={`task-${task.id}`}
          checked={task.completed}
          onCheckedChange={() => onToggleComplete(task.id)}
          className="h-5 w-5"
          aria-label={`Mark task "${task.description}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />
        <div className="flex-grow grid gap-1">
          <label
            htmlFor={`task-${task.id}`}
            className={cn(
              "font-medium cursor-pointer",
              task.completed && "line-through text-muted-foreground"
            )}
          >
            {task.description}
          </label>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <time dateTime={task.time}>{formattedTime}</time>
            <Badge variant={priorityBadgeVariant[task.priority]} className="capitalize">{task.priority}</Badge>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => onDelete(task.id)} className="shrink-0 group" aria-label={`Delete task "${task.description}"`}>
          <Trash2 className="h-4 w-4 text-muted-foreground group-hover:text-destructive transition-colors" />
        </Button>
      </CardContent>
    </Card>
  );
}
