export interface Task {
  id: string;
  description: string;
  date: string; // "YYYY-MM-DD" format
  time: string; // "HH:mm" format
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  durationMinutes: number;
}

export interface Class {
  id: string;
  name: string;
  day: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string; // "HH:mm" format
  endTime: string; // "HH:mm" format
}

export type ClassSchedule = {
  [key in Class['day']]: Class[];
};
