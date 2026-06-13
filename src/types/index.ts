export type Priority = 'high' | 'medium' | 'low';

export interface Category {
  id: string;
  name: string;
  color: string; // identificador de cor base
  bgClass: string; // classe de background do Tailwind
  textClass: string; // classe de texto do Tailwind
  borderClass: string; // classe de borda do Tailwind
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string; // nome ou id da categoria
  priority: Priority;
  dueDate: string; // formato YYYY-MM-DD
  completed: boolean;
  createdAt: string; // timestamp ISO
  userId?: string; // associado a um usuário
}

export type ActiveTab = 'tasks' | 'analytics' | 'calendar';

export interface UserSession {
  username: string;
  loggedInAt: string;
}
