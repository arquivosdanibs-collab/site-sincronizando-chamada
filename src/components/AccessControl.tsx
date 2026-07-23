import React, { useState } from 'react';
import { ShieldCheck, UserPlus, Trash2, Mail, Phone, Lock, AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';
import { AllowedUser, UserRole, AppConfig } from '../types';

interface AccessControlProps {
  allowedUsers: AllowedUser[];
  config: AppConfig;
  onAddUser: (user: AllowedUser) => void;
  onRemoveUser: (email: string) => void;
}

export const AccessControl: React.FC<AccessControlProps> = ({
  allowedUsers,
  config,
  onAddUser,
  onRemoveUser,
}) => {
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('colaborador');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) {
      alert('Informe o e-mail do usuário.');
      return;
    }

    const emailFormatted = newEmail.trim().toLowerCase();
    if (allowedUsers.some((u) => u.email.toLowerCase() === emailFormatted)) {
      alert('Este e-mail já está cadastrado na lista.');
      return;
    }

    onAddUser({
      email: emailFormatted,
      name: newName.trim() || 'Novo Colaborador',
      role: newRole,
      phone: newPhone.trim(),
    });

    setNewEmail('');
    setNewName('');
    setNewPhone('');
    alert('Usuário autorizado com sucesso!');
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white border border-gray-200/80 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-500" />
              <span>Controle de Acesso & Permissões</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Gerencie os e-mails autorizados e defina quem é Administrador ou Colaborador
            </p>
          </div>

          <div
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              config.isUserAdmin
                ? 'bg-amber-50 text-amber-900 border-amber-300'
                : 'bg-blue-50 text-blue-900 border-blue-300'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Sua Função Atual: {config.isUserAdmin ? 'Administrador' : 'Colaborador (Visualização)'}</span>
          </div>
        </div>
      </div>

      {/* Read-Only Notice for Colaboradores */}
      {!config.isUserAdmin && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs flex items-center gap-3 font-medium">
          <AlertCircle className="w-5 h-5 shrink-0 text-amber-600" />
          <span>
            <strong>Acesso de Colaborador:</strong> Você possui permissão total para chamadas, atletas e relatórios. O
            gerenciamento de e-mails autorizados é exclusivo para Administradores.
          </span>
        </div>
      )}

      {/* Add User Form (Admin only) */}
      {config.isUserAdmin && (
        <div className="bg-white border border-gray-200/80 p-6 rounded-2xl sm:rounded-3xl shadow-xs space-y-4">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-emerald-600" />
            <span>Autorizar Novo E-mail de Acesso</span>
          </h3>

          <form onSubmit={handleAddSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">E-mail de Acesso *</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="treinador@gmail.com"
                className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Nome do Profissional</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Prof. Rodrigo"
                className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Telefone WhatsApp</label>
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="(11) 98765-4321"
                className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Função / Nível</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-semibold focus:ring-2 focus:ring-amber-500"
              >
                <option value="colaborador">Colaborador (Chamadas e Treinos)</option>
                <option value="admin">Administrador (Acesso Total)</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
              >
                Autorizar Usuário
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Allowed Users Table */}
      <div className="bg-white border border-gray-200/80 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-gray-100 font-bold text-sm text-slate-900">
          Lista de E-mails Autorizados ({allowedUsers.length})
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-gray-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="p-3 rounded-l-xl">E-mail</th>
                <th className="p-3">Nome</th>
                <th className="p-3">Telefone</th>
                <th className="p-3">Função</th>
                {config.isUserAdmin && <th className="p-3 text-right rounded-r-xl">Ação</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {allowedUsers.map((user) => (
                <tr key={user.email} className="hover:bg-gray-50/80 transition-colors">
                  <td className="p-3 font-bold text-slate-900">{user.email}</td>
                  <td className="p-3 font-medium">{user.name || '-'}</td>
                  <td className="p-3 font-medium">{user.phone || '-'}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] ${
                        user.role === 'admin'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-blue-100 text-blue-900 border border-blue-300'
                      }`}
                    >
                      {user.role === 'admin' ? 'Administrador' : 'Colaborador'}
                    </span>
                  </td>
                  {config.isUserAdmin && (
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          if (confirm(`Remover autorização do e-mail ${user.email}?`)) {
                            onRemoveUser(user.email);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                        title="Remover autorização"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
