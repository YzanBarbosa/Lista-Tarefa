import { useState, useEffect } from 'react';
import type { Task, Category, ActiveTab, UserSession } from './types';
import { localStorageService } from './services/storage';
import { supabaseService } from './services/supabaseService';
import { Navbar } from './components/Navbar';
import { LoginModal } from './components/LoginModal';
import { TaskList } from './components/TaskList';
import { TaskForm } from './components/TaskForm';
import { AnalyticsView } from './components/AnalyticsView';
import { CalendarView } from './components/CalendarView';

function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('tasks');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [defaultDateForNewTask, setDefaultDateForNewTask] = useState<string | null>(null);
  
  // Estados de carregamento e salvamento assíncronos (UX Premium)
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Tema Escuro / Claro
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('todo_app_theme');
    return (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'dark';
  });

  // Sincroniza a classe dark no elemento html e body
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
    localStorage.setItem('todo_app_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Carrega a sessão inicial (Login simulado mantido no LocalStorage)
  useEffect(() => {
    const activeSession = localStorageService.getSession();
    if (activeSession) {
      // Migração automática de Felipe Santos para Yzan Barbosa para comodidade do usuário
      if (activeSession.username === 'Felipe Santos') {
        const migratedSession = {
          ...activeSession,
          username: 'Yzan Barbosa',
        };
        localStorageService.setSession(migratedSession);
        setSession(migratedSession);
      } else {
        setSession(activeSession);
      }
    }
  }, []);

  // Carrega as tarefas e categorias quando a sessão estiver ativa
  useEffect(() => {
    const loadUserData = async () => {
      if (session) {
        setIsLoading(true);
        try {
          const userCategories = await supabaseService.getCategories(session.username);
          const userTasks = await supabaseService.getTasks(session.username);
          setCategories(userCategories);
          setTasks(userTasks);
        } catch (error) {
          console.error('Erro ao carregar dados do Supabase:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setTasks([]);
        setCategories([]);
        setIsLoading(false);
      }
    };
    loadUserData();
  }, [session]);

  const handleLogin = (username: string) => {
    const newSession = {
      username,
      loggedInAt: new Date().toISOString(),
    };
    localStorageService.setSession(newSession);
    setSession(newSession);
  };

  const handleLogout = () => {
    localStorageService.setSession(null);
    setSession(null);
    setActiveTab('tasks');
  };

  // --- Funções CRUD Assíncronas ---

  const handleToggleComplete = async (id: string) => {
    if (!session) return;
    
    // Atualização Otimista: responde instantaneamente na UI
    const originalTasks = [...tasks];
    const taskToToggle = tasks.find((t) => t.id === id);
    if (!taskToToggle) return;

    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);

    try {
      await supabaseService.updateTask(id, { completed: !taskToToggle.completed });
    } catch (err) {
      console.error('Erro ao atualizar conclusão da tarefa no Supabase:', err);
      // Reverte em caso de falha de conexão ou erro no banco
      setTasks(originalTasks);
    }
  };

  const handleSaveTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'completed' | 'userId'>) => {
    if (!session) return;
    setIsSaving(true);

    try {
      if (taskToEdit) {
        // Edição
        const updated = await supabaseService.updateTask(taskToEdit.id, taskData);
        setTasks(tasks.map((task) => (task.id === taskToEdit.id ? updated : task)));
      } else {
        // Criação
        const newTask = await supabaseService.createTask({
          ...taskData,
          completed: false,
          userId: session.username,
        });
        setTasks([newTask, ...tasks]);
      }
      setIsFormOpen(false);
      setTaskToEdit(null);
      setDefaultDateForNewTask(null);
    } catch (error) {
      console.error('Erro ao salvar tarefa no Supabase:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!session) return;

    // Atualização Otimista: remove instantaneamente da lista
    const originalTasks = [...tasks];
    setTasks(tasks.filter((task) => task.id !== id));

    try {
      await supabaseService.deleteTask(id);
    } catch (error) {
      console.error('Erro ao excluir tarefa do Supabase:', error);
      // Reverte em caso de falha
      setTasks(originalTasks);
    }
  };

  const handleEditClick = (task: Task) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  const handleAddCategory = async (name: string, color: string) => {
    if (!session) return;

    // Mapeamento dinâmico de cores para Tailwind CSS
    const tailwindColors: Record<string, { bg: string; text: string; border: string }> = {
      blue: { bg: 'bg-blue-50/80 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-150 dark:border-blue-900/40', text: 'text-blue-700 dark:text-blue-400', border: 'border-blue-100 dark:border-blue-900/30' },
      emerald: { bg: 'bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-150 dark:border-emerald-900/40', text: 'text-emerald-700 dark:text-emerald-400', border: 'border-emerald-100 dark:border-emerald-900/30' },
      indigo: { bg: 'bg-indigo-50/80 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 border-indigo-150 dark:border-indigo-900/40', text: 'text-indigo-700 dark:text-indigo-400', border: 'border-indigo-100 dark:border-indigo-900/30' },
      amber: { bg: 'bg-amber-50/80 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-150 dark:border-amber-900/40', text: 'text-amber-700 dark:text-amber-400', border: 'border-amber-100 dark:border-amber-900/30' },
      rose: { bg: 'bg-rose-50/80 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border-rose-150 dark:border-rose-900/40', text: 'text-rose-700 dark:text-rose-400', border: 'border-rose-100 dark:border-rose-900/30' },
      slate: { bg: 'bg-slate-50/80 dark:bg-slate-850/30 text-slate-700 dark:text-slate-400 border-slate-150 dark:border-slate-800/40', text: 'text-slate-700 dark:text-slate-400', border: 'border-slate-100 dark:border-slate-800/30' },
    };

    const colorScheme = tailwindColors[color] || tailwindColors.slate;

    const newCategory: Category = {
      id: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      color,
      bgClass: colorScheme.bg,
      textClass: colorScheme.text,
      borderClass: colorScheme.border,
    };

    try {
      const savedCategory = await supabaseService.createCategory(newCategory, session.username);
      setCategories([...categories, savedCategory]);
    } catch (error) {
      console.error('Erro ao salvar nova categoria no Supabase:', error);
      throw error; // Propaga o erro para o sub-formulário tratar localmente
    }
  };

  // Abre o formulário pré-configurando a data clicada no Calendário
  const handleAddTaskAtDate = (dateStr: string) => {
    setDefaultDateForNewTask(dateStr);
    setTaskToEdit(null); // Garante que é criação
    setIsFormOpen(true);
  };

  // Se não estiver logado, renderiza apenas o Login
  if (!session) {
    return <LoginModal onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-12 transition-all">
      
      {/* Barra de Navegação */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        username={session.username}
        onLogout={handleLogout}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Conteúdo Principal com Container Responsivo */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 dark:text-slate-400 font-medium animate-pulse">Buscando suas tarefas na nuvem...</p>
          </div>
        ) : (
          <>
            {/* Renderização Dinâmica das Abas */}
            {activeTab === 'tasks' && (
              <TaskList
                tasks={tasks}
                categories={categories}
                onToggleComplete={handleToggleComplete}
                onEdit={handleEditClick}
                onDelete={handleDeleteTask}
                onAddNewClick={() => {
                  setTaskToEdit(null);
                  setIsFormOpen(true);
                }}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsView tasks={tasks} categories={categories} />
            )}

            {activeTab === 'calendar' && (
              <CalendarView
                tasks={tasks}
                categories={categories}
                onToggleComplete={handleToggleComplete}
                onEdit={handleEditClick}
                onDelete={handleDeleteTask}
                onAddTaskAtDate={handleAddTaskAtDate}
              />
            )}
          </>
        )}

      </main>

      {/* Modal de Formulário (Criar / Editar) */}
      {isFormOpen && (
        <TaskForm
          categories={categories}
          onSave={handleSaveTask}
          onClose={() => {
            setIsFormOpen(false);
            setTaskToEdit(null);
            setDefaultDateForNewTask(null);
          }}
          taskToEdit={
            taskToEdit 
              ? taskToEdit 
              : defaultDateForNewTask 
              ? {
                  id: '',
                  title: '',
                  description: '',
                  category: categories[0]?.name || '',
                  priority: 'medium',
                  dueDate: defaultDateForNewTask,
                  completed: false,
                  createdAt: '',
                }
              : null
          }
          onAddCategory={handleAddCategory}
          isSaving={isSaving}
        />
      )}

    </div>
  );
}

export default App;
