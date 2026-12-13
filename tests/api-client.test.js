import { describe, test, expect, vi, beforeEach } from 'vitest';
import { api, obtenerToken } from '@/infrastructure/http/api-client';
import { ApiError } from '@/infrastructure/http/api-error';

const respuesta = (cuerpo, { ok = true, status = 200 } = {}) => ({
  ok,
  status,
  json: async () => cuerpo,
});

describe('api', () => {
  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue(respuesta({ cuartos: [] }));
  });

  test('un GET no manda cuerpo', async () => {
    await api.get('/cuarto');

    const [, opciones] = global.fetch.mock.calls[0];
    expect(opciones.method).toBe('GET');
    expect(opciones.body).toBeUndefined();
  });

  test('un POST serializa el cuerpo en json', async () => {
    await api.post('/cuarto', { nombre: 'Cuarto nuevo' });

    const [, opciones] = global.fetch.mock.calls[0];
    expect(opciones.method).toBe('POST');
    expect(opciones.body).toBe('{"nombre":"Cuarto nuevo"}');
    expect(opciones.headers['Content-Type']).toBe('application/json');
  });

  test('sin auth no se manda la cabecera Authorization', async () => {
    await api.get('/cuarto');

    expect(global.fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  test('con auth se manda el token del almacenamiento', async () => {
    localStorage.setItem('token', 'abc123');

    await api.get('/cuarto/1', { auth: true });

    expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer abc123');
  });

  test('con auth y sin token falla antes de llamar a la API', async () => {
    await expect(api.get('/cuarto/1', { auth: true })).rejects.toThrow(ApiError);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('un error de la API llega con su codigo y su mensaje', async () => {
    global.fetch.mockResolvedValue(
      respuesta({ message: 'Cuarto no encontrado' }, { ok: false, status: 404 })
    );

    await expect(api.get('/cuarto/999')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'Cuarto no encontrado',
    });
  });

  test('si el error no trae mensaje se usa el de respaldo', async () => {
    global.fetch.mockResolvedValue(respuesta(null, { ok: false, status: 500 }));

    await expect(api.get('/cuarto', { error: 'No se pudieron cargar los cuartos' })).rejects.toThrow(
      'No se pudieron cargar los cuartos'
    );
  });

  test('una respuesta que no es json no rompe el error', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => {
        throw new Error('respuesta vacia');
      },
    });

    await expect(api.get('/cuarto')).rejects.toMatchObject({ status: 502 });
  });

  test('obtenerToken lee el token guardado', () => {
    expect(obtenerToken()).toBeNull();
    localStorage.setItem('token', 'xyz');
    expect(obtenerToken()).toBe('xyz');
  });
});
