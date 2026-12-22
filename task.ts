export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  title: string;
  category: string;
  deadline: string;
  priority: Priority;
  completed: boolean;
}

export interface TaskInput {
  title: string;
  category: string;
  deadline: string;
  priority: Priority;
  completed: boolean;
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};
