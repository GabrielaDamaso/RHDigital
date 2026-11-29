import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';

const distDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rh-dist-'));
fs.writeFileSync(path.join(distDir, 'index.html'), '<!doctype html><title>RH Digital</title>');

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

afterAll(() => fs.rmSync(distDir, { recursive: true, force: true }));

describe('Modo produção', () => {
  it('recusa subir sem JWT_SECRET próprio', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('JWT_SECRET', 'dev-secret-change-me');
    vi.resetModules();
    await expect(import('../src/config.js')).rejects.toThrow(/JWT_SECRET/);
  });

  it('serve o frontend e mantém /api como JSON', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('JWT_SECRET', 'segredo-de-producao');
    vi.stubEnv('FRONTEND_DIST', distDir);
    vi.resetModules();
    const { createApp } = await import('../src/app.js');
    const app = createApp();

    const home = await request(app).get('/');
    expect(home.status).toBe(200);
    expect(home.text).toContain('RH Digital');

    // Rotas do React Router (ex.: /ferias) também devolvem o index.html
    expect((await request(app).get('/ferias')).text).toContain('RH Digital');

    const api = await request(app).get('/api/rota-inexistente');
    expect(api.status).toBe(404);
    expect(api.body.message).toBeDefined();
  });
});
