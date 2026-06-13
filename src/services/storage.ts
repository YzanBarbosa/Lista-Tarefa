import type { Task, Category, UserSession } from '../types';

const TASKS_KEY = 'todo_app_tasks';
const CATEGORIES_KEY = 'todo_app_categories';
const SESSION_KEY = 'todo_app_session';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'trabalho',
    name: 'Trabalho',
    color: 'blue',
    bgClass: 'bg-blue-50/80 text-blue-700 border-blue-150',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-100',
  },
  {
    id: 'pessoal',
    name: 'Pessoal',
    color: 'emerald',
    bgClass: 'bg-emerald-50/80 text-emerald-700 border-emerald-150',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-100',
  },
  {
    id: 'estudos',
    name: 'Estudos',
    color: 'indigo',
    bgClass: 'bg-indigo-50/80 text-indigo-700 border-indigo-150',
    textClass: 'text-indigo-700',
    borderClass: 'border-indigo-100',
  },
];

const getInitialTasks = (username: string): Task[] => {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return [
    {
      id: '1',
      title: 'Finalizar relatório mensal de desempenho',
      description: 'Reunir métricas da equipe de desenvolvimento e estruturar apresentação.',
      category: 'Trabalho',
      priority: 'high',
      dueDate: today,
      completed: false,
      createdAt: new Date().toISOString(),
      userId: username,
    },
    {
      id: '2',
      title: 'Comprar ingredientes para o jantar',
      description: 'Tomates, massa fresca, queijo parmesão e manjericão fresco.',
      category: 'Pessoal',
      priority: 'low',
      dueDate: today,
      completed: true,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      userId: username,
    },
    {
      id: '3',
      title: 'Estudar conceitos de clean architecture em React',
      description: 'Assistir aos vídeos sugeridos e fazer anotações no caderno técnico.',
      category: 'Estudos',
      priority: 'medium',
      dueDate: tomorrow,
      completed: false,
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      userId: username,
    },
    {
      id: '4',
      title: 'Revisar pendências da sprint anterior',
      description: 'Conversar com o time sobre os cards acumulados na coluna de testes.',
      category: 'Trabalho',
      priority: 'medium',
      dueDate: yesterday, // Atrasada de propósito para testar alertas visuais
      completed: false,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      userId: username,
    },
  ];
};

export const localStorageService = {
  // --- Sessão do Usuário ---
  getSession(): UserSession | null {
    const sessionStr = localStorage.getItem(SESSION_KEY);
    if (!sessionStr) return null;
    try {
      return JSON.parse(sessionStr);
    } catch {
      return null;
    }
  },

  setSession(session: UserSession | null): void {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  },

  // --- Categorias ---
  getCategories(): Category[] {
    const catsStr = localStorage.getItem(CATEGORIES_KEY);
    if (!catsStr) {
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    try {
      return JSON.parse(catsStr);
    } catch {
      return DEFAULT_CATEGORIES;
    }
  },

  saveCategory(category: Category): Category[] {
    const categories = this.getCategories();
    // Evita duplicatas pelo nome
    if (categories.some(c => c.name.toLowerCase() === category.name.toLowerCase())) {
      return categories;
    }
    const updated = [...categories, category];
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(updated));
    return updated;
  },

  // --- Tarefas (Tasks) ---
  getTasks(username: string): Task[] {
    const tasksStr = localStorage.getItem(TASKS_KEY);
    if (!tasksStr) {
      const initial = getInitialTasks(username);
      localStorage.setItem(TASKS_KEY, JSON.stringify(initial));
      return initial;
    }
    try {
      const allTasks: Task[] = JSON.parse(tasksStr);
      // Filtra tarefas do usuário atual (ou migra tarefas sem userId)
      return allTasks.filter(t => t.userId === username || !t.userId).map(t => ({ ...t, userId: username }));
    } catch {
      const initial = getInitialTasks(username);
      localStorage.setItem(TASKS_KEY, JSON.stringify(initial));
      return initial;
    }
  },

  saveTasks(tasks: Task[], username: string): void {
    // Carrega todas as tarefas para não apagar dados de outros usuários simulados
    const tasksStr = localStorage.getItem(TASKS_KEY);
    let allTasks: Task[] = [];
    if (tasksStr) {
      try {
        allTasks = JSON.parse(tasksStr);
      } catch {
        allTasks = [];
      }
    }
    // Remove as tarefas do usuário atual para reinseri-las atualizadas
    allTasks = allTasks.filter(t => t.userId !== username);
    allTasks = [...allTasks, ...tasks];
    localStorage.setItem(TASKS_KEY, JSON.stringify(allTasks));
  },
};
