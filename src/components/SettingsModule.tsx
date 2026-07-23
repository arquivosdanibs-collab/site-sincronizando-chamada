import React, { useState } from 'react';
import {
  Settings,
  Palette,
  MapPin,
  Tag,
  MessageSquare,
  FileCode,
  Save,
  RotateCcw,
  Copy,
  Check,
  Globe,
  HelpCircle,
  Plus,
  Trash2,
  Download,
} from 'lucide-react';
import { AppConfig, Category } from '../types';

interface SettingsModuleProps {
  config: AppConfig;
  onUpdateConfig: (updated: Partial<AppConfig>) => void;
  onResetToDefaults: () => void;
  onExportBackup: () => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  config,
  onUpdateConfig,
  onResetToDefaults,
  onExportBackup,
}) => {
  const [activeTab, setActiveTab] = useState<'geral' | 'locais_cat' | 'mensagens' | 'script'>('geral');

  // Form State
  const [appName, setAppName] = useState(config.appName);
  const [logoEmoji, setLogoEmoji] = useState(config.logoEmoji);
  const [primaryColor, setPrimaryColor] = useState(config.primaryColor);
  const [techName, setTechName] = useState(config.techName);
  const [techPhone, setTechPhone] = useState(config.techPhone);
  const [techEmail, setTechEmail] = useState(config.techEmail);

  const [sheetsUrl, setSheetsUrl] = useState(config.sheetsUrl);
  const [sheetsSyncEnabled, setSheetsSyncEnabled] = useState(config.sheetsSyncEnabled);

  // Locations & Categories State
  const [locations, setLocations] = useState<string[]>([...config.locations]);
  const [newLocationInput, setNewLocationInput] = useState('');

  const [categories, setCategories] = useState<Category[]>([...config.categories]);
  const [newCatName, setNewCatName] = useState('');
  const [newCatMin, setNewCatMin] = useState(8);
  const [newCatMax, setNewCatMax] = useState(9);

  // Message Templates
  const [msgBirthday, setMsgBirthday] = useState(config.msgBirthday);
  const [msgAthlete, setMsgAthlete] = useState(config.msgAthlete);
  const [msgEvaluation, setMsgEvaluation] = useState(config.msgEvaluation);
  const [msgPresence, setMsgPresence] = useState(config.msgPresence);
  const [msgEvasion, setMsgEvasion] = useState(config.msgEvasion);

  const [copiedScript, setCopiedScript] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleTestConnection = async () => {
    if (!sheetsUrl.trim()) {
      setTestResult({ success: false, message: 'Digite a URL do Web App do Google Apps Script antes de testar.' });
      return;
    }

    setTestingConnection(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/apps-script-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sheetsUrl: sheetsUrl.trim(),
          payload: { action: 'checkUser', email: config.userEmail || 'arquivosdanibs@gmail.com' }
        })
      });

      const contentType = res.headers.get('content-type') || '';
      let data: any = {};
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(`A URL não retornou um JSON do Apps Script. Resposta do servidor: ${text.substring(0, 100)}`);
      }

      if (data && data.status === 'success') {
        setTestResult({
          success: true,
          message: `Conexão bem sucedida! A Planilha Google e o Apps Script responderam corretamente.`
        });
      } else {
        setTestResult({
          success: false,
          message: data.message || 'O script retornou uma resposta inesperada.'
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'Falha de conexão com a URL do Apps Script.'
      });
    } finally {
      setTestingConnection(false);
    }
  };

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      appName,
      logoEmoji,
      primaryColor,
      techName,
      techPhone,
      techEmail,
      sheetsUrl,
      sheetsSyncEnabled,
      locations,
      categories,
      msgBirthday,
      msgAthlete,
      msgEvaluation,
      msgPresence,
      msgEvasion,
    });
    alert('Configurações salvas com sucesso!');
  };

  const handleAddLocation = () => {
    if (!newLocationInput.trim()) return;
    if (locations.includes(newLocationInput.trim())) return;
    setLocations([...locations, newLocationInput.trim()]);
    setNewLocationInput('');
  };

  const handleRemoveLocation = (loc: string) => {
    setLocations(locations.filter((l) => l !== loc));
  };

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    setCategories([...categories, { name: newCatName.trim(), min: newCatMin, max: newCatMax }]);
    setNewCatName('');
  };

  const handleRemoveCategory = (catName: string) => {
    setCategories(categories.filter((c) => c.name !== catName));
  };

  // Google Apps Script Ready-to-use Deployment Script
  const appsScriptCode = `/**
 * GOOGLE APPS SCRIPT - GOOGLE SHEETS BACKEND CODE
 * Copie e cole este código no seu Google Apps Script (Extensões > Apps Script na sua Planilha Google)
 */

function doGet(e) {
  return responseJSON({
    status: "online",
    message: "Google Apps Script da Escolinha de Futebol está ativo e funcionando!"
  });
}

function doPost(e) {
  try {
    var rawContents = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    var data = JSON.parse(rawContents);
    var action = data.action;
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) {
      return responseJSON({ status: "error", message: "Erro: Este script não está vinculado a nenhuma Planilha Google. Crie uma nova 'Planilha do Google' no Drive, vá em Extensões > Apps Script e cole o código lá." });
    }
    
    // Auto-create sheets if not exist
    getOrCreateSheet(ss, "Atletas");
    getOrCreateSheet(ss, "Chamadas");
    getOrCreateSheet(ss, "Avaliacoes");
    getOrCreateSheet(ss, "Usuarios");

    if (action === "checkUser") {
      var userRole = checkUserRole(ss, data.email);
      return responseJSON({
        status: "success",
        authorized: userRole.authorized,
        role: userRole.role,
        name: userRole.name
      });
    }

    if (action === "sync") {
      // Sync Athletes, Presences, Evaluations and Users
      if (data.athletes) saveToSheet(ss, "Atletas", data.athletes);
      if (data.presence) saveToSheet(ss, "Chamadas", data.presence);
      if (data.evaluations) saveToSheet(ss, "Avaliacoes", data.evaluations);
      if (data.allowedUsers) saveToSheet(ss, "Usuarios", data.allowedUsers);

      return responseJSON({
        status: "success",
        authorized: true,
        role: "admin",
        athletes: readSheetData(ss, "Atletas"),
        presence: readSheetData(ss, "Chamadas"),
        evaluations: readSheetData(ss, "Avaliacoes"),
        allowedUsers: readSheetData(ss, "Usuarios")
      });
    }

    return responseJSON({ status: "error", message: "Ação não reconhecida. Use action: 'sync' ou 'checkUser'." });
  } catch (err) {
    return responseJSON({ status: "error", message: err.toString() });
  }
}

function checkUserRole(ss, email) {
  var sheet = ss.getSheetByName("Usuarios");
  var rows = sheet.getDataRange().getValues();
  if (!email) return { authorized: false, role: "colaborador", name: "" };
  var emailLower = email.toString().toLowerCase().trim();

  // Default master admin fallback
  if (emailLower === "${config.userEmail}") {
    return { authorized: true, role: "admin", name: "Administrador Master" };
  }

  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] && rows[i][0].toString().toLowerCase().trim() === emailLower) {
      return { authorized: true, role: rows[i][2] || "colaborador", name: rows[i][1] || "" };
    }
  }
  return { authorized: false, role: "colaborador", name: "" };
}

function saveToSheet(ss, sheetName, items) {
  var sheet = ss.getSheetByName(sheetName);
  sheet.clearContents();
  if (!items || items.length === 0) return;
  var headers = Object.keys(items[0]);
  sheet.appendRow(headers);

  var rows = items.map(function(item) {
    return headers.map(function(h) { return item[h] !== undefined ? item[h] : ""; });
  });
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}

function readSheetData(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  var rows = sheet.getDataRange().getValues();
  if (rows.length < 2) return [];
  var headers = rows[0];
  var result = [];
  for (var i = 1; i < rows.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = rows[i][j];
    }
    result.push(obj);
  }
  return result;
}

function getOrCreateSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  return sheet;
}

function responseJSON(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}`;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(appsScriptCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white border border-gray-200/80 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-600" />
              <span>Configurações da Escola & Integrações</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Personalize nome, cores, locais, categorias, templates de mensagem e a planilha Google
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportBackup}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>Fazer Backup (JSON)</span>
            </button>

            <button
              type="button"
              onClick={onResetToDefaults}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-rose-600 border border-gray-300 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar Dados de Exemplo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 gap-2 overflow-x-auto pb-1">
        {[
          { id: 'geral', label: '1. Perfil & Nuvem' },
          { id: 'locais_cat', label: '2. Locais & Categorias' },
          { id: 'mensagens', label: '3. Modelos de WhatsApp' },
          { id: 'script', label: '4. Código Google Apps Script' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:text-slate-900 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSaveGeneral} className="space-y-6">
        {/* TAB 1: PERFIL & NUVEM */}
        {activeTab === 'geral' && (
          <div className="bg-white border border-gray-200/80 p-6 rounded-2xl sm:rounded-3xl shadow-xs space-y-6">
            <h3 className="font-bold text-base text-slate-900 border-b border-gray-200 pb-2">
              Identificação da Escolinha de Futebol
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Nome da Escolinha *</label>
                <input
                  type="text"
                  required
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Emoji do Logo</label>
                <input
                  type="text"
                  value={logoEmoji}
                  onChange={(e) => setLogoEmoji(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 text-center text-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Cor Primária (Hex)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-10 h-10 rounded-xl border-0 cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900 uppercase font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nome do Técnico / Coordenador</label>
                <input
                  type="text"
                  value={techName}
                  onChange={(e) => setTechName(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Telefone WhatsApp Técnico</label>
                <input
                  type="text"
                  value={techPhone}
                  onChange={(e) => setTechPhone(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <h3 className="font-bold text-base text-slate-900 border-b border-gray-200 pb-2 pt-4">
              Sincronização em Nuvem (Google Apps Script)
            </h3>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-xl border border-gray-200">
                <input
                  type="checkbox"
                  checked={sheetsSyncEnabled}
                  onChange={(e) => setSheetsSyncEnabled(e.target.checked)}
                  className="rounded border-gray-300 bg-white text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs font-bold text-slate-800">
                  Ativar Sincronização Automática com Planilha Google
                </span>
              </label>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  URL do Web App do Google Apps Script
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="https://script.google.com/macros/s/.../exec"
                    value={sheetsUrl}
                    onChange={(e) => {
                      setSheetsUrl(e.target.value);
                      setTestResult(null);
                    }}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-mono focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    disabled={testingConnection}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs shrink-0 cursor-pointer flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{testingConnection ? 'Testando...' : 'Testar Conexão'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 font-medium mt-1">
                  Cole aqui a URL do Web App (que termina com <code className="text-emerald-700 font-bold bg-emerald-50 px-1 rounded">/exec</code>) gerada no Google Apps Script.
                </p>

                {testResult && (
                  <div
                    className={`mt-2 p-3 rounded-xl text-xs font-medium border ${
                      testResult.success
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                        : 'bg-rose-50 text-rose-900 border-rose-300'
                    }`}
                  >
                    <p className="font-bold flex items-center gap-1.5">
                      {testResult.success ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <HelpCircle className="w-4 h-4 text-rose-600" />
                      )}
                      <span>{testResult.success ? 'Conexão OK!' : 'Erro na Conexão'}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed">{testResult.message}</p>
                  </div>
                )}
              </div>
            </div>

            <h3 className="font-bold text-base text-slate-900 border-b border-gray-200 pb-2 pt-4">
              Backup & Segurança dos Dados
            </h3>

            <div className="bg-emerald-50/70 border border-emerald-200 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Download de Backup do Sistema (Arquivo JSON)</span>
                </h4>
                <p className="text-[11px] text-slate-600 font-medium leading-relaxed max-w-xl">
                  Gere um backup completo de todos os atletas, frequências, avaliações, usuários autorizados e configurações. Salve este arquivo em um local seguro para garantir a integridade dos seus dados caso a sincronização com o Google falhe.
                </p>
              </div>
              <button
                type="button"
                onClick={onExportBackup}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Fazer Backup Agora</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: LOCAIS & CATEGORIAS */}
        {activeTab === 'locais_cat' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Locais de Treino */}
            <div className="bg-white border border-gray-200/80 p-6 rounded-2xl sm:rounded-3xl shadow-xs space-y-4">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>Locais de Treino</span>
              </h3>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ex: Arena Sintética 3"
                  value={newLocationInput}
                  onChange={(e) => setNewLocationInput(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleAddLocation}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shrink-0 cursor-pointer"
                >
                  Adicionar
                </button>
              </div>

              <ul className="space-y-2">
                {locations.map((loc) => (
                  <li
                    key={loc}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-xl text-xs text-slate-800 border border-gray-200 font-semibold"
                  >
                    <span>{loc}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveLocation(loc)}
                      className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categorias por Idade */}
            <div className="bg-white border border-gray-200/80 p-6 rounded-2xl sm:rounded-3xl shadow-xs space-y-4">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Tag className="w-4 h-4 text-amber-500" />
                <span>Categorias por Faixa Etária</span>
              </h3>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Sub-20"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-amber-500"
                />
                <input
                  type="number"
                  placeholder="Min (18)"
                  value={newCatMin}
                  onChange={(e) => setNewCatMin(parseInt(e.target.value, 10))}
                  className="bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-amber-500"
                />
                <div className="flex gap-1">
                  <input
                    type="number"
                    placeholder="Max (20)"
                    value={newCatMax}
                    onChange={(e) => setNewCatMax(parseInt(e.target.value, 10))}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <ul className="space-y-2">
                {categories.map((c) => (
                  <li
                    key={c.name}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-xl text-xs text-slate-800 border border-gray-200"
                  >
                    <span>
                      <strong className="text-slate-900 font-bold">{c.name}</strong> ({c.min} a {c.max} anos)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCategory(c.name)}
                      className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB 3: MENSAGENS WHATSAPP */}
        {activeTab === 'mensagens' && (
          <div className="bg-white border border-gray-200/80 p-6 rounded-2xl sm:rounded-3xl shadow-xs space-y-5">
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-xs text-emerald-900 font-medium">
              <p className="font-bold mb-1">Parâmetros dinâmicos suportados nos modelos:</p>
              <p className="text-[11px] font-mono text-emerald-800">
                {'{nome_atleta}'}, {'{categoria}'}, {'{nome_responsavel}'}, {'{nome_escolinha}'}, {'{nome_tecnico}'}, {'{media_geral}'}, {'{total_presencas}'}, {'{total_faltas}'}, {'{percentual_frequencia}'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mensagem de Aniversário</label>
              <textarea
                rows={2}
                value={msgBirthday}
                onChange={(e) => setMsgBirthday(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mensagem de Ficha do Atleta</label>
              <textarea
                rows={2}
                value={msgAthlete}
                onChange={(e) => setMsgAthlete(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mensagem de Avaliação Técnica</label>
              <textarea
                rows={3}
                value={msgEvaluation}
                onChange={(e) => setMsgEvaluation(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mensagem de Resumo de Chamada</label>
              <textarea
                rows={2}
                value={msgPresence}
                onChange={(e) => setMsgPresence(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mensagem de Reengajamento (Evasão)</label>
              <textarea
                rows={2}
                value={msgEvasion}
                onChange={(e) => setMsgEvasion(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        )}

        {/* TAB 4: CÓDIGO GOOGLE APPS SCRIPT */}
        {activeTab === 'script' && (
          <div className="bg-white border border-gray-200/80 p-6 rounded-2xl sm:rounded-3xl shadow-xs space-y-5">
            <div className="bg-amber-50/80 border border-amber-200 p-4 sm:p-5 rounded-2xl text-xs text-amber-900 space-y-2">
              <h4 className="font-bold text-sm text-amber-950 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-600" />
                <span>Passo a Passo para Configurar a Planilha Google</span>
              </h4>
              <ol className="list-decimal list-inside space-y-1.5 font-medium leading-relaxed text-[12px] text-amber-900">
                <li>Abra sua Planilha Google no computador.</li>
                <li>No menu superior, clique em <strong>Extensões &gt; Apps Script</strong>.</li>
                <li>Apague qualquer código que estiver lá e cole o código completo exibido no quadro abaixo.</li>
                <li>Clique no ícone de salvar (💾 ou Ctrl+S).</li>
                <li>No canto superior direito, clique no botão azul <strong>Implantar &gt; Nova implantação</strong>.</li>
                <li>Ao lado de "Selecione o tipo", clique na engrenagem e escolha <strong>App da Web</strong>.</li>
                <li>
                  Configurações obrigatórias:
                  <ul className="list-disc list-inside ml-4 mt-1 space-y-0.5">
                    <li>Executar como: <strong>Eu (seu e-mail)</strong></li>
                    <li>
                      Quem tem acesso: <strong className="text-emerald-700 underline bg-emerald-100/80 px-1 rounded">Qualquer pessoa (Anyone)</strong>
                      <span className="text-rose-700 ml-1 font-bold">(Atenção: Se não marcar "Qualquer pessoa", a sincronização dará erro 404/Acesso Negado)</span>
                    </li>
                  </ul>
                </li>
                <li>Clique em <strong>Implantar</strong>, autorize as permissões e <strong>copie a URL do Web App</strong> (que termina em <code className="font-mono font-bold text-slate-800">/exec</code>).</li>
                <li>Volte aqui na aba <strong>1. Perfil & Nuvem</strong>, cole a URL no campo e clique em <strong>Testar Conexão</strong>!</li>
              </ol>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <h3 className="font-bold text-base text-slate-900">Código para o Google Apps Script</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Clique no botão ao lado para copiar todo o código em um único clique:
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyScript}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer shrink-0"
              >
                {copiedScript ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                <span>{copiedScript ? 'Copiado!' : 'Copiar Código Script'}</span>
              </button>
            </div>

            <pre className="bg-slate-900 p-4 rounded-xl text-[11px] text-emerald-400 font-mono overflow-x-auto max-h-96 border border-slate-800">
              {appsScriptCode}
            </pre>
          </div>
        )}

        {/* Save Settings Bar */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xs transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Todas as Configurações</span>
          </button>
        </div>
      </form>
    </div>
  );
};
