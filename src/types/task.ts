export interface Task {
  id: string;
  description: string;
  time: string; // "HH:mm" format
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  durationMinutes: number;
}
