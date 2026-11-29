/** Contrato mínimo de um provedor de IA. Isola o Gemini do resto do código e facilita o mock nos testes. */
export interface AiClient {
  readonly model: string;
  generate(systemInstruction: string, prompt: string): Promise<string>;
}

/** Lançado quando não há chave de API configurada. */
export class AiNotConfiguredError extends Error {
  constructor() {
    super('IA não configurada.');
    this.name = 'AiNotConfiguredError';
  }
}
