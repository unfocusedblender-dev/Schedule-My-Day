"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { TaskForm } from "@/components/TaskForm";
import { AIScheduler } from "@/components/AIScheduler";
import useLocalStorage from "@/hooks/use-local-storage";
import { useNotifications } from "@/hooks/use-notifications";
import type { Task } from "@/types/task";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BellRing, CalendarDays, List } from "lucide-react";
import { CalendarView } from "@/components/CalendarView";
import { TaskList } from "@/components/TaskList";

type View = 'list' | 'calendar';

export default function Home() {
  const [tasks, setTasks] = useLocalStorage<Task[]>("tasks", []);
  const [suggestedTask, setSuggestedTask] = useState<Partial<Task> | null>(null);
  const { requestPermission, permission, scheduleAllNotifications, cancelNotification } = useNotifications();
  const [isClient, setIsClient] = useState(false);
  const [view, setView] = useState<View>('calendar');

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      scheduleAllNotifications(tasks);
    }
  }, [tasks, scheduleAllNotifications, isClient]);

  const handleAddTask = (taskData: Omit<Task, 'id' | 'completed'>) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      completed: false,
      ...taskData,
    };
    setTasks([...tasks, newTask]);
    setSuggestedTask(null); // Clear suggestion after adding a task
  };

  const handleToggleComplete = (id: string) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    
    const task = updatedTasks.find(t => t.id === id);
    if(task?.completed) {
        cancelNotification(id);
    } else if (task) {
        // If re-activated, we might want to re-schedule.
        // For simplicity, we let the global useEffect handle it.
    }
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
    cancelNotification(id);
  };
  
  const handleSuggestionAccepted = (suggestion: Partial<Task>) => {
    setSuggestedTask(suggestion);
  };

  if (!isClient) {
    return null; // Or a loading spinner
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:px-6">
        {permission === 'default' && (
          <Alert className="mb-6">
            <BellRing className="h-4 w-4" />
            <AlertTitle>Enable Notifications</AlertTitle>
            <AlertDescription className="flex justify-between items-center">
              Get timely reminders for your tasks.
              <Button onClick={requestPermission} variant="outline" size="sm">Enable Notifications</Button>
            </AlertDescription>
          </Alert>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-8">
            <TaskForm onAddTask={handleAddTask} suggestedTask={suggestedTask} />
            <AIScheduler tasks={tasks} onSuggestionAccepted={handleSuggestionAccepted} />
          </div>
          <div className="lg:col-span-3">
             <div className="flex justify-end mb-4">
                <Button variant={view === 'calendar' ? 'default' : 'outline'} onClick={() => setView('calendar')} size="sm" className="mr-2">
                    <CalendarDays className="mr-2 h-4 w-4"/>
                    Calendar
                </Button>
                 <Button variant={view === 'list' ? 'default' : 'outline'} onClick={() => setView('list')} size="sm">
                    <List className="mr-2 h-4 w-4"/>
                    List
                </Button>
            </div>

            {view === 'calendar' ? (
                <CalendarView tasks={tasks} onDelete={handleDeleteTask} onToggleComplete={handleToggleComplete} />
            ) : (
                <TaskList
                tasks={tasks}
                onToggleComplete={handleToggleComplete}
                onDelete={handleDeleteTask}
                />
            )}
          </div>
        </div>
      </main>
      <footer className="text-center p-4 text-muted-foreground text-sm">
        <p>Crafted with care by Day Weaver.</p>
      </footer>
    </div>
  );
}
