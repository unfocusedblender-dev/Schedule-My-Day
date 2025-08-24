"use client";

import React, { useState, useEffect, useMemo } from 'react';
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

const timeSlots = Array.from({ length: 17 }, (_, i) => {
    const hour = i + 6;
    return `${String(hour).padStart(2, '0')}:00`;
}); // 6am to 10pm

const TOTAL_HOURS = 17; // 6am to 11pm (23:00)
const HOUR_WIDTH_PX = 128; // width for one hour

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, classSchedule, onDelete, onToggleComplete }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [weekDates, setWeekDates] = useState<Date[]>([]);

  useEffect(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 0 }); // Sunday
    const week = Array.from({ length: 7 }).map((_, i) => addDays(start, i));
    setWeekDates(week);
  }, [currentDate]);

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

  const getEventPositionAndWidth = (startTime: string, durationMinutes: number) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const startTotalMinutes = (hours - 6) * 60 + minutes;
    const left = (startTotalMinutes / 60) * HOUR_WIDTH_PX;
    const width = (durationMinutes / 60) * HOUR_WIDTH_PX;
    return { left: `${left}px`, width: `${width}px` };
  }

  const getTaskPositionAndWidth = (task: Task) => {
    return getEventPositionAndWidth(task.time, task.durationMinutes);
  };
  
  const getClassPositionAndWidth = (cls: Class) => {
    const startTime = parse(cls.startTime, 'HH:mm', new Date());
    const endTime = parse(cls.endTime, 'HH:mm', new Date());
    const durationMinutes = differenceInMinutes(endTime, startTime);
    return getEventPositionAndWidth(cls.startTime, durationMinutes);
  };

  return (
    <Card className="shadow-lg border-border/50 h-full flex flex-col">
        <ScrollArea className="flex-grow w-full">
            <div className="flex" style={{ width: `${HOUR_WIDTH_PX * TOTAL_HOURS + 100}px` }}>
                {/* Day Column */}
                <div className="w-24 sticky left-0 bg-card z-20 border-r">
                    <div className="h-10 border-b"></div> {/* Empty corner */}
                    {weekDates.map(date => (
                        <div key={date.toISOString()} className="h-28 border-b flex flex-col items-center justify-center p-1">
                            <div className="text-lg font-medium">{format(date, 'EEE')}</div>
                            <div className="text-md text-muted-foreground">{format(date, 'd')}</div>
                        </div>
                    ))}
                </div>

                {/* Timeline Grid */}
                <div className="flex-1">
                    {/* Time Header */}
                    <div className="h-10 border-b flex sticky top-0 bg-card z-10">
                        {timeSlots.map(time => (
                            <div key={time} style={{ width: `${HOUR_WIDTH_PX}px` }} className="flex-shrink-0 text-center text-sm text-muted-foreground border-r pt-2">
                                {new Date(`1970-01-01T${time}`).toLocaleTimeString([], { hour: 'numeric', hour12: true })}
                            </div>
                        ))}
                    </div>

                    {/* Day Rows */}
                    <div className="relative">
                        {weekDates.map((day, dayIndex) => (
                             <div key={day.toISOString()} className="relative h-28 border-b flex">
                                {timeSlots.map(time => (
                                    <div key={time} style={{ width: `${HOUR_WIDTH_PX}px` }} className="h-full border-r flex-shrink-0"></div>
                                ))}
                             </div>
                        ))}

                        {/* Events */}
                        {weekDates.map((day, dayIndex) => {
                            const top = dayIndex * 112; // 112px is h-28
                            return (
                                <React.Fragment key={`events-${day.toISOString()}`}>
                                    {getTasksForDay(day).map((task, taskIndex) => {
                                        const { left, width } = getTaskPositionAndWidth(task);
                                        const eventTop = top + 4 + (taskIndex % 3) * 36;
                                        return (
                                            <div
                                                key={task.id}
                                                className={cn(
                                                'absolute h-8 p-1 rounded-lg text-xs flex items-center z-20 overflow-hidden',
                                                priorityStyles[task.priority],
                                                task.completed ? 'opacity-50' : ''
                                                )}
                                                style={{ top: `${eventTop}px`, left, width }}
                                            >
                                                <Checkbox
                                                    checked={task.completed}
                                                    onCheckedChange={() => onToggleComplete(task.id)}
                                                    className="h-4 w-4 bg-white/50 mr-2 shrink-0"
                                                />
                                                <div className="flex-grow truncate">
                                                    <p className="font-bold truncate">{task.description}</p>
                                                    <p className="text-xs">{new Date(`1970-01-01T${task.time}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                                                </div>
                                                <Button variant="ghost" size="icon" onClick={() => onDelete(task.id)} className="h-6 w-6 ml-1 shrink-0">
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        )
                                    })}
                                    {getClassesForDay(day).map((cls, classIndex) => {
                                        const { left, width } = getClassPositionAndWidth(cls);
                                         const eventTop = top + 4 + (classIndex % 3) * 36; // Simple stacking
                                        return (
                                        <div
                                            key={cls.id}
                                            className={cn('absolute h-8 p-1 rounded-lg text-xs flex items-center z-10 overflow-hidden', classStyle)}
                                            style={{ top: `${eventTop}px`, left, width }}
                                        >
                                            <div className="truncate">
                                                <p className="font-bold">{cls.name}</p>
                                                <p>{new Date(`1970-01-01T${cls.startTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })} - {new Date(`1970-01-01T${cls.endTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                                            </div>
                                        </div>
                                        )
                                    })}
                                </React.Fragment>
                            )
                        })}

                    </div>
                </div>
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
    </Card>
  );
};
