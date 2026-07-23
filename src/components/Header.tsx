import React from 'react';
import { Menu, RefreshCw, Calendar, User, Shield } from 'lucide-react';
import { AppConfig } from '../types';

interface HeaderProps {
  config: AppConfig;
  activeTabLabel: string;
  isSyncing: boolean;
  onSync: () => void;
  onOpenUserModal: () => void;
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  activeTabLabel,
  isSyncing,
  onSync,
  onOpenUserModal,
  onOpenMobileMenu,
}) => {
  const todayFormatted = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-gray-200/80 px-4 sm:px-6 py-3 flex items-center justify-between text-slate-800 shadow-xs">
      {/* Left side: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 lg:hidden transition-colors cursor-pointer"
          title="Abrir Menu"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div>
          <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
            <span>{activeTabLabel}</span>
          </h2>
          <p className="text-xs text-slate-500 hidden sm:flex items-center gap-1 capitalize">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {todayFormatted}
          </p>
        </div>
      </div>

      {/* Right side: Actions & User Info */}
      <div className="flex items-center gap-3">
        {/* Sync Button */}
        <button
          onClick={onSync}
          disabled={isSyncing}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-xs transition-all disabled:opacity-50 cursor-pointer"
          title="Sincronizar com Google Apps Script"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">
            {isSyncing ? 'Sincronizando...' : 'Sincronizar Planilha'}
          </span>
        </button>

        {/* User Account Quick Modal Switch */}
        <button
          onClick={onOpenUserModal}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 text-emerald-900 border border-emerald-200 text-xs font-semibold transition-colors cursor-pointer"
        >
          <User className="w-3.5 h-3.5 text-emerald-600" />
          <span className="hidden md:inline max-w-[140px] truncate">{config.userName || config.userEmail}</span>
          <span
            className={`px-1.5 py-0.5 text-[10px] rounded font-bold uppercase tracking-wider ${
              config.isUserAdmin ? 'bg-amber-100 text-amber-800 border border-amber-300/60' : 'bg-blue-100 text-blue-800 border border-blue-300/60'
            }`}
          >
            {config.isUserAdmin ? 'Admin' : 'Colaborador'}
          </span>
        </button>
      </div>
    </header>
  );
};
