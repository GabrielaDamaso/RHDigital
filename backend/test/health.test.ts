import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from './helpers.js';

describe('GET /api/health', () => {
  it('responde ok e informa que a IA não está configurada nos testes', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', ia: 'ausente' });
  });

  it('expõe o documento OpenAPI', async () => {
    const res = await request(app).get('/api/docs/openapi.json');
    expect(res.status).toBe(200);
    expect(res.body.paths).toHaveProperty('/api/assistente/perguntar');
  });

  it('retorna 404 em JSON para rota de API inexistente', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
    expect(res.body.message).toBeDefined();
  });

  it('retorna 400 para JSON malformado', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
    expect(res.status).toBe(400);
  });

  it('retorna 413 para corpo acima do limite', async () => {
    const res = await request(app).post('/api/contatos').send({ mensagem: 'x'.repeat(20_000) });
    expect(res.status).toBe(413);
  });
});
