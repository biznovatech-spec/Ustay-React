import { describe, test, expect, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useConsulta } from '@/presentation/hooks/useConsulta';

describe('useConsulta', () => {
  test('pide el dato una sola vez y lo deja disponible', async () => {
    const consultar = vi.fn().mockResolvedValue({ nombre: 'Suite' });
    const { result } = renderHook(() => useConsulta(consultar));

    expect(result.current.cargando).toBe(true);
    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.datos).toEqual({ nombre: 'Suite' });
    expect(consultar).toHaveBeenCalledTimes(1);
  });

  test('con activo en falso no llama al servidor', async () => {
    const consultar = vi.fn();
    const { result } = renderHook(() => useConsulta(consultar, { activo: false }));

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(consultar).not.toHaveBeenCalled();
  });

  test('un fallo deja el error a la vista y se puede reintentar', async () => {
    const consultar = vi
      .fn()
      .mockRejectedValueOnce(new Error('sin conexion'))
      .mockResolvedValueOnce({ nombre: 'Suite' });

    const { result } = renderHook(() => useConsulta(consultar));
    await waitFor(() => expect(result.current.error?.message).toBe('sin conexion'));

    await act(() => result.current.recargar());
    expect(result.current.datos).toEqual({ nombre: 'Suite' });
    expect(result.current.error).toBeNull();
  });

  test('la respuesta que llega tarde no pisa a la ultima', async () => {
    let soltarPrimera;
    const consultar = vi
      .fn()
      .mockImplementationOnce(() => new Promise((listo) => (soltarPrimera = () => listo({ orden: 'vieja' }))))
      .mockResolvedValueOnce({ orden: 'nueva' });

    const { result, rerender } = renderHook(({ fn }) => useConsulta(fn), {
      initialProps: { fn: consultar },
    });

    // cambiar la consulta deja la primera peticion fuera de turno
    rerender({ fn: () => consultar() });
    await waitFor(() => expect(result.current.datos).toEqual({ orden: 'nueva' }));

    await act(async () => {
      soltarPrimera();
    });

    expect(result.current.datos).toEqual({ orden: 'nueva' });
  });
});
