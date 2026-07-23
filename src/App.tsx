import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, Athlete, Presence, Evaluation, AllowedUser, AppConfig } from './types';
import { loadLocalState, saveLocalState, syncWithGoogleSheets } from './utils/storage';
import { DEFAULT_CONFIG, INITIAL_ALLOWED_USERS, INITIAL_ATHLETES, INITIAL_PRESENCE, INITIAL_EVALUATIONS } from './utils/defaults';
import { Sidebar, TabType } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { AthleteManagement } from './components/AthleteManagement';
import { AttendanceModule } from './components/AttendanceModule';
import { EvaluationModule } from './components/EvaluationModule';
import { BirthdaysAndEvasion } from './components/BirthdaysAndEvasion';
import { ReportsModule } from './components/ReportsModule';
import { AccessControl } from './components/AccessControl';
import { SettingsModule } from './components/SettingsModule';
import { UserLoginModal } from './components/UserLoginModal';
import { PrintSheetModal } from './components/PrintSheetModal';

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadLocalState());
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isSyncing, setIsSyncing] = useState(false);

  // Modals state
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [selectedAthleteForPrint, setSelectedAthleteForPrint] = useState<Athlete | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Direct modal triggers
  const [directNewAthleteModal, setDirectNewAthleteModal] = useState(false);
  const [directNewEvaluationModal, setDirectNewEvaluationModal] = useState(false);

  // Auto-save state changes to LocalStorage
  useEffect(() => {
    saveLocalState(appState);
  }, [appState]);

  // Tab Labels Map
  const tabLabels: Record<TabType, string> = {
    dashboard: 'Painel Geral - Dashboard',
    athletes: 'Gestão de Atletas',
    attendance: 'Chamada de Frequência',
    evaluation: 'Avaliação Técnica',
    evasion: 'Aniversariantes & Controle de Evasão',
    reports: 'Relatórios & PDFs A4',
    access: 'Controle de Acesso',
    settings: 'Configurações do Sistema',
  };

  // Sync Action
  const handleSync = async () => {
    setIsSyncing(true);
    const result = await syncWithGoogleSheets(appState);
    setIsSyncing(false);

    if (result.success && result.updatedState) {
      setAppState(result.updatedState);
      alert(result.message);
    } else {
      alert(result.message);
    }
  };

  // State update helpers
  const handleSaveAthlete = (athlete: Athlete) => {
    setAppState((prev) => {
      const exists = prev.athletes.some((a) => a.id === athlete.id);
      const updatedAthletes = exists
        ? prev.athletes.map((a) => (a.id === athlete.id ? athlete : a))
        : [athlete, ...prev.athletes];

      return {
        ...prev,
        athletes: updatedAthletes,
      };
    });
  };

  const handleDeleteAthlete = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      athletes: prev.athletes.filter((a) => a.id !== id),
      deletedIds: [...prev.deletedIds, id],
    }));
  };

  const handleSavePresenceList = (newItems: Presence[]) => {
    setAppState((prev) => {
      // replace existing logs matching same athlete and date or append
      const updatedMap = new Map(prev.presence.map((p) => [`${p.athleteId}-${p.date}`, p]));
      newItems.forEach((item) => {
        updatedMap.set(`${item.athleteId}-${item.date}`, item);
      });

      return {
        ...prev,
        presence: Array.from(updatedMap.values()),
      };
    });
  };

  const handleSaveEvaluation = (evaluation: Evaluation) => {
    setAppState((prev) => ({
      ...prev,
      evaluations: [evaluation, ...prev.evaluations],
    }));
  };

  const handleAddAllowedUser = (user: AllowedUser) => {
    setAppState((prev) => ({
      ...prev,
      allowedUsers: [...prev.allowedUsers, user],
    }));
  };

  const handleRemoveAllowedUser = (email: string) => {
    setAppState((prev) => ({
      ...prev,
      allowedUsers: prev.allowedUsers.filter((u) => u.email.toLowerCase() !== email.toLowerCase()),
    }));
  };

  const handleUpdateConfig = (updated: Partial<AppConfig>) => {
    setAppState((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        ...updated,
      },
    }));
  };

  const handleResetToDefaults = () => {
    if (confirm('Deseja realmente restaurar todas as configurações e dados para a versão de demonstração inicial?')) {
      const resetState: AppState = {
        athletes: INITIAL_ATHLETES,
        presence: INITIAL_PRESENCE,
        evaluations: INITIAL_EVALUATIONS,
        allowedUsers: INITIAL_ALLOWED_USERS,
        config: DEFAULT_CONFIG,
        deletedIds: [],
      };
      setAppState(resetState);
      saveLocalState(resetState);
      alert('Dados restaurados para o padrão com sucesso!');
    }
  };

  const handleExportBackup = () => {
    try {
      const jsonString = JSON.stringify(appState, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      const appNameClean = (appState.config.appName || 'escolinha')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '_');
      link.href = url;
      link.download = `backup_${appNameClean}_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erro ao gerar arquivo de backup:', err);
      alert('Não foi possível gerar o backup dos dados.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col lg:flex-row antialiased font-sans selection:bg-emerald-500 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        config={appState.config}
        lastSyncedAt={appState.lastSyncedAt}
        isSyncing={isSyncing}
        onSync={handleSync}
        onOpenUserModal={() => setIsUserModalOpen(true)}
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0 min-h-screen">
        <Header
          config={appState.config}
          activeTabLabel={tabLabels[activeTab]}
          isSyncing={isSyncing}
          onSync={handleSync}
          onOpenUserModal={() => setIsUserModalOpen(true)}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {activeTab === 'dashboard' && (
                <Dashboard
                  athletes={appState.athletes}
                  presence={appState.presence}
                  evaluations={appState.evaluations}
                  config={appState.config}
                  setActiveTab={setActiveTab}
                  onOpenNewAthleteModal={() => {
                    setActiveTab('athletes');
                    setDirectNewAthleteModal(true);
                  }}
                  onOpenNewEvaluationModal={() => {
                    setActiveTab('evaluation');
                    setDirectNewEvaluationModal(true);
                  }}
                />
              )}

              {activeTab === 'athletes' && (
                <AthleteManagement
                  athletes={appState.athletes}
                  config={appState.config}
                  onSaveAthlete={handleSaveAthlete}
                  onDeleteAthlete={handleDeleteAthlete}
                  onSelectForPrint={(athlete) => setSelectedAthleteForPrint(athlete)}
                  isOpenModalDirectly={directNewAthleteModal}
                  onCloseDirectModal={() => setDirectNewAthleteModal(false)}
                />
              )}

              {activeTab === 'attendance' && (
                <AttendanceModule
                  athletes={appState.athletes}
                  presenceLogs={appState.presence}
                  config={appState.config}
                  onSavePresenceList={handleSavePresenceList}
                />
              )}

              {activeTab === 'evaluation' && (
                <EvaluationModule
                  athletes={appState.athletes}
                  evaluations={appState.evaluations}
                  config={appState.config}
                  onSaveEvaluation={handleSaveEvaluation}
                  isOpenModalDirectly={directNewEvaluationModal}
                  onCloseDirectModal={() => setDirectNewEvaluationModal(false)}
                />
              )}

              {activeTab === 'evasion' && (
                <BirthdaysAndEvasion
                  athletes={appState.athletes}
                  presenceLogs={appState.presence}
                  config={appState.config}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsModule
                  athletes={appState.athletes}
                  presenceLogs={appState.presence}
                  evaluations={appState.evaluations}
                  config={appState.config}
                  onSelectForPrint={(athlete) => setSelectedAthleteForPrint(athlete)}
                />
              )}

              {activeTab === 'access' && (
                <AccessControl
                  allowedUsers={appState.allowedUsers}
                  config={appState.config}
                  onAddUser={handleAddAllowedUser}
                  onRemoveUser={handleRemoveAllowedUser}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsModule
                  config={appState.config}
                  onUpdateConfig={handleUpdateConfig}
                  onResetToDefaults={handleResetToDefaults}
                  onExportBackup={handleExportBackup}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* User Login & Identification Modal */}
      <UserLoginModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        config={appState.config}
        allowedUsers={appState.allowedUsers}
        onUpdateConfig={handleUpdateConfig}
      />

      {/* Print Official Registration Sheet Modal (A4) */}
      <PrintSheetModal
        athlete={selectedAthleteForPrint}
        presenceLogs={appState.presence}
        evaluations={appState.evaluations}
        config={appState.config}
        onClose={() => setSelectedAthleteForPrint(null)}
      />
    </div>
  );
}
