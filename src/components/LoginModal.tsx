import React, { useState } from 'react';
import { CheckCircle2, User } from 'lucide-react';

interface LoginModalProps {
  onLogin: (username: string) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Por favor, insira um nome de usuário.');
      return;
    }
    if (username.trim().length < 3) {
      setError('O nome de usuário deve ter pelo menos 3 caracteres.');
      return;
    }
    setError('');
    onLogin(username.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-150/80 dark:bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-soft-lg border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all duration-300 scale-100">
        
        {/* Header/Banner do Modal */}
        <div className="px-6 pt-8 pb-6 text-center bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4 bg-white/10 rounded-2xl backdrop-blur-md">
            <CheckCircle2 className="w-10 h-10 text-white animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Gestor de Tarefas</h2>
          <p className="mt-1 text-sm text-blue-100">
            Organize seu dia, melhore sua produtividade
          </p>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2">
            <label htmlFor="username" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Nome de Usuário
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-450 dark:text-slate-500">
                <User className="w-5 h-5" />
              </div>
              <input
                type="text"
                id="username"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm bg-white dark:bg-slate-950"
                placeholder="Ex: Carlos Silva"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError('');
                }}
                maxLength={30}
              />
            </div>
            {error && (
              <p className="text-xs text-rose-500 font-medium mt-1">{error}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium shadow-soft-md hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 transform hover:-translate-y-0.5"
          >
            Entrar no Aplicativo
          </button>
        </form>

        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-850 text-center">
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Armazenamento 100% local e seguro no seu navegador.
          </span>
        </div>
      </div>
    </div>
  );
};
