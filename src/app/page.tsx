"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { TaskForm } from "@/components/TaskForm";
import { AIScheduler } from "@/components/AIScheduler";
import useLocalStorage from "@/hooks/use-local-storage";
import { useNotifications } from "@/hooks/use-notifications";
import type { Task, ClassSchedule } from "@/types/task";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BellRing, CalendarDays, PlusCircle, Wand2, School, Code2 } from "lucide-react";
import { CalendarView } from "@/components/CalendarView";
import { ClassScheduler } from "@/components/ClassScheduler";
import { DeveloperInfo } from "@/components/DeveloperInfo";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

type View = "schedule" | "calendar" | "ai-weaver" | "class-schedule" | "developer";

export default function Home() {
  const [tasks, setTasks] = useLocalStorage<Task[]>("tasks", []);
  const [classSchedule, setClassSchedule] = useLocalStorage<ClassSchedule>("classSchedule", {
    Sunday: [],
    Monday: [],
    Tuesday: [],
    Wednesday: [],
    Thursday: [],
    Friday: [],
    Saturday: [],
  });
  const [suggestedTask, setSuggestedTask] = useState<Partial<Task> | null>(null);
  const { requestPermission, permission, scheduleAllNotifications, cancelNotification } = useNotifications();
  const [isClient, setIsClient] = useState(false);
  const [activeView, setActiveView] = useState<View>("calendar");

  useEffect(() => {
    setIsClient(true);
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(registration => {
          console.log('SW registered: ', registration);
        }).catch(registrationError => {
          console.log('SW registration failed: ', registrationError);
        });
      });
    }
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
    setActiveView("calendar"); // Switch to calendar view after adding a task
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
    setActiveView("schedule");
  };

  if (!isClient) {
    return null; // Or a loading spinner
  }

  return (
    <SidebarProvider>
      <Sidebar side="left" collapsible="icon">
        <SidebarHeader>
          <Header />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setActiveView("schedule")}
                isActive={activeView === "schedule"}
                tooltip="Schedule Task"
              >
                <PlusCircle />
                <span>Schedule Task</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setActiveView("calendar")}
                isActive={activeView === "calendar"}
                tooltip="Calendar"
              >
                <CalendarDays />
                <span>Calendar</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setActiveView("ai-weaver")}
                isActive={activeView === "ai-weaver"}
                tooltip="AI Time Weaver"
              >
                <Wand2 />
                <span>AI Time Weaver</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setActiveView("class-schedule")}
                isActive={activeView === "class-schedule"}
                tooltip="Class Schedule"
              >
                <School />
                <span>Class Schedule</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setActiveView("developer")}
                isActive={activeView === "developer"}
                tooltip="Developer"
              >
                <Code2 />
                <span>Developer</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <main className="flex-grow container mx-auto p-4 md:px-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="md:hidden">
              <SidebarTrigger />
            </div>
            <h2 className="text-2xl font-bold">
              {activeView === 'schedule' && 'Schedule a New Task'}
              {activeView === 'calendar' && 'Weekly Calendar'}
              {activeView === 'ai-weaver' && 'AI Time Weaver'}
              {activeView === 'class-schedule' && 'Weekly Class Schedule'}
              {activeView === 'developer' && 'Developer Information'}
            </h2>
          </div>
          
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

          <div className="flex justify-center">
            <div className="w-full">
              {activeView === "schedule" && (
                <div className="max-w-md mx-auto">
                  <TaskForm onAddTask={handleAddTask} suggestedTask={suggestedTask} />
                </div>
              )}
              {activeView === "calendar" && (
                <CalendarView tasks={tasks} classSchedule={classSchedule} onDelete={handleDeleteTask} onToggleComplete={handleToggleComplete} />
              )}
              {activeView === "ai-weaver" && (
                <div className="max-w-md mx-auto">
                  <AIScheduler tasks={tasks} onSuggestionAccepted={handleSuggestionAccepted} />
                </div>
              )}
              {activeView === "class-schedule" && (
                <ClassScheduler schedule={classSchedule} setSchedule={setClassSchedule} />
              )}
              {activeView === "developer" && (
                <div className="max-w-lg mx-auto">
                    <DeveloperInfo />
                </div>
              )}
            </div>
          </div>
        </main>
        <footer className="text-center p-4 text-muted-foreground text-sm">
          <p>Crafted with care by Day Weaver.</p>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  );
}
