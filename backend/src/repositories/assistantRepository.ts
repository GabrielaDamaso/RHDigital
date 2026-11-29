import { db } from '../database/db.js';
import type { AssistantMessage } from '../types/assistant.js';

function mapRow(row: Record<string, unknown>): AssistantMessage {
  return {
    id: Number(row.id),
    pergunta: String(row.question),
    resposta: String(row.answer),
    modelo: String(row.model),
    criadoEm: String(row.created_at),
  };
}

export function createMessage(input: { userId: number; question: string; answer: string; model: string }): AssistantMessage {
  const result = db
    .prepare('INSERT INTO assistant_messages (user_id, question, answer, model) VALUES (@userId, @question, @answer, @model)')
    .run(input);
  const row = db.prepare('SELECT * FROM assistant_messages WHERE id = ?').get(result.lastInsertRowid) as Record<string, unknown>;
  return mapRow(row);
}

/** Últimas `limit` mensagens do usuário, em ordem cronológica. */
export function listRecentByUser(userId: number, limit = 20): AssistantMessage[] {
  const rows = db
    .prepare('SELECT * FROM (SELECT * FROM assistant_messages WHERE user_id = ? ORDER BY id DESC LIMIT ?) ORDER BY id ASC')
    .all(userId, limit) as Record<string, unknown>[];
  return rows.map(mapRow);
}
