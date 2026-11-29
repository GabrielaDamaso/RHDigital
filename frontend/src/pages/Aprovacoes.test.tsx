import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Aprovacoes } from './Aprovacoes';

describe('Aprovacoes', () => {
  it('lista a solicitação pendente com o rótulo legível do período', async () => {
    const item = {
      id: 7,
      userId: 2,
      userName: 'Maria Souza',
      protocol: 'FER-2026-0007',
      type: '30_dias',
      startDate: '2026-02-01',
      endDate: '2026-03-02',
      status: 'PENDENTE',
      requestedAt: '2026-01-05 10:00:00',
    };
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify([item]), { status: 200 })));

    render(<Aprovacoes />);

    expect(await screen.findByText('Maria Souza')).toBeInTheDocument();
    expect(screen.getByText('30 dias')).toBeInTheDocument();
    expect(screen.queryByText('30_dias')).not.toBeInTheDocument();
  });
});
