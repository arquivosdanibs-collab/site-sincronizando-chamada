import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Proxy endpoint for Google Apps Script to prevent client-side CORS issues
  app.post('/api/apps-script-proxy', async (req, res) => {
    try {
      let { sheetsUrl, payload } = req.body;
      if (!sheetsUrl || typeof sheetsUrl !== 'string') {
        return res.status(400).json({ status: 'error', message: 'URL do Google Apps Script não foi informada.' });
      }

      sheetsUrl = sheetsUrl.trim();

      // Check for common wrong URL types
      if (sheetsUrl.includes('docs.google.com/spreadsheets')) {
        return res.status(400).json({
          status: 'error',
          message: 'Você colou o link da Planilha Google! Para sincronizar, você deve colar a URL do "Web App" gerada ao Implantar no Google Apps Script (começa com https://script.google.com/macros/s/.../exec).'
        });
      }

      if (sheetsUrl.includes('script.google.com/d/') || sheetsUrl.includes('/edit')) {
        return res.status(400).json({
          status: 'error',
          message: 'Você colou o link do Editor do Apps Script! Você deve clicar em "Implantar > Testar implantações ou Nova implantação" e copiar o link do Web App (terminado em /exec).'
        });
      }

      if (sheetsUrl.endsWith('/dev')) {
        sheetsUrl = sheetsUrl.replace(/\/dev$/, '/exec');
      }

      // Forward request to Google Apps Script Web App URL
      const response = await fetch(sheetsUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload || {}),
        redirect: 'follow',
      });

      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseErr) {
        console.error('Google Apps Script proxy received non-JSON response:', responseText.substring(0, 300));
        
        if (responseText.includes('google-signin') || responseText.includes('Service invoked too many times') || responseText.includes('accounts.google.com')) {
          return res.status(400).json({
            status: 'error',
            message: 'O Google bloqueou o acesso. Verifique se ao implantar no Apps Script você definiu "Quem pode acessar" como "Qualquer pessoa" (Anyone).'
          });
        }

        return res.status(400).json({
          status: 'error',
          message: 'A URL não retornou a resposta esperada do script. Verifique se salvou e implantou como Web App (Qualquer pessoa).',
          debug: responseText.substring(0, 200)
        });
      }

      if (data && data.status === 'error' && typeof data.message === 'string') {
        if (data.message.includes('permission') || data.message.includes('DriveApp') || data.message.includes('authorization')) {
          return res.status(400).json({
            status: 'error',
            message: 'O Google Apps Script precisa de autorização da sua conta para rodar na planilha. Abra o editor do Apps Script na planilha, clique no botão "Executar" (▶) ou re-implante como "Nova implantação" e clique em "Conceder permissões / Autorizar acesso".'
          });
        }
      }

      return res.json(data);
    } catch (error: any) {
      console.error('Google Apps Script proxy error:', error);
      return res.status(500).json({
        status: 'error',
        message: `Erro ao conectar com Google Apps Script: ${error.message || 'Falha na requisição'}`,
      });
    }
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`⚽ Escolinha de Futebol server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
