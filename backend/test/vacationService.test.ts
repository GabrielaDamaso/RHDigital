import { describe, expect, it } from 'vitest';
import { calculateEndDate } from '../src/services/vacationService.js';

describe('calculateEndDate', () => {
  it('conta dias corridos incluindo o dia de início', () => {
    expect(calculateEndDate('30_dias', '2026-01-01')).toBe('2026-01-30');
    expect(calculateEndDate('20_mais_10', '2026-01-01')).toBe('2026-01-20');
    expect(calculateEndDate('15_mais_15', '2026-01-01')).toBe('2026-01-15');
  });

  it('atravessa virada de mês, ano e fevereiro de ano bissexto', () => {
    expect(calculateEndDate('30_dias', '2026-12-15')).toBe('2027-01-13');
    expect(calculateEndDate('15_mais_15', '2028-02-20')).toBe('2028-03-05');
  });
});
