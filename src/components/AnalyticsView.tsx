import React from 'react';
import type { Task, Category } from '../types';
import { CheckCircle2, AlertCircle, Clock, ListTodo, TrendingUp, Award } from 'lucide-react';

interface AnalyticsViewProps {
  tasks: Task[];
  categories: Category[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ tasks, categories }) => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  
  // Verifica se a tarefa está atrasada
  const isOverdue = (task: Task) => {
    if (task.completed) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [year, month, day] = task.dueDate.split('-');
    const taskDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < today;
  };

  const overdue = tasks.filter(isOverdue).length;
  const realCompletionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Distribuição por Categoria
  const categoryStats = categories.map((cat) => {
    const catTasks = tasks.filter((t) => t.category.toLowerCase() === cat.name.toLowerCase());
    const catCompleted = catTasks.filter((t) => t.completed).length;
    const rate = catTasks.length > 0 ? Math.round((catCompleted / catTasks.length) * 100) : 0;
    return {
      ...cat,
      count: catTasks.length,
      completed: catCompleted,
      rate,
    };
  });

  // Distribuição por Prioridade
  const priorities = [
    { id: 'high', label: 'Alta', color: 'bg-rose-500', bgClass: 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-450' },
    { id: 'medium', label: 'Média', color: 'bg-amber-500', bgClass: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-450' },
    { id: 'low', label: 'Baixa', color: 'bg-slate-400', bgClass: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300' },
  ];

  const priorityStats = priorities.map((p) => {
    const prioTasks = tasks.filter((t) => t.priority === p.id);
    const prioCompleted = prioTasks.filter((t) => t.completed).length;
    const rate = prioTasks.length > 0 ? Math.round((prioCompleted / prioTasks.length) * 100) : 0;
    return {
      ...p,
      count: prioTasks.length,
      completed: prioCompleted,
      rate,
    };
  });

  // Geração de Mensagem Motivacional
  const getMotivationalMessage = () => {
    if (total === 0) return 'Crie algumas tarefas para ver suas análises de produtividade!';
    if (realCompletionRate === 100) return 'Incrível! Você concluiu 100% de todas as suas tarefas!';
    if (realCompletionRate >= 70) return 'Excelente trabalho! Você está mantendo um ótimo ritmo de conclusão.';
    if (realCompletionRate >= 40) return 'Bom progresso! Continue avançando nas tarefas pendentes.';
    return 'Um passo de cada vez. Comece pelas tarefas de alta prioridade!';
  };

  return (
    <div className="space-y-6">
      
      {/* Cards de Resumo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: total, icon: ListTodo, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900/30' },
          { label: 'Concluídas', value: completed, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/30' },
          { label: 'Pendentes', value: pending, icon: Clock, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/30' },
          { label: 'Atrasadas', value: overdue, icon: AlertCircle, color: 'text-rose-600 dark:text-rose-405 bg-rose-50 dark:bg-rose-950/30 border-rose-100 dark:border-rose-900/30' },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-soft-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-450 dark:text-slate-500 uppercase tracking-wider">{card.label}</span>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{card.value}</p>
              </div>
              <div className={`p-3 rounded-xl border ${card.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Seção Principal: Taxa de Conclusão e Mensagem */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card Progresso Circular */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-soft-sm flex flex-col items-center justify-center text-center space-y-4 md:col-span-1">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Taxa de Conclusão</h4>
          
          {/* Círculo de progresso em SVG */}
          <div className="relative flex items-center justify-center w-36 h-36">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="60"
                className="text-slate-100 dark:text-slate-800"
                strokeWidth="12"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r="60"
                className="text-blue-500 transition-all duration-1000 ease-out"
                strokeWidth="12"
                strokeDasharray={377}
                strokeDashoffset={377 - (377 * realCompletionRate) / 100}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">{realCompletionRate}%</span>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Concluído</span>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-450">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <span>Métricas em tempo real</span>
          </div>
        </div>

        {/* Card Insights e Dicas */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-soft-sm flex flex-col justify-between md:col-span-2 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
              <Award className="w-6 h-6 animate-bounce" />
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-205">Insights de Desempenho</h4>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed font-medium">
              {getMotivationalMessage()}
            </p>
          </div>

          {/* Dicas adicionais de produtividade baseadas nos dados reais */}
          <div className="p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 rounded-xl space-y-2">
            <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Recomendações Técnicas</h5>
            <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-1.5 list-disc list-inside">
              {overdue > 0 && (
                <li className="text-rose-600 dark:text-rose-400 font-medium">
                  Você tem <span className="font-bold">{overdue}</span> tarefa(s) atrasada(s). Foque em resolvê-las hoje!
                </li>
              )}
              {tasks.filter(t => t.priority === 'high' && !t.completed).length > 0 ? (
                <li>Priorize as tarefas marcadas com prioridade "Alta" para desobstruir seu dia.</li>
              ) : (
                <li>Excelente! Nenhuma tarefa pendente de alta prioridade no momento.</li>
              )}
              <li>Tente distribuir suas tarefas ao longo da semana para evitar gargalos em datas únicas.</li>
            </ul>
          </div>
        </div>

      </div>
      {/* Estatísticas por Categoria e Prioridade (Duas Colunas) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Distribuição por Categoria */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-soft-sm space-y-5">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3">
            Distribuição por Categoria
          </h4>
          <div className="space-y-4">
            {categoryStats.map((cat) => (
              <div key={cat.id} className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700 dark:text-slate-300 font-semibold">{cat.name}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {cat.completed}/{cat.count} concluídas ({cat.rate}%)
                  </span>
                </div>
                {/* Barra de progresso */}
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${cat.count > 0 ? (cat.completed / cat.count) * 100 : 0}%`,
                      backgroundColor:
                        cat.color === 'blue'
                          ? '#3b82f6'
                          : cat.color === 'emerald'
                          ? '#10b981'
                          : cat.color === 'indigo'
                          ? '#6366f1'
                          : cat.color === 'amber'
                          ? '#f59e0b'
                          : cat.color === 'rose'
                          ? '#f43f5e'
                          : '#64748b',
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Distribuição por Prioridade */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-soft-sm space-y-5">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3">
            Desempenho por Prioridade
          </h4>
          <div className="space-y-4">
            {priorityStats.map((p) => (
              <div key={p.id} className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-750 dark:text-slate-300 font-semibold">{p.label}</span>
                  <span className="text-slate-500 dark:text-slate-405">
                    {p.completed}/{p.count} concluídas ({p.rate}%)
                  </span>
                </div>
                {/* Barra de progresso */}
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${p.color} transition-all duration-500`}
                    style={{
                      width: `${p.count > 0 ? (p.completed / p.count) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
