import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, Mail, Lock, UserCheck, AlertCircle, KeyRound } from 'lucide-react';
import { AppConfig, AllowedUser } from '../types';
import { checkUserAuthorization } from '../utils/storage';

interface UserLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AppConfig;
  allowedUsers: AllowedUser[];
  onUpdateConfig: (updatedConfig: Partial<AppConfig>) => void;
}

export const UserLoginModal: React.FC<UserLoginModalProps> = ({
  isOpen,
  onClose,
  config,
  allowedUsers,
  onUpdateConfig,
}) => {
  const [emailInput, setEmailInput] = useState(config.userEmail || '');
  const [nameInput, setNameInput] = useState(config.userName || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleVerifyUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      setMessage({ type: 'error', text: 'Informe um e-mail válido.' });
      return;
    }

    setLoading(true);
    setMessage(null);

    const result = await checkUserAuthorization(emailInput, config.sheetsUrl, allowedUsers);

    setLoading(false);

    if (result.authorized) {
      onUpdateConfig({
        userEmail: emailInput.trim().toLowerCase(),
        userName: nameInput.trim() || result.name || 'Usuário Autorizado',
        isEmailAuthorized: true,
        isUserAdmin: result.role === 'admin',
      });
      setMessage({
        type: 'success',
        text: `E-mail verificado com sucesso! Função: ${result.role === 'admin' ? 'Administrador' : 'Colaborador'}.`,
      });
      setTimeout(() => {
        onClose();
      }, 1200);
    } else {
      onUpdateConfig({
        userEmail: emailInput.trim().toLowerCase(),
        userName: nameInput.trim() || 'Usuário Sem Acesso',
        isEmailAuthorized: false,
        isUserAdmin: false,
      });
      setMessage({
        type: 'error',
        text: 'Atenção: Este e-mail não consta na lista de usuários autorizados do sistema.',
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="bg-white border border-gray-200 rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl text-slate-800 relative"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">Identificação & Permissões</h3>
                <p className="text-xs text-slate-500 font-medium">Insira seu e-mail cadastrado na escolinha</p>
              </div>
            </div>

            <form onSubmit={handleVerifyUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nome do Usuário</label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Ex: Prof. Carlos Silva"
                  className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">E-mail de Acesso *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="exemplo@gmail.com"
                    className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {message && (
                <div
                  className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 ${
                    message.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border border-rose-200 text-rose-900'
                  }`}
                >
                  {message.type === 'success' ? <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                  <span>{message.text}</span>
                </div>
              )}

              <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200 text-xs text-slate-600 space-y-1 font-medium">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  Regras de Acesso:
                </p>
                <p>• <strong>Admin:</strong> Acesso total a cadastros, planilhas e controle de usuários.</p>
                <p>• <strong>Colaborador:</strong> Acesso total a chamadas, atletas, avaliações e relatórios.</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 hover:bg-gray-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                >
                  {loading ? 'Verificando...' : 'Confirmar e Entrar'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
