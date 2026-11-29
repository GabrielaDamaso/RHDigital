import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Assistente } from './Assistente';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

const fetchMock = vi.fn();

// Responde o histórico com lista vazia; a pergunta usa o handler informado.
function mockApi(onAsk: () => Response) {
  fetchMock.mockImplementation(async (url: string) =>
    url.endsWith('/assistente/historico') ? jsonResponse([]) : onAsk(),
  );
}

describe('Assistente', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  it('mostra o estado vazio após carregar histórico vazio', async () => {
    mockApi(() => jsonResponse({}));
    render(<Assistente />);

    expect(await screen.findByText('Como posso ajudar?')).toBeInTheDocument();
    expect(screen.queryByText('Carregando conversa...')).not.toBeInTheDocument();
  });

  it('envia a pergunta e mostra a resposta retornada', async () => {
    mockApi(() =>
      jsonResponse({
        id: 1,
        pergunta: 'Quantos dias tenho?',
        resposta: 'Você tem 30 dias disponíveis.',
        modelo: 'gemini-test',
        criadoEm: '2026-01-10 12:00:00',
      }),
    );
    const user = userEvent.setup();
    render(<Assistente />);
    await screen.findByText('Como posso ajudar?');

    await user.type(screen.getByLabelText('Sua pergunta'), 'Quantos dias tenho?');
    await user.click(screen.getByRole('button', { name: 'Perguntar' }));

    expect(await screen.findByText('Você tem 30 dias disponíveis.')).toBeInTheDocument();
    expect(screen.getByText('Quantos dias tenho?')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/assistente/perguntar',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ pergunta: 'Quantos dias tenho?' }) }),
    );
  });

  it('mostra o erro da API e devolve a pergunta para a caixa de texto', async () => {
    mockApi(() => jsonResponse({ message: 'Assistente indisponível no momento.' }, 503));
    const user = userEvent.setup();
    render(<Assistente />);
    await screen.findByText('Como posso ajudar?');

    const textarea = screen.getByLabelText('Sua pergunta');
    await user.type(textarea, 'Posso vender férias?');
    await user.click(screen.getByRole('button', { name: 'Perguntar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Assistente indisponível no momento.');
    expect(textarea).toHaveValue('Posso vender férias?');
  });
});
