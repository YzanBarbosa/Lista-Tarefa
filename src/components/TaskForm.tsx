import React, { useState, useEffect } from 'react';
import type { Task, Category, Priority } from '../types';
import { Calendar, Tag, AlertCircle, Plus, X, Check } from 'lucide-react';

interface TaskFormProps {
  categories: Category[];
  onSave: (taskData: Omit<Task, 'id' | 'createdAt' | 'completed' | 'userId'>) => void;
  onClose: () => void;
  taskToEdit?: Task | null;
  onAddCategory: (name: string, color: string) => Promise<void>;
  isSaving?: boolean;
}

const AVAILABLE_COLORS = [
  { name: 'blue', label: 'Azul', bg: 'bg-blue-50/80', text: 'text-blue-700', border: 'border-blue-100', dot: 'bg-blue-500' },
  { name: 'emerald', label: 'Verde', bg: 'bg-emerald-50/80', text: 'text-emerald-700', border: 'border-emerald-100', dot: 'bg-emerald-500' },
  { name: 'indigo', label: 'Roxo', bg: 'bg-indigo-50/80', text: 'text-indigo-700', border: 'border-indigo-100', dot: 'bg-indigo-500' },
  { name: 'amber', label: 'Amarelo', bg: 'bg-amber-50/80', text: 'text-amber-700', border: 'border-amber-100', dot: 'bg-amber-500' },
  { name: 'rose', label: 'Rosa', bg: 'bg-rose-50/80', text: 'text-rose-700', border: 'border-rose-100', dot: 'bg-rose-500' },
  { name: 'slate', label: 'Cinza', bg: 'bg-slate-50/80', text: 'text-slate-700', border: 'border-slate-100', dot: 'bg-slate-500' },
];

