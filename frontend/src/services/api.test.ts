import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from './api';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('apiFetch', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  it("usa a base '/api' e devolve o corpo JSON", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }));

    await expect(apiFetch('/ferias')).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith('/api/ferias', expect.any(Object));
  });

  it("anexa Authorization: Bearer <token> quando há 'rh_token' no localStorage", async () => {
    localStorage.setItem('rh_token', 'abc123');
    fetchMock.mockResolvedValue(jsonResponse([]));

    await apiFetch('/ferias');

    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(options.headers).toMatchObject({ Authorization: 'Bearer abc123', 'Content-Type': 'application/json' });
  });

  it('não envia Authorization sem token', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]));

    await apiFetch('/ferias');

    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(options.headers).not.toHaveProperty('Authorization');
  });

  it('lança Error com a message do corpo quando a resposta não é ok', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: 'Credenciais inválidas.' }, 401));

    await expect(apiFetch('/auth/login')).rejects.toThrow('Credenciais inválidas.');
  });
});
