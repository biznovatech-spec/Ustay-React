import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { conCache, invalidarCache } from '@/infrastructure/http/cache';

describe('conCache', () => {
  beforeEach(() => invalidarCache());
  afterEach(() => vi.useRealTimers());

  test('la segunda lectura no vuelve a consultar', async () => {
    const consulta = vi.fn().mockResolvedValue({ cuartos: [1, 2] });

    const primera = await conCache('cuartos', consulta);
    const segunda = await conCache('cuartos', consulta);

    expect(consulta).toHaveBeenCalledTimes(1);
    expect(segunda).toEqual(primera);
  });

  test('dos llamadas a la vez comparten la misma peticion', async () => {
    let resolver;
    const consulta = vi.fn(() => new Promise((r) => { resolver = r; }));

    const a = conCache('cuartos', consulta);
    const b = conCache('cuartos', consulta);
    resolver({ ok: true });

    expect(await a).toEqual({ ok: true });
    expect(await b).toEqual({ ok: true });
    expect(consulta).toHaveBeenCalledTimes(1);
  });

  test('pasada la vida util se vuelve a consultar', async () => {
    vi.useFakeTimers();
    const consulta = vi.fn().mockResolvedValue('datos');

    await conCache('cuartos', consulta, 1000);
    vi.setSystemTime(Date.now() + 1500);
    await conCache('cuartos', consulta, 1000);

    expect(consulta).toHaveBeenCalledTimes(2);
  });

  test('cada clave se guarda por separado', async () => {
    const consulta = vi.fn().mockResolvedValue('x');

    await conCache('cuartos', consulta);
    await conCache('planes', consulta);

    expect(consulta).toHaveBeenCalledTimes(2);
  });

  test('un error no se guarda: la siguiente lectura reintenta', async () => {
    const consulta = vi
      .fn()
      .mockRejectedValueOnce(new Error('se cayo la red'))
      .mockResolvedValue('datos');

    await expect(conCache('cuartos', consulta)).rejects.toThrow('se cayo la red');
    await expect(conCache('cuartos', consulta)).resolves.toBe('datos');
    expect(consulta).toHaveBeenCalledTimes(2);
  });
});

describe('invalidarCache', () => {
  beforeEach(() => invalidarCache());

  test('borra solo las claves con ese prefijo', async () => {
    const cuartos = vi.fn().mockResolvedValue('cuartos');
    const planes = vi.fn().mockResolvedValue('planes');

    await conCache('cuartos', cuartos);
    await conCache('planes', planes);

    invalidarCache('cuartos');

    await conCache('cuartos', cuartos);
    await conCache('planes', planes);

    expect(cuartos).toHaveBeenCalledTimes(2);
    expect(planes).toHaveBeenCalledTimes(1);
  });

  test('sin prefijo limpia todo', async () => {
    const consulta = vi.fn().mockResolvedValue('x');

    await conCache('saldo:2', consulta);
    invalidarCache();
    await conCache('saldo:2', consulta);

    expect(consulta).toHaveBeenCalledTimes(2);
  });
});
