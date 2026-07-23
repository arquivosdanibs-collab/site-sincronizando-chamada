import { AppState, AppConfig, Athlete, Presence, Evaluation, AllowedUser } from '../types';
import { DEFAULT_CONFIG, INITIAL_ALLOWED_USERS, INITIAL_ATHLETES, INITIAL_PRESENCE, INITIAL_EVALUATIONS } from './defaults';

const STORAGE_KEY = 'escolinha_futebol_app_state_v1';

export function loadLocalState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        athletes: parsed.athletes || INITIAL_ATHLETES,
        presence: parsed.presence || INITIAL_PRESENCE,
        evaluations: parsed.evaluations || INITIAL_EVALUATIONS,
        allowedUsers: parsed.allowedUsers || INITIAL_ALLOWED_USERS,
        config: { ...DEFAULT_CONFIG, ...(parsed.config || {}) },
        deletedIds: parsed.deletedIds || [],
        lastSyncedAt: parsed.lastSyncedAt,
      };
    }
  } catch (err) {
    console.error('Error loading local state:', err);
  }

  return {
    athletes: INITIAL_ATHLETES,
    presence: INITIAL_PRESENCE,
    evaluations: INITIAL_EVALUATIONS,
    allowedUsers: INITIAL_ALLOWED_USERS,
    config: DEFAULT_CONFIG,
    deletedIds: [],
  };
}

export function saveLocalState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Error saving local state:', err);
  }
}

/**
 * Checks authorization of user email against local list or Apps Script
 */
export async function checkUserAuthorization(
  email: string,
  sheetsUrl: string,
  allowedUsers: AllowedUser[]
): Promise<{ authorized: boolean; role: 'admin' | 'colaborador'; name: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  // First check local list
  const localUser = allowedUsers.find((u) => u.email.trim().toLowerCase() === normalizedEmail);

  if (sheetsUrl && sheetsUrl.startsWith('http')) {
    try {
      let data: any = null;

      // 1. Try server proxy if available
      try {
        const proxyRes = await fetch('/api/apps-script-proxy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sheetsUrl,
            payload: {
              action: 'checkUser',
              email: normalizedEmail,
            },
          }),
        });

        const contentType = proxyRes.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          data = await proxyRes.json();
        }
      } catch (proxyErr) {
        console.warn('Proxy fetch failed or not available:', proxyErr);
      }

      // 2. Direct fetch fallback for static hosting (Netlify, Vercel, GitHub Pages)
      if (!data) {
        const directRes = await fetch(sheetsUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'checkUser',
            email: normalizedEmail,
          }),
          redirect: 'follow',
        });

        if (directRes.ok) {
          const text = await directRes.text();
          try {
            data = JSON.parse(text);
          } catch (e) {
            console.warn('Failed to parse direct JSON response:', e);
          }
        }
      }

      if (data && data.status === 'success' && data.authorized) {
        return {
          authorized: true,
          role: data.role || 'colaborador',
          name: data.name || localUser?.name || 'Usuário do Sistema',
        };
      }
    } catch (err) {
      console.warn('Apps Script checkUser failed, falling back to local allowed list:', err);
    }
  }

  // Fallback to local user
  if (localUser) {
    return {
      authorized: true,
      role: localUser.role,
      name: localUser.name,
    };
  }

  // Allow default admin email if match
  if (normalizedEmail === 'arquivosdanibs@gmail.com') {
    return {
      authorized: true,
      role: 'admin',
      name: 'Administrador Principal',
    };
  }

  return {
    authorized: false,
    role: 'colaborador',
    name: 'Usuário Não Autorizado',
  };
}

/**
 * Synchronizes entire state with Google Apps Script Web App URL
 */
export async function syncWithGoogleSheets(
  state: AppState
): Promise<{ success: boolean; message: string; updatedState?: AppState }> {
  const { sheetsUrl, sheetsSyncEnabled, userEmail, userName } = state.config;

  if (!sheetsSyncEnabled || !sheetsUrl) {
    return {
      success: false,
      message: 'Sincronização em nuvem desativada ou URL do Google Apps Script não configurada nas Configurações.',
    };
  }

  try {
    const payload = {
      action: 'sync',
      email: userEmail,
      name: userName,
      athletes: state.athletes,
      presence: state.presence,
      evaluations: state.evaluations,
      allowedUsers: state.allowedUsers,
      deletedIds: state.deletedIds,
    };

    let data: any = null;

    // 1. Try server proxy endpoint if running on full-stack Node server
    try {
      const proxyRes = await fetch('/api/apps-script-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sheetsUrl, payload }),
      });

      const contentType = proxyRes.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        data = await proxyRes.json();
      }
    } catch (proxyErr) {
      console.warn('Proxy fetch failed or not available:', proxyErr);
    }

    // 2. Direct fetch fallback for static hosting (Netlify, Vercel, GitHub Pages)
    if (!data) {
      const directRes = await fetch(sheetsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow',
      });

      if (!directRes.ok) {
        throw new Error(`HTTP Error ${directRes.status}`);
      }

      const text = await directRes.text();
      try {
        data = JSON.parse(text);
      } catch (parseErr) {
        throw new Error('Resposta inválida do Google Apps Script. Verifique se o Script foi publicado como Web App com acesso para "Qualquer pessoa" (Anyone).');
      }
    }

    if (data && data.status === 'success') {
      const now = new Date().toISOString();
      const updatedState: AppState = {
        ...state,
        athletes: Array.isArray(data.athletes) ? data.athletes : state.athletes,
        presence: Array.isArray(data.presence) ? data.presence : state.presence,
        evaluations: Array.isArray(data.evaluations) ? data.evaluations : state.evaluations,
        allowedUsers: Array.isArray(data.allowedUsers) ? data.allowedUsers : state.allowedUsers,
        deletedIds: [], // reset deleted tracker after sync
        lastSyncedAt: now,
        config: {
          ...state.config,
          isEmailAuthorized: data.authorized !== undefined ? data.authorized : state.config.isEmailAuthorized,
          isUserAdmin: data.role ? data.role === 'admin' : state.config.isUserAdmin,
        },
      };

      saveLocalState(updatedState);
      return {
        success: true,
        message: 'Dados sincronizados com sucesso com a Planilha Google!',
        updatedState,
      };
    } else {
      return {
        success: false,
        message: data?.message || 'Erro de autorização ou execução na planilha.',
      };
    }
  } catch (err: any) {
    console.error('Error during Google Sheets sync:', err);
    return {
      success: false,
      message: `Falha na conexão com a planilha: ${err.message || 'Verifique a URL do Google Apps Script'}`,
    };
  }
}
