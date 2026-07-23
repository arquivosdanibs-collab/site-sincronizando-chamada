import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  Plus,
  X,
  MessageCircle,
  TrendingUp,
  User,
  Calendar,
  Save,
  CheckCircle,
  BarChart2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { Athlete, Evaluation, AppConfig } from '../types';
import { getAthleteCategory, formatDateBR } from '../utils/age';
import { openWhatsAppMessage, fillWhatsAppTemplate } from '../utils/whatsapp';

interface EvaluationModuleProps {
  athletes: Athlete[];
  evaluations: Evaluation[];
  config: AppConfig;
  onSaveEvaluation: (evaluation: Evaluation) => void;
  isOpenModalDirectly?: boolean;
  onCloseDirectModal?: () => void;
}

export const EvaluationModule: React.FC<EvaluationModuleProps> = ({
  athletes,
  evaluations,
  config,
  onSaveEvaluation,
  isOpenModalDirectly = false,
  onCloseDirectModal,
}) => {
  const activeAthletes = athletes.filter((a) => a.status === 'ativo');

  const [selectedAthleteId, setSelectedAthleteId] = useState<string>(
    activeAthletes[0]?.id || ''
  );

  // Modal for new evaluation
  const [isModalOpen, setIsModalOpen] = useState(isOpenModalDirectly);

  // Form State for Evaluation
  const [formData, setFormData] = useState<{
    athleteId: string;
    date: string;
    notes: string;
    dribble: number;
    shoot: number;
    finish: number;
    pass: number;
    control: number;
    positioning: number;
    vision: number;
    fitness: number;
  }>({
    athleteId: activeAthletes[0]?.id || '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    dribble: 7.5,
    shoot: 7.0,
    finish: 7.0,
    pass: 8.0,
    control: 7.5,
    positioning: 7.0,
    vision: 7.5,
    fitness: 8.0,
  });

  React.useEffect(() => {
    if (isOpenModalDirectly) {
      setIsModalOpen(true);
    }
  }, [isOpenModalDirectly]);

  // Calculate dynamic average of form data
  const currentAvg = parseFloat(
    (
      (formData.dribble +
        formData.shoot +
        formData.finish +
        formData.pass +
        formData.control +
        formData.positioning +
        formData.vision +
        formData.fitness) /
      8
    ).toFixed(2)
  );

  const handleOpenModal = () => {
    setFormData({
      athleteId: selectedAthleteId || activeAthletes[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
      notes: '',
      dribble: 7.5,
      shoot: 7.0,
      finish: 7.0,
      pass: 8.0,
      control: 7.5,
      positioning: 7.0,
      vision: 7.5,
      fitness: 8.0,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (onCloseDirectModal) onCloseDirectModal();
  };

  const handleSubmitEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.athleteId) {
      alert('Selecione um atleta.');
      return;
    }

    const newEval: Evaluation = {
      id: `eval-${Date.now()}`,
      athleteId: formData.athleteId,
      date: formData.date,
      notes: formData.notes,
      dribble: formData.dribble,
      shoot: formData.shoot,
      finish: formData.finish,
      pass: formData.pass,
      control: formData.control,
      positioning: formData.positioning,
      vision: formData.vision,
      fitness: formData.fitness,
      avg: currentAvg,
      createdBy: config.userEmail,
    };

    onSaveEvaluation(newEval);
    alert('Avaliação técnica gravada com sucesso!');
    handleCloseModal();
  };

  const handleSendEvaluationWhatsApp = (evalItem: Evaluation) => {
    const athlete = athletes.find((a) => a.id === evalItem.athleteId);
    if (!athlete) return;

    const vars = {
      nome_atleta: athlete.name,
      nome_responsavel: athlete.guardian1 || 'Responsável',
      data_avaliacao: formatDateBR(evalItem.date),
      media_geral: evalItem.avg.toFixed(1),
      nota_dribble: evalItem.dribble,
      nota_shoot: evalItem.shoot,
      nota_finish: evalItem.finish,
      nota_pass: evalItem.pass,
      nota_control: evalItem.control,
      nota_positioning: evalItem.positioning,
      nota_vision: evalItem.vision,
      nota_fitness: evalItem.fitness,
      nome_escolinha: config.appName,
      nome_tecnico: config.techName,
      telefone_tecnico: config.techPhone,
      categoria: getAthleteCategory(athlete.dob, config.categories),
    };

    const message = fillWhatsAppTemplate(config.msgEvaluation, vars);
    openWhatsAppMessage(athlete.guardian1Phone, message);
  };

  // Currently selected athlete details and evaluations
  const selectedAthlete = athletes.find((a) => a.id === selectedAthleteId);
  const athleteEvals = evaluations.filter((e) => e.athleteId === selectedAthleteId);
  const latestEval = athleteEvals[0]; // newest

  // Recharts Radar Data for latest evaluation
  const radarData = latestEval
    ? [
        { subject: 'Drible', A: latestEval.dribble, fullMark: 10 },
        { subject: 'Chute', A: latestEval.shoot, fullMark: 10 },
        { subject: 'Finalização', A: latestEval.finish, fullMark: 10 },
        { subject: 'Passe', A: latestEval.pass, fullMark: 10 },
        { subject: 'Controle', A: latestEval.control, fullMark: 10 },
        { subject: 'Posicionamento', A: latestEval.positioning, fullMark: 10 },
        { subject: 'Visão', A: latestEval.vision, fullMark: 10 },
        { subject: 'Físico', A: latestEval.fitness, fullMark: 10 },
      ]
    : [];

  const attributesList: { key: keyof typeof formData; label: string }[] = [
    { key: 'dribble', label: '1. Drible' },
    { key: 'shoot', label: '2. Chute' },
    { key: 'finish', label: '3. Finalização' },
    { key: 'pass', label: '4. Passe' },
    { key: 'control', label: '5. Controle de Bola' },
    { key: 'positioning', label: '6. Posicionamento' },
    { key: 'vision', label: '7. Visão de Jogo' },
    { key: 'fitness', label: '8. Desempenho Físico' },
  ];

  return (
    <div className="space-y-6">
      {/* Title & Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-gray-200/80 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span>Avaliação Técnica Individual</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Lançamento e gráfico de radar dos 8 atributos técnicos (Drible, Chute, Passe, Físico, etc.)
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Lançar Nova Avaliação</span>
        </button>
      </div>

      {/* Select Athlete Selector Bar */}
      <div className="bg-white border border-gray-200/80 p-4 rounded-2xl sm:rounded-3xl shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <User className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="text-xs font-bold text-slate-700 whitespace-nowrap">Selecionar Atleta:</span>
          <select
            value={selectedAthleteId}
            onChange={(e) => setSelectedAthleteId(e.target.value)}
            className="w-full sm:w-80 bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-semibold focus:outline-hidden focus:ring-2 focus:ring-amber-500"
          >
            {activeAthletes.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({getAthleteCategory(a.dob, config.categories)})
              </option>
            ))}
          </select>
        </div>

        {selectedAthlete && (
          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
            <span>
              Responsável: <strong className="text-slate-900">{selectedAthlete.guardian1}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Profile Overview & Radar Chart */}
      {selectedAthlete && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Radar Chart */}
          <div className="lg:col-span-2 bg-white border border-gray-200/80 p-6 rounded-2xl sm:rounded-3xl shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">Gráfico de Perfil Técnico</h3>
                <p className="text-xs text-slate-500 font-medium">
                  {latestEval ? `Última avaliação em ${formatDateBR(latestEval.date)}` : 'Nenhuma avaliação cadastrada'}
                </p>
              </div>

              {latestEval && (
                <div className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-300/60 text-xs font-black">
                  Média: {latestEval.avg.toFixed(1)} / 10
                </div>
              )}
            </div>

            {latestEval ? (
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" stroke="#475569" tick={{ fontSize: 11, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 10]} stroke="#94a3b8" />
                    <Radar
                      name={selectedAthlete.name}
                      dataKey="A"
                      stroke="#d97706"
                      fill="#f59e0b"
                      fillOpacity={0.4}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '0.75rem',
                        color: '#0f172a',
                        fontSize: '12px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-xs">
                <BarChart2 className="w-10 h-10 text-slate-300 mb-2" />
                <span>Nenhuma avaliação técnica registrada para este atleta.</span>
                <button
                  onClick={handleOpenModal}
                  className="mt-3 text-emerald-600 font-bold hover:underline cursor-pointer"
                >
                  Clique aqui para lançar a primeira avaliação
                </button>
              </div>
            )}
          </div>

          {/* Atributos da Última Avaliação */}
          <div className="bg-white border border-gray-200/80 p-6 rounded-2xl sm:rounded-3xl shadow-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900">Notas dos Atributos</h3>

            {latestEval ? (
              <div className="space-y-2.5 text-xs">
                {[
                  { label: 'Drible', val: latestEval.dribble },
                  { label: 'Chute', val: latestEval.shoot },
                  { label: 'Finalização', val: latestEval.finish },
                  { label: 'Passe', val: latestEval.pass },
                  { label: 'Controle de Bola', val: latestEval.control },
                  { label: 'Posicionamento', val: latestEval.positioning },
                  { label: 'Visão de Jogo', val: latestEval.vision },
                  { label: 'Desempenho Físico', val: latestEval.fitness },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-700 font-medium">{item.label}</span>
                      <span className="font-extrabold text-amber-600">{item.val.toFixed(1)}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full"
                        style={{ width: `${(item.val / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}

                <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                  <button
                    onClick={() => handleSendEvaluationWhatsApp(latestEval)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Enviar Avaliação no WhatsApp</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">Nenhum histórico disponível.</p>
            )}
          </div>
        </div>
      )}

      {/* History Log */}
      <div className="bg-white border border-gray-200/80 rounded-2xl sm:rounded-3xl p-6 shadow-xs">
        <h3 className="font-bold text-base text-slate-900 mb-4">
          Histórico de Avaliações ({selectedAthlete?.name})
        </h3>
        {athleteEvals.length === 0 ? (
          <p className="text-xs text-slate-500 italic">Nenhum registro anterior.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-gray-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="p-3 rounded-l-xl">Data</th>
                  <th className="p-3">Média</th>
                  <th className="p-3">Drible</th>
                  <th className="p-3">Chute</th>
                  <th className="p-3">Passe</th>
                  <th className="p-3">Físico</th>
                  <th className="p-3">Observações</th>
                  <th className="p-3 rounded-r-xl text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {athleteEvals.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-3 font-bold text-slate-900">{formatDateBR(item.date)}</td>
                    <td className="p-3 font-black text-amber-600">{item.avg.toFixed(1)}</td>
                    <td className="p-3 font-semibold">{item.dribble}</td>
                    <td className="p-3 font-semibold">{item.shoot}</td>
                    <td className="p-3 font-semibold">{item.pass}</td>
                    <td className="p-3 font-semibold">{item.fitness}</td>
                    <td className="p-3 text-slate-500 truncate max-w-[200px]">{item.notes || '-'}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleSendEvaluationWhatsApp(item)}
                        className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                        title="Enviar no WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* NEW EVALUATION FORM MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="bg-white border border-gray-200 rounded-3xl w-full max-w-2xl p-6 sm:p-8 shadow-2xl text-slate-800 my-8"
            >
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <h3 className="font-bold text-lg text-slate-900">Lançamento de Avaliação Técnica (0 a 10)</h3>
                <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitEvaluation} className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Selecione o Atleta *</label>
                  <select
                    required
                    value={formData.athleteId}
                    onChange={(e) => setFormData({ ...formData, athleteId: e.target.value })}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-semibold focus:ring-2 focus:ring-amber-500"
                  >
                    {activeAthletes.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({getAthleteCategory(a.dob, config.categories)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Data da Avaliação *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Sliders for 8 Technical Attributes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50/80 p-4 rounded-2xl border border-gray-200/80">
                {attributesList.map((attr) => {
                  const val = formData[attr.key] as number;
                  return (
                    <div key={attr.key} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-700">{attr.label}</span>
                        <span className="text-amber-600 font-extrabold">{val.toFixed(1)} / 10</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        step="0.5"
                        value={val}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [attr.key]: parseFloat(e.target.value),
                          })
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Live Average Calculated */}
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900">Média Geral Calculada:</span>
                <span className="text-xl font-black text-amber-600">{currentAvg.toFixed(2)} / 10.0</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Observações do Treinador</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Comentários sobre evolução, pontos fortes e fracos..."
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 hover:bg-gray-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-all cursor-pointer"
                >
                  Salvar Avaliação
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
  );
};
