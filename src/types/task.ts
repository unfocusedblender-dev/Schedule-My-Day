export interface Task {
  id: string;
  description: string;
  date: string; // "YYYY-MM-DD" format
  time: string; // "HH:mm" format
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  durationMinutes: number;
}
