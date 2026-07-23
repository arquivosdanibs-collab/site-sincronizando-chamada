import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Printer, Shield } from 'lucide-react';
import { Athlete, Presence, Evaluation, AppConfig } from '../types';
import { calculateAge, getAthleteCategory, formatDateBR, formatPhoneDisplay } from '../utils/age';

interface PrintSheetModalProps {
  athlete: Athlete | null;
  presenceLogs: Presence[];
  evaluations: Evaluation[];
  config: AppConfig;
  onClose: () => void;
}

export const PrintSheetModal: React.FC<PrintSheetModalProps> = ({
  athlete,
  presenceLogs,
  evaluations,
  config,
  onClose,
}) => {
  const age = athlete ? calculateAge(athlete.dob) : 0;
  const category = athlete ? getAthleteCategory(athlete.dob, config.categories) : '';

  // Presence stats
  const athletePresence = athlete ? presenceLogs.filter((p) => p.athleteId === athlete.id) : [];
  const totalPresences = athletePresence.filter((p) => p.present).length;
  const totalAbsences = athletePresence.filter((p) => !p.present).length;
  const totalLogs = athletePresence.length || 1;
  const freqPercent = Math.round((totalPresences / totalLogs) * 100);

  // Evaluation stats
  const athleteEvals = athlete ? evaluations.filter((e) => e.athleteId === athlete.id) : [];
  const latestEval = athleteEvals[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {athlete && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto"
        >
          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="bg-white border border-gray-200 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl text-slate-900 my-4 overflow-hidden"
          >
        {/* Modal Top Actions */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50 print:hidden">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-600" />
            <span className="font-bold text-sm text-slate-900">Visualização de Impressão - Folha A4 Oficial</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Gerar PDF (A4)</span>
            </button>
            <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-gray-200 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Content Container */}
        <div className="p-6 overflow-y-auto bg-white text-slate-900 font-sans print:p-0 print:m-0 print:overflow-visible">
          {/* A4 Sheet Frame with Double Border in Primary Color */}
          <div
            id="printable-a4-sheet"
            className="p-8 border-4 border-double rounded-xl relative bg-white shadow-sm print:shadow-none"
            style={{ borderColor: config.primaryColor || '#00C853' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 pb-4 mb-6" style={{ borderColor: config.primaryColor }}>
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-bold text-white shadow"
                  style={{ backgroundColor: config.primaryColor || '#00C853' }}
                >
                  {config.logoEmoji || '⚽'}
                </div>
                <div>
                  <h1 className="text-2xl font-black uppercase tracking-tight" style={{ color: config.primaryColor }}>
                    {config.appName}
                  </h1>
                  <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">
                    Ficha Oficial de Inscrição do Atleta
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Técnico Responsável: {config.techName} • {config.techPhone}
                  </p>
                </div>
              </div>

              {/* 3x4 Photo Placeholder */}
              <div className="w-24 h-32 border-2 border-dashed border-slate-400 rounded-lg flex flex-col items-center justify-center text-center p-2 bg-slate-50 text-slate-400 shrink-0">
                <span className="text-xs font-bold">FOTO 3x4</span>
                <span className="text-[9px] mt-1 text-slate-400">Do Atleta</span>
              </div>
            </div>

            {/* Emission Date Badge */}
            <div className="flex justify-between items-center text-[11px] text-slate-500 mb-4 bg-slate-100 p-2 rounded-lg font-medium">
              <span>Matrícula/ID: <strong>{athlete.id}</strong></span>
              <span>Categoria: <strong style={{ color: config.primaryColor }}>{category} ({age} anos)</strong></span>
              <span>Emissão: <strong>{new Date().toLocaleDateString('pt-BR')}</strong></span>
            </div>

            {/* Grid 1: Personal Data */}
            <div className="mb-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 bg-slate-200 px-3 py-1 rounded mb-2">
                1. Dados Cadastrais Pessoais
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="col-span-2">
                  <span className="text-slate-500 block text-[10px]">Nome do Atleta:</span>
                  <span className="font-bold text-sm text-slate-900">{athlete.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">CPF:</span>
                  <span className="font-semibold">{athlete.cpf || 'Não informado'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Data de Nascimento:</span>
                  <span className="font-semibold">{formatDateBR(athlete.dob)} ({age} anos)</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Turno Escolar:</span>
                  <span className="font-semibold">{athlete.shift}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Data de Entrada:</span>
                  <span className="font-semibold">{formatDateBR(athlete.entryDate)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Posição Campo:</span>
                  <span className="font-semibold">{athlete.posField || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Posição Futsal:</span>
                  <span className="font-semibold">{athlete.posFutsal || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Local de Treino:</span>
                  <span className="font-semibold">{athlete.location}</span>
                </div>
              </div>
            </div>

            {/* Grid 2: Guardians */}
            <div className="mb-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 bg-slate-200 px-3 py-1 rounded mb-2">
                2. Informações dos Responsáveis
              </h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-2.5 border rounded-lg bg-slate-50">
                  <span className="font-bold text-slate-800 block text-xs">Responsável 1: {athlete.guardian1}</span>
                  <span className="text-[11px] text-slate-600 block">Tel/WhatsApp: {formatPhoneDisplay(athlete.guardian1Phone)}</span>
                  <span className="text-[11px] text-slate-600 block">E-mail: {athlete.guardian1Email || '-'}</span>
                  <span className="text-[11px] text-slate-600 block">Doc: {athlete.guardian1Document || '-'}</span>
                </div>

                <div className="p-2.5 border rounded-lg bg-slate-50">
                  <span className="font-bold text-slate-800 block text-xs">
                    Responsável 2: {athlete.guardian2 || 'Não cadastrado'}
                  </span>
                  <span className="text-[11px] text-slate-600 block">
                    Tel/WhatsApp: {athlete.guardian2Phone ? formatPhoneDisplay(athlete.guardian2Phone) : '-'}
                  </span>
                  <span className="text-[11px] text-slate-600 block">E-mail: {athlete.guardian2Email || '-'}</span>
                  <span className="text-[11px] text-slate-600 block">Doc: {athlete.guardian2Document || '-'}</span>
                </div>
              </div>
            </div>

            {/* Grid 3: Health & Medical (Highlighted Box) */}
            <div className="mb-6 p-4 rounded-xl border-2 bg-amber-50/80 border-amber-300">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-2 flex items-center gap-1.5">
                <span>⚠️ 3. Dados de Saúde & Cuidados Médicos</span>
              </h3>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-slate-600 block text-[10px] font-bold">Alergias:</span>
                  <span className="font-medium text-amber-950">{athlete.allergies || 'Nenhuma'}</span>
                </div>
                <div>
                  <span className="text-slate-600 block text-[10px] font-bold">Medicamentos:</span>
                  <span className="font-medium text-amber-950">{athlete.medications || 'Nenhum'}</span>
                </div>
                <div>
                  <span className="text-slate-600 block text-[10px] font-bold">Restrições Médicas:</span>
                  <span className="font-medium text-amber-950">{athlete.restrictions || 'Nenhuma'}</span>
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-amber-200 text-xs flex justify-between">
                <span>Contato de Emergência: <strong>{athlete.emergencyContact || athlete.guardian1}</strong></span>
                <span>Telefone: <strong>{formatPhoneDisplay(athlete.emergencyPhone || athlete.guardian1Phone)}</strong></span>
              </div>
            </div>

            {/* Stats & Tech Summary */}
            <div className="mb-6 grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 border rounded-lg bg-emerald-50/60 border-emerald-200">
                <span className="font-bold text-emerald-900 block text-xs mb-1">Estatísticas de Frequência</span>
                <span className="block text-slate-700">Presenças: {totalPresences} | Faltas: {totalAbsences}</span>
                <span className="block font-bold text-emerald-800 mt-0.5">Aproveitamento: {freqPercent}%</span>
              </div>

              <div className="p-3 border rounded-lg bg-amber-50/60 border-amber-200">
                <span className="font-bold text-amber-900 block text-xs mb-1">Avaliação Técnica Recente</span>
                <span className="block text-slate-700">
                  Média Geral: {latestEval ? `${latestEval.avg.toFixed(1)} / 10.0` : 'Sem avaliações'}
                </span>
                <span className="block text-[11px] text-slate-600 mt-0.5 truncate">
                  {latestEval ? latestEval.notes || 'Desempenho regular nos treinos.' : '-'}
                </span>
              </div>
            </div>

            {/* Signatures */}
            <div className="pt-12 mt-8 border-t border-slate-300 grid grid-cols-2 gap-12 text-center text-xs">
              <div>
                <div className="border-b border-slate-900 mb-1" />
                <span className="font-bold text-slate-900 block">{athlete.guardian1}</span>
                <span className="text-slate-500 text-[10px]">Assinatura do Responsável Legal</span>
              </div>

              <div>
                <div className="border-b border-slate-900 mb-1" />
                <span className="font-bold text-slate-900 block">{config.techName}</span>
                <span className="text-slate-500 text-[10px]">Assinatura do Técnico / Coordenador</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
};
