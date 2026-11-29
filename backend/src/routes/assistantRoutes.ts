import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { askController, historyController } from '../controllers/assistantController.js';
import { authMiddleware, type AuthenticatedRequest } from '../middleware/auth.js';

// Protege a cota da chave de IA: 10 perguntas por minuto por usuário.
const askLimiter = rateLimit({
  windowMs: 60_000,
  limit: 10,
  keyGenerator: (req) => `user-${(req as AuthenticatedRequest).userId}`,
  message: { message: 'Muitas perguntas em pouco tempo. Aguarde um minuto.' },
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

export const assistantRoutes = Router();
assistantRoutes.use(authMiddleware);
assistantRoutes.get('/historico', historyController);
assistantRoutes.post('/perguntar', askLimiter, askController);
