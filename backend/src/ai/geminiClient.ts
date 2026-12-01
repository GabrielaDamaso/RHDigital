import { GoogleGenAI, ThinkingLevel, type ThinkingConfig } from '@google/genai';
import { config } from '../config.js';
import { AiNotConfiguredError, type AiClient } from './aiClient.js';

const TIMEOUT_MS = 60_000;

/**
 * Para um chat curto, raciocínio longo só adiciona latência e consome tokens.
 * Gemini 2.5 usa `thinkingBudget`; Gemini 3+ usa `thinkingLevel`.
 */
export function thinkingConfigFor(model: string): ThinkingConfig | undefined {
  if (/gemini-2\.5-flash/.test(model)) return { thinkingBudget: 0 };
  // MINIMAL não é aceito por todos os modelos 3.x (ex.: gemini-3.8-flash); LOW é o menor nível comum.
  if (/gemini-([3-9]|\d{2,})/.test(model)) return { thinkingLevel: ThinkingLevel.LOW };
  return undefined;
}

let instance: GoogleGenAI | null = null;
function getClient() {
  if (!config.geminiApiKey) throw new AiNotConfiguredError();
  instance ??= new GoogleGenAI({
    apiKey: config.geminiApiKey,
    httpOptions: {
      timeout: TIMEOUT_MS,
      retryOptions: {
        attempts: 2,
        initialDelay: 0.5,
        maxDelay: 2,
        httpStatusCodes: [408, 429, 500, 502, 503, 504],
      },
    },
  });
  return instance;
}

export const geminiClient: AiClient = {
  model: config.geminiModel,

  async generate(systemInstruction, prompt) {
    const response = await getClient().models.generateContent({
      model: config.geminiModel,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3,
        maxOutputTokens: 1024,
        thinkingConfig: thinkingConfigFor(config.geminiModel),
      },
    });

    const text = response.text?.trim();
    if (!text) throw new Error('A IA retornou uma resposta vazia.');
    return text;
  },
};
