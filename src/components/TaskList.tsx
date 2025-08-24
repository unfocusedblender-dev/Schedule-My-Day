"use client";

import { TaskItem } from '@/components/TaskItem';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { Task } from '@/types/task';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMemo } from 'react';

type TaskListProps = {
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
};

export function TaskList({ tasks, onToggleComplete, onDelete }: TaskListProps) {
  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => a.time.localeCompare(b.time));
  }, [tasks]);

  const upcomingTasks = sortedTasks.filter(task => !task.completed);
  const completedTasks = sortedTasks.filter(task => task.completed);

  return (
    <Card className="shadow-lg border-border/50 h-full">
      <CardHeader>
        <CardTitle>Your Day's Plan</CardTitle>
        <CardDescription>Tasks for today, in chronological order.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[calc(100vh-22rem)] pr-4">
          {tasks.length === 0 ? (
            <div className="text-center text-muted-foreground py-10">
              <p className="font-semibold">Your schedule is empty.</p>
              <p className="text-sm">Add a task to get started!</p>
            </div>
          ) : (
            <>
              {upcomingTasks.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-foreground/80">Upcoming</h3>
                  {upcomingTasks.map(task => (
                    <TaskItem key={task.id} task={task} onToggleComplete={onToggleComplete} onDelete={onDelete} />
                  ))}
                </div>
              )}
              {completedTasks.length > 0 && (
                 <div className="mt-6">
                   <h3 className="text-lg font-semibold mb-2 text-foreground/80">Completed</h3>
                   {completedTasks.map(task => (
                     <TaskItem key={task.id} task={task} onToggleComplete={onToggleComplete} onDelete={onDelete} />
                   ))}
                 </div>
              )}
            </>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
