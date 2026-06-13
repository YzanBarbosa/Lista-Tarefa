import { supabase } from './supabaseClient';
import type { Task, Category, Priority } from '../types';

// Categorias padrão do aplicativo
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

// Funções auxiliares para mapear do banco de dados para os tipos do TypeScript
const mapCategoryFromDB = (dbCat: any): Category => ({
  id: dbCat.id,
  name: dbCat.name,
  color: dbCat.color,
  bgClass: dbCat.bg_class,
  textClass: dbCat.text_class,
  borderClass: dbCat.border_class,
});

const mapCategoryToDB = (cat: Category, userId?: string) => ({
  id: cat.id,
  name: cat.name,
  color: cat.color,
  bg_class: cat.bgClass,
  text_class: cat.textClass,
  border_class: cat.borderClass,
  user_id: userId || null,
});

const mapTaskFromDB = (dbTask: any): Task => ({
  id: dbTask.id,
  title: dbTask.title,
  description: dbTask.description || '',
  category: dbTask.category,
  priority: dbTask.priority as Priority,
  dueDate: dbTask.due_date,
  completed: dbTask.completed,
  createdAt: dbTask.created_at,
  userId: dbTask.user_id,
});

// Gera tarefas padrão de demonstração para novos usuários
const getInitialTasks = (username: string) => {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return [
    {
      title: 'Finalizar relatório mensal de desempenho',
      description: 'Reunir métricas da equipe de desenvolvimento e estruturar apresentação.',
      category: 'Trabalho',
      priority: 'high' as Priority,
      due_date: today,
      completed: false,
      user_id: username,
    },
    {
      title: 'Comprar ingredientes para o jantar',
      description: 'Tomates, massa fresca, queijo parmesão e manjericão fresco.',
      category: 'Pessoal',
      priority: 'low' as Priority,
      due_date: today,
      completed: true,
      user_id: username,
    },
    {
      title: 'Estudar conceitos de clean architecture em React',
      description: 'Assistir aos vídeos sugeridos e fazer anotações no caderno técnico.',
      category: 'Estudos',
      priority: 'medium' as Priority,
      due_date: tomorrow,
      completed: false,
      user_id: username,
    },
    {
      title: 'Revisar pendências da sprint anterior',
      description: 'Conversar com o time sobre os cards acumulados na coluna de testes.',
      category: 'Trabalho',
      priority: 'medium' as Priority,
      due_date: yesterday,
      completed: false,
      user_id: username,
    },
  ];
};

export const supabaseService = {
  // --- Categorias ---
  async getCategories(username?: string): Promise<Category[]> {
    try {
      // Busca categorias globais (user_id is null) ou customizadas do usuário atual
      let query = supabase.from('categories').select('*');
      
      if (username) {
        query = query.or(`user_id.is.null,user_id.eq.${username}`);
      } else {
        query = query.is('user_id', null);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Se a tabela estiver vazia, insere as categorias padrão e as retorna
      if (!data || data.length === 0) {
        const dbDefaultCategories = DEFAULT_CATEGORIES.map(c => mapCategoryToDB(c));
        const { data: inserted, error: insertError } = await supabase
          .from('categories')
          .insert(dbDefaultCategories)
          .select();

        if (insertError) throw insertError;
        return (inserted || []).map(mapCategoryFromDB);
      }

      return data.map(mapCategoryFromDB);
    } catch (err) {
      console.error('Erro ao buscar categorias no Supabase:', err);
      // Retorna as categorias padrão localmente como fallback em caso de falha de conexão
      return DEFAULT_CATEGORIES;
    }
  },

  async createCategory(category: Category, username?: string): Promise<Category> {
    try {
      const dbCat = mapCategoryToDB(category, username);
      const { data, error } = await supabase
        .from('categories')
        .insert([dbCat])
        .select()
        .single();

      if (error) throw error;
      return mapCategoryFromDB(data);
    } catch (err) {
      console.error('Erro ao criar categoria no Supabase:', err);
      throw err;
    }
  },

  // --- Tarefas (Tasks) ---
  async getTasks(username: string): Promise<Task[]> {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', username)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Se o usuário não tiver tarefas no banco, inicializa com as tarefas de demonstração
      if (!data || data.length === 0) {
        const initialTasks = getInitialTasks(username);
        const { data: inserted, error: insertError } = await supabase
          .from('tasks')
          .insert(initialTasks)
          .select();

        if (insertError) throw insertError;
        return (inserted || []).map(mapTaskFromDB);
      }

      return data.map(mapTaskFromDB);
    } catch (err) {
      console.error(`Erro ao buscar tarefas do usuário ${username} no Supabase:`, err);
      throw err;
    }
  },

  async createTask(task: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    try {
      const dbTask = {
        title: task.title,
        description: task.description,
        category: task.category,
        priority: task.priority,
        due_date: task.dueDate,
        completed: task.completed,
        user_id: task.userId,
      };

      const { data, error } = await supabase
        .from('tasks')
        .insert([dbTask])
        .select()
        .single();

      if (error) throw error;
      return mapTaskFromDB(data);
    } catch (err) {
      console.error('Erro ao criar tarefa no Supabase:', err);
      throw err;
    }
  },

  async updateTask(id: string, data: Partial<Task>): Promise<Task> {
    try {
      const dbTask: any = {};
      if (data.title !== undefined) dbTask.title = data.title;
      if (data.description !== undefined) dbTask.description = data.description;
      if (data.category !== undefined) dbTask.category = data.category;
      if (data.priority !== undefined) dbTask.priority = data.priority;
      if (data.dueDate !== undefined) dbTask.due_date = data.dueDate;
      if (data.completed !== undefined) dbTask.completed = data.completed;
      if (data.userId !== undefined) dbTask.user_id = data.userId;

      const { data: updated, error } = await supabase
        .from('tasks')
        .update(dbTask)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return mapTaskFromDB(updated);
    } catch (err) {
      console.error(`Erro ao atualizar tarefa ${id} no Supabase:`, err);
      throw err;
    }
  },

  async deleteTask(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      console.error(`Erro ao excluir tarefa ${id} no Supabase:`, err);
      throw err;
    }
  },
};
