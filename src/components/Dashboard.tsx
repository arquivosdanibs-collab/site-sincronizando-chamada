import React from 'react';
import {
  Users,
  ClipboardCheck,
  Award,
  Cake,
  UserPlus,
  Zap,
  TrendingUp,
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Athlete, Presence, Evaluation, AppConfig } from '../types';
import { getAthleteCategory, calculateAge } from '../utils/age';
import { TabType } from './Sidebar';

interface DashboardProps {
  athletes: Athlete[];
  presence: Presence[];
  evaluations: Evaluation[];
  config: AppConfig;
  setActiveTab: (tab: TabType) => void;
  onOpenNewAthleteModal: () => void;
  onOpenNewEvaluationModal: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  athletes,
  presence,
  evaluations,
  config,
  setActiveTab,
  onOpenNewAthleteModal,
  onOpenNewEvaluationModal,
}) => {
  // Stats calculations
  const activeAthletes = athletes.filter((a) => a.status === 'ativo');
  const todayStr = new Date().toISOString().split('T')[0];
  const todayPresence = presence.filter((p) => p.date === todayStr);

  const overallAvgEval =
    evaluations.length > 0
      ? (evaluations.reduce((sum, e) => sum + e.avg, 0) / evaluations.length).toFixed(1)
      : '0.0';

  const currentMonth = new Date().getMonth() + 1;
  const birthdaysThisMonth = activeAthletes.filter((a) => {
    if (!a.dob) return false;
    const month = parseInt(a.dob.split('-')[1], 10);
    return month === currentMonth;
  });

  // Categories distribution
  const categoryCounts: Record<string, number> = {};
  activeAthletes.forEach((a) => {
    const catName = getAthleteCategory(a.dob, config.categories);
    categoryCounts[catName] = (categoryCounts[catName] || 0) + 1;
  });

  return (
    <div className="space-y-6">
      {/* Banner Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-green-600 to-slate-900 p-6 sm:p-8 shadow-xl text-white">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-xs mb-3 border border-white/30">
              <span>{config.logoEmoji || '⚽'}</span>
              <span>{config.appName}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Painel de Gestão Operacional
            </h1>
            <p className="text-emerald-100 text-sm mt-1 max-w-2xl font-medium">
              Acompanhe frequências, cadastros de atletas, avaliações técnicas e sincronizações em tempo real.
            </p>
          </div>

          {/* Shortcuts */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setActiveTab('attendance')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-bold text-xs shadow-md hover:bg-emerald-50 transition-all cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 text-emerald-600" />
              <span>Chamada Rápida</span>
            </button>
            <button
              onClick={onOpenNewAthleteModal}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 text-white font-bold text-xs border border-white/20 shadow-md transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-green-400" />
              <span>Novo Atleta</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-Time Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Athletes Card */}
        <div className="bg-white border border-gray-200/80 p-5 rounded-2xl sm:rounded-3xl shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Atletas Ativos</span>
            <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{activeAthletes.length}</span>
            <span className="text-xs font-semibold text-slate-400">/ {athletes.length} total</span>
          </div>
          <div className="mt-2 text-[11px] text-green-600 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>Cadastros operacionais atualizados</span>
          </div>
        </div>

        {/* Attendance Today Card */}
        <div className="bg-white border border-gray-200/80 p-5 rounded-2xl sm:rounded-3xl shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chamadas Hoje</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{todayPresence.length}</span>
            <span className="text-xs font-semibold text-slate-400">registros</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-medium flex items-center gap-1">
            <Clock className="w-3 h-3 text-blue-500" />
            <span>Data: {new Date().toLocaleDateString('pt-BR')}</span>
          </div>
        </div>

        {/* Technical Rating Card */}
        <div className="bg-white border border-gray-200/80 p-5 rounded-2xl sm:rounded-3xl shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Média Técnica Geral</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-600">{overallAvgEval}</span>
            <span className="text-xs font-semibold text-slate-400">/ 10.0</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-medium flex items-center gap-1">
            <span>{evaluations.length} avaliações realizadas</span>
          </div>
        </div>

        {/* Month Birthdays Card */}
        <div className="bg-white border border-gray-200/80 p-5 rounded-2xl sm:rounded-3xl shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Aniversariantes do Mês</span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <Cake className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{birthdaysThisMonth.length}</span>
            <span className="text-xs font-semibold text-slate-400">atletas</span>
          </div>
          <button
            onClick={() => setActiveTab('evasion')}
            className="mt-2 text-[11px] text-purple-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Enviar parabéns no WhatsApp</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Middle Section: Category Breakdown & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Distribution */}
        <div className="lg:col-span-2 bg-white border border-gray-200/80 rounded-2xl sm:rounded-3xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-slate-900">Distribuição por Categoria</h3>
              <p className="text-xs text-slate-500">Quantidade de atletas por faixa etária cadastrada</p>
            </div>
            <button
              onClick={() => setActiveTab('athletes')}
              className="text-xs text-emerald-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Ver Atletas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {Object.keys(categoryCounts).length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4">Nenhum atleta ativo cadastrado.</p>
            ) : (
              Object.entries(categoryCounts).map(([catName, count]) => {
                const percentage = Math.round((count / activeAthletes.length) * 100);
                return (
                  <div key={catName} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-800">{catName}</span>
                      <span className="text-slate-500">
                        {count} atleta{count > 1 ? 's' : ''} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Operations Panel */}
        <div className="bg-white border border-gray-200/80 rounded-2xl sm:rounded-3xl p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Zap className="w-4 h-4 text-green-600" />
            <span>Ações Rápidas</span>
          </h3>

          <div className="space-y-2.5">
            <button
              onClick={() => setActiveTab('attendance')}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-gray-50 hover:bg-gray-100/80 border border-gray-200/80 text-slate-800 transition-colors text-xs font-semibold group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-100 text-green-700">
                  <ClipboardCheck className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-slate-900 font-bold">Registrar Frequência</p>
                  <p className="text-[11px] text-slate-500 font-normal">Iniciar chamada de hoje</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-green-600 transition-colors" />
            </button>

            <button
              onClick={onOpenNewEvaluationModal}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-gray-50 hover:bg-gray-100/80 border border-gray-200/80 text-slate-800 transition-colors text-xs font-semibold group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-100 text-amber-700">
                  <Award className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-slate-900 font-bold">Nova Avaliação Técnica</p>
                  <p className="text-[11px] text-slate-500 font-normal">Lançar notas de 0 a 10</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 transition-colors" />
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className="w-full flex items-center justify-between p-3.5 rounded-xl bg-gray-50 hover:bg-gray-100/80 border border-gray-200/80 text-slate-800 transition-colors text-xs font-semibold group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-slate-900 font-bold">Ficha Oficial de Inscrição (PDF)</p>
                  <p className="text-[11px] text-slate-500 font-normal">Imprimir ficha com foto e assinaturas</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white border border-gray-200/80 rounded-2xl sm:rounded-3xl p-6 shadow-xs">
        <h3 className="font-bold text-base text-slate-900 mb-4">Últimas Avaliações Técnicas Lançadas</h3>
        {evaluations.length === 0 ? (
          <p className="text-xs text-slate-400 italic">Nenhuma avaliação técnica lançada ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="p-3 rounded-l-xl">Atleta</th>
                  <th className="p-3">Data</th>
                  <th className="p-3">Média Geral</th>
                  <th className="p-3">Drible</th>
                  <th className="p-3">Chute</th>
                  <th className="p-3">Passe</th>
                  <th className="p-3">Físico</th>
                  <th className="p-3 rounded-r-xl text-right">Avaliador</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {evaluations.slice(0, 5).map((e) => {
                  const ath = athletes.find((a) => a.id === e.athleteId);
                  return (
                    <tr key={e.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="p-3 font-bold text-slate-900">{ath?.name || 'Atleta Desconhecido'}</td>
                      <td className="p-3 text-slate-500">{e.date}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded font-extrabold bg-amber-100 text-amber-800 border border-amber-300/60">
                          {e.avg.toFixed(1)}
                        </span>
                      </td>
                      <td className="p-3">{e.dribble}</td>
                      <td className="p-3">{e.shoot}</td>
                      <td className="p-3">{e.pass}</td>
                      <td className="p-3">{e.fitness}</td>
                      <td className="p-3 text-right text-slate-500">{e.createdBy}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
