import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  FileText,
  MessageCircle,
  X,
  Phone,
  Mail,
  Calendar,
  MapPin,
  HeartPulse,
  Shield,
  Check,
  UserCheck,
  AlertTriangle,
  UserX,
  CheckCircle2,
} from 'lucide-react';
import { Athlete, AthleteStatus, SchoolShift, AppConfig } from '../types';
import { calculateAge, getAthleteCategory, formatDateBR, formatPhoneDisplay } from '../utils/age';
import { openWhatsAppMessage, fillWhatsAppTemplate } from '../utils/whatsapp';

interface AthleteManagementProps {
  athletes: Athlete[];
  config: AppConfig;
  onSaveAthlete: (athlete: Athlete) => void;
  onDeleteAthlete: (id: string) => void;
  onSelectForPrint: (athlete: Athlete) => void;
  isOpenModalDirectly?: boolean;
  onCloseDirectModal?: () => void;
}

export const AthleteManagement: React.FC<AthleteManagementProps> = ({
  athletes,
  config,
  onSaveAthlete,
  onDeleteAthlete,
  onSelectForPrint,
  isOpenModalDirectly = false,
  onCloseDirectModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('ativo');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(isOpenModalDirectly);
  const [activeFormTab, setActiveFormTab] = useState<'pessoal' | 'responsaveis' | 'posicao' | 'saude'>('pessoal');
  const [editingAthlete, setEditingAthlete] = useState<Partial<Athlete>>({});

  // Sync direct open state from parent
  React.useEffect(() => {
    if (isOpenModalDirectly) {
      handleOpenCreateModal();
    }
  }, [isOpenModalDirectly]);

  const handleOpenCreateModal = () => {
    setEditingAthlete({
      id: `ath-${Date.now()}`,
      name: '',
      dob: '2014-01-01',
      cpf: '',
      posField: 'Meia',
      posFutsal: 'Ala',
      guardian1: '',
      guardian1Phone: '',
      guardian1Email: '',
      guardian1Document: '',
      guardian2: '',
      guardian2Phone: '',
      guardian2Email: '',
      guardian2Document: '',
      location: config.locations[0] || 'Campo Principal',
      entryDate: new Date().toISOString().split('T')[0],
      status: 'ativo',
      allergies: 'Nenhuma',
      medications: 'Nenhum',
      restrictions: 'Nenhuma',
      emergencyContact: '',
      emergencyPhone: '',
      authGames: true,
      authImage: true,
      notes: '',
      shift: 'Manhã',
    });
    setActiveFormTab('pessoal');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (athlete: Athlete) => {
    setEditingAthlete({ ...athlete });
    setActiveFormTab('pessoal');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (onCloseDirectModal) onCloseDirectModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAthlete.name?.trim()) {
      alert('Por favor, informe o nome do atleta.');
      return;
    }
    onSaveAthlete(editingAthlete as Athlete);
    handleCloseModal();
  };

  const handleSendWhatsAppInfo = (athlete: Athlete) => {
    const vars = {
      nome_atleta: athlete.name,
      categoria: getAthleteCategory(athlete.dob, config.categories),
      local_treino: athlete.location,
      horario_treino: athlete.shift,
      nome_escolinha: config.appName,
      nome_tecnico: config.techName,
      telefone_tecnico: config.techPhone,
      nome_responsavel: athlete.guardian1 || 'Responsável',
    };
    const message = fillWhatsAppTemplate(config.msgAthlete, vars);
    openWhatsAppMessage(athlete.guardian1Phone, message);
  };

  // Filtered Athletes
  const filteredAthletes = athletes.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.cpf.includes(searchTerm) ||
      a.guardian1.toLowerCase().includes(searchTerm.toLowerCase());

    const catName = getAthleteCategory(a.dob, config.categories);
    const matchesCategory = selectedCategory === 'all' || catName === selectedCategory;
    const matchesLocation = selectedLocation === 'all' || a.location === selectedLocation;
    const matchesStatus = selectedStatus === 'all' || a.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesLocation && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header & Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-gray-200/80 p-5 rounded-2xl sm:rounded-3xl shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            <span>Gestão de Atletas</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Cadastre, edite e gerencie todas as fichas técnicas e de saúde
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Novo Atleta</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Buscar por nome, CPF ou responsável..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-xs"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-xs"
        >
          <option value="all">Todas as Categorias</option>
          {config.categories.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name} ({c.min}-{c.max} anos)
            </option>
          ))}
        </select>

        {/* Location Filter */}
        <select
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
          className="bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-xs"
        >
          <option value="all">Todos os Locais de Treino</option>
          {config.locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-xs"
        >
          <option value="all">Todos os Status</option>
          <option value="ativo">Ativos</option>
          <option value="inativo">Inativos</option>
          <option value="desligado">Desligados</option>
        </select>
      </div>

      {/* Athletes List Cards / Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAthletes.length === 0 ? (
          <div className="col-span-full bg-white border border-gray-200/80 rounded-3xl p-12 text-center text-slate-500 shadow-xs">
            <UserX className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="font-bold text-slate-800 text-base">Nenhum atleta encontrado</p>
            <p className="text-xs text-slate-500 mt-1">Ajuste os filtros de busca ou cadastre um novo atleta.</p>
          </div>
        ) : (
          filteredAthletes.map((athlete) => {
            const age = calculateAge(athlete.dob);
            const category = getAthleteCategory(athlete.dob, config.categories);

            return (
              <div
                key={athlete.id}
                className="bg-white border border-gray-200/80 hover:border-gray-300 rounded-2xl sm:rounded-3xl p-5 shadow-xs hover:shadow-md flex flex-col justify-between transition-all"
              >
                <div>
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center font-black text-lg text-emerald-700 shrink-0">
                        {athlete.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-900 leading-tight">{athlete.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-extrabold text-[10px] border border-emerald-300/60">
                            {category}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">{age} anos</span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        athlete.status === 'ativo'
                          ? 'bg-green-100 text-green-800 border border-green-300/60'
                          : athlete.status === 'inativo'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300/60'
                          : 'bg-rose-100 text-rose-800 border border-rose-300/60'
                      }`}
                    >
                      {athlete.status}
                    </span>
                  </div>

                  {/* Card Attributes */}
                  <div className="space-y-2 text-xs text-slate-700 bg-gray-50/80 p-3 rounded-2xl border border-gray-200/60 mb-4">
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Posição Campo:</span>
                      <span className="font-bold text-slate-800">{athlete.posField || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Posição Futsal:</span>
                      <span className="font-bold text-slate-800">{athlete.posFutsal || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Local Treino:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[150px]">{athlete.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Responsável:</span>
                      <span className="font-bold text-slate-800 truncate max-w-[150px]">{athlete.guardian1}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleSendWhatsAppInfo(athlete)}
                      title="Enviar informações pelo WhatsApp"
                      className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onSelectForPrint(athlete)}
                      title="Imprimir Ficha Oficial A4 em PDF"
                      className="p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors cursor-pointer"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(athlete)}
                      title="Editar Atleta"
                      className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-slate-700 transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Deseja realmente remover o cadastro de ${athlete.name}?`)) {
                          onDeleteAthlete(athlete.id);
                        }
                      }}
                      title="Excluir Atleta"
                      className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CREATE / EDIT ATHLETE MODAL */}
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
              className="bg-white border border-gray-200 rounded-3xl w-full max-w-3xl p-6 sm:p-8 shadow-2xl text-slate-800 my-8"
            >
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="font-bold text-lg text-slate-900">
                {editingAthlete.id && athletes.some((a) => a.id === editingAthlete.id)
                  ? `Editar Atleta - ${editingAthlete.name}`
                  : 'Novo Cadastro de Atleta'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Tabs Navigation */}
            <div className="flex border-b border-gray-200 my-4 gap-2 overflow-x-auto pb-1">
              {[
                { id: 'pessoal', label: '1. Dados Pessoais' },
                { id: 'responsaveis', label: '2. Responsáveis' },
                { id: 'posicao', label: '3. Posições & Local' },
                { id: 'saude', label: '4. Saúde & Termos' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFormTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    activeFormTab === tab.id
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-gray-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* TAB 1: DADOS PESSOAIS */}
              {activeFormTab === 'pessoal' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nome Completo do Atleta *</label>
                    <input
                      type="text"
                      required
                      value={editingAthlete.name || ''}
                      onChange={(e) => setEditingAthlete({ ...editingAthlete, name: e.target.value })}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                      placeholder="Ex: Lucas Gabriel Oliveira"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Data de Nascimento *</label>
                    <input
                      type="date"
                      required
                      value={editingAthlete.dob || ''}
                      onChange={(e) => setEditingAthlete({ ...editingAthlete, dob: e.target.value })}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">CPF do Atleta</label>
                    <input
                      type="text"
                      value={editingAthlete.cpf || ''}
                      onChange={(e) => setEditingAthlete({ ...editingAthlete, cpf: e.target.value })}
                      placeholder="000.000.000-00"
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Turno Escolar</label>
                    <select
                      value={editingAthlete.shift || 'Manhã'}
                      onChange={(e) => setEditingAthlete({ ...editingAthlete, shift: e.target.value as SchoolShift })}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 font-semibold"
                    >
                      <option value="Manhã">Manhã</option>
                      <option value="Tarde">Tarde</option>
                      <option value="Noite">Noite</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Status na Escola</label>
                    <select
                      value={editingAthlete.status || 'ativo'}
                      onChange={(e) =>
                        setEditingAthlete({ ...editingAthlete, status: e.target.value as AthleteStatus })
                      }
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 font-semibold"
                    >
                      <option value="ativo">Ativo</option>
                      <option value="inativo">Inativo</option>
                      <option value="desligado">Desligado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Data de Entrada na Escolinha</label>
                    <input
                      type="date"
                      value={editingAthlete.entryDate || ''}
                      onChange={(e) => setEditingAthlete({ ...editingAthlete, entryDate: e.target.value })}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: RESPONSÁVEIS */}
              {activeFormTab === 'responsaveis' && (
                <div className="space-y-4">
                  {/* Guardian 1 */}
                  <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200/60 space-y-3">
                    <h4 className="font-bold text-xs text-emerald-800">Responsável 1 (Principal)</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nome *</label>
                        <input
                          type="text"
                          required
                          value={editingAthlete.guardian1 || ''}
                          onChange={(e) => setEditingAthlete({ ...editingAthlete, guardian1: e.target.value })}
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                          placeholder="Nome do responsável"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Telefone WhatsApp *</label>
                        <input
                          type="text"
                          required
                          value={editingAthlete.guardian1Phone || ''}
                          onChange={(e) => setEditingAthlete({ ...editingAthlete, guardian1Phone: e.target.value })}
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                          placeholder="(11) 98765-4321"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">E-mail</label>
                        <input
                          type="email"
                          value={editingAthlete.guardian1Email || ''}
                          onChange={(e) => setEditingAthlete({ ...editingAthlete, guardian1Email: e.target.value })}
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                          placeholder="email@exemplo.com"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Documento (RG/CPF)</label>
                        <input
                          type="text"
                          value={editingAthlete.guardian1Document || ''}
                          onChange={(e) =>
                            setEditingAthlete({ ...editingAthlete, guardian1Document: e.target.value })
                          }
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                          placeholder="00.000.000-0"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Guardian 2 */}
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80 space-y-3">
                    <h4 className="font-bold text-xs text-slate-700">Responsável 2 (Opcional)</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nome</label>
                        <input
                          type="text"
                          value={editingAthlete.guardian2 || ''}
                          onChange={(e) => setEditingAthlete({ ...editingAthlete, guardian2: e.target.value })}
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                          placeholder="Nome do segundo responsável"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Telefone WhatsApp</label>
                        <input
                          type="text"
                          value={editingAthlete.guardian2Phone || ''}
                          onChange={(e) => setEditingAthlete({ ...editingAthlete, guardian2Phone: e.target.value })}
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                          placeholder="(11) 98765-4321"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: POSIÇÕES E LOCAL */}
              {activeFormTab === 'posicao' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Posição no Campo</label>
                    <input
                      type="text"
                      value={editingAthlete.posField || ''}
                      onChange={(e) => setEditingAthlete({ ...editingAthlete, posField: e.target.value })}
                      placeholder="Ex: Atacante, Meia, Goleiro..."
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Posição no Futsal</label>
                    <input
                      type="text"
                      value={editingAthlete.posFutsal || ''}
                      onChange={(e) => setEditingAthlete({ ...editingAthlete, posFutsal: e.target.value })}
                      placeholder="Ex: Pivô, Ala, Fixo, Goleiro..."
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Local Principal de Treino</label>
                    <select
                      value={editingAthlete.location || config.locations[0]}
                      onChange={(e) => setEditingAthlete({ ...editingAthlete, location: e.target.value })}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-semibold"
                    >
                      {config.locations.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* TAB 4: SAÚDE & TERMOS */}
              {activeFormTab === 'saude' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Alergias</label>
                      <input
                        type="text"
                        value={editingAthlete.allergies || ''}
                        onChange={(e) => setEditingAthlete({ ...editingAthlete, allergies: e.target.value })}
                        placeholder="Ex: Lactose, Dipirona..."
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Medicamentos de Uso Contínuo</label>
                      <input
                        type="text"
                        value={editingAthlete.medications || ''}
                        onChange={(e) => setEditingAthlete({ ...editingAthlete, medications: e.target.value })}
                        placeholder="Ex: Bombinha de asma..."
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Restrições Médicas</label>
                      <input
                        type="text"
                        value={editingAthlete.restrictions || ''}
                        onChange={(e) => setEditingAthlete({ ...editingAthlete, restrictions: e.target.value })}
                        placeholder="Ex: Uso de oculos/órtese..."
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Contato de Emergência</label>
                      <input
                        type="text"
                        value={editingAthlete.emergencyContact || ''}
                        onChange={(e) => setEditingAthlete({ ...editingAthlete, emergencyContact: e.target.value })}
                        placeholder="Nome do contato"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Telefone Emergência</label>
                      <input
                        type="text"
                        value={editingAthlete.emergencyPhone || ''}
                        onChange={(e) => setEditingAthlete({ ...editingAthlete, emergencyPhone: e.target.value })}
                        placeholder="(11) 98765-4321"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200/80 space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={editingAthlete.authGames ?? true}
                        onChange={(e) => setEditingAthlete({ ...editingAthlete, authGames: e.target.checked })}
                        className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>Autorização para participar de jogos externos e campeonatos</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={editingAthlete.authImage ?? true}
                        onChange={(e) => setEditingAthlete({ ...editingAthlete, authImage: e.target.checked })}
                        className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>Autorização de uso de imagem e vídeo para divulgação da escolinha</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Observações Técnicas / Notas</label>
                    <textarea
                      rows={2}
                      value={editingAthlete.notes || ''}
                      onChange={(e) => setEditingAthlete({ ...editingAthlete, notes: e.target.value })}
                      placeholder="Anotações gerais..."
                      className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* Modal Buttons */}
              <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 hover:bg-gray-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>

                <div className="flex items-center gap-2">
                  {activeFormTab !== 'saude' ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeFormTab === 'pessoal') setActiveFormTab('responsaveis');
                        else if (activeFormTab === 'responsaveis') setActiveFormTab('posicao');
                        else if (activeFormTab === 'posicao') setActiveFormTab('saude');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-slate-800 font-bold text-xs cursor-pointer transition-colors"
                    >
                      Próxima Aba
                    </button>
                  ) : null}

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs cursor-pointer transition-all"
                  >
                    Salvar Atleta
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
  );
};
