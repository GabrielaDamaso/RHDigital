import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app, auth, DEMO, loginAs, tokenFor } from './helpers.js';

describe('Autenticação', () => {
  it('faz login com a usuária demo', async () => {
    const res = await request(app).post('/api/auth/login').send(DEMO);
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.usuario).toMatchObject({ nome: 'Gabriela Damaso', email: DEMO.email });
  });

  it('rejeita senha errada com 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ ...DEMO, senha: 'errada' });
    expect(res.status).toBe(401);
  });

  it('rejeita corpo inválido com 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nao-e-email' });
    expect(res.status).toBe(400);
  });

  it('GET /me devolve o usuário do token', async () => {
    const res = await request(app).get('/api/auth/me').set(auth(await loginAs()));
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Gabriela Damaso', email: DEMO.email });
  });

  it('GET /me sem token → 401', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
  });

  it('GET /me com token inválido → 401', async () => {
    expect((await request(app).get('/api/auth/me').set(auth('lixo'))).status).toBe(401);
  });

  it('GET /me com token sem subject numérico → 401', async () => {
    const res = await request(app).get('/api/auth/me').set(auth(tokenFor(Number.NaN)));
    expect(res.status).toBe(401);
  });

  it('GET /me de usuário que não existe mais → 404', async () => {
    expect((await request(app).get('/api/auth/me').set(auth(tokenFor(9999)))).status).toBe(404);
  });
});
