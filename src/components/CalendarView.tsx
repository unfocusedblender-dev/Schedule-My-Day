"use client";

import React, { useState, useEffect } from 'react';
import type { Task, ClassSchedule, Class } from '@/types/task';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { addDays, format, startOfWeek, isSameDay, parse, differenceInMinutes } from 'date-fns';
import { Checkbox } from './ui/checkbox';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from './ui/scroll-area';

type CalendarViewProps = {
  tasks: Task[];
  classSchedule: ClassSchedule;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
};

const priorityStyles = {
  low: 'bg-green-200 border-green-400 text-green-800',
  medium: 'bg-yellow-200 border-yellow-400 text-yellow-800',
  high: 'bg-red-200 border-red-400 text-red-800',
};
const classStyle = 'bg-blue-200 border-blue-400 text-blue-800';


export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, classSchedule, onDelete, onToggleComplete }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [weekDates, setWeekDates] = useState<Date[]>([]);

  useEffect(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 0 }); // Sunday
    const week = Array.from({ length: 7 }).map((_, i) => addDays(start, i));
    setWeekDates(week);
  }, [currentDate]);

  const timeSlots = Array.from({ length: 17 }, (_, i) => `${String(i + 6).padStart(2, '0')}:00`); // 6am to 10pm

  const getTasksForDay = (day: Date) => {
    return tasks.filter(task => {
        if (!task.date) return false;
        const taskDate = new Date(`${task.date}T00:00:00`);
        return isSameDay(taskDate, day);
    });
  };
  
  const getClassesForDay = (day: Date): Class[] => {
    const dayName = format(day, 'EEEE') as keyof ClassSchedule;
    return classSchedule[dayName] || [];
  }

  const getTaskPositionAndHeight = (task: Task) => {
    const [hours, minutes] = task.time.split(':').map(Number);
    const top = (hours - 6) * 64 + (minutes / 60) * 64;
    const height = (task.durationMinutes / 60) * 64;
    return { top: `${top}px`, height: `${height}px` };
  };
  
  const getClassPositionAndHeight = (cls: Class) => {
    const [startHours, startMinutes] = cls.startTime.split(':').map(Number);
    const top = (startHours - 6) * 64 + (startMinutes / 60) * 64;
    
    const startTime = parse(cls.startTime, 'HH:mm', new Date());
    const endTime = parse(cls.endTime, 'HH:mm', new Date());
    const durationMinutes = differenceInMinutes(endTime, startTime);
    const height = (durationMinutes / 60) * 64;

    return { top: `${top}px`, height: `${height}px` };
  };

  return (
    <Card className="shadow-lg border-border/50 h-full p-0 md:p-4">
      <ScrollArea className="h-full w-full">
        <div className="grid grid-cols-[auto_1fr] min-w-[800px]">
          {/* Time column */}
          <div className="flex flex-col sticky left-0 bg-card z-10">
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
                          <div key={time} className="h-16 border-b"></div>
                      ))}
                      {getTasksForDay(day).map(task => {
                          const { top, height } = getTaskPositionAndHeight(task);
                          return (
                              <div
                                  key={task.id}
                                  className={cn(
                                  'absolute w-[calc(100%-0.5rem)] left-1 p-2 rounded-lg text-xs flex flex-col justify-between z-20',
                                  priorityStyles[task.priority],
                                  task.completed ? 'opacity-50' : ''
                                  )}
                                  style={{ top, height }}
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
                      {getClassesForDay(day).map(cls => {
                        const {top, height} = getClassPositionAndHeight(cls);
                        return (
                          <div
                            key={cls.id}
                            className={cn('absolute w-[calc(100%-0.5rem)] left-1 p-2 rounded-lg text-xs flex flex-col justify-between z-10', classStyle)}
                            style={{top, height}}
                          >
                            <div>
                              <p className="font-bold">{cls.name}</p>
                              <p>{new Date(`1970-01-01T${cls.startTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })} - {new Date(`1970-01-01T${cls.endTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                            </div>
                          </div>
                        )
                      })}
                  </div>
              ))}
          </div>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </Card>
  );
};
