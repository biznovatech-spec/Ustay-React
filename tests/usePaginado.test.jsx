import { describe, it, expect, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { usePaginado } from '@/presentation/hooks/usePaginado';

const respuesta = (pagina, porPagina = 9, total = 175) => ({
  cuartos: [{ cuarto_id: pagina }],
  paginacion: { pagina, porPagina, total, totalPaginas: Math.ceil(total / porPagina) },
});

describe('usePaginado', () => {
  it('pide la primera pagina al montar', async () => {
    const consultar = vi.fn(async ({ pagina }) => respuesta(pagina));
    const { result } = renderHook(() => usePaginado(consultar, { porPagina: 9 }));

    await waitFor(() => expect(result.current.cargando).toBe(false));

    expect(consultar).toHaveBeenCalledTimes(1);
    expect(consultar.mock.calls[0][0]).toMatchObject({ pagina: 1, porPagina: 9 });
    expect(result.current.paginacion.totalPaginas).toBe(20);
  });

  it('cambiar de pagina es una sola peticion mas', async () => {
    const consultar = vi.fn(async ({ pagina }) => respuesta(pagina));
    const { result } = renderHook(() => usePaginado(consultar, { porPagina: 9 }));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    act(() => result.current.irAPagina(4));
    await waitFor(() => expect(result.current.pagina).toBe(4));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    expect(consultar).toHaveBeenCalledTimes(2);
    expect(consultar.mock.calls[1][0]).toMatchObject({ pagina: 4 });
  });

  it('los filtros viajan al servidor y devuelven a la primera pagina', async () => {
    const consultar = vi.fn(async ({ pagina }) => respuesta(pagina));
    const { result, rerender } = renderHook(
      ({ parametros }) => usePaginado(consultar, { porPagina: 9, parametros }),
      { initialProps: { parametros: { tipo: '' } } }
    );
    await waitFor(() => expect(result.current.cargando).toBe(false));

    act(() => result.current.irAPagina(5));
    await waitFor(() => expect(result.current.pagina).toBe(5));

    rerender({ parametros: { tipo: 'Suite' } });
    await waitFor(() => expect(result.current.pagina).toBe(1));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    const ultima = consultar.mock.calls[consultar.mock.calls.length - 1][0];
    expect(ultima).toMatchObject({ tipo: 'Suite', pagina: 1 });
  });

  it('un objeto de filtros nuevo con el mismo contenido no vuelve a pedir', async () => {
    const consultar = vi.fn(async ({ pagina }) => respuesta(pagina));
    const { result, rerender } = renderHook(
      ({ parametros }) => usePaginado(consultar, { parametros }),
      { initialProps: { parametros: { tipo: 'Suite' } } }
    );
    await waitFor(() => expect(result.current.cargando).toBe(false));

    rerender({ parametros: { tipo: 'Suite' } });
    rerender({ parametros: { tipo: 'Suite' } });

    expect(consultar).toHaveBeenCalledTimes(1);
  });

  it('sin sesion no se pide nada y no se queda cargando', async () => {
    const consultar = vi.fn();
    const { result } = renderHook(() => usePaginado(consultar, { activo: false }));

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(consultar).not.toHaveBeenCalled();
  });

  it('un fallo del servidor deja el error marcado', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const consultar = vi.fn(async () => {
      throw new Error('500');
    });
    const { result } = renderHook(() => usePaginado(consultar));

    await waitFor(() => expect(result.current.error).toBe(true));
    expect(result.current.cargando).toBe(false);
  });

  it('recargar vuelve a pedir la misma pagina', async () => {
    const consultar = vi.fn(async ({ pagina }) => respuesta(pagina));
    const { result } = renderHook(() => usePaginado(consultar));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    await act(() => result.current.recargar());

    expect(consultar).toHaveBeenCalledTimes(2);
    expect(consultar.mock.calls[1][0]).toMatchObject({ pagina: 1 });
  });
});
