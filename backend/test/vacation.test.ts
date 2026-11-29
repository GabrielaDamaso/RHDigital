import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app, auth, createUser, loginAs } from './helpers.js';

let demo: string;
let other: string;

beforeAll(async () => {
  demo = await loginAs();
  other = await createUser('Outro Servidor', 'outro@rhdigital.local');
});

const create = (token: string, type = '30_dias', startDate = '2026-12-01') =>
  request(app).post('/api/ferias').set(auth(token)).send({ type, startDate });

describe('Férias', () => {
  it('exige autenticação', async () => {
    expect((await request(app).get('/api/ferias')).status).toBe(401);
  });

  it.each([
    ['30_dias', '2026-12-01', '2026-12-30'],
    ['20_mais_10', '2026-12-20', '2027-01-08'],
    ['15_mais_15', '2027-02-20', '2027-03-06'],
  ])('cria %s com início %s e fim %s', async (type, start, end) => {
    const res = await create(demo, type, start);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ type, startDate: start, endDate: end, status: 'PENDENTE' });
    expect(res.body.protocol).toMatch(/^FER-\d{4}-\d{6}$/);
  });

  it('rejeita payload inválido', async () => {
    expect((await create(demo, 'invalido')).status).toBe(400);
    expect((await create(demo, '30_dias', '01/12/2026')).status).toBe(400);
  });

  it('lista apenas as solicitações do próprio usuário', async () => {
    await create(other);
    const res = await request(app).get('/api/ferias').set(auth(other));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  it('não deixa um usuário ver a solicitação de outro', async () => {
    const { body } = await create(other);
    expect((await request(app).get(`/api/ferias/${body.id}`).set(auth(demo))).status).toBe(404);
    expect((await request(app).get(`/api/ferias/${body.id}`).set(auth(other))).status).toBe(200);
  });

  it('edita uma solicitação pendente e recalcula a data final', async () => {
    const { body } = await create(demo);
    const res = await request(app).patch(`/api/ferias/${body.id}`).set(auth(demo)).send({ type: '15_mais_15', startDate: '2027-01-01' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ type: '15_mais_15', endDate: '2027-01-15' });
  });

  it('valida edição: id inválido, payload inválido e inexistente', async () => {
    const payload = { type: '30_dias', startDate: '2027-01-01' };
    expect((await request(app).patch('/api/ferias/abc').set(auth(demo)).send(payload)).status).toBe(400);
    expect((await request(app).patch('/api/ferias/1').set(auth(demo)).send({})).status).toBe(400);
    expect((await request(app).patch('/api/ferias/9999').set(auth(demo)).send(payload)).status).toBe(404);
  });

  it('exclui uma solicitação pendente', async () => {
    const { body } = await create(demo);
    expect((await request(app).delete(`/api/ferias/${body.id}`).set(auth(demo))).status).toBe(204);
    expect((await request(app).get(`/api/ferias/${body.id}`).set(auth(demo))).status).toBe(404);
  });

  it('valida exclusão: id inválido e inexistente', async () => {
    expect((await request(app).delete('/api/ferias/abc').set(auth(demo))).status).toBe(400);
    expect((await request(app).delete('/api/ferias/9999').set(auth(demo))).status).toBe(404);
  });
});

describe('Aprovações', () => {
  it('lista pendentes com o nome do servidor', async () => {
    await create(other);
    const res = await request(app).get('/api/aprovacoes').set(auth(demo));
    expect(res.status).toBe(200);
    expect(res.body.some((item: { userName: string }) => item.userName === 'Outro Servidor')).toBe(true);
  });

  it('aprova, e depois não deixa decidir, editar nem excluir de novo', async () => {
    const { body } = await create(other);
    const approve = await request(app).patch(`/api/aprovacoes/${body.id}`).set(auth(demo)).send({ status: 'APROVADA' });
    expect(approve.status).toBe(200);
    expect(approve.body.status).toBe('APROVADA');

    expect((await request(app).patch(`/api/aprovacoes/${body.id}`).set(auth(demo)).send({ status: 'NEGADA' })).status).toBe(409);
    expect((await request(app).patch(`/api/ferias/${body.id}`).set(auth(other)).send({ type: '30_dias', startDate: '2027-01-01' })).status).toBe(409);
    expect((await request(app).delete(`/api/ferias/${body.id}`).set(auth(other))).status).toBe(409);
  });

  it('nega uma solicitação', async () => {
    const { body } = await create(other);
    const res = await request(app).patch(`/api/aprovacoes/${body.id}`).set(auth(demo)).send({ status: 'NEGADA' });
    expect(res.body.status).toBe('NEGADA');
  });

  it('valida decisão: status inválido e inexistente', async () => {
    expect((await request(app).patch('/api/aprovacoes/1').set(auth(demo)).send({ status: 'TALVEZ' })).status).toBe(400);
    expect((await request(app).patch('/api/aprovacoes/9999').set(auth(demo)).send({ status: 'APROVADA' })).status).toBe(404);
  });
});
