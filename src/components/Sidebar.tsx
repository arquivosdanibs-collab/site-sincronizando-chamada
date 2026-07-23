import React from 'react';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  Award,
  Cake,
  FileText,
  ShieldCheck,
  Settings,
  RefreshCw,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { AppConfig } from '../types';

export type TabType =
  | 'dashboard'
  | 'athletes'
  | 'attendance'
  | 'evaluation'
  | 'evasion'
  | 'reports'
  | 'access'
  | 'settings';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  config: AppConfig;
  lastSyncedAt?: string;
  isSyncing: boolean;
  onSync: () => void;
  onOpenUserModal: () => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  config,
  lastSyncedAt,
  isSyncing,
  onSync,
  onOpenUserModal,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const menuItems: { id: TabType; label: string; icon: React.FC<{ className?: string }>; adminOnly?: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'athletes', label: 'Gestão de Atletas', icon: Users },
    { id: 'attendance', label: 'Chamada (Presença)', icon: ClipboardCheck },
    { id: 'evaluation', label: 'Avaliação Técnica', icon: Award },
    { id: 'evasion', label: 'Aniversários & Evasão', icon: Cake },
    { id: 'reports', label: 'Relatórios & PDFs', icon: FileText },
    { id: 'access', label: 'Controle de Acesso', icon: ShieldCheck },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  const handleSelectTab = (tab: TabType) => {
    setActiveTab(tab);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-slate-900 border-r border-slate-800 text-slate-100 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl bg-green-500 text-white flex items-center justify-center text-2xl shadow-lg shadow-green-500/20 shrink-0 font-bold"
            >
              <span>{config.logoEmoji || '⚽'}</span>
            </div>
            <div className="overflow-hidden">
              <h1 className="font-bold text-slate-100 text-base leading-tight truncate">
                {config.appName || 'Escolinha de Futebol'}
              </h1>
              <p className="text-xs text-slate-400 truncate flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                Sistema Web Oficial
              </p>
            </div>
          </div>
        </div>

        {/* User Badge */}
        <div className="mx-4 my-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between group hover:bg-slate-800 transition-colors cursor-pointer"
          onClick={onOpenUserModal}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
              config.isUserAdmin ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
            }`}>
              {config.isUserAdmin ? 'ADM' : 'COL'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-slate-200 truncate">{config.userName || 'Usuário'}</p>
              <p className="text-[11px] text-slate-400 truncate">{config.userEmail}</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors" />
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-green-500 text-white shadow-md shadow-green-500/20 font-bold'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.id === 'access' && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-md uppercase font-bold tracking-wider ${
                    config.isUserAdmin ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {config.isUserAdmin ? 'Admin' : 'Ver'}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sync & Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 space-y-3">
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${config.sheetsSyncEnabled ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                Nuvem / Google Sheets
              </span>
              <button
                onClick={onSync}
                disabled={isSyncing}
                title="Sincronizar agora com Google Apps Script"
                className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              {lastSyncedAt
                ? `Última sinc: ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : 'Sincronização pendente'}
            </p>
          </div>

          <button
            onClick={onOpenUserModal}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs text-slate-400 hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-800/50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Alternar Conta / E-mail</span>
          </button>
        </div>
      </aside>
    </>
  );
};