export const TaskForm: React.FC<TaskFormProps> = ({
  categories,
  onSave,
  onClose,
  taskToEdit,
  onAddCategory,
  isSaving = false,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  // Estados para criação dinâmica de categorias
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('blue');
  const [catError, setCatError] = useState('');
  const [isSavingCategory, setIsSavingCategory] = useState(false);

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description);
      setCategory(taskToEdit.category);
      setPriority(taskToEdit.priority);
      setDueDate(taskToEdit.dueDate);
    } else {
      setTitle('');
      setDescription('');
      setCategory(categories[0]?.name || '');
      setPriority('medium');
      // Define a data padrão como hoje
      setDueDate(new Date().toISOString().split('T')[0]);
    }
  }, [taskToEdit, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('O título da tarefa é obrigatório.');
      return;
    }
    if (!category) {
      setError('Por favor, selecione uma categoria.');
      return;
    }
    if (!dueDate) {
      setError('Por favor, selecione uma data de conclusão.');
      return;
    }
    setError('');
    onSave({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      dueDate,
    });
  };

  const handleCreateCategory = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      setCatError('Insira o nome da categoria.');
      return;
    }
    if (categories.some(c => c.name.toLowerCase() === newCatName.trim().toLowerCase())) {
      setCatError('Essa categoria já existe.');
      return;
    }
    setIsSavingCategory(true);
    try {
      await onAddCategory(newCatName.trim(), newCatColor);
      setCategory(newCatName.trim());
      setNewCatName('');
      setCatError('');
      setShowAddCategory(false);
    } catch (err) {
      setCatError('Erro ao criar categoria no banco.');
    } finally {
      setIsSavingCategory(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-soft-lg border border-slate-100 dark:border-slate-805 overflow-hidden transform transition-all duration-300">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            {taskToEdit ? 'Editar Tarefa' : 'Nova Tarefa'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-xl text-sm">
              <AlertCircle className="w-4.5 h-4.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Título */}
          <div className="space-y-1">
            <label htmlFor="task-title" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Título da Tarefa *
            </label>
            <input
              type="text"
              id="task-title"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 dark:text-slate-100 placeholder-slate-405 dark:placeholder-slate-500 text-sm transition-all bg-white dark:bg-slate-950"
              placeholder="O que você precisa fazer?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          {/* Descrição */}
          <div className="space-y-1">
            <label htmlFor="task-desc" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Descrição (Opcional)
            </label>
            <textarea
              id="task-desc"
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 dark:text-slate-100 placeholder-slate-405 dark:placeholder-slate-500 text-sm transition-all resize-none bg-white dark:bg-slate-950"
              placeholder="Adicione notas adicionais sobre a tarefa..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Categoria e Data de Vencimento (Duas colunas no desktop) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Categoria */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label htmlFor="task-cat" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Categoria
                </label>
                {!showAddCategory && (
                  <button
                    type="button"
                    onClick={() => setShowAddCategory(true)}
                    className="flex items-center text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800"
                  >
                    <Plus className="w-3 h-3 mr-0.5" />
                    Nova
                  </button>
                )}
              </div>

              {!showAddCategory ? (
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-450 dark:text-slate-500">
                    <Tag className="w-4 h-4" />
                  </div>
                  <select
                    id="task-cat"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 dark:text-slate-100 text-sm transition-all appearance-none bg-white dark:bg-slate-950"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 dark:text-slate-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                    </svg>
                  </div>
                </div>
              ) : (
                /* Sub-formulário para adicionar categoria rápida */
                <div className="p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2.5">
                  <input
                    type="text"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                    placeholder="Nome da categoria..."
                    value={newCatName}
                    onChange={(e) => {
                      setNewCatName(e.target.value);
                      if (catError) setCatError('');
                    }}
                    maxLength={15}
                  />
                  {catError && <p className="text-[10px] text-rose-500 mt-1 font-semibold">{catError}</p>}
                  
                  {/* Seleção de cor */}
                  <div className="flex flex-wrap gap-1.5">
                    {AVAILABLE_COLORS.map((colorObj) => (
                      <button
                        key={colorObj.name}
                        type="button"
                        onClick={() => setNewCatColor(colorObj.name)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${colorObj.dot} border ${
                          newCatColor === colorObj.name ? 'ring-2 ring-blue-500 border-white scale-110' : 'border-transparent opacity-85'
                        }`}
                        title={colorObj.label}
                      >
                        {newCatColor === colorObj.name && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="flex space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCreateCategory}
                      disabled={isSavingCategory}
                      className={`flex-1 py-1 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-750 transition-colors flex items-center justify-center space-x-1 ${
                        isSavingCategory ? 'opacity-75 cursor-not-allowed' : ''
                      }`}
                    >
                      {isSavingCategory ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                          <span>Criando...</span>
                        </>
                      ) : (
                        <span>Criar</span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddCategory(false);
                        setNewCatName('');
                        setCatError('');
                      }}
                      disabled={isSavingCategory}
                      className={`flex-1 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors ${
                        isSavingCategory ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Data de Vencimento */}
            <div className="space-y-1">
              <label htmlFor="task-date" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Data Limite
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-450 dark:text-slate-500">
                  <Calendar className="w-4 h-4" />
                </div>
                <input
                  type="date"
                  id="task-date"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800 dark:text-slate-100 text-sm transition-all bg-white dark:bg-slate-950"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

          </div>

          {/* Prioridade */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Nível de Prioridade
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { value: 'low' as Priority, label: 'Baixa', color: 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 active:bg-slate-300', activeBg: 'bg-slate-150 dark:bg-slate-700 border-slate-400 dark:border-slate-500 font-semibold ring-1 ring-slate-400' },
                { value: 'medium' as Priority, label: 'Média', color: 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 dark:hover:bg-amber-900/30 border-amber-200 dark:border-amber-900/30 text-amber-700 dark:text-amber-400 active:bg-amber-200', activeBg: 'bg-amber-100/70 dark:bg-amber-900/60 border-amber-400 dark:border-amber-500 font-semibold ring-1 ring-amber-400' },
                { value: 'high' as Priority, label: 'Alta', color: 'bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 active:bg-rose-250', activeBg: 'bg-rose-100/70 dark:bg-rose-900/60 border-rose-450 dark:border-rose-505 font-semibold ring-1 ring-rose-450' }
              ].map((p) => {
                const isSelected = priority === p.value;
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPriority(p.value)}
                    className={`py-2 px-3 border rounded-xl text-sm text-center transition-all ${
                      isSelected ? p.activeBg : `${p.color} opacity-75`
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ações (Cancelar / Salvar) */}
          <div className="flex space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className={`flex-1 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors bg-white dark:bg-slate-900 ${
                isSaving ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`flex-1 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium shadow-soft-md hover:from-blue-600 hover:to-indigo-750 transition-all transform hover:-translate-y-0.5 flex items-center justify-center space-x-2 ${
                isSaving ? 'opacity-75 cursor-not-allowed' : ''
              }`}
            >
              {isSaving ? (
                <>
                  <span className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>{taskToEdit ? 'Salvando...' : 'Criando...'}</span>
                </>
              ) : (
                <span>{taskToEdit ? 'Salvar Alterações' : 'Criar Tarefa'}</span>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
