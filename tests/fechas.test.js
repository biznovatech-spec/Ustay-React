import { describe, test, expect, vi, afterEach } from 'vitest';
import { formatearFecha, diasRestantes } from '@/shared/fechas';

describe('formatearFecha', () => {
  test('muestra la fecha en formato peruano', () => {
    expect(formatearFecha('2026-03-09T12:00:00.000Z')).toBe('09/03/2026');
  });

  test('acepta tambien un objeto Date', () => {
    expect(formatearFecha(new Date('2026-12-25T12:00:00.000Z'))).toBe('25/12/2026');
  });

  test('sin fecha o con basura devuelve un guion', () => {
    expect(formatearFecha(null)).toBe('-');
    expect(formatearFecha('')).toBe('-');
    expect(formatearFecha('no es fecha')).toBe('-');
  });
});

describe('diasRestantes', () => {
  afterEach(() => vi.useRealTimers());

  test('cuenta los dias que faltan', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T10:00:00.000Z'));

    expect(diasRestantes('2026-12-11T10:00:00.000Z')).toBe('10 días');
  });

  test('una promocion vencida queda en cero, no en negativo', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T10:00:00.000Z'));

    expect(diasRestantes('2026-12-01T10:00:00.000Z')).toBe('0 días');
  });

  test('sin fecha de fin devuelve un guion', () => {
    expect(diasRestantes(null)).toBe('-');
  });
});
