import React, { useState } from 'react';
import { FileText, Printer, Shield, Users, Award, Calendar, MapPin, CheckCircle, Search } from 'lucide-react';
import { Athlete, Presence, Evaluation, AppConfig } from '../types';
import { calculateAge, getAthleteCategory, formatDateBR } from '../utils/age';

interface ReportsModuleProps {
  athletes: Athlete[];
  presenceLogs: Presence[];
  evaluations: Evaluation[];
  config: AppConfig;
  onSelectForPrint: (athlete: Athlete) => void;
}

export const ReportsModule: React.FC<ReportsModuleProps> = ({
  athletes,
  presenceLogs,
  evaluations,
  config,
  onSelectForPrint,
}) => {
  const [selectedReportType, setSelectedReportType] = useState<
    'categoria' | 'local' | 'frequencia' | 'quadro_geral' | 'aniversarios_evasao'
  >('quadro_geral');

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');

  const activeAthletes = athletes.filter((a) => a.status === 'ativo');

  const handleTriggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="bg-white border border-gray-200/80 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <span>Central de Relatórios & Impressão</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Gere quadros gerais, listas por categoria, frequência e fichas individuais em A4
          </p>
        </div>

        <button
          onClick={handleTriggerPrint}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Imprimir Relatório (A4)</span>
        </button>
      </div>

      {/* Report Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        {[
          { id: 'quadro_geral', label: 'Quadro Geral' },
          { id: 'categoria', label: 'Por Categoria' },
          { id: 'local', label: 'Por Local Treino' },
          { id: 'frequencia', label: 'Frequência Geral' },
          { id: 'aniversarios_evasao', label: 'Aniversários / Evasão' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedReportType(tab.id as any)}
            className={`p-3 rounded-xl border font-bold text-xs transition-all text-center cursor-pointer ${
              selectedReportType === tab.id
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white border-gray-200 text-slate-700 hover:bg-gray-100/80'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Report Render Sheet */}
      <div id="printable-general-report" className="bg-white border border-gray-200/80 p-6 rounded-2xl sm:rounded-3xl shadow-xs text-slate-800 print:bg-white print:text-black print:p-0">
        {/* Header of Report */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-4 mb-6 print:border-slate-300">
          <div>
            <h1 className="text-xl font-bold text-slate-900 print:text-black">{config.appName}</h1>
            <p className="text-xs text-slate-500 font-medium print:text-slate-600">
              Relatório Oficial: <strong className="capitalize text-slate-800">{selectedReportType.replace('_', ' ')}</strong>
            </p>
          </div>
          <div className="text-right text-xs text-slate-500 font-medium print:text-slate-600">
            <p>Data: {new Date().toLocaleDateString('pt-BR')}</p>
            <p>Total de Atletas Ativos: {activeAthletes.length}</p>
          </div>
        </div>

        {/* 1. QUADRO GERAL */}
        {selectedReportType === 'quadro_geral' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 print:text-black border-collapse">
              <thead className="bg-gray-50 text-slate-500 print:bg-slate-200 print:text-black uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="p-2.5 rounded-l-xl">Atleta</th>
                  <th className="p-2.5">Categoria</th>
                  <th className="p-2.5">Idade</th>
                  <th className="p-2.5">Local Treino</th>
                  <th className="p-2.5">Responsável</th>
                  <th className="p-2.5">Telefone</th>
                  <th className="p-2.5 text-right rounded-r-xl print:hidden">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 print:divide-slate-300">
                {activeAthletes.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-2.5 font-bold text-slate-900 print:text-black">{a.name}</td>
                    <td className="p-2.5 font-semibold">{getAthleteCategory(a.dob, config.categories)}</td>
                    <td className="p-2.5 font-medium">{calculateAge(a.dob)} anos</td>
                    <td className="p-2.5 font-medium">{a.location}</td>
                    <td className="p-2.5 font-medium">{a.guardian1}</td>
                    <td className="p-2.5 font-medium">{a.guardian1Phone}</td>
                    <td className="p-2.5 text-right print:hidden">
                      <button
                        onClick={() => onSelectForPrint(a)}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold cursor-pointer"
                      >
                        Ficha A4
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. POR CATEGORIA */}
        {selectedReportType === 'categoria' && (
          <div className="space-y-6">
            {config.categories.map((cat) => {
              const catAthletes = activeAthletes.filter(
                (a) => getAthleteCategory(a.dob, config.categories) === cat.name
              );

              return (
                <div key={cat.name} className="space-y-2">
                  <h3 className="font-bold text-sm text-emerald-800 border-b border-gray-200 pb-1.5">
                    Categoria {cat.name} ({cat.min}-{cat.max} anos) - {catAthletes.length} Atleta(s)
                  </h3>

                  {catAthletes.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Nenhum atleta nesta categoria.</p>
                  ) : (
                    <table className="w-full text-left text-xs text-slate-700 print:text-black">
                      <thead className="bg-gray-50 text-slate-500 print:bg-slate-100 text-[10px] font-bold uppercase tracking-wider">
                        <tr>
                          <th className="p-2 rounded-l-lg">Nome</th>
                          <th className="p-2">Nascimento</th>
                          <th className="p-2">Posição Campo</th>
                          <th className="p-2">Responsável</th>
                          <th className="p-2 rounded-r-lg">Telefone</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {catAthletes.map((a) => (
                          <tr key={a.id} className="hover:bg-gray-50/80">
                            <td className="p-2 font-bold text-slate-900 print:text-black">{a.name}</td>
                            <td className="p-2">{formatDateBR(a.dob)}</td>
                            <td className="p-2">{a.posField || '-'}</td>
                            <td className="p-2">{a.guardian1}</td>
                            <td className="p-2">{a.guardian1Phone}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 3. POR LOCAL DE TREINO */}
        {selectedReportType === 'local' && (
          <div className="space-y-6">
            {config.locations.map((loc) => {
              const locAthletes = activeAthletes.filter((a) => a.location === loc);
              return (
                <div key={loc} className="space-y-2">
                  <h3 className="font-bold text-sm text-blue-800 border-b border-gray-200 pb-1.5">
                    {loc} - {locAthletes.length} Atleta(s)
                  </h3>

                  {locAthletes.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Nenhum atleta neste local.</p>
                  ) : (
                    <table className="w-full text-left text-xs text-slate-700 print:text-black">
                      <thead className="bg-gray-50 text-slate-500 print:bg-slate-100 text-[10px] font-bold uppercase tracking-wider">
                        <tr>
                          <th className="p-2 rounded-l-lg">Nome</th>
                          <th className="p-2">Categoria</th>
                          <th className="p-2">Turno Escolar</th>
                          <th className="p-2">Responsável</th>
                          <th className="p-2 rounded-r-lg">Telefone</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {locAthletes.map((a) => (
                          <tr key={a.id} className="hover:bg-gray-50/80">
                            <td className="p-2 font-bold text-slate-900 print:text-black">{a.name}</td>
                            <td className="p-2 font-semibold">{getAthleteCategory(a.dob, config.categories)}</td>
                            <td className="p-2">{a.shift}</td>
                            <td className="p-2">{a.guardian1}</td>
                            <td className="p-2">{a.guardian1Phone}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 4. FREQUÊNCIA GERAL */}
        {selectedReportType === 'frequencia' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 print:text-black">
              <thead className="bg-gray-50 text-slate-500 print:bg-slate-200 text-[10px] font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-2.5 rounded-l-xl">Atleta</th>
                  <th className="p-2.5">Categoria</th>
                  <th className="p-2.5">Total Presenças</th>
                  <th className="p-2.5">Total Faltas</th>
                  <th className="p-2.5 rounded-r-xl">% Frequência</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeAthletes.map((a) => {
                  const logs = presenceLogs.filter((p) => p.athleteId === a.id);
                  const totalP = logs.filter((p) => p.present).length;
                  const totalF = logs.filter((p) => !p.present).length;
                  const totalS = logs.length || 1;
                  const pct = Math.round((totalP / totalS) * 100);

                  return (
                    <tr key={a.id} className="hover:bg-gray-50/80">
                      <td className="p-2.5 font-bold text-slate-900 print:text-black">{a.name}</td>
                      <td className="p-2.5 font-semibold">{getAthleteCategory(a.dob, config.categories)}</td>
                      <td className="p-2.5 text-emerald-700 font-extrabold">{totalP}</td>
                      <td className="p-2.5 text-rose-700 font-extrabold">{totalF}</td>
                      <td className="p-2.5 font-black">{pct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. ANIVERSÁRIOS E EVASÃO */}
        {selectedReportType === 'aniversarios_evasao' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-sm text-purple-900 border-b border-gray-200 pb-2 mb-3">
                Aniversariantes do Mês Atual ({new Date().toLocaleDateString('pt-BR', { month: 'long' })})
              </h3>
              <ul className="space-y-2 text-xs">
                {activeAthletes
                  .filter((a) => a.dob && parseInt(a.dob.split('-')[1], 10) === new Date().getMonth() + 1)
                  .map((a) => (
                    <li key={a.id} className="p-3 bg-purple-50/60 rounded-xl border border-purple-200/60 flex justify-between font-medium">
                      <span className="font-bold text-purple-950">{a.name}</span>
                      <span className="text-purple-800 font-semibold">Dia {a.dob.split('-')[2]} - Tel: {a.guardian1Phone}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
