import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// MOCK DA IA: substitui o cliente Gemini inteiro. Nenhuma chamada real é feita.
const generate = vi.hoisted(() => vi.fn<(system: string, prompt: string) => Promise<string>>());
vi.mock('../src/ai/geminiClient.js', () => ({ geminiClient: { model: 'gemini-mock', generate } }));

import { AiNotConfiguredError } from '../src/ai/aiClient.js';
import { SYSTEM_INSTRUCTION } from '../src/assistant/promptBuilder.js';
import { app, auth, createUser, loginAs, tokenFor } from './helpers.js';

let demo: string;
let other: string;
let faqUser: string;
let demoProtocol: string;
let otherProtocol: string;

const ask = (token: string, pergunta: unknown) => request(app).post('/api/assistente/perguntar').set(auth(token)).send({ pergunta });

beforeAll(async () => {
  demo = await loginAs();
  other = await createUser('Outro Servidor', 'outro@rhdigital.local');
  faqUser = await createUser('Servidor FAQ', 'faq@rhdigital.local');
  demoProtocol = (await request(app).post('/api/ferias').set(auth(demo)).send({ type: '30_dias', startDate: '2026-12-01' })).body.protocol;
  otherProtocol = (await request(app).post('/api/ferias').set(auth(other)).send({ type: '15_mais_15', startDate: '2027-03-01' })).body.protocol;
});

beforeEach(() => {
  generate.mockReset();
  generate.mockResolvedValue('Sua solicitação está PENDENTE, aguardando análise do SGP.');
});

describe('POST /api/assistente/perguntar', () => {
  it('exige autenticação', async () => {
    expect((await request(app).post('/api/assistente/perguntar').send({ pergunta: 'Oi?' })).status).toBe(401);
  });

  it.each([[''], ['oi'], ['x'.repeat(501)], [123]])('rejeita pergunta inválida (%#)', async (pergunta) => {
    expect((await ask(demo, pergunta)).status).toBe(400);
    expect(generate).not.toHaveBeenCalled();
  });

  it('responde à sugestão com os dados do servidor e salva no histórico', async () => {
    const res = await ask(demo, 'Qual o status das minhas férias?');

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      pergunta: 'Qual o status das minhas férias?',
      resposta: `Encontrei esta solicitação de férias: ${demoProtocol}: aguardando análise do SGP, de 01/12/2026 a 30/12/2026.`,
      modelo: 'base-rh',
    });
    expect(generate).not.toHaveBeenCalled();

    const history = await request(app).get('/api/assistente/historico').set(auth(demo));
    expect(history.body.at(-1)).toMatchObject({ id: res.body.id, pergunta: 'Qual o status das minhas férias?' });
  });

  it.each([
    'Quando terminam as férias que solicitei?',
    'Posso dividir minhas férias em 15 + 15 dias?',
    'Posso editar uma solicitação já aprovada?',
  ])('responde à sugestão localmente: %s', async (pergunta) => {
    const res = await ask(faqUser, pergunta);

    expect(res.status).toBe(201);
    expect(res.body.modelo).toBe('base-rh');
    expect(res.body.resposta).toBeTruthy();
    expect(generate).not.toHaveBeenCalled();
  });

  it('envia ao modelo o prompt de sistema e o contexto do usuário logado', async () => {
    await ask(demo, 'Quando terminam minhas férias?');

    const [system, prompt] = generate.mock.calls[0];
    expect(system).toBe(SYSTEM_INSTRUCTION);
    expect(prompt).toContain('Gabriela Damaso');
    expect(prompt).toContain(demoProtocol);
    expect(prompt).toContain('Quando terminam minhas férias?');
  });

  it('nunca envia dados de outro servidor', async () => {
    await ask(demo, 'Quais férias existem no sistema?');
    const [, prompt] = generate.mock.calls[0];
    expect(prompt).not.toContain(otherProtocol);
    expect(prompt).not.toContain('Outro Servidor');
  });

  it('IA sem chave → 503 com mensagem amigável', async () => {
    generate.mockRejectedValue(new AiNotConfiguredError());
    const res = await ask(demo, 'Posso dividir minhas férias?');
    expect(res.status).toBe(503);
    expect(res.body.message).toMatch(/não está configurado/);
  });

  it('falha da IA → 502 e nada é salvo', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    generate.mockRejectedValue(new Error('timeout'));
    const before = (await request(app).get('/api/assistente/historico').set(auth(demo))).body.length;

    expect((await ask(demo, 'Posso dividir minhas férias?')).status).toBe(502);
    expect((await request(app).get('/api/assistente/historico').set(auth(demo))).body).toHaveLength(before);
  });

  it('usuário inexistente → 404', async () => {
    expect((await ask(tokenFor(9999), 'Qual meu saldo?')).status).toBe(404);
  });

  it('limita 10 perguntas por minuto por usuário', async () => {
    const token = await createUser('Apressado', 'apressado@rhdigital.local');
    for (let i = 0; i < 10; i++) expect((await ask(token, `Pergunta ${i}?`)).status).toBe(201);
    const blocked = await ask(token, 'Mais uma?');
    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toMatch(/Aguarde/);
  });
});

describe('GET /api/assistente/historico', () => {
  it('exige autenticação', async () => {
    expect((await request(app).get('/api/assistente/historico')).status).toBe(401);
  });

  it('retorna só o histórico do próprio usuário', async () => {
    const res = await request(app).get('/api/assistente/historico').set(auth(other));
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
