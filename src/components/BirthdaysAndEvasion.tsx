import React, { useState } from 'react';
import { Cake, UserX, MessageCircle, Calendar, AlertTriangle, CheckCircle, Search } from 'lucide-react';
import { Athlete, Presence, AppConfig } from '../types';
import { calculateAge, getAthleteCategory, formatDateBR } from '../utils/age';
import { openWhatsAppMessage, fillWhatsAppTemplate } from '../utils/whatsapp';

interface BirthdaysAndEvasionProps {
  athletes: Athlete[];
  presenceLogs: Presence[];
  config: AppConfig;
}

export const BirthdaysAndEvasion: React.FC<BirthdaysAndEvasionProps> = ({
  athletes,
  presenceLogs,
  config,
}) => {
  const [activeTab, setActiveTab] = useState<'birthdays' | 'evasion'>('birthdays');
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);

  const activeAthletes = athletes.filter((a) => a.status === 'ativo');

  // Month names in Portuguese
  const monthNames = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];

  // Filter Birthdays
  const birthdayAthletes = activeAthletes.filter((a) => {
    if (!a.dob) return false;
    const month = parseInt(a.dob.split('-')[1], 10);
    return month === selectedMonth;
  });

  const handleSendBirthdayMsg = (athlete: Athlete) => {
    const vars = {
      nome_atleta: athlete.name,
      nome_responsavel: athlete.guardian1 || 'Responsável',
      nome_escolinha: config.appName,
      categoria: getAthleteCategory(athlete.dob, config.categories),
      nome_tecnico: config.techName,
      telefone_tecnico: config.techPhone,
    };
    const message = fillWhatsAppTemplate(config.msgBirthday, vars);
    openWhatsAppMessage(athlete.guardian1Phone, message);
  };

  // Evasion Logic: Athletes with low attendance rate or recent absences
  const evasionList = activeAthletes
    .map((athlete) => {
      const logs = presenceLogs.filter((p) => p.athleteId === athlete.id);
      const totalSessions = logs.length;
      const presences = logs.filter((p) => p.present).length;
      const absences = logs.filter((p) => !p.present).length;
      const freqPercentage = totalSessions > 0 ? Math.round((presences / totalSessions) * 100) : 100;

      return {
        athlete,
        totalSessions,
        presences,
        absences,
        freqPercentage,
      };
    })
    .filter((item) => item.absences >= 2 || item.freqPercentage < 70)
    .sort((a, b) => a.freqPercentage - b.freqPercentage);

  const handleSendEvasionMsg = (athlete: Athlete) => {
    const vars = {
      nome_atleta: athlete.name,
      nome_responsavel: athlete.guardian1 || 'Responsável',
      nome_escolinha: config.appName,
      nome_tecnico: config.techName,
      telefone_tecnico: config.techPhone,
      local_treino: athlete.location,
      categoria: getAthleteCategory(athlete.dob, config.categories),
    };
    const message = fillWhatsAppTemplate(config.msgEvasion, vars);
    openWhatsAppMessage(athlete.guardian1Phone, message);
  };

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="bg-white border border-gray-200/80 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Cake className="w-5 h-5 text-purple-600" />
              <span>Aniversariantes & Controle de Evasão</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Fidelize seus alunos com parabéns no aniversário e reengaje atletas ausentes
            </p>
          </div>

          {/* Module Switcher Tabs */}
          <div className="flex rounded-xl bg-gray-100 p-1 border border-gray-200">
            <button
              onClick={() => setActiveTab('birthdays')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'birthdays'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Cake className="w-4 h-4" />
              <span>Aniversariantes ({birthdayAthletes.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('evasion')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'evasion'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserX className="w-4 h-4" />
              <span>Controle de Evasão ({evasionList.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: ANIVERSARIANTES */}
      {activeTab === 'birthdays' && (
        <div className="space-y-4">
          <div className="bg-white border border-gray-200/80 p-4 rounded-2xl sm:rounded-3xl shadow-xs flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Selecione o Mês:</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
              className="bg-white border border-gray-300 rounded-xl px-4 py-2 text-xs text-slate-900 font-bold focus:outline-hidden focus:ring-2 focus:ring-purple-500"
            >
              {monthNames.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {birthdayAthletes.length === 0 ? (
              <div className="col-span-full bg-white border border-gray-200/80 p-12 rounded-3xl text-center text-slate-500 shadow-xs">
                <Cake className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="font-bold text-slate-800">Nenhum aniversariante em {monthNames[selectedMonth - 1]}</p>
                <p className="text-xs text-slate-500 mt-1">Selecione outro mês acima para visualizar.</p>
              </div>
            ) : (
              birthdayAthletes.map((athlete) => {
                const day = athlete.dob ? athlete.dob.split('-')[2] : '--';
                const ageTurning = calculateAge(athlete.dob);
                return (
                  <div
                    key={athlete.id}
                    className="bg-white border border-gray-200/80 rounded-2xl sm:rounded-3xl p-5 shadow-xs hover:shadow-md flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-900 font-black flex items-center justify-center text-xs">
                          Dia {day}
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-800 border border-purple-200 text-[11px] font-extrabold">
                          Fará {ageTurning} anos 🎉
                        </span>
                      </div>

                      <h3 className="font-bold text-sm text-slate-900">{athlete.name}</h3>
                      <p className="text-xs text-slate-500 mt-1 font-medium">
                        Categoria: <span className="text-slate-800 font-bold">{getAthleteCategory(athlete.dob, config.categories)}</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium">
                        Responsável: <span className="text-slate-800 font-bold">{athlete.guardian1}</span>
                      </p>
                    </div>

                    <button
                      onClick={() => handleSendBirthdayMsg(athlete)}
                      className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Parabenizar no WhatsApp</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CONTROLE DE EVASÃO */}
      {activeTab === 'evasion' && (
        <div className="space-y-4">
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-center gap-3 text-xs text-rose-900 font-medium">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>
              Atletas com 2 ou mais faltas ou freqüência abaixo de 70% são listados abaixo para ação preventiva.
            </span>
          </div>

          <div className="bg-white border border-gray-200/80 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs">
            {evasionList.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                <p className="font-bold text-slate-800">Excelente! Nenhum atleta em risco de evasão.</p>
                <p className="text-xs text-slate-500 mt-1">A frequência geral nos treinos está saudável.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {evasionList.map(({ athlete, totalSessions, presences, absences, freqPercentage }) => (
                  <div
                    key={athlete.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/80 transition-colors"
                  >
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{athlete.name}</h4>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 font-medium">
                        <span>Local: <strong className="text-slate-800">{athlete.location}</strong></span>
                        <span>• Resp: <strong className="text-slate-800">{athlete.guardian1} ({athlete.guardian1Phone})</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-xs font-black text-rose-600">{absences} faltas</span>
                        <p className="text-[11px] text-slate-500 font-semibold">{freqPercentage}% frequência</p>
                      </div>

                      <button
                        onClick={() => handleSendEvasionMsg(athlete)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Reengajar via WhatsApp</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
