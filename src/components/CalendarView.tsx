"use client";

import React, { useState, useEffect } from 'react';
import type { Task } from '@/types/task';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { addDays, format, startOfWeek } from 'date-fns';
import { Checkbox } from './ui/checkbox';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';

type CalendarViewProps = {
  tasks: Task[];
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
};

const priorityStyles = {
  low: 'bg-green-200 border-green-400 text-green-800',
  medium: 'bg-yellow-200 border-yellow-400 text-yellow-800',
  high: 'bg-red-200 border-red-400 text-red-800',
};

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, onDelete, onToggleComplete }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [weekDates, setWeekDates] = useState<Date[]>([]);

  useEffect(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 0 }); // Sunday
    const week = Array.from({ length: 7 }).map((_, i) => addDays(start, i));
    setWeekDates(week);
  }, [currentDate]);

  const timeSlots = Array.from({ length: 17 }, (_, i) => `${i + 6}:00`); // 6am to 10pm

  const getTaskForSlot = (day: Date, time: string) => {
    // This is a simplified logic. In a real app, you would check the day of the week.
    // For now we assume all tasks are for the current week and we just check the day of the week.
    const dayOfWeek = day.getDay();
    return tasks.filter(task => {
        const taskDate = new Date(); // Dummy date
        const [hours] = task.time.split(':').map(Number);
        const taskDayOfWeek = taskDate.getDay(); //This is dummy logic, ideally task should have a date.
        // For this demo, let's just check if task day is today, and render it every day of week
        const today = new Date().getDay();
        return today === taskDayOfWeek && (time === 'all' || hours === parseInt(time.split(':')[0]));
    });
  };
  
  const getTaskPositionAndHeight = (task: Task) => {
    const [hours, minutes] = task.time.split(':').map(Number);
    const top = (minutes / 60) * 60; // Assuming each hour slot is 60px high
    const height = (task.durationMinutes / 60) * 60;
    return { top: `${top}px`, height: `${height}px` };
  };

  return (
    <Card className="shadow-lg border-border/50 h-full p-4">
      <ScrollArea className="h-full w-full">
        <div className="grid grid-cols-[auto_1fr] min-w-[700px]">
          {/* Time column */}
          <div className="flex flex-col">
            <div className="h-12 border-b"></div> {/* Empty cell for header */}
            {timeSlots.map(time => (
              <div key={time} className="h-16 flex items-start justify-end pr-2 pt-1 text-sm text-muted-foreground">
                {new Date(`1970-01-01T${time}`).toLocaleTimeString([], { hour: 'numeric', hour12: true })}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7">
            {/* Header */}
              {weekDates.map(date => (
                <div key={date.toISOString()} className="text-center border-b p-2">
                  <div className="text-sm font-medium">{format(date, 'EEE')}</div>
                  <div className="text-xs text-muted-foreground">{format(date, 'M/d')}</div>
                </div>
              ))}
              
              {/* Grid cells */}
              {weekDates.map(day => (
                  <div key={day.toISOString()} className="relative border-r">
                      {timeSlots.map(time => (
                          <div key={time} className="h-16 border-b">
                              {/* Render tasks here */}
                          </div>
                      ))}
                      {getTaskForSlot(day, 'all').map(task => {
                          const { top, height } = getTaskPositionAndHeight(task);
                          const [hour] = task.time.split(':').map(Number);
                          const row = hour - 6; // 6am is the first row
                          if (row < 0 || row > timeSlots.length) return null;
                          const topOffset = row * 64 + (parseInt(task.time.split(':')[1]) / 60 * 64);
                          const durationHeight = (task.durationMinutes/60) * 64;

                          return (
                              <div
                                  key={task.id}
                                  className={cn(
                                  'absolute w-[calc(100%-0.5rem)] left-1 p-2 rounded-lg text-xs flex flex-col justify-between',
                                  priorityStyles[task.priority],
                                  task.completed ? 'opacity-50' : ''
                                  )}
                                  style={{ top: `${topOffset}px`, height: `${durationHeight}px` }}
                              >
                                  <div>
                                      <p className="font-bold">{task.description}</p>
                                      <p>{new Date(`1970-01-01T${task.time}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                                  </div>
                                  <div className="flex items-center justify-between mt-1">
                                      <Checkbox
                                          checked={task.completed}
                                          onCheckedChange={() => onToggleComplete(task.id)}
                                          className="h-4 w-4 bg-white"
                                      />
                                      <Button variant="ghost" size="icon" onClick={() => onDelete(task.id)} className="h-6 w-6">
                                          <Trash2 className="h-3 w-3" />
                                      </Button>
                                  </div>

                              </div>
                          )
                      })}
                  </div>
              ))}
          </div>
        </div>
      </ScrollArea>
    </Card>
  );
};
