import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// MOCK DO SDK: o construtor e generateContent do @google/genai são falsos.
const generateContent = vi.hoisted(() => vi.fn());
const constructorSpy = vi.hoisted(() => vi.fn());
vi.mock('@google/genai', () => ({
  ThinkingLevel: { LOW: 'LOW' },
  GoogleGenAI: class {
    models = { generateContent };
    constructor(options: unknown) {
      constructorSpy(options);
    }
  },
}));

async function loadClient(env: Record<string, string>) {
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  vi.resetModules();
  const [{ geminiClient }, { AiNotConfiguredError }] = await Promise.all([
    import('../src/ai/geminiClient.js'),
    import('../src/ai/aiClient.js'),
  ]);
  return { geminiClient, AiNotConfiguredError };
}

beforeEach(() => {
  generateContent.mockReset();
  constructorSpy.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('geminiClient', () => {
  it('sem chave lança AiNotConfiguredError e não instancia o SDK', async () => {
    const { geminiClient, AiNotConfiguredError } = await loadClient({ GEMINI_API_KEY: '' });
    await expect(geminiClient.generate('sys', 'prompt')).rejects.toBeInstanceOf(AiNotConfiguredError);
    expect(constructorSpy).not.toHaveBeenCalled();
  });

  it('repassa chave, modelo, instrução de sistema e configuração de raciocínio', async () => {
    generateContent.mockResolvedValue({ text: '  Resposta da IA  ' });
    const { geminiClient } = await loadClient({ GEMINI_API_KEY: 'chave-falsa', GEMINI_MODEL: 'gemini-3.8-flash' });

    expect(await geminiClient.generate('sys', 'prompt')).toBe('Resposta da IA');
    expect(geminiClient.model).toBe('gemini-3.8-flash');
    expect(constructorSpy).toHaveBeenCalledWith(expect.objectContaining({ apiKey: 'chave-falsa' }));
    expect(generateContent).toHaveBeenCalledWith({
      model: 'gemini-3.8-flash',
      contents: 'prompt',
      config: expect.objectContaining({ systemInstruction: 'sys', thinkingConfig: { thinkingLevel: 'LOW' } }),
    });
  });

  it('reaproveita a instância do SDK entre chamadas', async () => {
    generateContent.mockResolvedValue({ text: 'ok' });
    const { geminiClient } = await loadClient({ GEMINI_API_KEY: 'chave-falsa' });

    await geminiClient.generate('sys', 'a');
    await geminiClient.generate('sys', 'b');
    expect(constructorSpy).toHaveBeenCalledTimes(1);
  });

  it('escolhe o raciocínio certo por família de modelo', async () => {
    const { thinkingConfigFor } = await import('../src/ai/geminiClient.js');
    expect(thinkingConfigFor('gemini-2.5-flash')).toEqual({ thinkingBudget: 0 });
    expect(thinkingConfigFor('gemini-3.8-flash')).toEqual({ thinkingLevel: 'LOW' });
    expect(thinkingConfigFor('gemini-3-pro')).toEqual({ thinkingLevel: 'LOW' });
    expect(thinkingConfigFor('gemini-2.0-flash')).toBeUndefined();
  });

  it('resposta vazia vira erro', async () => {
    generateContent.mockResolvedValue({ text: '   ' });
    const { geminiClient } = await loadClient({ GEMINI_API_KEY: 'chave-falsa' });
    await expect(geminiClient.generate('sys', 'prompt')).rejects.toThrow(/vazia/);
  });
});
