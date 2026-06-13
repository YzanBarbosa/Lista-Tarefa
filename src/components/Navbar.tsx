import React from 'react';
import type { ActiveTab } from '../types';
import { CheckCircle2, LayoutDashboard, Calendar, LogOut, CheckSquare, Sun, Moon } from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  username: string;
  onLogout: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  username,
  onLogout,
  theme,
  toggleTheme,
}) => {
  // Pega as iniciais do nome de usuário para o avatar
  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const menuItems = [
    { id: 'tasks' as ActiveTab, label: 'Tarefas', icon: CheckSquare },
    { id: 'analytics' as ActiveTab, label: 'Análises', icon: LayoutDashboard },
    { id: 'calendar' as ActiveTab, label: 'Calendário', icon: Calendar },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-150 dark:border-slate-800 shadow-soft-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => setActiveTab('tasks')}>
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 text-white shadow-md">
              <CheckCircle2 className="w-5.5 h-5.5" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent hidden sm:block">
              TodoFlow
            </span>
          </div>

          {/* Navegação centralizada (Abas) */}
          <nav className="flex items-center space-x-1 sm:space-x-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 sm:px-4 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-450 shadow-soft-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-blue-600' : 'text-slate-400 dark:text-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Seção do Usuário, Alternador de Tema e Logout */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Perfil (Avatar + Nome no desktop) */}
            <div className="flex items-center space-x-2.5">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-950/40 dark:to-blue-950/40 text-indigo-700 dark:text-indigo-300 font-semibold text-xs border border-indigo-200/50 dark:border-indigo-800/30">
                {getInitials(username)}
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300 hidden md:block max-w-[120px] truncate">
                {username}
              </span>
            </div>

            {/* Alternador de Tema */}
            <button
              onClick={toggleTheme}
              className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-blue-500 dark:hover:text-blue-405 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all duration-200"
              title={theme === 'light' ? 'Ativar Modo Escuro' : 'Ativar Modo Claro'}
            >
              {theme === 'light' ? (
                <Moon className="w-4.5 h-4.5" />
              ) : (
                <Sun className="w-4.5 h-4.5 text-amber-500" />
              )}
            </button>

            {/* Divisor */}
            <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>

            {/* Botão Sair */}
            <button
              onClick={onLogout}
              className="flex items-center space-x-1 px-2.5 py-1.5 sm:px-3 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all duration-200"
              title="Sair da Conta"
            >
              <LogOut className="w-4.5 h-4.5" />
              <span className="text-xs font-semibold uppercase tracking-wider hidden sm:inline">Sair</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
