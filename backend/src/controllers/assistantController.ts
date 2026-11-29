import type { Response } from 'express';
import { z } from 'zod';
import { AiNotConfiguredError } from '../ai/aiClient.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import { askAssistant, getAssistantHistory, UserNotFoundError } from '../services/assistantService.js';

const questionSchema = z.object({ pergunta: z.string().trim().min(3).max(500) });

export async function askController(req: AuthenticatedRequest, res: Response) {
  const parsed = questionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'A pergunta deve ter entre 3 e 500 caracteres.' });
    return;
  }

  try {
    res.status(201).json(await askAssistant(req.userId!, parsed.data.pergunta));
  } catch (error) {
    if (error instanceof UserNotFoundError) {
      res.status(404).json({ message: 'Usuário não encontrado.' });
    } else if (error instanceof AiNotConfiguredError) {
      res.status(503).json({ message: 'O assistente ainda não está configurado. Tente novamente mais tarde.' });
    } else {
      console.error('Falha ao consultar a IA:', error);
      res.status(502).json({ message: 'O assistente não conseguiu responder agora. Tente novamente em instantes.' });
    }
  }
}

export function historyController(req: AuthenticatedRequest, res: Response) {
  res.json(getAssistantHistory(req.userId!));
}
