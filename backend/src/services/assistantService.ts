import { geminiClient } from '../ai/geminiClient.js';
import { buildPrompt, SYSTEM_INSTRUCTION } from '../assistant/promptBuilder.js';
import { createMessage, listRecentByUser } from '../repositories/assistantRepository.js';
import { findUserById } from '../repositories/userRepository.js';
import { listByUser } from '../repositories/vacationRepository.js';

export class UserNotFoundError extends Error {}

export async function askAssistant(userId: number, question: string) {
  const user = findUserById(userId);
  if (!user) throw new UserNotFoundError('Usuário não encontrado.');

  const prompt = buildPrompt({
    user,
    vacations: listByUser(userId),
    question,
    today: new Date().toISOString().slice(0, 10),
  });

  const answer = await geminiClient.generate(SYSTEM_INSTRUCTION, prompt);
  return createMessage({ userId, question, answer, model: geminiClient.model });
}

export function getAssistantHistory(userId: number) {
  return listRecentByUser(userId);
}
