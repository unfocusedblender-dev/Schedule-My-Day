"use client";

import { useState } from 'react';
import type { Class, ClassSchedule } from '@/types/task';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Trash2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type ClassSchedulerProps = {
  schedule: ClassSchedule;
  setSchedule: (schedule: ClassSchedule) => void;
};

const daysOfWeek: Class['day'][] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const ClassScheduler: React.FC<ClassSchedulerProps> = ({ schedule, setSchedule }) => {
  const [newClassName, setNewClassName] = useState('');
  const [newClassDay, setNewClassDay] = useState<Class['day']>('Monday');
  const [newClassStartTime, setNewClassStartTime] = useState('');
  const [newClassEndTime, setNewClassEndTime] = useState('');

  const handleAddClass = () => {
    if (!newClassName || !newClassDay || !newClassStartTime || !newClassEndTime) {
      alert("Please fill all fields for the new class.");
      return;
    }

    const newClass: Class = {
      id: crypto.randomUUID(),
      name: newClassName,
      day: newClassDay,
      startTime: newClassStartTime,
      endTime: newClassEndTime,
    };

    const updatedSchedule = {
      ...schedule,
      [newClassDay]: [...(schedule[newClassDay] || []), newClass],
    };

    setSchedule(updatedSchedule);
    setNewClassName('');
    setNewClassStartTime('');
    setNewClassEndTime('');
  };

  const handleDeleteClass = (day: Class['day'], classId: string) => {
    const updatedSchedule = {
      ...schedule,
      [day]: schedule[day].filter((c) => c.id !== classId),
    };
    setSchedule(updatedSchedule);
  };

  return (
    <div className="space-y-8">
      <Card className="shadow-lg border-border/50">
        <CardHeader>
          <CardTitle>Add New Class</CardTitle>
          <CardDescription>Add a recurring class to your weekly schedule.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Class Name (e.g., Math 101)"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select onValueChange={(value: Class['day']) => setNewClassDay(value)} defaultValue={newClassDay}>
                <SelectTrigger>
                    <SelectValue placeholder="Select day" />
                </SelectTrigger>
              <SelectContent>
                {daysOfWeek.map(day => <SelectItem key={day} value={day}>{day}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input
              type="time"
              value={newClassStartTime}
              onChange={(e) => setNewClassStartTime(e.target.value)}
              aria-label="Start time"
            />
            <Input
              type="time"
              value={newClassEndTime}
              onChange={(e) => setNewClassEndTime(e.target.value)}
              aria-label="End time"
            />
          </div>
          <Button onClick={handleAddClass} className="w-full">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Class to Schedule
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {daysOfWeek.map((day) => (
          <Card key={day} className="shadow-md border-border/50">
            <CardHeader>
              <CardTitle>{day}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {schedule[day] && schedule[day].length > 0 ? (
                schedule[day]
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))
                  .map((cls) => (
                    <div key={cls.id} className="flex justify-between items-center bg-muted p-3 rounded-md">
                      <div>
                        <p className="font-semibold">{cls.name}</p>
                        <p className="text-sm text-muted-foreground">{cls.startTime} - {cls.endTime}</p>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="ghost" size="icon" className="text-destructive">
                             <Trash2 className="h-4 w-4" />
                           </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                This will permanently delete the class "{cls.name}" from your weekly schedule. This action cannot be undone.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteClass(day, cls.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  ))
              ) : (
                <p className="text-sm text-muted-foreground">No classes scheduled.</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
