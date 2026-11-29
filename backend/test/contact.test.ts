import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app, auth, loginAs } from './helpers.js';

const payload = { nome: 'Maria', email: 'maria@exemplo.com', assunto: 'duvida', mensagem: 'Como solicito férias?' };
let token: string;

beforeAll(async () => {
  token = await loginAs();
});

describe('Contatos', () => {
  it('envio pela landing é público', async () => {
    const res = await request(app).post('/api/contatos').send(payload);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(payload);
  });

  it('rejeita envio inválido', async () => {
    expect((await request(app).post('/api/contatos').send({ ...payload, assunto: 'spam' })).status).toBe(400);
  });

  it('consulta, edição e exclusão exigem login', async () => {
    expect((await request(app).get('/api/contatos')).status).toBe(401);
    expect((await request(app).get('/api/contatos/1')).status).toBe(401);
    expect((await request(app).patch('/api/contatos/1').send(payload)).status).toBe(401);
    expect((await request(app).delete('/api/contatos/1')).status).toBe(401);
  });

  it('equipe autenticada lista, consulta, edita e exclui', async () => {
    const { body: created } = await request(app).post('/api/contatos').send(payload);

    const list = await request(app).get('/api/contatos').set(auth(token));
    expect(list.status).toBe(200);
    expect(list.body.length).toBeGreaterThan(0);

    expect((await request(app).get(`/api/contatos/${created.id}`).set(auth(token))).body.nome).toBe('Maria');

    const updated = await request(app).patch(`/api/contatos/${created.id}`).set(auth(token)).send({ ...payload, assunto: 'sugestao' });
    expect(updated.body.assunto).toBe('sugestao');

    expect((await request(app).delete(`/api/contatos/${created.id}`).set(auth(token))).status).toBe(204);
    expect((await request(app).get(`/api/contatos/${created.id}`).set(auth(token))).status).toBe(404);
  });

  it('valida ids e inexistentes', async () => {
    expect((await request(app).get('/api/contatos/0').set(auth(token))).status).toBe(400);
    expect((await request(app).patch('/api/contatos/abc').set(auth(token)).send(payload)).status).toBe(400);
    expect((await request(app).patch('/api/contatos/9999').set(auth(token)).send(payload)).status).toBe(404);
    expect((await request(app).delete('/api/contatos/-1').set(auth(token))).status).toBe(400);
    expect((await request(app).delete('/api/contatos/9999').set(auth(token))).status).toBe(404);
  });
});
