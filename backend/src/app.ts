import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import swaggerUi from 'swagger-ui-express';
import { config } from './config.js';
import './database/seed.js';
import { authRoutes } from './routes/authRoutes.js';
import { vacationRoutes } from './routes/vacationRoutes.js';
import { approvalRoutes } from './routes/approvalRoutes.js';
import { contactRoutes } from './routes/contactRoutes.js';
import { assistantRoutes } from './routes/assistantRoutes.js';
import { openApiDocument } from './docs/openapi.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', ia: config.geminiApiKey ? 'configurada' : 'ausente' });
  });
  app.get('/api/docs/openapi.json', (_req, res) => res.json(openApiDocument));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
  app.use('/api/auth', authRoutes);
  app.use('/api/ferias', vacationRoutes);
  app.use('/api/aprovacoes', approvalRoutes);
  app.use('/api/contatos', contactRoutes);
  app.use('/api/assistente', assistantRoutes);
  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'Rota não encontrada.' });
  });

  // Em produção o backend também entrega o build do React (uma URL só).
  const frontendDist = path.resolve(process.cwd(), config.frontendDist);
  if (config.nodeEnv === 'production' && fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
  }

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    // Erros do body-parser (JSON malformado, corpo grande demais) já trazem status 4xx.
    const status = (err as { status?: number })?.status;
    if (status && status >= 400 && status < 500) {
      res.status(status).json({ message: 'Requisição inválida.' });
      return;
    }
    console.error(err);
    res.status(500).json({ message: 'Erro interno do servidor.' });
  });

  return app;
}
