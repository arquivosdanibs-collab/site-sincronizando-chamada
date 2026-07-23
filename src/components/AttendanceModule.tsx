import React, { useState } from 'react';
import {
  ClipboardCheck,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Save,
  CheckCheck,
  AlertCircle,
  Filter,
} from 'lucide-react';
import { Athlete, Presence, TrainingType, AppConfig } from '../types';
import { getAthleteCategory } from '../utils/age';
import { openWhatsAppMessage, fillWhatsAppTemplate } from '../utils/whatsapp';

interface AttendanceModuleProps {
  athletes: Athlete[];
  presenceLogs: Presence[];
  config: AppConfig;
  onSavePresenceList: (newPresenceItems: Presence[]) => void;
}

export const AttendanceModule: React.FC<AttendanceModuleProps> = ({
  athletes,
  presenceLogs,
  config,
  onSavePresenceList,
}) => {
  const activeAthletes = athletes.filter((a) => a.status === 'ativo');

  // Attendance Form Controls
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [selectedLocation, setSelectedLocation] = useState<string>(
    config.locations[0] || 'Campo Principal'
  );
  const [trainingType, setTrainingType] = useState<TrainingType>('Técnico');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:30');

  // Local Attendance Map state for current date & location: athleteId -> { present: boolean, justification: string }
  const [attendanceMap, setAttendanceMap] = useState<
    Record<string, { present: boolean; justification: string }>
  >(() => {
    const initialMap: Record<string, { present: boolean; justification: string }> = {};
    activeAthletes.forEach((a) => {
      // Check if existing log for today
      const existing = presenceLogs.find(
        (p) => p.athleteId === a.id && p.date === selectedDate
      );
      initialMap[a.id] = {
        present: existing ? existing.present : true,
        justification: existing ? existing.justification : '',
      };
    });
    return initialMap;
  });

  // Re-sync attendance map when date or location filter changes
  React.useEffect(() => {
    const newMap: Record<string, { present: boolean; justification: string }> = {};
    activeAthletes.forEach((a) => {
      const existing = presenceLogs.find(
        (p) => p.athleteId === a.id && p.date === selectedDate
      );
      newMap[a.id] = {
        present: existing ? existing.present : true,
        justification: existing ? existing.justification : '',
      };
    });
    setAttendanceMap(newMap);
  }, [selectedDate, selectedLocation, presenceLogs, athletes]);

  // Filter athletes by selected training location
  const athletesInLocation = activeAthletes.filter(
    (a) => a.location === selectedLocation
  );

  const handleTogglePresence = (athleteId: string, present: boolean) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [athleteId]: {
        ...prev[athleteId],
        present,
      },
    }));
  };

  const handleJustificationChange = (athleteId: string, justification: string) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [athleteId]: {
        ...prev[athleteId],
        justification,
      },
    }));
  };

  const handleBulkMark = (present: boolean) => {
    setAttendanceMap((prev) => {
      const updated = { ...prev };
      athletesInLocation.forEach((a) => {
        updated[a.id] = {
          ...updated[a.id],
          present,
        };
      });
      return updated;
    });
  };

  const handleSaveAttendance = () => {
    const newRecords: Presence[] = athletesInLocation.map((a) => {
      const entry = attendanceMap[a.id] || { present: true, justification: '' };
      return {
        id: `pres-${a.id}-${selectedDate}`,
        athleteId: a.id,
        date: selectedDate,
        present: entry.present,
        justification: entry.justification || '',
        location: selectedLocation,
        type: trainingType,
        start: startTime,
        end: endTime,
        createdBy: config.userEmail,
      };
    });

    onSavePresenceList(newRecords);
    alert(`Chamada gravada com sucesso! (${newRecords.length} atletas registrados)`);
  };

  const handleSendPresenceWhatsApp = (athlete: Athlete) => {
    const athleteLogs = presenceLogs.filter((p) => p.athleteId === athlete.id);
    const totalPresences = athleteLogs.filter((p) => p.present).length;
    const totalAbsences = athleteLogs.filter((p) => !p.present).length;
    const totalSessions = athleteLogs.length || 1;
    const freqPercentage = Math.round((totalPresences / totalSessions) * 100);

    const vars = {
      nome_atleta: athlete.name,
      nome_responsavel: athlete.guardian1 || 'Responsável',
      nome_escolinha: config.appName,
      data_presenca: selectedDate,
      local_treino: selectedLocation,
      horario_treino: `${startTime} às ${endTime}`,
      total_presencas: totalPresences,
      total_faltas: totalAbsences,
      percentual_frequencia: freqPercentage,
      categoria: getAthleteCategory(athlete.dob, config.categories),
      nome_tecnico: config.techName,
    };

    const message = fillWhatsAppTemplate(config.msgPresence, vars);
    openWhatsAppMessage(athlete.guardian1Phone, message);
  };

  const presentCount = athletesInLocation.filter((a) => attendanceMap[a.id]?.present).length;
  const absentCount = athletesInLocation.length - presentCount;

  return (
    <div className="space-y-6">
      {/* Title & Date Controls */}
      <div className="bg-white border border-gray-200/80 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-emerald-600" />
              <span>Chamada & Frequência de Treino</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Marque presenças/faltas rápidas e envie o resumo no WhatsApp dos responsáveis
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkMark(true)}
              className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 text-emerald-800 border border-emerald-200 font-bold text-xs transition-colors cursor-pointer"
            >
              Todos Presentes
            </button>
            <button
              onClick={() => handleBulkMark(false)}
              className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100/80 text-rose-800 border border-rose-200 font-bold text-xs transition-colors cursor-pointer"
            >
              Todos Ausentes
            </button>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-4 border-t border-gray-200">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Data do Treino</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Local de Treino</label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-semibold"
            >
              {config.locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Tipo de Treino</label>
            <select
              value={trainingType}
              onChange={(e) => setTrainingType(e.target.value as TrainingType)}
              className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-semibold"
            >
              <option value="Técnico">Técnico</option>
              <option value="Físico">Físico</option>
              <option value="Tático">Tático</option>
              <option value="Jogo Coletivo">Jogo Coletivo</option>
              <option value="Amistoso">Amistoso</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Início</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Término</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Summary Counter Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-gray-200/80 p-4 rounded-2xl sm:rounded-3xl shadow-xs">
        <div className="flex items-center gap-3 text-xs flex-wrap">
          <span className="text-slate-800 font-bold">
            {athletesInLocation.length} Atleta{athletesInLocation.length > 1 ? 's' : ''} em {selectedLocation}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-green-100 text-green-800 font-extrabold border border-green-300/60">
            {presentCount} Presentes
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-extrabold border border-rose-300/60">
            {absentCount} Faltas
          </span>
        </div>

        <button
          onClick={handleSaveAttendance}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Salvar Chamada de Hoje</span>
        </button>
      </div>

      {/* Attendance Athletes List */}
      <div className="bg-white border border-gray-200/80 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs">
        {athletesInLocation.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-slate-800">Nenhum atleta cadastrado neste local de treino.</p>
            <p className="text-xs text-slate-500 mt-1">Selecione outro local acima ou edite o cadastro dos atletas.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {athletesInLocation.map((athlete) => {
              const state = attendanceMap[athlete.id] || { present: true, justification: '' };
              const category = getAthleteCategory(athlete.dob, config.categories);

              return (
                <div
                  key={athlete.id}
                  className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                    state.present ? 'bg-white' : 'bg-rose-50/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center font-black text-sm text-emerald-700">
                      {athlete.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{athlete.name}</h4>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="text-emerald-700 font-bold">{category}</span>
                        <span>• Resp: {athlete.guardian1}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Toggle + Justification + WhatsApp */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    {/* Presence Toggle Buttons */}
                    <div className="flex rounded-xl bg-gray-100 p-1 border border-gray-200">
                      <button
                        onClick={() => handleTogglePresence(athlete.id, true)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                          state.present
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Presente</span>
                      </button>

                      <button
                        onClick={() => handleTogglePresence(athlete.id, false)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                          !state.present
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Falta</span>
                      </button>
                    </div>

                    {/* Justification input if absent */}
                    {!state.present && (
                      <input
                        type="text"
                        placeholder="Justificativa da falta..."
                        value={state.justification}
                        onChange={(e) => handleJustificationChange(athlete.id, e.target.value)}
                        className="bg-white border border-rose-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-rose-500 sm:w-48"
                      />
                    )}

                    {/* WhatsApp Button */}
                    <button
                      onClick={() => handleSendPresenceWhatsApp(athlete)}
                      title="Enviar relatório de presença no WhatsApp"
                      className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-[11px] font-bold sm:hidden">WhatsApp</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
