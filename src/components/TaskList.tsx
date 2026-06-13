import React, { useState } from 'react';
import type { Task, Category } from '../types';
import { TaskItem } from './TaskItem';
import { Search, Plus, SlidersHorizontal, PlusCircle, ListTodo } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  categories: Category[];
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onAddNewClick: () => void;
}

type FilterStatus = 'all' | 'pending' | 'completed';
type SortOption = 'dueDate' | 'priority' | 'createdAt' | 'alphabetical';

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  categories,
  onToggleComplete,
  onEdit,
  onDelete,
  onAddNewClick,
}) => {
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Filtragem
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          task.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filter === 'all' || 
                          (filter === 'pending' && !task.completed) ||
                          (filter === 'completed' && task.completed);

    const matchesCategory = selectedCategoryFilter === 'all' || 
                            task.category.toLowerCase() === selectedCategoryFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Ordenação
  const priorityWeight = { high: 3, medium: 2, low: 1 };
  
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'dueDate') {
      return a.dueDate.localeCompare(b.dueDate);
    }
    if (sortBy === 'priority') {
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    }
    if (sortBy === 'createdAt') {
      return b.createdAt.localeCompare(a.createdAt);
    }
    if (sortBy === 'alphabetical') {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });

  return (
    <div className="space-y-6">
      
      {/* Controles: Busca, Adicionar, Filtros e Ordenação */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-soft-sm space-y-4">
        
        {/* Linha Superior: Busca e Botão Novo */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 dark:text-slate-100 placeholder-slate-450 dark:placeholder-slate-500 text-sm transition-all bg-slate-50/50 dark:bg-slate-950/50"
              placeholder="Buscar por título ou descrição..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <button
            onClick={onAddNewClick}
            className="flex items-center justify-center space-x-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-750 text-white rounded-xl text-sm font-semibold shadow-soft-sm hover:shadow-soft-md transition-all duration-300 transform hover:-translate-y-0.5 shrink-0"
          >
            <Plus className="w-5 h-5" />
            <span>Nova Tarefa</span>
          </button>
        </div>

        {/* Linha Inferior: Filtros de Status, Categorias e Ordenação */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          
          {/* Status Filters */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { id: 'all' as FilterStatus, label: 'Todas' },
              { id: 'pending' as FilterStatus, label: 'Pendentes' },
              { id: 'completed' as FilterStatus, label: 'Concluídas' },
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => setFilter(btn.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all shrink-0 ${
                  filter === btn.id
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-soft-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Filtros Auxiliares (Categoria e Ordenação) */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Categoria Select */}
            <div className="flex items-center space-x-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Categoria:</span>
              <select
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              >
                <option value="all">Todas</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Ordenação Select */}
            <div className="flex items-center space-x-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Ordenar por:</span>
              <select
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="dueDate">Data de Vencimento</option>
                <option value="priority">Prioridade</option>
                <option value="createdAt">Mais Recentes</option>
                <option value="alphabetical">Nome (A-Z)</option>
              </select>
            </div>

          </div>

        </div>

      </div>

      {/* Lista de Tarefas */}
      <div className="space-y-3">
        {sortedTasks.length > 0 ? (
          sortedTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              categories={categories}
              onToggleComplete={onToggleComplete}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        ) : (
          /* Estado Vazio */
          <div className="flex flex-col items-center justify-center py-16 px-4 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-center">
            <div className="flex items-center justify-center w-16 h-16 mb-4 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-450 rounded-2xl">
              {searchQuery ? (
                <Search className="w-8 h-8" />
              ) : (
                <ListTodo className="w-8 h-8" />
              )}
            </div>
            <h5 className="text-base font-bold text-slate-800 dark:text-slate-200">
              {searchQuery ? 'Nenhuma tarefa correspondente' : 'Tudo limpo por aqui!'}
            </h5>
            <p className="max-w-xs mt-1 text-sm text-slate-500 dark:text-slate-400">
              {searchQuery 
                ? 'Tente ajustar sua busca ou limpar os filtros para encontrar o que procura.' 
                : 'Não há tarefas nesta lista. Clique no botão abaixo para criar sua primeira tarefa!'}
            </p>
            {!searchQuery && (
              <button
                onClick={onAddNewClick}
                className="mt-5 flex items-center space-x-2 px-4 py-2 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-xl text-xs font-bold transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Criar Tarefa Inicial</span>
              </button>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
