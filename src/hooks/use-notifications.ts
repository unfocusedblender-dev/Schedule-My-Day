"use client";

import { useEffect, useState, useCallback, useRef } from 'react';
import type { Task } from '@/types/task';
import { useToast } from "@/hooks/use-toast";

export function useNotifications() {
  const { toast } = useToast();
  const [permission, setPermission] = useState<NotificationPermission>('default');
  
  const notificationTimeouts = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
    }
    if (typeof Audio !== 'undefined') {
        audioRef.current = new Audio('/alarm.mp3'); 
        audioRef.current.load();
    }

    return () => {
        notificationTimeouts.current.forEach(timeoutId => clearTimeout(timeoutId));
    };
  }, []);

  const requestPermission = useCallback(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      Notification.requestPermission().then(setPermission);
    }
  }, []);

  const scheduleNotification = useCallback((task: Task) => {
    if (permission !== 'granted' || !task.time || !task.date || task.completed) return;

    const [hours, minutes] = task.time.split(':').map(Number);
    const notificationTime = new Date(task.date);
    notificationTime.setHours(hours, minutes, 0, 0);

    const now = new Date();
    if (notificationTime <= now) return; 

    const timeoutId = setTimeout(() => {
      new Notification('Day Weaver: Task Reminder', {
        body: `It's time for: ${task.description}`,
        icon: '/favicon.ico', // Placeholder icon
      });
      if (audioRef.current) {
        audioRef.current.play().catch(e => console.error("Error playing sound:", e));
      }
      toast({
          title: `Task Reminder: ${task.description}`,
          description: `It's time for your scheduled task.`,
      });
      notificationTimeouts.current.delete(task.id);
    }, notificationTime.getTime() - now.getTime());
    
    if(notificationTimeouts.current.has(task.id)) {
        clearTimeout(notificationTimeouts.current.get(task.id));
    }
    notificationTimeouts.current.set(task.id, timeoutId);
  }, [permission, toast]);
  
  const cancelNotification = useCallback((taskId: string) => {
    if(notificationTimeouts.current.has(taskId)) {
      clearTimeout(notificationTimeouts.current.get(taskId)!);
      notificationTimeouts.current.delete(taskId);
    }
  }, []);
  
  const scheduleAllNotifications = useCallback((tasks: Task[]) => {
      notificationTimeouts.current.forEach(timeoutId => clearTimeout(timeoutId));
      notificationTimeouts.current.clear();
      
      tasks.filter(t => !t.completed).forEach(scheduleNotification);
  }, [scheduleNotification]);

  return { requestPermission, permission, scheduleAllNotifications, cancelNotification };
}
