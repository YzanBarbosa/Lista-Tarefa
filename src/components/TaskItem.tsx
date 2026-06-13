import React from 'react';
import type { Task, Category } from '../types';
import { Calendar, Trash2, Edit2, AlertCircle } from 'lucide-react';

interface TaskItemProps {
  task: Task;
  categories: Category[];
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  categories,
  onToggleComplete,
  onEdit,
  onDelete,
}) => {
  // Encontra as classes CSS da categoria
  const categoryDetails = categories.find(
    (c) => c.name.toLowerCase() === task.category.toLowerCase()
  );

  // Mapeamento dinâmico de cores para categorias para suportar dark mode mesmo com categorias salvas legadas
  const getCategoryClasses = (cat?: Category) => {
    if (!cat) return 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-150 dark:border-slate-750';
    
    const tailwindColors: Record<string, string> = {
      blue: 'bg-blue-50/80 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-150 dark:border-blue-900/40',
      emerald: 'bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-150 dark:border-emerald-900/40',
      indigo: 'bg-indigo-50/80 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 border-indigo-150 dark:border-indigo-900/40',
      amber: 'bg-amber-50/80 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-150 dark:border-amber-900/40',
      rose: 'bg-rose-50/80 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border-rose-150 dark:border-rose-900/40',
      slate: 'bg-slate-50/80 dark:bg-slate-800/85 text-slate-700 dark:text-slate-400 border-slate-150 dark:border-slate-750',
    };
    
    return tailwindColors[cat.color] || tailwindColors.slate;
  };

  const categoryBg = getCategoryClasses(categoryDetails);
  
  // Mapeamento de prioridades com variantes dark
  const priorityMap = {
    high: {
      label: 'ALTA',
      classes: 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border-rose-100 dark:border-rose-900/40',
    },
    medium: {
      label: 'MÉDIA',
      classes: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-900/40',
    },
    low: {
      label: 'BAIXA',
      classes: 'bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-400 border-slate-200 dark:border-slate-700',
    },
  };

  const priorityDetails = priorityMap[task.priority];

  // Formata a data para pt-BR (ex: "11 de Jun")
  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });
  };

  // Verifica se a tarefa está atrasada
  const isOverdue = () => {
    if (task.completed) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [year, month, day] = task.dueDate.split('-');
    const taskDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < today;
  };

  const overdue = isOverdue();

  return (
    <div
      className={`group relative flex items-start space-x-4 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-soft-sm transition-all duration-300 hover:shadow-soft-md hover:border-slate-200 dark:hover:border-slate-700 ${
        task.completed ? 'opacity-55' : ''
      }`}
    >
      {/* Checkbox Customizado */}
      <div className="flex items-center h-6 shrink-0 mt-0.5">
        <label className="relative flex items-center justify-center cursor-pointer">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggleComplete(task.id)}
            className="sr-only custom-checkbox"
          />
          {/* Caixa visual */}
          <div
            className={`w-5.5 h-5.5 rounded-lg border-2 flex items-center justify-center transition-all duration-200 ${
              task.completed
                ? 'bg-blue-600 border-blue-600 scale-100'
                : 'border-slate-300 dark:border-slate-700 hover:border-blue-500 bg-white dark:bg-slate-950 hover:scale-105'
            }`}
          >
            {/* Ícone de Checkmark em SVG */}
            <svg
              className={`w-3.5 h-3.5 text-white transition-transform duration-250 ${
                task.completed ? 'scale-100' : 'scale-0'
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </label>
      </div>

      {/* Conteúdo Central */}
      <div className="flex-1 min-w-0 space-y-2">
        {/* Título e Tags */}
        <div className="space-y-1">
          <h4
            className={`text-sm font-semibold text-slate-800 dark:text-slate-200 break-words leading-relaxed ${
              task.completed ? 'line-through text-slate-400 dark:text-slate-550' : ''
            }`}
          >
            {task.title}
          </h4>
          
          {task.description && (
            <p
              className={`text-xs text-slate-500 dark:text-slate-400 break-words leading-normal line-clamp-2 ${
                task.completed ? 'line-through text-slate-400/80 dark:text-slate-550' : ''
              }`}
            >
              {task.description}
            </p>
          )}
        </div>

        {/* Tags e Metadados (Data, Categoria, Prioridade) */}
        <div className="flex flex-wrap gap-2 items-center text-xs pt-1">
          {/* Tag Categoria */}
          <span className={`px-2 py-0.5 rounded-lg font-semibold border text-[10px] uppercase tracking-wide ${categoryBg}`}>
            {task.category}
          </span>

          {/* Tag Prioridade */}
          <span className={`px-2 py-0.5 rounded-lg font-semibold border text-[10px] uppercase tracking-wide ${priorityDetails.classes}`}>
            {priorityDetails.label}
          </span>

          {/* Data com ícone de calendário */}
          <span
            className={`flex items-center space-x-1 font-medium ${
              overdue
                ? 'text-rose-600 dark:text-rose-450 bg-rose-50/70 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 px-1.5 py-0.5 rounded-lg'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-[11px]">{formatDate(task.dueDate)}</span>
            {overdue && (
              <span className="flex items-center font-bold text-[9px] uppercase tracking-wider text-rose-700 dark:text-rose-450 pl-1 shrink-0">
                <AlertCircle className="w-3.5 h-3.5 mr-0.5 shrink-0" />
                Atrasada
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Ações (Editar e Deletar) */}
      <div className="flex space-x-1 shrink-0 self-center opacity-0 group-hover:opacity-100 md:transition-opacity md:duration-200">
        <button
          onClick={() => onEdit(task)}
          className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-405 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
          title="Editar Tarefa"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-405 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
          title="Excluir Tarefa"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
