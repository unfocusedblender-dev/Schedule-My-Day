
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { Task, Class } from "@/types/task";
import { Calendar, Clock, Tag, BookOpen } from "lucide-react";
import { format } from 'date-fns';

type EventDetailDialogProps = {
  event: Task | Class | null;
  isOpen: boolean;
  onClose: () => void;
};

const isTask = (event: Task | Class): event is Task => {
  return 'priority' in event;
};

const priorityBadgeVariant = {
  low: 'secondary',
  medium: 'default',
  high: 'destructive',
} as const;

export function EventDetailDialog({ event, isOpen, onClose }: EventDetailDialogProps) {
  if (!event) return null;

  const renderTaskDetails = (task: Task) => (
    <>
      <DialogTitle className="flex items-center gap-2">
        <Tag className="h-5 w-5" /> Task Details
      </DialogTitle>
      <DialogDescription>{task.description}</DialogDescription>
      <div className="space-y-3 pt-4 text-sm">
        <div className="flex items-center gap-3">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span>Date: {format(new Date(`${task.date}T00:00:00`), 'EEEE, MMMM d, yyyy')}</span>
        </div>
        <div className="flex items-center gap-3">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span>Time: {new Date(`1970-01-01T${task.time}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
        </div>
        <div className="flex items-center gap-3">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span>Duration: {task.durationMinutes} minutes</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground">Priority:</span>
          <Badge variant={priorityBadgeVariant[task.priority]} className="capitalize">{task.priority}</Badge>
        </div>
         <div className="flex items-center gap-3">
          <span className="text-muted-foreground">Status:</span>
          <Badge variant={task.completed ? 'default' : 'outline'}>{task.completed ? 'Completed' : 'Pending'}</Badge>
        </div>
      </div>
    </>
  );

  const renderClassDetails = (cls: Class) => (
     <>
      <DialogTitle className="flex items-center gap-2">
        <BookOpen className="h-5 w-5" /> Class Details
      </DialogTitle>
      <DialogDescription>{cls.name}</DialogDescription>
      <div className="space-y-3 pt-4 text-sm">
        <div className="flex items-center gap-3">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span>Day: {cls.day}</span>
        </div>
        <div className="flex items-center gap-3">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span>Time: {new Date(`1970-01-01T${cls.startTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })} - {new Date(`1970-01-01T${cls.endTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
        </div>
      </div>
    </>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
           {isTask(event) ? renderTaskDetails(event as Task) : renderClassDetails(event as Class)}
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
