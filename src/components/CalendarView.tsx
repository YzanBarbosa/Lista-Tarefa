import React, { useState } from 'react';
import type { Task, Category } from '../types';
import { ChevronLeft, ChevronRight, Calendar, Plus, CheckCircle2 } from 'lucide-react';
import { TaskItem } from './TaskItem';

interface CalendarViewProps {
  tasks: Task[];
  categories: Category[];
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onAddTaskAtDate: (dateStr: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  categories,
  onToggleComplete,
  onEdit,
  onDelete,
  onAddTaskAtDate,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  // Nome do mês atual
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  // Primeiro dia da semana do mês atual
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  // Quantidade de dias no mês atual
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Função para navegar pelos meses
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Retorna as tarefas associadas a uma data formatada YYYY-MM-DD
  const getTasksForDate = (dateStr: string) => {
    return tasks.filter((t) => t.dueDate === dateStr);
  };

  // Monta a grade de dias
  const renderCalendarDays = () => {
    const dayElements = [];

    // Células vazias para os dias que antecedem o 1º dia do mês
    for (let i = 0; i < firstDayOfMonth; i++) {
      dayElements.push(
        <div
          key={`empty-${i}`}
          className="min-h-[72px] p-2 bg-slate-50/45 dark:bg-slate-900/10 border border-slate-100/70 dark:border-slate-800/40 opacity-30 cursor-not-allowed"
        ></div>
      );
    }

    // Dias do mês
    for (let day = 1; day <= daysInMonth; day++) {
      const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayTasks = getTasksForDate(dayStr);
      const isSelected = dayStr === selectedDateStr;
      
      const todayStr = new Date().toISOString().split('T')[0];
      const isToday = dayStr === todayStr;

      dayElements.push(
        <div
          key={`day-${day}`}
          onClick={() => setSelectedDateStr(dayStr)}
          className={`min-h-[72px] p-2 border border-slate-100 dark:border-slate-800 flex flex-col justify-between cursor-pointer transition-all duration-200 ${
            isSelected 
              ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800 ring-1 ring-blue-300/40' 
              : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
          }`}
        >
          {/* Número do Dia */}
          <div className="flex justify-between items-center">
            <span
              className={`text-xs font-bold w-5.5 h-5.5 rounded-full flex items-center justify-center ${
                isToday
                  ? 'bg-blue-600 text-white shadow-sm'
                  : isSelected
                  ? 'text-blue-700 dark:text-blue-400 font-extrabold'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {day}
            </span>
            {dayTasks.length > 0 && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                {dayTasks.length}
              </span>
            )}
          </div>

          {/* Dots/Indicadores de Tarefas por Categoria */}
          <div className="flex flex-wrap gap-1 mt-2.5 overflow-hidden max-h-[22px]">
            {dayTasks.map((t) => {
              const catDetails = categories.find(
                (c) => c.name.toLowerCase() === t.category.toLowerCase()
              );
              let dotColor = 'bg-slate-400';
              if (catDetails?.color === 'blue') dotColor = 'bg-blue-500';
              else if (catDetails?.color === 'emerald') dotColor = 'bg-emerald-500';
              else if (catDetails?.color === 'indigo') dotColor = 'bg-indigo-500';
              else if (catDetails?.color === 'amber') dotColor = 'bg-amber-500';
              else if (catDetails?.color === 'rose') dotColor = 'bg-rose-500';

              return (
                <div
                  key={t.id}
                  className={`w-1.5 h-1.5 rounded-full ${dotColor} ${t.completed ? 'opacity-30' : ''}`}
                  title={`${t.title} (${t.category})`}
                ></div>
              );
            })}
          </div>
        </div>
      );
    }

    return dayElements;
  };

  const tasksForSelectedDate = getTasksForDate(selectedDateStr);
  
  // Formata a data selecionada por extenso para exibição amigável
  const formatSelectedDateFull = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-');
    const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
    return date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Grade do Calendário (Ocupa 2 colunas no desktop) */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-soft-sm overflow-hidden flex flex-col">
        
        {/* Cabeçalho do Calendário */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
          <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200">
            <Calendar className="w-5 h-5 text-blue-600" />
            <h4 className="font-bold text-sm uppercase tracking-wider">
              {monthNames[month]} de {year}
            </h4>
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={prevMonth}
              className="p-1.5 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextMonth}
              className="p-1.5 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Grade dos Dias de Semana */}
        <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/10 text-center py-2 text-xs font-bold text-slate-500 dark:text-slate-450 uppercase tracking-wider">
          {daysOfWeek.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Grade dos Dias */}
        <div className="grid grid-cols-7 flex-1">
          {renderCalendarDays()}
        </div>

      </div>

      {/* Painel Lateral de Tarefas do Dia Selecionado */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-soft-sm flex flex-col h-full space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Tarefas para</span>
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 capitalize">
            {formatSelectedDateFull(selectedDateStr)}
          </h4>
        </div>

        {/* Lista de tarefas do dia */}
        <div className="flex-1 overflow-y-auto space-y-3 max-h-[300px] lg:max-h-[380px] pr-1">
          {tasksForSelectedDate.length > 0 ? (
            tasksForSelectedDate.map((task) => (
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
            /* Estado Vazio para o Dia */
            <div className="flex flex-col items-center justify-center py-10 px-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-center text-slate-400 dark:text-slate-500">
              <CheckCircle2 className="w-8 h-8 text-slate-350 dark:text-slate-600 mb-2" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-350">Nenhuma tarefa agendada</p>
              <p className="text-[11px] text-slate-450 mt-0.5">Você está livre de compromissos para esta data!</p>
            </div>
          )}
        </div>

        {/* Botão rápido para adicionar tarefa neste dia */}
        <button
          onClick={() => onAddTaskAtDate(selectedDateStr)}
          className="w-full flex items-center justify-center space-x-2 py-3 border border-dashed border-blue-300 dark:border-blue-800 hover:border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-955/20 rounded-xl text-xs font-bold transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Agendar para este Dia</span>
        </button>
      </div>

    </div>
  );
};
