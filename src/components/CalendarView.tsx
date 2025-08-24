
"use client";

import React, { useState, useEffect } from 'react';
import type { Task, ClassSchedule, Class } from '@/types/task';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { addDays, format, startOfWeek, isSameDay, parse, differenceInMinutes, getDay } from 'date-fns';
import { Checkbox } from './ui/checkbox';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from './ui/scroll-area';
import { EventDetailDialog } from './EventDetailDialog';

type CalendarViewProps = {
  tasks: Task[];
  classSchedule: ClassSchedule;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
};

const priorityStyles = {
  low: 'bg-green-600/20 border-green-600 text-green-900 dark:text-green-200 dark:border-green-500',
  medium: 'bg-yellow-600/20 border-yellow-600 text-yellow-900 dark:text-yellow-200 dark:border-yellow-500',
  high: 'bg-red-600/20 border-red-600 text-red-900 dark:text-red-200 dark:border-red-500',
};
const classStyle = 'bg-blue-600/20 border-blue-600 text-blue-900 dark:text-blue-200 dark:border-blue-500';

const timeSlots = Array.from({ length: 18 }, (_, i) => {
    const hour = i + 6; // 6am to 11pm (23:00)
    return `${String(hour).padStart(2, '0')}:00`;
});

const PIXELS_PER_HOUR = 60;

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, classSchedule, onDelete, onToggleComplete }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [weekDates, setWeekDates] = useState<Date[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Task | Class | null>(null);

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

  const getEventPositionAndHeight = (startTime: string, durationMinutes: number) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const startTotalMinutes = (hours - 6) * 60 + minutes;
    const top = (startTotalMinutes / 60) * PIXELS_PER_HOUR;
    const height = (durationMinutes / 60) * PIXELS_PER_HOUR;
    return { top: `${top}px`, height: `${height}px` };
  }

  const getTaskPositionAndHeight = (task: Task) => {
    return getEventPositionAndHeight(task.time, task.durationMinutes);
  };
  
  const getClassPositionAndHeight = (cls: Class) => {
    const startTime = parse(cls.startTime, 'HH:mm', new Date());
    const endTime = parse(cls.endTime, 'HH:mm', new Date());
    const durationMinutes = differenceInMinutes(endTime, startTime);
    return getEventPositionAndHeight(cls.startTime, durationMinutes);
  };

  const handleEventClick = (event: Task | Class) => {
    setSelectedEvent(event);
  };

  return (
    <Card className="shadow-lg border-border/50 h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-2 border-b">
            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setCurrentDate(addDays(currentDate, -7))}>Previous</Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentDate(addDays(currentDate, 7))}>Next</Button>
            </div>
             <h2 className="text-lg font-semibold">
                {format(startOfWeek(currentDate, { weekStartsOn: 0 }), 'MMMM yyyy')}
            </h2>
            <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>Today</Button>
        </div>

        <ScrollArea className="flex-grow w-full">
            <div className="flex relative">
                {/* Time Column */}
                <div className="w-16 sticky left-0 bg-card z-20 border-r">
                    <div className="h-10 border-b"></div> {/* Empty corner for alignment */}
                    {timeSlots.map(time => (
                        <div key={time} style={{ height: `${PIXELS_PER_HOUR}px` }} className="flex-shrink-0 text-right text-xs text-muted-foreground pr-2 pt-[-2px] border-b">
                           {new Date(`1970-01-01T${time}`).toLocaleTimeString([], { hour: 'numeric', hour12: true })}
                        </div>
                    ))}
                </div>

                {/* Days Grid */}
                <div className="flex-1 grid grid-cols-7">
                    {weekDates.map((day, dayIndex) => (
                        <div key={day.toISOString()} className={cn("relative border-r", {'bg-primary/10': isSameDay(day, new Date())})}>
                            <div className="h-10 border-b sticky top-0 bg-card z-10 flex flex-col items-center justify-center">
                                <div className="text-sm font-medium">{format(day, 'EEE')}</div>
                                <div className="text-lg font-bold">{format(day, 'd')}</div>
                            </div>
                            <div className="relative">
                                {/* Grid lines */}
                                {timeSlots.slice(1).map(time => (
                                    <div key={time} style={{ height: `${PIXELS_PER_HOUR}px` }} className="h-full border-b"></div>
                                ))}

                                {/* Events for this day */}
                                {getTasksForDay(day).map((task) => {
                                    const { top, height } = getTaskPositionAndHeight(task);
                                    return (
                                        <div
                                            key={task.id}
                                            onClick={() => handleEventClick(task)}
                                            className={cn(
                                                'absolute w-[95%] left-[2.5%] p-1 rounded-lg text-xs flex flex-col z-20 overflow-hidden cursor-pointer border',
                                                priorityStyles[task.priority],
                                                task.completed ? 'opacity-60' : ''
                                            )}
                                            style={{ top, height }}
                                        >
                                            <p className="font-bold truncate text-card-foreground">{task.description}</p>
                                            <p className="text-xs text-card-foreground/80">{new Date(`1970-01-01T${task.time}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                                        </div>
                                    )
                                })}
                                {getClassesForDay(day).map((cls) => {
                                    const { top, height } = getClassPositionAndHeight(cls);
                                    return (
                                    <div
                                        key={cls.id}
                                        onClick={() => handleEventClick(cls)}
                                        className={cn('absolute w-[95%] left-[2.5%] p-1 rounded-lg text-xs flex flex-col z-10 overflow-hidden cursor-pointer border', classStyle)}
                                        style={{ top, height }}
                                    >
                                        <p className="font-bold text-card-foreground">{cls.name}</p>
                                        <p className="text-card-foreground/80">{new Date(`1970-01-01T${cls.startTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })} - {new Date(`1970-01-01T${cls.endTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                                    </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
        <EventDetailDialog event={selectedEvent} isOpen={!!selectedEvent} onClose={() => setSelectedEvent(null)} />
    </Card>
  );
};
